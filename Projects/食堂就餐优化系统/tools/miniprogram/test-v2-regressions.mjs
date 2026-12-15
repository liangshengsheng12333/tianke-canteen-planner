import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createMockWx, createRealInstantiate, importTs, wasmPath } from './t05-test-helpers.mjs';

const { pairingText } = await importTs('utils', 'nutrition-display.ts');
test('搭配提示列出两种缺项，并保留类别未知提示', () => {
  assert.match(pairingText(['staple']), /蛋白质食物.*蔬菜|蔬菜.*蛋白质食物/);
  assert.equal(pairingText(['staple', null]), '搭配信息待补');
});

const { AppStore } = await importTs('domain', 'store.ts');
const { STORAGE_KEY, createInitialState } = await importTs('domain', 'app-state.ts');
const { SIMULATED_CATALOG } = await importTs('config', 'simulated-menu.ts');
const { WEST1_MENU_CATALOG } = await importTs('config', 'west1-menu.ts');
const { buildBudgetView, summarizeMonthLogs } = await importTs('domain', 'logs.ts');
const { serializeBackup } = await importTs('domain', 'backup.ts');
const { resetCore } = await importTs('utils', 'core-runtime.ts');
const start = new Date(2026, 11, 4, 23, 59);
const nextDay = new Date(2026, 11, 5, 0, 1);
const profile = {
  sex: 'male', ageYears: 20, heightMm: 1750, weightGrams: 70000, bodyFatPermille: null,
  activityLevel: 'moderate', goalType: 'fatLoss', manualTargets: null, trainingPreference: false,
  dietaryFlags: { pregnancyOrLactation: false, medicalDietManagement: false }, tastes: [],
};

function testStore(t, options = {}) {
  let now = start;
  resetCore();
  const mock = createMockWx(options.state ? { seed: { [STORAGE_KEY]: options.state } } : {});
  t.after(mock.install());
  t.after(resetCore);
  const store = new AppStore({ now: () => now, instantiate: options.instantiate || createRealInstantiate(), wasmPath });
  assert.equal(store.init().ok, true);
  return { store, mock, advance: () => { now = nextDay; } };
}

async function testPage(t, name, store) {
  const previous = { Page: globalThis.Page, getApp: globalThis.getApp };
  let page;
  globalThis.Page = (options) => { page = options; };
  globalThis.getApp = () => ({ globalData: { store } });
  t.after(() => Object.assign(globalThis, previous));
  await importTs('pages', name, 'index.ts');
  assert.ok(page);
  page.setData = (updates) => Object.assign(page.data, updates);
  return page;
}

function manualLog(name, price, energy) {
  return {
    name, quantity: 1, portionCode: 'full', priceKnown: price !== null, unitPriceCents: price, clientToken: name,
    nutrition: energy === null ? null : { energyKcal: energy, proteinDg: 0, fatDg: 0, carbDg: 0 },
  };
}

test('旧版每餐上限 20 的存档依然可以生成方案', async (t) => {
  const state = createInitialState(start);
  state.settings.maxItemsPerMeal = 20;
  const { store } = testStore(t, { state });
  assert.equal(store.saveProfile(profile).ok, true);
  const outcome = await store.refreshPlan();
  assert.equal(outcome.ok, true, outcome.message);
  assert.equal(JSON.parse(store.getLastPlanRequest()).plannerConfig.maxItemsPerMeal, 8);
  assert.equal(store.saveSettings({ maxItemsPerMeal: 9 }).ok, false);
});

test('已经售罄的菜不会清掉随后生成的换菜锁', (t) => {
  const state = createInitialState(start);
  state.catalog = SIMULATED_CATALOG;
  const day = state.days[state.activeDate];
  day.soldOut.push({ businessDate: state.activeDate, meal: 'lunch', windowId: 'w-main',
    dishId: 'dish-chicken', createdAt: start.toISOString() });
  day.itemLocks.push({ meal: 'lunch', offerId: 'offer-greens', quantity: 1, source: 'swap' });
  const { store, mock } = testStore(t, { state });
  const writes = mock.control.writeCount;
  assert.equal(store.markSoldOut('lunch', 'dish-chicken', 'w-main').ok, true);
  assert.deepEqual(store.peekState().days[state.activeDate].itemLocks, day.itemLocks);
  assert.equal(mock.control.writeCount, writes);
  assert.equal(store.markSoldOut('lunch', 'dish-greens', 'w-main').ok, true);
  assert.deepEqual(store.peekState().days[state.activeDate].itemLocks, []);
});

test('冷启动规划在核心就绪前跨日时丢弃昨天请求', async (t) => {
  const { store, advance } = testStore(t);
  assert.equal(store.saveProfile(profile).ok, true);
  const before = store.peekState().activeDate;
  const pending = store.refreshPlan();
  advance();
  const result = await pending;
  assert.equal(result.stale, true);
  assert.equal(store.peekState().days[before].plan, null);
});

test('规划已进入核心但在业务日切换后完成时，不提交旧结果', async (t) => {
  const instantiate = createRealInstantiate();
  const { store, advance } = testStore(t, { instantiate: async (...args) => {
    const { instance } = await instantiate(...args);
    const exports = {
      ...instance.exports,
      mp_plan: (...params) => {
        const result = instance.exports.mp_plan(...params);
        advance();
        return result;
      },
    };
    return { instance: { exports } };
  } });
  assert.equal(store.saveProfile(profile).ok, true);
  const before = store.peekState().activeDate;
  assert.equal((await store.refreshPlan()).stale, true);
  assert.equal(store.peekState().days[before].plan, null);
});

test('开始新菜单预检立即使上一张凭证失效', async (t) => {
  const { store } = testStore(t);
  const text = JSON.stringify(SIMULATED_CATALOG);
  const first = await store.preflightMenu(text, 'first.json');
  assert.equal(first.ok, true, first.message);
  const pending = store.preflightMenu(text, 'second.json');
  assert.equal(store.applyMenu(first).ok, false);
  const second = await pending;
  assert.equal(second.ok, true, second.message);
  assert.equal(store.applyMenu(second).ok, true);
});

test('两次菜单预检都在等待核心时只有最后一次有效', async (t) => {
  const { store } = testStore(t);
  const text = JSON.stringify(SIMULATED_CATALOG);
  const [older, newer] = await Promise.all([
    store.preflightMenu(text, 'older.json'), store.preflightMenu(text, 'newer.json'),
  ]);
  assert.match(older.message, /已过期/);
  assert.equal(store.applyMenu(newer).ok, true);
  assert.equal(store.peekState().catalogMeta.importedFileName, 'newer.json');
});

test('首页规划与目标重算共用一次冷启动实例化', async (t) => {
  const instantiate = createRealInstantiate();
  let calls = 0;
  const { store } = testStore(t, { instantiate: (...args) => {
    calls += 1;
    return instantiate(...args);
  } });
  assert.equal(store.saveProfile(profile).ok, true);
  const result = await Promise.all([store.refreshPlan(), store.computeTarget()]);
  assert.ok(result.every((outcome) => outcome.ok));
  assert.equal(calls, 1);
});

test('缺少全局 performance 时核心使用微信高精度时钟', async (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'performance');
  Object.defineProperty(globalThis, 'performance', { configurable: true, value: undefined });
  t.after(() => Object.defineProperty(globalThis, 'performance', descriptor));
  const instantiate = createRealInstantiate();
  let sampled;
  const { store, mock } = testStore(t, { instantiate: (path, imports) => {
    sampled = imports.env.mp_monotonic_ms();
    return instantiate(path, imports);
  } });
  mock.wx.getPerformance = () => ({ now: () => 123.5 });
  assert.equal((await store.ensureCoreLoaded()).ok, true);
  assert.equal(sampled, 123.5);
});

test('资料页退出后，延迟返回的计算失败不会弹到下一页', async (t) => {
  const { store, mock } = testStore(t);
  assert.equal(store.saveProfile(profile).ok, true);
  mock.control.failuresAfter = mock.control.writeCount;
  const page = await testPage(t, 'profile-edit', store);
  let toasts = 0;
  mock.wx.showToast = () => { toasts += 1; };
  const computing = page.recomputeTarget();
  page.onUnload?.();
  await computing;
  assert.equal(toasts, 0);
});

test('跨日后的菜单替换需要重新展示当天会受影响的数据', async (t) => {
  const { store, advance } = testStore(t);
  const pre = await store.preflightMenu(JSON.stringify(SIMULATED_CATALOG), 'yesterday.json');
  assert.equal(pre.ok, true, pre.message);
  advance();
  assert.equal(store.applyMenu(pre).ok, false);
});

test('重新导入西一菜单后，来源为导入，同时保留西一已启用标记', async (t) => {
  const { store } = testStore(t);
  const page = await testPage(t, 'menu', store);
  page.reload();
  assert.equal(page.data.view.info.source, 'builtin');
  const preflight = await store.preflightMenu(JSON.stringify(WEST1_MENU_CATALOG), 'west1.json');
  assert.equal(store.applyMenu(preflight).ok, true);
  page.reload();
  assert.equal(page.data.view.info.source, 'imported');
  assert.equal(page.data.west1Applied, true);
  const wxml = readFileSync(new URL('../../miniprogram/src/pages/menu/index.wxml', import.meta.url), 'utf8');
  assert.match(wxml, /class="row-label">来源<\/text>\s*<text class="row-value">\{\{[^\n]*view\.info\.source === 'builtin'/);
});

test('预算未知时仍保留已知支出证实的最低超额', (t) => {
  const { store } = testStore(t);
  assert.equal(store.saveSettings({ budgetCents: 1000 }).ok, true);
  assert.equal(store.addManualLog('breakfast', manualLog('known', 900, null)).ok, true);
  assert.equal(store.addManualLog('breakfast', manualLog('unknown', null, 0)).ok, true);
  const state = store.peekState();
  const day = state.days[state.activeDate];
  const budget = buildBudgetView(state.settings, day, {
    budgetCents: 1000, plannedTotalCents: 300, plannedTotalKnownCents: 300,
    remainingBudgetKnownCents: null, priceIncomplete: false, overBudget: false,
    withinBudgetKnownAmounts: false, overageCents: null, checkBasis: 'known_only',
  });
  assert.deepEqual([budget.overBudget, budget.overageCents, budget.unknownPriceItemCount], [true, 200, 1]);
  const summary = summarizeMonthLogs(state.activeDate.slice(0, 7), [{ businessDate: state.activeDate, day }]);
  assert.deepEqual([summary.knownEnergyKcal, summary.energyIncomplete, summary.hasKnownEnergy], [0, true, true]);
  const unknownPlan = buildBudgetView(state.settings, day, {
    budgetCents: 1000, plannedTotalCents: null, plannedTotalKnownCents: 300,
    remainingBudgetKnownCents: null, priceIncomplete: true, overBudget: false,
    withinBudgetKnownAmounts: false, overageCents: null, checkBasis: 'known_only',
  });
  assert.equal(unknownPlan.plannedLabel, '已知 ￥3.00（含未填项）');
});

test('偏好重算返回时保留期间输入的新草稿', async (t) => {
  const { store } = testStore(t);
  assert.equal(store.saveProfile(profile).ok, true);
  const page = await testPage(t, 'budget', store);
  page.reload();
  page.onTastesInput({ detail: { value: '清淡' } });
  const saving = page.onSavePreferences();
  page.onTastesInput({ detail: { value: '少辣' } });
  await saving;
  assert.equal(page.data.tastesText, '少辣');
  assert.deepEqual(store.getProfileView().draft.tastes, ['清淡']);
  assert.equal(page.data.prefSaving, false);
});

test('记录页跨日时拒绝昨天打开的结束餐次弹窗', async (t) => {
  const { store, mock, advance } = testStore(t);
  const page = await testPage(t, 'logs', store);
  assert.equal(store.addManualLog('breakfast', manualLog('known zero', 0, 0)).ok, true);
  assert.equal(store.addManualLog('breakfast', manualLog('unknown energy', null, null)).ok, true);
  let modal;
  mock.wx.showModal = (options) => { modal = options; };
  page.onShow();
  assert.equal(page.data.monthEnergyLabel, '0 kcal（含未填项）');
  const before = page.data.todayDate;
  page.onEndMeal({ currentTarget: { dataset: { meal: 'lunch' } } });
  assert.ok(modal);
  advance();
  modal.success({ confirm: true });
  const state = store.peekState();
  assert.notEqual(page.data.todayDate, before);
  assert.equal(page.data.readonly, true);
  assert.deepEqual(state.days[before].endedMeals, []);
  assert.deepEqual(state.days[state.activeDate].endedMeals, []);
});

test('已结束餐次可补记，且补记后不能再结束', async (t) => {
  const { store } = testStore(t);
  assert.equal(store.endMeal('lunch').ok, true);
  assert.equal(store.confirmMeal('lunch', {}).ok, false);
  assert.equal(store.addManualLog('lunch', manualLog('补记', 0, 0)).ok, true);
  assert.equal(store.endMeal('lunch').ok, false);
  const lunch = store.getLogsView().meals.find((meal) => meal.meal === 'lunch');
  assert.deepEqual([lunch.ended, lunch.confirmed], [false, true]);
});

test('加载或恢复旧存档时，有效记录优先于遗留的结束标记', async (t) => {
  const original = testStore(t).store;
  assert.equal(original.addManualLog('lunch', manualLog('补记', 0, 0)).ok, true);
  const state = structuredClone(original.peekState());
  state.days[state.activeDate].endedMeals.push('lunch');
  const { store } = testStore(t, { state });
  const lunch = store.getLogsView().meals.find((meal) => meal.meal === 'lunch');
  assert.deepEqual([lunch.ended, lunch.confirmed], [false, true]);
  assert.equal(store.revokeLog(lunch.active[0].recordId).ok, true);
  assert.equal(store.getLogsView().meals.find((meal) => meal.meal === 'lunch').ended, false);
  const backup = serializeBackup(state, start);
  const preflight = await store.preflightRestore(backup.text);
  assert.equal(preflight.ok, true);
  const restored = await store.applyRestore(preflight);
  assert.equal(restored.comparison.at(-1).equal, true, '摘要核对基于原始备份');
  const restoredLunch = store.getLogsView().meals.find((meal) => meal.meal === 'lunch');
  assert.deepEqual([restoredLunch.ended, restoredLunch.confirmed], [false, true]);
});

test('自选跨午夜不能把昨天的草稿写进今天', async (t) => {
  const { store, advance } = testStore(t);
  const page = await testPage(t, 'self-pick', store);
  page.onLoad({ meal: 'lunch' });
  await page.reload();
  const row = page.data.offers.find((offer) => !offer.soldOut);
  page.onToggleOffer({ currentTarget: { dataset: { offerId: row.offerId } } });
  assert.equal(page.data.canConfirm, true);
  advance();
  await page.onConfirm();
  const state = store.peekState();
  assert.deepEqual(Object.values(state.days).flatMap((day) => day.logs), []);
  assert.deepEqual(page.data.selections, []);
});

test('首页换菜双击只打开一个弹窗，旧日期的按钮不会结束今天的餐', async (t) => {
  const { store, mock, advance } = testStore(t);
  assert.equal(store.saveProfile(profile).ok, true);
  const outcome = await store.refreshPlan();
  assert.equal(outcome.ok, true, outcome.message);
  const page = await testPage(t, 'home', store);
  page.applyHome(store.getHomeView());
  const lunch = page.findMeal('lunch');
  const candidate = lunch.swappableOffers.find((offer) => !lunch.items.some((item) => item.offerId === offer.offerId));
  assert.ok(candidate);
  const previous = structuredClone(store.peekState());
  const unavailable = await store.swapOffer('lunch', 'offer-removed', candidate.offerId);
  assert.match(unavailable.message, /已不在当前推荐/);
  assert.deepEqual(store.peekState(), previous);
  const tap = { currentTarget: { dataset: { meal: 'lunch', offer: lunch.items[0].offerId } } };
  const sheets = [];
  mock.wx.showActionSheet = (options) => sheets.push(options);
  const pending = page.onSwapItem(tap);
  await page.onSwapItem(tap);
  assert.equal(sheets.length, 1);
  sheets[0].fail({ errMsg: 'showActionSheet:fail cancel' });
  await pending;
  assert.equal(page.data.refreshing, false);

  advance();
  page.onEndMeal(tap);
  const state = store.peekState();
  assert.deepEqual(Object.values(state.days).flatMap((day) => day.endedMeals), []);
  assert.equal(page.data.view.businessDate, state.activeDate);
});

test('目标提交写盘失败会报告失败，清库后不会提交正在等待的目标', async (t) => {
  const { store, mock } = testStore(t);
  assert.equal(store.saveProfile(profile).ok, true);
  mock.control.failuresAfter = mock.control.writeCount;
  const result = await store.computeTarget();
  assert.equal(result.ok, false);
  assert.match(result.message, /保存失败/);
  assert.equal(store.peekState().target, null);
  mock.control.failuresAfter = Infinity;
  const pending = store.computeTarget();
  assert.equal(store.resetLocalData().ok, true);
  assert.match((await pending).message, /过期/);
  assert.equal(store.peekState().target, null);
});
