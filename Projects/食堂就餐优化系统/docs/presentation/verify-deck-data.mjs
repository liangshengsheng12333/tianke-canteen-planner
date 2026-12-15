import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import vm from 'node:vm';

const deckDir = new URL('./', import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, deckDir));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const decode = new TextDecoder('utf-8', { fatal: true });
const algorithms = ['greedy', 'dp', 'branchAndBound'];
const frozen = {
  v1: { bytes: 111554, sha256: 'b0098453b7251c2ff39c65b3df932e7e15975e4252a036196ebf63638a3dc5dd' },
  v2: { bytes: 119847, sha256: '43ac581db2ea308f8003e9c981872150f52ff03848c0aca8a481d9b51fe5a026' },
};

function readText(name) {
  const bytes = read(name);
  assert(!bytes.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), name + ' must not have a BOM');
  return decode.decode(bytes);
}

async function instantiateCore(bytes) {
  return WebAssembly.instantiate(bytes, { env: { mp_monotonic_ms: () => performance.now() } });
}

// Independent host: use only the bundle and the public length-prefixed WASM ABI.
function invoke(core, entry, request) {
  const { memory, mp_alloc, mp_free } = core.instance.exports;
  assert.equal(typeof core.instance.exports[entry], 'function', entry);
  const input = Buffer.from(JSON.stringify(request), 'utf8');
  const inputPtr = mp_alloc(input.length);
  assert(inputPtr > 0, entry + ': mp_alloc failed');
  try {
    new Uint8Array(memory.buffer, inputPtr, input.length).set(input);
    const resultPtr = core.instance.exports[entry](inputPtr, input.length);
    assert(resultPtr > 0, entry + ': empty result block');
    try {
      const result = new DataView(memory.buffer);
      const size = result.getUint32(resultPtr, true);
      assert(size > 0, entry + ': empty payload');
      assert.equal(result.getUint32(resultPtr + 4, true), 0, entry + ': ABI reserved field');
      assert.equal(result.getUint8(resultPtr + 8 + size), 0, entry + ': ABI terminator');
      return JSON.parse(decode.decode(new Uint8Array(memory.buffer, resultPtr + 8, size)));
    } finally {
      mp_free(resultPtr);
    }
  } finally {
    mp_free(inputPtr);
  }
}

function succeeds(response, label) {
  assert.equal(response.ok, true, label + ': ' + JSON.stringify(response.error));
  return response.result;
}

function withAlgorithm(template, algorithm) {
  return { ...template, plannerConfig: { ...template.plannerConfig, algorithm } };
}

function verifyMetrics(metrics) {
  for (const version of ['v1', 'v2']) {
    const source = metrics[version];
    assert.equal(source.label, version);
    assert.equal(source.artifacts.wasmBytes, frozen[version].bytes);
    assert.equal(source.artifacts.wasmSha256.toLowerCase(), frozen[version].sha256);
    for (const [key, algorithm] of [['greedy', 'greedy'], ['dp', 'dp'], ['bnb', 'branchAndBound']]) {
      assert.deepEqual(metrics.algorithms[key][version], source.suites.west1_real_3algo[algorithm]);
    }
    for (const tier of ['s32', 's128', 's256', 's512', 's4000']) {
      assert.deepEqual(metrics.dpLadder[tier][version], source.suites.dp_scaling_ladder[tier] ?? null);
    }
    assert.deepEqual(metrics.heapStability[version], source.suites.heap_stability_loop);
    assert.deepEqual(metrics.defectProbes[version], source.suites.v1_defect_probes);
  }
  const heap = metrics.heapStability;
  assert.deepEqual([heap.v1.finalPages, heap.v1.finalBytes, heap.v1.tailGrowthFromDpCall5Bytes],
    [158, 10354688, 0]);
  assert.deepEqual([heap.v2.finalPages, heap.v2.finalBytes, heap.v2.tailGrowthFromDpCall5Bytes],
    [118, 7733248, 0]);
  const ladderPairs = ['s32', 's128', 's256', 's512'].map((tier) => {
    const { v1, v2 } = metrics.dpLadder[tier];
    return tier + '=' + v1.wasmStats.medianMs + '→' + v2.wasmStats.medianMs;
  });
  console.log('[verify] frozen DP ladder ms: ' + ladderPairs.join(', '));
  console.log('[verify] frozen heap: 158 pages/10354688 B → 118 pages/7733248 B; tail growth=0 B for both');
}

function verifyFixtures(core, version, data) {
  const fixtures = data.sampleRequests;
  const validated = succeeds(invoke(core, 'mp_validate_menu', data.west1Catalog), version + ' menu');
  assert.equal(validated.valid, true);
  assert.equal(validated.menuVersion, data.west1Catalog.menuVersion);
  assert.equal(validated.computedCatalogHash, data.west1Catalog.catalogHash);
  const { windows, dishes, offers } = validated.counts;
  assert.deepEqual([windows, dishes, offers], [6, 91, 62]);
  console.log('[verify] ' + version + ' west1: ok=true, windows=6, dishes=91, offers=62');

  const targets = succeeds(invoke(core, 'mp_nutrition_target', fixtures.nutritionTarget), version + ' target');
  assert.equal(targets.status, 'Ok');
  assert.equal(targets.targets.daily.energyKcal, 2633);
  console.log('[verify] ' + version + ' nutrition target: ' +
    targets.targets.daily.energyKcal + ' kcal/day, ' + targets.targets.mealReference.lunch.energyKcal + ' kcal/lunch');

  const template = fixtures.standardThreeMeals;
  assert.deepEqual(template.catalog, data.west1Catalog);
  for (const algorithm of algorithms) {
    const plan = succeeds(invoke(core, 'mp_plan', withAlgorithm(template, algorithm)), version + ' ' + algorithm);
    const top = plan.plans[0];
    const source = data.metricsComparison[version].suites.west1_real_3algo[algorithm].result;
    assert.deepEqual(top.meals.map((meal) => meal.meal), ['breakfast', 'lunch', 'dinner']);
    assert.equal(plan.status, source.status);
    assert.equal(top.score.priceCents, source.topPlanPriceCents);
    assert.equal(top.score.nutritionDeviationBp, source.topPlanDeviationBp);
    assert.equal(plan.search.statesEvaluated ?? null, source.statesEvaluated);
    assert.equal(plan.search.nodesEvaluated ?? null, source.nodesEvaluated);
    console.log('[verify] ' + version + ' standard ' + algorithm + ': ' + plan.status +
      ', cents=' + top.score.priceCents + ', deviationBp=' + top.score.nutritionDeviationBp +
      ', states=' + (plan.search.statesEvaluated ?? '-') + ', nodes=' + (plan.search.nodesEvaluated ?? '-'));
  }

  const lunchWindow = 'w-shandong-pancake';
  const adjusted = succeeds(invoke(core, 'mp_plan', {
    ...template,
    plannerConfig: { ...template.plannerConfig, budgetCents: 4000 },
    state: {
      ...template.state,
      soldOut: [{
        businessDate: template.businessDate, meal: 'lunch',
        windowId: lunchWindow, dishId: 'dish-grilled-cold-noodles',
      }],
      windowLocks: [{ meal: 'lunch', windowId: lunchWindow }],
      itemLocks: [{ meal: 'lunch', offerId: 'offer-shandong-pancake', quantity: 1 }],
    },
  }), version + ' adjusted lunch');
  const adjustedTop = adjusted.plans[0];
  const lunch = adjustedTop.meals.find((meal) => meal.meal === 'lunch');
  assert.equal(adjustedTop.budget.budgetCents, 4000);
  assert.equal(lunch.windowId, lunchWindow);
  assert.equal(lunch.windowLocked, true);
  assert(lunch.items.some((item) => item.offerId === 'offer-shandong-pancake' && item.locked));
  assert(lunch.items.every((item) => item.offerId !== 'offer-grilled-cold-noodles'));
  console.log('[verify] ' + version + ' adjusted request: budget=4000 cents, lunch sold-out and two locks honored');

  const { probeCandidateCap, probeTamperedHash, probeHalfNutrition } = fixtures.defectProbes;
  assert.equal(probeCandidateCap.api, 'mp_plan');
  assert.equal(probeCandidateCap.request.plannerConfig.limits.maxMealCandidatesPerMeal, 20);
  const cap = succeeds(invoke(core, probeCandidateCap.api, probeCandidateCap.request), version + ' cap');
  const capHits = cap.search.capsHit.filter((hit) => hit.limit === 'maxMealCandidatesPerMeal');
  const observed = Math.max(...capHits.map((hit) => hit.observed));
  assert.deepEqual(capHits, data.metricsComparison.defectProbes[version].probe_layer1_cap_overshoot.capsHit);
  assert.equal(observed, version === 'v1' ? 225 : 21);
  if (version === 'v2') assert(capHits.every((hit) => hit.observed === 21));

  assert.equal(probeTamperedHash.api, 'mp_plan');
  assert.notEqual(probeTamperedHash.request.catalog.catalogHash, data.west1Catalog.catalogHash);
  const tampered = invoke(core, probeTamperedHash.api, probeTamperedHash.request);
  assert.equal(tampered.ok, version === 'v1');
  assert.equal(tampered.error?.code ?? null, version === 'v1' ? null : 'INVALID_INPUT');
  assert.equal(tampered.result?.status ?? null,
    data.metricsComparison.defectProbes[version].probe_tampered_catalog_hash.status);

  assert.equal(probeHalfNutrition.api, 'mp_offer_nutrition');
  const halfRequest = probeHalfNutrition.request;
  const halfOffer = halfRequest.catalog.offers.find((offer) => offer.offerId === halfRequest.offerIds[0]);
  assert.equal(halfOffer.portionCode, 'half');
  assert.equal(halfOffer.nutritionOverride.energyKcal, 200);
  const half = succeeds(invoke(core, probeHalfNutrition.api, halfRequest), version + ' half');
  assert.equal(half.offers[0].offerId, halfOffer.offerId);
  assert.equal(half.offers[0].nutrition.energyKcal, version === 'v1' ? 100 : 200);
  assert.deepEqual(half.offers[0].nutrition,
    data.metricsComparison.defectProbes[version].probe_half_override_nutrition.returnedNutrition);
  console.log('[verify] ' + version + ' probes: cap 20→' + observed + ', tampered hash=' +
    (tampered.ok ? 'ok:true/' + tampered.result.status : tampered.error.code) +
    ', half override=200→' + half.offers[0].nutrition.energyKcal + ' kcal');
}

function verifyAnimation(core, animation, fullCatalog) {
  const { miniCatalog, miniRequest, subsetOffers, coreGroundTruth } = animation;
  const offerIds = new Set(subsetOffers.map((offer) => offer.offerId));
  assert(offerIds.size >= 6 && offerIds.size <= 8);
  assert.equal(offerIds.size, subsetOffers.length);
  assert(new Set(subsetOffers.map((offer) => offer.windowId)).size > 1);
  assert.deepEqual(miniRequest.catalog, miniCatalog);
  assert.deepEqual(miniRequest.planningMeals, ['lunch']);
  assert.deepEqual(new Set(miniCatalog.offers.map((offer) => offer.offerId)), offerIds);
  for (const offer of miniCatalog.offers) {
    assert(offer.mealWindows.includes('lunch'));
    assert.deepEqual(offer, fullCatalog.offers.find((original) => original.offerId === offer.offerId));
  }
  const validated = succeeds(invoke(core, 'mp_validate_menu', miniCatalog), 'miniCatalog');
  assert.equal(validated.valid, true);
  assert.equal(validated.computedCatalogHash, miniCatalog.catalogHash);
  assert.equal(validated.counts.offers, offerIds.size);
  const priced = succeeds(invoke(core, 'mp_offer_nutrition', {
    contractVersion: '1.0', catalog: miniCatalog, meal: 'lunch', offerIds: [...offerIds],
  }), 'miniCatalog offer nutrition');
  for (const offer of subsetOffers) {
    const original = miniCatalog.offers.find(({ offerId }) => offerId === offer.offerId);
    const nutrition = priced.offers.find(({ offerId }) => offerId === offer.offerId);
    assert.equal(offer.priceCents, original.priceCents);
    assert.deepEqual(offer.nutrition, nutrition.nutrition);
  }

  const tree = new Map(animation.bnbTree.map((node) => [node.id, node]));
  const candidates = new Map(animation.candidates.map((row) => [row.id, row]));
  assert.equal(candidates.size, animation.candidates.length);
  for (const row of candidates.values()) {
    const selected = row.offerIds.map((id) => subsetOffers.find((offer) => offer.offerId === id));
    assert(selected.every((offer) => offer?.windowId === row.windowId));
    assert.equal(row.priceCents, selected.reduce((sum, offer) => sum + offer.priceCents, 0));
    assert.equal(row.nutrition.energyKcal, selected.reduce((sum, offer) => sum + offer.nutrition.energyKcal, 0));
  }
  const frameSets = {
    greedy: animation.greedyFrames, dp: animation.dpV1VsV2Frames, branchAndBound: animation.bnbFrames,
  };
  for (const [algorithm, frames] of Object.entries(frameSets)) {
    assert(frames.length > 1 && frames.at(-1).phase === 'result');
    let step = 0;
    for (const frame of frames) {
      assert.equal(frame.step, ++step);
      assert(frame.phase.length > 0 && /\p{Script=Han}/u.test(frame.narration));
      assert(frame.highlight.nodeId === null || tree.has(frame.highlight.nodeId));
      assert(frame.highlight.candidateId === null || candidates.has(frame.highlight.candidateId));
      assert(Array.isArray(frame.highlight.offerIds));
      assert(frame.highlight.offerIds.every((id) => offerIds.has(id)));
      assert(Array.isArray(frame.stateTable) && frame.stateTable.every((id) => candidates.has(id)));
      assert(Array.isArray(frame.pruned) && frame.pruned.every((id) => candidates.has(id)));
      if (frame.currentBest !== null) {
        const row = candidates.get(frame.currentBest.candidateId);
        assert.deepEqual(frame.currentBest.offerIds, row.offerIds);
        assert.equal(frame.currentBest.priceCents, row.priceCents);
        assert.equal(frame.currentBest.energyKcal, row.nutrition.energyKcal);
        assert.equal(frame.currentBest.deviationBp, row.deviationBp);
      }
    }
    const response = invoke(core, 'mp_plan', withAlgorithm(miniRequest, algorithm));
    const result = succeeds(response, 'miniRequest/' + algorithm);
    assert.deepEqual(response, coreGroundTruth[algorithm], algorithm + ' full WASM envelope');
    assert.equal(result.search.candidatesEnumerated.lunch, candidates.size);
    const best = frames.at(-1).currentBest;
    const [plan] = result.plans;
    const [meal] = plan.meals;
    assert.equal(plan.meals.length, 1);
    assert.deepEqual([...best.offerIds].sort(), meal.items.map(({ offerId }) => offerId).sort());
    assert.equal(best.priceCents, plan.budget.plannedTotalCents);
    assert.equal(best.energyKcal, meal.nutrition.knownSums.energyKcal);
    assert.equal(best.deviationBp, plan.score.nutritionDeviationBp);
    console.log('[verify] mini ' + algorithm + ': frames=' + frames.length + ', cents=' +
      best.priceCents + ', kcal=' + best.energyKcal + ', deviationBp=' + best.deviationBp +
      ', offers=' + best.offerIds.join(','));
  }
  const greedyBest = frameSets.greedy.at(-1).currentBest;
  const dpBest = frameSets.dp.at(-1).currentBest;
  const bnbBest = frameSets.branchAndBound.at(-1).currentBest;
  assert(greedyBest.deviationBp > bnbBest.deviationBp);
  assert.deepEqual(dpBest, bnbBest);
  assert(frameSets.dp.some((frame) => frame.phase === 'quantize-merge'));
  const comparisons = frameSets.dp.at(-1).comparisons;
  assert(comparisons.v1LinearVisits > comparisons.v2ChainVisits);
  const prunes = frameSets.branchAndBound.filter((frame) => frame.phase === 'prune');
  assert(prunes.length > 0);
  for (const frame of prunes) {
    assert(frame.currentBest && frame.pruned.length > 0);
    assert(!frame.pruned.includes(bnbBest.candidateId));
    if (frame.pruneReason === 'budgetBound') {
      const budgetCents = miniRequest.plannerConfig.budgetCents;
      assert(frame.currentBest.priceCents <= budgetCents);
      assert(frame.bounds.priceLowerBoundCents > budgetCents);
      assert(frame.pruned.every((id) => candidates.get(id).priceCents >= frame.bounds.priceLowerBoundCents));
    } else {
      assert.equal(frame.pruneReason, 'deviationBound');
      assert(frame.bounds.deviationLowerBoundBp > frame.currentBest.deviationBp);
      assert(frame.pruned.every((id) =>
        candidates.get(id).deviationBp >= frame.bounds.deviationLowerBoundBp));
    }
  }
  console.log('[verify] animation mechanics: candidates=' + candidates.size + ', DP linear/chain visits=' +
    comparisons.v1LinearVisits + '/' + comparisons.v2ChainVisits + ', BnB pruned branches=' + prunes.length);
}

function verifyAssets(manifest) {
  const names = [
    'logo.png', 'canteen-chuanxiang.jpg', 'canteen-malatang.jpg', 'canteen-youpoji.jpg',
    'v1-home.png', 'v1-menu.png', 'v1-algo.png', 'v1-arch-light.png', 'v1-arch-dark.png',
  ];
  assert.deepEqual(manifest.map(({ name }) => name).sort(), [...names].sort());
  let total = 0;
  for (const name of names) {
    const entry = manifest.find((asset) => asset.name === name);
    const bytes = read('assets/v1-reference/' + name);
    assert(bytes.length > 0, name);
    assert.equal(bytes.length, entry.bytes, name);
    assert.equal(sha256(bytes), entry.sha256, name);
    total += bytes.length;
  }
  const instructions = readText('assets/v2-screenshots/README.md');
  for (const page of ['home', 'menu', 'budget']) {
    for (const theme of ['light', 'dark']) {
      assert(instructions.includes('v2-' + page + '-' + theme + '.png'));
    }
  }
  console.log('[verify] v1 assets: 9/9 size and SHA-256 matched, ' + total +
    ' B; v2 capture instructions: 6 filenames');
}

const data = JSON.parse(readText('deck-data.json'));
const script = readText('deck-data.js');
assert(script.startsWith('window.__DECK_DATA__ = ') && script.endsWith(';\n'));
assert(!script.toLowerCase().includes('</script'));
const context = { window: {} };
vm.runInNewContext(script, context, { filename: 'deck-data.js', timeout: 3000 });
assert.equal(JSON.stringify(context.window.__DECK_DATA__), JSON.stringify(data));
const animation = JSON.parse(readText('algo-animation-data.json'));
assert.deepEqual(animation, data.algoAnimation);
console.log('[verify] offline JS, deck JSON, and embedded/standalone animation match');

verifyMetrics(data.metricsComparison);
const cores = {};
for (const [version, expected] of Object.entries(frozen)) {
  const asset = data.wasm[version];
  const bytes = Buffer.from(asset.base64, 'base64');
  assert.equal(bytes.toString('base64'), asset.base64);
  assert.equal(bytes.length, expected.bytes);
  assert.equal(asset.bytes, expected.bytes);
  assert.equal(sha256(bytes), expected.sha256);
  assert.equal(asset.sha256, expected.sha256);
  const core = await instantiateCore(bytes);
  assert.deepEqual(WebAssembly.Module.imports(core.module), asset.imports);
  assert.deepEqual(WebAssembly.Module.exports(core.module), asset.exports);
  cores[version] = core;
  console.log('[verify] ' + version + ' WASM: ' + bytes.length + ' B, sha256=' + expected.sha256 +
    ', imports=' + asset.imports.map(({ module, name }) => module + '.' + name).join(',') +
    ', exports=' + asset.exports.length);
  verifyFixtures(core, version, data);
}

verifyAnimation(cores.v2, animation, data.west1Catalog);
verifyAssets(data.referenceAssets);
const s4000 = data.sampleRequests.dpS4000;
assert.equal(s4000.plannerConfig.algorithm, 'dp');
assert.equal(s4000.plannerConfig.limits.maxDpStates, 4000);
assert.equal(s4000.plannerConfig.budgetCents, 5000);
const freshV2 = await instantiateCore(Buffer.from(data.wasm.v2.base64, 'base64'));
const start = performance.now();
const s4000Response = invoke(freshV2, 'mp_plan', s4000);
const elapsed = performance.now() - start;
const s4000Result = succeeds(s4000Response, 'v2 s4000');
assert(s4000Result.search.statesEvaluated > 0 && s4000Result.plans.length > 0);
const archivedS4000 = data.metricsComparison.dpLadder.s4000;
console.log('[verify] s4000 frozen: v1=' + (archivedS4000.v1?.wasmStats.medianMs ?? 'missing') +
  ', v2=' + (archivedS4000.v2?.wasmStats.medianMs ?? 'missing') +
  '; fresh v2: ' + elapsed.toFixed(1) + ' ms, states=' + s4000Result.search.statesEvaluated +
  ', deviationBp=' + s4000Result.plans[0].score.nutritionDeviationBp);
console.log('[verify] PASS');

