(function () {
  'use strict';

  var STYLE_ID = 'slides-06-10-style';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '/* ===========================================',
      '   Slides 06-10 Keynote Visuals & Scoped Layout',
      '   Respects styles.css tokens, >=20px main stage, zero idle loops',
      '   =========================================== */',

      '/* --- Slide 06: Branch & Bound Live Engine --- */',
      '.s06-body { gap: 14px; }',
      '.s06-controls { justify-content: space-between; gap: 14px; }',
      '.s06-btn-group, .s06-step-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }',
      '.s06-key-pills { display: inline-flex; align-items: center; gap: 8px; }',
      '.s06-key-pill {',
      '  appearance: none; cursor: pointer; min-height: 40px; padding: 6px 12px;',
      '  border: 1px solid var(--glass-line); border-radius: var(--radius-pill);',
      '  background: var(--glass-fill); color: var(--ink-secondary);',
      '  box-shadow: var(--specular);',
      '  font-size: 20px; font-weight: 700; line-height: 1.1;',
      '  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.2s var(--ease-spring);',
      '}',
      '.s06-key-pill:hover { border-color: var(--c-v2); color: var(--c-v2); transform: translateY(-1px); }',
      '.s06-key-pill.is-active { background: var(--c-v2); border-color: var(--c-v2); color: var(--cobalt-ink); }',
      '.s06-key-pill[data-prune="1"].is-active { background: var(--c-cut); border-color: var(--c-cut); color: var(--accent-ink); }',

      '.s06-stage { display: grid; grid-template-columns: 1100px 1fr; gap: 26px; align-items: stretch; }',
      '.s06-tree-pane { display: flex; flex-direction: column; min-height: 0; gap: 8px; padding: 14px 18px; }',
      '.s06-legend { display: flex; align-items: center; gap: 22px; font-size: 20px; font-weight: 700; color: var(--ink-secondary); padding: 0 4px; }',
      '.s06-dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 8px; vertical-align: -1px; }',
      '.s06-dot--focus { background: var(--c-v2); }',
      '.s06-dot--best { background: var(--c-warn); }',
      '.s06-dot--seen { background: var(--c-ok); }',
      '.s06-dot--pruned { background: var(--c-cut); }',
      '.s06-svg-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; }',
      '.s06-svg-wrap svg { width: 100%; height: 100%; display: block; overflow: visible; }',
      '.s06-node-g { cursor: pointer; transition: opacity 0.36s var(--ease-out), transform 0.36s var(--ease-spring); }',
      '.s06-edge { transition: stroke 0.26s ease, stroke-width 0.26s ease, opacity 0.3s ease; }',
      '.s06-cut-slash { pointer-events: none; transition: opacity 0.22s ease; }',
      '.s06-cut-beam { filter: drop-shadow(0 0 6px var(--c-cut)); }',

      '.s06-spotlight { display: flex; flex-direction: column; justify-content: flex-start; gap: 18px; min-height: 0; }',
      '.s06-verdict { padding: 22px 24px; border-left: 6px solid var(--c-v2); display: flex; flex-direction: column; gap: 12px; transition: background-color 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease; }',
      '.s06-verdict.is-prune { background: var(--c-cut-soft); border-left-color: var(--c-cut); }',
      '.s06-verdict.is-best { background: var(--c-ok-soft); border-left-color: var(--c-ok); }',
      '.s06-verdict-kicker { color: var(--ink-secondary); }',
      '.s06-verdict.is-prune .s06-verdict-kicker { color: var(--c-cut); }',
      '.s06-verdict.is-best .s06-verdict-kicker { color: var(--c-ok); }',
      '.s06-ineq { font-size: 52px; font-weight: 800; line-height: 1.06; letter-spacing: -0.025em; color: var(--ink-primary); font-variant-numeric: tabular-nums; white-space: nowrap; transform-origin: left center; }',
      '.s06-verdict.is-prune .s06-ineq { color: var(--c-cut); font-size: 54px; }',
      '.s06-verdict.is-best .s06-ineq { color: var(--c-ok); }',
      '.s06-verdict-sub { font-size: 24px; font-weight: 800; line-height: 1.36; color: var(--ink-primary); }',
      '.s06-verdict.is-prune .s06-verdict-sub { color: var(--c-cut); }',

      '.s06-best-strip { padding: 16px 20px; display: flex; flex-direction: column; gap: 6px; }',
      '.s06-strip-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }',
      '.s06-strip-tag { font-size: 20px; font-weight: 800; color: var(--c-warn-ink); }',
      '.s06-best-dishes { font-size: 24px; font-weight: 800; color: var(--ink-primary); line-height: 1.3; }',
      '.s06-best-metrics { font-size: 22px; font-weight: 700; color: var(--c-v2); }',

      '.s06-caption-block { flex: 1 1 auto; padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }',
      '.s06-prefix-line { display: flex; align-items: baseline; gap: 10px; font-size: 22px; line-height: 1.35; }',
      '.s06-prefix-k { font-weight: 800; color: var(--c-v2); flex-shrink: 0; }',
      '.s06-prefix-v { font-weight: 700; color: var(--ink-primary); }',
      '.s06-narration { margin: 0; font-size: 21px; line-height: 1.45; color: var(--ink-secondary); }',
      '.s06-count-row { display: flex; align-items: center; justify-content: space-between; font-size: 20px; color: var(--ink-secondary); padding-top: 6px; border-top: 1px solid var(--glass-line); }',
      '.s06-count-row strong { color: var(--ink-primary); font-size: 22px; }',

      '.s06-ev-gauges { display: flex; flex-direction: column; gap: 10px; }',
      '.s06-ev-row { display: grid; grid-template-columns: 120px 1fr 180px; align-items: center; gap: 12px; font-size: 16px; }',
      '.s06-ev-track { position: relative; height: 14px; background: var(--surface); border: 1px solid var(--c-border); border-radius: var(--radius-pill); overflow: hidden; }',
      '.s06-ev-fill { position: absolute; top: 1px; bottom: 1px; background: var(--c-v2); border-radius: 4px; }',
      '.s06-ev-ref { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--c-cut); }',

      '/* --- Slide 07: Algorithm Selection & 28-Candidate Pareto --- */',
      '.s07-body { gap: 14px; }',
      '.s07-grid { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1040px 1fr; gap: 28px; align-items: stretch; }',
      '.s07-pareto-col { display: flex; flex-direction: column; min-height: 0; gap: 12px; }',
      '.s07-pareto-head, .s07-dp-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; }',
      '.s07-sec-title { font-size: 25px; font-weight: 800; color: var(--ink-primary); line-height: 1.25; }',
      '.s07-svg-wrap { position: relative; flex: 1 1 auto; min-height: 0; padding: 12px 16px; display: flex; align-items: center; justify-content: center; }',
      '.s07-svg-wrap svg { width: 100%; height: 100%; display: block; overflow: visible; }',
      '.s07-pt { cursor: pointer; outline: none; }',
      '.s07-pt-core { transform-box: fill-box; transform-origin: center; transition: transform 240ms var(--ease-spring), filter 220ms ease; }',
      '.s07-pt-halo { transform-box: fill-box; transform-origin: center; transition: transform 260ms var(--ease-spring), opacity 220ms ease; }',
      '.s07-pt:hover .s07-pt-core, .s07-pt:focus .s07-pt-core, .s07-pt.is-active .s07-pt-core { transform: scale(1.44); filter: drop-shadow(0 0 8px var(--c-v2)); }',
      '.s07-pt:hover .s07-pt-halo, .s07-pt:focus .s07-pt-halo, .s07-pt.is-active .s07-pt-halo { transform: scale(1.28); opacity: 0.9; }',
      '.s07-hover-strip { padding: 14px 20px; display: flex; flex-direction: column; gap: 6px; }',
      '.s07-hover-main { font-size: 22px; font-weight: 700; color: var(--ink-primary); line-height: 1.35; }',
      '.s07-hover-note { font-size: 20px; color: var(--ink-secondary); line-height: 1.35; }',

      '.s07-dp-col { display: flex; flex-direction: column; justify-content: space-between; gap: 14px; min-height: 0; padding: 20px 24px; }',
      '.s07-dp-thesis { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.44; color: var(--ink-primary); }',
      '.s07-dp-thesis strong { color: var(--c-v2); font-weight: 800; }',
      '.s07-data-band { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 8px; }',
      '.s07-band-row { display: grid; grid-template-columns: 82px 1fr; gap: 14px; align-items: start; padding: 13px 16px; border-radius: 14px; background: var(--surface); border: 1px solid var(--glass-line); }',
      '.s07-band-row--v2 { background: var(--c-v2-soft); border-color: rgba(37, 99, 235, 0.24); }',
      '.s07-band-row--warn { background: var(--c-warn-soft); border-color: rgba(217, 119, 6, 0.28); }',
      '.s07-band-budget { font-size: 27px; font-weight: 800; line-height: 1.15; color: var(--ink-primary); }',
      '.s07-band-row--v2 .s07-band-budget { color: var(--c-v2); }',
      '.s07-band-row--warn .s07-band-budget { color: var(--c-warn-ink); }',
      '.s07-band-body { display: flex; flex-direction: column; gap: 4px; }',
      '.s07-band-main { font-size: 21px; font-weight: 700; line-height: 1.35; color: var(--ink-primary); }',
      '.s07-band-sub { font-size: 20px; font-weight: 500; line-height: 1.32; color: var(--ink-secondary); }',
      '.s07-arrow { margin: 0 6px; color: var(--ink-secondary); font-weight: 700; }',
      '.s07-role-strip { display: flex; flex-wrap: wrap; gap: 10px; }',

      '/* --- Slide 08: Minimal Impact Performance Benchmark --- */',
      '#slide-08 .s08-body { padding: 12px 20px 14px; justify-content: space-between; gap: 14px; }',
      '.s08-hero-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; align-items: stretch; }',
      '.s08-hero-block { padding: 14px 24px; gap: 4px; }',
      '.s08-hero-block .hero-stat__value { font-size: 84px; line-height: 1; }',
      '.s08-hero-block .hero-stat__note { font-size: 21px; white-space: nowrap; }',
      '.s08-arrow { margin: 0 8px; color: var(--ink-secondary); }',

      '.s08-ladder-panel { flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 10px; padding: 14px 22px 16px; }',
      '.s08-ladder-bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }',
      '.s08-ladder-title-wrap { display: flex; flex-direction: column; gap: 3px; }',
      '.s08-ladder-title { font-size: 23px; font-weight: 800; color: var(--ink-primary); line-height: 1.22; }',
      '.s08-mem-honest { font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',
      '.s08-tier-tabs { display: flex; align-items: center; gap: 10px; }',
      '.s08-tier-btn { font-weight: 700; }',
      '.s08-tier-btn.is-active { background: var(--c-v2); border-color: var(--c-v2); color: var(--cobalt-ink); }',

      '.s08-ladder-main { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1fr 486px; gap: 20px; align-items: stretch; }',
      '.s08-chart-wrap { min-height: 0; display: flex; align-items: center; justify-content: center; }',
      '.s08-chart-wrap svg { width: 100%; height: 100%; display: block; overflow: visible; }',
      '.s08-col-hit { cursor: pointer; }',
      '.s08-bar-rect { transform-box: fill-box; transform-origin: center bottom; }',

      '.s08-tier-detail { min-height: 0; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; padding: 12px 18px; }',
      '.s08-td-row { display: flex; flex-direction: column; gap: 2px; }',
      '.s08-td-k { font-size: 20px; font-weight: 600; color: var(--ink-secondary); line-height: 1.2; }',
      '.s08-td-v { font-size: 22px; font-weight: 800; color: var(--ink-primary); line-height: 1.22; }',
      '.s08-td-mem { display: flex; flex-direction: column; gap: 2px; padding: 9px 14px; border-radius: var(--radius-btn); background: var(--c-ok-soft); border-left: 4px solid var(--c-ok); }',
      '.s08-td-mem.is-tradeoff { background: var(--c-warn-soft); border-left-color: var(--c-warn); }',
      '.s08-td-mem .s08-td-v { color: var(--c-ok); }',
      '.s08-td-mem.is-tradeoff .s08-td-v { color: var(--c-warn-ink); }',
      '.s08-td-note { font-size: 20px; font-weight: 600; color: var(--ink-primary); margin-top: 1px; line-height: 1.28; }',

      '.s08-s4000-bar { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 12px 20px; }',
      '.s08-s4000-info { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; min-width: 0; }',
      '.s08-s4000-text { font-size: 21px; font-weight: 600; color: var(--ink-primary); line-height: 1.35; }',
      '.s08-s4000-live { font-size: 20px; font-weight: 700; color: var(--c-ok); padding: 4px 12px; border-radius: var(--radius-pill); background: var(--c-ok-soft); }',
      '.s08-s4000-live.is-err { color: var(--c-cut); background: var(--c-cut-soft); }',

      '/* --- Slide 09: Live Dual-WASM Keynote Arena --- */',
      '.s09-head-right { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }',
      '.s09-body { gap: 14px; }',
      '.s09-controls { justify-content: space-between; gap: 14px; }',
      '.s09-scene-group { display: inline-flex; align-items: center; gap: 10px; }',
      '.s09-scene-btn.is-active { background: var(--c-v2); border-color: var(--c-v2); color: var(--cobalt-ink); }',
      '.s09-req-chip { font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',
      '.s09-ctrl-actions { display: inline-flex; align-items: center; gap: 12px; }',

      '.s09-arena { flex-direction: column; justify-content: space-between; gap: 18px; padding: 24px 28px; min-width: 0; max-width: 100%; overflow: hidden; }',
      '.s09-status-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding-bottom: 14px; border-bottom: 1.5px solid var(--glass-line); }',
      '.s09-status-left { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }',
      '.s09-stage-title { margin: 0; font-size: 28px; font-weight: 800; line-height: 1.26; color: var(--ink-primary); }',
      '.s09-speedup-wrap { display: flex; align-items: baseline; gap: 16px; flex-shrink: 0; padding: 6px 16px; border-radius: 16px; }',
      '.s09-live-speedup { font-size: 68px; font-weight: 800; line-height: 0.96; font-variant-numeric: tabular-nums; }',

      '.s09-lanes { display: flex; flex-direction: column; gap: 22px; padding: 6px 0; }',
      '.s09-lane { position: relative; display: flex; flex-direction: column; gap: 10px; }',
      '.s09-lane-meta { display: flex; align-items: center; justify-content: space-between; gap: 20px; }',
      '.s09-lane-name { display: inline-flex; align-items: center; gap: 14px; font-size: 23px; font-weight: 700; color: var(--ink-primary); }',
      '.s09-ver-badge { padding: 4px 12px; border-radius: var(--radius-pill); font-size: 20px; font-weight: 800; }',
      '.s09-ver-badge--v1 { background: var(--c-cut-soft); color: var(--c-cut); border: 1px solid var(--c-cut); }',
      '.s09-ver-badge--v2 { background: var(--c-v2-soft); color: var(--c-v2); border: 1px solid var(--c-v2); }',
      '.s09-lane-readout { font-size: 25px; font-weight: 800; color: var(--ink-secondary); font-variant-numeric: tabular-nums; }',
      '.s09-lane.is-running .s09-lane-readout { color: var(--c-v2); }',
      '.s09-lane.is-finished .s09-lane-readout { color: var(--ink-primary); }',
      '.s09-lane.is-winner .s09-lane-readout { color: var(--c-ok); }',

      '.s09-track-rail { position: relative; height: 50px; border-radius: 14px; background: var(--surface); border: 1.5px solid var(--glass-line); box-shadow: inset 0 2px 6px rgba(14, 17, 22, 0.08); overflow: hidden; }',
      '.s09-track-scan { position: absolute; inset: 0; opacity: 0; pointer-events: none; z-index: 1; background: linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.24) 48%, rgba(96, 165, 250, 0.42) 52%, transparent 100%); transform: translateX(-100%); }',
      '.s09-lane--v1.is-running .s09-track-scan { background: linear-gradient(90deg, transparent 0%, rgba(220, 38, 38, 0.20) 48%, rgba(248, 113, 113, 0.36) 52%, transparent 100%); }',
      '.s09-lane.is-running .s09-track-scan { opacity: 1; animation: s09ScanSweep 1.15s linear infinite; }',
      '@keyframes s09ScanSweep { from { transform: translateX(-100%); } to { transform: translateX(100%); } }',
      '.s09-start-mark { position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--c-neutral); z-index: 3; }',
      '.s09-finish-mark { position: absolute; right: 0; top: 0; bottom: 0; width: 6px; background: var(--c-ok); opacity: 0.42; z-index: 3; transition: opacity 0.24s ease, box-shadow 0.24s ease; }',
      '.s09-lane.is-winner .s09-finish-mark { opacity: 1; box-shadow: 0 0 14px var(--c-ok); }',
      '.s09-track-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; z-index: 2; border-radius: 0 10px 10px 0; }',
      '.s09-track-fill--v1 { background: linear-gradient(90deg, rgba(220, 38, 38, 0.72) 0%, var(--c-cut) 100%); }',
      '.s09-track-fill--v2 { background: linear-gradient(90deg, #1b469e 0%, var(--c-v2) 72%, #60a5fa 100%); }',
      '.s09-lane.is-racing .s09-track-fill::after { content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 16px; background: rgba(255, 255, 255, 0.65); filter: blur(4px); }',
      '.s09-lane.is-winner .s09-track-fill--v1 { background: linear-gradient(90deg, #059669 0%, var(--c-ok) 100%); }',
      '.s09-lane.is-winner .s09-track-fill--v2 { background: linear-gradient(90deg, #047857 0%, var(--c-ok) 78%, #34d399 100%); }',
      '.s09-lane.is-settled .s09-track-fill { transition: width 0.46s var(--ease-out); }',

      '.s09-error-box { padding: 12px 18px; border-radius: var(--radius-btn); background: var(--c-cut-soft); border: 1px solid var(--c-cut); color: var(--c-cut); font-size: 20px; font-weight: 700; }',

      '.s09-parity-section { display: flex; flex-direction: column; gap: 12px; padding-top: 14px; border-top: 1.5px solid var(--glass-line); }',
      '.s09-parity-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }',
      '.s09-parity-summary { font-size: 20px; font-weight: 700; color: var(--ink-secondary); }',
      '.s09-parity-summary.is-ok { color: var(--c-ok); }',
      '.s09-parity-summary.is-diff { color: var(--c-cut); }',
      '.s09-parity-chips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; }',
      '.s09-chip { padding: 12px 16px; border-radius: 14px; display: flex; flex-direction: column; gap: 6px; transition: border-color 0.22s ease, background-color 0.22s ease, transform 0.26s var(--ease-spring); }',
      '.s09-chip.is-ok { border-color: var(--c-ok); background: var(--c-ok-soft); }',
      '.s09-chip.is-diff { border-color: var(--c-cut); background: var(--c-cut-soft); }',
      '.s09-chip-k { font-size: 20px; font-weight: 700; color: var(--ink-secondary); display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }',
      '.s09-chip-en { font-size: 20px; font-weight: 600; opacity: 0.72; }',
      '.s09-chip.is-ok .s09-chip-k { color: var(--c-ok); }',
      '.s09-chip.is-diff .s09-chip-k { color: var(--c-cut); }',
      '.s09-chip-v { font-size: 22px; font-weight: 800; color: var(--ink-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.s09-attribution { margin: 0; font-size: 21px; font-weight: 600; line-height: 1.4; color: var(--ink-secondary); }',
      '.s09-attribution.is-verified { color: var(--ink-primary); }',

      '/* --- Slide 10: Minimal Impact Memory Watermark & Steady State --- */',
      '#slide-10 .slide-head { gap: 18px; align-items: flex-end; }',
      '.s10-head-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }',
      '.s10-mode-tabs { display: inline-flex; align-items: center; gap: 8px; }',
      '.s10-mode-btn { padding: 8px 14px; }',
      '.s10-mode-btn.is-active { background: var(--c-v2); border-color: var(--c-v2); color: var(--cobalt-ink); }',

      '#slide-10 .s10-body { padding: 20px 24px 18px; justify-content: center; gap: 0; }',
      '.s10-layout { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 560px 1fr; gap: 36px; align-items: stretch; }',
      '.s10-hero-col { display: flex; flex-direction: column; justify-content: space-between; gap: 18px; }',
      '.s10-arrow { margin: 0 8px; color: var(--ink-secondary); }',
      '.s10-steady-banner { display: flex; align-items: center; gap: 12px; padding: 16px 20px; border-radius: 18px; background: var(--c-ok-soft); border: 1.5px solid var(--c-ok); color: var(--c-ok); font-size: 23px; font-weight: 800; line-height: 1.35; box-shadow: 0 6px 22px var(--c-ok-soft); }',
      '.s10-steady-check { font-size: 26px; font-weight: 900; flex-shrink: 0; }',

      '.s10-mech-list { display: flex; flex-direction: column; gap: 14px; }',
      '.s10-mech-item { display: flex; flex-direction: column; gap: 6px; padding: 14px 18px; border-radius: 16px; }',
      '.s10-mech-k { font-size: 21px; font-weight: 800; color: var(--c-v2); }',
      '.s10-mech-v { margin: 0; font-size: 20px; font-weight: 500; line-height: 1.44; color: var(--ink-secondary); }',

      '.s10-stage-col { display: flex; flex-direction: column; min-height: 0; }',
      '.s10-view-heap { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 12px; padding: 20px 24px; }',
      '.s10-stage-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; }',
      '.s10-stage-title { font-size: 24px; font-weight: 800; color: var(--ink-primary); }',
      '.s10-heap-svg { position: relative; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; }',
      '.s10-heap-svg svg { width: 100%; height: 100%; display: block; overflow: visible; }',

      '.s10-view-code { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; align-items: stretch; }',
      '.s10-code-card { display: flex; flex-direction: column; justify-content: space-between; gap: 14px; padding: 22px 24px; }',
      '.s10-code-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }',
      '.s10-code-path { font-size: 20px; font-weight: 700; color: var(--ink-secondary); }',
      '.s10-code-title { margin: 0; font-size: 28px; font-weight: 800; color: var(--ink-primary); }',
      '.s10-code-pre { margin: 0; padding: 16px 18px; background: var(--surface); border: 1px solid var(--glass-line); border-radius: var(--radius-btn); font-family: var(--font-mono); font-size: 20px; line-height: 1.52; color: var(--ink-primary); white-space: pre-wrap; overflow-x: auto; }',
      '.s10-code-desc { margin: 0; font-size: 20px; line-height: 1.5; color: var(--ink-secondary); }',
      '.s10-code-desc strong { color: var(--ink-primary); }',
      '.s10-code-desc code { font-family: var(--font-mono); font-size: 20px; color: var(--c-v2); }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  function fmtYuan(cents) {
    if (typeof cents !== 'number' || !isFinite(cents)) return '—';
    return '¥' + (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
  }

  function fmtNum(val, decimals) {
    if (typeof val !== 'number' || !isFinite(val)) return '—';
    if (typeof decimals === 'number') return val.toFixed(decimals);
    return val.toLocaleString('en-US');
  }

  function prefersReducedMotion() {
    if (window.__DECK_API__ && typeof window.__DECK_API__.prefersReducedMotion === 'function') {
      return window.__DECK_API__.prefersReducedMotion();
    }
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function deckApi() {
    return window.__DECK_API__ || {};
  }

  function safeFlashLift(el) {
    var api = deckApi();
    if (el && typeof api.flashLift === 'function') {
      api.flashLift(el);
    }
  }

  function safeBurstRing(container, x, y, color) {
    var api = deckApi();
    if (container && typeof api.burstRing === 'function' && isFinite(x) && isFinite(y)) {
      api.burstRing(container, x, y, color);
    }
  }

  // Convert an SVG user-space point (sx, sy) into design-pixel coordinates relative to container
  function svgPointToContainer(svg, container, sx, sy) {
    if (!svg || !container) return null;
    var cRect = container.getBoundingClientRect();
    if (!cRect.width || !cRect.height) return null;
    var scaleX = container.clientWidth / cRect.width;
    var scaleY = container.clientHeight / cRect.height;
    if (typeof svg.getScreenCTM === 'function') {
      var ctm = svg.getScreenCTM();
      if (ctm) {
        var screenX = ctm.a * sx + ctm.c * sy + ctm.e;
        var screenY = ctm.b * sx + ctm.d * sy + ctm.f;
        return {
          x: (screenX - cRect.left) * scaleX,
          y: (screenY - cRect.top) * scaleY
        };
      }
    }
    var vb = svg.viewBox && svg.viewBox.baseVal;
    if (!vb || !vb.width || !vb.height) return null;
    return {
      x: (sx / vb.width) * container.clientWidth,
      y: (sy / vb.height) * container.clientHeight
    };
  }

  /* =========================================================
     SLIDE 06: Branch & Bound — Tree Growth + Laser Prune + Burst Ring
     ========================================================= */
  function initSlide06(data) {
    var root = document.getElementById('slide-06');
    if (!root) return;
    var aa = (data && data.algoAnimation) || {};
    var frames = Array.isArray(aa.bnbFrames) ? aa.bnbFrames : [];
    var treeNodes = Array.isArray(aa.bnbTree) ? aa.bnbTree : [];
    var offers = Array.isArray(aa.subsetOffers) ? aa.subsetOffers : [];
    var targets = aa.targets || {};
    if (!frames.length || !treeNodes.length) return;

    var offerName = {};
    offers.forEach(function (o) {
      offerName[o.offerId] = o.dishName || o.offerId;
    });

    var nodeMap = {};
    var depthMap = {};
    treeNodes.forEach(function (n) { nodeMap[n.id] = n; });
    var topRoots = treeNodes.filter(function (n) { return !n.parentId; }).map(function (n) { return n.id; });

    // Compute clean non-overlapping coordinates for 30 nodes (18 leaves)
    var W = 1080;
    var H = 580;
    var pos = { ROOT: { x: 540, y: 40 } };
    var yByDepth = [138, 250, 372, 496];

    function countLeaves(id) {
      var n = nodeMap[id];
      if (!n || !n.children || !n.children.length) return 1;
      var s = 0;
      n.children.forEach(function (cid) { s += countLeaves(cid); });
      return s;
    }

    var totalLeaves = 0;
    topRoots.forEach(function (rid) { totalLeaves += countLeaves(rid); });
    var totalSlots = totalLeaves - 1 + (topRoots.length > 1 ? 0.65 : 0);
    var xMin = 38;
    var xMax = W - 38;
    var stepX = totalSlots > 0 ? (xMax - xMin) / totalSlots : 0;
    var leafCursor = 0;

    function assignPos(id, depth) {
      var n = nodeMap[id];
      if (!n) return 0;
      depthMap[id] = depth;
      var kids = n.children || [];
      var x;
      if (!kids.length) {
        x = xMin + leafCursor * stepX;
        leafCursor += 1;
      } else {
        var sum = 0;
        kids.forEach(function (cid) { sum += assignPos(cid, depth + 1); });
        x = sum / kids.length;
      }
      pos[id] = { x: x, y: yByDepth[Math.min(depth, yByDepth.length - 1)] };
      return x;
    }

    topRoots.forEach(function (rid, idx) {
      if (idx > 0) leafCursor += 0.65;
      assignPos(rid, 0);
    });

    function getDescendants(id, out) {
      out[id] = true;
      var n = nodeMap[id];
      if (n && n.children) {
        n.children.forEach(function (cid) { getDescendants(cid, out); });
      }
    }

    var elSvgWrap = document.getElementById('s06-tree-svg-wrap');
    if (!elSvgWrap) return;
    elSvgWrap.textContent = '';

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid meet' });
    var gEdges = svgEl('g');
    var gCuts = svgEl('g');
    var gNodes = svgEl('g');
    var gFocus = svgEl('g');
    svg.appendChild(gEdges);
    svg.appendChild(gCuts);
    svg.appendChild(gNodes);
    svg.appendChild(gFocus);

    var edgeEls = {};
    var cutEls = {};
    var cutMeta = {};
    var nodeEls = {};

    function addCutSlash(id, p0, p1) {
      var mx = (p0.x + p1.x) / 2;
      var my = (p0.y + p1.y) / 2;
      var dx = p1.x - p0.x;
      var dy = p1.y - p0.y;
      var len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len;
      var ny = dx / len;
      var half = 24;
      var g = svgEl('g', { class: 's06-cut-slash', opacity: '0' });
      var beam = svgEl('line', {
        class: 's06-cut-beam',
        x1: (mx - nx * half).toFixed(1),
        y1: (my - ny * half).toFixed(1),
        x2: (mx + nx * half).toFixed(1),
        y2: (my + ny * half).toFixed(1),
        stroke: 'var(--c-cut)',
        'stroke-width': '5.5',
        'stroke-linecap': 'round'
      });
      var badge = svgEl('text', {
        x: (mx + nx * 28).toFixed(1),
        y: (my + ny * 28 + 7).toFixed(1),
        'text-anchor': 'middle',
        'font-size': '20',
        'font-weight': '800',
        fill: 'var(--c-cut)'
      });
      badge.textContent = '✂';
      g.appendChild(beam);
      g.appendChild(badge);
      gCuts.appendChild(g);
      cutEls[id] = g;
      cutMeta[id] = { beam: beam, mx: mx, my: my };
    }

    // Super-root edges with data-draw for graceful tree entry
    topRoots.forEach(function (rid) {
      var p0 = pos.ROOT;
      var p1 = pos[rid];
      var line = svgEl('line', {
        class: 's06-edge',
        'data-draw': '',
        'data-draw-delay': '60',
        'data-draw-dur': '420',
        x1: p0.x.toFixed(1),
        y1: (p0.y + 20).toFixed(1),
        x2: p1.x.toFixed(1),
        y2: p1.y.toFixed(1),
        stroke: 'var(--c-border)',
        'stroke-width': '2.2'
      });
      gEdges.appendChild(line);
      edgeEls[rid] = line;
      addCutSlash(rid, { x: p0.x, y: p0.y + 20 }, p1);
    });

    // Tree edges with depth-staggered data-draw
    treeNodes.forEach(function (n) {
      if (!n.parentId || !pos[n.parentId] || !pos[n.id]) return;
      var p0 = pos[n.parentId];
      var p1 = pos[n.id];
      var dep = depthMap[n.id] || 1;
      var line = svgEl('line', {
        class: 's06-edge',
        'data-draw': '',
        'data-draw-delay': String(120 + dep * 105),
        'data-draw-dur': '440',
        x1: p0.x.toFixed(1),
        y1: p0.y.toFixed(1),
        x2: p1.x.toFixed(1),
        y2: p1.y.toFixed(1),
        stroke: 'var(--c-border)',
        'stroke-width': '1.9'
      });
      gEdges.appendChild(line);
      edgeEls[n.id] = line;
      addCutSlash(n.id, p0, p1);
    });

    // Virtual ROOT pill
    var rootG = svgEl('g');
    rootG.appendChild(svgEl('rect', {
      x: (pos.ROOT.x - 108).toFixed(1),
      y: (pos.ROOT.y - 22).toFixed(1),
      width: '216',
      height: '44',
      rx: '12',
      fill: 'var(--surface-elevated)',
      stroke: 'var(--c-v2)',
      'stroke-width': '2.2'
    }));
    var rootTxt = svgEl('text', {
      x: pos.ROOT.x.toFixed(1),
      y: (pos.ROOT.y + 7).toFixed(1),
      'text-anchor': 'middle',
      'font-size': '20',
      'font-weight': '800',
      fill: 'var(--ink-primary)'
    });
    rootTxt.textContent = '西一午餐 · 8 道菜';
    rootG.appendChild(rootTxt);
    gNodes.appendChild(rootG);

    var state = { idx: 0 };

    // 30 Tree Nodes (all labels >= 20px)
    treeNodes.forEach(function (n) {
      var p = pos[n.id];
      if (!p) return;
      var isWinRoot = n.id === 'n1' || n.id === 'n27';
      var r = isWinRoot ? 33 : 23;
      var g = svgEl('g', { class: 's06-node-g', 'data-node': n.id });

      var circle = svgEl('circle', {
        cx: p.x.toFixed(1),
        cy: p.y.toFixed(1),
        r: String(r),
        fill: 'var(--surface-elevated)',
        stroke: 'var(--c-border)',
        'stroke-width': '2'
      });
      var txt = svgEl('text', {
        x: p.x.toFixed(1),
        y: (p.y + 7).toFixed(1),
        'text-anchor': 'middle',
        'font-size': '20',
        'font-family': isWinRoot ? 'var(--font-sans)' : 'var(--font-mono)',
        'font-weight': '800',
        fill: 'var(--ink-secondary)'
      });
      txt.textContent = n.id === 'n1' ? '热干面' : n.id === 'n27' ? '川湘厨' : n.id;

      var badge = svgEl('text', {
        x: (p.x + r - 2).toFixed(1),
        y: (p.y - r + 8).toFixed(1),
        'text-anchor': 'middle',
        'font-size': '20',
        'font-weight': '800',
        fill: 'var(--c-cut)',
        opacity: '0'
      });

      g.appendChild(circle);
      g.appendChild(txt);
      g.appendChild(badge);
      gNodes.appendChild(g);

      nodeEls[n.id] = { g: g, circle: circle, txt: txt, badge: badge, x: p.x, y: p.y, r: r };

      g.addEventListener('click', function () {
        var targetIdx = frames.findIndex(function (fr) {
          return (fr.highlight && fr.highlight.nodeId === n.id) || fr.nodeId === n.id;
        });
        if (targetIdx >= 0) {
          state.idx = targetIdx;
          render(true);
        }
      });
    });

    // Focus halo ring + >=20px dynamic callout
    var focusRing = svgEl('circle', {
      cx: '0',
      cy: '0',
      r: '30',
      fill: 'none',
      stroke: 'var(--c-v2)',
      'stroke-width': '3.5',
      opacity: '0',
      'pointer-events': 'none'
    });
    gFocus.appendChild(focusRing);

    var calloutG = svgEl('g', { opacity: '0', 'pointer-events': 'none' });
    var calloutRect = svgEl('rect', {
      x: '0',
      y: '0',
      width: '320',
      height: '66',
      rx: '12',
      fill: 'var(--surface-elevated)',
      stroke: 'var(--c-v2)',
      'stroke-width': '2.5'
    });
    var calloutTitle = svgEl('text', {
      x: '16',
      y: '29',
      'font-size': '21',
      'font-weight': '800',
      fill: 'var(--ink-primary)'
    });
    var calloutSub = svgEl('text', {
      x: '16',
      y: '55',
      'font-size': '20',
      'font-family': 'var(--font-mono)',
      'font-weight': '700',
      fill: 'var(--c-v2)'
    });
    calloutG.appendChild(calloutRect);
    calloutG.appendChild(calloutTitle);
    calloutG.appendChild(calloutSub);
    gFocus.appendChild(calloutG);

    elSvgWrap.appendChild(svg);

    var elNextKey = document.getElementById('s06-next-key');
    var elPrev = document.getElementById('s06-prev');
    var elNext = document.getElementById('s06-next');
    var elReset = document.getElementById('s06-reset');
    var elCounter = document.getElementById('s06-step-counter');
    var elPhase = document.getElementById('s06-phase-badge');
    var elKeyPills = root.querySelectorAll('#s06-key-pills .s06-key-pill');

    var elVerdict = document.getElementById('s06-verdict');
    var elVerdictKicker = document.getElementById('s06-verdict-kicker');
    var elIneq = document.getElementById('s06-ineq');
    var elVerdictSub = document.getElementById('s06-verdict-sub');
    var elBestStrip = document.getElementById('s06-best-strip');
    var elBestId = document.getElementById('s06-best-id');
    var elBestDishes = document.getElementById('s06-best-dishes');
    var elBestMetrics = document.getElementById('s06-best-metrics');
    var elPrefix = document.getElementById('s06-prefix-items');
    var elNarration = document.getElementById('s06-narration');
    var elPrunedStep = document.getElementById('s06-pruned-step');
    var elPrunedTotal = document.getElementById('s06-pruned-total');
    var elEvNode = document.getElementById('s06-ev-node');
    var elEvGauges = document.getElementById('s06-ev-gauges');

    // Exact keyframe sequence: #7 -> #10 -> #32 -> #34 -> #35
    var KEY_STEPS = [7, 10, 32, 34, 35];
    var PRUNE_STEPS = { 10: true, 32: true, 34: true };
    elKeyPills.forEach(function (pill) {
      var st = Number(pill.getAttribute('data-step'));
      if (PRUNE_STEPS[st]) pill.setAttribute('data-prune', '1');
    });

    var phaseMap = {
      root: { label: '搜索起点', tone: 'tone-neutral' },
      expand: { label: '继续展开', tone: 'tone-v2' },
      evaluate: { label: '评估组合', tone: 'tone-ok' },
      prune: { label: '触发剪枝', tone: 'tone-cut' },
      result: { label: '确认最优解', tone: 'tone-ok' }
    };

    function formatOffers(ids) {
      if (!ids || !ids.length) return '搜索起点（尚未选菜）';
      return ids.map(function (id) { return offerName[id] || id; }).join(' + ');
    }

    function animateLaserSlash(nodeId) {
      var meta = cutMeta[nodeId];
      if (!meta || !meta.beam || prefersReducedMotion()) return;
      var beam = meta.beam;
      if (typeof beam.animate === 'function') {
        var len = 56;
        try { len = Math.max(40, beam.getTotalLength()); } catch (_) { len = 56; }
        beam.animate([
          { strokeDasharray: len, strokeDashoffset: len, opacity: 0.4 },
          { strokeDasharray: len, strokeDashoffset: 0, opacity: 1 }
        ], {
          duration: 280,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards'
        });
      }
      var pt = svgPointToContainer(svg, elSvgWrap, meta.mx, meta.my);
      if (pt) safeBurstRing(elSvgWrap, pt.x, pt.y, 'var(--c-cut)');
    }

    function popInequality() {
      if (!elIneq || prefersReducedMotion() || typeof elIneq.animate !== 'function') return;
      elIneq.animate([
        { transform: 'scale(0.88)', opacity: 0.35 },
        { transform: 'scale(1.04)', opacity: 1, offset: 0.65 },
        { transform: 'scale(1)', opacity: 1 }
      ], {
        duration: 380,
        easing: 'cubic-bezier(0.24, 1.28, 0.38, 1)'
      });
    }

    function pruneHeadline(f, focusId) {
      var lb = f.bounds && f.bounds.deviationLowerBoundBp != null ? fmtNum(f.bounds.deviationLowerBoundBp) : '—';
      var best = f.currentBest && f.currentBest.deviationBp != null ? fmtNum(f.currentBest.deviationBp) : '5,932';
      var list = Array.isArray(f.pruned) ? f.pruned : [];
      if (focusId === 'n27') {
        return '当前最优解为 ' + best + ' bp，川湘小厨分支乐观下界为 ' + lb + ' bp，跳过该分支的 3 个组合。';
      }
      if (f.step === 10) {
        return '当前最优解为 ' + best + ' bp，该分支乐观下界为 ' + lb + ' bp，无法更优，直接跳过整条子树。';
      }
      return '当前最优解为 ' + best + ' bp，该分支乐观下界为 ' + lb + ' bp，跳过 ' + list.join('、') + '。';
    }

    function humanizeNarration(f, focusId) {
      if (f.phase === 'root') {
        return '从 8 道候选菜出发，优先沿着接近 1,053 大卡的路径展开，尽早获得低偏差解，后续下界更高的分支就能直接跳过。';
      }
      if (f.phase === 'evaluate') {
        if (f.step === 7) {
          return '节点 n6 形成「鸡蛋汤 + 烧麦 + 热干面」（17 元 / 1,049 大卡），四维营养偏差为 5,932 bp，成为当前全局最优解。';
        }
        if (f.narration && f.narration.indexOf('更新最优解') >= 0) {
          return '形成完整午餐且营养偏差更低，更新当前最优解。';
        }
        return '形成完整午餐，但营养偏差高于当前最优解，保留原方案继续搜索。';
      }
      if (f.phase === 'prune') {
        var list = Array.isArray(f.pruned) ? f.pruned.join('、') : '整条分支';
        if (focusId === 'n27') {
          return '无论川湘小厨分支如何继续选菜，乐观下界都至少为 7,068 bp，高于已知最优解 5,932 bp，因此直接跳过 ' + list + '。';
        }
        return '该分支的乐观下界已高于当前最优解 5,932 bp，跳过整条子树，省去对 ' + list + ' 的无效计算。';
      }
      if (f.phase === 'result') {
        return '35 步搜索全部收敛，最终确认最优方案 c18（鸡蛋汤 + 烧麦 + 热干面，17 元 / 1,049 大卡 / 偏差 5,932 bp）。';
      }
      return '当前分支的乐观下界仍有低于最优解的可能，继续向下展开。';
    }

    function updateEvidenceGauges(f, focusId) {
      if (elEvNode) {
        elEvNode.textContent = '当前焦点节点：' + (focusId || '全局终帧') +
          (f.highlight && f.highlight.candidateId ? ' (' + f.highlight.candidateId + ')' : '');
      }
      if (!elEvGauges) return;
      var range = f.bounds && f.bounds.range ? f.bounds.range : null;
      var lunchRef = (targets.mealReference && targets.mealReference.lunch) || {};
      var dailyRef = targets.daily || {};
      var dims = [
        { key: 'energyKcal', label: '热量 (kcal)', scaleMax: 2800 },
        { key: 'proteinDg', label: '蛋白 (0.1 g)', scaleMax: 900 },
        { key: 'fatDg', label: '脂肪 (0.1 g)', scaleMax: 850 },
        { key: 'carbDg', label: '碳水 (0.1 g)', scaleMax: 4100 }
      ];
      elEvGauges.innerHTML = dims.map(function (dm) {
        var r = range ? range[dm.key] : null;
        var lRef = lunchRef[dm.key] || 0;
        var dRef = dailyRef[dm.key] || dm.scaleMax;
        var maxV = Math.max(dm.scaleMax, dRef, r ? r[1] : 0);
        var leftPct = r ? Math.max(0, Math.min(100, (r[0] / maxV) * 100)) : 0;
        var widthPct = r ? Math.max(2, Math.min(100 - leftPct, ((r[1] - r[0]) / maxV) * 100)) : 0;
        var lunchPct = Math.max(0, Math.min(99, (lRef / maxV) * 100));
        var valStr = r ? ('[' + r[0] + ' ~ ' + r[1] + '] / ' + dRef) : ('— / ' + dRef);
        return (
          '<div class="s06-ev-row">' +
          '<span>' + esc(dm.label) + '</span>' +
          '<div class="s06-ev-track">' +
          (r ? '<div class="s06-ev-fill" style="left:' + leftPct.toFixed(1) + '%;width:' + widthPct.toFixed(1) + '%;"></div>' : '') +
          '<div class="s06-ev-ref" style="left:' + lunchPct.toFixed(1) + '%;"></div>' +
          '</div>' +
          '<span class="mono">' + esc(valStr) + '</span>' +
          '</div>'
        );
      }).join('');
    }

    function render(isInteractive) {
      var f = frames[state.idx];
      if (!f) return;

      var visited = {};
      var prunedRoots = {};
      var prunedDescendants = {};
      var prunedCands = {};

      for (var k = 0; k <= state.idx; k += 1) {
        var fk = frames[k];
        var hid = (fk.highlight && fk.highlight.nodeId) || fk.nodeId;
        if (hid) visited[hid] = true;
        if (fk.phase === 'prune' && hid) {
          prunedRoots[hid] = true;
          getDescendants(hid, prunedDescendants);
        }
        if (Array.isArray(fk.pruned)) {
          fk.pruned.forEach(function (cid) { prunedCands[cid] = true; });
        }
      }
      treeNodes.forEach(function (n) {
        if (n.candidateId && prunedCands[n.candidateId]) prunedDescendants[n.id] = true;
      });

      var focusId = (f.highlight && f.highlight.nodeId) || f.nodeId || (f.phase === 'result' ? 'n6' : null);
      var bestCandId = f.currentBest ? f.currentBest.candidateId : null;

      // 1. Update edges & laser cuts
      topRoots.forEach(function (rid) {
        var line = edgeEls[rid];
        var isPrRoot = !!prunedRoots[rid];
        var isPr = !!prunedDescendants[rid];
        var isActive = focusId === rid;
        if (line) {
          line.setAttribute('stroke', isPr ? 'var(--c-cut)' : isActive ? 'var(--c-v2)' : visited[rid] ? 'var(--c-ok)' : 'var(--c-border)');
          line.setAttribute('stroke-width', isPrRoot || isActive ? '3.4' : isPr ? '2.4' : '2.2');
          if (isPr) line.setAttribute('stroke-dasharray', '6 5');
          else line.removeAttribute('stroke-dasharray');
          line.setAttribute('opacity', isPr && !isPrRoot ? '0.32' : '1');
        }
        if (cutEls[rid]) {
          cutEls[rid].setAttribute('opacity', isPrRoot ? '1' : '0');
        }
      });

      treeNodes.forEach(function (n) {
        var line = edgeEls[n.id];
        if (!n.parentId || !line) return;
        var isPrRoot = !!prunedRoots[n.id];
        var isPr = !!prunedDescendants[n.id];
        var isActive = focusId === n.id;
        line.setAttribute('stroke', isPr ? 'var(--c-cut)' : isActive ? 'var(--c-v2)' : visited[n.id] ? 'var(--c-ok)' : 'var(--c-border)');
        line.setAttribute('stroke-width', isPrRoot || isActive ? '3.4' : isPr ? '2' : '1.9');
        if (isPr) line.setAttribute('stroke-dasharray', '6 5');
        else line.removeAttribute('stroke-dasharray');
        line.setAttribute('opacity', isPr && !isPrRoot ? '0.28' : '1');
        if (cutEls[n.id]) {
          cutEls[n.id].setAttribute('opacity', isPrRoot ? '1' : '0');
        }
      });

      // 2. Update 30 node groups (smooth grayscale collapse on pruned children)
      treeNodes.forEach(function (n) {
        var rec = nodeEls[n.id];
        if (!rec) return;
        var isFocus = focusId === n.id;
        var isPrRoot = !!prunedRoots[n.id];
        var isPr = !!prunedDescendants[n.id];
        var isPrChild = isPr && !isPrRoot;
        var isBest = !!(bestCandId && n.candidateId === bestCandId);
        var isVisited = !!visited[n.id];

        var fill = 'var(--surface-elevated)';
        var stroke = 'var(--c-border)';
        var txtColor = 'var(--ink-secondary)';
        var sw = '2';

        if (isPrRoot) {
          fill = 'var(--c-cut-soft)';
          stroke = 'var(--c-cut)';
          txtColor = 'var(--c-cut)';
          sw = '3';
        } else if (isPrChild) {
          fill = 'var(--surface)';
          stroke = 'var(--c-neutral)';
          txtColor = 'var(--c-neutral)';
          sw = '1.6';
        } else if (isBest) {
          fill = 'var(--c-warn-soft)';
          stroke = 'var(--c-warn)';
          txtColor = 'var(--c-warn-ink)';
          sw = '3';
        } else if (isFocus) {
          fill = 'var(--c-v2)';
          stroke = 'var(--c-v2)';
          txtColor = 'var(--cobalt-ink)';
          sw = '3';
        } else if (isVisited) {
          fill = 'var(--c-ok-soft)';
          stroke = 'var(--c-ok)';
          txtColor = 'var(--ink-primary)';
          sw = '2.2';
        }

        rec.circle.setAttribute('fill', fill);
        rec.circle.setAttribute('stroke', stroke);
        rec.circle.setAttribute('stroke-width', sw);
        rec.txt.setAttribute('fill', txtColor);

        if (isPrChild) {
          var sx = rec.x;
          var sy = rec.y;
          rec.g.setAttribute('opacity', '0.32');
          rec.g.setAttribute('transform', 'translate(' + sx.toFixed(1) + ',' + sy.toFixed(1) + ') scale(0.82) translate(' + (-sx).toFixed(1) + ',' + (-sy).toFixed(1) + ')');
        } else {
          rec.g.setAttribute('opacity', '1');
          rec.g.removeAttribute('transform');
        }

        if (isPrRoot) {
          rec.badge.textContent = '✂';
          rec.badge.setAttribute('fill', 'var(--c-cut)');
          rec.badge.setAttribute('opacity', '1');
        } else if (isBest) {
          rec.badge.textContent = '★';
          rec.badge.setAttribute('fill', 'var(--c-warn)');
          rec.badge.setAttribute('opacity', '1');
        } else {
          rec.badge.setAttribute('opacity', '0');
        }
      });

      // 3. Focus halo + callout
      if (focusId && nodeEls[focusId]) {
        var fp = nodeEls[focusId];
        var isPruneFrame = f.phase === 'prune';
        var ringColor = isPruneFrame ? 'var(--c-cut)' : (f.phase === 'result' || f.step === 7) ? 'var(--c-ok)' : 'var(--c-v2)';
        focusRing.setAttribute('cx', fp.x.toFixed(1));
        focusRing.setAttribute('cy', fp.y.toFixed(1));
        focusRing.setAttribute('r', String(fp.r + 8));
        focusRing.setAttribute('stroke', ringColor);
        focusRing.setAttribute('opacity', '1');

        var dishText;
        var subText;
        if (focusId === 'n27') {
          dishText = '川湘小厨（分支 3 个组合）';
        } else if (focusId === 'n1') {
          dishText = '武汉热干面窗口';
        } else {
          var fOffers = (f.highlight && f.highlight.offerIds) || (nodeMap[focusId] && nodeMap[focusId].offerIds) || [];
          dishText = formatOffers(fOffers);
        }

        if (isPruneFrame && f.bounds && f.currentBest) {
          subText = '剪枝：' + fmtNum(f.bounds.deviationLowerBoundBp) + ' > ' + fmtNum(f.currentBest.deviationBp);
        } else if (f.phase === 'result' && f.currentBest) {
          dishText = formatOffers(f.currentBest.offerIds);
          subText = '最优解 c18 · ' + fmtYuan(f.currentBest.priceCents) + ' · 偏差 ' + fmtNum(f.currentBest.deviationBp) + ' bp';
        } else if (f.bounds && f.bounds.deviationLowerBoundBp != null) {
          subText = (f.highlight && f.highlight.candidateId ? f.highlight.candidateId + ' · ' : focusId + ' · ') +
            '乐观下界 ' + fmtNum(f.bounds.deviationLowerBoundBp) + ' bp';
        } else {
          subText = focusId;
        }

        calloutTitle.textContent = dishText;
        calloutSub.textContent = subText;
        calloutSub.setAttribute('fill', ringColor);
        calloutRect.setAttribute('stroke', ringColor);

        var estW = Math.max(260, Math.min(460, Math.max(dishText.length * 22, subText.length * 14) + 42));
        calloutRect.setAttribute('width', String(estW));

        var bx = Math.max(12, Math.min(W - estW - 12, fp.x - estW / 2));
        var placeAbove = fp.y > 420;
        var by = placeAbove ? (fp.y - fp.r - 82) : (fp.y + fp.r + 16);
        calloutG.setAttribute('transform', 'translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ')');
        calloutG.setAttribute('opacity', '1');
      } else {
        focusRing.setAttribute('opacity', '0');
        calloutG.setAttribute('opacity', '0');
      }

      // 4. Right spotlight panel
      elCounter.textContent = String(f.step).padStart(2, '0') + ' / ' + String(frames.length).padStart(2, '0');
      var pm = phaseMap[f.phase] || { label: f.phase, tone: 'tone-neutral' };
      elPhase.textContent = pm.label;
      elPhase.className = 'tag ' + pm.tone;

      elKeyPills.forEach(function (pill) {
        var st = Number(pill.getAttribute('data-step'));
        pill.classList.toggle('is-active', st === f.step);
      });

      var isPruneNow = f.phase === 'prune';
      var isBestNow = f.step === 7 || f.phase === 'result';
      elVerdict.classList.toggle('is-prune', isPruneNow);
      elVerdict.classList.toggle('is-best', !isPruneNow && isBestNow);
      elIneq.classList.toggle('text-apple-emerald', !isPruneNow && isBestNow);

      if (isPruneNow && f.bounds && f.currentBest) {
        elVerdictKicker.textContent = '触发剪枝 · 乐观下界高于已知最优解';
        elIneq.textContent = fmtNum(f.bounds.deviationLowerBoundBp) + ' > ' + fmtNum(f.currentBest.deviationBp);
        elVerdictSub.textContent = pruneHeadline(f, focusId);
      } else if (f.step === 7 && f.currentBest) {
        elVerdictKicker.textContent = '首次获得全局最优解 · 节点 n6';
        elIneq.textContent = fmtNum(f.currentBest.deviationBp) + ' bp';
        elVerdictSub.textContent = '记录最优解 c18：鸡蛋汤 + 烧麦 + 热干面（17 元 / 1,049 大卡）';
      } else if (f.phase === 'result' && f.currentBest) {
        elVerdictKicker.textContent = '搜索收敛 · 确认全局最优解';
        elIneq.textContent = fmtNum(f.currentBest.deviationBp) + ' bp';
        elVerdictSub.textContent = '最终确认 c18 · 全程跳过 7 个不可能更优的组合';
      } else if (f.bounds && f.bounds.deviationLowerBoundBp != null) {
        var bestStr = f.currentBest ? ('（当前最优 ' + fmtNum(f.currentBest.deviationBp) + ' bp）') : '（尚未获得可行解）';
        elVerdictKicker.textContent = '乐观下界检查 · 继续展开';
        elIneq.textContent = fmtNum(f.bounds.deviationLowerBoundBp) + ' bp';
        elVerdictSub.textContent = '乐观下界未超过当前最优解，继续向下搜索' + bestStr;
      } else {
        elVerdictKicker.textContent = '乐观下界判定 · 8 道菜 30 节点';
        elIneq.textContent = '先确定最优解';
        elVerdictSub.textContent = '点击「下一关键帧」，先看 #7 如何找到 5,932 bp 最优解';
      }

      if (f.currentBest) {
        elBestId.textContent = f.currentBest.candidateId || '—';
        elBestDishes.textContent = formatOffers(f.currentBest.offerIds);
        elBestMetrics.textContent =
          fmtYuan(f.currentBest.priceCents) + ' · ' +
          fmtNum(f.currentBest.energyKcal) + ' 大卡 · 偏差 ' +
          fmtNum(f.currentBest.deviationBp) + ' bp';
      } else {
        elBestId.textContent = '暂无';
        elBestDishes.textContent = '尚未形成完整午餐';
        elBestMetrics.textContent = '先沿首条路径寻找初始最优解';
      }

      elPrefix.textContent = formatOffers((f.highlight && f.highlight.offerIds) || f.offerIds || []);
      elNarration.textContent = humanizeNarration(f, focusId);
      elPrunedStep.textContent = String(Array.isArray(f.pruned) ? f.pruned.length : 0);
      elPrunedTotal.textContent = String(Object.keys(prunedCands).length);

      elPrev.disabled = state.idx <= 0;
      elNext.disabled = state.idx >= frames.length - 1;

      updateEvidenceGauges(f, focusId);

      // 5. Keynote moment triggers on interactive navigation
      if (isInteractive) {
        if (f.step === 7 && nodeEls.n6) {
          var champPt = svgPointToContainer(svg, elSvgWrap, nodeEls.n6.x, nodeEls.n6.y);
          if (champPt) safeBurstRing(elSvgWrap, champPt.x, champPt.y, 'var(--c-ok)');
          popInequality();
          safeFlashLift(elVerdict);
          safeFlashLift(elBestStrip);
        } else if (isPruneNow && focusId) {
          animateLaserSlash(focusId);
          popInequality();
          safeFlashLift(elVerdict);
        } else if (f.phase === 'result' && nodeEls.n6) {
          var endPt = svgPointToContainer(svg, elSvgWrap, nodeEls.n6.x, nodeEls.n6.y);
          if (endPt) safeBurstRing(elSvgWrap, endPt.x, endPt.y, 'var(--c-ok)');
          safeFlashLift(elVerdict);
        }
      }
    }

    function jumpToStep(stepNum) {
      var idx = frames.findIndex(function (fr) { return fr.step === stepNum; });
      if (idx >= 0) {
        state.idx = idx;
        render(true);
      }
    }

    if (elNextKey) {
      elNextKey.addEventListener('click', function () {
        var curStep = frames[state.idx] ? frames[state.idx].step : 0;
        var nextKey = KEY_STEPS.find(function (st) { return st > curStep; });
        jumpToStep(nextKey !== undefined ? nextKey : KEY_STEPS[0]);
      });
    }
    if (elPrev) {
      elPrev.addEventListener('click', function () {
        if (state.idx > 0) { state.idx -= 1; render(true); }
      });
    }
    if (elNext) {
      elNext.addEventListener('click', function () {
        if (state.idx < frames.length - 1) { state.idx += 1; render(true); }
      });
    }
    if (elReset) {
      elReset.addEventListener('click', function () {
        state.idx = 0;
        render(false);
        var api = deckApi();
        if (typeof api.drawSvgPaths === 'function') api.drawSvgPaths(elSvgWrap);
      });
    }
    elKeyPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        jumpToStep(Number(pill.getAttribute('data-step')));
      });
    });

    render(false);
  }

  /* =========================================================
     SLIDE 07: 28-Candidate Pareto Scatter + Frontier Draw + Jump Arc
     ========================================================= */
  function initSlide07(data) {
    var root = document.getElementById('slide-07');
    if (!root) return;

    var aa = (data && data.algoAnimation) || {};
    var cands = Array.isArray(aa.candidates) ? aa.candidates : [];
    var offers = Array.isArray(aa.subsetOffers) ? aa.subsetOffers : [];
    var offerName = {};
    offers.forEach(function (o) { offerName[o.offerId] = o.dishName || o.offerId; });

    var winNames = {
      'w-wuhan-hotdry-noodles': '武汉热干面',
      'w-chuanxiang-xiaochu': '川湘小厨'
    };

    var svgWrap = document.getElementById('s07-pareto-svg');
    var elHoverStrip = document.getElementById('s07-hover-strip');
    var elHoverMain = document.getElementById('s07-hover-main');
    var elHoverNote = document.getElementById('s07-hover-note');
    var defaultMainHtml = elHoverMain ? elHoverMain.innerHTML : '';
    var defaultNoteText = elHoverNote ? elHoverNote.textContent : '';

    if (svgWrap && cands.length) {
      var W = 990;
      var H = 500;
      var padL = 96;
      var padR = 34;
      var padT = 36;
      var padB = 64;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;

      var minP = 2;
      var maxP = 23.5;
      var minD = 4200;
      var maxD = 9800;

      function xOf(cents) {
        var yuan = cents / 100;
        return padL + ((yuan - minP) / (maxP - minP)) * plotW;
      }
      function yOf(bp) {
        return padT + plotH - ((bp - minD) / (maxD - minD)) * plotH;
      }

      var sorted = cands.slice().sort(function (a, b) {
        return (a.priceCents - b.priceCents) || (a.deviationBp - b.deviationBp);
      });
      var frontierAll = [];
      var bestDev = Infinity;
      sorted.forEach(function (c) {
        if (c.deviationBp < bestDev) {
          bestDev = c.deviationBp;
          frontierAll.push(c);
        }
      });
      var frontierIn = frontierAll.filter(function (c) { return !c.overBudget; });
      var frontierOut = frontierAll.filter(function (c) { return c.overBudget; });
      var frontierSet = {};
      frontierAll.forEach(function (c) { frontierSet[c.id] = true; });

      svgWrap.textContent = '';
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid meet' });

      // Defs for jump arrow marker & emerald/cobalt accent
      var defs = svgEl('defs');
      var marker = svgEl('marker', {
        id: 's07JumpArrow',
        viewBox: '0 0 12 12',
        refX: '9',
        refY: '6',
        markerWidth: '8',
        markerHeight: '8',
        orient: 'auto'
      });
      marker.appendChild(svgEl('path', { d: 'M1,2 L10,6 L1,10 Z', fill: 'var(--c-ok)' }));
      defs.appendChild(marker);
      svg.appendChild(defs);

      // Over-budget shaded zone (> ¥18)
      var xBudget = xOf(1800);
      svg.appendChild(svgEl('rect', {
        x: xBudget.toFixed(1),
        y: padT,
        width: (W - padR - xBudget).toFixed(1),
        height: plotH,
        rx: '8',
        fill: 'var(--c-cut-soft)',
        opacity: '0.45'
      }));

      // Horizontal grid lines
      [4500, 6000, 7500, 9000].forEach(function (dv) {
        var y = yOf(dv);
        svg.appendChild(svgEl('line', {
          x1: padL, y1: y.toFixed(1), x2: W - padR, y2: y.toFixed(1),
          stroke: 'var(--c-border)', 'stroke-dasharray': '4 5', 'stroke-width': '1.2'
        }));
        var t = svgEl('text', {
          x: padL - 12, y: (y + 7).toFixed(1),
          'text-anchor': 'end', 'font-size': '20', 'font-family': 'var(--font-mono)',
          'font-weight': '600', fill: 'var(--ink-secondary)'
        });
        t.textContent = fmtNum(dv);
        svg.appendChild(t);
      });

      // Vertical grid ticks
      [4, 8, 12, 16, 18, 22].forEach(function (yv) {
        var x = xOf(yv * 100);
        if (yv !== 18) {
          svg.appendChild(svgEl('line', {
            x1: x.toFixed(1), y1: padT, x2: x.toFixed(1), y2: padT + plotH,
            stroke: 'var(--c-border)', 'stroke-dasharray': '4 5', 'stroke-width': '1'
          }));
        }
        var t = svgEl('text', {
          x: x.toFixed(1), y: (padT + plotH + 28).toFixed(1),
          'text-anchor': 'middle', 'font-size': '20', 'font-family': 'var(--font-mono)',
          'font-weight': yv === 18 ? '800' : '600',
          fill: yv === 18 ? 'var(--c-warn-ink)' : 'var(--ink-secondary)'
        });
        t.textContent = '¥' + yv;
        svg.appendChild(t);
      });

      var xAxisLbl = svgEl('text', {
        x: (padL + plotW / 2).toFixed(1), y: (H - 8).toFixed(1),
        'text-anchor': 'middle', 'font-size': '20', 'font-weight': '700', fill: 'var(--ink-secondary)'
      });
      xAxisLbl.textContent = '单餐价格 (¥)  →';
      svg.appendChild(xAxisLbl);

      var yAxisLbl = svgEl('text', {
        x: 16, y: 24, 'font-size': '20', 'font-weight': '700', fill: 'var(--ink-secondary)'
      });
      yAxisLbl.textContent = '营养偏差 (bp，越低越准)';
      svg.appendChild(yAxisLbl);

      // Budget ¥18 line
      svg.appendChild(svgEl('line', {
        x1: xBudget.toFixed(1), y1: padT - 4, x2: xBudget.toFixed(1), y2: padT + plotH,
        stroke: 'var(--c-warn)', 'stroke-width': '3', 'stroke-dasharray': '8 6'
      }));
      var budLbl = svgEl('text', {
        x: (xBudget - 10).toFixed(1), y: (padT + 22).toFixed(1),
        'text-anchor': 'end', 'font-size': '20', 'font-weight': '800', fill: 'var(--c-warn-ink)'
      });
      budLbl.textContent = '¥18 预算上限';
      svg.appendChild(budLbl);

      var overLbl = svgEl('text', {
        x: (xBudget + 12).toFixed(1), y: (padT + 22).toFixed(1),
        'font-size': '20', 'font-weight': '700', fill: 'var(--c-cut)'
      });
      overLbl.textContent = '超预算 (5)';
      svg.appendChild(overLbl);

      // 2D Pareto frontier polyline — live drawn on slide enter via data-draw
      if (frontierIn.length > 1) {
        svg.appendChild(svgEl('polyline', {
          'data-draw': '',
          'data-draw-delay': '160',
          'data-draw-dur': '880',
          fill: 'none',
          stroke: 'var(--c-v2)',
          'stroke-width': '3.5',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          opacity: '0.88',
          points: frontierIn.map(function (c) { return xOf(c.priceCents).toFixed(1) + ',' + yOf(c.deviationBp).toFixed(1); }).join(' ')
        }));
      }
      if (frontierIn.length && frontierOut.length) {
        var tail = [frontierIn[frontierIn.length - 1]].concat(frontierOut);
        svg.appendChild(svgEl('polyline', {
          fill: 'none',
          stroke: 'var(--c-neutral)',
          'stroke-width': '2.2',
          'stroke-dasharray': '6 5',
          opacity: '0.62',
          points: tail.map(function (c) { return xOf(c.priceCents).toFixed(1) + ',' + yOf(c.deviationBp).toFixed(1); }).join(' ')
        }));
      }

      // Smooth highlight jump arc from Greedy 16¥ (c14) to Optimal 17¥ (c18)
      var c14 = cands.find(function (c) { return c.id === 'c14'; });
      var c18 = cands.find(function (c) { return c.id === 'c18'; });
      if (c14 && c18) {
        var x14 = xOf(c14.priceCents);
        var y14 = yOf(c14.deviationBp);
        var x18 = xOf(c18.priceCents);
        var y18 = yOf(c18.deviationBp);

        // Gently curved arc looping slightly right/down for clear legibility
        var ctrlX = x18 + 38;
        var ctrlY = (y14 + y18) / 2 - 6;
        svg.appendChild(svgEl('path', {
          'data-draw': '',
          'data-draw-delay': '640',
          'data-draw-dur': '620',
          d: 'M ' + (x14 + 9).toFixed(1) + ' ' + (y14 + 4).toFixed(1) +
            ' Q ' + ctrlX.toFixed(1) + ' ' + ctrlY.toFixed(1) +
            ' ' + (x18 + 8).toFixed(1) + ' ' + (y18 - 10).toFixed(1),
          fill: 'none',
          stroke: 'var(--c-ok)',
          'stroke-width': '3.6',
          'stroke-linecap': 'round',
          'marker-end': 'url(#s07JumpArrow)'
        }));
      }

      // Draw all 28 candidates (non-hero first so c14 & c18 sit on top)
      var ordered = cands.slice().sort(function (a, b) {
        var pa = (a.id === 'c18' || a.id === 'c14') ? 1 : 0;
        var pb = (b.id === 'c18' || b.id === 'c14') ? 1 : 0;
        return pa - pb;
      });

      var activePtEl = null;

      ordered.forEach(function (c) {
        var cx = xOf(c.priceCents);
        var cy = yOf(c.deviationBp);
        var isC18 = c.id === 'c18';
        var isC14 = c.id === 'c14';
        var isFront = !!frontierSet[c.id];

        var r = isC18 ? 12 : isC14 ? 11 : (isFront ? 7.5 : 6);
        var fill = isC18 ? 'var(--c-v2)'
          : isC14 ? 'var(--c-warn)'
            : c.overBudget ? 'var(--c-cut-soft)'
              : isFront ? 'var(--c-v2-soft)' : 'var(--c-neutral-soft)';
        var stroke = isC18 ? 'var(--c-v2)'
          : isC14 ? 'var(--c-warn)'
            : c.overBudget ? 'var(--c-cut)'
              : isFront ? 'var(--c-v2)' : 'var(--c-neutral)';

        var g = svgEl('g', { class: 's07-pt', tabindex: '0', role: 'button', 'aria-label': c.id });
        if (isC18 || isC14) {
          g.appendChild(svgEl('circle', {
            class: 's07-pt-halo',
            cx: cx.toFixed(1), cy: cy.toFixed(1), r: String(r + 7),
            fill: 'none', stroke: stroke, 'stroke-width': '2.4', opacity: '0.55'
          }));
        }
        g.appendChild(svgEl('circle', {
          class: 's07-pt-core',
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: String(r),
          fill: fill, stroke: stroke, 'stroke-width': (isC18 || isC14) ? '3' : '2'
        }));
        g.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '17', fill: 'transparent'
        }));

        function showCand(triggerLift) {
          if (!elHoverMain || !elHoverNote) return;
          if (activePtEl && activePtEl !== g) activePtEl.classList.remove('is-active');
          activePtEl = g;
          g.classList.add('is-active');

          var dishes = (c.offerIds || []).map(function (id) { return offerName[id] || id; }).join(' + ');
          var wName = winNames[c.windowId] || c.windowId;
          var tag = isC18 ? '（动态规划与分支定界最优解）' : isC14 ? '（贪心方案）' : c.overBudget ? '（超出 ¥18 预算）' : '';
          elHoverMain.innerHTML =
            '<strong class="mono text-v2">' + esc(c.id) + '</strong> ' + esc(dishes) +
            ' <span class="text-muted">' + esc(tag) + '</span>';
          elHoverNote.textContent =
            wName + ' · ' + fmtYuan(c.priceCents) + ' · ' +
            fmtNum(c.nutrition && c.nutrition.energyKcal) + ' 大卡 · 营养偏差 ' +
            fmtNum(c.deviationBp) + ' bp' + (isFront ? ' · 位于最优前沿' : '');
          if (triggerLift) safeFlashLift(elHoverStrip);
        }

        function resetCand() {
          if (!elHoverMain || !elHoverNote) return;
          g.classList.remove('is-active');
          if (activePtEl === g) activePtEl = null;
          elHoverMain.innerHTML = defaultMainHtml;
          elHoverNote.textContent = defaultNoteText;
        }

        g.addEventListener('mouseenter', function () { showCand(true); });
        g.addEventListener('focus', function () { showCand(true); });
        g.addEventListener('click', function () {
          showCand(true);
          var pt = svgPointToContainer(svg, svgWrap, cx, cy);
          if (pt) safeBurstRing(svgWrap, pt.x, pt.y, isC18 ? 'var(--c-v2)' : isC14 ? 'var(--c-warn)' : 'var(--c-ok)');
        });
        g.addEventListener('mouseleave', resetCand);
        g.addEventListener('blur', resetCand);

        svg.appendChild(g);
      });

      // Callouts for c14 (Greedy) vs c18 (Optimal) and +¥1 -> -340 badge
      if (c14 && c18) {
        var x14c = xOf(c14.priceCents);
        var y14c = yOf(c14.deviationBp);
        var x18c = xOf(c18.priceCents);
        var y18c = yOf(c18.deviationBp);

        svg.appendChild(svgEl('line', {
          x1: (x14c - 6).toFixed(1), y1: (y14c - 14).toFixed(1),
          x2: (x14c - 44).toFixed(1), y2: (y14c - 104).toFixed(1),
          stroke: 'var(--c-warn)', 'stroke-width': '2.2'
        }));
        var t14 = svgEl('text', {
          x: (x14c - 44).toFixed(1), y: (y14c - 112).toFixed(1),
          'text-anchor': 'middle', 'font-size': '20', 'font-weight': '800', fill: 'var(--c-warn-ink)'
        });
        t14.textContent = '贪心 16 元 (c14 · 6,272)';
        svg.appendChild(t14);

        svg.appendChild(svgEl('line', {
          x1: (x18c - 10).toFixed(1), y1: (y18c + 12).toFixed(1),
          x2: (x18c - 54).toFixed(1), y2: (y18c + 52).toFixed(1),
          stroke: 'var(--c-v2)', 'stroke-width': '2.4'
        }));
        var t18 = svgEl('text', {
          x: (x18c - 60).toFixed(1), y: (y18c + 60).toFixed(1),
          'text-anchor': 'end', 'font-size': '21', 'font-weight': '800', fill: 'var(--c-v2)'
        });
        t18.textContent = '最优 17 元 (c18 · 5,932)';
        svg.appendChild(t18);

        var badgeX = x14c - 270;
        var badgeY = y18c + 78;
        svg.appendChild(svgEl('rect', {
          x: badgeX.toFixed(1), y: badgeY.toFixed(1), width: '276', height: '40', rx: '10',
          fill: 'var(--c-ok-soft)', stroke: 'var(--c-ok)', 'stroke-width': '2'
        }));
        var tDelta = svgEl('text', {
          x: (badgeX + 138).toFixed(1), y: (badgeY + 27).toFixed(1),
          'text-anchor': 'middle', 'font-size': '20', 'font-weight': '800', fill: 'var(--c-ok)'
        });
        tDelta.textContent = '+¥1 → 偏差减少 340 bp';
        svg.appendChild(tDelta);
      }

      svgWrap.appendChild(svg);
    }

    // Fill evidence drawer cells
    var suites = (data && data.metricsComparison && data.metricsComparison.v2 && data.metricsComparison.v2.suites) || {};
    var real3 = suites.west1_real_3algo || {};
    function fillEvCell(id, key, unit) {
      var el = document.getElementById(id);
      var item = real3[key];
      if (!el || !item || !item.wasmStats || !item.result) return;
      var cnt = unit === 'states' ? item.result.statesEvaluated : item.result.nodesEvaluated;
      el.textContent = item.wasmStats.medianMs.toFixed(3) + ' ms · ' +
        fmtNum(cnt) + (unit === 'states' ? ' 状态' : ' 节点') + ' · ' +
        fmtYuan(item.result.topPlanPriceCents) + ' / ' + fmtNum(item.result.topPlanDeviationBp) + ' bp';
    }
    fillEvCell('s07-ev-greedy', 'greedy', 'nodes');
    fillEvCell('s07-ev-dp', 'dp', 'states');
    fillEvCell('s07-ev-bnb', 'branchAndBound', 'nodes');
  }

  /* =========================================================
     SLIDE 08: Performance Benchmark — Log Bar Chart + Elastic Growth
     ========================================================= */
  function initSlide08(data) {
    var root = document.getElementById('slide-08');
    if (!root) return;
    var mc = (data && data.metricsComparison) || {};
    var dpAlg = (mc.algorithms && mc.algorithms.dp) || {};
    var v1Std = dpAlg.v1 || {};
    var v2Std = dpAlg.v2 || {};

    var stdSpeedup = 36.6;
    if (v1Std.wasmStats && v2Std.wasmStats && v2Std.wasmStats.medianMs > 0) {
      stdSpeedup = v1Std.wasmStats.medianMs / v2Std.wasmStats.medianMs;
      var elV1 = document.getElementById('s08-std-v1');
      var elV2 = document.getElementById('s08-std-v2');
      if (elV1) elV1.textContent = v1Std.wasmStats.medianMs.toFixed(3) + ' ms';
      if (elV2) elV2.textContent = v2Std.wasmStats.medianMs.toFixed(3) + ' ms';
    }

    var ladder = mc.dpLadder || {};
    var tierKeys = ['s32', 's128', 's256', 's512'];
    var tierPlainLabel = { s32: 's32 档', s128: 's128 档', s256: 's256 档', s512: 's512 档' };
    var tiers = tierKeys.filter(function (k) { return ladder[k] && ladder[k].v1 && ladder[k].v2; }).map(function (k) {
      var item = ladder[k];
      var v1Ms = item.v1.wasmStats.medianMs;
      var v2Ms = item.v2.wasmStats.medianMs;
      return {
        key: k,
        plain: tierPlainLabel[k] || k,
        limit: (item.v2.config && item.v2.config.maxDpStates) || k.slice(1),
        n: item.v2.wasmStats.count,
        v1Ms: v1Ms,
        v2Ms: v2Ms,
        speedup: v2Ms > 0 ? v1Ms / v2Ms : 0,
        v1Pages: item.v1.peakMemoryPages,
        v2Pages: item.v2.peakMemoryPages,
        states: item.v2.result ? item.v2.result.statesEvaluated : null,
        priceCents: item.v2.result ? item.v2.result.topPlanPriceCents : null,
        devBp: item.v2.result ? item.v2.result.topPlanDeviationBp : null,
        status: item.v2.result ? item.v2.result.status : 'OkPartial'
      };
    });

    var peakTier = tiers.find(function (t) { return t.key === 's512'; });
    var peakSpeedup = peakTier ? peakTier.speedup : 110.4;

    var elStdSp = document.getElementById('s08-std-speedup');
    var elPeakSp = document.getElementById('s08-peak-speedup');
    if (elStdSp) elStdSp.textContent = stdSpeedup.toFixed(1) + '×';
    if (elPeakSp) elPeakSp.textContent = peakSpeedup.toFixed(1) + '×';

    function runHeroRoll() {
      var api = deckApi();
      if (typeof api.animateNumber === 'function') {
        if (elStdSp) api.animateNumber(elStdSp, 0, Number(stdSpeedup.toFixed(1)), { duration: 400, decimals: 1, suffix: '×' });
        if (elPeakSp) api.animateNumber(elPeakSp, 0, Number(peakSpeedup.toFixed(1)), { duration: 440, decimals: 1, suffix: '×' });
      }
    }

    var activeTierKey = 's512';
    var chartWrap = document.getElementById('s08-chart-wrap');
    var detailWrap = document.getElementById('s08-tier-detail');
    var tabBtns = root.querySelectorAll('#s08-tier-tabs .s08-tier-btn');

    function renderLadder(isUserSwitch) {
      if (!tiers.length || !chartWrap) return;
      var W = 1080;
      var H = 326;
      var padL = 156; // Generous left margin so "10,000 ms" is never clipped
      var padR = 26;
      var padT = 44;
      var padB = 48;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;
      var yBase = padT + plotH;
      var minLog = Math.log10(2);
      var maxLog = Math.log10(42000);

      function yFor(ms) {
        var lg = Math.log10(Math.max(2, ms));
        var norm = (lg - minLog) / (maxLog - minLog);
        return yBase - norm * plotH;
      }

      var svg = [
        '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet">',
        '<defs>',
        '<linearGradient id="s08GradV1" x1="0" y1="0" x2="0" y2="1">',
        '<stop offset="0%" stop-color="var(--c-cut)" stop-opacity="0.95" />',
        '<stop offset="100%" stop-color="var(--c-cut)" stop-opacity="0.62" />',
        '</linearGradient>',
        '<linearGradient id="s08GradV2" x1="0" y1="0" x2="0" y2="1">',
        '<stop offset="0%" stop-color="var(--c-v2)" stop-opacity="1" />',
        '<stop offset="100%" stop-color="var(--c-v2)" stop-opacity="0.68" />',
        '</linearGradient>',
        '</defs>'
      ];

      // Horizontal log grid lines & never-clipped Y labels
      [10, 100, 1000, 10000].forEach(function (tv) {
        var y = yFor(tv);
        svg.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--c-border)" stroke-dasharray="4 5" stroke-width="1.2" />');
        svg.push('<text x="' + (padL - 14) + '" y="' + (y + 7).toFixed(1) + '" text-anchor="end" font-size="20" font-family="var(--font-mono)" font-weight="700" fill="var(--ink-secondary)">' + fmtNum(tv) + ' ms</text>');
      });
      svg.push('<line x1="' + padL + '" y1="' + yBase.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yBase.toFixed(1) + '" stroke="var(--c-border)" stroke-width="1.8" />');

      var colW = plotW / tiers.length;
      var barW = 54;
      var barGap = 14;

      tiers.forEach(function (t, i) {
        var cx = padL + colW * (i + 0.5);
        var y1 = yFor(t.v1Ms);
        var y2 = yFor(t.v2Ms);
        var h1 = Math.max(8, yBase - y1);
        var h2 = Math.max(8, yBase - y2);
        var x1 = cx - barGap / 2 - barW;
        var x2 = cx + barGap / 2;
        var isSel = t.key === activeTierKey;
        var delayBase = i * 70;

        svg.push('<g class="s08-col-hit" data-tier="' + esc(t.key) + '">');
        svg.push(
          '<rect x="' + (padL + colW * i + 10).toFixed(1) + '" y="' + (padT - 8) + '" width="' + (colW - 20).toFixed(1) + '" height="' + (plotH + 14) +
          '" rx="14" fill="' + (isSel ? 'var(--c-v2-soft)' : 'transparent') + '" stroke="' + (isSel ? 'var(--c-v2)' : 'transparent') + '" stroke-width="2" />'
        );

        // v1 bar
        svg.push(
          '<rect class="s08-bar-rect" data-bar-h="" data-bar-delay="' + delayBase + '" data-bar-dur="540" ' +
          'x="' + x1.toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + barW + '" height="' + h1.toFixed(1) +
          '" rx="8" fill="url(#s08GradV1)" opacity="' + (isSel ? '1' : '0.78') + '" />'
        );
        // v2 bar
        svg.push(
          '<rect class="s08-bar-rect" data-bar-h="" data-bar-delay="' + (delayBase + 90) + '" data-bar-dur="560" ' +
          'x="' + x2.toFixed(1) + '" y="' + y2.toFixed(1) + '" width="' + barW + '" height="' + h2.toFixed(1) +
          '" rx="8" fill="url(#s08GradV2)" opacity="' + (isSel ? '1' : '0.84') + '" />'
        );

        // Value readouts above bars (>= 20px)
        var v1Short = t.v1Ms >= 1000 ? (t.v1Ms / 1000).toFixed(1) + 's' : Math.round(t.v1Ms) + 'ms';
        var v2Short = t.v2Ms >= 100 ? Math.round(t.v2Ms) + 'ms' : t.v2Ms.toFixed(1) + 'ms';
        svg.push('<text x="' + (x1 + barW / 2).toFixed(1) + '" y="' + (y1 - 8).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-cut)">' + v1Short + '</text>');
        svg.push('<text x="' + (x2 + barW / 2).toFixed(1) + '" y="' + (y2 - 8).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-v2)">' + v2Short + '</text>');

        // Speedup badge above v2 bar
        var badgeY = Math.min(y1 - 44, y2 - 48);
        badgeY = Math.max(padT - 2, Math.min(y2 - 58, y1 + 14));
        if (y2 - y1 > 70) {
          svg.push(
            '<rect x="' + (x2 - 8).toFixed(1) + '" y="' + (y2 - 64).toFixed(1) + '" width="82" height="30" rx="8" fill="var(--surface-elevated)" stroke="' + (isSel ? 'var(--c-v2)' : 'var(--c-border)') + '" stroke-width="1.8" />' +
            '<text x="' + (x2 + 33).toFixed(1) + '" y="' + (y2 - 42).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-v2)">' + t.speedup.toFixed(1) + '×</text>'
          );
        }

        // X axis tier label
        svg.push('<text x="' + cx.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="20" font-weight="' + (isSel ? '800' : '700') + '" fill="' + (isSel ? 'var(--c-v2)' : 'var(--ink-primary)') + '">' + esc(t.plain) + ' (n=' + t.n + ')</text>');
        svg.push('</g>');
      });

      // Top legend
      svg.push('<rect x="' + (padL + 6) + '" y="8" width="16" height="12" rx="4" fill="var(--c-cut)" />');
      svg.push('<text x="' + (padL + 30) + '" y="21" font-size="20" font-weight="700" fill="var(--c-cut)">v1.0 旧版（线性扫描）</text>');
      svg.push('<rect x="' + (padL + 266) + '" y="8" width="16" height="12" rx="4" fill="var(--c-v2)" />');
      svg.push('<text x="' + (padL + 290) + '" y="21" font-size="20" font-weight="700" fill="var(--c-v2)">v2.0 新版（哈希桶链）</text>');
      svg.push('</svg>');

      chartWrap.innerHTML = svg.join('');

      chartWrap.querySelectorAll('.s08-col-hit').forEach(function (g) {
        g.addEventListener('click', function () {
          activeTierKey = g.getAttribute('data-tier');
          syncTabs();
          renderLadder(true);
        });
      });

      var cur = tiers.find(function (t) { return t.key === activeTierKey; }) || tiers[tiers.length - 1];
      if (cur && detailWrap) {
        var pageDelta = cur.v2Pages - cur.v1Pages;
        var isTradeoff = pageDelta > 0;
        var memHeadline = cur.v1Pages + ' → ' + cur.v2Pages + ' 页';
        var memSub = isTradeoff
          ? ('仅此档多占 ' + pageDelta + ' 页内存，属于以空间换时间，换取 ' + cur.speedup.toFixed(1) + ' 倍提速')
          : ('峰值内存减少 ' + Math.abs(pageDelta) + ' 页（原地复用减少拷贝，同时提速 ' + cur.speedup.toFixed(1) + ' 倍）');

        detailWrap.innerHTML =
          '<div class="s08-td-row">' +
          '<span class="s08-td-k">当前档位 · 预算 50 元 · 独立实例</span>' +
          '<strong class="s08-td-v mono">' + esc(cur.plain) + '（n = ' + cur.n + '） · 提速 ' + cur.speedup.toFixed(1) + '×</strong>' +
          '</div>' +
          '<div class="s08-td-row">' +
          '<span class="s08-td-k">实测耗时（v1.0 → v2.0）</span>' +
          '<strong class="s08-td-v mono">' + cur.v1Ms.toFixed(2) + ' → ' + cur.v2Ms.toFixed(2) + ' ms</strong>' +
          '</div>' +
          '<div class="s08-td-row">' +
          '<span class="s08-td-k">评估状态数 / 输出方案</span>' +
          '<strong class="s08-td-v mono">' + esc(fmtNum(cur.states)) + ' 状态 · ' + esc(fmtYuan(cur.priceCents)) + ' / 偏差 ' + esc(fmtNum(cur.devBp)) + ' bp</strong>' +
          '</div>' +
          '<div class="s08-td-mem ' + (isTradeoff ? 'is-tradeoff' : '') + '">' +
          '<span class="s08-td-k">内存水位对比（以空间换时间核实）</span>' +
          '<strong class="s08-td-v mono">' + esc(memHeadline) + '</strong>' +
          '<div class="s08-td-note">' + esc(memSub) + '</div>' +
          '</div>';
      }

      if (isUserSwitch) {
        var api = deckApi();
        if (typeof api.animateBars === 'function') api.animateBars(chartWrap, { duration: 480 });
        safeFlashLift(detailWrap);
      }
    }

    function syncTabs() {
      tabBtns.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-tier') === activeTierKey);
      });
    }

    tabBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        activeTierKey = b.getAttribute('data-tier');
        syncTabs();
        renderLadder(true);
      });
    });

    document.addEventListener('deck:slidechange', function (e) {
      if (e && e.detail && e.detail.slideNumber === 8) {
        runHeroRoll();
      }
    });

    renderLadder(false);

    // Live 4000-tier stress runner via offline Worker
    var s4000Btn = document.getElementById('s08-run-s4000');
    var s4000Live = document.getElementById('s08-s4000-live');
    var s4000Busy = false;
    if (s4000Btn && s4000Live) {
      s4000Btn.addEventListener('click', async function () {
        if (s4000Busy) return;
        var reqSrc = data && data.sampleRequests && data.sampleRequests.dpS4000;
        var runner = (window.__DECK_API__ && typeof window.__DECK_API__.runWasmInWorker === 'function')
          ? window.__DECK_API__.runWasmInWorker
          : (window.DeckWasm && typeof window.DeckWasm.invoke === 'function' ? window.DeckWasm.invoke : null);
        if (!reqSrc || !runner) {
          s4000Live.hidden = false;
          s4000Live.classList.add('is-err');
          s4000Live.textContent = 'WASM 桥接器未就绪，保留离线压测记录';
          return;
        }
        s4000Busy = true;
        s4000Btn.disabled = true;
        s4000Btn.textContent = 's4000 极限测试运行中…';
        try {
          var reqCopy = JSON.parse(JSON.stringify(reqSrc));
          var out = await runner('v2', 'mp_plan', reqCopy);
          s4000Live.hidden = false;
          if (out && out.ok && out.response && out.response.ok && out.response.result) {
            var r = out.response.result;
            var top = Array.isArray(r.plans) && r.plans[0] ? r.plans[0] : null;
            var dev = top && top.score ? top.score.nutritionDeviationBp : null;
            var states = r.search ? r.search.statesEvaluated : null;
            var modeLbl = out.executionMode === 'worker' ? 'Worker' : '主线程';
            s4000Live.classList.remove('is-err');
            s4000Live.textContent =
              '现场实测（' + modeLbl + '）：' + out.elapsedMs.toFixed(1) + ' ms · ' +
              fmtNum(states) + ' 状态 · 偏差 ' + fmtNum(dev) + ' bp';
            safeFlashLift(s4000Live);
          } else {
            s4000Live.classList.add('is-err');
            s4000Live.textContent = '测试异常：' + ((out && out.error) || '请检查控制台');
          }
        } catch (err) {
          s4000Live.hidden = false;
          s4000Live.classList.add('is-err');
          s4000Live.textContent = '测试异常：' + (err && err.message ? err.message : String(err));
        } finally {
          s4000Busy = false;
          s4000Btn.disabled = false;
          s4000Btn.textContent = '运行 s4000 极限测试';
        }
      });
    }
  }

  /* =========================================================
     SLIDE 09: Keynote Dual-WASM Arena — Live Run + Beam Race + Ratio Settle
     ========================================================= */
  function initSlide09(data) {
    var root = document.getElementById('slide-09');
    if (!root) return;

    var mc = (data && data.metricsComparison) || {};
    var dpAlg = (mc.algorithms && mc.algorithms.dp) || {};
    var ladder512 = (mc.dpLadder && mc.dpLadder.s512) || {};

    var elEvStd1 = document.getElementById('s09-ev-std-v1');
    var elEvStd2 = document.getElementById('s09-ev-std-v2');
    var elEvH1 = document.getElementById('s09-ev-heavy-v1');
    var elEvH2 = document.getElementById('s09-ev-heavy-v2');
    if (elEvStd1 && dpAlg.v1 && dpAlg.v1.wasmStats) elEvStd1.textContent = dpAlg.v1.wasmStats.medianMs.toFixed(3) + ' ms';
    if (elEvStd2 && dpAlg.v2 && dpAlg.v2.wasmStats) elEvStd2.textContent = dpAlg.v2.wasmStats.medianMs.toFixed(3) + ' ms';
    if (elEvH1 && ladder512.v1 && ladder512.v1.wasmStats) elEvH1.textContent = ladder512.v1.wasmStats.medianMs.toFixed(3) + ' ms';
    if (elEvH2 && ladder512.v2 && ladder512.v2.wasmStats) elEvH2.textContent = ladder512.v2.wasmStats.medianMs.toFixed(3) + ' ms';

    var SCENES = {
      std: {
        label: '常规档（¥35 · s32）',
        chip: '动态规划 · 预算 ¥35 · s32 档 · 西一 6 窗口 62 报价',
        budgetCents: 3500,
        maxDpStates: 32
      },
      heavy: {
        label: '压力档（¥50 · s512）',
        chip: '动态规划 · 预算 ¥50 · s512 档 · 压力测试（v1.0 需数秒）',
        budgetCents: 5000,
        maxDpStates: 512
      }
    };

    var activeScene = 'std';
    var running = false;
    var stopwatchRaf = 0;
    var raceRaf = 0;
    var chipTimers = [];
    var lastRun = null;

    var elExecMode = document.getElementById('s09-exec-mode');
    var elSceneBtns = root.querySelectorAll('#s09-scene-group .s09-scene-btn');
    var elReqChip = document.getElementById('s09-req-chip');
    var elRunBtn = document.getElementById('s09-run-duel');
    var elReplayBtn = document.getElementById('s09-replay-race');
    var elStageTag = document.getElementById('s09-stage-tag');
    var elStageTitle = document.getElementById('s09-stage-title');
    var elSpeedupWrap = document.getElementById('s09-speedup-wrap');
    var elSpeedupLabel = document.getElementById('s09-speedup-label');
    var elSpeedupVal = document.getElementById('s09-live-speedup');
    var elLaneV1 = document.getElementById('s09-lane-v1');
    var elLaneV2 = document.getElementById('s09-lane-v2');
    var elV1Rail = document.getElementById('s09-v1-rail');
    var elV2Rail = document.getElementById('s09-v2-rail');
    var elV1Readout = document.getElementById('s09-v1-readout');
    var elV2Readout = document.getElementById('s09-v2-readout');
    var elV1Bar = document.getElementById('s09-v1-bar');
    var elV2Bar = document.getElementById('s09-v2-bar');
    var elErrorBox = document.getElementById('s09-error-box');
    var elParitySummary = document.getElementById('s09-parity-summary');
    var elChips = root.querySelectorAll('#s09-parity-chips .s09-chip');
    var elAttribution = document.getElementById('s09-attribution');
    var elEvLive = document.getElementById('s09-ev-live');

    function setExecModeBadge(mode) {
      if (!elExecMode) return;
      if (mode === 'main-thread') {
        elExecMode.textContent = '主线程模式';
        elExecMode.className = 'tag tone-warn';
      } else {
        elExecMode.textContent = 'Worker 独立线程';
        elExecMode.className = 'tag tone-ok';
      }
    }

    if (window.__DECK_API__ && typeof window.__DECK_API__.getWasmExecutionMode === 'function') {
      setExecModeBadge(window.__DECK_API__.getWasmExecutionMode());
    }

    function stopStopwatch() {
      if (stopwatchRaf) {
        cancelAnimationFrame(stopwatchRaf);
        stopwatchRaf = 0;
      }
    }

    function stopRace() {
      if (raceRaf) {
        cancelAnimationFrame(raceRaf);
        raceRaf = 0;
      }
      chipTimers.forEach(function (tid) { clearTimeout(tid); });
      chipTimers = [];
    }

    function burstAtFinish(laneEl, railEl, color) {
      if (!laneEl || !railEl) return;
      var x = railEl.offsetLeft + railEl.offsetWidth - 10;
      var y = railEl.offsetTop + railEl.offsetHeight / 2;
      safeBurstRing(laneEl, x, y, color || 'var(--c-ok)');
    }

    function resetToStartLine() {
      stopStopwatch();
      stopRace();
      lastRun = null;
      if (elReplayBtn) elReplayBtn.hidden = true;
      if (elSpeedupWrap) elSpeedupWrap.hidden = true;
      if (elSpeedupVal) elSpeedupVal.textContent = '';
      if (elErrorBox) elErrorBox.hidden = true;
      if (elRunBtn) elRunBtn.textContent = '开始双核实测';

      if (elStageTag) {
        elStageTag.textContent = '等待运行 · 双核就绪';
        elStageTag.className = 'tag tone-neutral mono';
      }
      if (elStageTitle) {
        elStageTitle.textContent = '双核就绪（' + SCENES[activeScene].label + '）：点击「开始双核实测」，顺序运行 v1.0 与 v2.0 内核';
      }
      if (elLaneV1) elLaneV1.className = 's09-lane s09-lane--v1';
      if (elLaneV2) elLaneV2.className = 's09-lane s09-lane--v2';
      if (elV1Readout) elV1Readout.textContent = '等待运行';
      if (elV2Readout) elV2Readout.textContent = '等待运行';
      if (elV1Bar) elV1Bar.style.width = '0%';
      if (elV2Bar) elV2Bar.style.width = '0%';

      if (elParitySummary) {
        elParitySummary.textContent = '运行后逐项比对两版内核原始输出';
        elParitySummary.className = 'mono s09-parity-summary';
      }
      elChips.forEach(function (ch) {
        ch.classList.remove('is-ok', 'is-diff');
        var vEl = ch.querySelector('.s09-chip-v');
        if (vEl) vEl.textContent = '待测';
      });
      if (elAttribution) {
        elAttribution.classList.remove('is-verified');
        elAttribution.textContent = '点击后由独立 Worker 线程顺序调用 v1.0 与 v2.0 内核；运行完成后先按实测速比播放 1.6 s 对比动画，再定格为真实耗时比例条。';
      }
    }

    function startLiveStopwatch(targetEl, labelPrefix, startTs) {
      stopStopwatch();
      var base = typeof startTs === 'number' ? startTs : performance.now();
      function tick() {
        var elapsed = Math.max(0, performance.now() - base);
        if (targetEl) targetEl.textContent = labelPrefix + ' ' + elapsed.toFixed(1) + ' ms';
        stopwatchRaf = requestAnimationFrame(tick);
      }
      tick();
    }

    function extractSummary(out) {
      if (!out || !out.ok || !out.response || !out.response.ok || !out.response.result) return null;
      var r = out.response.result;
      var top = Array.isArray(r.plans) && r.plans[0] ? r.plans[0] : null;
      var score = top && top.score ? top.score : {};
      return {
        ms: Number(out.elapsedMs) || 0,
        status: r.status || '—',
        states: r.search && r.search.statesEvaluated != null ? r.search.statesEvaluated : null,
        priceCents: score.priceCents != null ? score.priceCents : null,
        devBp: score.nutritionDeviationBp != null ? score.nutritionDeviationBp : null,
        planKey: top && top.planKey ? String(top.planKey) : ''
      };
    }

    function playProportionalRace(r1, r2, speedup) {
      stopRace();
      var v1Ms = Math.max(0.001, r1.ms);
      var v2Ms = Math.max(0.001, r2.ms);
      var tMax = Math.max(v1Ms, v2Ms);
      // Dynamic winner strictly based on measured elapsedMs
      var winner = v2Ms < v1Ms * 0.99 ? 'v2' : (v1Ms < v2Ms * 0.99 ? 'v1' : 'tie');
      var ratioV1OverV2 = speedup != null ? speedup : (v1Ms / v2Ms);
      var v1SharePct = Math.max(2.2, (v1Ms / tMax) * 100);
      var v2SharePct = Math.max(2.2, (v2Ms / tMax) * 100);
      var durationMs = prefersReducedMotion() ? 0 : 1600;

      if (elStageTag) {
        if (winner === 'v2') {
          elStageTag.textContent = '本机实测 · 耗时对比 ×' + ratioV1OverV2.toFixed(1);
          elStageTag.className = 'tag tone-v2 mono';
        } else if (winner === 'v1') {
          elStageTag.textContent = '本机实测 · 耗时对比（v1 快 ' + (v2Ms / v1Ms).toFixed(1) + '×）';
          elStageTag.className = 'tag tone-warn mono';
        } else {
          elStageTag.textContent = '本机实测 · 耗时对比（耗时持平 ≤ 1%）';
          elStageTag.className = 'tag tone-neutral mono';
        }
      }
      if (elStageTitle) {
        elStageTitle.textContent = '按本机实测耗时比例播放 1.6 s 对比（v1 ' + v1Ms.toFixed(2) + ' ms 对比 v2 ' + v2Ms.toFixed(2) + ' ms）';
      }
      if (elSpeedupWrap) {
        elSpeedupWrap.hidden = false;
        if (winner === 'v2') {
          if (elSpeedupLabel) elSpeedupLabel.textContent = '本机实测提速';
          elSpeedupVal.textContent = ratioV1OverV2.toFixed(1) + '×';
        } else if (winner === 'v1') {
          if (elSpeedupLabel) elSpeedupLabel.textContent = '本机对比（v1 更快）';
          elSpeedupVal.textContent = 'v1 ' + (v2Ms / v1Ms).toFixed(1) + '×';
        } else {
          if (elSpeedupLabel) elSpeedupLabel.textContent = '本机实测持平';
          elSpeedupVal.textContent = '≈ 1.0×';
        }
      }
      if (elLaneV1) elLaneV1.className = 's09-lane s09-lane--v1 is-racing';
      if (elLaneV2) elLaneV2.className = 's09-lane s09-lane--v2 is-racing';
      if (elV1Bar) elV1Bar.style.width = '0%';
      if (elV2Bar) elV2Bar.style.width = '0%';

      var v1DoneMarked = false;
      var v2DoneMarked = false;

      function applyAt(u) {
        var simMs = u * tMax;
        var p1 = Math.min(100, (simMs / v1Ms) * 100);
        var p2 = Math.min(100, (simMs / v2Ms) * 100);
        if (elV1Bar) elV1Bar.style.width = p1.toFixed(2) + '%';
        if (elV2Bar) elV2Bar.style.width = p2.toFixed(2) + '%';

        if (p2 >= 100 && !v2DoneMarked) {
          v2DoneMarked = true;
          if (elLaneV2) {
            elLaneV2.className = 's09-lane s09-lane--v2 is-finished' + (winner === 'v2' ? ' is-winner' : '');
          }
          if (elV2Readout) {
            elV2Readout.textContent = (winner === 'v2' ? '✓ 更快完成 · ' : winner === 'tie' ? '≈ 耗时持平 · ' : '已完成 · ') + r2.ms.toFixed(3) + ' ms';
          }
          if (winner === 'v2' && durationMs > 0) {
            burstAtFinish(elLaneV2, elV2Rail, 'var(--c-ok)');
            safeFlashLift(elSpeedupWrap);
          }
        } else if (!v2DoneMarked && elV2Readout) {
          elV2Readout.textContent = Math.min(r2.ms, simMs).toFixed(2) + ' ms';
        }

        if (p1 >= 100 && !v1DoneMarked) {
          v1DoneMarked = true;
          if (elLaneV1) {
            elLaneV1.className = 's09-lane s09-lane--v1 is-finished' + (winner === 'v1' ? ' is-winner' : '');
          }
          if (elV1Readout) {
            elV1Readout.textContent = (winner === 'v1' ? '✓ 更快完成 · ' : winner === 'tie' ? '≈ 耗时持平 · ' : '已完成 · ') + r1.ms.toFixed(3) + ' ms';
          }
          if (winner === 'v1' && durationMs > 0) {
            burstAtFinish(elLaneV1, elV1Rail, 'var(--c-ok)');
            safeFlashLift(elSpeedupWrap);
          }
        } else if (!v1DoneMarked && elV1Readout) {
          elV1Readout.textContent = Math.min(r1.ms, simMs).toFixed(1) + ' ms';
        }
      }

      // Smoothly shrink and settle tracks to static real duration ratio bars
      function settleProportionalBars() {
        var pct1Txt = ((v1Ms / tMax) * 100).toFixed(v1Ms === tMax ? 0 : 1) + '%';
        var pct2Txt = ((v2Ms / tMax) * 100).toFixed(v2Ms === tMax ? 0 : 1) + '%';
        if (elLaneV1) {
          elLaneV1.className = 's09-lane s09-lane--v1 is-finished is-settled' + (winner === 'v1' ? ' is-winner' : '');
        }
        if (elLaneV2) {
          elLaneV2.className = 's09-lane s09-lane--v2 is-finished is-settled' + (winner === 'v2' ? ' is-winner' : '');
        }
        if (elV1Bar) elV1Bar.style.width = v1SharePct.toFixed(2) + '%';
        if (elV2Bar) elV2Bar.style.width = v2SharePct.toFixed(2) + '%';
        if (elV1Readout) {
          elV1Readout.textContent = (winner === 'v1' ? '✓ 更快完成 · ' : winner === 'tie' ? '≈ 耗时持平 · ' : '已完成 · ') + r1.ms.toFixed(3) + ' ms（占比 ' + pct1Txt + '）';
        }
        if (elV2Readout) {
          elV2Readout.textContent = (winner === 'v2' ? '✓ 更快完成 · ' : winner === 'tie' ? '≈ 耗时持平 · ' : '已完成 · ') + r2.ms.toFixed(3) + ' ms（占比 ' + pct2Txt + '）';
        }
        if (elStageTitle) {
          if (winner === 'v2') {
            elStageTitle.textContent = '真实耗时比例定格：v2.0 耗时 ' + r2.ms.toFixed(3) + ' ms（占 v1.0 耗时的 ' + pct2Txt + '）';
          } else if (winner === 'v1') {
            elStageTitle.textContent = '真实耗时比例定格：本次 v1.0（' + r1.ms.toFixed(3) + ' ms）快于 v2.0（' + r2.ms.toFixed(3) + ' ms），可重跑排除宿主波动';
          } else {
            elStageTitle.textContent = '真实耗时比例定格：两版实测耗时接近（差值 ≤ 1%），v1.0 ' + r1.ms.toFixed(3) + ' ms，v2.0 ' + r2.ms.toFixed(3) + ' ms';
          }
        }
      }

      if (durationMs === 0) {
        applyAt(1);
        settleProportionalBars();
        return;
      }

      var t0 = performance.now();
      function frame(now) {
        var u = Math.min(1, (now - t0) / durationMs);
        applyAt(u);
        if (u < 1) {
          raceRaf = requestAnimationFrame(frame);
        } else {
          raceRaf = 0;
          settleProportionalBars();
        }
      }
      raceRaf = requestAnimationFrame(frame);
    }

    function revealParity(r1, r2) {
      var items = [
        { field: 'status', same: r1.status === r2.status, text: r2.status },
        { field: 'states', same: r1.states === r2.states, text: fmtNum(r2.states) },
        { field: 'price', same: r1.priceCents === r2.priceCents, text: fmtYuan(r2.priceCents) },
        { field: 'devBp', same: r1.devBp === r2.devBp, text: fmtNum(r2.devBp) + ' bp' },
        { field: 'planKey', same: r1.planKey === r2.planKey, text: r2.planKey ? (r2.planKey.slice(0, 14) + '…') : '—' }
      ];

      var allMatch = items.every(function (it) { return it.same; });
      var delayStep = prefersReducedMotion() ? 0 : 110;

      items.forEach(function (it, idx) {
        var chip = root.querySelector('#s09-parity-chips .s09-chip[data-field="' + it.field + '"]');
        if (!chip) return;
        function applyChip() {
          chip.classList.remove('is-ok', 'is-diff');
          chip.classList.add(it.same ? 'is-ok' : 'is-diff');
          var vEl = chip.querySelector('.s09-chip-v');
          if (vEl) {
            vEl.textContent = (it.same ? '✓ ' : '✗ ') + it.text;
            if (it.field === 'planKey') vEl.title = r2.planKey;
          }
          safeFlashLift(chip);
        }
        if (delayStep === 0) {
          applyChip();
        } else {
          chipTimers.push(setTimeout(applyChip, 180 + idx * delayStep));
        }
      });

      if (elParitySummary) {
        elParitySummary.textContent = allMatch ? '✓ 5 / 5 项输出完全一致' : '✗ 检测到字段差异，请按 D 查看原始输出';
        elParitySummary.className = 'mono s09-parity-summary ' + (allMatch ? 'is-ok' : 'is-diff');
      }
      if (elAttribution) {
        if (allMatch) {
          elAttribution.classList.add('is-verified');
          elAttribution.textContent = '求解状态、状态数、总价、营养偏差与菜品清单五项完全一致：两版内核算出的方案相同，哈希桶链显著缩短了计算时间。';
        } else {
          elAttribution.classList.remove('is-verified');
          elAttribution.textContent = '两版内核输出存在差异，请按 D 打开技术证据层核对原始字段。';
        }
      }
    }

    function buildRequest() {
      var src = data && data.sampleRequests && data.sampleRequests.standardThreeMeals;
      if (!src) return null;
      var sc = SCENES[activeScene];
      var req = JSON.parse(JSON.stringify(src));
      req.plannerConfig.algorithm = 'dp';
      req.plannerConfig.budgetCents = sc.budgetCents;
      req.plannerConfig.limits = req.plannerConfig.limits || {};
      req.plannerConfig.limits.maxDpStates = sc.maxDpStates;
      return req;
    }

    elSceneBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (running) return;
        var scKey = btn.getAttribute('data-scene');
        if (!SCENES[scKey]) return;
        activeScene = scKey;
        elSceneBtns.forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-scene') === activeScene);
        });
        if (elReqChip) elReqChip.textContent = SCENES[activeScene].chip;
        resetToStartLine();
      });
    });

    if (elReplayBtn) {
      elReplayBtn.addEventListener('click', function () {
        if (running || !lastRun) return;
        playProportionalRace(lastRun.r1, lastRun.r2, lastRun.speedup);
      });
    }

    if (elRunBtn) {
      elRunBtn.addEventListener('click', async function () {
        if (running) return;
        var req = buildRequest();
        var api = window.__DECK_API__;
        if (!req || !api || typeof api.runDualWasmSequence !== 'function') {
          if (elErrorBox) {
            elErrorBox.hidden = false;
            elErrorBox.textContent = '离线双核调度器未就绪，请按 D 打开技术证据层查看 Node 实测基准。';
          }
          return;
        }

        running = true;
        stopStopwatch();
        stopRace();
        elRunBtn.disabled = true;
        elRunBtn.textContent = '双核顺序实测中…';
        elSceneBtns.forEach(function (b) { b.disabled = true; });
        if (elReplayBtn) elReplayBtn.hidden = true;
        if (elErrorBox) elErrorBox.hidden = true;
        if (elSpeedupWrap) elSpeedupWrap.hidden = true;
        if (elV1Bar) elV1Bar.style.width = '0%';
        if (elV2Bar) elV2Bar.style.width = '0%';

        elChips.forEach(function (ch) {
          ch.classList.remove('is-ok', 'is-diff');
          var vEl = ch.querySelector('.s09-chip-v');
          if (vEl) vEl.textContent = '等待输出';
        });

        try {
          var dualRes = await api.runDualWasmSequence(req, function (ev) {
            if (!ev) return;
            if (ev.executionMode) setExecModeBadge(ev.executionMode);
            else if (ev.predictedMode) setExecModeBadge(ev.predictedMode);

            if (ev.stage === 'v1-start') {
              if (elStageTag) {
                elStageTag.textContent = '双核实测 1 / 2';
                elStageTag.className = 'tag tone-warn mono';
              }
              if (elStageTitle) elStageTitle.textContent = '正在顺序实测：v1.0 旧核运行中（实时计时）';
              if (elLaneV1) elLaneV1.className = 's09-lane s09-lane--v1 is-running';
              if (elLaneV2) elLaneV2.className = 's09-lane s09-lane--v2';
              if (elV2Readout) elV2Readout.textContent = '等待 v1.0 完成';
              startLiveStopwatch(elV1Readout, '运行中', ev.startedAt);
            } else if (ev.stage === 'v1-done') {
              stopStopwatch();
              if (elLaneV1) elLaneV1.className = 's09-lane s09-lane--v1 is-finished';
              if (elV1Readout) {
                elV1Readout.textContent = ev.ok
                  ? ('实测 ' + Number(ev.elapsedMs).toFixed(3) + ' ms · 等待 v2.0')
                  : '执行失败';
              }
            } else if (ev.stage === 'v2-start') {
              if (elStageTag) {
                elStageTag.textContent = '双核实测 2 / 2';
                elStageTag.className = 'tag tone-v2 mono';
              }
              if (elStageTitle) elStageTitle.textContent = '正在顺序实测：v2.0 新核运行中（实时计时）';
              if (elLaneV2) elLaneV2.className = 's09-lane s09-lane--v2 is-running';
              startLiveStopwatch(elV2Readout, '运行中', ev.startedAt);
            } else if (ev.stage === 'v2-done') {
              stopStopwatch();
              if (elLaneV2) elLaneV2.className = 's09-lane s09-lane--v2 is-finished';
              if (elV2Readout) {
                elV2Readout.textContent = ev.ok
                  ? ('实测 ' + Number(ev.elapsedMs).toFixed(3) + ' ms')
                  : '执行失败';
              }
            }
          });

          setExecModeBadge(dualRes.executionMode);

          var r1 = extractSummary(dualRes.v1);
          var r2 = extractSummary(dualRes.v2);

          if (r1 && r2) {
            var sp = dualRes.speedup != null ? dualRes.speedup : (r2.ms > 0 ? r1.ms / r2.ms : null);
            lastRun = { r1: r1, r2: r2, speedup: sp };
            playProportionalRace(r1, r2, sp);
            revealParity(r1, r2);
            if (elReplayBtn) elReplayBtn.hidden = false;

            if (elEvLive) {
              var modeDesc = dualRes.executionMode === 'worker'
                ? 'Worker 独立线程（不阻塞界面）'
                : ('主线程降级模式' + (dualRes.v1 && dualRes.v1.fallbackReason ? '：' + dualRes.v1.fallbackReason : ''));
              elEvLive.innerHTML =
                '<dt>执行线程</dt><dd>' + esc(modeDesc) + '</dd>' +
                '<dt>场景与耗时</dt><dd>' + esc(SCENES[activeScene].label) + ' · v1 ' + r1.ms.toFixed(3) + ' ms / v2 ' + r2.ms.toFixed(3) + ' ms' + (sp ? ' (' + sp.toFixed(2) + '×)' : '') + '</dd>' +
                '<dt>v1 原始 planKey</dt><dd>' + esc(r1.planKey || '—') + '</dd>' +
                '<dt>v2 原始 planKey</dt><dd>' + esc(r2.planKey || '—') + '</dd>';
            }
          } else {
            var errText = (dualRes.v1 && dualRes.v1.error) || (dualRes.v2 && dualRes.v2.error) || '双核调用返回异常';
            if (elErrorBox) {
              elErrorBox.hidden = false;
              elErrorBox.textContent = '双核实测异常：' + errText;
            }
          }
        } catch (err) {
          stopStopwatch();
          if (elErrorBox) {
            elErrorBox.hidden = false;
            elErrorBox.textContent = '执行异常：' + (err && err.message ? err.message : String(err));
          }
        } finally {
          running = false;
          elRunBtn.disabled = false;
          elRunBtn.textContent = '开始双核实测';
          elSceneBtns.forEach(function (b) { b.disabled = false; });
        }
      });
    }

    document.addEventListener('deck:slidechange', function (e) {
      if (e && e.detail && e.detail.slideNumber !== 9) {
        stopRace();
      }
    });

    resetToStartLine();
  }

  /* =========================================================
     SLIDE 10: Oscilloscope Memory Curves + Emerald Curtain + Steady Pulse
     ========================================================= */
  function initSlide10(data) {
    var root = document.getElementById('slide-10');
    if (!root) return;

    var mc = (data && data.metricsComparison) || {};
    var hs = mc.heapStability || {};
    var v1Cap = mc.v1 && mc.v1.suites && mc.v1.suites.layer1_backtrack_cap_stress;
    var v2Cap = mc.v2 && mc.v2.suites && mc.v2.suites.layer1_backtrack_cap_stress;

    var elHeroPct = document.getElementById('s10-hero-pct');
    var elSteadyBanner = document.getElementById('s10-steady-banner');
    var dropPct = 25.3;
    if (hs.v1 && hs.v2 && hs.v1.finalPages > 0) {
      dropPct = ((hs.v1.finalPages - hs.v2.finalPages) / hs.v1.finalPages) * 100;
      if (elHeroPct) elHeroPct.textContent = '−' + dropPct.toFixed(1) + '%';
    }

    var heapSvgEl = document.getElementById('s10-heap-svg');
    var steadyTimers = [];

    function clearSteadyTimers() {
      steadyTimers.forEach(function (t) { clearTimeout(t); });
      steadyTimers = [];
    }

    function playHeapHighlights() {
      clearSteadyTimers();
      if (!heapSvgEl || prefersReducedMotion()) return;
      var curtain = heapSvgEl.querySelector('.s10-saved-curtain');
      var sweep = heapSvgEl.querySelector('.s10-steady-sweep');
      if (curtain && typeof curtain.animate === 'function') {
        curtain.animate([
          { opacity: 0 },
          { opacity: 1 }
        ], {
          duration: 540,
          delay: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards'
        });
      }
      if (sweep && typeof sweep.animate === 'function') {
        sweep.animate([
          { transform: 'translateX(-110px)', opacity: 0 },
          { transform: 'translateX(40px)', opacity: 0.95, offset: 0.2 },
          { transform: 'translateX(360px)', opacity: 0.95, offset: 0.8 },
          { transform: 'translateX(440px)', opacity: 0 }
        ], {
          duration: 820,
          delay: 1020,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both'
        });
      }
      steadyTimers.push(setTimeout(function () {
        safeFlashLift(elSteadyBanner);
      }, 1160));
    }

    if (heapSvgEl) {
      var labels = ['初始态', 'Target ×50', 'Greedy ×50', 'DP #1', 'DP #5', 'DP #10', 'DP #15', 'DP #20'];
      var v1S = (hs.v1 && hs.v1.planDpSamples && hs.v1.planDpSamples.length >= 5)
        ? [
          hs.v1.initialPages || 17,
          hs.v1.nutritionTargetSamples[0].pages,
          hs.v1.planGreedySamples[0].pages,
          hs.v1.planDpSamples[0].pages,
          hs.v1.planDpSamples[1].pages,
          hs.v1.planDpSamples[2].pages,
          hs.v1.planDpSamples[3].pages,
          hs.v1.planDpSamples[4].pages
        ]
        : [17, 18, 67, 158, 158, 158, 158, 158];
      var v2S = (hs.v2 && hs.v2.planDpSamples && hs.v2.planDpSamples.length >= 5)
        ? [
          hs.v2.initialPages || 17,
          hs.v2.nutritionTargetSamples[0].pages,
          hs.v2.planGreedySamples[0].pages,
          hs.v2.planDpSamples[0].pages,
          hs.v2.planDpSamples[1].pages,
          hs.v2.planDpSamples[2].pages,
          hs.v2.planDpSamples[3].pages,
          hs.v2.planDpSamples[4].pages
        ]
        : [17, 18, 65, 118, 118, 118, 118, 118];

      var W = 1040;
      var H = 480;
      var padL = 90;
      var padR = 46;
      var padT = 56;
      var padB = 64;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;
      var maxY = 180;

      function xAt(i) {
        return padL + (i / (labels.length - 1)) * plotW;
      }
      function yAt(v) {
        return padT + plotH - (v / maxY) * plotH;
      }

      var gx0 = xAt(3);
      var gx1 = xAt(7);
      var gyTop = yAt(v1S[3]);
      var gyBot = yAt(v2S[3]);
      var bx0 = xAt(4);
      var bx1 = xAt(7);

      var svg = [
        '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet">',
        '<defs>',
        '<linearGradient id="s10SavedGrad" x1="0" y1="0" x2="0" y2="1">',
        '<stop offset="0%" stop-color="var(--c-ok)" stop-opacity="0.26" />',
        '<stop offset="100%" stop-color="var(--c-ok)" stop-opacity="0.06" />',
        '</linearGradient>',
        '<linearGradient id="s10PulseGrad" x1="0" y1="0" x2="1" y2="0">',
        '<stop offset="0%" stop-color="var(--c-ok)" stop-opacity="0" />',
        '<stop offset="50%" stop-color="var(--c-ok)" stop-opacity="0.65" />',
        '<stop offset="100%" stop-color="var(--c-ok)" stop-opacity="0" />',
        '</linearGradient>',
        '<clipPath id="s10SteadyClip">',
        '<rect x="' + (bx0 - 6).toFixed(1) + '" y="' + (gyBot - 16).toFixed(1) + '" width="' + (bx1 - bx0 + 12).toFixed(1) + '" height="32" rx="8" />',
        '</clipPath>',
        '</defs>'
      ];

      // Grid lines
      [0, 60, 120, 180].forEach(function (val) {
        var y = yAt(val);
        svg.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--c-border)" stroke-dasharray="4 5" />');
        svg.push('<text x="' + (padL - 12) + '" y="' + (y + 7).toFixed(1) + '" text-anchor="end" font-size="20" font-family="var(--font-mono)" font-weight="600" fill="var(--ink-secondary)">' + val + ' 页</text>');
      });

      // Emerald 40-page saved curtain (fades in after oscilloscope trace passes DP #1)
      svg.push(
        '<g class="s10-saved-curtain">' +
        '<rect x="' + gx0.toFixed(1) + '" y="' + gyTop.toFixed(1) + '" width="' + (gx1 - gx0).toFixed(1) + '" height="' + (gyBot - gyTop).toFixed(1) + '" rx="6" fill="url(#s10SavedGrad)" />' +
        '<line x1="' + xAt(5).toFixed(1) + '" y1="' + (gyTop + 4).toFixed(1) + '" x2="' + xAt(5).toFixed(1) + '" y2="' + (gyBot - 4).toFixed(1) + '" stroke="var(--c-ok)" stroke-width="2.6" stroke-dasharray="5 4" />' +
        '<rect x="' + (xAt(5) - 130).toFixed(1) + '" y="' + ((gyTop + gyBot) / 2 - 19).toFixed(1) + '" width="260" height="38" rx="10" fill="var(--surface-elevated)" stroke="var(--c-ok)" stroke-width="2" />' +
        '<text x="' + xAt(5).toFixed(1) + '" y="' + ((gyTop + gyBot) / 2 + 7).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-ok)">减少 40 页 (−25.3%)</text>' +
        '</g>'
      );

      // Emerald soft pulse sweep along the flat DP #5 -> DP #20 tail
      svg.push(
        '<g clip-path="url(#s10SteadyClip)">' +
        '<rect class="s10-steady-sweep" x="' + bx0.toFixed(1) + '" y="' + (gyBot - 14).toFixed(1) + '" width="120" height="28" rx="14" fill="url(#s10PulseGrad)" opacity="0" />' +
        '</g>'
      );

      // Emerald steady-state bracket under DP #5..#20
      var byB = gyBot + 52;
      svg.push('<line x1="' + bx0.toFixed(1) + '" y1="' + byB.toFixed(1) + '" x2="' + bx1.toFixed(1) + '" y2="' + byB.toFixed(1) + '" stroke="var(--c-ok)" stroke-width="3" />');
      svg.push('<line x1="' + bx0.toFixed(1) + '" y1="' + (byB - 8).toFixed(1) + '" x2="' + bx0.toFixed(1) + '" y2="' + (byB + 8).toFixed(1) + '" stroke="var(--c-ok)" stroke-width="3" />');
      svg.push('<line x1="' + bx1.toFixed(1) + '" y1="' + (byB - 8).toFixed(1) + '" x2="' + bx1.toFixed(1) + '" y2="' + (byB + 8).toFixed(1) + '" stroke="var(--c-ok)" stroke-width="3" />');
      svg.push('<text x="' + ((bx0 + bx1) / 2).toFixed(1) + '" y="' + (byB + 32).toFixed(1) + '" text-anchor="middle" font-size="20" font-weight="800" fill="var(--c-ok)">尾段 0 B 稳态 · 20 轮无新增分配</text>');

      // Dual-channel oscilloscope polylines with data-draw
      var pts1 = v1S.map(function (v, i) { return xAt(i).toFixed(1) + ',' + yAt(v).toFixed(1); });
      var pts2 = v2S.map(function (v, i) { return xAt(i).toFixed(1) + ',' + yAt(v).toFixed(1); });
      svg.push('<polyline data-draw="" data-draw-delay="120" data-draw-dur="900" fill="none" stroke="var(--c-cut)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" points="' + pts1.join(' ') + '" />');
      svg.push('<polyline data-draw="" data-draw-delay="260" data-draw-dur="900" fill="none" stroke="var(--c-ok)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" points="' + pts2.join(' ') + '" />');

      // Points & >=20px labels
      labels.forEach(function (lbl, i) {
        var x = xAt(i);
        var y1 = yAt(v1S[i]);
        var y2 = yAt(v2S[i]);
        svg.push('<circle cx="' + x.toFixed(1) + '" cy="' + y1.toFixed(1) + '" r="6.5" fill="var(--c-cut)" stroke="var(--surface)" stroke-width="2.2" />');
        svg.push('<circle cx="' + x.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="6.8" fill="var(--c-ok)" stroke="var(--surface)" stroke-width="2.2" />');

        var showVal = (i === 0 || i === 2 || i === 3 || i === 7);
        if (showVal) {
          if (i === 0) {
            svg.push('<text x="' + x.toFixed(1) + '" y="' + (y1 - 16).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--ink-primary)">17</text>');
          } else if (i === 2) {
            svg.push('<text x="' + (x - 16).toFixed(1) + '" y="' + (y1 - 15).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-cut)">' + v1S[i] + '</text>');
            svg.push('<text x="' + (x + 14).toFixed(1) + '" y="' + (y2 + 30).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-ok)">' + v2S[i] + '</text>');
          } else {
            svg.push('<text x="' + x.toFixed(1) + '" y="' + (y1 - 15).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-cut)">' + v1S[i] + '</text>');
            svg.push('<text x="' + x.toFixed(1) + '" y="' + (y2 + 30).toFixed(1) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="800" fill="var(--c-ok)">' + v2S[i] + '</text>');
          }
        }

        svg.push('<text x="' + x.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="20" font-family="var(--font-mono)" font-weight="700" fill="var(--ink-primary)">' + esc(lbl) + '</text>');
      });

      // Top legend
      svg.push('<rect x="' + (padL + 6) + '" y="14" width="18" height="5" rx="2.5" fill="var(--c-cut)" />');
      svg.push('<text x="' + (padL + 32) + '" y="24" font-size="20" font-weight="800" fill="var(--c-cut)">v1.0 旧版（峰值 158 页 · 10.35 MB）</text>');
      svg.push('<rect x="' + (padL + 444) + '" y="14" width="18" height="5" rx="2.5" fill="var(--c-ok)" />');
      svg.push('<text x="' + (padL + 470) + '" y="24" font-size="20" font-weight="800" fill="var(--c-ok)">v2.0 新版（峰值 118 页 · 7.73 MB）</text>');
      svg.push('</svg>');

      heapSvgEl.innerHTML = svg.join('');

      var evTbody = document.getElementById('s10-ev-table-body');
      if (evTbody) {
        evTbody.innerHTML = labels.map(function (lbl, i) {
          var p1 = v1S[i];
          var p2 = v2S[i];
          var d = p2 - p1;
          var dStr = d === 0 ? '0 页' : (d > 0 ? '+' + d + ' 页' : '−' + Math.abs(d) + ' 页');
          return (
            '<tr><td>' + esc(lbl) + '</td>' +
            '<td class="mono">' + p1 + ' 页 (' + fmtNum(p1 * 65536) + ' B)</td>' +
            '<td class="mono">' + p2 + ' 页 (' + fmtNum(p2 * 65536) + ' B)</td>' +
            '<td class="mono">' + esc(dStr) + '</td></tr>'
          );
        }).join('');
      }
    }

    if (v1Cap && v2Cap) {
      var evCap = document.getElementById('s10-ev-cap-kv');
      if (evCap) {
        evCap.innerHTML =
          '<dt>上限前最大观测数</dt><dd>v1: ' + esc(v1Cap.maxObservedBeforeCap) + ' 次 → v2: ' + esc(v2Cap.maxObservedBeforeCap) + ' 次</dd>' +
          '<dt>稳定堆页水位</dt><dd>v1: ' + esc(v1Cap.finalPages) + ' 页 (' + (v1Cap.finalPages * 65536 / 1e6).toFixed(2) + ' MB) → v2: ' + esc(v2Cap.finalPages) + ' 页 (' + (v2Cap.finalPages * 65536 / 1e6).toFixed(2) + ' MB)</dd>' +
          '<dt>首轮调用后增量</dt><dd>v1: ' + esc(v1Cap.growthAfterFirstCallBytes) + ' B · v2: ' + esc(v2Cap.growthAfterFirstCallBytes) + ' B</dd>';
      }
    }

    document.addEventListener('deck:slidechange', function (e) {
      if (e && e.detail && e.detail.slideNumber === 10) {
        var api = deckApi();
        if (elHeroPct && typeof api.animateNumber === 'function') {
          api.animateNumber(elHeroPct, 0, Number(dropPct.toFixed(1)), {
            duration: 400,
            decimals: 1,
            format: function (v) { return '−' + v.toFixed(1) + '%'; }
          });
        }
        playHeapHighlights();
      } else {
        clearSteadyTimers();
      }
    });

    // Mode toggle: Heap curve vs Underlying release principle
    var viewHeap = document.getElementById('s10-view-heap');
    var viewCode = document.getElementById('s10-view-code');
    var codeCard1 = document.getElementById('s10-code-card-1');
    var codeCard2 = document.getElementById('s10-code-card-2');
    var modeBtns = root.querySelectorAll('#s10-mode-tabs .s10-mode-btn');

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-mode');
        modeBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        if (viewHeap) viewHeap.hidden = mode !== 'heap';
        if (viewCode) viewCode.hidden = mode !== 'code';
        if (mode === 'heap') {
          var api = deckApi();
          if (typeof api.drawSvgPaths === 'function') api.drawSvgPaths(heapSvgEl);
          playHeapHighlights();
        } else {
          clearSteadyTimers();
          safeFlashLift(codeCard1);
          safeFlashLift(codeCard2);
        }
      });
    });
  }

  function initAll() {
    injectStyles();
    var data = window.__DECK_DATA__ || {};
    initSlide06(data);
    initSlide07(data);
    initSlide08(data);
    initSlide09(data);
    initSlide10(data);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
