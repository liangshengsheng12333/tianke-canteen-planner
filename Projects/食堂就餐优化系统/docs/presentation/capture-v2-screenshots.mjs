import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const WECHATIDE_CMD = 'D:\\微信小程序\\微信web开发者工具\\wechatide.cmd';
const CLIENT_NAME = 'DeepSeek';
const PROJECT_PATH = 'D:\\项目\\cpp\\Projects\\食堂就餐优化系统\\miniprogram';
const OUT_DIR = 'D:\\项目\\cpp\\Projects\\食堂就餐优化系统\\docs\\presentation\\assets\\v2-screenshots';

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

function runIde(args) {
  const res = spawnSync(
    'cmd.exe',
    ['/c', WECHATIDE_CMD, '-c', CLIENT_NAME, ...args],
    { encoding: 'utf8', windowsHide: true },
  );
  const stdout = (res.stdout || '').trim();
  const stderr = (res.stderr || '').trim();
  const raw = `${stdout}\n${stderr}`.trim();
  const parsed = extractJson(stdout) || extractJson(raw);
  if (res.status !== 0 && !parsed?.ok) {
    throw new Error(`wechatide ${args[0]} failed (exit=${res.status}): ${raw}`);
  }
  if (parsed && parsed.ok === false) {
    throw new Error(`wechatide ${args[0]} returned ok=false: ${raw}`);
  }
  return { raw, parsed };
}

function unwrapResult(node) {
  let cur = node;
  for (let i = 0; i < 4; i += 1) {
    if (cur && typeof cur === 'object' && 'result' in cur && cur.result && typeof cur.result === 'object') {
      cur = cur.result;
    } else {
      break;
    }
  }
  return cur;
}

function evalInApp(fnBody) {
  const compact = fnBody.replace(/\s+/g, ' ').trim();
  const { parsed, raw } = runIde([
    'automation_evaluate',
    '--project',
    PROJECT_PATH,
    '--fn-source',
    compact,
  ]);
  if (!parsed) {
    throw new Error(`automation_evaluate returned non-JSON: ${raw}`);
  }
  return unwrapResult(parsed);
}

function getPageData() {
  const { parsed, raw } = runIde([
    'automation_page_action',
    '--project',
    PROJECT_PATH,
    '--action',
    'getData',
  ]);
  if (!parsed) {
    throw new Error(`getData returned non-JSON: ${raw}`);
  }
  return unwrapResult(parsed);
}

function setTheme(mode) {
  const expectedClass = mode === 'dark' ? 'tk-dark' : 'tk-light';
  runIde([
    'automation_navigate',
    '--project',
    PROJECT_PATH,
    '--action',
    'reLaunch',
    '--url',
    '/pages/appearance/index',
  ]);
  sleep(1200);
  const res = evalInApp(`function(){
    var pages = getCurrentPages();
    var p = pages[pages.length - 1];
    p.onSelect({ currentTarget: { dataset: { value: '${mode}' } } });
    return { themeClass: p.data.themeClass, preference: p.data.preference };
  }`);
  if (res?.themeClass !== expectedClass) {
    throw new Error(`setTheme('${mode}') expected ${expectedClass}, got ${JSON.stringify(res)}`);
  }
}

function capturePage(url, fileName, expectedTheme) {
  runIde([
    'automation_navigate',
    '--project',
    PROJECT_PATH,
    '--action',
    'reLaunch',
    '--url',
    url,
  ]);
  sleep(1500);
  evalInApp(`function(){
    var pages = getCurrentPages();
    var p = pages[pages.length - 1];
    if (typeof p.reload === 'function') { p.reload(); }
    else if (typeof p.onShow === 'function') { p.onShow(); }
    return { route: p.route, themeClass: p.data && p.data.themeClass };
  }`);
  sleep(1200);
  const pageData = getPageData();
  const actualTheme = pageData?.themeClass ?? pageData?.data?.themeClass;
  if (actualTheme !== expectedTheme) {
    throw new Error(`Page ${url} themeClass mismatch: expected ${expectedTheme}, got ${actualTheme}`);
  }
  const outPath = path.join(OUT_DIR, fileName);
  runIde([
    'simulator_screenshot',
    '--project',
    PROJECT_PATH,
    '--path',
    outPath,
    '--wait',
    '1',
    '--optimize',
    'false',
  ]);
  return { url, fileName, outPath, themeClass: actualTheme };
}

function inspectPng(filePath) {
  const buf = fs.readFileSync(filePath);
  const magic = buf.subarray(0, 8).toString('hex');
  if (magic !== '89504e470d0a1a0a') {
    throw new Error(`Not a valid PNG file: ${filePath} (magic=${magic})`);
  }
  const ihdr = buf.subarray(12, 16).toString('ascii');
  if (ihdr !== 'IHDR') {
    throw new Error(`Missing IHDR chunk in ${filePath}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  return { bytes: buf.length, width, height, sha256 };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const status = runIde(['check_wechatide_status']);
  runIde(['open_project_window', '--project', PROJECT_PATH, '--window-mode', 'fullMode']);
  sleep(7000);
  runIde(['simulator_open_page', '--project', PROJECT_PATH, '--page', 'pages/home/index']);
  sleep(2500);

  const planSummary = evalInApp(`async function(){
    var s = getApp().globalData.store;
    var reset = s.resetLocalData();
    var saveProfile = s.saveProfile(s.getProfileView().draft);
    var saveSettings = s.saveSettings({ algorithm: 'dp' });
    var target = await s.computeTarget();
    var plan = await s.refreshPlan();
    var home = s.getHomeView();
    return {
      resetOk: reset.ok,
      saveProfileOk: saveProfile.ok,
      saveSettingsOk: saveSettings.ok,
      targetOk: target.ok,
      planOk: plan.ok,
      planStatus: plan.status,
      menuSource: home.menu && home.menu.source,
      menuWindows: home.menu && home.menu.windowCount,
      menuDishes: home.menu && home.menu.dishCount,
      mealCount: home.meals ? home.meals.length : 0,
      itemsPerMeal: (home.meals || []).map(function(m){ return m.items ? m.items.length : 0; })
    };
  }`);
  if (!planSummary?.planOk) {
    throw new Error(`Simulator failed to compute real plan: ${JSON.stringify(planSummary)}`);
  }

  const shots = [];
  const pages = [
    { key: 'home', url: '/pages/home/index' },
    { key: 'menu', url: '/pages/menu/index' },
    { key: 'budget', url: '/pages/budget/index' },
  ];

  for (const mode of ['light', 'dark']) {
    const expectedTheme = mode === 'dark' ? 'tk-dark' : 'tk-light';
    setTheme(mode);
    for (const p of pages) {
      const fileName = `v2-${p.key}-${mode}.png`;
      const cap = capturePage(p.url, fileName, expectedTheme);
      const png = inspectPng(cap.outPath);
      shots.push({ ...cap, mode, ...png });
    }
  }

  // 还原默认浅色外观，避免影响后续打开体验。
  setTheme('light');

  for (const p of pages) {
    const light = shots.find((s) => s.fileName === `v2-${p.key}-light.png`);
    const dark = shots.find((s) => s.fileName === `v2-${p.key}-dark.png`);
    if (!light || !dark || light.sha256 === dark.sha256) {
      throw new Error(`Light/dark screenshots must differ for ${p.key}`);
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        loginUser: status.parsed?.result?.loginUser?.nickName || null,
        planSummary,
        shots,
      },
      null,
      2,
    ),
  );
}

main();
