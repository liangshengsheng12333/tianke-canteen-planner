import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { callApi, loadCore } from '../../tools/core/host_wasm.mjs';
import { WEST1_MENU_CATALOG as west1Catalog } from '../../miniprogram/src/config/west1-menu.ts';

const deckDir = new URL('./', import.meta.url);
const root = new URL('../../', deckDir);
const fromRoot = (path) => new URL(path, root);
const readJson = (path) => JSON.parse(fs.readFileSync(fromRoot(path), 'utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const call = (core, command, request) =>
  JSON.parse(callApi(core, command, Buffer.from(JSON.stringify(request), 'utf8')));
const resultOf = (core, command, request) => {
  const response = call(core, command, request);
  assert.equal(response.ok, true, JSON.stringify(response.error));
  return response.result;
};
const macroKeys = ['energyKcal', 'proteinDg', 'fatDg', 'carbDg'];
const algorithms = ['greedy', 'dp', 'branchAndBound'];
const quantSteps = [20, 50, 50, 50];
const byteOrder = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));

// core/src/json.cpp canonical form for MenuCatalog (integers, UTF-8 key order).
function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value !== null && typeof value === 'object') {
    return '{' + Object.keys(value).sort(byteOrder)
      .map((key) => canonicalJson(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  if (typeof value === 'number') assert(Number.isSafeInteger(value));
  return JSON.stringify(value).replace(/\\(?:["\\]|[bfnrt])/g, (escape) => {
    const code = { '\\b': '08', '\\f': '0c', '\\n': '0a', '\\r': '0d', '\\t': '09' }[escape];
    return code ? '\\u00' + code : escape;
  });
}

function withHash(catalog) {
  assert(!Object.hasOwn(catalog, 'catalogHash'));
  return { ...catalog, catalogHash: 'sha256:' + sha256(canonicalJson(catalog)) };
}

function buildFixtures() {
  // Same student, request shape, and probe settings as tools/core/benchmark_v1_v2.mjs.
  const { hash, snapshot } = readJson('Resources/契约/T01-v1.2-candidate/nutrition-v1-candidate.json');
  const nutritionTarget = {
    contractVersion: '1.0',
    requestId: 'deck-nutrition-target',
    profile: {
      contractVersion: '1.0', profileId: 'p-bench-student', revision: 1,
      sex: 'male', ageYears: 20, heightMm: 1750, weightGrams: 70000, bodyFatPermille: null,
      activityLevel: 'moderate', goal: { type: 'maintain', manualTargets: null },
      trainingPreference: false,
      dietaryFlags: { pregnancyOrLactation: false, medicalDietManagement: false }, tastes: [],
    },
    nutritionConfig: { hash, ...snapshot },
  };
  const standardThreeMeals = {
    ...nutritionTarget,
    requestId: 'deck-standard-three-meals',
    businessDate: '2026-12-04',
    tzOffsetMinutes: 480,
    catalog: west1Catalog,
    plannerConfig: {
      algorithm: 'greedy',
      strategies: ['primary', 'economy', 'taste'],
      budgetCents: 3500,
      maxItemsPerMeal: 3,
      limits: {
        maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null,
      },
    },
    planningMeals: ['breakfast', 'lunch', 'dinner'],
    state: { soldOut: [], windowLocks: [], itemLocks: [], endedMeals: [], activeLogs: [] },
  };
  const config = standardThreeMeals.plannerConfig;
  const portion = {
    dishId: 'dish-probe', windowId: 'w-probe', mealWindows: ['lunch'],
    portionRatioNum: 1, priceCents: 100, priceBasis: 'unitPrice',
  };
  const probeHalfNutrition = {
    contractVersion: '1.0',
    catalog: withHash({
      contractVersion: '1.0', menuVersion: 'probe-half-override-v1',
      canteen: { canteenId: 'canteen-probe', name: '探针测试食堂' },
      windows: [{ windowId: 'w-probe', name: '探针窗口', mealWindows: ['lunch'] }],
      dishes: [{
        dishId: 'dish-probe', name: '探针米饭', kind: 'single', category: 'staple',
        riceDish: true, riceIncluded: false,
        nutrition: { energyKcal: 400, proteinDg: 100, fatDg: 100, carbDg: 200 },
        nutritionBasis: { source: 'probe', portionAssumption: 'test', estimated: false, note: 'probe' },
      }],
      offers: [
        { ...portion, offerId: 'offer-probe-full', portionCode: 'full', portionRatioDen: 1 },
        {
          ...portion, offerId: 'offer-probe-half-override', portionCode: 'half', portionRatioDen: 2,
          nutritionOverride: { energyKcal: 200, proteinDg: 50, fatDg: 50, carbDg: 100 },
        },
      ],
      comboRules: [],
    }),
    meal: 'lunch',
    offerIds: ['offer-probe-half-override'],
  };
  return {
    standardThreeMeals,
    nutritionTarget,
    dpS4000: {
      ...standardThreeMeals, requestId: 'deck-dp-s4000',
      plannerConfig: {
        ...config, algorithm: 'dp', budgetCents: 5000, limits: { ...config.limits, maxDpStates: 4000 },
      },
    },
    defectProbes: {
      probeCandidateCap: {
        api: 'mp_plan',
        request: {
          ...standardThreeMeals,
          requestId: 'deck-probe-cap',
          plannerConfig: {
            ...config, budgetCents: 5000, maxItemsPerMeal: 4,
            limits: { ...config.limits, maxMealCandidatesPerMeal: 20 },
          },
        },
      },
      probeTamperedHash: {
        api: 'mp_plan',
        request: {
          ...standardThreeMeals, requestId: 'deck-probe-hash',
          catalog: { ...west1Catalog, catalogHash: 'sha256:' + '0'.repeat(64) },
        },
      },
      probeHalfNutrition: { api: 'mp_offer_nutrition', request: probeHalfNutrition },
    },
  };
}

function loadBenchmarks() {
  const v1 = readJson('benchmarks/v1-baseline/v1-baseline-metrics.json');
  const v2 = readJson('benchmarks/v2-optimized/v2-optimized-metrics.json');
  const compare = (select) => ({ v1: select(v1.suites), v2: select(v2.suites) });
  const dpLadder = Object.fromEntries(['s32', 's128', 's256', 's512', 's4000'].map((tier) => [
    tier, compare((suites) => suites.dp_scaling_ladder[tier] ?? null),
  ]));
  return {
    v1, v2, dpLadder,
    algorithms: {
      greedy: compare((suites) => suites.west1_real_3algo.greedy),
      dp: compare((suites) => suites.west1_real_3algo.dp),
      bnb: compare((suites) => suites.west1_real_3algo.branchAndBound),
    },
    heapStability: compare((suites) => suites.heap_stability_loop),
    defectProbes: compare((suites) => suites.v1_defect_probes),
  };
}

function selectLunchCatalog() {
  const offerIds = new Set([
    'offer-wuhan-hotdry-noodles', 'offer-southern-wonton-small', 'offer-southern-wonton-large',
    'offer-shaomai', 'offer-egg-soup', 'offer-chuanxiang-set-culiu-muxu',
    'offer-chuanxiang-set-aoerliang-jiding', 'offer-chuanxiang-set-hupi-jitui',
  ]);
  const offers = west1Catalog.offers.filter((offer) => offerIds.has(offer.offerId));
  assert.equal(offers.length, offerIds.size);
  assert(offers.every((offer) => offer.mealWindows.includes('lunch')));
  const dishIds = new Set(offers.map((offer) => offer.dishId));
  const byDish = new Map(west1Catalog.dishes.map((dish) => [dish.dishId, dish]));
  for (const id of dishIds) {
    for (const component of byDish.get(id).components ?? []) dishIds.add(component.dishId);
  }
  return withHash({
    contractVersion: west1Catalog.contractVersion,
    menuVersion: 'west1-phase4-lunch-subset',
    canteen: west1Catalog.canteen,
    windows: west1Catalog.windows.filter((window) =>
      offers.some((offer) => offer.windowId === window.windowId)),
    dishes: west1Catalog.dishes.filter((dish) => dishIds.has(dish.dishId)),
    offers,
    comboRules: [],
  });
}

// Scenario invariants: one lunch, no locked/logged items or tastes, known prices and nutrients.
function buildCandidates(catalog, subsetOffers, request, targets) {
  const { budgetCents, maxItemsPerMeal } = request.plannerConfig;
  const { nutritionDeviationWeightsPermille: weights } = request.nutritionConfig.plannerSorting;
  const weight = [weights.energy, weights.protein, weights.fat, weights.carb];
  const dishes = new Map(catalog.dishes.map((dish) => [dish.dishId, dish]));
  const categories = new Set(['staple', 'protein', 'vegetable', 'soup', 'drink', 'other']);
  const deviation = (nutrition, target) => macroKeys.reduce((sum, key, i) => {
    const amount = target[key];
    if (amount <= 0) return sum;
    return sum + Math.floor(Math.abs(nutrition[key] - amount) * 10000 * weight[i] / (amount * 1000) + 0.5);
  }, 0);
  const compatible = (a, b) =>
    !(a.riceIncluded && (b.riceDish || b.riceIncluded)) &&
    !(b.riceIncluded && (a.riceDish || a.riceIncluded)) &&
    !(a.components.some((x) => b.components.some((y) => x.dishId === y.dishId)));

  const candidates = [];
  for (const { windowId } of catalog.windows) {
    const offers = subsetOffers.filter((offer) => offer.windowId === windowId)
      .sort((a, b) => byteOrder(a.offerId, b.offerId));
    function enumerate(chosen, start, remaining) {
      if (remaining > 0) {
        for (let i = start; i <= offers.length - remaining; i++) {
          const offer = offers[i];
          if (chosen.every((item) => compatible(item, offer))) {
            enumerate([...chosen, offer], i + 1, remaining - 1);
          }
        }
        return;
      }
      const offerIds = chosen.map((offer) => offer.offerId);
      const components = chosen.flatMap((offer) => offer.components.length > 0 ?
        offer.components : [{ dishId: offer.dishId, count: 1 }]);
      const counts = new Map();
      for (const { dishId, count } of components) {
        counts.set(dishId, (counts.get(dishId) ?? 0) + count);
      }
      const categoryNames = components.map(({ dishId }) => dishes.get(dishId).category);
      const nutrition = Object.fromEntries(macroKeys.map((key) => [
        key, chosen.reduce((sum, offer) => sum + offer.nutrition[key], 0),
      ]));
      const priceCents = chosen.reduce((sum, offer) => sum + offer.priceCents, 0);
      candidates.push({
        id: 'c' + (candidates.length + 1),
        windowId, offerIds, nutrition, priceCents,
        overBudget: priceCents > budgetCents,
        mealDeviationBp: deviation(nutrition, targets.mealReference.lunch),
        deviationBp: deviation(nutrition, targets.daily),
        categoryCoverage: new Set(categoryNames.filter((category) => categories.has(category))).size,
        repeatedDishCount: [...counts.values()].reduce((sum, count) => sum + count * (count - 1) / 2, 0),
        unknownCategoryCount: components.reduce((sum, { dishId, count }) =>
          sum + (categories.has(dishes.get(dishId).category) ? 0 : count), 0),
        planKey: 'plan:' + sha256(canonicalJson([['lunch', windowId, offerIds.map((id) => [id, 1])]])),
      });
    }
    for (let size = 1; size <= maxItemsPerMeal; size++) enumerate([], 0, size);
  }
  return { candidates, deviation };
}

const comparePrimary = (a, b) => Number(a.overBudget) - Number(b.overBudget) ||
  a.deviationBp - b.deviationBp || b.categoryCoverage - a.categoryCoverage ||
  a.repeatedDishCount - b.repeatedDishCount || a.unknownCategoryCount - b.unknownCategoryCount ||
  a.priceCents - b.priceCents || byteOrder(a.planKey, b.planKey);
const compareLocal = (a, b) => a.mealDeviationBp - b.mealDeviationBp || a.priceCents - b.priceCents;
const best = (options, compare) => options.reduce((top, row) =>
  top === null || compare(row, top) < 0 ? row : top, null);

function frameWriter(frames) {
  return (phase, narration, { focus = null, rows = [], incumbent = null, pruned = [], ...details } = {}) => {
    frames.push({
      step: frames.length + 1, phase, narration,
      highlight: {
        nodeId: details.nodeId ?? null, candidateId: focus?.id ?? null,
        offerIds: details.offerIds ?? focus?.offerIds ?? [],
      },
      stateTable: rows.map((row) => row.id),
      pruned,
      currentBest: incumbent === null ? null : {
        candidateId: incumbent.id, offerIds: incumbent.offerIds, priceCents: incumbent.priceCents,
        energyKcal: incumbent.nutrition.energyKcal, deviationBp: incumbent.deviationBp,
      },
      ...details,
    });
  };
}

function traceGreedy(candidates, request) {
  const greedyFrames = [];
  const frame = frameWriter(greedyFrames);
  const winners = [];
  const { maxItemsPerMeal, budgetCents } = request.plannerConfig;
  for (const capped of [false, true]) {
    for (const { windowId } of request.catalog.windows) {
      const eligible = candidates.filter((row) => row.windowId === windowId);
      const capMode = capped ? 'budgeted' : 'uncapped';
      const context = { windowId, capMode };
      const starters = eligible.filter((row) => row.offerIds.length === 1);
      const allowed = (row) => !capped || !row.overBudget;
      let current = best(starters.filter(allowed), compareLocal);
      frame('seed', '从单点候选中选午餐营养偏差最小的一项，偏差相同取较低价。', {
        ...context, focus: current, rows: starters, incumbent: current,
        pruned: starters.filter((row) => !allowed(row)).map((row) => row.id),
      });
      while (current && current.offerIds.length < maxItemsPerMeal) {
        const extensions = eligible.filter((row) => row.offerIds.length === current.offerIds.length + 1 &&
          current.offerIds.every((offerId) => row.offerIds.includes(offerId)));
        const next = best(extensions.filter((row) =>
          allowed(row) && row.mealDeviationBp < current.mealDeviationBp), compareLocal);
        frame(next ? 'extend' : 'stop', next ?
          '保留已选菜品，只增加一项。从能严格降低午餐偏差的合法扩展中选最优。' :
          '没有同时满足本轮约束并严格降低午餐偏差的扩展，保留当前组合。', {
          ...context, focus: next ?? current, rows: extensions, incumbent: next ?? current,
          pruned: extensions.filter((row) => !allowed(row) ||
            row.mealDeviationBp >= current.mealDeviationBp).map((row) => row.id),
          previousCandidateId: current.id,
        });
        if (!next) break;
        current = next;
      }
      if (current) winners.push(current);
    }
  }
  const winner = best(winners, comparePrimary);
  frame('result', '比较两轮各窗口留下的方案。先看是否在预算内，再按全天营养偏差和主推荐规则排序。', {
    focus: winner, incumbent: winner, rows: [...new Set(winners)],
    budgetCents, localScore: 'mealDeviationBp', finalScore: 'deviationBp',
  });
  return greedyFrames;
}

const u64 = (n) => BigInt.asUintN(64, n);
function dpHash(keys, mask) {
  let hash = 3n; // nutritionComplete and priceComplete are true for this fixture.
  for (const key of keys) {
    let x = u64((hash ^ BigInt(key)) + 0x9e3779b97f4a7c15n);
    x = u64((x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n);
    x = u64((x ^ (x >> 27n)) * 0x94d049bb133111ebn);
    hash = x ^ (x >> 31n);
  }
  return Number(hash & BigInt(mask));
}

function exactDominates(a, b) {
  if (!macroKeys.every((key) => a.nutrition[key] === b.nutrition[key])) return false;
  const metrics = ['priceCents', 'repeatedDishCount', 'unknownCategoryCount'];
  if (metrics.some((key) => a[key] > b[key]) || a.categoryCoverage < b.categoryCoverage) return false;
  return metrics.some((key) => a[key] < b[key]) || a.categoryCoverage > b.categoryCoverage ||
    byteOrder(a.planKey, b.planKey) <= 0;
}

function traceDp(candidates, request) {
  const dpV1VsV2Frames = [];
  const frame = frameWriter(dpV1VsV2Frames);
  const { budgetCents, limits: { maxDpStates } } = request.plannerConfig;
  const states = [];
  const chains = new Map();
  let linearChecks = 0;
  let hashChecks = 0;
  let incumbent = null;
  frame('root', '由空前缀接上午餐候选。每个候选产生一个包含营养、价格和多样性指标的终端状态。');

  for (const candidate of candidates) {
    const slot = dpHash(macroKeys.map((key) => candidate.nutrition[key]), 255);
    const chain = chains.get(slot) ?? [];
    assert.deepEqual(states.filter((row) => exactDominates(row, candidate)),
      chain.filter((row) => exactDominates(row, candidate)));
    const dominatedBy = chain.find((row) => exactDominates(row, candidate));
    const removed = dominatedBy ? [] : chain.filter((row) => exactDominates(candidate, row));
    const linearVisited = states.map((row) => row.id);
    const hashedVisited = chain.map((row) => row.id);
    linearChecks += linearVisited.length;
    hashChecks += hashedVisited.length;
    if (!dominatedBy) {
      for (const row of removed) states.splice(states.indexOf(row), 1);
      states.push(candidate);
      chains.set(slot, [candidate, ...chain.filter((row) => !removed.includes(row))]);
      incumbent = best(states, comparePrimary);
    }
    frame('exact-dominance', dominatedBy ? '同营养状态已被支配，丢弃该转移。' :
      removed.length ? '新状态支配同营养旧状态，替换旧状态。' :
      '精确支配检查未找到更优的同营养状态，保留该转移。左侧扫描全表，右侧只检查哈希槽链。', {
      focus: candidate, rows: states, incumbent,
      pruned: dominatedBy ? [candidate.id] : removed.map((row) => row.id),
      v1: { visitedStateIds: linearVisited, cumulativeVisits: linearChecks },
      v2: { slot, visitedStateIds: hashedVisited, cumulativeVisits: hashChecks },
      dominatedBy: dominatedBy?.id ?? null,
    });
  }

  if (states.length > maxDpStates) {
    const bucketKey = (row) => macroKeys.map((key, i) => Math.floor(row.nutrition[key] / quantSteps[i]));
    const rank = (row) => row.mealDeviationBp * 100 + Math.floor(row.priceCents / 10) +
      row.repeatedDishCount * 50 - row.categoryCoverage * 30;
    const table = new Map();
    const buckets = [];
    const tableSize = 2 ** Math.ceil(Math.log2(states.length * 2 + 16));
    const slotMask = tableSize - 1;
    for (const row of states) {
      const key = bucketKey(row);
      const visits = [];
      let slot = dpHash(key, slotMask);
      while (table.has(slot) && table.get(slot).key.join(',') !== key.join(',')) {
        visits.push(slot);
        slot = (slot + 1) & slotMask;
      }
      visits.push(slot);
      const existing = table.get(slot);
      if (!existing) {
        const bucket = { key, representative: row };
        table.set(slot, bucket);
        buckets.push(bucket);
      } else {
        const before = existing.representative;
        if (rank(row) < rank(before)) existing.representative = row;
        const discarded = existing.representative === row ? before : row;
        frame('quantize-merge', '状态超限后按 20 kcal、50 dg 三项宏量营养素分桶。同桶保留启发式得分较低的代表。', {
          focus: row, rows: [before, row], incumbent, pruned: [discarded.id],
          bucketKey: key, bucketVisits: visits, representativeId: existing.representative.id,
          ranks: { [before.id]: rank(before), [row.id]: rank(row) },
        });
      }
    }
    const representatives = buckets.map((bucket) => bucket.representative)
      .sort((a, b) => rank(a) - rank(b));
    const kept = representatives.slice(0, maxDpStates);
    frame('state-cap', '按前缀启发式分排序，留下上限以内的桶代表。截断后的结果可能是近似解。', {
      rows: kept, incumbent: null, pruned: representatives.slice(maxDpStates).map((row) => row.id),
      bucketCount: representatives.length, exactStateCount: states.length, maxDpStates,
    });
    const witness = best(candidates, (a, b) => a.priceCents - b.priceCents);
    if (witness.priceCents <= budgetCents) {
      frame('budget-witness', '另把预算内的最低价组合送入终端比较，保留至少一份可负担方案。', {
        focus: witness, rows: kept, incumbent: witness,
      });
      kept.push(witness);
    }
    states.splice(0, states.length, ...new Set(kept));
  }
  incumbent = best(states, comparePrimary);
  frame('result', '对保留状态应用主推荐规则，从预算内方案中选全天营养偏差最低的组合。', {
    focus: incumbent, rows: states, incumbent,
    comparisons: { v1LinearVisits: linearChecks, v2ChainVisits: hashChecks },
  });
  return dpV1VsV2Frames;
}

function traceBnb(candidates, targets, deviation, budgetCents) {
  const bnbFrames = [];
  const frame = frameWriter(bnbFrames);
  const nodes = [];
  let incumbent = null;

  // The core branches across meals. The teaching tree partitions the same one-meal
  // candidates by window and offer prefix so that non-terminal bounds are visible.
  function makeNode(options, windowId, prefix, parentId) {
    const node = {
      id: 'n' + (nodes.length + 1), parentId, windowId, offerIds: prefix,
      candidateId: options.find((row) => row.offerIds.length === prefix.length)?.id ?? null,
      children: [],
    };
    nodes.push(node);
    const groups = new Map();
    for (const row of options) {
      const next = row.offerIds[prefix.length];
      if (!next) continue;
      const group = groups.get(next) ?? [];
      group.push(row);
      groups.set(next, group);
    }
    for (const [next, rows] of groups) {
      node.children.push({ options: rows, node: makeNode(rows, windowId, [...prefix, next], node.id) });
    }
    return node;
  }

  function visit(node, options) {
    const closest = {};
    const range = {};
    for (const key of macroKeys) {
      const values = options.map((row) => row.nutrition[key]);
      const low = Math.min(...values);
      const high = Math.max(...values);
      range[key] = [low, high];
      closest[key] = Math.min(high, Math.max(low, targets.daily[key]));
    }
    const priceLowerBoundCents = Math.min(...options.map((row) => row.priceCents));
    const deviationLowerBoundBp = deviation(closest, targets.daily);
    const optimisticOverBudget = priceLowerBoundCents > budgetCents;
    const budgetCannotWin = incumbent && !incumbent.overBudget && optimisticOverBudget;
    const deviationCannotWin = incumbent && incumbent.overBudget === optimisticOverBudget &&
      deviationLowerBoundBp > incumbent.deviationBp;
    const context = {
      nodeId: node.id, offerIds: node.offerIds, rows: options, incumbent,
      bounds: { range, priceLowerBoundCents, deviationLowerBoundBp },
    };
    const isBranch = node.children.length > 0;
    if (isBranch && (budgetCannotWin || deviationCannotWin)) {
      frame('prune', budgetCannotWin ? '子树内最低总价也超过预算，当前已有预算内解，可剪掉整支。' :
        '把全天目标夹进子树的营养区间，算得的乐观偏差仍严格劣于当前最优，可剪掉整支。', {
        ...context, pruned: options.map((row) => row.id),
        pruneReason: budgetCannotWin ? 'budgetBound' : 'deviationBound',
      });
      return;
    }
    if (isBranch) frame('expand', '展开当前分支，先探索最接近午餐参考目标的子分支。', context);
    const leaf = options.find((row) => row.id === node.candidateId);
    if (leaf) {
      const improved = incumbent === null || comparePrimary(leaf, incumbent) < 0;
      if (improved) incumbent = leaf;
      frame('evaluate', improved ? '完整候选优于当前记录，更新最优解。' :
        '完整候选按主推荐规则比较，保留原最优解。', { ...context, focus: leaf, incumbent });
    }
    const ordered = [...node.children].sort((a, b) =>
      compareLocal(best(a.options, compareLocal), best(b.options, compareLocal)));
    for (const child of ordered) visit(child.node, child.options);
  }

  const windowIds = [...new Set(candidates.map((row) => row.windowId))];
  const roots = windowIds.map((windowId) => {
    const rows = candidates.filter((row) => row.windowId === windowId);
    return { rows, node: makeNode(rows, windowId, [], null) };
  });
  roots.sort((a, b) => compareLocal(best(a.rows, compareLocal), best(b.rows, compareLocal)));
  frame('root', '同一批合法单餐候选按窗口和已选报价组织为讲解树。真实核心以餐次为层，单餐时直接访问终端候选。');
  for (const { rows, node } of roots) visit(node, rows);
  frame('result', '保留当前最优方案。平局分支继续比较，以保留多样性、金额和方案键的决胜机会。', {
    focus: incumbent, rows: [incumbent], incumbent,
  });
  return {
    bnbFrames,
    bnbTree: nodes.map((node) => ({
      ...node, children: node.children.map((child) => child.node.id),
    })),
  };
}

function buildAnimation(core, fixtures) {
  const miniCatalog = selectLunchCatalog();
  assert.equal(resultOf(core, 'validate-menu', miniCatalog).valid, true);
  const miniRequest = {
    ...fixtures.standardThreeMeals,
    requestId: 'deck-animation-lunch',
    catalog: miniCatalog,
    planningMeals: ['lunch'],
    plannerConfig: {
      ...fixtures.standardThreeMeals.plannerConfig,
      strategies: ['primary'], budgetCents: 1800,
      limits: { ...fixtures.standardThreeMeals.plannerConfig.limits, maxDpStates: 10 },
    },
  };
  const targets = resultOf(core, 'nutrition-target', fixtures.nutritionTarget).targets;
  const nutrition = resultOf(core, 'offer-nutrition', {
    contractVersion: '1.0', catalog: miniCatalog, meal: 'lunch',
    offerIds: miniCatalog.offers.map((offer) => offer.offerId),
  });
  const subsetOffers = miniCatalog.offers.map((offer, index) => {
    const dish = miniCatalog.dishes.find(({ dishId }) => dishId === offer.dishId);
    const window = miniCatalog.windows.find(({ windowId }) => windowId === offer.windowId);
    const measured = nutrition.offers[index];
    assert.equal(measured.offerId, offer.offerId);
    assert.equal(measured.nutritionComplete, true);
    assert(Number.isSafeInteger(offer.priceCents));
    return {
      ...offer, dishName: dish.name, windowName: window.name, category: dish.category,
      riceDish: dish.riceDish, riceIncluded: dish.riceIncluded, components: dish.components ?? [],
      nutrition: measured.nutrition, estimated: measured.estimated,
    };
  });
  const { candidates, deviation } = buildCandidates(miniCatalog, subsetOffers, miniRequest, targets);
  const greedyFrames = traceGreedy(candidates, miniRequest);
  const dpV1VsV2Frames = traceDp(candidates, miniRequest);
  const { bnbFrames, bnbTree } = traceBnb(candidates, targets, deviation, miniRequest.plannerConfig.budgetCents);
  const frames = [greedyFrames, dpV1VsV2Frames, bnbFrames];
  const coreGroundTruth = Object.fromEntries(algorithms.map((algorithm, index) => {
    const response = call(core, 'plan', {
      ...miniRequest, plannerConfig: { ...miniRequest.plannerConfig, algorithm },
    });
    assert.equal(response.ok, true, JSON.stringify(response.error));
    assert.equal(response.result.search.candidatesEnumerated.lunch, candidates.length);
    const plan = response.result.plans[0];
    const final = frames[index].at(-1).currentBest;
    assert.deepEqual(final.offerIds, plan.meals[0].items.map((item) => item.offerId).sort(byteOrder));
    assert.equal(final.priceCents, plan.score.priceCents);
    assert.equal(final.energyKcal, plan.meals[0].nutrition.knownSums.energyKcal);
    assert.equal(final.deviationBp, plan.score.nutritionDeviationBp);
    return [algorithm, response];
  }));
  return {
    schema: 'tk-deck-animation-v1',
    provenance: {
      kind: 'isomorphic-subset',
      adr: 'docs/adr/0003-isomorphic-subset-animation-vs-core-trace.md',
      dp: '同批状态的全表扫描与哈希槽链走访对比。计数为展示侧状态走访次数，分桶启用后另走开放寻址。',
      bnb: '以窗口和报价前缀细分同一单餐候选，按核心预算和偏差乐观界讲解剪枝。真实核心仅在非终端餐次剪枝。',
    },
    subsetOffers, miniCatalog, miniRequest, targets, candidates, greedyFrames, dpV1VsV2Frames,
    bnbFrames, bnbTree, coreGroundTruth,
  };
}

const archive = 'v1-archive/Resources/交付/';
const collection = '天科食客-期末评测素材总集-v1/';
const referenceFiles = {
  'logo.png': '天科食客小程序头像-v1.png',
  'canteen-chuanxiang.jpg': collection + '02-真实菜单场景/01-川湘套餐看板-03aa3b48ce6090e365eca270d655a8f8.jpg',
  'canteen-malatang.jpg': collection + '02-真实菜单场景/02-称重麻辣烫-769a64d301d8906ff5ef7b4de2962867.jpg',
  'canteen-youpoji.jpg': collection + '02-真实菜单场景/03-油泼鸡窗口-d557f2a917d895120e7cb9601a336617.jpg',
  'v1-home.png': collection + '03-界面截图/01-user-v5-首页-新装方案.png',
  'v1-menu.png': collection + '03-界面截图/02-user-v5-菜单覆盖文案.png',
  'v1-algo.png': collection + '03-界面截图/03-user-v5-推荐方式页.png',
  'v1-arch-light.png': 'PPT配图/T10d-03-CPP与小程序架构-4K-浅色.png',
  'v1-arch-dark.png': 'PPT配图/T10d-03-CPP与小程序架构-4K-深色.png',
};
const assetsDir = new URL('assets/v1-reference/', deckDir);
const referenceAssets = Object.entries(referenceFiles).map(([name, path]) => {
  const source = archive + path;
  const bytes = fs.readFileSync(fromRoot(source));
  assert(bytes.length > 0, source);
  return { name, source, bytes: bytes.length, sha256: sha256(bytes) };
});

const metricsComparison = loadBenchmarks();
const cores = Object.fromEntries(['v1', 'v2'].map((version) => [
  version, loadCore(fromRoot(metricsComparison[version].artifacts.wasmPath)),
]));
const wasm = Object.fromEntries(Object.entries(cores).map(([version, core]) => {
  const { bytes, module } = core;
  const digest = sha256(bytes);
  const frozen = metricsComparison[version].artifacts;
  assert.equal(bytes.length, frozen.wasmBytes);
  assert.equal(digest.toUpperCase(), frozen.wasmSha256);
  return [version, {
    base64: bytes.toString('base64'), bytes: bytes.length, sha256: digest,
    imports: WebAssembly.Module.imports(module), exports: WebAssembly.Module.exports(module),
  }];
}));
const sampleRequests = buildFixtures();
const algoAnimation = buildAnimation(cores.v2, sampleRequests);
const deckData = {
  schema: 'tk-deck-data-v1',
  wasm, metricsComparison, west1Catalog, sampleRequests, algoAnimation, referenceAssets,
};

const json = (value) => JSON.stringify(value, null, 2) + '\n';
const deckScript = 'window.__DECK_DATA__ = ' + JSON.stringify(deckData).replace(/</g, '\\u003c')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';\n';
fs.mkdirSync(assetsDir, { recursive: true });
for (const asset of referenceAssets) {
  fs.copyFileSync(fromRoot(asset.source), new URL(asset.name, assetsDir));
}
for (const [name, content] of Object.entries({
  'deck-data.json': json(deckData),
  'deck-data.js': deckScript,
  'algo-animation-data.json': json(algoAnimation),
})) {
  fs.writeFileSync(new URL(name, deckDir), content, 'utf8');
  console.log('[build] ' + name + ' ' + Buffer.byteLength(content) + ' B');
}
console.log('[build] ' + referenceAssets.length + ' archived assets copied');
if (!metricsComparison.dpLadder.s4000.v1 || !metricsComparison.dpLadder.s4000.v2) {
  console.log('[build] s4000: absent from one or both frozen metrics files; see sampleRequests.dpS4000');
}

