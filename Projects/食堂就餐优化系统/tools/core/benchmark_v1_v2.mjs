// benchmark_v1_v2.mjs - unified benchmark & defect-probe harness for v1.0 vs v2.0 C++/WASM core.
//
// Run from project root (d:\项目\cpp\Projects\食堂就餐优化系统):
//   node --import ./tools/miniprogram/register-ts.mjs tools/core/benchmark_v1_v2.mjs \
//     --label v1 --wasm benchmarks/v1-baseline/mp_core_v1.wasm \
//     --native "..\..\.toolchain\build\native\mp_cli.exe" \
//     --out benchmarks/v1-baseline/v1-baseline-metrics.json
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import process from 'node:process';

import { WEST1_MENU_CATALOG, WEST1_MENU_SOURCE } from '../../miniprogram/src/config/west1-menu.ts';
import { canonicalSha256 } from '../../miniprogram/src/utils/canonical-json.ts';

const REQUIRED_EXPORTS = [
  'mp_api_version',
  'mp_contract_version',
  'mp_alloc',
  'mp_free',
  'mp_plan',
  'mp_nutrition_target',
  'mp_validate_menu',
  'mp_offer_nutrition',
];

function parseArgs(argv) {
  const args = { label: '', wasm: '', native: '', out: '' };
  for (let i = 2; i < argv.length; i += 1) {
    const key = argv[i];
    const val = argv[i + 1];
    if (key === '--label' && val) {
      args.label = val;
      i += 1;
    } else if (key === '--wasm' && val) {
      args.wasm = val;
      i += 1;
    } else if (key === '--native' && val) {
      args.native = val;
      i += 1;
    } else if (key === '--out' && val) {
      args.out = val;
      i += 1;
    }
  }
  if (!args.label || !args.wasm || !args.native || !args.out) {
    throw new Error('Usage: benchmark_v1_v2.mjs --label <v1|v2> --wasm <path> --native <exe> --out <json>');
  }
  return args;
}

function loadWasmInstance(wasmPath) {
  const bytes = fs.readFileSync(wasmPath);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
  const module = new WebAssembly.Module(bytes);
  const imports = WebAssembly.Module.imports(module).map((e) => `${e.module}.${e.name}:${e.kind}`);
  const exportList = WebAssembly.Module.exports(module).map((e) => `${e.name}:${e.kind}`);
  const instance = new WebAssembly.Instance(module, {
    env: { mp_monotonic_ms: () => performance.now() },
  });
  const exports = instance.exports;
  for (const name of REQUIRED_EXPORTS) {
    if (typeof exports[name] !== 'function') {
      throw new Error(`Missing WASM export: ${name}`);
    }
  }
  if (!exports.memory) {
    throw new Error('WASM module does not export memory');
  }
  return { bytes, sha256, imports, exportList, exports };
}

function wasmPages(core) {
  return core.exports.memory.buffer.byteLength / 65536;
}

function callWasm(core, entryName, payloadObj) {
  const inputBytes = Buffer.from(JSON.stringify(payloadObj), 'utf8');
  const { exports } = core;
  const inputPtr = exports.mp_alloc(inputBytes.length);
  if (inputPtr === 0) {
    throw new Error(`mp_alloc failed for ${entryName} (${inputBytes.length} bytes)`);
  }
  try {
    new Uint8Array(exports.memory.buffer, inputPtr, inputBytes.length).set(inputBytes);
    const t0 = performance.now();
    const block = exports[entryName](inputPtr, inputBytes.length);
    const elapsedMs = performance.now() - t0;
    if (block === 0) {
      throw new Error(`${entryName} returned null result block`);
    }
    try {
      const view = new DataView(exports.memory.buffer);
      const len = view.getUint32(block, true);
      const outBytes = Buffer.from(new Uint8Array(exports.memory.buffer, block + 8, len));
      return {
        elapsedMs,
        envelope: JSON.parse(outBytes.toString('utf8')),
      };
    } finally {
      exports.mp_free(block);
    }
  } finally {
    exports.mp_free(inputPtr);
  }
}

function callNative(nativeExe, subcommand, payloadObj) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-bench-'));
  const inPath = path.join(tmpDir, 'req.json');
  const outPath = path.join(tmpDir, 'res.json');
  try {
    fs.writeFileSync(inPath, JSON.stringify(payloadObj), 'utf8');
    const t0 = performance.now();
    const proc = spawnSync(nativeExe, [subcommand, inPath, '--out', outPath], {
      encoding: 'utf8',
    });
    const wallMs = performance.now() - t0;
    if (proc.status !== 0) {
      throw new Error(`Native CLI exited with ${proc.status}: ${proc.stderr || proc.stdout}`);
    }
    const envelope = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    return { wallMs, envelope };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function computeStats(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  return {
    count: sorted.length,
    minMs: Number(sorted[0].toFixed(3)),
    medianMs: Number(median.toFixed(3)),
    meanMs: Number((sum / sorted.length).toFixed(3)),
    p95Ms: Number(sorted[p95Idx].toFixed(3)),
    maxMs: Number(sorted[sorted.length - 1].toFixed(3)),
  };
}

function loadNutritionConfig() {
  const cfgPath = path.resolve(process.cwd(), 'Resources/契约/T01-v1.2-candidate/nutrition-v1-candidate.json');
  const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  return { hash: raw.hash, ...raw.snapshot };
}

function makeStandardProfile() {
  return {
    contractVersion: '1.0',
    profileId: 'p-bench-student',
    revision: 1,
    sex: 'male',
    ageYears: 20,
    heightMm: 1750,
    weightGrams: 70000,
    bodyFatPermille: null,
    activityLevel: 'moderate',
    goal: { type: 'maintain', manualTargets: null },
    trainingPreference: false,
    dietaryFlags: { pregnancyOrLactation: false, medicalDietManagement: false },
    tastes: [],
  };
}

function makePlanRequest({ requestId, catalog, nutritionConfig, algorithm, budgetCents, maxItemsPerMeal, limits }) {
  return {
    contractVersion: '1.0',
    requestId,
    businessDate: '2026-12-04',
    tzOffsetMinutes: 480,
    profile: makeStandardProfile(),
    catalog,
    nutritionConfig,
    plannerConfig: {
      algorithm,
      strategies: ['primary', 'economy', 'taste'],
      budgetCents,
      maxItemsPerMeal,
      limits,
    },
    planningMeals: ['breakfast', 'lunch', 'dinner'],
    state: {
      soldOut: [],
      windowLocks: [],
      itemLocks: [],
      endedMeals: [],
      activeLogs: [],
    },
  };
}

function summarizePlanEnvelope(env) {
  const res = env.result ?? {};
  const topPlan = Array.isArray(res.plans) && res.plans.length > 0 ? res.plans[0] : null;
  const search = res.search ?? {};
  return {
    ok: Boolean(env.ok),
    errorCode: env.error?.code ?? null,
    status: res.status ?? null,
    distinctPlanCount: res.distinctPlanCount ?? null,
    topPlanPriceCents: topPlan ? (topPlan.score?.priceCents ?? topPlan.budget?.plannedTotalCents ?? null) : null,
    topPlanDeviationBp: topPlan ? (topPlan.score?.nutritionDeviationBp ?? null) : null,
    topPlanTier: topPlan ? (topPlan.score?.nutritionTier ?? null) : null,
    topPlanKey: topPlan ? topPlan.planKey : null,
    mealCandidateCounts: Array.isArray(res.mealOutcomes)
      ? res.mealOutcomes.map((m) => ({ meal: m.meal, candidateCount: m.candidateCount, itemCount: m.itemCount }))
      : [],
    nodesEvaluated: search.nodesEvaluated ?? null,
    statesEvaluated: search.statesEvaluated ?? null,
    searchComplete: search.searchComplete ?? null,
    capsHit: search.capsHit ?? [],
    approximations: search.approximations ?? [],
  };
}

function buildProbeHalfCatalog() {
  const base = {
    contractVersion: '1.0',
    menuVersion: 'probe-half-override-v1',
    canteen: { canteenId: 'canteen-probe', name: '探针测试食堂' },
    windows: [
      { windowId: 'w-probe', name: '探针窗口', mealWindows: ['lunch'] },
    ],
    dishes: [
      {
        dishId: 'dish-probe',
        name: '探针米饭',
        kind: 'single',
        category: 'staple',
        riceDish: true,
        riceIncluded: false,
        nutrition: { energyKcal: 400, proteinDg: 100, fatDg: 100, carbDg: 200 },
        nutritionBasis: { source: 'probe', portionAssumption: 'test', estimated: false, note: 'probe' },
      },
    ],
    offers: [
      {
        offerId: 'offer-probe-full',
        dishId: 'dish-probe',
        windowId: 'w-probe',
        mealWindows: ['lunch'],
        portionCode: 'full',
        portionRatioNum: 1,
        portionRatioDen: 1,
        priceCents: 100,
        priceBasis: 'unitPrice',
      },
      {
        offerId: 'offer-probe-half-override',
        dishId: 'dish-probe',
        windowId: 'w-probe',
        mealWindows: ['lunch'],
        portionCode: 'half',
        portionRatioNum: 1,
        portionRatioDen: 2,
        priceCents: 100,
        priceBasis: 'unitPrice',
        nutritionOverride: { energyKcal: 200, proteinDg: 50, fatDg: 50, carbDg: 100 },
      },
    ],
    comboRules: [],
  };
  base.catalogHash = canonicalSha256(base, 'catalogHash');
  return base;
}

function main() {
  const args = parseArgs(process.argv);
  const wasmPath = path.resolve(process.cwd(), args.wasm);
  const nativePath = path.resolve(process.cwd(), args.native);
  const outPath = path.resolve(process.cwd(), args.out);

  const nutritionConfig = loadNutritionConfig();
  const mainCore = loadWasmInstance(wasmPath);

  console.log(`[bench:${args.label}] 0. Validating built-in West-1 catalog...`);
  const valRes = callWasm(mainCore, 'mp_validate_menu', {
    contractVersion: '1.0',
    requestId: 'req-validate-west1',
    catalog: WEST1_MENU_CATALOG,
  });
  if (!valRes.envelope.ok || !valRes.envelope.result?.valid) {
    throw new Error(`WEST1_MENU_CATALOG validation failed: ${JSON.stringify(valRes.envelope)}`);
  }

  // Suite 1: west1_real_3algo (matching real miniprogram 3-meal maxDpStates=32)
  console.log(`[bench:${args.label}] 1. Running west1_real_3algo (greedy / dp / branchAndBound)...`);
  const algoSpecs = [
    {
      algorithm: 'greedy',
      limits: { maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
      warmup: 2,
      runs: 10,
    },
    {
      algorithm: 'dp',
      limits: { maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
      warmup: 1,
      runs: 5,
    },
    {
      algorithm: 'branchAndBound',
      limits: { maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
      warmup: 1,
      runs: 5,
    },
  ];
  const west1Real3Algo = {};
  for (const spec of algoSpecs) {
    const req = makePlanRequest({
      requestId: `req-west1-${spec.algorithm.toLowerCase()}`,
      catalog: WEST1_MENU_CATALOG,
      nutritionConfig,
      algorithm: spec.algorithm,
      budgetCents: 3500,
      maxItemsPerMeal: 3,
      limits: spec.limits,
    });
    let lastWasmSummary = null;
    for (let w = 0; w < spec.warmup; w += 1) {
      const r = callWasm(mainCore, 'mp_plan', req);
      lastWasmSummary = summarizePlanEnvelope(r.envelope);
    }
    const timings = [];
    for (let i = 0; i < spec.runs; i += 1) {
      const r = callWasm(mainCore, 'mp_plan', req);
      timings.push(r.elapsedMs);
      lastWasmSummary = summarizePlanEnvelope(r.envelope);
    }
    const nativeRes = callNative(nativePath, 'plan', req);
    const nativeSummary = summarizePlanEnvelope(nativeRes.envelope);
    const parity =
      lastWasmSummary.status === nativeSummary.status &&
      lastWasmSummary.topPlanPriceCents === nativeSummary.topPlanPriceCents &&
      lastWasmSummary.topPlanDeviationBp === nativeSummary.topPlanDeviationBp &&
      lastWasmSummary.nodesEvaluated === nativeSummary.nodesEvaluated &&
      lastWasmSummary.statesEvaluated === nativeSummary.statesEvaluated;

    west1Real3Algo[spec.algorithm] = {
      wasmStats: computeStats(timings),
      nativeProcessWallMs: Number(nativeRes.wallMs.toFixed(3)),
      nativeWasmParity: parity,
      result: lastWasmSummary,
    };
  }

  // Suite 2: dp_scaling_ladder (fresh WASM instance per tier for clean peak memory measurement)
  console.log(`[bench:${args.label}] 2. Running dp_scaling_ladder (32 / 128 / 256 / 512)...`);
  const dpTiers = [
    { name: 's32', maxDpStates: 32, warmup: 1, runs: 3 },
    { name: 's128', maxDpStates: 128, warmup: 1, runs: 2 },
    { name: 's256', maxDpStates: 256, warmup: 0, runs: 1 },
    { name: 's512', maxDpStates: 512, warmup: 0, runs: 1 },
  ];
  const dpScalingLadder = {};
  for (const tier of dpTiers) {
    const tierCore = loadWasmInstance(wasmPath);
    const initialPages = wasmPages(tierCore);
    const req = makePlanRequest({
      requestId: `req-dp-ladder-${tier.name}`,
      catalog: WEST1_MENU_CATALOG,
      nutritionConfig,
      algorithm: 'dp',
      budgetCents: 5000,
      maxItemsPerMeal: 3,
      limits: {
        maxMealCandidatesPerMeal: 256,
        maxDpStates: tier.maxDpStates,
        maxSearchNodes: 50000,
        wallClockMs: null,
      },
    });
    for (let w = 0; w < tier.warmup; w += 1) {
      callWasm(tierCore, 'mp_plan', req);
    }
    const samples = [];
    let summary = null;
    for (let i = 0; i < tier.runs; i += 1) {
      const r = callWasm(tierCore, 'mp_plan', req);
      samples.push(r.elapsedMs);
      summary = summarizePlanEnvelope(r.envelope);
    }
    const peakPages = wasmPages(tierCore);
    dpScalingLadder[tier.name] = {
      config: {
        maxItemsPerMeal: 3,
        maxMealCandidatesPerMeal: 256,
        maxDpStates: tier.maxDpStates,
      },
      wasmStats: computeStats(samples),
      initialPages,
      peakMemoryPages: peakPages,
      peakMemoryBytes: peakPages * 65536,
      result: summary,
    };
  }

  // Suite 3: layer1_backtrack_cap_stress
  console.log(`[bench:${args.label}] 3. Running layer1_backtrack_cap_stress (maxItems=4, cap=20, x20)...`);
  const l1Core = loadWasmInstance(wasmPath);
  const l1InitialPages = wasmPages(l1Core);
  const l1Req = makePlanRequest({
    requestId: 'req-layer1-stress',
    catalog: WEST1_MENU_CATALOG,
    nutritionConfig,
    algorithm: 'greedy',
    budgetCents: 5000,
    maxItemsPerMeal: 4,
    limits: {
      maxMealCandidatesPerMeal: 20,
      maxDpStates: 32,
      maxSearchNodes: 50000,
      wallClockMs: null,
    },
  });
  const l1Samples = [];
  const l1PageTrace = [];
  let l1LastSummary = null;
  for (let i = 1; i <= 20; i += 1) {
    const r = callWasm(l1Core, 'mp_plan', l1Req);
    l1Samples.push(r.elapsedMs);
    l1LastSummary = summarizePlanEnvelope(r.envelope);
    if (i === 1 || i % 5 === 0) {
      l1PageTrace.push({ call: i, pages: wasmPages(l1Core), bytes: wasmPages(l1Core) * 65536 });
    }
  }
  const l1AfterFirstPages = l1PageTrace[0].pages;
  const l1FinalPages = wasmPages(l1Core);
  const layer1BacktrackCapStress = {
    capConfigured: 20,
    maxItemsPerMeal: 4,
    iterations: 20,
    initialPages: l1InitialPages,
    afterFirstCallPages: l1AfterFirstPages,
    finalPages: l1FinalPages,
    growthAfterFirstCallBytes: (l1FinalPages - l1AfterFirstPages) * 65536,
    pageTrace: l1PageTrace,
    wasmStats: computeStats(l1Samples),
    capsHit: l1LastSummary.capsHit,
    maxObservedBeforeCap: Math.max(
      0,
      ...l1LastSummary.capsHit
        .filter((c) => c.limit === 'maxMealCandidatesPerMeal')
        .map((c) => c.observed),
    ),
  };

  // Suite 4: heap_stability_loop
  console.log(`[bench:${args.label}] 4. Running heap_stability_loop (nut x50 + greedy x50 + dp x20)...`);
  const heapCore = loadWasmInstance(wasmPath);
  const heapInitialPages = wasmPages(heapCore);
  const nutReq = {
    contractVersion: '1.0',
    requestId: 'req-heap-nut',
    profile: makeStandardProfile(),
    nutritionConfig,
  };
  const greedyPlanReq = makePlanRequest({
    requestId: 'req-heap-plan-greedy',
    catalog: WEST1_MENU_CATALOG,
    nutritionConfig,
    algorithm: 'greedy',
    budgetCents: 3500,
    maxItemsPerMeal: 3,
    limits: { maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
  });
  const dpPlanReq = makePlanRequest({
    requestId: 'req-heap-plan-dp',
    catalog: WEST1_MENU_CATALOG,
    nutritionConfig,
    algorithm: 'dp',
    budgetCents: 3500,
    maxItemsPerMeal: 3,
    limits: { maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
  });
  const nutSamples = [];
  for (let i = 1; i <= 50; i += 1) {
    const r = callWasm(heapCore, 'mp_nutrition_target', nutReq);
    if (!r.envelope.ok) throw new Error('nutrition-target failed in heap loop');
    if (i === 1 || i % 10 === 0) {
      nutSamples.push({ call: i, pages: wasmPages(heapCore), bytes: wasmPages(heapCore) * 65536 });
    }
  }
  const greedySamples = [];
  for (let i = 1; i <= 50; i += 1) {
    const r = callWasm(heapCore, 'mp_plan', greedyPlanReq);
    if (!r.envelope.ok) throw new Error('plan(greedy) failed in heap loop');
    if (i === 1 || i % 10 === 0) {
      greedySamples.push({ call: i, pages: wasmPages(heapCore), bytes: wasmPages(heapCore) * 65536 });
    }
  }
  const dpSamples = [];
  for (let i = 1; i <= 20; i += 1) {
    const r = callWasm(heapCore, 'mp_plan', dpPlanReq);
    if (!r.envelope.ok) throw new Error('plan(dp) failed in heap loop');
    if (i === 1 || i % 5 === 0) {
      dpSamples.push({ call: i, pages: wasmPages(heapCore), bytes: wasmPages(heapCore) * 65536 });
    }
  }
  const heapFinalPages = wasmPages(heapCore);
  const dpCall1Pages = dpSamples[0].pages;
  const dpCall5Pages = dpSamples[1].pages;
  const heapStabilityLoop = {
    initialPages: heapInitialPages,
    nutritionTargetSamples: nutSamples,
    planGreedySamples: greedySamples,
    planDpSamples: dpSamples,
    finalPages: heapFinalPages,
    finalBytes: heapFinalPages * 65536,
    tailGrowthFromDpCall5Bytes: (heapFinalPages - dpCall5Pages) * 65536,
    growthFromDpCall1Bytes: (heapFinalPages - dpCall1Pages) * 65536,
  };

  // Suite 5: v1_defect_probes
  console.log(`[bench:${args.label}] 5. Running v1_defect_probes...`);
  const tamperedCatalog = { ...WEST1_MENU_CATALOG, catalogHash: 'sha256:' + '0'.repeat(64) };
  const tamperedReq = makePlanRequest({
    requestId: 'req-probe-tamper-hash',
    catalog: tamperedCatalog,
    nutritionConfig,
    algorithm: 'greedy',
    budgetCents: 3500,
    maxItemsPerMeal: 3,
    limits: { maxMealCandidatesPerMeal: 256, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
  });
  const tamperedRes = callWasm(mainCore, 'mp_plan', tamperedReq);

  const halfProbeCatalog = buildProbeHalfCatalog();
  const halfProbeReq = {
    contractVersion: '1.0',
    catalog: halfProbeCatalog,
    meal: 'lunch',
    offerIds: ['offer-probe-half-override'],
  };
  const halfProbeRes = callWasm(mainCore, 'mp_offer_nutrition', halfProbeReq);
  const halfOfferOut = halfProbeRes.envelope.result?.offers?.[0] ?? null;

  const capOvershootReq = makePlanRequest({
    requestId: 'req-probe-cap-overshoot',
    catalog: WEST1_MENU_CATALOG,
    nutritionConfig,
    algorithm: 'greedy',
    budgetCents: 5000,
    maxItemsPerMeal: 4,
    limits: { maxMealCandidatesPerMeal: 20, maxDpStates: 32, maxSearchNodes: 50000, wallClockMs: null },
  });
  const capOvershootRes = callWasm(mainCore, 'mp_plan', capOvershootReq);
  const capOvershootSummary = summarizePlanEnvelope(capOvershootRes.envelope);

  const output = {
    schema: 'mp-v1-v2-benchmark-v1',
    label: args.label,
    generatedAt: new Date().toISOString(),
    environment: {
      nodeVersion: process.version,
      platform: `${os.platform()} ${os.release()}`,
      cpuModel: os.cpus()?.[0]?.model ?? 'unknown',
    },
    artifacts: {
      wasmPath: path.relative(process.cwd(), wasmPath).replace(/\\/g, '/'),
      wasmBytes: mainCore.bytes.length,
      wasmSha256: mainCore.sha256,
      wasmImports: mainCore.imports,
      wasmExportCount: mainCore.exportList.length,
      nativeExe: path.relative(process.cwd(), nativePath).replace(/\\/g, '/'),
    },
    menuBaseline: {
      menuVersion: WEST1_MENU_SOURCE.menuVersion,
      windowCount: WEST1_MENU_SOURCE.windowCount,
      dishCount: WEST1_MENU_SOURCE.dishCount,
      offerCount: WEST1_MENU_SOURCE.offerCount,
      catalogHash: WEST1_MENU_CATALOG.catalogHash,
      validateMenuElapsedMs: Number(valRes.elapsedMs.toFixed(3)),
    },
    suites: {
      west1_real_3algo: west1Real3Algo,
      dp_scaling_ladder: dpScalingLadder,
      layer1_backtrack_cap_stress: layer1BacktrackCapStress,
      heap_stability_loop: heapStabilityLoop,
      v1_defect_probes: {
        probe_tampered_catalog_hash: {
          ok: Boolean(tamperedRes.envelope.ok),
          errorCode: tamperedRes.envelope.error?.code ?? null,
          status: tamperedRes.envelope.result?.status ?? null,
          expectedInV2: 'ok=false, errorCode=INVALID_INPUT',
        },
        probe_half_override_nutrition: {
          ok: Boolean(halfProbeRes.envelope.ok),
          declaredOverrideEnergyKcal: 200,
          returnedNutrition: halfOfferOut ? halfOfferOut.nutrition : null,
          expectedInV2: 'energyKcal=200 (v1 double-scaled to 100)',
        },
        probe_layer1_cap_overshoot: {
          capConfigured: 20,
          capsHit: capOvershootSummary.capsHit,
          maxObservedBeforeCap: Math.max(
            0,
            ...capOvershootSummary.capsHit
              .filter((c) => c.limit === 'maxMealCandidatesPerMeal')
              .map((c) => c.observed),
          ),
          expectedInV2: 'maxObservedBeforeCap=21 (immediate stop on cap+1)',
        },
      },
    },
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`[bench:${args.label}] Benchmark saved -> ${outPath}`);
  console.log('--- Headline ---');
  console.log(
    JSON.stringify(
      {
        west1_3algo_median_ms: {
          greedy: west1Real3Algo.greedy.wasmStats.medianMs,
          dp: west1Real3Algo.dp.wasmStats.medianMs,
          branchAndBound: west1Real3Algo.branchAndBound.wasmStats.medianMs,
        },
        dp_scaling_ladder_ms_and_pages: {
          s32: { ms: dpScalingLadder.s32.wasmStats.medianMs, pages: dpScalingLadder.s32.peakMemoryPages },
          s128: { ms: dpScalingLadder.s128.wasmStats.medianMs, pages: dpScalingLadder.s128.peakMemoryPages },
          s256: { ms: dpScalingLadder.s256.wasmStats.medianMs, pages: dpScalingLadder.s256.peakMemoryPages },
          s512: { ms: dpScalingLadder.s512.wasmStats.medianMs, pages: dpScalingLadder.s512.peakMemoryPages },
        },
        layer1_backtrack_stress: {
          maxObservedBeforeCap: layer1BacktrackCapStress.maxObservedBeforeCap,
          growthAfterFirstCallBytes: layer1BacktrackCapStress.growthAfterFirstCallBytes,
          medianMs: layer1BacktrackCapStress.wasmStats.medianMs,
        },
        heap_stability_loop: {
          tailGrowthFromDpCall5Bytes: heapStabilityLoop.tailGrowthFromDpCall5Bytes,
          growthFromDpCall1Bytes: heapStabilityLoop.growthFromDpCall1Bytes,
          finalBytes: heapStabilityLoop.finalBytes,
        },
        probes: output.suites.v1_defect_probes,
      },
      null,
      2,
    ),
  );
}

main();
