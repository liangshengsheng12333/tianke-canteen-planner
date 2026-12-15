(function () {
    'use strict';

    /* =========================================================
       SCOPED STYLES FOR SLIDES 11–15
       (Apple Keynote Glass & Bento aesthetic, >=20px visible type,
        0px video overlap in both non-cinema and cinema views)
       ========================================================= */
    function injectModuleStyles() {
        if (document.getElementById('s1115-styles')) return;
        var css = [
            /* --- Slide 11: Architecture Strip + 3 Apple Bento Probes --- */
            '.s11-body { gap: 18px; }',
            '.s11-kicker { display: block; font-size: var(--fs-label); font-weight: 700; letter-spacing: 0.04em; color: var(--c-v2); }',
            '.s11-arch-bar { display: grid; grid-template-columns: 1.56fr 1.02fr; gap: 18px; align-items: stretch; flex: 0 0 auto; }',
            '.s11-arch-flow { display: grid; grid-template-columns: 1fr auto 1.15fr auto 1fr; align-items: center; gap: 10px; padding: 14px 18px; }',
            '.s11-arch-node { display: flex; flex-direction: column; gap: 3px; padding: 10px 14px; border-radius: 14px; background: var(--surface-elevated); border: 1px solid var(--glass-line); min-width: 0; }',
            '.s11-arch-node--core { border-color: var(--c-v2); background: var(--c-v2-soft); }',
            '.s11-arch-role { font-size: var(--fs-label); font-weight: 700; color: var(--c-v2); line-height: 1.15; white-space: nowrap; }',
            '.s11-arch-node strong { font-size: 22px; font-weight: 800; color: var(--ink-primary); line-height: 1.25; white-space: nowrap; }',
            '.s11-arch-sub { font-size: var(--fs-label); color: var(--ink-secondary); line-height: 1.25; white-space: nowrap; }',
            '.s11-arch-link { font-size: 22px; font-weight: 800; color: var(--c-v2); }',
            '.s11-gate-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
            '.s11-gate-item { padding: 10px 16px; border-left: 4px solid var(--c-ok); display: flex; align-items: baseline; justify-content: space-between; gap: 10px; min-width: 0; }',
            '.s11-gate-item strong { font-size: 28px; font-weight: 800; line-height: 1.1; white-space: nowrap; }',
            '.s11-gate-item span { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); white-space: nowrap; }',

            '.s11-probe-stage { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 16px; padding: 20px 24px; }',
            '.s11-stage-bar { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-shrink: 0; }',
            '.s11-stage-heading { min-width: 0; }',
            '.s11-stage-heading h3 { margin: 4px 0 0; font-size: 26px; font-weight: 800; color: var(--ink-primary); line-height: 1.24; }',
            '.s11-stage-actions { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }',
            '.s11-mode-badge { white-space: nowrap; flex-shrink: 0; }',
            '.s11-run-all-btn { white-space: nowrap; flex-shrink: 0; }',

            '.s11-probe-triggers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; flex-shrink: 0; }',
            '.s11-probe-trigger { position: relative; overflow: visible; appearance: none; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 7px; padding: 16px 20px; border-radius: 20px; border: 1.5px solid var(--glass-line); color: var(--ink-primary); font-family: var(--font-sans); transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.22s ease, transform 0.22s var(--ease-spring); }',
            '.s11-probe-trigger:hover:not(:disabled) { border-color: var(--c-v2); transform: translateY(-2px); box-shadow: var(--specular), var(--shadow-card); }',
            '.s11-probe-trigger.is-active { border-color: var(--c-v2); background: var(--c-v2-soft); box-shadow: 0 0 0 2px var(--c-v2-soft), var(--shadow-card); }',
            '.s11-probe-trigger.is-pass { border-color: var(--c-ok); }',
            '.s11-probe-trigger.is-pass.is-active { background: var(--c-ok-soft); box-shadow: 0 0 0 2px var(--c-ok-soft), var(--shadow-card); }',
            '.s11-probe-trigger:disabled { cursor: wait; }',
            '.s11-scan-ring { position: absolute; inset: 0; border-radius: 20px; border: 2px solid var(--c-v2); opacity: 0; pointer-events: none; }',
            '.s11-probe-trigger.is-scanning .s11-scan-ring { animation: s11ScanPulse 680ms var(--ease-out) infinite; }',
            '@keyframes s11ScanPulse { 0% { opacity: 0.92; box-shadow: 0 0 0 0 var(--c-v2-soft); } 70% { opacity: 0.32; box-shadow: 0 0 0 6px var(--c-v2-soft); } 100% { opacity: 0; box-shadow: 0 0 0 10px transparent; } }',

            '.s11-trig-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
            '.s11-trig-index { font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); white-space: nowrap; }',
            '.s11-trig-state { font-size: var(--fs-label); font-weight: 700; padding: 2px 10px; border-radius: 999px; background: var(--surface); border: 1px solid var(--c-border); color: var(--ink-secondary); white-space: nowrap; transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.25s var(--ease-spring); }',
            '.s11-trig-state.is-pass { background: var(--c-ok-soft); border-color: var(--c-ok); color: var(--c-ok); }',
            '.s11-trig-state.is-fail { background: var(--c-cut-soft); border-color: var(--c-cut); color: var(--c-cut); }',
            '.s11-trig-state.is-busy { background: var(--c-v2-soft); border-color: var(--c-v2); color: var(--c-v2); }',
            '.s11-trig-title { font-size: 25px; font-weight: 800; color: var(--ink-primary); line-height: 1.22; }',
            '.s11-trig-brief { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); line-height: 1.3; }',
            '.s11-trig-anchor { font-size: var(--fs-label); font-weight: 600; color: var(--c-v2); opacity: 0.88; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',

            '.s11-compare-spotlight { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; padding: 18px 22px; border-radius: 20px; }',
            '.s11-compare-spotlight.is-pass { border-color: var(--c-ok); }',
            '.s11-compare-spotlight.is-fail { border-color: var(--c-cut); }',
            '.s11-spot-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }',
            '.s11-spot-head strong { font-size: 24px; font-weight: 800; color: var(--ink-primary); }',
            '.s11-spot-grid { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 22px; }',
            '.s11-spot-side { padding: 14px 20px; border-radius: 16px; display: flex; flex-direction: column; gap: 5px; border: 1.5px solid var(--c-border); }',
            '.s11-spot-side--v1 { background: var(--c-cut-soft); border-color: var(--c-cut); }',
            '.s11-spot-side--v2 { background: var(--c-ok-soft); border-color: var(--c-ok); }',
            '.s11-spot-label { font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); }',
            '.s11-spot-val { font-size: 34px; font-weight: 800; line-height: 1.15; }',
            '.s11-spot-meta { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); }',
            '.s11-spot-arrow { font-size: 38px; font-weight: 800; color: var(--c-v2); }',
            '.s11-spot-desc { margin: 0; font-size: 21px; font-weight: 500; color: var(--ink-secondary); line-height: 1.42; }',
            '.s11-badge-fail { border-color: var(--c-cut); background: var(--c-cut-soft); color: var(--c-cut); }',

            /* --- Slide 12: Apple Keynote Dual-Phone Stage --- */
            '.s12-layout { display: grid; grid-template-columns: 1.48fr 0.82fr; gap: 36px; flex: 1 1 auto; min-height: 0; align-items: stretch; }',
            '.s12-stage-col { display: flex; flex-direction: column; gap: 14px; min-height: 0; }',
            '.s12-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 10px 16px; border-radius: 20px; flex-shrink: 0; }',
            '.s12-tabs { display: flex; gap: 10px; }',
            '.s12-tab { padding: 10px 22px; font-size: 21px; border-radius: 999px; }',
            '.s12-tab.is-active { background: var(--btn-cobalt-bg); border-color: var(--c-v2); color: var(--cobalt-ink); box-shadow: inset 0 1px 0 rgba(255,255,255,.32), 0 4px 12px var(--c-v2-soft); }',
            '.s12-local-theme { display: flex; align-items: center; gap: 12px; }',
            '.s12-local-theme-label { font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); white-space: nowrap; }',
            '.s12-seg { display: inline-flex; border: 1px solid var(--c-border); border-radius: 999px; overflow: hidden; background: var(--surface); }',
            '.s12-seg-btn { border: none; border-radius: 0; min-height: 42px; padding: 6px 18px; font-size: var(--fs-label); box-shadow: none; background: transparent; }',
            '.s12-seg-btn.is-active { background: var(--ink-primary); color: var(--slide-bg); }',

            '.s12-phones-row { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px; padding: 16px 24px; perspective: 1400px; }',
            '.s12-phone-card { position: relative; margin: 0; height: 100%; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; }',
            '.s12-phone-card::after { content: ""; position: absolute; bottom: 38px; left: 50%; transform: translateX(-50%); width: 250px; height: 22px; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(14, 24, 48, 0.22) 0%, transparent 72%); pointer-events: none; z-index: 0; }',
            'html[data-theme="dark"] .s12-phone-card::after { background: radial-gradient(ellipse at center, rgba(96, 165, 250, 0.24) 0%, transparent 72%); }',
            '.s12-phone-meta { display: flex; align-items: center; gap: 10px; z-index: 1; }',
            '.s12-phone-theme { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); }',
            '.s12-phone-frame { position: relative; z-index: 1; aspect-ratio: 455 / 983; height: 556px; max-height: 556px; width: auto; flex-shrink: 0; border-radius: 26px; padding: 9px; background: linear-gradient(155deg, rgba(255,255,255,0.92), rgba(226,232,240,0.72)); border: 1.5px solid var(--glass-line); box-shadow: 0 22px 46px rgba(10, 18, 36, 0.16), 0 4px 12px rgba(10, 18, 36, 0.08), inset 0 1px 0 rgba(255,255,255,0.85); transition: transform 320ms var(--ease-spring), box-shadow 260ms ease; }',
            'html[data-theme="dark"] .s12-phone-frame { background: linear-gradient(155deg, rgba(42,50,66,0.92), rgba(20,25,35,0.92)); box-shadow: 0 24px 52px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.16); }',
            '.s12-phone-frame--left { transform: rotateY(4deg); }',
            '.s12-phone-frame--right { transform: rotateY(-4deg); border-width: 2px; border-color: var(--c-v2); box-shadow: 0 26px 56px rgba(37, 99, 235, 0.20), 0 6px 16px rgba(10, 18, 36, 0.10), inset 0 1px 0 rgba(255,255,255,0.85); }',
            '.s12-phone-frame img { border-radius: 18px; }',
            '.s12-phone-frame.is-swapping img { animation: s12PhoneSwap 280ms var(--ease-out); }',
            '@keyframes s12PhoneSwap { from { opacity: 0.45; transform: scale(0.965); } to { opacity: 1; transform: scale(1); } }',
            '.s12-phone-cap { position: relative; z-index: 1; font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); text-align: center; line-height: 1.3; max-width: 420px; }',
            '.s12-vs-divider { width: 52px; height: 52px; border: 2px solid var(--c-v2); background: var(--surface-elevated); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: var(--fs-label); color: var(--c-v2); border-radius: 50%; box-shadow: 0 8px 20px var(--c-v2-soft); }',

            '.s12-side-col { display: flex; flex-direction: column; justify-content: space-between; gap: 18px; min-height: 0; padding: 4px 0; }',
            '.s12-side-head h3 { margin: 6px 0 0; font-size: 30px; font-weight: 800; color: var(--ink-primary); }',
            '.s12-points { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 20px; flex: 1 1 auto; justify-content: center; }',
            '.s12-point { display: grid; grid-template-columns: 50px 1fr; gap: 16px; align-items: start; padding-bottom: 20px; border-bottom: 1px solid var(--glass-line); }',
            '.s12-point:last-child { border-bottom: none; padding-bottom: 0; }',
            '.s12-point-num { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 14px; background: var(--c-v2-soft); color: var(--c-v2); font-size: 22px; font-weight: 800; }',
            '.s12-point strong { display: block; font-size: 24px; font-weight: 800; color: var(--ink-primary); margin-bottom: 6px; line-height: 1.25; }',
            '.s12-point p { margin: 0; font-size: 21px; font-weight: 500; color: var(--ink-secondary); line-height: 1.46; }',
            '.s12-point code { font-family: var(--font-mono); font-size: var(--fs-label); color: var(--c-v2); }',
            '.s12-verify-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; padding: 16px 18px; border-radius: 20px; }',
            '.s12-verify-cell { display: flex; flex-direction: column; gap: 4px; }',
            '.s12-verify-cell strong { font-size: 28px; font-weight: 800; line-height: 1.1; }',
            '.s12-verify-cell span { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); white-space: nowrap; }',

            /* --- Slide 13: Golden Baseline Live Sandbox --- */
            '.s13-head-main { display: flex; align-items: center; gap: 16px; flex-wrap: nowrap; min-width: 0; }',
            '.s13-head-main h2 { white-space: nowrap; font-size: 38px; }',
            '.s13-body { gap: 12px; padding-top: 14px; padding-bottom: 12px; }',
            '.s13-director-bar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-shrink: 0; }',
            '.s13-drill-group { display: flex; align-items: center; gap: 12px; flex-wrap: nowrap; }',
            '.s13-drill-btn { min-height: 46px; padding: 9px 18px; font-size: var(--fs-label); border-radius: 999px; white-space: nowrap; }',
            '.s13-director-right { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }',
            '.s13-auto-toggle { display: inline-flex; align-items: center; gap: 8px; font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); cursor: pointer; user-select: none; white-space: nowrap; }',
            '.s13-auto-toggle input { width: 20px; height: 20px; accent-color: var(--c-v2); cursor: pointer; }',

            '.s13-witness-banner { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 8px 16px; border-radius: 16px; border: 2px solid var(--c-warn); background: var(--c-warn-soft); color: var(--c-warn-ink); font-size: 20px; font-weight: 700; flex-shrink: 0; }',
            '.s13-witness-text { display: flex; align-items: center; gap: 12px; min-width: 0; }',
            '.s13-witness-btn { border-color: var(--c-warn); background: var(--surface-elevated); color: var(--c-warn-ink); min-height: 42px; padding: 6px 16px; font-size: var(--fs-label); border-radius: 999px; flex-shrink: 0; }',
            '.s13-witness-btn:hover:not(:disabled) { border-color: var(--c-warn-ink); background: var(--surface); }',

            '.s13-stage-grid { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 0.78fr 1.22fr; gap: 26px; align-items: stretch; }',
            '.s13-controls { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; padding: 18px 20px; border-radius: 22px; min-height: 0; }',
            '.s13-ctrl-section { display: flex; flex-direction: column; gap: 7px; }',
            '.s13-field-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }',
            '.s13-label { font-size: var(--fs-label); font-weight: 800; color: var(--ink-primary); }',
            '.s13-hint { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); }',
            '.s13-budget-readout { font-size: 28px; font-weight: 800; color: var(--c-v2); line-height: 1; }',
            '.s13-range { width: 100%; height: 24px; accent-color: var(--c-v2); cursor: pointer; }',
            '.s13-quick-budgets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }',
            '.s13-budget-chip { min-height: 42px; padding: 6px 8px; font-family: var(--font-mono); font-size: var(--fs-label); border-radius: 12px; }',
            '.s13-budget-chip.is-active, .s13-algo-btn.is-active { background: var(--btn-cobalt-bg); border-color: var(--c-v2); color: var(--cobalt-ink); }',
            '.s13-algo-group { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }',
            '.s13-algo-btn { min-height: 42px; padding: 6px 8px; font-size: var(--fs-label); border-radius: 12px; }',
            '.s13-soldout-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
            '.s13-check-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border: 1.5px solid var(--c-border); border-radius: 12px; background: var(--surface-elevated); font-size: var(--fs-label); font-weight: 700; color: var(--ink-primary); cursor: pointer; user-select: none; transition: border-color 0.16s ease, background-color 0.16s ease; }',
            '.s13-check-item.is-in-plate { border-color: var(--c-v2); background: var(--c-v2-soft); }',
            '.s13-check-item:has(input:checked) { border-color: var(--c-cut); background: var(--c-cut-soft); color: var(--c-cut); }',
            '.s13-check-item input { width: 18px; height: 18px; accent-color: var(--c-cut); cursor: pointer; flex-shrink: 0; }',
            '.s13-check-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
            '.s13-inplate-badge { margin-left: auto; font-size: var(--fs-label); font-weight: 800; color: var(--c-v2); white-space: nowrap; flex-shrink: 0; }',
            '.s13-check-item:has(input:checked) .s13-inplate-badge { color: var(--c-cut); }',
            '.s13-lock-row { display: flex; gap: 8px; }',
            '.s13-select { flex: 1 1 auto; min-height: 44px; padding: 6px 10px; border: 1.5px solid var(--c-border); border-radius: 12px; background: var(--surface-elevated); color: var(--ink-primary); font-family: var(--font-sans); font-size: var(--fs-label); font-weight: 700; }',
            '.s13-select-meal { flex: 0 0 108px; }',
            '.s13-run-btn { width: 100%; min-height: 48px; font-size: 21px; border-radius: 14px; }',

            '.s13-output { display: flex; flex-direction: column; gap: 12px; min-height: 0; }',
            '.s13-kpi-bar { display: grid; grid-template-columns: 0.90fr 1.15fr 0.85fr 1.32fr; gap: 14px; padding: 12px 18px; border-radius: 20px; flex-shrink: 0; }',
            '.s13-kpi-item { display: flex; flex-direction: column; gap: 3px; min-width: 0; }',
            '.s13-kpi-label { font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); white-space: nowrap; }',
            '.s13-kpi-val-row { display: flex; align-items: baseline; gap: 8px; flex-wrap: nowrap; }',
            '.s13-kpi-item strong { font-size: 30px; font-weight: 800; color: var(--ink-primary); line-height: 1.1; white-space: nowrap; }',
            '.s13-kpi-sub { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); white-space: nowrap; }',
            '.s13-base-summary { font-size: 20px !important; font-weight: 700 !important; color: var(--ink-secondary) !important; line-height: 1.3 !important; white-space: nowrap !important; }',
            '.s13-delta { font-size: var(--fs-label); font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }',
            '.s13-delta.is-better { background: var(--c-ok-soft); color: var(--c-ok); }',
            '.s13-delta.is-worse { background: var(--c-warn-soft); color: var(--c-warn-ink); }',
            '.s13-delta.is-neutral { background: var(--c-neutral-soft); color: var(--ink-secondary); }',

            '.s13-meals-list { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }',
            '.s13-meal-row { position: relative; flex: 1 1 0; padding: 12px 18px; border-radius: 20px; display: flex; flex-direction: column; justify-content: center; gap: 5px; transition: border-color 0.24s ease, background-color 0.24s ease, box-shadow 0.24s ease; }',
            '.s13-meal-row.is-changed { border-color: var(--c-v2); background: var(--c-v2-soft); }',
            '.s13-meal-row.is-c18-hit { border-color: var(--c-ok); box-shadow: var(--specular), 0 0 0 2px var(--c-ok-soft), 0 12px 30px var(--c-ok-soft); }',
            '.s13-meal-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }',
            '.s13-meal-left { display: flex; align-items: center; gap: 12px; flex-wrap: nowrap; min-width: 0; }',
            '.s13-meal-name { font-size: 22px; font-weight: 800; color: var(--ink-primary); white-space: nowrap; }',
            '.s13-meal-win { font-size: var(--fs-label); font-weight: 700; color: var(--c-v2); white-space: nowrap; }',
            '.s13-meal-meta { font-size: var(--fs-label); font-weight: 700; color: var(--ink-primary); white-space: nowrap; }',
            '.s13-meal-dishes { font-size: 23px; font-weight: 800; color: var(--ink-primary); line-height: 1.28; }',
            '.s13-dish-new { background: var(--btn-cobalt-bg); color: var(--cobalt-ink); padding: 1px 10px; border-radius: 999px; }',
            '.s13-meal-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }',
            '.s13-meal-prev { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); }',
            '.s13-diff-pill { font-size: var(--fs-label); font-weight: 800; padding: 2px 10px; border-radius: 999px; background: var(--c-v2); color: var(--cobalt-ink); white-space: nowrap; }',
            '.s13-c18-pill { font-size: var(--fs-label); font-weight: 800; padding: 2px 12px; border-radius: 999px; background: var(--c-ok-soft); border: 1px solid var(--c-ok); color: var(--c-ok); white-space: nowrap; }',

            '.s13-nutri-strip { flex: 0 0 auto; padding-top: 6px; border-top: 1px solid var(--glass-line); }',
            '.s13-nutri-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }',
            '.s13-nutri-item { display: flex; flex-direction: column; gap: 4px; }',
            '.s13-nutri-label { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); }',
            '.s13-nutri-label strong { color: var(--ink-primary); font-weight: 800; }',
            '.s13-nutri-track { height: 10px; border-radius: 999px; background: var(--c-neutral-soft); overflow: hidden; }',
            '.s13-nutri-fill { display: block; height: 100%; border-radius: 999px; background: var(--c-v2); transition: width 500ms var(--ease-spring); }',
            '.s13-nutri-fill.is-ok { background: var(--c-ok); }',
            '.s13-nutri-fill.is-warn { background: var(--c-warn); }',
            '.s13-nutri-fill.is-low { background: var(--c-cut); }',
            '.s13-placeholder-msg { margin: 16px 0; font-size: 22px; color: var(--ink-secondary); line-height: 1.5; }',

            '.s13-diag-bar { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 9px 14px; border-radius: 14px; }',
            '.s13-diag-bar.is-conflict { border-color: var(--c-cut); background: var(--c-cut-soft); }',
            '.s13-diag-content { display: flex; align-items: center; gap: 12px; font-size: var(--fs-label); font-weight: 600; color: var(--ink-primary); min-width: 0; }',
            '.s13-ev-states { display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0 18px; }',
            '.s13-state-btn { min-height: 44px; padding: 8px 14px; font-size: 18px; font-family: var(--font-mono); }',
            '.s13-state-btn.is-active { background: var(--c-v2); border-color: var(--c-v2); color: var(--cobalt-ink); }',

            /* --- Slide 14: ZERO-OVERLAP Dual-Mode Cinema --- */
            '.slide[data-slide="14"] .slide-body.s14-body { padding: 12px 0 12px; align-items: center; justify-content: center; gap: 0; }',
            '.s14-cinema-stage { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: transparent; }',

            /* Pure unobstructed 16:9 video frame in non-cinema view */
            '.s14-video-frame { position: relative; width: 1216px; height: 684px; max-width: 100%; flex: 0 0 auto; border-radius: 22px; overflow: hidden; background: var(--cinema-bg); border: 1px solid rgba(255, 255, 255, 0.10); box-shadow: 0 24px 60px rgba(5, 7, 11, 0.28); display: flex; align-items: center; justify-content: center; }',
            '.slide[data-slide="14"].is-cinema .s14-video-frame { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 0; border: 0; box-shadow: none; }',
            '.s14-video { width: 100%; height: 100%; object-fit: contain; display: block; background: var(--cinema-bg); }',

            '.s14-cover { position: absolute; inset: 0; z-index: 12; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 38%, #15213D 0%, #070B14 72%); color: #F3F5F8; }',
            '.s14-poster-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }',
            '.s14-cover-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(5, 7, 11, 0.36) 0%, rgba(5, 7, 11, 0.64) 65%, rgba(5, 7, 11, 0.84) 100%); }',
            '.s14-cover-content { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 20px; padding: 28px 44px; max-width: 1020px; }',
            '.s14-cover-kicker { font-size: var(--fs-label); font-weight: 700; letter-spacing: 0.08em; color: #93C5FD; }',
            '.s14-cover-title { margin: 0; font-size: 44px; font-weight: 800; line-height: 1.2; color: #FFFFFF; text-shadow: 0 4px 20px rgba(0, 0, 0, 0.45); }',
            '.s14-center-play { appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 16px; padding: 14px 32px 14px 20px; border-radius: 999px; border: 1.5px solid rgba(255, 255, 255, 0.36); background: rgba(37, 99, 235, 0.88); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); color: #FFFFFF; font-family: var(--font-sans); font-size: 24px; font-weight: 800; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.42); transition: transform 0.22s var(--ease-spring), background-color 0.18s ease; }',
            '.s14-center-play:hover { transform: scale(1.04); background: rgba(59, 130, 246, 0.96); }',
            '.s14-play-icon { width: 50px; height: 50px; border-radius: 50%; background: rgba(255, 255, 255, 0.20); display: inline-flex; align-items: center; justify-content: center; }',
            '.s14-cover-chips { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center; font-size: var(--fs-label); font-weight: 600; color: rgba(243, 245, 248, 0.88); }',

            '.s14-ended-toast { position: absolute; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 28; display: flex; align-items: center; gap: 20px; padding: 12px 22px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.24); background: rgba(12, 16, 24, 0.86); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); color: #FFFFFF; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.48); white-space: nowrap; }',
            '.s14-ended-msg { font-size: 21px; font-weight: 700; }',
            '.s14-ended-actions { display: flex; align-items: center; gap: 10px; }',
            '.s14-dock-btn { min-height: 42px; padding: 7px 16px; font-size: var(--fs-label); border-radius: 999px; }',

            '.s14-error-panel { position: absolute; inset: 0; z-index: 26; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 18px; padding: 40px 56px; background: #070B14; color: #F3F5F8; }',
            '.s14-error-panel h3 { margin: 0; font-size: 32px; font-weight: 800; color: #FFFFFF; }',
            '.s14-error-panel p { margin: 0; max-width: 820px; font-size: 22px; color: rgba(243, 245, 248, 0.82); line-height: 1.5; }',
            '.s14-error-panel code { font-family: var(--font-mono); color: #FBBF24; }',
            '.s14-error-actions { display: flex; align-items: center; gap: 14px; margin-top: 6px; }',

            /* NON-CINEMA: External Dock placed cleanly BELOW .s14-video-frame (ZERO overlap) */
            '.slide[data-slide="14"]:not(.is-cinema) .s14-dock.cinema-dock { position: relative; left: auto; bottom: auto; transform: none; z-index: 5; width: 1216px; max-width: 100%; height: auto; flex: 0 0 auto; display: flex; flex-flow: column nowrap; align-items: stretch; gap: 10px; padding: 12px 16px; border-radius: 20px; border: 1px solid var(--glass-line); background: var(--glass-fill); color: var(--ink-primary); box-shadow: var(--specular), var(--shadow-card); opacity: 1; visibility: visible; pointer-events: auto; }',
            '.slide[data-slide="14"]:not(.is-cinema).is-cinema-idle, .slide[data-slide="14"]:not(.is-cinema).is-cinema-idle * { cursor: auto !important; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-cinema-only { display: none !important; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-dock-top { display: flex; align-items: center; gap: 12px; width: 100%; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-ctrl-btn { appearance: none; cursor: pointer; height: 42px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--c-border); background: var(--surface-elevated); color: var(--ink-primary); font-family: var(--font-sans); font-size: var(--fs-label); font-weight: 700; white-space: nowrap; transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-ctrl-btn:hover { border-color: var(--c-v2); background: var(--c-v2-soft); color: var(--c-v2); }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-ctrl-btn.is-active { background: var(--btn-cobalt-bg); border-color: var(--c-v2); color: var(--cobalt-ink); }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-progress-track { position: relative; flex: 1 1 auto; height: 10px; border-radius: 999px; background: var(--c-neutral-soft); cursor: pointer; overflow: hidden; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-progress-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; border-radius: 999px; background: var(--c-v2); pointer-events: none; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-tick { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--slide-bg); opacity: 0.9; pointer-events: none; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-time-text { font-size: var(--fs-label); font-weight: 700; color: var(--ink-secondary); white-space: nowrap; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-chapters.cinema-chapters-popover { position: static; right: auto; bottom: auto; width: 100%; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; animation: none; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-chap-btn { appearance: none; cursor: pointer; height: 40px; padding: 0 6px; border-radius: 999px; border: 1px solid var(--c-border); background: var(--surface-elevated); color: var(--ink-secondary); font-family: var(--font-sans); font-size: var(--fs-label); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: center; transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease; }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-chap-btn:hover { border-color: var(--c-v2); color: var(--ink-primary); }',
            '.slide[data-slide="14"]:not(.is-cinema) .s14-chap-btn.is-active { background: var(--btn-cobalt-bg); border-color: var(--c-v2); color: var(--cobalt-ink); }',

            /* CINEMA MODE: Ultra-slim <=54px single-row frosted pill + upward chapters popover + 1.5s auto-hide */
            '.slide[data-slide="14"].is-cinema .s14-dock.cinema-dock { width: min(1160px, 94%); height: 54px; padding: 6px 12px; }',
            '.slide[data-slide="14"].is-cinema .s14-dock-top { display: flex; align-items: center; gap: 10px; width: 100%; }',
            '.slide[data-slide="14"].is-cinema .s14-cinema-only { display: inline-flex; align-items: center; justify-content: center; }',
            '.slide[data-slide="14"].is-cinema .s14-ctrl-btn { appearance: none; cursor: pointer; height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.16); background: rgba(255, 255, 255, 0.10); color: #FFFFFF; font-family: var(--font-sans); font-size: var(--fs-label); font-weight: 700; white-space: nowrap; transition: background-color 0.16s ease, border-color 0.16s ease; }',
            '.slide[data-slide="14"].is-cinema .s14-ctrl-btn:hover { background: rgba(255, 255, 255, 0.22); border-color: rgba(255, 255, 255, 0.36); }',
            '.slide[data-slide="14"].is-cinema .s14-ctrl-btn.is-active { background: #2563EB; border-color: #60A5FA; color: #FFFFFF; }',
            '.slide[data-slide="14"].is-cinema .s14-progress-track { position: relative; flex: 1 1 auto; height: 8px; min-width: 140px; border-radius: 999px; background: rgba(255, 255, 255, 0.22); cursor: pointer; overflow: hidden; }',
            '.slide[data-slide="14"].is-cinema .s14-progress-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; border-radius: 999px; background: #60A5FA; pointer-events: none; }',
            '.slide[data-slide="14"].is-cinema .s14-tick { position: absolute; top: 0; bottom: 0; width: 2px; background: rgba(5, 7, 11, 0.72); pointer-events: none; }',
            '.slide[data-slide="14"].is-cinema .s14-time-text { font-size: var(--fs-label); font-weight: 700; color: rgba(255, 255, 255, 0.92); white-space: nowrap; }',
            '.slide[data-slide="14"].is-cinema .s14-chapters.cinema-chapters-popover { left: auto; right: -356px; bottom: 64px; width: 272px; }',
            '.slide[data-slide="14"].is-cinema .s14-chapters.cinema-chapters-popover .s14-chap-btn { appearance: none; cursor: pointer; width: 100%; background: rgba(255, 255, 255, 0.08); color: rgba(243, 245, 248, 0.92); font-family: var(--font-sans); font-size: var(--fs-label); font-weight: 700; white-space: nowrap; transition: background-color 0.16s ease, color 0.16s ease; }',
            '.slide[data-slide="14"].is-cinema .s14-chapters.cinema-chapters-popover .s14-chap-btn:hover { background: rgba(255, 255, 255, 0.18); color: #FFFFFF; }',
            '.slide[data-slide="14"].is-cinema .s14-chapters.cinema-chapters-popover .s14-chap-btn.is-active { background: #2563EB; color: #FFFFFF; }',
            '.slide[data-slide="14"].is-cinema:is(.is-cinema-idle, .is-cinema-dock-hidden) .s14-dock.cinema-dock { opacity: 0; transform: translateX(-50%) translateY(20px); pointer-events: none; visibility: hidden; }',

            /* --- Slide 15: Apple Finale Reveal + 3 Emerald Capsules --- */
            '.slide[data-slide="15"] .slide-body.s15-minimal-body { display: grid !important; grid-template-columns: 1.16fr 0.84fr; gap: 52px !important; align-items: center; padding: 18px 0 22px !important; }',
            '.s15-hero-col { display: flex; flex-direction: column; gap: 22px; min-width: 0; }',
            '.s15-hero-media { position: relative; width: 100%; border-radius: 26px; overflow: hidden; box-shadow: 0 24px 60px rgba(14, 17, 22, 0.14), 0 0 0 1px var(--glass-line); }',
            '.s15-hero-halo { position: absolute; inset: -12%; background: radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.24) 0%, rgba(5, 150, 105, 0.10) 48%, transparent 74%); pointer-events: none; z-index: 0; }',
            '.s15-hero-img { position: relative; z-index: 1; width: 100%; height: 420px; object-fit: cover; display: block; border-radius: 26px; filter: var(--hero-filter); }',
            '.s15-hero-pill { position: absolute; left: 20px; bottom: 18px; z-index: 2; padding: 6px 16px; border-radius: 999px; font-size: var(--fs-label); font-weight: 700; color: #FFFFFF; background: rgba(14, 18, 28, 0.72); border: 1px solid rgba(255, 255, 255, 0.24); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }',
            '.s15-hero-fallback { position: relative; z-index: 1; padding: 34px; border-radius: 26px; }',
            '.s15-dish-plate { display: flex; flex-direction: column; gap: 18px; }',
            '.s15-dish-tag { font-size: var(--fs-label); font-weight: 700; color: var(--c-v2); }',
            '.s15-dish-trio { display: flex; align-items: center; gap: 14px; flex-wrap: nowrap; }',
            '.s15-dish-chip { flex: 1 1 0; padding: 18px 16px; border-radius: 16px; background: var(--surface-elevated); border: 1px solid var(--c-border); display: flex; flex-direction: column; gap: 6px; }',
            '.s15-dish-chip strong { font-size: 26px; font-weight: 800; color: var(--ink-primary); }',
            '.s15-dish-chip span { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); }',
            '.s15-dish-plus { font-size: 28px; font-weight: 800; color: var(--c-neutral); }',
            '.s15-answer-block { display: flex; flex-direction: column; gap: 12px; }',
            '.s15-answer-title { margin: 0; font-size: 40px; font-weight: 800; line-height: 1.18; letter-spacing: -0.02em; }',
            '.s15-answer-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }',
            '.s15-vs-anchor { font-size: 21px; font-weight: 600; color: var(--ink-secondary); }',
            '.s15-closing-line { margin: 2px 0 0; font-size: 26px; font-weight: 700; line-height: 1.38; color: var(--ink-primary); }',

            '.s15-side-col { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; min-width: 0; }',
            '.s15-commitments { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }',
            '.s15-badge-card { display: grid; grid-template-columns: 44px 1fr; gap: 16px; align-items: center; padding: 20px 22px; border-left: 4px solid var(--c-ok); }',
            '.s15-check { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background: var(--c-ok-soft); color: var(--c-ok); font-size: 22px; font-weight: 800; flex-shrink: 0; }',
            '.s15-commit-title { display: block; font-size: 27px; font-weight: 800; line-height: 1.22; }',
            '.s15-commit-sub { display: block; margin-top: 5px; font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); line-height: 1.35; }',
            '.s15-actions-wrap { display: flex; flex-direction: column; gap: 14px; padding-top: 20px; border-top: 1px solid var(--glass-line); }',
            '.s15-actions-label { font-size: var(--fs-label); font-weight: 600; color: var(--ink-secondary); }',
            '.s15-actions { display: flex; flex-wrap: wrap; gap: 12px; }',
            '.s15-action-btn { min-height: 50px; padding: 10px 20px; font-size: var(--fs-label); border-radius: 999px; }'
        ].join('\n');

        var style = document.createElement('style');
        style.id = 's1115-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    function cloneJson(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatYuan(cents) {
        if (typeof cents !== 'number' || !isFinite(cents)) return '—';
        return '¥' + (cents / 100).toFixed(2);
    }

    function formatMmSs(sec) {
        var s = Math.max(0, Math.floor(Number(sec) || 0));
        var m = Math.floor(s / 60);
        var r = s % 60;
        return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }

    function callBurstRing(container, x, y, color) {
        var api = window.__DECK_API__;
        if (api && typeof api.burstRing === 'function' && container) {
            api.burstRing(container, x, y, color);
        }
    }

    function callFlashLift(el) {
        var api = window.__DECK_API__;
        if (api && typeof api.flashLift === 'function' && el) {
            api.flashLift(el);
        }
    }

    function callAnimateBars(rootEl, opts) {
        var api = window.__DECK_API__;
        if (api && typeof api.animateBars === 'function' && rootEl) {
            api.animateBars(rootEl, opts);
        }
    }

    async function invokeSingleWasm(version, fnName, req) {
        var api = window.__DECK_API__;
        if (api && typeof api.runWasmInWorker === 'function') {
            return api.runWasmInWorker(version, fnName, req);
        }
        if (window.DeckWasm && typeof window.DeckWasm.invoke === 'function') {
            var res = await window.DeckWasm.invoke(version, fnName, req);
            res.executionMode = res.executionMode || 'main-thread';
            return res;
        }
        return { ok: false, elapsedMs: 0, response: null, error: 'WASM 接口未就绪', executionMode: 'none' };
    }

    async function invokeDualWasm(fnName, req) {
        var api = window.__DECK_API__;
        if (api && typeof api.runDualWasmSequence === 'function') {
            return api.runDualWasmSequence(req, null, { fnName: fnName });
        }
        var r1 = await invokeSingleWasm('v1', fnName, cloneJson(req));
        var r2 = await invokeSingleWasm('v2', fnName, cloneJson(req));
        return {
            ok: Boolean(r1.ok && r2.ok),
            executionMode: (r1.executionMode === 'worker' && r2.executionMode === 'worker') ? 'worker' : 'main-thread',
            v1: r1,
            v2: r2
        };
    }

    /* =========================================================
       SLIDE 11: QUALITY CHECKUP + 3 APPLE BENTO WASM PROBES
       ========================================================= */
    function initSlide11() {
        var extra = window.__DECK_EXTRA__ || {};
        var quality = extra.quality || {};
        var data = window.__DECK_DATA__ || {};

        var strip = document.getElementById('s11QualityStrip');
        if (strip) {
            var cppEl = strip.querySelector('[data-q="cpp"]');
            var buildsEl = strip.querySelector('[data-q="builds"]');
            var tsEl = strip.querySelector('[data-q="ts"]');
            var mpEl = strip.querySelector('[data-q="mp"]');
            if (cppEl && quality.cppUnitTests) cppEl.textContent = quality.cppUnitTests.passed + '/' + quality.cppUnitTests.total;
            if (buildsEl) buildsEl.textContent = '0 warnings';
            if (tsEl && quality.typecheck) tsEl.textContent = quality.typecheck.errors + ' errors';
            if (mpEl && quality.miniprogramSuite) mpEl.textContent = quality.miniprogramSuite.passed + '/' + quality.miniprogramSuite.total;
        }

        var dp = data.metricsComparison && data.metricsComparison.defectProbes;
        var v1Cap = dp && dp.v1 && dp.v1.probe_layer1_cap_overshoot;
        var v2Cap = dp && dp.v2 && dp.v2.probe_layer1_cap_overshoot;
        var v1Hash = dp && dp.v1 && dp.v1.probe_tampered_catalog_hash;
        var v2Hash = dp && dp.v2 && dp.v2.probe_tampered_catalog_hash;
        var v1Half = dp && dp.v1 && dp.v1.probe_half_override_nutrition;
        var v2Half = dp && dp.v2 && dp.v2.probe_half_override_nutrition;

        var probeMeta = {
            probeCandidateCap: {
                title: '验证 01：候选上限截断（225 → 21）',
                frozenV1: v1Cap ? (v1Cap.maxObservedBeforeCap + ' 组（超出上限）') : '225 组（超出上限）',
                frozenV2: v2Cap ? (v2Cap.maxObservedBeforeCap + ' 组（触发停机）') : '21 组（触发停机）',
                desc: '将单餐候选上限定为 20 时，v1 未在递归和外层循环同步停机，会继续展开到 225 组；v2 观察到第 21 组即设置上限标记并停止，最终保留 20 组（maxMealCandidatesPerMeal）。'
            },
            probeTamperedHash: {
                title: '验证 02：菜单哈希校验（拦截篡改）',
                frozenV1: v1Hash ? (v1Hash.status + '（未拦截）') : 'OkPartial（未拦截）',
                frozenV2: v2Hash ? (v2Hash.errorCode + '（已拦截）') : 'INVALID_INPUT（已拦截）',
                desc: '修改输入中的菜单 SHA-256 指纹后送入内核：v1 未核对指纹，仍然返回推荐结果；v2 通过 VerifyCatalogHash 检测到不匹配，直接拒绝并返回 INVALID_INPUT（catalogHash）。'
            },
            probeHalfNutrition: {
                title: '验证 03：半份营养计算（100 → 200 kcal）',
                frozenV1: (v1Half && v1Half.returnedNutrition) ? (v1Half.returnedNutrition.energyKcal + ' kcal（重复折半）') : '100 kcal（重复折半）',
                frozenV2: (v2Half && v2Half.returnedNutrition) ? (v2Half.returnedNutrition.energyKcal + ' kcal（按覆写值）') : '200 kcal（按覆写值）',
                desc: '半份报价已显式覆写热量为 200 kcal：v1 仍对其再乘一次半份系数，算出 100 kcal；v2 在 OfferNutrition 中直接采用显式覆写值 200 kcal（nutritionOverride）。'
            }
        };

        var activeKey = 'probeCandidateCap';
        var liveCache = {};
        var logEntries = [];

        var modeBadge = document.getElementById('s11ModeBadge');
        var spotlightEl = document.getElementById('s11Spotlight');
        var spotTitle = document.getElementById('s11SpotTitle');
        var spotVerdict = document.getElementById('s11SpotVerdict');
        var spotV1Val = document.getElementById('s11SpotV1Val');
        var spotV1Meta = document.getElementById('s11SpotV1Meta');
        var spotV2Val = document.getElementById('s11SpotV2Val');
        var spotV2Meta = document.getElementById('s11SpotV2Meta');
        var spotDesc = document.getElementById('s11SpotDesc');
        var evidenceLogEl = document.getElementById('s11EvidenceLog');

        function renderSpotlight(key) {
            activeKey = key;
            var meta = probeMeta[key];
            if (!meta) return;

            document.querySelectorAll('[data-probe-btn]').forEach(function (btn) {
                var on = btn.getAttribute('data-probe-btn') === key;
                btn.classList.toggle('is-active', on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            });

            if (spotTitle) spotTitle.textContent = meta.title;
            if (spotDesc) spotDesc.textContent = meta.desc;

            var cached = liveCache[key];
            if (cached) {
                if (spotlightEl) {
                    spotlightEl.classList.toggle('is-pass', cached.passed);
                    spotlightEl.classList.toggle('is-fail', !cached.passed);
                }
                if (spotVerdict) {
                    spotVerdict.className = 'tag mono ' + (cached.passed ? 'tone-ok' : 'tone-cut');
                    spotVerdict.textContent = cached.passed
                        ? ('本机实测通过 · ' + (cached.mode === 'worker' ? 'Worker' : '主线程'))
                        : '本机实测异常';
                }
                if (spotV1Val) spotV1Val.textContent = cached.v1Text;
                if (spotV1Meta) spotV1Meta.textContent = '实测耗时 ' + cached.v1Ms.toFixed(2) + ' ms · v1 WASM';
                if (spotV2Val) spotV2Val.textContent = cached.v2Text;
                if (spotV2Meta) spotV2Meta.textContent = '实测耗时 ' + cached.v2Ms.toFixed(2) + ' ms · v2 WASM';
            } else {
                if (spotlightEl) {
                    spotlightEl.classList.remove('is-pass', 'is-fail');
                }
                if (spotVerdict) {
                    spotVerdict.className = 'tag mono tone-neutral';
                    spotVerdict.textContent = '冻结基线 · 点击上方卡片运行本地验证';
                }
                if (spotV1Val) spotV1Val.textContent = meta.frozenV1;
                if (spotV1Meta) spotV1Meta.textContent = '基线样本对照 · 尚未本机实测';
                if (spotV2Val) spotV2Val.textContent = meta.frozenV2;
                if (spotV2Meta) spotV2Meta.textContent = '基线样本对照 · 尚未本机实测';
            }
        }

        function updateEvidenceLog() {
            if (!evidenceLogEl || !logEntries.length) return;
            evidenceLogEl.innerHTML = logEntries.map(function (entry) {
                return '<div style="margin-bottom:6px">' + escapeHtml(entry) + '</div>';
            }).join('');
        }

        function maxCandidateCapObserved(invokeRes) {
            if (!invokeRes || !invokeRes.ok || !invokeRes.response) return null;
            var hits = invokeRes.response.result && invokeRes.response.result.search && invokeRes.response.result.search.capsHit;
            if (!Array.isArray(hits)) return null;
            var matched = hits.filter(function (h) {
                return h && h.limit === 'maxMealCandidatesPerMeal';
            });
            if (!matched.length) return null;
            var maxObs = matched.reduce(function (m, h) {
                return Math.max(m, Number(h.observed) || 0);
            }, 0);
            return { maxObs: maxObs, limitValue: Number(matched[0].limitValue) || 20 };
        }

        function extractProbeSummary(key, invokeRes) {
            if (!invokeRes || !invokeRes.ok || !invokeRes.response) {
                return { ok: false, value: null, text: (invokeRes && invokeRes.error) || 'WASM 调用失败' };
            }
            var resp = invokeRes.response;
            if (key === 'probeCandidateCap') {
                var cap = maxCandidateCapObserved(invokeRes);
                if (cap) {
                    return {
                        ok: true,
                        value: cap.maxObs,
                        text: cap.maxObs + ' 组（上限 ' + cap.limitValue + '）'
                    };
                }
                return { ok: true, value: null, text: 'status=' + (resp.result ? resp.result.status : 'unknown') };
            }
            if (key === 'probeTamperedHash') {
                if (resp.ok === false) {
                    var code = resp.error && resp.error.code ? resp.error.code : 'ERR';
                    return { ok: true, value: { ok: false, code: code }, text: code + '（已拦截）' };
                }
                return {
                    ok: true,
                    value: { ok: resp.ok === true, code: null },
                    text: (resp.result ? resp.result.status : 'Ok') + '（未拦截）'
                };
            }
            if (key === 'probeHalfNutrition') {
                var offers = resp.result && resp.result.offers;
                if (Array.isArray(offers) && offers[0] && offers[0].nutrition) {
                    var kcal = Number(offers[0].nutrition.energyKcal);
                    return { ok: true, value: kcal, text: kcal + ' kcal' };
                }
                return { ok: false, value: null, text: resp.error ? resp.error.message : '无返回营养字段' };
            }
            return { ok: true, value: null, text: '完成' };
        }

        function evaluateProbePair(key, s1, s2) {
            if (!s1.ok || !s2.ok) return false;
            if (key === 'probeCandidateCap') {
                return typeof s1.value === 'number' && typeof s2.value === 'number' && s1.value > 21 && s2.value === 21;
            }
            if (key === 'probeTamperedHash') {
                return Boolean(s1.value && s1.value.ok === true && s2.value && s2.value.ok === false && s2.value.code === 'INVALID_INPUT');
            }
            if (key === 'probeHalfNutrition') {
                return s1.value === 100 && s2.value === 200;
            }
            return false;
        }

        async function runSingleProbe(key) {
            var probes = data.sampleRequests && data.sampleRequests.defectProbes;
            var spec = probes && probes[key];
            var btn = document.querySelector('[data-probe-btn="' + key + '"]');
            var stateChip = document.querySelector('[data-probe-state="' + key + '"]');
            if (!spec) return;

            renderSpotlight(key);
            if (btn) {
                btn.disabled = true;
                btn.classList.add('is-scanning');
            }
            if (stateChip) {
                stateChip.className = 's11-trig-state mono is-busy';
                stateChip.textContent = '运行中…';
            }

            try {
                var dual = await invokeDualWasm(spec.api, cloneJson(spec.request));
                var resV1 = dual.v1;
                var resV2 = dual.v2;
                var s1 = extractProbeSummary(key, resV1);
                var s2 = extractProbeSummary(key, resV2);
                var passed = evaluateProbePair(key, s1, s2) === true;

                liveCache[key] = {
                    passed: passed,
                    mode: dual.executionMode || 'main-thread',
                    v1Text: s1.text,
                    v2Text: s2.text,
                    v1Ms: Number(resV1 && resV1.elapsedMs) || 0,
                    v2Ms: Number(resV2 && resV2.elapsedMs) || 0
                };

                if (btn) {
                    btn.classList.remove('is-scanning');
                    btn.classList.toggle('is-pass', passed);
                    if (passed) {
                        var cx = Math.round(btn.offsetWidth * 0.82) || 260;
                        var cy = 28;
                        callBurstRing(btn, cx, cy, 'var(--c-ok)');
                        callFlashLift(btn);
                    }
                }
                if (stateChip) {
                    stateChip.className = 's11-trig-state mono ' + (passed ? 'is-pass' : 'is-fail');
                    stateChip.textContent = passed ? '✓ 验证通过' : '✕ 实测异常';
                }
                if (modeBadge) {
                    modeBadge.className = passed ? 'badge-live s11-mode-badge' : 'badge-frozen s11-mode-badge s11-badge-fail';
                    modeBadge.textContent = passed ? '本机实测 · 通过' : '本机实测 · 异常';
                }

                var ts = new Date().toLocaleTimeString();
                logEntries.unshift(
                    '[' + ts + '] ' + key + ' (' + spec.api + ', ' + liveCache[key].mode + ') => ' +
                    'v1=' + s1.text + ' (' + liveCache[key].v1Ms.toFixed(2) + 'ms) | ' +
                    'v2=' + s2.text + ' (' + liveCache[key].v2Ms.toFixed(2) + 'ms) => ' +
                    (passed ? 'PASS' : 'FAIL')
                );
                updateEvidenceLog();
                renderSpotlight(key);
                if (passed && spotlightEl) callFlashLift(spotlightEl);
            } catch (err) {
                if (btn) btn.classList.remove('is-scanning');
                if (stateChip) {
                    stateChip.className = 's11-trig-state mono is-fail';
                    stateChip.textContent = '✕ 调用异常';
                }
                if (spotVerdict) {
                    spotVerdict.className = 'tag mono tone-cut';
                    spotVerdict.textContent = '异常：' + ((err && err.message) || String(err));
                }
            } finally {
                if (btn) {
                    btn.classList.remove('is-scanning');
                    btn.disabled = false;
                    btn.blur();
                }
            }
        }

        document.querySelectorAll('[data-probe-btn]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.blur();
                runSingleProbe(btn.getAttribute('data-probe-btn'));
            });
        });

        var runAllBtn = document.getElementById('s11RunAllProbes');
        if (runAllBtn) {
            runAllBtn.addEventListener('click', async function () {
                runAllBtn.blur();
                runAllBtn.disabled = true;
                runAllBtn.textContent = '正在运行全部验证…';
                try {
                    await runSingleProbe('probeCandidateCap');
                    await runSingleProbe('probeTamperedHash');
                    await runSingleProbe('probeHalfNutrition');
                } finally {
                    runAllBtn.disabled = false;
                    runAllBtn.textContent = '运行全部验证';
                }
            });
        }

        renderSpotlight(activeKey);
    }

    /* =========================================================
       SLIDE 12: MINIPROGRAM 3-TAB DUAL-PHONE STAGE
       (Smooth scale-fade swap + flashLift; immediate btn.blur())
       ========================================================= */
    function initSlide12() {
        var assets = window.__DECK_ASSETS__ || {};
        var quality = (window.__DECK_EXTRA__ && window.__DECK_EXTRA__.quality) || {};

        var suiteEl = document.querySelector('[data-s12-q="suite"]');
        var pagesEl = document.querySelector('[data-s12-q="pages"]');
        var tsEl = document.querySelector('[data-s12-q="ts"]');
        if (suiteEl && quality.miniprogramSuite) suiteEl.textContent = quality.miniprogramSuite.passed + '/' + quality.miniprogramSuite.total;
        if (pagesEl && quality.checkPages) pagesEl.textContent = quality.checkPages.passed + '/' + quality.checkPages.total;
        if (tsEl && quality.typecheck) tsEl.textContent = quality.typecheck.errors + ' errors';

        var activeTab = 'home';
        var v2LocalTheme = 'light';

        var leftVerEl = document.getElementById('s12LeftVersion');
        var leftThemeEl = document.getElementById('s12LeftTheme');
        var leftImgEl = document.getElementById('s12LeftImg');
        var leftCapEl = document.getElementById('s12LeftCap');
        var leftFrameEl = document.getElementById('s12LeftFrame');

        var rightVerEl = document.getElementById('s12RightVersion');
        var rightThemeEl = document.getElementById('s12RightTheme');
        var rightImgEl = document.getElementById('s12RightImg');
        var rightCapEl = document.getElementById('s12RightCap');
        var rightFrameEl = document.getElementById('s12RightFrame');

        var localThemeBar = document.getElementById('s12LocalThemeBar');
        var budgetNote = document.getElementById('s12BudgetNote');

        function triggerPhoneSwap(frameEl) {
            if (!frameEl) return;
            frameEl.classList.remove('is-swapping');
            void frameEl.offsetWidth;
            frameEl.classList.add('is-swapping');
            callFlashLift(frameEl);
            setTimeout(function () {
                frameEl.classList.remove('is-swapping');
            }, 320);
        }

        function renderPhones(animateMode) {
            var isBudget = activeTab === 'budget';
            if (localThemeBar) localThemeBar.hidden = isBudget;
            if (budgetNote) budgetNote.hidden = !isBudget;

            if (activeTab === 'home') {
                leftVerEl.textContent = 'v1.0 旧版';
                leftThemeEl.textContent = '浅色基线';
                if (assets.v1Home) leftImgEl.src = assets.v1Home;
                leftCapEl.textContent = '信息排布较紧凑，缺少售罄与跨日状态提示';

                rightVerEl.textContent = 'v2.0 新版';
                rightThemeEl.textContent = v2LocalTheme === 'dark' ? '深色模式' : '浅色模式';
                var hSrc = v2LocalTheme === 'dark' ? assets.v2HomeDark : assets.v2HomeLight;
                if (hSrc) rightImgEl.src = hSrc;
                rightCapEl.textContent = '层级更清晰，支持 119 KB 核心离线推荐与浅深主题';
            } else if (activeTab === 'menu') {
                leftVerEl.textContent = 'v1.0 旧版';
                leftThemeEl.textContent = '浅色基线';
                if (assets.v1Menu) leftImgEl.src = assets.v1Menu;
                leftCapEl.textContent = '窗口与菜品混排，热量与营养信息不够直观';

                rightVerEl.textContent = 'v2.0 新版';
                rightThemeEl.textContent = v2LocalTheme === 'dark' ? '深色模式' : '浅色模式';
                var mSrc = v2LocalTheme === 'dark' ? assets.v2MenuDark : assets.v2MenuLight;
                if (mSrc) rightImgEl.src = mSrc;
                rightCapEl.textContent = '6 窗口 91 道菜按窗口分组，支持自选与锁窗';
            } else {
                leftVerEl.textContent = 'v2.0 浅色';
                leftThemeEl.textContent = '浅色模式';
                if (assets.v2BudgetLight) leftImgEl.src = assets.v2BudgetLight;
                leftCapEl.textContent = '浅色模式：展示当日预算进度与超支提醒';

                rightVerEl.textContent = 'v2.0 深色';
                rightThemeEl.textContent = '深色模式';
                if (assets.v2BudgetDark) rightImgEl.src = assets.v2BudgetDark;
                rightCapEl.textContent = '深色模式：夜间低眩光显示，文字与卡片对比清晰';
            }

            if (animateMode === 'both') {
                triggerPhoneSwap(leftFrameEl);
                triggerPhoneSwap(rightFrameEl);
            } else if (animateMode === 'right') {
                triggerPhoneSwap(rightFrameEl);
            }
        }

        var tabButtons = Array.prototype.slice.call(document.querySelectorAll('[data-s12-tab]'));
        tabButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                activeTab = btn.getAttribute('data-s12-tab') || 'home';
                tabButtons.forEach(function (b) {
                    var on = b === btn;
                    b.classList.toggle('is-active', on);
                    b.setAttribute('aria-selected', on ? 'true' : 'false');
                });
                renderPhones('both');
                btn.blur();
            });
        });

        var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-s12-v2-theme]'));
        themeButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                v2LocalTheme = btn.getAttribute('data-s12-v2-theme') || 'light';
                themeButtons.forEach(function (b) {
                    var on = b === btn;
                    b.classList.toggle('is-active', on);
                    b.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
                renderPhones('right');
                btn.blur();
            });
        });

        renderPhones(null);
    }

    /* =========================================================
       SLIDE 13: LIVE THREE-MEAL SANDBOX (v2.0 WASM)
       Default: budget ¥45 (4500), algorithm 'dp', maxDpStates 256
       ========================================================= */
    function initSlide13() {
        var data = window.__DECK_DATA__ || {};
        var catalog = data.west1Catalog || {};
        var baseSampleReq = data.sampleRequests && data.sampleRequests.standardThreeMeals;

        var dishMap = {};
        (catalog.dishes || []).forEach(function (d) {
            dishMap[d.dishId] = d.name;
        });
        var offerMap = {};
        (catalog.offers || []).forEach(function (o) {
            offerMap[o.offerId] = o;
        });
        var windowMap = {};
        (catalog.windows || []).forEach(function (w) {
            windowMap[w.windowId] = w;
        });

        var mealCnMap = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' };

        var lockSelect = document.getElementById('s13WindowLock');
        if (lockSelect && Array.isArray(catalog.windows)) {
            catalog.windows.forEach(function (w) {
                var opt = document.createElement('option');
                opt.value = w.windowId;
                var mealTags = (w.mealWindows || []).map(function (m) {
                    return mealCnMap[m] || m;
                }).join('/');
                opt.textContent = w.name + '（' + mealTags + '）';
                lockSelect.appendChild(opt);
            });
        }

        var stateBadgeEl = document.getElementById('s13StateBadge');
        var budgetRange = document.getElementById('s13BudgetRange');
        var budgetReadout = document.getElementById('s13BudgetReadout');
        var lockMealEl = document.getElementById('s13LockMeal');
        var soldOutGrid = document.getElementById('s13SoldOutGrid');
        var soldOutCountEl = document.getElementById('s13SoldOutCount');
        var autoRecalcEl = document.getElementById('s13AutoRecalc');
        var runBtn = document.getElementById('s13RunBtn');
        var resetBtn = document.getElementById('s13ResetBaseline');
        var drillSoldOutBtn = document.getElementById('s13DrillSoldOut');
        var drillLockWuhanBtn = document.getElementById('s13DrillLockWuhan');
        var witnessBanner = document.getElementById('s13WitnessBanner');
        var switchGreedyBtn = document.getElementById('s13SwitchGreedyBtn');
        var clearConflictBtn = document.getElementById('s13ClearConflict');
        var rawEvidenceEl = document.getElementById('s13RawEvidence');

        var state = {
            budgetCents: 4500,
            algorithm: 'dp',
            maxDpStates: 256,
            soldOutIds: [],
            lockMeal: 'lunch',
            lockWindowId: '',
            autoRecalc: true,
            baseline: null,
            autoStarted: false,
            runSeq: 0,
            debounceTimer: null
        };

        function syncControlViews() {
            if (budgetRange) budgetRange.value = String(state.budgetCents);
            if (budgetReadout) budgetReadout.textContent = formatYuan(state.budgetCents);

            document.querySelectorAll('.s13-budget-chip').forEach(function (btn) {
                btn.classList.toggle('is-active', Number(btn.getAttribute('data-budget')) === state.budgetCents);
            });
            document.querySelectorAll('.s13-algo-btn').forEach(function (btn) {
                var on = btn.getAttribute('data-algo') === state.algorithm;
                btn.classList.toggle('is-active', on);
                btn.setAttribute('aria-checked', on ? 'true' : 'false');
            });
            document.querySelectorAll('[data-s13-states]').forEach(function (btn) {
                var on = Number(btn.getAttribute('data-s13-states')) === state.maxDpStates;
                btn.classList.toggle('is-active', on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            if (stateBadgeEl) {
                if (state.maxDpStates === 256 && state.budgetCents === 4500 && state.algorithm === 'dp') {
                    stateBadgeEl.className = 'tag tone-v2';
                    stateBadgeEl.textContent = '45 元全天默认档（与小程序同配置）';
                } else if (state.maxDpStates === 256) {
                    stateBadgeEl.className = 'tag tone-v2';
                    stateBadgeEl.textContent = '与小程序同配置 · s256';
                } else {
                    stateBadgeEl.className = 'tag tone-warn mono';
                    stateBadgeEl.textContent = '调试档 s' + state.maxDpStates + ' · 小程序默认档为 s256';
                }
            }
            if (soldOutGrid) {
                soldOutGrid.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
                    cb.checked = state.soldOutIds.indexOf(cb.value) !== -1;
                });
            }
            if (soldOutCountEl) soldOutCountEl.textContent = '已标 ' + state.soldOutIds.length + ' 项';
            if (lockMealEl) lockMealEl.value = state.lockMeal;
            if (lockSelect) lockSelect.value = state.lockWindowId;
            if (autoRecalcEl) autoRecalcEl.checked = state.autoRecalc;
        }

        function buildRequest() {
            var req = cloneJson(baseSampleReq);
            req.requestId = 'deck-s13-live-' + Date.now();
            req.plannerConfig = req.plannerConfig || {};
            req.plannerConfig.algorithm = state.algorithm;
            req.plannerConfig.budgetCents = state.budgetCents;
            req.plannerConfig.limits = req.plannerConfig.limits || {};
            req.plannerConfig.limits.maxDpStates = state.maxDpStates;
            req.state = req.state || { soldOut: [], windowLocks: [], itemLocks: [], endedMeals: [], activeLogs: [] };
            req.state.soldOut = state.soldOutIds.map(function (dishId) {
                return { dishId: dishId };
            });
            req.state.windowLocks = state.lockWindowId
                ? [{ meal: state.lockMeal, windowId: state.lockWindowId }]
                : [];
            return req;
        }

        function resolveDishId(item) {
            if (item && item.dishId) return item.dishId;
            var off = item && item.offerId && offerMap[item.offerId];
            return (off && off.dishId) || '';
        }

        function resolveItemName(item) {
            var did = resolveDishId(item);
            if (did && dishMap[did]) return dishMap[did];
            return (item && (item.dishId || item.offerId)) || '未知菜品';
        }

        function mealSignature(m) {
            var itemsSig = (m.items || []).map(function (it) {
                return String(it.offerId || it.dishId || '') + '×' + (Number(it.quantity) || 1);
            }).sort().join('|');
            return String(m.windowId || '') + '::' + itemsSig;
        }

        function updateInPlateBadges(topPlan) {
            var inPlate = {};
            if (topPlan && Array.isArray(topPlan.meals)) {
                topPlan.meals.forEach(function (m) {
                    (m.items || []).forEach(function (it) {
                        var did = resolveDishId(it);
                        if (did) inPlate[did] = true;
                    });
                });
            }
            if (!soldOutGrid) return;
            soldOutGrid.querySelectorAll('.s13-check-item').forEach(function (labelEl) {
                var did = labelEl.getAttribute('data-dish-id');
                var hit = Boolean(did && inPlate[did]);
                labelEl.classList.toggle('is-in-plate', hit);
                var badge = labelEl.querySelector('[data-inplate]');
                if (badge) badge.hidden = !hit;
            });
        }

        function sumPlanNutrition(res, topPlan) {
            var sums = { energyKcal: 0, proteinDg: 0, fatDg: 0, carbDg: 0 };
            var intake = res && res.intakeSummary && res.intakeSummary.knownSums;
            if (intake) {
                sums.energyKcal += Number(intake.energyKcal) || 0;
                sums.proteinDg += Number(intake.proteinDg) || 0;
                sums.fatDg += Number(intake.fatDg) || 0;
                sums.carbDg += Number(intake.carbDg) || 0;
            }
            if (topPlan && Array.isArray(topPlan.meals)) {
                topPlan.meals.forEach(function (m) {
                    var ks = m.nutrition && m.nutrition.knownSums;
                    if (!ks) return;
                    sums.energyKcal += Number(ks.energyKcal) || 0;
                    sums.proteinDg += Number(ks.proteinDg) || 0;
                    sums.fatDg += Number(ks.fatDg) || 0;
                    sums.carbDg += Number(ks.carbDg) || 0;
                });
            }
            return sums;
        }

        function renderNutritionStrip(res, topPlan, shouldAnimate) {
            var box = document.getElementById('s13CurrNutri');
            if (!box) return;
            var grid = box.querySelector('.s13-nutri-grid');
            if (!grid) return;
            var daily = res && res.targets && res.targets.daily;
            if (!topPlan || !daily) {
                grid.innerHTML = '<div class="s13-hint">暂无可行方案，营养进度将在重算后更新</div>';
                return;
            }
            var sums = sumPlanNutrition(res, topPlan);
            var dims = [
                { key: 'energyKcal', label: '热量', unit: 'kcal', scale: 1 },
                { key: 'proteinDg', label: '蛋白', unit: 'g', scale: 0.1 },
                { key: 'fatDg', label: '脂肪', unit: 'g', scale: 0.1 },
                { key: 'carbDg', label: '碳水', unit: 'g', scale: 0.1 }
            ];
            grid.innerHTML = dims.map(function (d) {
                var rawAct = sums[d.key] || 0;
                var rawTgt = Number(daily[d.key]) || 0;
                var pct = rawTgt > 0 ? Math.round((rawAct / rawTgt) * 100) : 0;
                var barW = Math.max(4, Math.min(100, pct));
                var cls = (pct >= 85 && pct <= 115) ? ' is-ok' : (pct < 50 ? ' is-low' : (pct < 75 || pct > 125 ? ' is-warn' : ''));
                var actStr = d.scale === 1 ? Math.round(rawAct) : (rawAct * d.scale).toFixed(0);
                var tgtStr = d.scale === 1 ? Math.round(rawTgt) : (rawTgt * d.scale).toFixed(0);
                return '<div class="s13-nutri-item">' +
                    '<div class="s13-nutri-label">' +
                    '<span>' + d.label + '</span>' +
                    '<strong class="mono">' + pct + '%</strong>' +
                    '</div>' +
                    '<div class="s13-nutri-track"><span class="s13-nutri-fill' + cls + '" data-bar-w="' + barW + '" style="width:' + barW + '%"></span></div>' +
                    '<span class="s13-hint mono">' + actStr + '/' + tgtStr + ' ' + d.unit + '</span>' +
                    '</div>';
            }).join('');
            if (shouldAnimate) {
                callAnimateBars(box, { duration: 480, stagger: 55 });
            }
        }

        function isC18Lunch(m) {
            if (!m || m.windowId !== 'w-wuhan-hotdry-noodles') return false;
            var names = (m.items || []).map(resolveItemName).sort().join('|');
            return names.indexOf('热干面') !== -1 && names.indexOf('烧麦') !== -1 && names.indexOf('鸡蛋汤') !== -1;
        }

        function renderStage(invokeRes, interactivePulse) {
            var timeEl = document.getElementById('s13CurrTime');
            var priceEl = document.getElementById('s13CurrPrice');
            var priceDeltaEl = document.getElementById('s13PriceDelta');
            var kcalPctEl = document.getElementById('s13CurrKcalPct');
            var kcalRatioEl = document.getElementById('s13CurrKcalRatio');
            var devEl = document.getElementById('s13CurrDev');
            var devDeltaEl = document.getElementById('s13DevDelta');
            var baseSummaryEl = document.getElementById('s13BaseSummary');
            var mealsEl = document.getElementById('s13CurrMeals');
            var diagBar = document.getElementById('s13DiagBar');
            var diagTag = document.getElementById('s13DiagTag');
            var diagText = document.getElementById('s13DiagText');

            if (!invokeRes || !invokeRes.ok || !invokeRes.response) {
                if (timeEl) timeEl.textContent = '调用失败';
                if (witnessBanner) witnessBanner.hidden = true;
                if (mealsEl) mealsEl.innerHTML = '<p class="s13-placeholder-msg">' + escapeHtml((invokeRes && invokeRes.error) || 'WASM 调用失败') + '</p>';
                updateInPlateBadges(null);
                renderNutritionStrip(null, null, false);
                return;
            }

            var resp = invokeRes.response;
            var res = resp.result;
            var msNum = Number(invokeRes.elapsedMs) || 0;
            var modeTag = invokeRes.executionMode === 'worker' ? 'Worker' : '主线程';
            if (timeEl) {
                timeEl.textContent = '实测 ' + msNum.toFixed(1) + ' ms · ' + (state.algorithm === 'dp' ? ('s' + state.maxDpStates) : state.algorithm);
            }

            if (!resp.ok || !res) {
                if (witnessBanner) witnessBanner.hidden = true;
                if (priceEl) priceEl.textContent = '—';
                if (kcalPctEl) kcalPctEl.textContent = '—';
                if (devEl) devEl.textContent = '—';
                if (mealsEl) mealsEl.innerHTML = '<p class="s13-placeholder-msg">' + escapeHtml((resp.error && resp.error.message) || '内核返回错误') + '</p>';
                updateInPlateBadges(null);
                renderNutritionStrip(null, null, false);
                return;
            }

            var topPlan = Array.isArray(res.plans) && res.plans[0];
            var baseResult = state.baseline && state.baseline.response && state.baseline.response.result;
            var basePlan = baseResult && Array.isArray(baseResult.plans) && baseResult.plans[0];

            if (baseSummaryEl && basePlan && baseResult) {
                var baseSums = sumPlanNutrition(baseResult, basePlan);
                var baseTgt = Number(baseResult.targets && baseResult.targets.daily && baseResult.targets.daily.energyKcal) || 2633;
                var basePct = ((baseSums.energyKcal / baseTgt) * 100).toFixed(1);
                baseSummaryEl.textContent = formatYuan(basePlan.score && basePlan.score.priceCents) + ' · ' + basePct + '% · 偏差 ' + (basePlan.score ? basePlan.score.nutritionDeviationBp : '—');
            }

            updateInPlateBadges(topPlan);
            renderNutritionStrip(res, topPlan, Boolean(interactivePulse));

            if (!topPlan) {
                if (witnessBanner) witnessBanner.hidden = true;
                if (priceEl) priceEl.textContent = '无可行解';
                if (priceDeltaEl) priceDeltaEl.hidden = true;
                if (kcalPctEl) kcalPctEl.textContent = '—';
                if (kcalRatioEl) kcalRatioEl.textContent = '';
                if (devEl) devEl.textContent = '—';
                if (devDeltaEl) devDeltaEl.hidden = true;
                if (mealsEl) {
                    mealsEl.innerHTML = '<p class="s13-placeholder-msg">当前售罄或锁窗条件无可行三餐方案（' + escapeHtml(res.status) + '），可点击下方按钮清除冲突条件。</p>';
                }
            } else {
                var sums = sumPlanNutrition(res, topPlan);
                var dailyKcal = Number(res.targets && res.targets.daily && res.targets.daily.energyKcal) || 2633;
                var kcalPctNum = dailyKcal > 0 ? (sums.energyKcal / dailyKcal) * 100 : 0;
                var priceCents = Number(topPlan.score && topPlan.score.priceCents);
                var devBp = Number(topPlan.score && topPlan.score.nutritionDeviationBp);

                if (priceEl) priceEl.textContent = formatYuan(priceCents);
                if (kcalPctEl) kcalPctEl.textContent = kcalPctNum.toFixed(1) + '%';
                if (kcalRatioEl) kcalRatioEl.textContent = Math.round(sums.energyKcal) + '/' + Math.round(dailyKcal) + ' kcal';
                if (devEl) devEl.textContent = isFinite(devBp) ? String(devBp) : '—';

                if (basePlan && basePlan.score && priceDeltaEl && devDeltaEl) {
                    var dPrice = priceCents - Number(basePlan.score.priceCents);
                    var dDev = devBp - Number(basePlan.score.nutritionDeviationBp);
                    if (isFinite(dPrice) && dPrice !== 0) {
                        priceDeltaEl.hidden = false;
                        priceDeltaEl.className = 's13-delta mono ' + (dPrice < 0 ? 'is-better' : 'is-neutral');
                        priceDeltaEl.textContent = (dPrice > 0 ? '+' : '−') + formatYuan(Math.abs(dPrice));
                    } else {
                        priceDeltaEl.hidden = true;
                    }
                    if (isFinite(dDev) && dDev !== 0) {
                        devDeltaEl.hidden = false;
                        devDeltaEl.className = 's13-delta mono ' + (dDev < 0 ? 'is-better' : 'is-worse');
                        devDeltaEl.textContent = (dDev > 0 ? '+' : '−') + Math.abs(dDev);
                    } else {
                        devDeltaEl.hidden = true;
                    }
                }

                // Honest Witness-Fallback Banner (e.g. <= ¥31 under DP)
                var isWitnessFallback = state.algorithm === 'dp' &&
                    res.status === 'OkPartial' &&
                    ((isFinite(devBp) && devBp >= 7000) || (kcalPctNum <= 25 && priceCents <= 800));
                if (witnessBanner) witnessBanner.hidden = !isWitnessFallback;

                // Per-meal & per-dish diff against ¥45 standard baseline
                var baseMealMap = {};
                if (basePlan && Array.isArray(basePlan.meals)) {
                    basePlan.meals.forEach(function (bm) {
                        var bmDishSet = {};
                        (bm.items || []).forEach(function (it) {
                            bmDishSet[resolveItemName(it)] = true;
                        });
                        var bmCents = (bm.items || []).reduce(function (a, it) {
                            return a + (Number(it.priceCents) || 0) * (Number(it.quantity) || 1);
                        }, 0);
                        baseMealMap[bm.meal] = {
                            sig: mealSignature(bm),
                            winName: (windowMap[bm.windowId] && windowMap[bm.windowId].name) || bm.windowId,
                            cents: bmCents,
                            dishSet: bmDishSet
                        };
                    });
                }

                if (mealsEl) {
                    mealsEl.innerHTML = (topPlan.meals || []).map(function (m) {
                        var winName = (windowMap[m.windowId] && windowMap[m.windowId].name) || m.windowId;
                        var baseInfo = baseMealMap[m.meal];
                        var changed = Boolean(baseInfo && baseInfo.sig !== mealSignature(m));
                        var hitC18 = isC18Lunch(m);

                        var dishHtml = (m.items || []).map(function (it) {
                            var nm = resolveItemName(it);
                            var qty = it.quantity && it.quantity > 1 ? '×' + it.quantity : '';
                            var text = escapeHtml(nm + qty);
                            if (changed && baseInfo && !baseInfo.dishSet[nm]) {
                                return '<mark class="s13-dish-new">' + text + '</mark>';
                            }
                            return text;
                        }).join(' + ') || '未安排';

                        var kcal = m.nutrition && m.nutrition.knownSums ? Math.round(Number(m.nutrition.knownSums.energyKcal)) : '—';
                        var cents = (m.items || []).reduce(function (acc, it) {
                            return acc + (Number(it.priceCents) || 0) * (Number(it.quantity) || 1);
                        }, 0);

                        var footHtml = '';
                        if (changed || hitC18) {
                            footHtml = '<div class="s13-meal-foot">' +
                                (changed && baseInfo ? ('<span class="s13-meal-prev">原：' + escapeHtml(baseInfo.winName) + ' ' + formatYuan(baseInfo.cents) + '</span>') : '<span></span>') +
                                '<div style="display:flex;gap:8px;align-items:center">' +
                                (hitC18 ? '<span class="s13-c18-pill">命中开场问题最优解 c18</span>' : '') +
                                (changed ? '<span class="s13-diff-pill">已重排</span>' : '') +
                                '</div>' +
                                '</div>';
                        }

                        return '<div class="s13-meal-row apple-bento' + (changed ? ' is-changed' : '') + (hitC18 ? ' is-c18-hit' : '') + '" data-meal="' + escapeHtml(m.meal) + '" data-hit-c18="' + (hitC18 ? '1' : '0') + '">' +
                            '<div class="s13-meal-top">' +
                            '<div class="s13-meal-left">' +
                            '<span class="s13-meal-name">' + (mealCnMap[m.meal] || m.meal) + '</span>' +
                            '<span class="s13-meal-win">' + escapeHtml(winName) + (m.windowLocked ? ' · 已锁窗' : '') + '</span>' +
                            '</div>' +
                            '<span class="s13-meal-meta mono">' + formatYuan(cents) + ' · ' + kcal + ' kcal</span>' +
                            '</div>' +
                            '<div class="s13-meal-dishes">' + dishHtml + '</div>' +
                            footHtml +
                            '</div>';
                    }).join('');

                    if (interactivePulse) {
                        var rows = Array.prototype.slice.call(mealsEl.querySelectorAll('.s13-meal-row'));
                        rows.forEach(function (row, idx) {
                            setTimeout(function () {
                                callFlashLift(row);
                                if (row.getAttribute('data-hit-c18') === '1') {
                                    var rx = Math.round(row.offsetWidth * 0.78) || 520;
                                    var ry = Math.round(row.offsetHeight * 0.5) || 54;
                                    callBurstRing(row, rx, ry, 'var(--c-ok)');
                                    setTimeout(function () {
                                        callBurstRing(row, rx - 36, ry, 'var(--c-warn)');
                                    }, 110);
                                }
                            }, idx * 75);
                        });
                    }
                }
            }

            // Diagnostics bar
            if (diagBar && diagTag && diagText) {
                var algoNameMap = { dp: 'DP 规划 (s' + state.maxDpStates + ')', greedy: '贪心算法', branchAndBound: '分支定界' };
                var planBudget = (topPlan && topPlan.budget) || res.budgetSummary || {};
                var isNoPlan = res.status === 'NoFeasible' || !topPlan;
                var isOverBudget = res.status === 'NoFeasibleWithinBudget' || Boolean(topPlan && topPlan.budget && topPlan.budget.overBudget);
                var hasConflict = isNoPlan || isOverBudget;
                var search = res.search || {};
                var statLabel = search.statesEvaluated != null
                    ? ('评估 ' + Number(search.statesEvaluated).toLocaleString('en-US') + ' 状态')
                    : (search.nodesEvaluated != null ? ('搜索 ' + Number(search.nodesEvaluated).toLocaleString('en-US') + ' 节点') : '贪心输出');

                diagBar.classList.toggle('is-conflict', hasConflict);
                if (isNoPlan) {
                    diagTag.className = 'tag tone-cut mono';
                    diagTag.textContent = '方案冲突';
                    diagText.textContent = '当前锁窗或售罄条件无可行三餐方案（' + res.status + '），可点击右侧按钮恢复默认条件。';
                    if (clearConflictBtn) clearConflictBtn.hidden = false;
                } else if (isOverBudget) {
                    diagTag.className = 'tag tone-cut mono';
                    diagTag.textContent = '预算超支';
                    diagText.textContent = '方案总价 ' + formatYuan(planBudget.plannedTotalKnownCents) + ' 超出预算上限 ' + formatYuan(planBudget.budgetCents) + '（' + res.status + '）。';
                    if (clearConflictBtn) clearConflictBtn.hidden = false;
                } else {
                    diagTag.className = 'tag tone-ok mono';
                    diagTag.textContent = res.status;
                    diagText.textContent = (algoNameMap[state.algorithm] || state.algorithm) + ' · ' + statLabel + ' · ' + modeTag + ' 实测 ' + msNum.toFixed(1) + ' ms';
                    if (clearConflictBtn) clearConflictBtn.hidden = true;
                }
            }

            if (rawEvidenceEl) {
                var evObj = {
                    executionMode: invokeRes.executionMode || 'main-thread',
                    elapsedMs: Number(msNum.toFixed(3)),
                    request: {
                        algorithm: state.algorithm,
                        budgetCents: state.budgetCents,
                        maxDpStates: state.maxDpStates,
                        soldOut: state.soldOutIds,
                        windowLock: state.lockWindowId ? (state.lockMeal + ':' + state.lockWindowId) : null
                    },
                    response: {
                        status: res.status,
                        flags: res.flags || [],
                        search: res.search || {},
                        topPlanScore: topPlan ? topPlan.score : null
                    }
                };
                rawEvidenceEl.textContent = JSON.stringify(evObj, null, 2);
            }
        }

        async function runPlan(asBaseline, interactivePulse) {
            if (!baseSampleReq) return;
            var mySeq = ++state.runSeq;
            if (runBtn) {
                runBtn.disabled = true;
                runBtn.textContent = '正在调用 v2.0 内核计算…';
            }
            try {
                var req = buildRequest();
                var res = await invokeSingleWasm('v2', 'mp_plan', req);
                if (mySeq !== state.runSeq) return;
                if (asBaseline || !state.baseline) {
                    state.baseline = res;
                }
                renderStage(res, interactivePulse !== false);
            } finally {
                if (mySeq === state.runSeq && runBtn) {
                    runBtn.disabled = false;
                    runBtn.textContent = '重新计算三餐方案';
                }
            }
        }

        function scheduleAutoRecalc(delayMs) {
            if (!state.autoRecalc) return;
            clearTimeout(state.debounceTimer);
            if (!delayMs) {
                runPlan(false, true);
                return;
            }
            state.debounceTimer = setTimeout(function () {
                runPlan(false, true);
            }, delayMs);
        }

        // One-Click Drills
        if (drillSoldOutBtn) {
            drillSoldOutBtn.addEventListener('click', function () {
                drillSoldOutBtn.blur();
                state.budgetCents = 4500;
                state.algorithm = 'dp';
                state.maxDpStates = 256;
                state.soldOutIds = ['dish-grilled-cold-noodles'];
                state.lockMeal = 'lunch';
                state.lockWindowId = '';
                syncControlViews();
                runPlan(false, true);
            });
        }
        if (drillLockWuhanBtn) {
            drillLockWuhanBtn.addEventListener('click', function () {
                drillLockWuhanBtn.blur();
                state.budgetCents = 4500;
                state.algorithm = 'dp';
                state.maxDpStates = 256;
                state.soldOutIds = [];
                state.lockMeal = 'lunch';
                state.lockWindowId = 'w-wuhan-hotdry-noodles';
                syncControlViews();
                runPlan(false, true);
            });
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                resetBtn.blur();
                state.budgetCents = 4500;
                state.algorithm = 'dp';
                state.maxDpStates = 256;
                state.soldOutIds = [];
                state.lockMeal = 'lunch';
                state.lockWindowId = '';
                syncControlViews();
                runPlan(true, true);
            });
        }
        if (switchGreedyBtn) {
            switchGreedyBtn.addEventListener('click', function () {
                switchGreedyBtn.blur();
                state.algorithm = 'greedy';
                syncControlViews();
                runPlan(false, true);
            });
        }

        // Standard Controls
        if (budgetRange) {
            budgetRange.addEventListener('input', function () {
                state.budgetCents = Number(budgetRange.value) || 4500;
                syncControlViews();
                scheduleAutoRecalc(150);
            });
        }
        document.querySelectorAll('.s13-budget-chip').forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.blur();
                state.budgetCents = Number(btn.getAttribute('data-budget')) || 4500;
                syncControlViews();
                scheduleAutoRecalc(0);
            });
        });
        document.querySelectorAll('.s13-algo-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.blur();
                state.algorithm = btn.getAttribute('data-algo') || 'dp';
                syncControlViews();
                scheduleAutoRecalc(0);
            });
        });
        document.querySelectorAll('[data-s13-states]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.blur();
                state.maxDpStates = Number(btn.getAttribute('data-s13-states')) || 256;
                if (state.algorithm !== 'dp') state.algorithm = 'dp';
                syncControlViews();
                runPlan(false, true);
            });
        });
        if (soldOutGrid) {
            soldOutGrid.addEventListener('change', function () {
                var checked = [];
                soldOutGrid.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
                    checked.push(cb.value);
                });
                state.soldOutIds = checked;
                syncControlViews();
                scheduleAutoRecalc(0);
            });
        }
        if (lockMealEl) {
            lockMealEl.addEventListener('change', function () {
                state.lockMeal = lockMealEl.value || 'lunch';
                if (state.lockWindowId) scheduleAutoRecalc(0);
            });
        }
        if (lockSelect) {
            lockSelect.addEventListener('change', function () {
                state.lockWindowId = lockSelect.value || '';
                scheduleAutoRecalc(0);
            });
        }
        if (autoRecalcEl) {
            autoRecalcEl.addEventListener('change', function () {
                state.autoRecalc = Boolean(autoRecalcEl.checked);
            });
        }
        if (runBtn) {
            runBtn.addEventListener('click', function () {
                runBtn.blur();
                runPlan(false, true);
            });
        }
        if (clearConflictBtn) {
            clearConflictBtn.addEventListener('click', function () {
                clearConflictBtn.blur();
                state.soldOutIds = [];
                state.lockWindowId = '';
                if (state.budgetCents < 3500) state.budgetCents = 4500;
                syncControlViews();
                runPlan(false, true);
            });
        }

        function ensureBaselineOnSlide13(slideNum) {
            if (slideNum === 13 && !state.autoStarted) {
                state.autoStarted = true;
                runPlan(true, true);
            }
        }

        document.addEventListener('deck:slidechange', function (e) {
            if (e && e.detail) ensureBaselineOnSlide13(e.detail.slideNumber);
        });

        var s13El = document.getElementById('slide-13');
        if (s13El && s13El.classList.contains('active')) {
            ensureBaselineOnSlide13(13);
        }

        syncControlViews();
    }

    /* =========================================================
       SLIDE 14: ZERO-OVERLAP CINEMA + EXTERNAL BELOW-FRAME DOCK
       ========================================================= */
    function initSlide14() {
        var video = document.getElementById('showcaseVideo');
        var coverEl = document.getElementById('s14Cover');
        var posterImg = document.getElementById('s14PosterImg');
        var centerPlayBtn = document.getElementById('s14CenterPlayBtn');
        var endedToast = document.getElementById('s14EndedToast');
        var replayBtn = document.getElementById('s14ReplayBtn');
        var goS15Btn = document.getElementById('s14GoS15Btn');
        var errorPanel = document.getElementById('s14ErrorPanel');
        var retryBtn = document.getElementById('s14RetryBtn');
        var skipS15Btn = document.getElementById('s14SkipS15Btn');
        var playBtn = document.getElementById('s14PlayBtn');
        var muteBtn = document.getElementById('s14MuteBtn');
        var cinemaBtn = document.getElementById('s14CinemaBtn');
        var chaptersBox = document.getElementById('s14Chapters');
        var progressTrack = document.getElementById('s14ProgressTrack');
        var progressFill = document.getElementById('s14ProgressFill');
        var timeText = document.getElementById('s14TimeText');
        var chapterBtns = Array.prototype.slice.call(document.querySelectorAll('#slide-14 [data-chapter][data-time]'));
        var assets = window.__DECK_ASSETS__ || {};

        var DEFAULT_DURATION = 38.0;
        var hasError = false;

        if (assets.videoPoster) {
            if (video) video.poster = assets.videoPoster;
            if (posterImg) {
                posterImg.src = assets.videoPoster;
                posterImg.hidden = false;
            }
        }

        function setCinema(on) {
            if (window.__DECK_API__ && typeof window.__DECK_API__.toggleCinemaMode === 'function') {
                window.__DECK_API__.toggleCinemaMode(on);
            }
        }

        function goToSlide15() {
            setCinema(false);
            if (window.__DECK_API__ && typeof window.__DECK_API__.goTo === 'function') {
                window.__DECK_API__.goTo(15);
            } else if (window.DeckController && typeof window.DeckController.goTo === 'function') {
                window.DeckController.goTo(14);
            }
        }

        function syncPlayUi() {
            if (!video) return;
            var playing = !video.paused && !video.ended;
            if (playBtn) {
                playBtn.textContent = playing ? '❚❚ 暂停' : (video.ended ? '↻ 重播' : '▶ 播放');
                playBtn.classList.toggle('is-active', playing);
            }
            if (coverEl && !hasError) {
                if (playing || video.currentTime > 0.05) {
                    coverEl.hidden = true;
                }
            }
        }

        function syncMuteUi() {
            if (!video || !muteBtn) return;
            muteBtn.textContent = video.muted ? '已静音' : '声音开';
            muteBtn.classList.toggle('is-active', video.muted);
        }

        function syncCinemaUi(isOn) {
            if (cinemaBtn) {
                cinemaBtn.textContent = isOn ? '退出 [F]' : '影院 [F]';
                cinemaBtn.classList.toggle('is-active', Boolean(isOn));
            }
            // In non-cinema view, chapters live inline below the video frame so aria-hidden stays false.
            if (chaptersBox && !isOn) {
                chaptersBox.setAttribute('aria-hidden', 'false');
            }
        }

        function syncProgressUi() {
            if (!video) return;
            var dur = (isFinite(video.duration) && video.duration > 0) ? video.duration : DEFAULT_DURATION;
            var cur = Math.max(0, Math.min(dur, Number(video.currentTime) || 0));
            var pct = dur > 0 ? (cur / dur) * 100 : 0;
            if (progressFill) progressFill.style.width = pct.toFixed(2) + '%';
            if (progressTrack) {
                progressTrack.setAttribute('aria-valuemax', String(Math.round(dur)));
                progressTrack.setAttribute('aria-valuenow', String(Math.round(cur)));
            }
            if (timeText) timeText.textContent = formatMmSs(cur) + ' / ' + formatMmSs(dur);

            var activeChap = 1;
            chapterBtns.forEach(function (btn) {
                var t = parseFloat(btn.getAttribute('data-time')) || 0;
                var ch = Number(btn.getAttribute('data-chapter')) || 1;
                if (cur + 0.15 >= t) activeChap = ch;
            });
            chapterBtns.forEach(function (btn) {
                var ch = Number(btn.getAttribute('data-chapter')) || 1;
                btn.classList.toggle('is-active', ch === activeChap);
            });
        }

        function startPlayWithCinema() {
            if (!video || hasError) return;
            if (endedToast) endedToast.hidden = true;
            if (coverEl) coverEl.hidden = true;
            if (video.ended) {
                try { video.currentTime = 0; } catch (_) { /* ignore */ }
            }
            setCinema(true);
            var p = video.play();
            if (p && typeof p.catch === 'function') {
                p.catch(function () { /* ignore autoplay restriction */ });
            }
            syncPlayUi();
        }

        function togglePlay() {
            if (!video || hasError) return;
            if (video.paused || video.ended) {
                startPlayWithCinema();
            } else {
                video.pause();
                syncPlayUi();
            }
        }

        function seekToTime(sec, autoPlay) {
            if (!video || hasError) return;
            if (endedToast) endedToast.hidden = true;
            if (coverEl) coverEl.hidden = true;
            try {
                video.currentTime = Math.max(0, sec);
            } catch (_) { /* metadata not ready yet */ }
            syncProgressUi();
            if (autoPlay) {
                var p = video.play();
                if (p && typeof p.catch === 'function') {
                    p.catch(function () { /* ignore */ });
                }
            }
            syncPlayUi();
        }

        function seekToChapter(chapterNum, autoPlay) {
            var target = chapterBtns.filter(function (b) {
                return Number(b.getAttribute('data-chapter')) === Number(chapterNum);
            })[0];
            if (!target) return;
            var t = parseFloat(target.getAttribute('data-time')) || 0;
            seekToTime(t, autoPlay);
        }

        if (centerPlayBtn) {
            centerPlayBtn.addEventListener('click', function () {
                centerPlayBtn.blur();
                startPlayWithCinema();
            });
        }
        if (playBtn) {
            playBtn.addEventListener('click', function () {
                playBtn.blur();
                togglePlay();
            });
        }
        if (muteBtn) {
            muteBtn.addEventListener('click', function () {
                muteBtn.blur();
                if (!video) return;
                video.muted = !video.muted;
                syncMuteUi();
            });
        }
        if (cinemaBtn) {
            cinemaBtn.addEventListener('click', function () {
                cinemaBtn.blur();
                if (window.__DECK_API__ && typeof window.__DECK_API__.toggleCinemaMode === 'function') {
                    window.__DECK_API__.toggleCinemaMode();
                }
            });
        }
        if (replayBtn) {
            replayBtn.addEventListener('click', function () {
                replayBtn.blur();
                seekToTime(0, false);
                startPlayWithCinema();
            });
        }
        if (goS15Btn) {
            goS15Btn.addEventListener('click', function () {
                goS15Btn.blur();
                goToSlide15();
            });
        }
        if (skipS15Btn) {
            skipS15Btn.addEventListener('click', function () {
                skipS15Btn.blur();
                goToSlide15();
            });
        }
        if (retryBtn) {
            retryBtn.addEventListener('click', function () {
                retryBtn.blur();
                hasError = false;
                if (errorPanel) errorPanel.hidden = true;
                if (coverEl) coverEl.hidden = false;
                if (video) {
                    try { video.load(); } catch (_) { /* ignore */ }
                }
            });
        }

        if (progressTrack) {
            progressTrack.addEventListener('click', function (e) {
                if (!video || hasError) return;
                var rect = progressTrack.getBoundingClientRect();
                if (!rect.width) return;
                var ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                var dur = (isFinite(video.duration) && video.duration > 0) ? video.duration : DEFAULT_DURATION;
                seekToTime(ratio * dur, !video.paused);
            });
        }

        chapterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.blur();
                seekToChapter(btn.getAttribute('data-chapter'), true);
            });
        });

        if (video) {
            video.addEventListener('click', function () {
                togglePlay();
            });
            video.addEventListener('play', syncPlayUi);
            video.addEventListener('pause', syncPlayUi);
            video.addEventListener('volumechange', syncMuteUi);
            video.addEventListener('timeupdate', syncProgressUi);
            video.addEventListener('loadedmetadata', function () {
                hasError = false;
                if (errorPanel) errorPanel.hidden = true;
                syncProgressUi();
            });
            video.addEventListener('ended', function () {
                setCinema(false);
                if (endedToast) endedToast.hidden = false;
                syncPlayUi();
                syncProgressUi();
            });
            video.addEventListener('error', function () {
                hasError = true;
                setCinema(false);
                if (coverEl) coverEl.hidden = true;
                if (endedToast) endedToast.hidden = true;
                if (errorPanel) errorPanel.hidden = false;
            });
            if (video.error || video.networkState === 3) {
                hasError = true;
                if (coverEl) coverEl.hidden = true;
                if (errorPanel) errorPanel.hidden = false;
            }
        }

        // Shell keyboard / chapter / cinema event integration
        document.addEventListener('deck:s14-key', function (e) {
            if (!e || !e.detail) return;
            if (e.detail.action === 'toggle-play') {
                e.preventDefault();
                togglePlay();
            } else if (e.detail.action === 'mute') {
                e.preventDefault();
                if (video) {
                    video.muted = !video.muted;
                    syncMuteUi();
                }
            }
        });

        document.addEventListener('deck:s14-chapter', function (e) {
            if (!e || !e.detail) return;
            e.preventDefault();
            seekToChapter(e.detail.chapter, true);
        });

        document.addEventListener('deck:cinemachange', function (e) {
            syncCinemaUi(Boolean(e && e.detail && e.detail.on));
        });

        document.addEventListener('deck:slidechange', function (e) {
            if (video && e && e.detail && e.detail.slideNumber !== 14) {
                try {
                    if (!video.paused) video.pause();
                } catch (_) { /* ignore */ }
                syncPlayUi();
            }
        });

        syncPlayUi();
        syncMuteUi();
        syncProgressUi();
        syncCinemaUi(false);
    }

    /* =========================================================
       SLIDE 15: APPLE FINALE REVEAL + LOW-NOISE RE-VERIFY ACTIONS
       ========================================================= */
    function initSlide15() {
        var assets = window.__DECK_ASSETS__ || {};
        var data = window.__DECK_DATA__ || {};
        var mc = data.metricsComparison || {};
        var quality = (window.__DECK_EXTRA__ && window.__DECK_EXTRA__.quality) || {};

        var heroImg = document.getElementById('s15HeroImg');
        var heroFallback = document.getElementById('s15HeroFallback');
        if (heroImg && assets.west1LunchHero) {
            heroImg.addEventListener('error', function () {
                heroImg.hidden = true;
                if (heroFallback) heroFallback.hidden = false;
            });
            heroImg.src = assets.west1LunchHero;
            heroImg.hidden = false;
            if (heroFallback) heroFallback.hidden = true;
        }

        var algoSub = document.getElementById('s15AlgoSub');
        var heapSub = document.getElementById('s15HeapSub');
        var verifySub = document.getElementById('s15VerifySub');

        if (algoSub && mc.algorithms && mc.algorithms.dp && mc.dpLadder && mc.dpLadder.s512) {
            var d2 = mc.algorithms.dp.v2 && mc.algorithms.dp.v2.wasmStats && mc.algorithms.dp.v2.wasmStats.medianMs;
            var s512v2 = mc.dpLadder.s512.v2 && mc.dpLadder.s512.v2.wasmStats && mc.dpLadder.s512.v2.wasmStats.medianMs;
            if (d2 && s512v2) {
                algoSub.textContent = '常规 ¥35 · s32 ' + Number(d2).toFixed(2) + ' ms · 压力 ¥50 · s512 ' + Number(s512v2).toFixed(1) + ' ms';
            }
        }
        if (heapSub && mc.heapStability && mc.heapStability.v1 && mc.heapStability.v2) {
            var h1 = mc.heapStability.v1;
            var h2 = mc.heapStability.v2;
            heapSub.textContent = h1.finalPages + ' → ' + h2.finalPages + ' 页 · ' +
                (h1.finalBytes / 1000000).toFixed(2) + ' → ' + (h2.finalBytes / 1000000).toFixed(2) + ' MB（指定测试尾段均为 0 B）';
        }
        if (verifySub && quality.cppUnitTests && quality.miniprogramSuite) {
            verifySub.textContent = '单文件双 WASM · ' + quality.cppUnitTests.passed + '/' + quality.cppUnitTests.total +
                ' 单测 · ' + quality.miniprogramSuite.passed + '/' + quality.miniprogramSuite.total + ' 小程序';
        }

        var jump09 = document.getElementById('s15Jump09');
        var jump13 = document.getElementById('s15Jump13');
        var openQaBtn = document.getElementById('s15OpenQaBtn');

        if (jump09) {
            jump09.addEventListener('click', function () {
                jump09.blur();
                if (window.__DECK_API__ && typeof window.__DECK_API__.goTo === 'function') {
                    window.__DECK_API__.goTo(9);
                } else if (window.DeckController && typeof window.DeckController.goTo === 'function') {
                    window.DeckController.goTo(8);
                }
            });
        }
        if (jump13) {
            jump13.addEventListener('click', function () {
                jump13.blur();
                if (window.__DECK_API__ && typeof window.__DECK_API__.goTo === 'function') {
                    window.__DECK_API__.goTo(13);
                } else if (window.DeckController && typeof window.DeckController.goTo === 'function') {
                    window.DeckController.goTo(12);
                }
            });
        }
        if (openQaBtn) {
            openQaBtn.addEventListener('click', function () {
                openQaBtn.blur();
                if (window.__DECK_API__ && typeof window.__DECK_API__.openQa === 'function') {
                    window.__DECK_API__.openQa();
                } else if (window.DeckController && typeof window.DeckController.openQa === 'function') {
                    window.DeckController.openQa();
                }
            });
        }
    }

    function boot() {
        injectModuleStyles();
        initSlide11();
        initSlide12();
        initSlide13();
        initSlide14();
        initSlide15();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
