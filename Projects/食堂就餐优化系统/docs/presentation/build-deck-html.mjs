import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const deckSrcDir = path.join(__dirname, 'deck-src');
const packScriptPath = path.join(deckSrcDir, 'pack-assets.py');
const assetsJsonPath = path.join(deckSrcDir, '.inline-assets-cache.json');
const deckDataJsPath = path.join(__dirname, 'deck-data.js');
const outHtmlPath = path.join(__dirname, '天科食客v2.0-答辩演示.html');

function readUtf8NoBom(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    throw new Error(`File has UTF-8 BOM: ${filePath}`);
  }
  return buf.toString('utf8');
}

function safeInlineScript(label, code) {
  if (/<\/script/i.test(code)) {
    throw new Error(`Inline script "${label}" contains forbidden literal </script`);
  }
  return code;
}

function invokeWasmNode(core, entry, requestObj) {
  const { memory, mp_alloc, mp_free } = core.instance.exports;
  const input = Buffer.from(JSON.stringify(requestObj), 'utf8');
  const inputPtr = mp_alloc(input.length);
  if (!(inputPtr > 0)) throw new Error(`${entry}: mp_alloc failed`);
  try {
    new Uint8Array(memory.buffer, inputPtr, input.length).set(input);
    const resultPtr = core.instance.exports[entry](inputPtr, input.length);
    if (!(resultPtr > 0)) throw new Error(`${entry}: empty result block`);
    try {
      const view = new DataView(memory.buffer);
      const size = view.getUint32(resultPtr, true);
      if (!(size > 0) || view.getUint32(resultPtr + 4, true) !== 0 || view.getUint8(resultPtr + 8 + size) !== 0) {
        throw new Error(`${entry}: ABI framing invalid`);
      }
      const text = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(memory.buffer, resultPtr + 8, size));
      return JSON.parse(text);
    } finally {
      mp_free(resultPtr);
    }
  } finally {
    mp_free(inputPtr);
  }
}

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value !== null && typeof value === 'object') {
    const byteOrder = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
    return '{' + Object.keys(value).sort(byteOrder)
      .map((key) => canonicalJson(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value).replace(/\\(?:["\\]|[bfnrt])/g, (escape) => {
    const code = { '\\b': '08', '\\f': '0c', '\\n': '0a', '\\r': '0d', '\\t': '09' }[escape];
    return code ? '\\u00' + code : escape;
  });
}

async function normalizeSubsetVersionWithWasm(deckDataObj) {
  const aa = deckDataObj.algoAnimation;
  if (!aa || !aa.miniCatalog || !aa.miniRequest) return deckDataObj;
  const newVer = 'west1-lunch-subset';
  aa.miniCatalog.menuVersion = newVer;
  aa.miniRequest.catalog.menuVersion = newVer;

  const withoutHash = { ...aa.miniCatalog };
  delete withoutHash.catalogHash;
  const newHash = 'sha256:' + createHash('sha256').update(canonicalJson(withoutHash)).digest('hex');
  aa.miniCatalog.catalogHash = newHash;
  aa.miniRequest.catalog.catalogHash = newHash;

  const v2Bytes = Buffer.from(deckDataObj.wasm.v2.base64, 'base64');
  const core = await WebAssembly.instantiate(v2Bytes, {
    env: { mp_monotonic_ms: () => performance.now() }
  });

  const reVal = invokeWasmNode(core, 'mp_validate_menu', aa.miniCatalog);
  if (!reVal.ok || !reVal.result || !reVal.result.valid || reVal.result.computedCatalogHash !== newHash) {
    throw new Error(`Re-validated miniCatalog failed: ${JSON.stringify(reVal)}`);
  }

  for (const algo of ['greedy', 'dp', 'branchAndBound']) {
    const req = {
      ...aa.miniRequest,
      plannerConfig: { ...aa.miniRequest.plannerConfig, algorithm: algo }
    };
    const res = invokeWasmNode(core, 'mp_plan', req);
    if (!res.ok) {
      throw new Error(`miniRequest/${algo} failed after subset version update`);
    }
    aa.coreGroundTruth[algo] = res;
  }
  return deckDataObj;
}

// 1. Always build inline assets cleanly from repo-relative assets/
execFileSync('python', [packScriptPath], { cwd: __dirname, stdio: 'inherit' });

const stylesCss = readUtf8NoBom(path.join(deckSrcDir, 'styles.css'));
const slides0105Html = readUtf8NoBom(path.join(deckSrcDir, 'slides-01-05.html'));
const slides0610Html = readUtf8NoBom(path.join(deckSrcDir, 'slides-06-10.html'));
const slides1115Html = readUtf8NoBom(path.join(deckSrcDir, 'slides-11-15.html'));

// 2. Load deck-data.js into a sandbox, update subset menuVersion to public identifier & recompute genuine hash/groundTruth via wasm.v2
const rawDeckDataJs = readUtf8NoBom(deckDataJsPath);
const vmCtx = { window: {} };
vm.runInNewContext(rawDeckDataJs, vmCtx, { filename: 'deck-data.js', timeout: 5000 });
await normalizeSubsetVersionWithWasm(vmCtx.window.__DECK_DATA__);
const deckDataJs = safeInlineScript('deck-data.js', `window.__DECK_DATA__ = ${JSON.stringify(vmCtx.window.__DECK_DATA__)};\n`);

const assetsObj = JSON.parse(readUtf8NoBom(assetsJsonPath));
const assetsJs = safeInlineScript(
  'inline-assets',
  `window.__DECK_ASSETS__ = ${JSON.stringify(assetsObj)};\n`
);
const qaExtraJs = safeInlineScript('qa-quality-data.js', readUtf8NoBom(path.join(deckSrcDir, 'qa-quality-data.js')));
const shellJs = safeInlineScript('shell.js', readUtf8NoBom(path.join(deckSrcDir, 'shell.js')));
const slides0105Js = safeInlineScript('slides-01-05.js', readUtf8NoBom(path.join(deckSrcDir, 'slides-01-05.js')));
const slides0610Js = safeInlineScript('slides-06-10.js', readUtf8NoBom(path.join(deckSrcDir, 'slides-06-10.js')));
const slides1115Js = safeInlineScript('slides-11-15.js', readUtf8NoBom(path.join(deckSrcDir, 'slides-11-15.js')));

if (/-(?:clamp|min|max)\s*\(/i.test(stylesCss)) {
  throw new Error('styles.css contains forbidden negated CSS function');
}

// Normalize any residual legacy cobalt (#1F2BE0 / rgba(31,43,224,...)) in inline styles to semantic cobalt #2563EB (rgba(37,99,235,...))
const normalizeLegacyCobalt = (text) =>
  text
    .replace(/rgba\(\s*31\s*,\s*43\s*,\s*224\s*,/gi, 'rgba(37, 99, 235,')
    .replace(/rgb\(\s*31\s*,\s*43\s*,\s*224\s*\)/gi, 'rgb(37, 99, 235)')
    .replace(/#1f2be0\b/gi, '#2563EB');

const cleanStylesCss = normalizeLegacyCobalt(stylesCss);
const cleanSlides0105Html = normalizeLegacyCobalt(slides0105Html);
const cleanSlides0610Html = normalizeLegacyCobalt(slides0610Html);
const cleanSlides1115Html = normalizeLegacyCobalt(slides1115Html);
const cleanSlides0105Js = normalizeLegacyCobalt(slides0105Js);
const cleanSlides0610Js = normalizeLegacyCobalt(slides0610Js);
const cleanSlides1115Js = normalizeLegacyCobalt(slides1115Js);

const html = [
  '<!DOCTYPE html>',
  '<html lang="zh-CN" data-theme="light">',
  '<head>',
  '  <meta charset="UTF-8">',
  '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
  '  <title>天科食客 v2.0｜面向高校食堂的多约束就餐优化系统</title>',
  '  <style>',
  cleanStylesCss,
  '  </style>',
  '</head>',
  '<body>',
  '  <div class="deck-viewport">',
  '    <main class="deck-stage" id="deckStage">',
  cleanSlides0105Html,
  cleanSlides0610Html,
  cleanSlides1115Html,
  '    </main>',
  '  </div>',
  '  <script>',
  deckDataJs,
  '  </script>',
  '  <script>',
  assetsJs,
  '  </script>',
  '  <script>',
  qaExtraJs,
  '  </script>',
  '  <script>',
  shellJs,
  '  </script>',
  '  <script>',
  cleanSlides0105Js,
  '  </script>',
  '  <script>',
  cleanSlides0610Js,
  '  </script>',
  '  <script>',
  cleanSlides1115Js,
  '  </script>',
  '</body>',
  '</html>',
  ''
].join('\n');

const slideMatches = html.match(/<section\s+class="slide(?:\s+[^"]*)?"\s+data-slide="(\d{2})"/g) || [];
if (slideMatches.length !== 15) {
  throw new Error(`Expected 15 slides, found ${slideMatches.length}`);
}

const urls = html.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
const nonXmlUrls = urls.filter((u) => !/^https?:\/\/www\.w3\.org\//i.test(u));
if (nonXmlUrls.length > 0) {
  throw new Error(`Found forbidden external URLs: ${nonXmlUrls.slice(0, 5).join(', ')}`);
}

if (/phase4|preview|Swiss Modern|Cobalt Grid/i.test(html)) {
  throw new Error('Found forbidden internal workflow keyword in built HTML');
}

const assetKeys = Object.keys(assetsObj);
fs.writeFileSync(outHtmlPath, html, { encoding: 'utf8' });
const buf = fs.readFileSync(outHtmlPath);
const sha256 = createHash('sha256').update(buf).digest('hex');
console.log(
  `BUILT_OK path=${outHtmlPath} bytes=${buf.length} sha256=${sha256} ` +
  `slides=${slideMatches.length} externalUrls=${nonXmlUrls.length} ` +
  `assets=${assetKeys.length} assetKeys=${assetKeys.join(',')}`
);
