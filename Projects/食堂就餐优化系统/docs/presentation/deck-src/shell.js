(function () {
    'use strict';

    /* ===========================================
       0. SMALL SHARED HELPERS
       =========================================== */
    function noop() { /* intentionally empty */ }

    function pad2(num) {
        return num < 10 ? '0' + num : String(num);
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function prefersReducedMotion() {
        try {
            return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (_) {
            return false;
        }
    }

    function errorText(err) {
        return err && err.message ? err.message : String(err);
    }

    function doubleRaf() {
        return new Promise(function (resolve) {
            var settled = false;
            function done() {
                if (settled) return;
                settled = true;
                resolve();
            }
            // Hidden tabs never fire rAF; the timeout keeps the fallback path from hanging.
            setTimeout(done, 120);
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(function () {
                    requestAnimationFrame(done);
                });
            }
        });
    }

    /* ===========================================
       1. REAL DUAL-CORE WASM HOST (window.DeckWasm)
          Main-thread path, kept 100% backward compatible.
       =========================================== */
    var utf8Encoder = new TextEncoder();
    var utf8Decoder = new TextDecoder('utf-8', { fatal: true });

    function decodeBase64ToBytes(base64) {
        var binary = atob(base64);
        var len = binary.length;
        var bytes = new Uint8Array(len);
        for (var i = 0; i < len; i += 1) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    // Base64 is decoded once per version and reused by both the main thread and the worker.
    var wasmBytesCache = {};

    function getWasmBytes(version) {
        if (wasmBytesCache[version]) {
            return wasmBytesCache[version];
        }
        var deckData = window.__DECK_DATA__;
        if (!deckData || !deckData.wasm || !deckData.wasm[version] || !deckData.wasm[version].base64) {
            throw new Error('__DECK_DATA__.wasm.' + String(version) + ' is missing');
        }
        wasmBytesCache[version] = decodeBase64ToBytes(deckData.wasm[version].base64);
        return wasmBytesCache[version];
    }

    var wasmReadyPromise = null;

    function instantiateAllCores() {
        if (wasmReadyPromise) {
            return wasmReadyPromise;
        }
        wasmReadyPromise = (async function () {
            var deckData = window.__DECK_DATA__;
            if (!deckData || !deckData.wasm || !deckData.wasm.v1 || !deckData.wasm.v2) {
                throw new Error('__DECK_DATA__.wasm is missing');
            }
            var imports = {
                env: {
                    mp_monotonic_ms: function () {
                        return performance.now();
                    }
                }
            };
            var results = await Promise.all([
                WebAssembly.instantiate(getWasmBytes('v1'), imports),
                WebAssembly.instantiate(getWasmBytes('v2'), imports)
            ]);
            return {
                v1: results[0],
                v2: results[1]
            };
        })();
        wasmReadyPromise.catch(function () {
            // allow a later retry after a failed instantiation
            wasmReadyPromise = null;
        });
        return wasmReadyPromise;
    }

    async function invokeWasm(version, entry, requestObj) {
        try {
            var cores = await instantiateAllCores();
            var core = cores[version];
            if (!core || !core.instance || !core.instance.exports) {
                return { ok: false, elapsedMs: 0, error: 'Invalid WASM core version: ' + String(version) };
            }
            var exports = core.instance.exports;
            var fn = exports[entry];
            if (typeof fn !== 'function') {
                return { ok: false, elapsedMs: 0, error: 'Missing WASM export: ' + String(entry) };
            }
            var memory = exports.memory;
            var mpAlloc = exports.mp_alloc;
            var mpFree = exports.mp_free;
            if (!memory || typeof mpAlloc !== 'function' || typeof mpFree !== 'function') {
                return { ok: false, elapsedMs: 0, error: 'Missing WASM memory/allocator exports' };
            }

            var payloadStr = typeof requestObj === 'string' ? requestObj : JSON.stringify(requestObj);
            var inputBytes = utf8Encoder.encode(payloadStr);
            var inputPtr = mpAlloc(inputBytes.length);
            if (!(inputPtr > 0)) {
                return { ok: false, elapsedMs: 0, error: entry + ': mp_alloc failed' };
            }

            var elapsedMs = 0;
            try {
                new Uint8Array(memory.buffer, inputPtr, inputBytes.length).set(inputBytes);
                var t0 = performance.now();
                var resultPtr = fn(inputPtr, inputBytes.length);
                elapsedMs = performance.now() - t0;
                if (!(resultPtr > 0)) {
                    return { ok: false, elapsedMs: elapsedMs, error: entry + ': empty result block' };
                }
                try {
                    var view = new DataView(memory.buffer);
                    var size = view.getUint32(resultPtr, true);
                    if (!(size > 0)) {
                        return { ok: false, elapsedMs: elapsedMs, error: entry + ': empty payload' };
                    }
                    if (view.getUint32(resultPtr + 4, true) !== 0) {
                        return { ok: false, elapsedMs: elapsedMs, error: entry + ': ABI reserved field non-zero' };
                    }
                    if (view.getUint8(resultPtr + 8 + size) !== 0) {
                        return { ok: false, elapsedMs: elapsedMs, error: entry + ': ABI terminator missing' };
                    }
                    var outBytes = new Uint8Array(memory.buffer, resultPtr + 8, size);
                    var parsed = JSON.parse(utf8Decoder.decode(outBytes));
                    return { ok: true, elapsedMs: elapsedMs, response: parsed };
                } finally {
                    mpFree(resultPtr);
                }
            } finally {
                mpFree(inputPtr);
            }
        } catch (err) {
            return {
                ok: false,
                elapsedMs: 0,
                error: errorText(err)
            };
        }
    }

    /* ===========================================
       1b. OFFLINE BLOB WEB WORKER ENGINE
           - bytes decoded on the main thread, COPIED (structured clone) to the worker
           - one worker, one job at a time: v1 -> v2 strictly sequential, never parallel
           - any worker-level failure falls back to main-thread double-rAF execution
       =========================================== */
    var WORKER_SOURCE = [
        '"use strict";',
        'var cores = {};',
        'var enc = new TextEncoder();',
        'var dec = new TextDecoder("utf-8", { fatal: true });',
        'function makeImports() { return { env: { mp_monotonic_ms: function () { return performance.now(); } } }; }',
        'async function ensureCore(version, bytes) {',
        '  if (cores[version]) return cores[version];',
        '  if (!bytes) { var e = new Error("NEED_BYTES"); e.needBytes = true; throw e; }',
        '  var result = await WebAssembly.instantiate(bytes, makeImports());',
        '  cores[version] = result.instance;',
        '  return cores[version];',
        '}',
        'function callCore(instance, entry, payload) {',
        '  var ex = instance.exports;',
        '  var fn = ex[entry];',
        '  if (typeof fn !== "function") return { ok: false, elapsedMs: 0, error: "Missing WASM export: " + entry };',
        '  var memory = ex.memory, mpAlloc = ex.mp_alloc, mpFree = ex.mp_free;',
        '  if (!memory || typeof mpAlloc !== "function" || typeof mpFree !== "function") return { ok: false, elapsedMs: 0, error: "Missing WASM memory/allocator exports" };',
        '  var input = enc.encode(payload);',
        '  var inPtr = mpAlloc(input.length);',
        '  if (!(inPtr > 0)) return { ok: false, elapsedMs: 0, error: entry + ": mp_alloc failed" };',
        '  var elapsedMs = 0;',
        '  try {',
        '    new Uint8Array(memory.buffer, inPtr, input.length).set(input);',
        '    var t0 = performance.now();',
        '    var outPtr = fn(inPtr, input.length);',
        '    elapsedMs = performance.now() - t0;',
        '    if (!(outPtr > 0)) return { ok: false, elapsedMs: elapsedMs, error: entry + ": empty result block" };',
        '    try {',
        '      var view = new DataView(memory.buffer);',
        '      var size = view.getUint32(outPtr, true);',
        '      if (!(size > 0)) return { ok: false, elapsedMs: elapsedMs, error: entry + ": empty payload" };',
        '      if (view.getUint32(outPtr + 4, true) !== 0) return { ok: false, elapsedMs: elapsedMs, error: entry + ": ABI reserved field non-zero" };',
        '      if (view.getUint8(outPtr + 8 + size) !== 0) return { ok: false, elapsedMs: elapsedMs, error: entry + ": ABI terminator missing" };',
        '      var text = dec.decode(new Uint8Array(memory.buffer, outPtr + 8, size));',
        '      return { ok: true, elapsedMs: elapsedMs, response: JSON.parse(text) };',
        '    } finally { mpFree(outPtr); }',
        '  } finally { mpFree(inPtr); }',
        '}',
        'self.onmessage = async function (ev) {',
        '  var msg = ev.data || {};',
        '  var inst;',
        '  try {',
        '    inst = await ensureCore(msg.version, msg.bytes);',
        '  } catch (err) {',
        '    self.postMessage({ id: msg.id, kind: err && err.needBytes ? "need-bytes" : "init-error", ok: false, elapsedMs: 0, error: String(err && err.message ? err.message : err) });',
        '    return;',
        '  }',
        '  if (msg.type === "load") { self.postMessage({ id: msg.id, kind: "loaded", ok: true, elapsedMs: 0 }); return; }',
        '  var out;',
        '  try { out = callCore(inst, msg.fnName, msg.payload); }',
        '  catch (err2) { out = { ok: false, elapsedMs: 0, error: String(err2 && err2.message ? err2.message : err2) }; }',
        '  out.id = msg.id;',
        '  out.kind = "result";',
        '  self.postMessage(out);',
        '};',
        'self.postMessage({ kind: "ready" });'
    ].join('\n');

    var WORKER_BOOT_TIMEOUT_MS = 4000;

    var workerState = {
        worker: null,
        url: null,
        bootPromise: null,
        broken: false,
        brokenReason: '',
        loaded: {},
        pending: {},
        seq: 0
    };

    function workerApiAvailable() {
        return typeof Worker !== 'undefined' &&
            typeof Blob !== 'undefined' &&
            Boolean(window.URL) &&
            typeof window.URL.createObjectURL === 'function';
    }

    function teardownWorker(reason, markBroken) {
        var pending = workerState.pending;
        workerState.pending = {};
        Object.keys(pending).forEach(function (id) {
            pending[id].reject(new Error(reason || 'worker terminated'));
        });
        if (workerState.worker) {
            try { workerState.worker.terminate(); } catch (_) { /* ignore */ }
        }
        if (workerState.url) {
            try { window.URL.revokeObjectURL(workerState.url); } catch (_) { /* ignore */ }
        }
        workerState.worker = null;
        workerState.url = null;
        workerState.bootPromise = null;
        workerState.loaded = {};
        if (markBroken) {
            workerState.broken = true;
            workerState.brokenReason = reason || 'worker failed';
        }
    }

    function bootWorker() {
        if (workerState.broken) {
            return Promise.reject(new Error(workerState.brokenReason || 'worker unavailable'));
        }
        if (workerState.bootPromise) {
            return workerState.bootPromise;
        }
        workerState.bootPromise = new Promise(function (resolve, reject) {
            var bootTimer = null;
            var booted = false;
            try {
                if (!workerApiAvailable()) {
                    throw new Error('Worker/Blob API unavailable');
                }
                var blob = new Blob([WORKER_SOURCE], { type: 'text/javascript' });
                workerState.url = window.URL.createObjectURL(blob);
                var worker = new Worker(workerState.url);
                workerState.worker = worker;
                worker.onmessage = function (ev) {
                    var msg = ev.data || {};
                    if (msg.kind === 'ready') {
                        booted = true;
                        clearTimeout(bootTimer);
                        resolve(worker);
                        return;
                    }
                    var job = workerState.pending[msg.id];
                    if (!job) return;
                    delete workerState.pending[msg.id];
                    job.resolve(msg);
                };
                worker.onerror = function (ev) {
                    var reason = 'worker error: ' + (ev && ev.message ? ev.message : 'unknown');
                    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
                    clearTimeout(bootTimer);
                    teardownWorker(reason, true);
                    if (!booted) reject(new Error(reason));
                };
                worker.onmessageerror = function () {
                    clearTimeout(bootTimer);
                    teardownWorker('worker message clone failed', true);
                    if (!booted) reject(new Error('worker message clone failed'));
                };
                bootTimer = setTimeout(function () {
                    if (booted) return;
                    teardownWorker('worker boot timeout', true);
                    reject(new Error('worker boot timeout'));
                }, WORKER_BOOT_TIMEOUT_MS);
            } catch (err) {
                clearTimeout(bootTimer);
                teardownWorker(errorText(err), true);
                reject(err);
            }
        });
        return workerState.bootPromise;
    }

    function postToWorker(worker, msg) {
        return new Promise(function (resolve, reject) {
            workerState.seq += 1;
            var id = workerState.seq;
            msg.id = id;
            workerState.pending[id] = { resolve: resolve, reject: reject };
            try {
                // No transfer list: the cached Uint8Array is copied, never detached.
                worker.postMessage(msg);
            } catch (err) {
                delete workerState.pending[id];
                reject(err);
            }
        });
    }

    async function workerCall(type, version, fnName, payload) {
        var worker = await bootWorker();
        var msg = { type: type, version: version, fnName: fnName, payload: payload };
        if (!workerState.loaded[version]) {
            msg.bytes = getWasmBytes(version);
        }
        var reply = await postToWorker(worker, msg);
        if (reply.kind === 'need-bytes') {
            msg = { type: type, version: version, fnName: fnName, payload: payload, bytes: getWasmBytes(version) };
            reply = await postToWorker(worker, msg);
        }
        if (reply.kind === 'init-error' || reply.kind === 'need-bytes') {
            throw new Error(reply.error || 'worker core init failed');
        }
        workerState.loaded[version] = true;
        return reply;
    }

    // Global FIFO: every wasm job (worker or fallback) runs strictly one after another.
    var wasmQueue = Promise.resolve();

    function enqueueWasm(task) {
        var run = wasmQueue.then(task, task);
        wasmQueue = run.then(noop, noop);
        return run;
    }

    function toPayload(requestObj) {
        return typeof requestObj === 'string' ? requestObj : JSON.stringify(requestObj);
    }

    async function runWasmUnqueued(version, fnName, payload) {
        var entry = fnName || 'mp_plan';
        var wallStart = performance.now();
        try {
            var reply = await workerCall('run', version, entry, payload);
            return {
                ok: Boolean(reply.ok),
                elapsedMs: Number(reply.elapsedMs) || 0,
                wallMs: performance.now() - wallStart,
                response: reply.response,
                error: reply.error,
                version: version,
                fnName: entry,
                executionMode: 'worker'
            };
        } catch (workerErr) {
            // Honest fallback: let the UI paint "main-thread mode" before blocking.
            await doubleRaf();
            var fallbackStart = performance.now();
            var out = await invokeWasm(version, entry, payload);
            return {
                ok: Boolean(out.ok),
                elapsedMs: Number(out.elapsedMs) || 0,
                wallMs: performance.now() - fallbackStart,
                response: out.response,
                error: out.error,
                version: version,
                fnName: entry,
                executionMode: 'main-thread',
                fallbackReason: errorText(workerErr)
            };
        }
    }

    function runWasmInWorker(version, fnName, requestObj) {
        var payload = toPayload(requestObj);
        return enqueueWasm(function () {
            return runWasmUnqueued(version, fnName, payload);
        });
    }

    function runDualWasmSequence(requestObj, onProgress, opts) {
        var options = opts || {};
        var fnName = options.fnName || 'mp_plan';
        var payloadV1 = toPayload(options.v1Request !== undefined ? options.v1Request : requestObj);
        var payloadV2 = toPayload(options.v2Request !== undefined ? options.v2Request : requestObj);

        function emit(evt) {
            if (typeof onProgress !== 'function') return;
            try {
                onProgress(evt);
            } catch (err) {
                if (window.console && console.error) console.error('[deck] onProgress threw', err);
            }
        }

        function doneEvent(stage, result) {
            return {
                stage: stage,
                version: result.version,
                fnName: result.fnName,
                ok: result.ok,
                elapsedMs: result.elapsedMs,
                wallMs: result.wallMs,
                response: result.response,
                error: result.error,
                executionMode: result.executionMode,
                fallbackReason: result.fallbackReason
            };
        }

        return enqueueWasm(async function () {
            var sequenceStart = performance.now();
            emit({ stage: 'v1-start', version: 'v1', fnName: fnName, startedAt: performance.now(), predictedMode: getWasmExecutionMode() });
            var r1 = await runWasmUnqueued('v1', fnName, payloadV1);
            emit(doneEvent('v1-done', r1));

            emit({ stage: 'v2-start', version: 'v2', fnName: fnName, startedAt: performance.now(), predictedMode: getWasmExecutionMode() });
            var r2 = await runWasmUnqueued('v2', fnName, payloadV2);
            emit(doneEvent('v2-done', r2));

            var bothWorker = r1.executionMode === 'worker' && r2.executionMode === 'worker';
            return {
                ok: Boolean(r1.ok && r2.ok),
                executionMode: bothWorker ? 'worker' : 'main-thread',
                v1: r1,
                v2: r2,
                speedup: (r1.ok && r2.ok && r2.elapsedMs > 0) ? r1.elapsedMs / r2.elapsedMs : null,
                totalWallMs: performance.now() - sequenceStart
            };
        });
    }

    function prewarmWasm() {
        return enqueueWasm(async function () {
            try {
                await workerCall('load', 'v1', '', '');
                await workerCall('load', 'v2', '', '');
                return { ok: true, executionMode: 'worker' };
            } catch (err) {
                try {
                    await instantiateAllCores();
                    return { ok: true, executionMode: 'main-thread', fallbackReason: errorText(err) };
                } catch (err2) {
                    return { ok: false, executionMode: 'main-thread', error: errorText(err2) };
                }
            }
        });
    }

    function getWasmExecutionMode() {
        return (!workerState.broken && workerApiAvailable()) ? 'worker' : 'main-thread';
    }

    function resetWasmWorker() {
        teardownWorker('worker reset', false);
        workerState.broken = false;
        workerState.brokenReason = '';
    }

    window.DeckWasm = {
        ready: instantiateAllCores,
        invoke: invokeWasm,
        invokeInWorker: runWasmInWorker,
        runDual: runDualWasmSequence,
        prewarm: prewarmWasm,
        getExecutionMode: getWasmExecutionMode
    };

    /* ===========================================
       1c. NUMBER TWEEN (honest: always lands exactly on `to`)
       =========================================== */
    function countDecimals(value) {
        var n = Number(value);
        if (!isFinite(n)) return 0;
        var s = String(n);
        if (s.indexOf('e') !== -1) return 0;
        var dot = s.indexOf('.');
        return dot === -1 ? 0 : Math.min(6, s.length - dot - 1);
    }

    function formatNumber(value, decimals, grouping) {
        var d = Math.max(0, Math.min(10, Number(decimals) || 0));
        var fixed = Number(value).toFixed(d);
        if (grouping === false) return fixed;
        var negative = fixed.charAt(0) === '-';
        if (negative) fixed = fixed.slice(1);
        var parts = fixed.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return (negative ? '-' : '') + parts.join('.');
    }

    function easeOutCubic(t) {
        var p = 1 - t;
        return 1 - p * p * p;
    }

    var numberTweens = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

    function animateNumber(el, from, to, opts) {
        var options = opts || {};
        var start = Number(from);
        var end = Number(to);
        if (!isFinite(start)) start = 0;
        if (!isFinite(end)) end = 0;
        var duration = options.duration != null ? Math.max(0, Number(options.duration) || 0) : 400;
        var decimals = options.decimals != null ? options.decimals : Math.max(countDecimals(from), countDecimals(to));
        var grouping = options.grouping !== false;
        var prefix = options.prefix || '';
        var suffix = options.suffix || '';
        var easing = typeof options.easing === 'function' ? options.easing : easeOutCubic;
        var format = typeof options.format === 'function'
            ? options.format
            : function (v) { return prefix + formatNumber(v, decimals, grouping) + suffix; };

        if (el && numberTweens && numberTweens.has(el)) {
            numberTweens.get(el).cancel();
        }

        var handle = { raf: 0, timer: 0, active: true, resolve: null };

        function render(v) {
            if (el) el.textContent = format(v);
            if (typeof options.onUpdate === 'function') options.onUpdate(v);
        }

        function settle(completed) {
            if (!handle.active) return;
            handle.active = false;
            if (handle.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle.raf);
            if (handle.timer) clearTimeout(handle.timer);
            if (el && numberTweens && numberTweens.get(el) === controller) numberTweens.delete(el);
            if (completed && typeof options.onDone === 'function') options.onDone(end);
            if (handle.resolve) handle.resolve(completed);
        }

        var controller = {
            finished: new Promise(function (resolve) { handle.resolve = resolve; }),
            cancel: function () { settle(false); },
            finish: function () {
                if (!handle.active) return;
                render(end);
                settle(true);
            }
        };

        if (el && numberTweens) numberTweens.set(el, controller);

        if (duration === 0 || start === end || prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
            render(end);
            settle(true);
            return controller;
        }

        var t0 = performance.now();
        function frame() {
            if (!handle.active) return;
            var t = Math.max(0, Math.min(1, (performance.now() - t0) / duration));
            if (t >= 1) {
                render(end);
                settle(true);
                return;
            }
            render(start + (end - start) * easing(t));
            handle.raf = requestAnimationFrame(frame);
        }
        render(start);
        handle.raf = requestAnimationFrame(frame);
        // Safety net: throttled/background tabs pause rAF; land cleanly on the true value on schedule.
        handle.timer = setTimeout(function () { controller.finish(); }, duration + 80);
        return controller;
    }

    /* ---------- Replayable data marks and interaction accents ---------- */
    var activeEffects = new Map();
    var markEase = 'cubic-bezier(0.22, 1, 0.36, 1)';

    function milliseconds(value, fallback) {
        var n = parseFloat(value);
        return isFinite(n) && n >= 0 ? n : fallback;
    }

    // Only cancel shell effects. Page scripts own their animations.
    function runEffect(el, kind, frames, opts, index, cleanup) {
        var prefix = 'data-' + kind;
        var duration = milliseconds(el.getAttribute(prefix + '-dur'), milliseconds(opts.duration, 750));
        var delay = milliseconds(el.getAttribute(prefix + '-delay'),
            milliseconds(opts.delay, 0) + index * milliseconds(opts.stagger, 0));
        var effects = activeEffects.get(el);
        if (effects && effects[kind]) effects[kind]();
        if (!el.animate || !duration || prefersReducedMotion()) {
            if (cleanup) cleanup();
            return;
        }
        var easing = kind === 'bar' ? 'cubic-bezier(.24, 1.045, .38, 1)' : markEase;
        var animation = el.animate(frames, {
            duration: duration, delay: delay, easing: opts.easing || easing, fill: 'backwards'
        });
        effects = activeEffects.get(el) || {};
        function release() {
            if (effects[kind] !== stop) return;
            delete effects[kind];
            if (!Object.keys(effects).length) activeEffects.delete(el);
            if (cleanup) cleanup();
        }
        function stop() {
            animation.cancel();
            release();
        }
        effects[kind] = stop;
        activeEffects.set(el, effects);
        animation.onfinish = animation.oncancel = release;
    }

    function stopEffects(root) {
        activeEffects.forEach(function (effects, el) {
            if (root.contains(el)) Object.values(effects).forEach(function (stop) { stop(); });
        });
        root.querySelectorAll('.deck-burst-ring').forEach(function (ring) { ring.remove(); });
    }

    function drawSvgPaths(rootEl, opts) {
        if (!rootEl || prefersReducedMotion()) return;
        rootEl.querySelectorAll('path[data-draw], line[data-draw], polyline[data-draw]').forEach(function (el, i) {
            if (!el.getTotalLength) return;
            var length;
            try { length = el.getTotalLength(); }
            catch (_) { return; } // Detached geometry may have no measurable length.
            if (!(length > 0 && isFinite(length))) return;
            var dash = String(parseFloat(el.getAttribute('pathLength')) || length);
            runEffect(el, 'draw', [
                { strokeDasharray: dash, strokeDashoffset: dash },
                { strokeDasharray: dash, strokeDashoffset: '0' }
            ], opts || {}, i);
        });
    }

    // w/h: bare numbers are percentage points. Scale: 0.72 or 72%.
    // Empty attributes reveal the authored size without changing layout.
    function animateBars(rootEl, opts) {
        if (!rootEl) return;
        rootEl.querySelectorAll('[data-bar-w], [data-bar-h], [data-bar-scale]').forEach(function (el, i) {
            var vertical = el.hasAttribute('data-bar-h');
            var horizontal = el.hasAttribute('data-bar-w');
            ['width', 'height'].forEach(function (prop) {
                var value = (el.getAttribute('data-bar-' + prop[0]) || '').trim();
                if (value) el.style[prop] = isFinite(Number(value)) ? value + '%' : value;
            });
            var ratio = (el.getAttribute('data-bar-scale') || '').trim();
            if (ratio) {
                var factor = parseFloat(ratio) / (ratio.endsWith('%') ? 100 : 1);
                if (isFinite(factor) && factor >= 0) el.style.scale = factor + ' 1';
            }
            el.style.transformOrigin = vertical ? 'left bottom' : 'left center';
            var start = vertical ? (horizontal ? '0 0' : '1 0') : '0 1';
            // An implicit final keyframe uses the actual target, including fractional scale.
            runEffect(el, 'bar', [{ scale: start, offset: 0 }], opts || {}, i);
        });
    }

    function burstRing(container, x, y, color) {
        if (!container || prefersReducedMotion()) return;
        var ring = document.createElement('span');
        ring.className = 'deck-burst-ring';
        ring.setAttribute('aria-hidden', 'true');
        ring.style.left = x + 'px';
        ring.style.top = y + 'px';
        ring.style.color = color || 'var(--c-v2)';
        container.appendChild(ring);
        setTimeout(function () { ring.remove(); }, 550);
    }

    function flashLift(el) {
        if (!el || !el.animate || prefersReducedMotion()) return;
        runEffect(el, 'lift', [
            { offset: .28, translate: '0 -3px', boxShadow: 'var(--lift-shadow)' }
        ], { duration: 550 }, 0, function () {
            el.classList.remove('is-just-updated');
        });
        if (activeEffects.get(el) && activeEffects.get(el).lift) el.classList.add('is-just-updated');
    }

    var spotlightsReady = false;
    function initCardSpotlights() {
        if (spotlightsReady || !window.requestAnimationFrame) return;
        spotlightsReady = true;
        var frame = 0, target, x, y;
        function paint() {
            frame = 0;
            if (!target || !target.isConnected || prefersReducedMotion()) return;
            var rect = target.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            // Percentages follow the scaled and letterboxed canvas.
            target.style.setProperty('--mx', ((x - rect.left) * 100 / rect.width).toFixed(2) + '%');
            target.style.setProperty('--my', ((y - rect.top) * 100 / rect.height).toFixed(2) + '%');
        }
        document.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            target = e.target.closest && e.target.closest('.card, .apple-bento, .apple-glass, .btn-cobalt');
            if (!target) return;
            x = e.clientX;
            y = e.clientY;
            if (!frame) frame = requestAnimationFrame(paint);
        }, { passive: true });
        var motion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        if (motion && motion.addEventListener) motion.addEventListener('change', function (e) {
            if (e.matches) stopEffects(document);
        });
    }

    /* ===========================================
       2. PRESENTATION CONTROLLER (SlidePresentation)
       =========================================== */
    var CINEMA_IDLE_MS = 1500;

    function blurActive() {
        var ae = document.activeElement;
        if (ae && ae !== document.body && typeof ae.blur === 'function') {
            ae.blur();
        }
    }

    function SlidePresentation() {
        this.root = document.documentElement;
        this.stage = document.getElementById('deckStage') || document.querySelector('.deck-stage');
        this.slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
        this.currentSlide = 0;
        this.lastFocusedBeforeQa = null;
        this.wheelLockUntil = 0;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchLocked = false;
        this.boundControls = new WeakSet();
        this.evidenceRegistry = {};
        this.movedEvidence = [];
        this.evidenceRestoreTimer = null;
        this.cinemaOn = false;
        this.cinemaIdleTimer = null;
        this.enterTimer = null;
        this.editState = {
            active: false,
            hideTimeout: null,
            storageKey: 'tksk_deck_edits_' + (window.location.pathname || 'local')
        };

        this.ensureChromeDom();
        this.setupStageScale();
        this.setupThemeControl();
        this.setupFullscreenControl();
        this.setupQaDrawer();
        this.setupEvidenceDrawer();
        this.setupCinema();
        this.setupInlineEditor();
        this.setupNavigation();
        this.setupClickBlur();
        initCardSpotlights();
        this.initInitialSlide();
    }

    SlidePresentation.prototype.ensureChromeDom = function () {
        // 1. Top-right controls bar
        var controls = document.querySelector('.deck-controls');
        if (!controls) {
            controls = document.createElement('div');
            controls.className = 'deck-controls';
            controls.setAttribute('aria-label', '演示控制栏');
            document.body.appendChild(controls);
        }

        if (!document.getElementById('themeToggle')) {
            controls.innerHTML = [
                '<button type="button" id="prevSlideBtn" class="deck-ctrl-btn deck-ctrl-btn--nav" aria-label="上一页">&lt;</button>',
                '<span id="deckSlideCounter" class="deck-ctrl-counter">01 / ' + pad2(this.slides.length || 15) + '</span>',
                '<button type="button" id="nextSlideBtn" class="deck-ctrl-btn deck-ctrl-btn--nav" aria-label="下一页">&gt;</button>',
                '<span class="deck-ctrl-sep" aria-hidden="true"></span>',
                '<button type="button" id="themeToggle" class="deck-ctrl-btn" aria-pressed="false" aria-label="切换浅色或深色主题">',
                '  <span class="theme-toggle__swatch" aria-hidden="true"></span>',
                '  <span class="theme-toggle__opt theme-toggle__opt--light">浅色</span>',
                '  <span aria-hidden="true">/</span>',
                '  <span class="theme-toggle__opt theme-toggle__opt--dark">深色</span>',
                '</button>',
                '<button type="button" id="fullscreenToggle" class="deck-ctrl-btn" aria-pressed="false" aria-label="切换全屏 (F)">全屏 (F)</button>',
                '<button type="button" id="evidenceToggleBtn" class="deck-ctrl-btn deck-ctrl-btn--evidence" aria-pressed="false" aria-label="打开技术证据抽屉 (D)">技术证据 [D]</button>',
                '<button type="button" id="qaToggleBtn" class="deck-ctrl-btn" aria-pressed="false" aria-label="打开答辩问答抽屉 (Q)">问答 (Q)</button>'
            ].join('');
        }
        if (!document.getElementById('evidenceToggleBtn')) {
            var evBtn = document.createElement('button');
            evBtn.type = 'button';
            evBtn.id = 'evidenceToggleBtn';
            evBtn.className = 'deck-ctrl-btn deck-ctrl-btn--evidence';
            evBtn.setAttribute('aria-pressed', 'false');
            evBtn.setAttribute('aria-label', '打开技术证据抽屉 (D)');
            evBtn.textContent = '技术证据 [D]';
            var qaRef = document.getElementById('qaToggleBtn');
            if (qaRef && qaRef.parentNode === controls) {
                controls.insertBefore(evBtn, qaRef);
            } else {
                controls.appendChild(evBtn);
            }
        }

        this.prevBtn = document.getElementById('prevSlideBtn');
        this.nextBtn = document.getElementById('nextSlideBtn');
        this.counterEl = document.getElementById('deckSlideCounter');
        this.themeBtn = document.getElementById('themeToggle');
        this.fullscreenBtn = document.getElementById('fullscreenToggle');
        this.evidenceBtn = document.getElementById('evidenceToggleBtn');
        this.qaBtn = document.getElementById('qaToggleBtn');

        // 2. Bottom progress dots
        var progress = document.querySelector('.deck-progress');
        if (!progress) {
            progress = document.createElement('nav');
            progress.className = 'deck-progress';
            progress.setAttribute('aria-label', '页面进度导航');
            document.body.appendChild(progress);
        }
        if (progress.children.length === 0 && this.slides.length > 0) {
            this.slides.forEach(function (_, idx) {
                var dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'deck-progress__dot';
                dot.setAttribute('data-slide-index', String(idx));
                dot.setAttribute('aria-label', '第 ' + pad2(idx + 1) + ' 页');
                progress.appendChild(dot);
            });
        }
        var self = this;
        this.progressDots = Array.prototype.slice.call(progress.querySelectorAll('.deck-progress__dot'));
        this.progressDots.forEach(function (dot, idx) {
            if (self.boundControls.has(dot)) return;
            self.boundControls.add(dot);
            var targetIndex = parseInt(dot.getAttribute('data-slide-index') || String(idx), 10);
            dot.addEventListener('click', function () {
                self.goTo(isNaN(targetIndex) ? idx : targetIndex);
            });
        });

        // 3. Top-left edit hotzone + toggle + action bar
        if (!document.querySelector('.edit-hotzone')) {
            var hz = document.createElement('div');
            hz.className = 'edit-hotzone';
            hz.title = '编辑模式 (E)';
            document.body.appendChild(hz);
        }
        if (!document.getElementById('editToggle')) {
            var et = document.createElement('button');
            et.type = 'button';
            et.id = 'editToggle';
            et.className = 'edit-toggle';
            et.textContent = '编辑文本 (E)';
            et.setAttribute('aria-pressed', 'false');
            document.body.appendChild(et);
        }
        if (!document.getElementById('editActions')) {
            var ea = document.createElement('div');
            ea.id = 'editActions';
            ea.className = 'edit-actions';
            ea.innerHTML = [
                '<button type="button" id="editSaveBtn" class="deck-ctrl-btn">保存快照 (Ctrl+S)</button>',
                '<button type="button" id="editResetBtn" class="deck-ctrl-btn">恢复默认</button>',
                '<span id="editStatusText" class="edit-status">已自动存本地</span>'
            ].join('');
            document.body.appendChild(ea);
        }

        // 4. Q&A drawer + backdrop (viewport chrome)
        if (!document.getElementById('qaBackdrop')) {
            var bd = document.createElement('div');
            bd.id = 'qaBackdrop';
            bd.className = 'drawer-backdrop';
            bd.setAttribute('aria-hidden', 'true');
            document.body.appendChild(bd);
        }
        if (!document.getElementById('qaDrawer')) {
            var dr = document.createElement('aside');
            dr.id = 'qaDrawer';
            dr.className = 'qa-drawer';
            dr.setAttribute('role', 'dialog');
            dr.setAttribute('aria-modal', 'true');
            dr.setAttribute('aria-label', '答辩问答抽屉');
            dr.setAttribute('aria-hidden', 'true');
            document.body.appendChild(dr);
        }
        this.qaBackdrop = document.getElementById('qaBackdrop');
        this.qaDrawer = document.getElementById('qaDrawer');
        if (this.qaDrawer && !this.qaDrawer.classList.contains('is-open')) {
            this.qaDrawer.inert = true;
            this.qaDrawer.setAttribute('aria-hidden', 'true');
        }

        // 5. Technical evidence drawer + scrim (viewport chrome on document.body,
        //    alongside #qaDrawer, so it never expands .deck-stage scroll bounds)
        var host = document.body;
        var scrim = document.getElementById('evidenceScrim');
        if (!scrim) {
            scrim = document.createElement('div');
            scrim.id = 'evidenceScrim';
            scrim.className = 'evidence-scrim';
            host.appendChild(scrim);
        } else if (scrim.parentNode !== host) {
            host.appendChild(scrim);
        }
        scrim.classList.remove('is-open');
        scrim.setAttribute('aria-hidden', 'true');

        var ed = document.getElementById('evidenceDrawer');
        if (!ed) {
            ed = document.createElement('aside');
            ed.id = 'evidenceDrawer';
            ed.className = 'evidence-drawer';
            ed.setAttribute('role', 'dialog');
            ed.setAttribute('aria-modal', 'true');
            ed.setAttribute('aria-labelledby', 'evidenceDrawerTitle');
            host.appendChild(ed);
        } else if (ed.parentNode !== host) {
            host.appendChild(ed);
        }
        ed.classList.remove('is-open');
        ed.setAttribute('aria-hidden', 'true');
        ed.inert = true;
        ed.innerHTML = [
            '<header class="evidence-drawer__head">',
            '  <div>',
            '    <span class="evidence-drawer__kicker">技术证据 · 第 <span id="evidenceDrawerSlideNo">01</span> 页</span>',
            '    <h3 class="evidence-drawer__title" id="evidenceDrawerTitle">技术证据</h3>',
            '  </div>',
            '  <button type="button" id="evidenceCloseBtn" class="btn" aria-label="关闭技术证据抽屉 (Esc)">关闭 (Esc)</button>',
            '</header>',
            '<div class="evidence-drawer__body" id="evidenceDrawerBody" data-scrollable></div>',
            '<footer class="evidence-drawer__foot">D 键开合 · Esc 关闭 · 翻页自动收起</footer>'
        ].join('');
        this.evidenceScrim = scrim;
        this.evidenceDrawer = ed;
        this.evidenceBody = document.getElementById('evidenceDrawerBody');
        this.evidenceTitleEl = document.getElementById('evidenceDrawerTitle');
        this.evidenceSlideNoEl = document.getElementById('evidenceDrawerSlideNo');
        this.evidenceCloseBtn = document.getElementById('evidenceCloseBtn');

        // 6. Media inside slides never steals keyboard focus
        Array.prototype.forEach.call(document.querySelectorAll('.slide video, .slide audio'), function (media) {
            if (!media.hasAttribute('tabindex')) media.setAttribute('tabindex', '-1');
        });
    };

    SlidePresentation.prototype.setupStageScale = function () {
        var self = this;
        this.updateScale = function () {
            if (!self.stage) return;
            var factor = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
            var x = (window.innerWidth - 1920 * factor) / 2;
            var y = (window.innerHeight - 1080 * factor) / 2;
            self.stage.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + factor + ')';
        };
        this.updateScale();
        window.addEventListener('DOMContentLoaded', this.updateScale);
        window.addEventListener('resize', this.updateScale);
    };

    SlidePresentation.prototype.setupThemeControl = function () {
        var self = this;
        if (!this.root.getAttribute('data-theme')) {
            this.root.setAttribute('data-theme', 'light');
        }
        if (this.themeBtn) {
            this.themeBtn.setAttribute('aria-pressed', this.root.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
        }
        this.toggleTheme = function () {
            var current = self.root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            var next = current === 'light' ? 'dark' : 'light';
            self.root.setAttribute('data-theme', next);
            if (self.themeBtn) {
                self.themeBtn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
            }
            document.dispatchEvent(new CustomEvent('deck:themechange', { detail: { theme: next } }));
        };
        if (this.themeBtn && !this.boundControls.has(this.themeBtn)) {
            this.boundControls.add(this.themeBtn);
            this.themeBtn.addEventListener('click', this.toggleTheme);
        }
    };

    SlidePresentation.prototype.setupFullscreenControl = function () {
        var self = this;
        function isFullscreen() {
            return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        }
        function syncFullscreenUi() {
            var active = isFullscreen();
            if (self.fullscreenBtn) {
                self.fullscreenBtn.textContent = active ? '退出全屏 (F)' : '全屏 (F)';
                self.fullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
            }
            setTimeout(self.updateScale, 40);
        }
        this.isFullscreen = isFullscreen;
        this.toggleFullscreen = function () {
            try {
                if (!isFullscreen()) {
                    var el = document.documentElement;
                    var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
                    if (typeof req === 'function') {
                        var p = req.call(el);
                        if (p && typeof p.catch === 'function') {
                            p.catch(function () { /* ignore headless/permission rejections */ });
                        }
                    }
                } else {
                    var exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
                    if (typeof exit === 'function') {
                        var p2 = exit.call(document);
                        if (p2 && typeof p2.catch === 'function') {
                            p2.catch(function () { /* ignore */ });
                        }
                    }
                }
            } catch (_) {
                /* ignore environments where fullscreen is disabled */
            }
        };
        if (this.fullscreenBtn && !this.boundControls.has(this.fullscreenBtn)) {
            this.boundControls.add(this.fullscreenBtn);
            this.fullscreenBtn.addEventListener('click', this.toggleFullscreen);
        }
        document.addEventListener('fullscreenchange', syncFullscreenUi);
        document.addEventListener('webkitfullscreenchange', syncFullscreenUi);
    };

    SlidePresentation.prototype.emitDrawerChange = function (drawer, open) {
        document.dispatchEvent(new CustomEvent('deck:drawerchange', {
            detail: { drawer: drawer, open: open, slideNumber: this.currentSlide + 1 }
        }));
    };

    SlidePresentation.prototype.setupQaDrawer = function () {
        var self = this;
        var drawer = this.qaDrawer;
        var backdrop = this.qaBackdrop;
        this.isQaOpen = function () {
            return Boolean(drawer) && drawer.classList.contains('is-open');
        };
        this.openQa = noop;
        this.closeQa = noop;
        this.toggleQa = noop;
        if (!drawer || !backdrop) return;

        var extra = window.__DECK_EXTRA__ || {};
        var groups = Array.isArray(extra.qaGroups) ? extra.qaGroups : [];
        var totalCount = groups.reduce(function (acc, g) {
            return acc + (Array.isArray(g.items) ? g.items.length : 0);
        }, 0);

        var filterButtonsHtml = [
            '<button type="button" class="qa-filter-btn is-active" data-qa-filter="all">全部 (' + totalCount + ')</button>'
        ].concat(groups.map(function (g) {
            var label = g.pinned ? '专题 ' + g.id + ' · 内存（置顶）' : '专题 ' + g.id;
            return '<button type="button" class="qa-filter-btn" data-qa-filter="' + escapeHtml(g.id) + '">' + escapeHtml(label) + '</button>';
        })).concat([
            '<button type="button" class="qa-filter-btn" id="qaExpandAllBtn">全部展开</button>',
            '<button type="button" class="qa-filter-btn" id="qaCollapseAllBtn">全部收起</button>'
        ]).join('');

        var groupsHtml = groups.map(function (g) {
            var pinnedClass = g.pinned ? ' qa-group--pinned' : '';
            var itemsHtml = (g.items || []).map(function (item) {
                var expandedClass = g.defaultExpanded ? ' is-expanded' : '';
                var expandedAttr = g.defaultExpanded ? 'true' : 'false';
                return [
                    '<div class="qa-item' + expandedClass + '" data-qa-id="' + escapeHtml(item.id) + '">',
                    '  <button type="button" class="qa-item__trigger" aria-expanded="' + expandedAttr + '">',
                    '    <div class="qa-item__row">',
                    '      <span class="qa-item__q"><span class="qa-item__id">' + escapeHtml(item.id) + '</span>' + escapeHtml(item.title) + '</span>',
                    '      <span class="qa-item__chev" aria-hidden="true">' + (g.defaultExpanded ? '[-]' : '[+]') + '</span>',
                    '    </div>',
                    '    <div class="qa-item__direct">直答：' + escapeHtml(item.direct) + '</div>',
                    '  </button>',
                    '  <div class="qa-item__detail">',
                    '    <div class="qa-item__block"><span class="qa-item__label">30 秒展开</span>' + escapeHtml(item.thirtySec) + '</div>',
                    '    <div class="qa-item__block"><span class="qa-item__label">追问防线</span>' + escapeHtml(item.followUp) + '</div>',
                    '  </div>',
                    '</div>'
                ].join('');
            }).join('');

            return [
                '<section class="qa-group' + pinnedClass + '" data-qa-group="' + escapeHtml(g.id) + '">',
                '  <header class="qa-group__head">',
                '    <span class="qa-group__title">' + escapeHtml(g.title) + '</span>',
                '    <span class="qa-group__badge">' + escapeHtml(g.badge || '') + '</span>',
                '  </header>',
                '  <div class="qa-list">' + itemsHtml + '</div>',
                '</section>'
            ].join('');
        }).join('');

        drawer.setAttribute('aria-label', '答辩问答抽屉（' + totalCount + ' 题）');
        drawer.innerHTML = [
            '<div class="qa-drawer__head">',
            '  <div>',
            '    <h3 class="qa-drawer__title">答辩问答速查抽屉（' + totalCount + ' 题）</h3>',
            '    <p class="qa-drawer__sub">专题 A 内存专题标蓝置顶默认展开；点击任意题卡切换「30 秒展开」与「追问防线」，按 Esc 关闭</p>',
            '  </div>',
            '  <button type="button" id="qaCloseBtn" class="btn" aria-label="关闭答辩问答抽屉 (Esc)">关闭 (Esc)</button>',
            '</div>',
            '<div class="qa-drawer__filters">' + filterButtonsHtml + '</div>',
            '<div class="qa-drawer__body" id="qaDrawerBody" data-scrollable>' + groupsHtml + '</div>'
        ].join('');

        var closeBtn = document.getElementById('qaCloseBtn');
        var expandAllBtn = document.getElementById('qaExpandAllBtn');
        var collapseAllBtn = document.getElementById('qaCollapseAllBtn');

        function setItemExpanded(itemEl, expanded) {
            itemEl.classList.toggle('is-expanded', expanded);
            var trigger = itemEl.querySelector('.qa-item__trigger');
            var chev = itemEl.querySelector('.qa-item__chev');
            if (trigger) trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            if (chev) chev.textContent = expanded ? '[-]' : '[+]';
        }

        drawer.addEventListener('click', function (e) {
            var trigger = e.target.closest('.qa-item__trigger');
            if (trigger) {
                var item = trigger.closest('.qa-item');
                if (item) {
                    setItemExpanded(item, !item.classList.contains('is-expanded'));
                }
                return;
            }
            var filterBtn = e.target.closest('[data-qa-filter]');
            if (filterBtn) {
                var targetGroup = filterBtn.getAttribute('data-qa-filter');
                drawer.querySelectorAll('[data-qa-filter]').forEach(function (btn) {
                    btn.classList.toggle('is-active', btn === filterBtn);
                });
                drawer.querySelectorAll('[data-qa-group]').forEach(function (sec) {
                    var gid = sec.getAttribute('data-qa-group');
                    sec.style.display = (targetGroup === 'all' || targetGroup === gid) ? '' : 'none';
                });
            }
        });

        if (expandAllBtn) {
            expandAllBtn.addEventListener('click', function () {
                drawer.querySelectorAll('.qa-item').forEach(function (item) {
                    setItemExpanded(item, true);
                });
            });
        }
        if (collapseAllBtn) {
            collapseAllBtn.addEventListener('click', function () {
                drawer.querySelectorAll('.qa-item').forEach(function (item) {
                    setItemExpanded(item, false);
                });
            });
        }

        this.openQa = function () {
            if (self.isQaOpen()) return;
            if (self.isEvidenceOpen && self.isEvidenceOpen()) self.closeEvidence();
            self.lastFocusedBeforeQa = document.activeElement;
            backdrop.classList.add('is-open');
            backdrop.setAttribute('aria-hidden', 'false');
            drawer.inert = false;
            drawer.classList.add('is-open');
            drawer.setAttribute('aria-hidden', 'false');
            if (self.qaBtn) self.qaBtn.setAttribute('aria-pressed', 'true');
            if (closeBtn) closeBtn.focus();
            self.resetStageScroll();
            self.emitDrawerChange('qa', true);
        };
        this.closeQa = function () {
            if (!self.isQaOpen()) return;
            backdrop.classList.remove('is-open');
            backdrop.setAttribute('aria-hidden', 'true');
            drawer.classList.remove('is-open');
            drawer.setAttribute('aria-hidden', 'true');
            drawer.inert = true;
            if (self.qaBtn) self.qaBtn.setAttribute('aria-pressed', 'false');
            // Presentation safety: never hand focus back to a control Space could re-trigger.
            self.lastFocusedBeforeQa = null;
            blurActive();
            self.resetStageScroll();
            self.emitDrawerChange('qa', false);
        };
        this.toggleQa = function () {
            if (self.isQaOpen()) {
                self.closeQa();
            } else {
                self.openQa();
            }
        };

        if (closeBtn && !this.boundControls.has(closeBtn)) {
            this.boundControls.add(closeBtn);
            closeBtn.addEventListener('click', this.closeQa);
        }
        if (!this.boundControls.has(backdrop)) {
            this.boundControls.add(backdrop);
            backdrop.addEventListener('click', this.closeQa);
        }
        if (this.qaBtn && !this.boundControls.has(this.qaBtn)) {
            this.boundControls.add(this.qaBtn);
            this.qaBtn.addEventListener('click', this.toggleQa);
        }
    };

    /* ---------- Technical evidence drawer (D) ---------- */
    function normalizeEvidenceEntry(a, b) {
        if (b !== undefined) {
            var titled = { title: a == null ? '' : String(a) };
            if (typeof b === 'function') titled.render = b;
            else if (b && typeof b === 'object' && typeof b.nodeType === 'number') titled.node = b;
            else titled.html = b == null ? '' : String(b);
            return titled;
        }
        if (a == null) return null;
        if (typeof a === 'string') return { html: a };
        if (typeof a === 'function') return { render: a };
        if (typeof a === 'object' && typeof a.nodeType === 'number') return { node: a };
        if (typeof a === 'object') {
            return {
                title: a.title != null ? String(a.title) : '',
                html: a.html != null ? String(a.html) : undefined,
                node: a.node && typeof a.node.nodeType === 'number' ? a.node : undefined,
                render: typeof a.render === 'function' ? a.render : undefined
            };
        }
        return { html: String(a) };
    }

    SlidePresentation.prototype.setupEvidenceDrawer = function () {
        var self = this;
        var drawer = this.evidenceDrawer;
        var scrim = this.evidenceScrim;
        var body = this.evidenceBody;

        this.isEvidenceOpen = function () {
            return Boolean(drawer) && drawer.classList.contains('is-open');
        };

        function slideEl(slideNo) {
            return self.slides[slideNo - 1] || null;
        }

        function defaultTitle(slideNo) {
            var el = slideEl(slideNo);
            var h2 = el ? el.querySelector('.slide-head h2, h2') : null;
            var text = h2 ? String(h2.textContent || '').replace(/\s+/g, ' ').trim() : '';
            return text || ('第 ' + pad2(slideNo) + ' 页');
        }

        this.hasEvidence = function (slideNo) {
            var n = slideNo == null ? self.currentSlide + 1 : Number(slideNo);
            if (self.evidenceRegistry[n]) return true;
            // While open, live [data-evidence] nodes sit in the drawer, not in the slide.
            if (self.isEvidenceOpen() && self.evidenceSlideNo === n && self.movedEvidence.length) return true;
            var el = slideEl(n);
            return Boolean(el && el.querySelector('[data-evidence]'));
        };

        this.restoreEvidenceNodes = function () {
            if (self.evidenceRestoreTimer) {
                clearTimeout(self.evidenceRestoreTimer);
                self.evidenceRestoreTimer = null;
            }
            var moved = self.movedEvidence;
            self.movedEvidence = [];
            moved.forEach(function (rec) {
                if (rec.placeholder && rec.placeholder.parentNode) {
                    rec.placeholder.parentNode.replaceChild(rec.node, rec.placeholder);
                } else if (!rec.placeholder && rec.node.parentNode) {
                    rec.node.parentNode.removeChild(rec.node);
                }
            });
        };

        function collectSections(slideNo) {
            var sections = [];
            var title = '';
            var entry = self.evidenceRegistry[slideNo];
            if (entry) {
                var resolved = entry;
                if (typeof entry.render === 'function') {
                    try {
                        var produced = entry.render(slideNo);
                        resolved = normalizeEvidenceEntry(produced) || {};
                        if (!resolved.title && entry.title) resolved.title = entry.title;
                    } catch (err) {
                        resolved = { title: entry.title, html: '<p>证据内容渲染失败：' + escapeHtml(errorText(err)) + '</p>' };
                    }
                }
                title = resolved.title || '';
                if (resolved.node) {
                    sections.push({ node: resolved.node, live: true, placeholder: null });
                } else if (resolved.html != null) {
                    sections.push({ html: resolved.html });
                }
            }
            var el = slideEl(slideNo);
            if (el) {
                Array.prototype.forEach.call(el.querySelectorAll('[data-evidence]'), function (src) {
                    var secTitle = src.getAttribute('data-evidence-title') || '';
                    if (src.tagName === 'TEMPLATE') {
                        sections.push({ title: secTitle, node: src.content.cloneNode(true) });
                    } else {
                        // Live move (keeps ids + listeners); restored to its slide slot on close.
                        sections.push({ title: secTitle, node: src, live: true, placeholder: true });
                    }
                });
            }
            if (!sections.length) return null;
            return { title: title || defaultTitle(slideNo), sections: sections };
        }

        this.renderEvidence = function (slideNo) {
            self.restoreEvidenceNodes();
            if (!body) return false;
            body.innerHTML = '';
            var data = collectSections(slideNo);
            if (!data) return false;
            if (self.evidenceTitleEl) self.evidenceTitleEl.textContent = data.title;
            if (self.evidenceSlideNoEl) self.evidenceSlideNoEl.textContent = pad2(slideNo);
            data.sections.forEach(function (sec) {
                var panel = document.createElement('section');
                panel.className = 'evidence-panel';
                if (sec.title) {
                    var h = document.createElement('h4');
                    h.className = 'evidence-panel__title';
                    h.textContent = sec.title;
                    panel.appendChild(h);
                }
                if (sec.html != null) {
                    var wrap = document.createElement('div');
                    wrap.innerHTML = String(sec.html);
                    panel.appendChild(wrap);
                }
                if (sec.node) {
                    if (sec.live) {
                        var placeholder = null;
                        if (sec.placeholder && sec.node.parentNode) {
                            placeholder = document.createComment('deck-evidence-slot');
                            sec.node.parentNode.insertBefore(placeholder, sec.node);
                        }
                        self.movedEvidence.push({ node: sec.node, placeholder: placeholder });
                    }
                    panel.appendChild(sec.node);
                }
                body.appendChild(panel);
            });
            body.scrollTop = 0;
            return true;
        };

        this.updateEvidenceAvailability = function () {
            if (!self.evidenceBtn) return;
            var has = self.hasEvidence(self.currentSlide + 1);
            self.evidenceBtn.disabled = !has;
            self.evidenceBtn.classList.toggle('has-evidence', has);
            self.evidenceBtn.setAttribute('aria-label', has ? '打开技术证据抽屉 (D)' : '本页无附加技术证据');
        };

        this.openEvidence = function (slideNo) {
            if (!drawer) return false;
            var n = slideNo == null ? self.currentSlide + 1 : Number(slideNo);
            if (!self.hasEvidence(n)) return false;
            if (self.isQaOpen && self.isQaOpen()) self.closeQa();
            if (!self.renderEvidence(n)) return false;
            if (scrim) {
                scrim.classList.add('is-open');
                scrim.setAttribute('aria-hidden', 'false');
            }
            drawer.inert = false;
            drawer.classList.add('is-open');
            drawer.setAttribute('aria-hidden', 'false');
            if (self.evidenceBtn) self.evidenceBtn.setAttribute('aria-pressed', 'true');
            if (self.evidenceCloseBtn) self.evidenceCloseBtn.focus();
            self.evidenceSlideNo = n;
            self.resetStageScroll();
            self.emitDrawerChange('evidence', true);
            return true;
        };

        this.closeEvidence = function (immediate) {
            if (!self.isEvidenceOpen()) return;
            if (scrim) {
                scrim.classList.remove('is-open');
                scrim.setAttribute('aria-hidden', 'true');
            }
            drawer.classList.remove('is-open');
            drawer.setAttribute('aria-hidden', 'true');
            drawer.inert = true;
            if (self.evidenceBtn) self.evidenceBtn.setAttribute('aria-pressed', 'false');
            blurActive();
            self.resetStageScroll();
            if (immediate) {
                self.restoreEvidenceNodes();
            } else {
                // Keep content during the 260ms slide-out, then hand live nodes back to their slide.
                if (self.evidenceRestoreTimer) clearTimeout(self.evidenceRestoreTimer);
                self.evidenceRestoreTimer = setTimeout(function () {
                    self.evidenceRestoreTimer = null;
                    if (!self.isEvidenceOpen()) self.restoreEvidenceNodes();
                }, 300);
            }
            self.emitDrawerChange('evidence', false);
        };

        this.toggleEvidence = function () {
            if (self.isEvidenceOpen()) {
                self.closeEvidence();
                return false;
            }
            return self.openEvidence();
        };

        this.refreshEvidence = function () {
            self.updateEvidenceAvailability();
            if (self.isEvidenceOpen()) {
                var n = self.evidenceSlideNo || (self.currentSlide + 1);
                if (!self.renderEvidence(n)) self.closeEvidence(true);
                self.updateEvidenceAvailability();
            }
        };

        this.setEvidenceContent = function (slideNo, a, b) {
            var n = Number(slideNo);
            if (!(n >= 1)) return;
            var entry = normalizeEvidenceEntry(a, b);
            if (entry) {
                self.evidenceRegistry[n] = entry;
            } else {
                delete self.evidenceRegistry[n];
            }
            if (self.isEvidenceOpen() && (self.evidenceSlideNo || self.currentSlide + 1) === n) {
                self.refreshEvidence();
            } else {
                self.updateEvidenceAvailability();
            }
        };

        if (this.evidenceCloseBtn && !this.boundControls.has(this.evidenceCloseBtn)) {
            this.boundControls.add(this.evidenceCloseBtn);
            this.evidenceCloseBtn.addEventListener('click', function () { self.closeEvidence(); });
        }
        if (scrim && !this.boundControls.has(scrim)) {
            this.boundControls.add(scrim);
            scrim.addEventListener('click', function () { self.closeEvidence(); });
        }
        if (this.evidenceBtn && !this.boundControls.has(this.evidenceBtn)) {
            this.boundControls.add(this.evidenceBtn);
            this.evidenceBtn.addEventListener('click', function () { self.toggleEvidence(); });
        }
    };

    SlidePresentation.prototype.resetStageScroll = function () {
        if (this.stage) {
            this.stage.scrollLeft = 0;
            this.stage.scrollTop = 0;
        }
        if (this.stage && this.stage.parentElement) {
            this.stage.parentElement.scrollLeft = 0;
            this.stage.parentElement.scrollTop = 0;
        }
    };

    SlidePresentation.prototype.isDrawerOpen = function () {
        return Boolean((this.isQaOpen && this.isQaOpen()) || (this.isEvidenceOpen && this.isEvidenceOpen()));
    };

    SlidePresentation.prototype.closeAllDrawers = function () {
        if (this.isQaOpen && this.isQaOpen()) this.closeQa();
        if (this.isEvidenceOpen && this.isEvidenceOpen()) this.closeEvidence();
    };

    /* ---------- Slide 14 cinema mode ---------- */
    SlidePresentation.prototype.getCinemaSlide = function () {
        return document.querySelector('.slide[data-slide="14"]') || this.slides[13] || null;
    };

    SlidePresentation.prototype.setupCinema = function () {
        var self = this;
        var slide = this.getCinemaSlide();
        if (!slide) return;
        var video = this.getShowcaseVideo();
        var dock = slide.querySelector('.cinema-dock');
        var entering = false;

        // Upgrade the original two-row dock in place. Keep all seven button
        // nodes intact and let a page with its own popover own its trigger.
        var chapters = dock && dock.querySelector('.s14-chapters');
        var trigger = dock && dock.querySelector('[data-deck-chapters]');
        if (chapters && !trigger && !dock.querySelector('.cinema-chapters-popover')) {
            chapters.classList.add('cinema-chapters-popover');
            chapters.id = chapters.id || 'deckCinemaChapters';
            trigger = document.createElement('button');
            trigger.type = 'button';
            trigger.className = 's14-ctrl-btn';
            trigger.setAttribute('data-deck-chapters', '');
            trigger.setAttribute('aria-controls', chapters.id);
            trigger.textContent = '章节 ▴';
            dock.insertBefore(trigger, chapters);
        }
        function setChapters(open) {
            if (!trigger || !chapters) return;
            trigger.setAttribute('aria-expanded', String(open));
            chapters.classList.toggle('is-open', open);
            chapters.setAttribute('aria-hidden', String(!open));
        }
        this.closeCinemaChapters = function () {
            if (!trigger || trigger.getAttribute('aria-expanded') !== 'true') return false;
            setChapters(false);
            return true;
        };
        if (trigger) {
            var hide = dock.querySelector('[data-deck-hide]');
            if (!hide) {
                hide = document.createElement('button');
                hide.className = 's14-ctrl-btn';
                hide.type = 'button';
                hide.setAttribute('data-deck-hide', '');
                hide.setAttribute('aria-label', '隐藏控台，按 H 或移动鼠标恢复');
                hide.textContent = '隐藏 [H]';
                dock.insertBefore(hide, chapters);
            }
            hide.addEventListener('click', function () { self.toggleCinemaDock(); });
            setChapters(false);
            trigger.addEventListener('click', function () {
                setChapters(trigger.getAttribute('aria-expanded') !== 'true');
                poke();
            });
            document.addEventListener('click', function (e) {
                if (!trigger.contains(e.target)) setChapters(false);
            });
        }

        function playing() {
            return video && !video.paused && !video.ended;
        }
        function clearDock() {
            clearTimeout(self.cinemaIdleTimer);
            slide.classList.remove('is-cinema-idle', 'is-cinema-dock-hidden');
            if (dock) dock.inert = false;
        }
        function hideDock(manual) {
            clearDock();
            setChapters(false);
            entering = false;
            if (dock) dock.inert = true;
            slide.classList.add(manual ? 'is-cinema-dock-hidden' : 'is-cinema-idle');
        }
        function poke() {
            if (self.slides[self.currentSlide] !== slide) return;
            clearDock();
            if (!entering && !playing()) return;
            self.cinemaIdleTimer = setTimeout(function () {
                if (self.slides[self.currentSlide] === slide && (entering || playing())) hideDock(false);
            }, CINEMA_IDLE_MS);
        }
        this.resetCinemaDock = function (on) {
            entering = on;
            clearDock();
            setChapters(false);
            if (on || playing()) poke();
        };
        this.toggleCinemaDock = function () {
            if (!self.cinemaOn) return;
            if (slide.matches('.is-cinema-idle, .is-cinema-dock-hidden')) poke();
            else hideDock(true);
        };
        this.pokeCinemaIdle = poke;
        document.addEventListener('mousemove', function () {
            if (self.cinemaOn || playing() || slide.classList.contains('is-cinema-idle')) poke();
        }, { passive: true });
        slide.addEventListener('pointerdown', function (e) {
            if (dock && dock.contains(e.target)) poke();
        }, { passive: true });
        slide.addEventListener('click', function (e) {
            // The video itself retains its existing click-to-play handler.
            if (e.target.matches('[data-cinema-target], .cinema-target') && e.detail < 2) self.toggleCinemaDock();
        });
        if (video) {
            video.addEventListener('play', poke);
            video.addEventListener('pause', function () {
                entering = false;
                clearDock();
            });
        }
        document.addEventListener('deck:slidechange', function (e) {
            if (e.detail && self.slides[e.detail.prevIndex] === slide && self.slides[self.currentSlide] !== slide) {
                self.resetCinemaDock(false);
            }
        });
    };

    SlidePresentation.prototype.toggleCinemaMode = function (on) {
        var slide = this.getCinemaSlide();
        if (!slide) return false;
        var next = typeof on === 'boolean' ? on : !this.cinemaOn;
        if (next && this.slides[this.currentSlide] !== slide) next = false;
        if (next === this.cinemaOn) return this.cinemaOn;
        this.cinemaOn = next;
        slide.classList.toggle('is-cinema', next);
        if (this.stage) this.stage.classList.toggle('is-cinema', next);
        this.root.classList.toggle('deck-cinema-active', next);
        this.resetStageScroll();
        this.resetCinemaDock(next);
        document.dispatchEvent(new CustomEvent('deck:cinemachange', { detail: { on: next, slideNumber: this.currentSlide + 1 } }));
        return next;
    };

    SlidePresentation.prototype.getShowcaseVideo = function () {
        return document.getElementById('showcaseVideo');
    };

    // Cancelable: a page listener calling e.preventDefault() takes over the default action.
    SlidePresentation.prototype.s14Action = function (action) {
        var evt = new CustomEvent('deck:s14-key', { cancelable: true, detail: { action: action } });
        if (this.pokeCinemaIdle) this.pokeCinemaIdle();
        if (!document.dispatchEvent(evt)) return;
        var video = this.getShowcaseVideo();
        if (action === 'toggle-play') {
            if (!video) return;
            if (video.paused || video.ended) {
                var p = video.play();
                if (p && typeof p.catch === 'function') p.catch(noop);
            } else {
                video.pause();
            }
        } else if (action === 'mute') {
            if (video) video.muted = !video.muted;
        } else if (action === 'cinema') {
            this.toggleCinemaMode();
        }
    };

    SlidePresentation.prototype.s14Chapter = function (chapter) {
        var evt = new CustomEvent('deck:s14-chapter', {
            cancelable: true,
            detail: { chapter: chapter, index: chapter - 1 }
        });
        if (this.pokeCinemaIdle) this.pokeCinemaIdle();
        if (!document.dispatchEvent(evt)) return;
        // Default: seek to an authored chapter marker <el data-chapter="n" data-time="seconds">.
        var slide = this.getCinemaSlide();
        var video = this.getShowcaseVideo();
        if (!slide || !video) return;
        var marker = slide.querySelector('[data-chapter="' + chapter + '"][data-time]');
        if (!marker) return;
        var t = parseFloat(marker.getAttribute('data-time'));
        if (isFinite(t)) {
            try { video.currentTime = Math.max(0, t); } catch (_) { /* metadata not ready */ }
        }
    };

    /* ---------- Staggered entrance replay ---------- */
    SlidePresentation.prototype.replayEnter = function (slideEl) {
        var target = slideEl || this.slides[this.currentSlide];
        if (!target) return;
        if (this.enterTimer) {
            clearTimeout(this.enterTimer);
            this.enterTimer = null;
        }
        this.slides.forEach(function (s) {
            if (s !== target) s.removeAttribute('data-entering');
        });
        target.removeAttribute('data-entering');
        var items = target.querySelectorAll('[data-enter], .reveal');
        if (!items.length || prefersReducedMotion()) return;
        var autoIndex = 0;
        var latestDelay = 4 * 65; // Includes legacy reveal-d4.
        Array.prototype.forEach.call(items, function (el) {
            var raw = el.getAttribute('data-enter');
            var explicit = raw && isFinite(Number(raw)) ? Number(raw) : null;
            var legacy = explicit === null && el.matches('.reveal-d1, .reveal-d2, .reveal-d3, .reveal-d4');
            if (!legacy) {
                var idx = explicit !== null ? explicit : autoIndex++;
                el.style.setProperty('--enter-i', String(Math.max(0, idx)));
                latestDelay = Math.max(latestDelay, idx * 65);
            }
            var delay = milliseconds(el.getAttribute('data-enter-delay'), null);
            if (delay === null) el.style.removeProperty('--enter-delay');
            else {
                el.style.setProperty('--enter-delay', delay + 'ms');
                latestDelay = Math.max(latestDelay, delay);
            }
        });
        void target.offsetWidth; // restart CSS animations
        target.setAttribute('data-entering', '');
        this.enterTimer = setTimeout(function () {
            target.removeAttribute('data-entering');
        }, latestDelay + 850 + 120);
    };

    SlidePresentation.prototype.setupInlineEditor = function () {
        var self = this;
        var hotzone = document.querySelector('.edit-hotzone');
        var editToggle = document.getElementById('editToggle');
        var editActions = document.getElementById('editActions');
        var editSaveBtn = document.getElementById('editSaveBtn');
        var editResetBtn = document.getElementById('editResetBtn');
        var editStatus = document.getElementById('editStatusText');
        this.toggleEditMode = noop;
        this.saveSnapshotAndDownload = noop;
        if (!hotzone || !editToggle) return;

        var editables = Array.prototype.slice.call(document.querySelectorAll('[data-editable]'));
        var originals = new Map();
        editables.forEach(function (el, idx) {
            var key = el.getAttribute('data-edit-key') || ('ed-' + idx);
            el.setAttribute('data-edit-key', key);
            originals.set(key, el.innerHTML);
        });

        function loadSavedEdits() {
            try {
                var raw = localStorage.getItem(self.editState.storageKey);
                if (!raw) return;
                var map = JSON.parse(raw);
                if (!map || typeof map !== 'object') return;
                editables.forEach(function (el) {
                    var key = el.getAttribute('data-edit-key');
                    if (Object.prototype.hasOwnProperty.call(map, key)) {
                        el.innerHTML = map[key];
                        el.setAttribute('data-user-edited', '1');
                    }
                });
            } catch (_) {
                /* ignore storage errors */
            }
        }

        function persistEdits() {
            try {
                var map = {};
                editables.forEach(function (el) {
                    var key = el.getAttribute('data-edit-key');
                    if (el.innerHTML !== originals.get(key)) {
                        map[key] = el.innerHTML;
                        el.setAttribute('data-user-edited', '1');
                    } else {
                        el.removeAttribute('data-user-edited');
                    }
                });
                localStorage.setItem(self.editState.storageKey, JSON.stringify(map));
                if (editStatus) editStatus.textContent = '已保存 ' + new Date().toLocaleTimeString();
            } catch (_) {
                if (editStatus) editStatus.textContent = '本地存储受限';
            }
        }

        function setEditActive(nextActive) {
            self.editState.active = Boolean(nextActive);
            editToggle.classList.toggle('active', self.editState.active);
            editToggle.classList.toggle('show', self.editState.active);
            editToggle.setAttribute('aria-pressed', self.editState.active ? 'true' : 'false');
            editToggle.textContent = self.editState.active ? '退出编辑 (E)' : '编辑文本 (E)';
            if (editActions) editActions.classList.toggle('is-open', self.editState.active);

            editables = Array.prototype.slice.call(document.querySelectorAll('[data-editable]'));
            editables.forEach(function (el) {
                if (self.editState.active) {
                    el.setAttribute('contenteditable', 'true');
                } else {
                    el.removeAttribute('contenteditable');
                }
            });
            if (!self.editState.active) {
                persistEdits();
            }
        }

        this.toggleEditMode = function () {
            setEditActive(!self.editState.active);
        };

        this.saveSnapshotAndDownload = function () {
            persistEdits();
            var wasActive = self.editState.active;
            var wasQaOpen = self.isQaOpen ? self.isQaOpen() : false;
            // Transient runtime state never goes into the exported snapshot.
            if (self.isEvidenceOpen && self.isEvidenceOpen()) self.closeEvidence(true);
            if (self.restoreEvidenceNodes) self.restoreEvidenceNodes();
            if (self.cinemaOn) self.toggleCinemaMode(false);
            if (self.resetCinemaDock) self.resetCinemaDock(false);
            self.slides.forEach(function (s) { s.removeAttribute('data-entering'); });
            stopEffects(document);
            if (wasActive) {
                editables.forEach(function (el) {
                    el.removeAttribute('contenteditable');
                });
                editToggle.classList.remove('active', 'show');
                editToggle.setAttribute('aria-pressed', 'false');
                if (editActions) editActions.classList.remove('is-open');
            }
            if (wasQaOpen && self.qaDrawer && self.qaBackdrop) {
                self.qaBackdrop.classList.remove('is-open');
                self.qaBackdrop.setAttribute('aria-hidden', 'true');
                self.qaDrawer.classList.remove('is-open');
                self.qaDrawer.setAttribute('aria-hidden', 'true');
                self.qaDrawer.inert = true;
                if (self.qaBtn) self.qaBtn.setAttribute('aria-pressed', 'false');
            }
            try {
                var htmlText = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
                var blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = '天科食客v2.0-答辩演示-edited.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function () {
                    URL.revokeObjectURL(url);
                }, 1000);
                if (editStatus) editStatus.textContent = '已导出 HTML 快照';
            } finally {
                if (wasActive) {
                    editables.forEach(function (el) {
                        el.setAttribute('contenteditable', 'true');
                    });
                    editToggle.classList.add('active', 'show');
                    editToggle.setAttribute('aria-pressed', 'true');
                    if (editActions) editActions.classList.add('is-open');
                }
                if (wasQaOpen && self.qaDrawer && self.qaBackdrop) {
                    self.qaBackdrop.classList.add('is-open');
                    self.qaBackdrop.setAttribute('aria-hidden', 'false');
                    self.qaDrawer.inert = false;
                    self.qaDrawer.classList.add('is-open');
                    self.qaDrawer.setAttribute('aria-hidden', 'false');
                    if (self.qaBtn) self.qaBtn.setAttribute('aria-pressed', 'true');
                }
            }
        };

        function resetAllEdits() {
            editables.forEach(function (el) {
                var key = el.getAttribute('data-edit-key');
                if (originals.has(key)) {
                    el.innerHTML = originals.get(key);
                }
                el.removeAttribute('data-user-edited');
            });
            try {
                localStorage.removeItem(self.editState.storageKey);
            } catch (_) { /* ignore */ }
            if (editStatus) editStatus.textContent = '已恢复默认文本';
        }

        // 400ms JS hover delay (no CSS ~ sibling selector)
        if (!this.boundControls.has(hotzone)) {
            this.boundControls.add(hotzone);
            hotzone.addEventListener('mouseenter', function () {
                clearTimeout(self.editState.hideTimeout);
                editToggle.classList.add('show');
            });
            hotzone.addEventListener('mouseleave', function () {
                self.editState.hideTimeout = setTimeout(function () {
                    if (!self.editState.active) editToggle.classList.remove('show');
                }, 400);
            });
            hotzone.addEventListener('click', this.toggleEditMode);
        }
        if (!this.boundControls.has(editToggle)) {
            this.boundControls.add(editToggle);
            editToggle.addEventListener('mouseenter', function () {
                clearTimeout(self.editState.hideTimeout);
            });
            editToggle.addEventListener('mouseleave', function () {
                self.editState.hideTimeout = setTimeout(function () {
                    if (!self.editState.active) editToggle.classList.remove('show');
                }, 400);
            });
            editToggle.addEventListener('click', this.toggleEditMode);
        }
        if (editSaveBtn && !this.boundControls.has(editSaveBtn)) {
            this.boundControls.add(editSaveBtn);
            editSaveBtn.addEventListener('click', this.saveSnapshotAndDownload);
        }
        if (editResetBtn && !this.boundControls.has(editResetBtn)) {
            this.boundControls.add(editResetBtn);
            editResetBtn.addEventListener('click', resetAllEdits);
        }

        document.addEventListener('input', function (e) {
            if (self.editState.active && e.target && e.target.closest && e.target.closest('[data-editable]')) {
                persistEdits();
            }
        });

        loadSavedEdits();
    };

    SlidePresentation.prototype.goTo = function (index) {
        if (!this.slides.length) return;
        var prevIndex = this.currentSlide;
        var nextIndex = Math.max(0, Math.min(Number(index) || 0, this.slides.length - 1));
        var prevSlideEl = this.slides[prevIndex] || null;
        var targetSlideEl = this.slides[nextIndex];
        this.currentSlide = nextIndex;

        if (prevIndex !== nextIndex) {
            // Leaving a slide: drop its drawer, cinema state and any playing media.
            if (this.isEvidenceOpen && this.isEvidenceOpen()) this.closeEvidence(true);
            if (this.restoreEvidenceNodes) this.restoreEvidenceNodes();
            if (this.cinemaOn && targetSlideEl !== this.getCinemaSlide()) this.toggleCinemaMode(false);
            if (prevSlideEl) {
                stopEffects(prevSlideEl);
                Array.prototype.forEach.call(prevSlideEl.querySelectorAll('video, audio'), function (media) {
                    if (!media.paused) {
                        try { media.pause(); } catch (_) { /* ignore */ }
                    }
                });
            }
        }

        this.slides.forEach(function (slide, i) {
            var isTarget = i === nextIndex;
            slide.classList.toggle('active', isTarget);
            slide.classList.toggle('visible', isTarget);
            slide.setAttribute('aria-hidden', isTarget ? 'false' : 'true');
        });
        this.resetStageScroll();

        // Focus left inside a now-hidden slide would let Space trigger invisible buttons.
        var ae = document.activeElement;
        if (ae && ae !== document.body && ae.closest && ae.closest('.slide') && !targetSlideEl.contains(ae)) {
            ae.blur();
        }

        if (this.counterEl) {
            this.counterEl.textContent = pad2(nextIndex + 1) + ' / ' + pad2(this.slides.length);
        }
        if (this.prevBtn) {
            this.prevBtn.disabled = nextIndex === 0;
        }
        if (this.nextBtn) {
            this.nextBtn.disabled = nextIndex === this.slides.length - 1;
        }
        this.progressDots.forEach(function (dot, i) {
            dot.classList.toggle('is-active', i === nextIndex);
            dot.setAttribute('aria-current', i === nextIndex ? 'step' : 'false');
        });
        if (this.updateEvidenceAvailability) this.updateEvidenceAvailability();

        try {
            var targetHash = '#slide-' + pad2(nextIndex + 1);
            if (window.location.hash !== targetHash && window.history && window.history.replaceState) {
                window.history.replaceState(null, '', targetHash);
            }
        } catch (_) { /* ignore */ }

        this.replayEnter(targetSlideEl);

        document.dispatchEvent(new CustomEvent('deck:slidechange', {
            detail: {
                index: nextIndex,
                prevIndex: prevIndex,
                slideNumber: nextIndex + 1,
                prevSlideNumber: prevIndex + 1
            }
        }));
        // Page listeners can replace the chart synchronously on slidechange.
        if (this.currentSlide === nextIndex) {
            drawSvgPaths(targetSlideEl);
            animateBars(targetSlideEl);
        }
    };

    SlidePresentation.prototype.next = function () {
        if (this.currentSlide < this.slides.length - 1) {
            this.goTo(this.currentSlide + 1);
        }
    };

    SlidePresentation.prototype.prev = function () {
        if (this.currentSlide > 0) {
            this.goTo(this.currentSlide - 1);
        }
    };

    /* ---------- Keyboard / wheel / touch ---------- */
    function isFormField(el) {
        return Boolean(el) && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');
    }

    function isEditableText(el) {
        return Boolean(el) && Boolean(el.isContentEditable || (el.closest && el.closest('[contenteditable="true"]')));
    }

    function trapFocus(e, container) {
        if (!container) return;
        var focusables = Array.prototype.slice.call(
            container.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
        ).filter(function (el) {
            return el.getClientRects().length > 0;
        });
        if (!focusables.length) {
            e.preventDefault();
            return;
        }
        var firstEl = focusables[0];
        var lastEl = focusables[focusables.length - 1];
        if (e.shiftKey) {
            if (document.activeElement === firstEl || !container.contains(document.activeElement)) {
                e.preventDefault();
                lastEl.focus();
            }
        } else if (document.activeElement === lastEl || !container.contains(document.activeElement)) {
            e.preventDefault();
            firstEl.focus();
        }
    }

    SlidePresentation.prototype.setupNavigation = function () {
        var self = this;
        if (this.prevBtn && !this.boundControls.has(this.prevBtn)) {
            this.boundControls.add(this.prevBtn);
            this.prevBtn.addEventListener('click', function () {
                self.prev();
            });
        }
        if (this.nextBtn && !this.boundControls.has(this.nextBtn)) {
            this.boundControls.add(this.nextBtn);
            this.nextBtn.addEventListener('click', function () {
                self.next();
            });
        }

        function consume(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        function pageTurn(key) {
            if (key === 'PageDown') self.next();
            else self.prev();
        }

        // Window capture phase: the shell sees every key before any slide-local handler,
        // so page-turn keys can never be swallowed by tabs, buttons or media.
        window.addEventListener('keydown', function (e) {
            if (e.isComposing || e.keyCode === 229) return;
            var key = e.key;
            var target = e.target;
            var plain = !e.ctrlKey && !e.metaKey && !e.altKey;
            var editing = self.editState.active;
            var inField = isFormField(target);
            var inText = isEditableText(target);
            var qaOpen = self.isQaOpen ? self.isQaOpen() : false;
            var evOpen = self.isEvidenceOpen ? self.isEvidenceOpen() : false;
            var isPageKey = key === 'PageDown' || key === 'PageUp';

            // 0. Save shortcut while editing
            if ((e.ctrlKey || e.metaKey) && (key === 's' || key === 'S') && editing) {
                consume(e);
                self.saveSnapshotAndDownload();
                return;
            }

            // 1. Escape: close any drawer (+blur) > leave edit mode > leave cinema > blur field
            if (key === 'Escape') {
                if (qaOpen || evOpen) {
                    consume(e);
                    self.closeAllDrawers();
                    blurActive();
                    return;
                }
                if (editing) {
                    consume(e);
                    self.toggleEditMode();
                    blurActive();
                    return;
                }
                if (self.closeCinemaChapters && self.closeCinemaChapters()) {
                    consume(e);
                    return;
                }
                if (self.cinemaOn) {
                    consume(e);
                    self.toggleCinemaMode(false);
                    return;
                }
                if (inField || inText) blurActive();
                return;
            }

            // 2. Typing contexts own their keys (PageUp/PageDown still turn pages,
            //    except inside edit-mode text input)
            if (inField || inText) {
                if (editing) return;
                if (isPageKey && plain) {
                    consume(e);
                    self.closeAllDrawers();
                    blurActive();
                    pageTurn(key);
                }
                return;
            }

            // 3. A drawer is open: slide hotkeys are paused; page-turn keys close it and turn
            if (qaOpen || evOpen) {
                if (isPageKey && plain) {
                    consume(e);
                    self.closeAllDrawers();
                    blurActive();
                    pageTurn(key);
                    return;
                }
                if (plain && (key === 'q' || key === 'Q')) {
                    consume(e);
                    if (!e.repeat) {
                        if (qaOpen) self.closeQa();
                        else self.openQa();
                    }
                    return;
                }
                if (plain && (key === 'd' || key === 'D')) {
                    consume(e);
                    if (!e.repeat) {
                        if (evOpen) self.closeEvidence();
                        else self.openEvidence();
                    }
                    return;
                }
                if (key === 'Tab') {
                    e.stopPropagation();
                    trapFocus(e, qaOpen ? self.qaDrawer : self.evidenceDrawer);
                    return;
                }
                // Native scrolling/activation inside the drawer stays; page scripts never see it.
                e.stopPropagation();
                return;
            }

            if (!plain) return;

            // 4. Page turning — never intercepted by local controls
            if (isPageKey) {
                consume(e);
                pageTurn(key);
                return;
            }
            if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowUp') {
                if (editing) return; // edit mode yields arrows
                consume(e);
                if (key === 'ArrowRight' || key === 'ArrowDown') self.next();
                else self.prev();
                return;
            }
            if (key === 'Home') {
                consume(e);
                self.goTo(0);
                return;
            }
            if (key === 'End') {
                consume(e);
                self.goTo(self.slides.length - 1);
                return;
            }

            // 5. Slide 14 media keys (drawers are closed here)
            if (self.currentSlide + 1 === 14) {
                if (self.cinemaOn && !editing && (key === 'h' || key === 'H')) {
                    consume(e);
                    if (!e.repeat) self.toggleCinemaDock();
                    return;
                }
                if (key === ' ' || key === 'Spacebar' || key === 'k' || key === 'K') {
                    consume(e);
                    if (!e.repeat) {
                        blurActive();
                        self.s14Action('toggle-play');
                    }
                    return;
                }
                if (key === 'm' || key === 'M') {
                    consume(e);
                    if (!e.repeat) self.s14Action('mute');
                    return;
                }
                if (/^[1-7]$/.test(key)) {
                    consume(e);
                    if (!e.repeat) self.s14Chapter(Number(key));
                    return;
                }
                if (key === 'f' || key === 'F') {
                    consume(e);
                    if (!e.repeat) {
                        if (e.shiftKey) self.toggleFullscreen();
                        else self.s14Action('cinema');
                    }
                    return;
                }
            }

            // 6. Space: yield to a focused control, otherwise next page
            if (key === ' ' || key === 'Spacebar') {
                var interactive = target && target.closest
                    ? target.closest('button, a[href], summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"]')
                    : null;
                if (interactive) return;
                consume(e);
                self.next();
                return;
            }

            // 7. Global toggles
            if (key === 'f' || key === 'F') {
                consume(e);
                if (!e.repeat) self.toggleFullscreen();
            } else if (key === 'e' || key === 'E') {
                consume(e);
                if (!e.repeat) self.toggleEditMode();
            } else if (key === 'q' || key === 'Q') {
                consume(e);
                if (!e.repeat) self.toggleQa();
            } else if (key === 'd' || key === 'D') {
                consume(e);
                if (!e.repeat) self.toggleEvidence();
            }
        }, true);

        // Touch swipe navigation
        document.addEventListener('touchstart', function (e) {
            if (!e.touches || e.touches.length !== 1) return;
            var t = e.target;
            if (t && t.closest && (t.closest('.qa-drawer, .evidence-drawer') || t.closest('input[type="range"]'))) {
                self.touchLocked = true;
                return;
            }
            self.touchLocked = false;
            self.touchStartX = e.touches[0].clientX;
            self.touchStartY = e.touches[0].clientY;
        }, { passive: true });

        document.addEventListener('touchend', function (e) {
            if (self.touchLocked || !e.changedTouches || e.changedTouches.length !== 1) return;
            if (self.isDrawerOpen()) return;
            var dx = e.changedTouches[0].clientX - self.touchStartX;
            var dy = e.changedTouches[0].clientY - self.touchStartY;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx < 0) {
                    self.next();
                } else {
                    self.prev();
                }
            }
        }, { passive: true });

        // Debounced wheel navigation
        document.addEventListener('wheel', function (e) {
            if (self.isDrawerOpen()) return;
            var t = e.target;
            if (t && t.closest && t.closest('.qa-drawer, .evidence-drawer, .data-table-wrap, .scroll-area, [data-scrollable], select, textarea')) {
                return;
            }
            var now = performance.now();
            if (now < self.wheelLockUntil) return;
            if (Math.abs(e.deltaY) < 28 && Math.abs(e.deltaX) < 28) return;
            self.wheelLockUntil = now + 420;
            var delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            if (delta > 0) {
                self.next();
            } else {
                self.prev();
            }
        }, { passive: true });
    };

    // After a MOUSE click on a slide/chrome button, drop its focus so Space/arrows
    // go back to the deck (keyboard-activated clicks have detail === 0 and keep focus).
    SlidePresentation.prototype.setupClickBlur = function () {
        document.addEventListener('click', function (e) {
            if (!e.detail) return;
            var el = e.target && e.target.closest
                ? e.target.closest('button, [role="tab"], [role="button"], summary, a[href]')
                : null;
            if (!el) return;
            if (el.closest('.qa-drawer, .evidence-drawer, .edit-actions')) return;
            if (!el.closest('.slide, .deck-controls, .deck-progress')) return;
            setTimeout(function () {
                if (document.activeElement === el) el.blur();
            }, 0);
        }, true);
    };

    SlidePresentation.prototype.initInitialSlide = function () {
        var initial = 0;
        var hash = window.location.hash || '';
        var match = hash.match(/^#(?:slide-)?(\d{1,2})$/i);
        if (match) {
            var n = parseInt(match[1], 10);
            if (n >= 1 && n <= this.slides.length) {
                initial = n - 1;
            }
        } else {
            for (var i = 0; i < this.slides.length; i += 1) {
                if (this.slides[i].classList.contains('active')) {
                    initial = i;
                    break;
                }
            }
        }
        this.goTo(initial);
    };

    window.SlidePresentation = SlidePresentation;
    window.DeckController = new SlidePresentation();

    /* ===========================================
       3. PUBLIC PAGE API (window.__DECK_API__)
          Slide numbers are 1-based here (DeckController.goTo stays 0-based).
       =========================================== */
    var ctrl = window.DeckController;

    function slideIndexOf(slideNo) {
        var n = slideNo == null ? ctrl.currentSlide + 1 : parseInt(slideNo, 10);
        return isNaN(n) ? ctrl.currentSlide : n - 1;
    }

    window.__DECK_API__ = {
        version: '2.0.0',
        // navigation
        goTo: function (slideNo) { ctrl.goTo(slideIndexOf(slideNo)); },
        goToIndex: function (index) { ctrl.goTo(index); },
        next: function () { ctrl.next(); },
        prev: function () { ctrl.prev(); },
        getCurrentSlide: function () { return ctrl.currentSlide + 1; },
        getCurrentIndex: function () { return ctrl.currentSlide; },
        getSlideCount: function () { return ctrl.slides.length; },
        getSlideElement: function (slideNo) { return ctrl.slides[slideIndexOf(slideNo)] || null; },
        // drawers
        isDrawerOpen: function () { return ctrl.isDrawerOpen(); },
        isEvidenceOpen: function () { return ctrl.isEvidenceOpen(); },
        isQaOpen: function () { return ctrl.isQaOpen(); },
        openEvidence: function (slideNo) { return ctrl.openEvidence(slideNo); },
        closeEvidence: function () { ctrl.closeEvidence(); },
        toggleEvidence: function () { return ctrl.toggleEvidence(); },
        setEvidenceContent: function (slideNo, htmlOrTitle, html) { ctrl.setEvidenceContent(slideNo, htmlOrTitle, html); },
        hasEvidence: function (slideNo) { return ctrl.hasEvidence(slideNo); },
        refreshEvidence: function () { ctrl.refreshEvidence(); },
        openQa: function () { ctrl.openQa(); },
        closeQa: function () { ctrl.closeQa(); },
        // cinema (slide 14)
        toggleCinemaMode: function (on) { return ctrl.toggleCinemaMode(on); },
        isCinemaMode: function () { return ctrl.cinemaOn; },
        // motion helpers
        replayEnter: function (slideNo) { ctrl.replayEnter(ctrl.slides[slideIndexOf(slideNo)]); },
        drawSvgPaths: drawSvgPaths,
        animateBars: animateBars,
        burstRing: burstRing,
        flashLift: flashLift,
        initCardSpotlights: initCardSpotlights,
        animateNumber: animateNumber,
        formatNumber: formatNumber,
        prefersReducedMotion: prefersReducedMotion,
        // wasm engine
        runWasmInWorker: runWasmInWorker,
        runDualWasmSequence: runDualWasmSequence,
        prewarmWasm: prewarmWasm,
        getWasmExecutionMode: getWasmExecutionMode,
        resetWasmWorker: resetWasmWorker,
        invokeWasmMainThread: invokeWasm
    };
})();
