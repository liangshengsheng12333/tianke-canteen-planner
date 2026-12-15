(function () {
    'use strict';

    var SVG_NS = 'http://www.w3.org/2000/svg';

    /* =========================================================
       SCOPED STYLES FOR SLIDES 01-05 (Apple Keynote Edition)
       - Zero overrides of global .card / .btn / h2 font-size or radius
       - Zero IDLE infinite animations (event/entry triggered only)
       - Projection layer visible text >= 20px
       ========================================================= */
    var SCOPED_CSS = [
        '/* --- Slide 01: Apple Keynote Opening --- */',
        '#slide-01 .s01-body { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 50px; align-items: center; padding: 24px 0 20px; }',
        '.s01-left { display: flex; flex-direction: column; gap: 26px; min-width: 0; }',
        '.s01-identity { display: flex; align-items: center; gap: 18px; }',
        '.s01-logo-wrap { width: 68px; height: 68px; padding: 6px; border-radius: var(--radius-card); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }',
        '.s01-logo-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; border-radius: var(--radius-pill); }',
        '.s01-identity-copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }',
        '.s01-project-row { display: flex; align-items: center; gap: 12px; }',
        '.s01-project-name { font-size: 30px; font-weight: 800; line-height: 1.1; color: var(--ink-primary); }',
        '.s01-ver-tag { padding: 4px 12px; font-size: 20px; }',
        '.s01-project-sub { font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',

        '.s01-question { font-size: 56px; line-height: 1.22; letter-spacing: -0.02em; }',
        '.s01-hl-budget { color: var(--c-warn-ink); border-bottom: 4px solid var(--c-warn); padding-bottom: 2px; }',
        '.s01-hl-kcal { color: var(--c-v2); border-bottom: 4px solid var(--c-v2); padding-bottom: 2px; }',
        '.s01-source-line { font-size: 24px; line-height: 1.5; max-width: 820px; }',

        '.s01-anchors { display: flex; align-items: center; gap: 28px; padding: 20px 0; border-top: 1px solid var(--grid-line); border-bottom: 1px solid var(--grid-line); }',
        '.s01-anchor-item { display: flex; flex-direction: column; gap: 4px; }',
        '.s01-anchor-val { font-size: 36px; font-weight: 800; line-height: 1.1; color: var(--ink-primary); }',
        '.s01-anchor-lbl { font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',
        '.s01-anchor-sep { width: 1px; height: 52px; background: var(--grid-line); flex-shrink: 0; }',
        '.s01-hint-row { display: flex; align-items: center; }',

        '.s01-stage { position: relative; height: 700px; border-radius: 26px; overflow: hidden; border: 1px solid var(--glass-line); box-shadow: var(--specular), 0 18px 46px rgba(9, 19, 35, 0.16); background: #0F172A; }',
        '.s01-hero-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; filter: var(--hero-filter); }',
        '.s01-hero-fallback { position: absolute; inset: 0; width: 100%; height: 100%; }',
        '.s01-fallback-svg { width: 100%; height: 100%; display: block; }',
        '.s01-stage.has-hero-photo .s01-hero-fallback { display: none; }',
        '.s01-stage-scrim { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(15, 23, 42, 0.58) 0%, rgba(15, 23, 42, 0.16) 42%, rgba(15, 23, 42, 0.84) 100%); }',
        '.s01-stage-badge { position: absolute; top: 22px; left: 22px; z-index: 3; padding: 8px 18px; border-radius: 999px; background: rgba(15, 23, 42, 0.78); border: 1px solid rgba(226, 232, 240, 0.30); color: #F8FAFC; font-size: 20px; font-weight: 700; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }',

        '.s01-tag-cloud { position: absolute; inset: 86px 24px 104px 24px; z-index: 3; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: space-between; gap: 16px; }',
        '.s01-dish-chip { appearance: none; text-align: left; width: 100%; padding: 15px 20px; border-radius: 20px; background: rgba(255, 255, 255, 0.90); border: 1.5px solid rgba(255, 255, 255, 0.72); box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24); display: flex; flex-direction: column; gap: 6px; color: #0E1116; font-family: var(--font-sans); cursor: pointer; transition: transform 280ms var(--ease-spring), border-color 180ms ease, background-color 180ms ease, box-shadow 220ms ease; }',
        'html[data-theme="dark"] .s01-dish-chip { background: rgba(23, 28, 36, 0.88); border-color: rgba(226, 232, 240, 0.28); color: #F3F5F8; }',
        '.s01-dish-chip:hover, .s01-dish-chip:focus-visible { transform: translateY(-4px) scale(1.015); border-color: var(--c-v2); outline: none; box-shadow: 0 14px 34px rgba(37, 99, 235, 0.30); }',
        '.s01-dish-chip.is-active { border-color: var(--c-v2); background: rgba(239, 246, 255, 0.98); box-shadow: 0 0 0 2px var(--c-v2), 0 14px 36px rgba(37, 99, 235, 0.34); }',
        'html[data-theme="dark"] .s01-dish-chip.is-active { background: rgba(30, 58, 138, 0.82); border-color: var(--c-v2); }',
        '.s01-chip-3 { grid-column: 1 / -1; justify-self: center; width: 72%; }',
        '.s01-chip-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; width: 100%; }',
        '.s01-chip-name { font-size: 24px; font-weight: 800; line-height: 1.2; }',
        '.s01-chip-price { font-size: 26px; font-weight: 800; color: var(--c-v2); }',
        '.s01-chip-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',
        'html[data-theme="dark"] .s01-dish-chip.is-active .s01-chip-meta { color: #DBEAFE; }',
        '.s01-stage-prompt { position: absolute; left: 22px; right: 22px; bottom: 20px; z-index: 4; padding: 13px 18px; border-radius: 16px; background: rgba(15, 23, 42, 0.88); border: 1.5px solid rgba(251, 191, 36, 0.55); color: #FEF3C7; font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 12px; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); transition: border-color 220ms ease, background-color 220ms ease; }',
        '.s01-stage-prompt.is-interactive { border-color: rgba(96, 165, 250, 0.85); color: #F8FAFC; }',
        '.s01-prompt-tag { flex-shrink: 0; padding: 4px 10px; border-radius: 8px; background: rgba(251, 191, 36, 0.20); border: 1px solid rgba(251, 191, 36, 0.55); color: #FDE68A; font-size: 20px; font-weight: 800; line-height: 1.15; }',
        '.s01-stage-prompt.is-interactive .s01-prompt-tag { background: rgba(37, 99, 235, 0.35); border-color: rgba(147, 197, 253, 0.72); color: #BFDBFE; }',
        '.s01-prompt-text { min-width: 0; line-height: 1.32; }',

        '/* --- Slide 02: Three Promises & Route --- */',
        '#slide-02 .s02-body { padding: 20px 0 14px; justify-content: space-between; gap: 22px; }',
        '.s02-grid { flex: 1 1 auto; gap: 26px; }',
        '.s02-card { display: flex; flex-direction: column; justify-content: space-between; gap: 16px; padding: 26px 28px; }',
        '.s02-card-head { display: flex; align-items: center; justify-content: space-between; }',
        '.s02-hero { gap: 10px; }',
        '.s02-sub-metric { font-size: 21px; font-weight: 600; color: var(--ink-primary); display: flex; flex-wrap: wrap; align-items: center; gap: 8px; line-height: 1.35; }',
        '.s02-zero-tag { font-size: 20px; padding: 4px 12px; }',
        '.s02-desc { font-size: 22px; line-height: 1.46; color: var(--ink-secondary); }',
        '.s02-plateau-fig { position: relative; margin: 0; padding: 10px 14px; border-radius: 16px; overflow: hidden; }',
        '.s02-plateau-fig.is-emerald-glow { border-color: var(--c-ok); box-shadow: var(--specular), 0 0 0 2px var(--c-ok), 0 10px 28px var(--c-ok-soft); }',
        '.s02-plateau-svg { width: 100%; height: 112px; display: block; }',
        '.s02-jump-btn { width: 100%; justify-content: space-between; }',

        '.s02-rail { display: flex; align-items: center; gap: 14px; padding-top: 6px; border-top: 1px solid var(--glass-line); }',
        '.s02-rail-stop { flex: 1 1 0; appearance: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; border-radius: 16px; color: var(--ink-primary); font-family: var(--font-sans); cursor: pointer; }',
        '.s02-rail-stop:hover { border-color: var(--c-v2); }',
        '.s02-rail-stop--v2 { border-left: 4px solid var(--c-v2); }',
        '.s02-rail-stop--ok { border-left: 4px solid var(--c-ok); }',
        '.s02-rail-num { font-size: 20px; font-weight: 800; color: var(--c-v2); }',
        '.s02-rail-stop--ok .s02-rail-num { color: var(--c-ok); }',
        '.s02-rail-name { font-size: 22px; font-weight: 700; }',
        '.s02-rail-arrow { font-size: 24px; font-weight: 800; color: var(--ink-secondary); flex-shrink: 0; }',

        '/* --- Slide 03: Two-Step Math Modeling --- */',
        '.s03-body { justify-content: space-between; gap: 20px; }',
        '.s03-pipeline { position: relative; flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1.04fr 116px 1.12fr 116px 1.02fr; align-items: stretch; }',
        '.s03-stage-card { position: relative; display: flex; flex-direction: column; gap: 16px; padding: 26px 26px; }',
        '.s03-stage-card--l1 { border: 1.5px solid var(--c-v2); box-shadow: var(--specular), 0 12px 34px var(--c-v2-soft); }',
        '.s03-stage-card--l2 { border: 1.5px solid rgba(5, 150, 105, 0.35); }',
        '.s03-stage-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
        '.s03-stage-num { font-size: 32px; font-weight: 800; }',
        '.s03-stage-title { margin: 0; font-size: 29px; font-weight: 800; color: var(--ink-primary); line-height: 1.2; }',
        '.s03-stage-desc { margin: 0; font-size: 21px; color: var(--ink-secondary); }',
        '.s03-win-pills { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; margin-top: auto; }',
        '.s03-win-pill { appearance: none; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 13px 13px; border: 1.5px solid var(--grid-line); border-radius: 12px; background: var(--surface-elevated); color: var(--ink-primary); font-family: var(--font-sans); font-size: 20px; font-weight: 700; cursor: pointer; text-align: left; white-space: nowrap; transition: border-color 180ms ease, background-color 180ms ease, transform 240ms var(--ease-spring); }',
        '.s03-win-pill:hover { border-color: var(--c-v2); transform: translateY(-2px); }',
        '.s03-win-pill.is-active { border-color: var(--c-v2); background: var(--c-v2); color: var(--cobalt-ink); box-shadow: 0 6px 18px var(--c-v2-soft); }',
        '.s03-win-pill-name { white-space: nowrap; }',
        '.s03-win-pill-cnt { font-size: 20px; opacity: 0.88; flex-shrink: 0; }',
        '.s03-rule-list { margin: 4px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 16px; }',
        '.s03-rule-list li { font-size: 22px; line-height: 1.44; color: var(--ink-secondary); padding-left: 16px; border-left: 3px solid var(--grid-line); }',
        '.s03-stage-card--l1 .s03-rule-list li { border-left-color: var(--c-v2); }',
        '.s03-stage-card--l2 .s03-rule-list li { border-left-color: var(--c-ok); }',
        '.s03-rule-list li strong { color: var(--ink-primary); font-weight: 800; }',
        '.s03-sub-code { font-size: 20px; color: var(--c-cut); font-weight: 700; }',
        '.s03-tech-footnote { margin-top: auto; padding-top: 10px; border-top: 1px dashed var(--grid-line); font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',

        '.s03-flow-pipe { display: flex; align-items: center; justify-content: center; padding: 0; }',
        '.s03-pipe-svg { width: 116px; height: 140px; display: block; overflow: visible; }',

        '.s03-trace-bar { display: flex; align-items: center; flex-wrap: nowrap; gap: 16px; padding: 17px 24px; border: 1.5px solid var(--c-v2); border-radius: 18px; }',
        '.s03-trace-text { font-size: 22px; font-weight: 700; color: var(--ink-primary); white-space: nowrap; }',
        '.s03-trace-sep { font-size: 22px; color: var(--grid-line); }',
        '.s03-trace-sample { font-size: 22px; font-weight: 600; color: var(--ink-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
        '.s03-ev-arch-box { border: 1px solid var(--grid-line); border-radius: var(--radius-btn); padding: 10px; background: var(--surface); }',
        '.s03-ev-arch-box img { width: 100%; height: auto; display: block; border-radius: var(--radius-pill); }',

        '/* --- Slide 04: Greedy Live Engine --- */',
        '.s04-controls { padding: 4px 0; }',
        '.s04-kf-rail { display: inline-flex; align-items: center; gap: 8px; margin-left: 8px; }',
        '.s04-kf-dot { appearance: none; padding: 8px 14px; border: 1px solid var(--grid-line); border-radius: var(--radius-pill); background: var(--surface); color: var(--ink-secondary); font-size: 20px; font-weight: 700; cursor: pointer; transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease; }',
        '.s04-kf-dot:hover { border-color: var(--c-v2); color: var(--ink-primary); }',
        '.s04-kf-dot.is-active { border-color: var(--c-v2); background: var(--c-v2-soft); color: var(--c-v2); }',
        '.s04-status-group { margin-left: auto; display: inline-flex; align-items: center; gap: 14px; }',

        '.s04-stage { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 32px; align-items: stretch; }',
        '.s04-left { display: flex; flex-direction: column; gap: 12px; min-width: 0; }',
        '.s04-section-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--grid-line); }',
        '.s04-offers-grid { flex: 1 1 auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; align-content: stretch; }',
        '.s04-offer-card { padding: 15px 19px; border: 1.5px solid var(--glass-line); border-radius: 18px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; transition: border-color 220ms ease, background-color 220ms ease, opacity 220ms ease, transform 300ms var(--ease-spring); }',
        '.s04-offer-card.is-dimmed { opacity: 0.40; }',
        '.s04-offer-card.is-selected { border: 2.5px solid var(--c-v2); background: var(--c-v2-soft); opacity: 1; }',
        '.s04-offer-card.is-newly-added { border: 2.5px solid var(--c-ok); background: var(--c-ok-soft); opacity: 1; }',
        '.s04-offer-card.is-locked-stop { border: 2.5px solid var(--c-warn); background: var(--c-warn-soft); opacity: 1; }',
        '.s04-oc-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
        '.s04-oc-dish { font-size: 24px; font-weight: 800; color: var(--ink-primary); }',
        '.s04-oc-tag { padding: 4px 10px; border-radius: var(--radius-pill); border: 1px solid var(--grid-line); font-size: 20px; font-weight: 700; color: var(--ink-secondary); white-space: nowrap; }',
        '.s04-offer-card.is-selected .s04-oc-tag { border-color: var(--c-v2); background: var(--c-v2); color: var(--cobalt-ink); }',
        '.s04-offer-card.is-newly-added .s04-oc-tag { border-color: var(--c-ok); background: var(--c-ok); color: #FFFFFF; }',
        '.s04-offer-card.is-locked-stop .s04-oc-tag { border-color: var(--c-warn); background: var(--c-warn); color: #FFFFFF; }',
        '.s04-oc-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',
        '.s04-oc-price { font-size: 24px; font-weight: 800; color: var(--ink-primary); }',

        '.s04-right { display: flex; flex-direction: column; justify-content: space-between; gap: 18px; min-width: 0; }',
        '.s04-path-panel { position: relative; display: flex; flex-direction: column; gap: 14px; padding: 20px 24px; }',
        '.s04-path-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }',
        '.s04-path-title { font-size: 30px; font-weight: 800; color: var(--ink-primary); line-height: 1.22; }',
        '.s04-cand-badge { flex-shrink: 0; }',
        '.s04-metrics-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }',
        '.s04-metric-box { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; background: var(--surface-elevated); border: 1px solid var(--grid-line); border-radius: 12px; }',
        '.s04-metric-lbl { font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',
        '.s04-metric-val { font-size: 30px; font-weight: 800; color: var(--ink-primary); line-height: 1.1; }',

        '.s04-gauges { position: relative; display: flex; flex-direction: column; gap: 11px; padding: 12px 14px; background: var(--surface-elevated); border: 1px solid var(--grid-line); border-radius: 14px; }',
        '.s04-gauge-row { display: flex; flex-direction: column; gap: 6px; }',
        '.s04-gauge-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }',
        '.s04-gauge-lbl { font-size: 20px; font-weight: 700; color: var(--ink-secondary); }',
        '.s04-gauge-val { font-size: 20px; font-weight: 800; color: var(--ink-primary); }',
        '.s04-gauge-track { height: 12px; border-radius: 999px; background: var(--surface); border: 1px solid var(--grid-line); overflow: hidden; }',
        '.s04-gauge-fill { height: 100%; border-radius: 999px; transition: width 460ms var(--ease-spring), background-color 240ms ease; }',
        '.s04-gauge-fill--budget { background: var(--c-v2); }',
        '.s04-gauge-fill--budget.is-stuck { background: var(--c-warn); }',
        '.s04-gauge-fill--kcal { background: var(--c-ok); }',
        '.s04-delta-line { font-size: 20px; font-weight: 700; color: var(--ink-secondary); }',

        '.s04-verdict-box { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; padding: 20px 24px; border: 1.5px solid var(--glass-line); border-radius: 20px; transition: border-color 240ms ease, background-color 240ms ease, box-shadow 260ms ease; }',
        '.s04-verdict-box.is-trap { border: 2px solid var(--c-warn); background: var(--c-warn-soft); box-shadow: 0 0 0 2px var(--c-warn-soft), 0 12px 30px rgba(217, 119, 6, 0.16); }',
        '.s04-verdict-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
        '.s04-narration { margin: 0; font-size: 24px; line-height: 1.45; }',
        '.s04-rep-summary { font-size: 20px; font-weight: 600; color: var(--ink-secondary); padding-top: 10px; border-top: 1px solid var(--grid-line); }',

        '/* --- Slide 05: DP 256-Bucket Chained Hash Engine --- */',
        '.s05-controls { padding: 4px 0; }',
        '.s05-kf-rail { display: inline-flex; align-items: center; gap: 6px; margin-left: 8px; }',
        '.s05-kf-dot { appearance: none; padding: 8px 12px; border: 1px solid var(--grid-line); border-radius: var(--radius-pill); background: var(--surface); color: var(--ink-secondary); font-size: 20px; font-weight: 700; cursor: pointer; transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease; }',
        '.s05-kf-dot:hover { border-color: var(--c-v2); color: var(--ink-primary); }',
        '.s05-kf-dot.is-active { border-color: var(--c-v2); background: var(--c-v2); color: var(--cobalt-ink); }',
        '.s05-status-group { margin-left: auto; display: inline-flex; align-items: center; gap: 14px; }',

        '.s05-stage { display: grid; grid-template-columns: 1.32fr 0.68fr; gap: 26px; align-items: stretch; }',
        '.s05-svg-stage { display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 0; padding: 18px 22px; }',
        '.s05-stage-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--grid-line); }',
        '.s05-stage-title { font-size: 23px; font-weight: 800; color: var(--ink-primary); }',
        '.s05-svg-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }',
        '.s05-hash-svg { width: 100%; height: 100%; display: block; }',

        '.s05-side { display: flex; flex-direction: column; justify-content: space-between; gap: 14px; min-width: 0; }',
        '.s05-showdown { display: flex; flex-direction: column; gap: 12px; }',
        '.s05-counter-block { padding: 16px 20px; border-radius: 20px; display: flex; flex-direction: column; gap: 8px; transition: border-color 220ms ease, background-color 220ms ease, box-shadow 220ms ease; }',
        '.s05-counter-block--v2 { border: 1.5px solid var(--c-v2); }',
        '.s05-counter-block--v2.is-hit { border: 2.5px solid var(--c-v2); background: var(--c-v2-soft); box-shadow: 0 0 0 2px var(--c-v2-soft), 0 12px 30px var(--c-v2-soft); }',
        '.s05-counter-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }',
        '.s05-counter-lbl { font-size: 22px; font-weight: 800; color: var(--ink-primary); }',
        '.s05-counter-num { font-size: 54px; font-weight: 800; line-height: 1; }',
        '.s05-bar-track { height: 13px; border-radius: 999px; background: var(--surface-elevated); border: 1px solid var(--grid-line); overflow: hidden; }',
        '.s05-bar-fill { height: 100%; border-radius: 999px; transition: width 360ms var(--ease-spring); }',
        '.s05-bar-fill--v1 { background: var(--c-cut); }',
        '.s05-bar-fill--v2 { background: var(--c-v2); }',
        '.s05-counter-sub { font-size: 20px; font-weight: 600; color: var(--ink-secondary); }',

        '.s05-best-card { padding: 16px 20px; border-radius: 20px; display: flex; flex-direction: column; gap: 8px; transition: border-color 220ms ease, background-color 220ms ease; }',
        '.s05-best-card.is-winner { border: 2px solid var(--c-ok); background: var(--c-ok-soft); }',
        '.s05-best-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
        '.s05-best-dish { font-size: 23px; font-weight: 800; color: var(--ink-primary); line-height: 1.25; }',
        '.s05-best-metrics { font-size: 20px; font-weight: 700; color: var(--ink-secondary); }',

        '.s05-narration-box { flex: 1 1 auto; padding: 16px 20px; border-left: 4px solid var(--c-v2); border-radius: 16px; display: flex; align-items: center; }',
        '.s05-narration { margin: 0; font-size: 21px; line-height: 1.46; }'
    ].join('\n');

    if (!document.getElementById('s0105-scoped-styles')) {
        var styleEl = document.createElement('style');
        styleEl.id = 's0105-scoped-styles';
        styleEl.textContent = SCOPED_CSS;
        document.head.appendChild(styleEl);
    }

    /* =========================================================
       HELPERS
       ========================================================= */
    function esc(val) {
        return String(val == null ? '' : val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function fmtYuan(cents) {
        if (typeof cents !== 'number' || isNaN(cents)) return '--';
        var v = cents / 100;
        return '¥' + (cents % 100 === 0 ? v.toFixed(0) : v.toFixed(2).replace(/0$/, ''));
    }

    function fmtInt(n) {
        if (typeof n !== 'number' || isNaN(n)) return '--';
        return n.toLocaleString('en-US');
    }

    function svgEl(tag, attrs, text) {
        var el = document.createElementNS(SVG_NS, tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                el.setAttribute(k, String(attrs[k]));
            });
        }
        if (text != null) el.textContent = String(text);
        return el;
    }

    function goToSlideIndex(idx) {
        if (window.__DECK_API__ && typeof window.__DECK_API__.goToIndex === 'function') {
            window.__DECK_API__.goToIndex(idx);
        } else if (window.DeckController && typeof window.DeckController.goTo === 'function') {
            window.DeckController.goTo(idx);
        }
    }

    function deckApi() {
        return window.__DECK_API__ || null;
    }

    function safeFlashLift(el) {
        var api = deckApi();
        if (el && api && typeof api.flashLift === 'function') {
            api.flashLift(el);
        }
    }

    function safeBurstRing(container, x, y, color) {
        var api = deckApi();
        if (container && api && typeof api.burstRing === 'function') {
            api.burstRing(container, x, y, color);
        }
    }

    function relCenter(el, container) {
        if (!el || !container) return { x: 0, y: 0 };
        var x = el.offsetWidth / 2;
        var y = el.offsetHeight / 2;
        var cur = el;
        while (cur && cur !== container) {
            x += cur.offsetLeft || 0;
            y += cur.offsetTop || 0;
            cur = cur.offsetParent;
        }
        return { x: x, y: y };
    }

    function svgPointToWrapPx(wrapNode, vbW, vbH, vx, vy) {
        if (!wrapNode) return { x: 0, y: 0 };
        var w = wrapNode.clientWidth || 1000;
        var h = wrapNode.clientHeight || 480;
        var scale = Math.min(w / vbW, h / vbH);
        var ox = (w - vbW * scale) / 2;
        var oy = (h - vbH * scale) / 2;
        return { x: ox + vx * scale, y: oy + vy * scale };
    }

    function playOneShotStroke(pathEl, durationMs) {
        var api = deckApi();
        if (!pathEl || !pathEl.animate || (api && typeof api.prefersReducedMotion === 'function' && api.prefersReducedMotion())) {
            return;
        }
        var len = 0;
        try { len = pathEl.getTotalLength(); } catch (_) { return; }
        if (!(len > 0 && isFinite(len))) return;
        pathEl.animate([
            { strokeDasharray: len + ' ' + len, strokeDashoffset: len, opacity: 0.45 },
            { strokeDasharray: len + ' ' + len, strokeDashoffset: 0, opacity: 1 }
        ], {
            duration: durationMs || 380,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });
    }

    function initSlides01To05() {
        var data = window.__DECK_DATA__ || {};
        var assets = window.__DECK_ASSETS__ || {};
        var extra = window.__DECK_EXTRA__ || {};
        var mc = data.metricsComparison || {};
        var aa = data.algoAnimation || {};
        var catalog = data.west1Catalog || {};

        /* =====================================================
           SLIDE 01: APPLE KEYNOTE OPENING + INTERACTIVE TAGS
           ===================================================== */
        var logoEl = document.getElementById('s01LogoImg');
        if (logoEl && assets.logo) {
            logoEl.src = assets.logo;
        }

        var mb = mc.v2 && mc.v2.menuBaseline ? mc.v2.menuBaseline : null;
        if (mb) {
            var scaleTxt = document.getElementById('s01MenuScaleText');
            if (scaleTxt) scaleTxt.textContent = mb.windowCount + ' 窗口 · ' + mb.offerCount + ' 份真实报价';
            var offerAnchor = document.getElementById('s01OfferAnchor');
            if (offerAnchor) offerAnchor.textContent = mb.offerCount + ' 份';
        }

        var heroStage = document.getElementById('s01HeroStage');
        var heroImg = document.getElementById('s01HeroImg');
        // Strictly use canteenAtmosphere (zero spoiler of c18)
        if (heroStage && heroImg && assets.canteenAtmosphere) {
            heroImg.onload = function () {
                heroImg.hidden = false;
                heroStage.classList.add('has-hero-photo');
            };
            heroImg.onerror = function () {
                heroImg.hidden = true;
                heroStage.classList.remove('has-hero-photo');
            };
            heroImg.src = assets.canteenAtmosphere;
            if (heroImg.complete && heroImg.naturalWidth > 0) {
                heroImg.hidden = false;
                heroStage.classList.add('has-hero-photo');
            }
        }

        var s01DishTips = {
            reganmian: {
                tag: '热干面（¥8）',
                text: '剩余预算 10 元，热量缺口 547 大卡（已达目标 48%），同窗口可再配 1 至 2 道菜。'
            },
            wonton: {
                tag: '大份小馄饨（¥8）',
                text: '剩余预算 10 元，热量缺口 637 大卡（已达目标 40%），单点偏少，需要继续加配。'
            },
            chicken: {
                tag: '虎皮鸡腿套餐（¥11）',
                text: '剩余预算 7 元，热量缺口 427 大卡（已达目标 59%），同窗口其他套餐均为 11 元，无法再加。'
            },
            shaomai: {
                tag: '烧麦（¥6）',
                text: '剩余预算 12 元，热量缺口 618 大卡（已达目标 41%），预算余量较多，适合与其他菜组合。'
            },
            eggsoup: {
                tag: '鸡蛋汤（¥3）',
                text: '剩余预算 15 元，热量缺口 945 大卡（已达目标 10%），价格较低，适合用来微调营养结构。'
            }
        };

        var s01PromptBar = document.getElementById('s01StagePrompt');
        var s01PromptTag = document.getElementById('s01PromptTag');
        var s01PromptText = document.getElementById('s01PromptText');
        var s01Chips = document.querySelectorAll('#s01TagCloud .s01-dish-chip');
        var s01ActiveKey = null;

        function activateS01Dish(chip, triggerBurst) {
            var key = chip.getAttribute('data-dish-key');
            var tip = s01DishTips[key];
            if (!tip) return;
            var changed = (s01ActiveKey !== key);
            s01ActiveKey = key;

            Array.prototype.forEach.call(s01Chips, function (c) {
                c.classList.toggle('is-active', c === chip);
            });
            if (s01PromptTag) s01PromptTag.textContent = tip.tag;
            if (s01PromptText) s01PromptText.textContent = tip.text;
            if (s01PromptBar) s01PromptBar.classList.add('is-interactive');

            if (changed || triggerBurst) {
                safeFlashLift(chip);
                safeFlashLift(s01PromptBar);
            }
            if (triggerBurst && heroStage) {
                var center = relCenter(chip, heroStage);
                safeBurstRing(heroStage, center.x, center.y, 'var(--c-v2)');
            }
        }

        Array.prototype.forEach.call(s01Chips, function (chip) {
            chip.addEventListener('mouseenter', function () {
                activateS01Dish(chip, false);
            });
            chip.addEventListener('focus', function () {
                activateS01Dish(chip, false);
            });
            chip.addEventListener('click', function () {
                activateS01Dish(chip, true);
            });
        });

        /* =====================================================
           SLIDE 02: THREE PROMISES + SVG DRAW GLOW + JUMPS
           ===================================================== */
        var dpAlgo = mc.algorithms && mc.algorithms.dp ? mc.algorithms.dp : null;
        var s512 = mc.dpLadder && mc.dpLadder.s512 ? mc.dpLadder.s512 : null;
        var routineSpeedup = 36.6;
        var s512Speedup = 110.4;
        if (dpAlgo && dpAlgo.v1 && dpAlgo.v2) {
            routineSpeedup = Number((dpAlgo.v1.wasmStats.medianMs / dpAlgo.v2.wasmStats.medianMs).toFixed(1));
        }
        if (s512 && s512.v1 && s512.v2) {
            s512Speedup = Number((s512.v1.wasmStats.medianMs / s512.v2.wasmStats.medianMs).toFixed(1));
        }

        var hs = mc.heapStability || null;
        var memDropPct = -25.3;
        if (hs && hs.v1 && hs.v2 && hs.v1.planDpSamples && hs.v2.planDpSamples) {
            var p1 = hs.v1.planDpSamples[hs.v1.planDpSamples.length - 1];
            var p2 = hs.v2.planDpSamples[hs.v2.planDpSamples.length - 1];
            if (p1 && p2 && p1.pages > 0) {
                memDropPct = Number((((p2.pages - p1.pages) / p1.pages) * 100).toFixed(1));
                var mb1 = (p1.bytes / 1000000).toFixed(2);
                var mb2 = (p2.bytes / 1000000).toFixed(2);
                var memSub = document.getElementById('s02MemSub');
                if (memSub) {
                    memSub.textContent = '峰值 ' + p1.pages + ' → ' + p2.pages + ' 页（' + mb1 + ' → ' + mb2 + ' MB）';
                }
            }
        }

        var s02SpeedSub = document.getElementById('s02SpeedSub');
        if (s02SpeedSub) {
            s02SpeedSub.innerHTML = '常规档提速 ' + esc(routineSpeedup.toFixed(1)) + ' 倍 · 压力 s512 档达 <strong class="mono text-v2">' + esc(s512Speedup.toFixed(1)) + '×</strong>';
        }

        var q = extra.quality || null;
        var s02EvGate = document.getElementById('s02EvidenceGate');
        if (s02EvGate && q && q.cppUnitTests && q.typecheck && q.miniprogramSuite) {
            s02EvGate.textContent = '0 warnings · ' + q.cppUnitTests.label + ' · ' + q.typecheck.label + ' · ' + q.miniprogramSuite.label;
        }

        var s02AnimHandles = [];
        var s02GlowTimer = null;
        var s02GlowClearTimer = null;
        var s02PlateauFig = document.getElementById('s02PlateauFig');

        function cancelS02Anims() {
            s02AnimHandles.forEach(function (h) {
                if (h && typeof h.cancel === 'function') h.cancel();
            });
            s02AnimHandles = [];
            if (s02GlowTimer) { clearTimeout(s02GlowTimer); s02GlowTimer = null; }
            if (s02GlowClearTimer) { clearTimeout(s02GlowClearTimer); s02GlowClearTimer = null; }
            if (s02PlateauFig) s02PlateauFig.classList.remove('is-emerald-glow');
        }

        function playS02EnterEffects() {
            cancelS02Anims();
            var api = deckApi();
            var elSpeed = document.getElementById('s02KpiSpeed');
            var elMem = document.getElementById('s02KpiMem');
            var elLat = document.getElementById('s02KpiLatency');
            if (!api || typeof api.animateNumber !== 'function') {
                if (elSpeed) elSpeed.textContent = routineSpeedup.toFixed(1) + '×';
                if (elMem) elMem.textContent = '−' + Math.abs(memDropPct).toFixed(1) + '%';
                if (elLat) elLat.textContent = '< 70 ms';
            } else {
                if (elSpeed) {
                    s02AnimHandles.push(api.animateNumber(elSpeed, 1, routineSpeedup, {
                        duration: 420,
                        decimals: 1,
                        suffix: '×'
                    }));
                }
                if (elMem) {
                    s02AnimHandles.push(api.animateNumber(elMem, 0, Math.abs(memDropPct), {
                        duration: 420,
                        decimals: 1,
                        prefix: '−',
                        suffix: '%'
                    }));
                }
                if (elLat) {
                    s02AnimHandles.push(api.animateNumber(elLat, 10, 70, {
                        duration: 420,
                        decimals: 0,
                        prefix: '< ',
                        suffix: ' ms'
                    }));
                }
            }

            // Emerald shimmer pulse after the dual-plateau SVG draw finishes (~1160ms)
            if (s02PlateauFig && (!api || !api.prefersReducedMotion || !api.prefersReducedMotion())) {
                s02GlowTimer = setTimeout(function () {
                    if (!s02PlateauFig) return;
                    s02PlateauFig.classList.add('is-emerald-glow');
                    safeFlashLift(s02PlateauFig);
                    var pt = svgPointToWrapPx(s02PlateauFig, 460, 132, 442, 64);
                    safeBurstRing(s02PlateauFig, pt.x, pt.y, 'var(--c-ok)');
                    s02GlowClearTimer = setTimeout(function () {
                        if (s02PlateauFig) s02PlateauFig.classList.remove('is-emerald-glow');
                    }, 900);
                }, 1150);
            }
        }

        var s02JumpBtns = document.querySelectorAll('#slide-02 .s02-jump-btn');
        Array.prototype.forEach.call(s02JumpBtns, function (btn) {
            btn.addEventListener('click', function () {
                var targetIdx = parseInt(btn.getAttribute('data-jump-slide'), 10);
                if (!isNaN(targetIdx)) goToSlideIndex(targetIdx);
            });
        });

        /* =====================================================
           SLIDE 03: TWO-STEP MODELING + PIPE PULSE + BURST RING
           ===================================================== */
        var windows = catalog.windows || [];
        var dishes = catalog.dishes || [];
        var offers = catalog.offers || [];
        var dishMap = {};
        dishes.forEach(function (d) { dishMap[d.dishId] = d; });

        var mealLabelMap = { breakfast: '早', lunch: '午', dinner: '晚' };
        var s03InputCount = document.getElementById('s03InputCount');
        if (s03InputCount && offers.length) {
            s03InputCount.textContent = offers.length + ' 条';
        }

        var s03StageMenu = document.getElementById('s03StageMenu');
        var winPillsEl = document.getElementById('s03WinPills');
        var traceBarEl = document.getElementById('s03TraceBar');
        var traceWinEl = document.getElementById('s03TraceWin');
        var traceSummaryEl = document.getElementById('s03TraceSummary');
        var traceSampleEl = document.getElementById('s03TraceSample');
        var evWinNameEl = document.getElementById('s03EvWinName');
        var evOffersTbody = document.getElementById('s03EvOffersTbody');
        var archImg = document.getElementById('s03ArchImg');
        var s03Pulse1 = document.getElementById('s03Pulse1');
        var s03Pulse2 = document.getElementById('s03Pulse2');

        function syncArchImage() {
            if (!archImg) return;
            var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            archImg.src = isDark
                ? (assets.v1ArchDark || assets.v1ArchLight || '')
                : (assets.v1ArchLight || assets.v1ArchDark || '');
        }
        syncArchImage();
        document.addEventListener('deck:themechange', syncArchImage);

        function fireS03PipePulses() {
            var api = deckApi();
            if (api && typeof api.prefersReducedMotion === 'function' && api.prefersReducedMotion()) return;
            if (s03Pulse1 && s03Pulse1.animate) {
                s03Pulse1.animate([
                    { strokeDashoffset: 32, opacity: 0.95 },
                    { strokeDashoffset: -102, opacity: 0.95 },
                    { strokeDashoffset: -114, opacity: 0 }
                ], { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
            }
            if (s03Pulse2 && s03Pulse2.animate) {
                s03Pulse2.animate([
                    { strokeDashoffset: 32, opacity: 0.95 },
                    { strokeDashoffset: -102, opacity: 0.95 },
                    { strokeDashoffset: -114, opacity: 0 }
                ], { duration: 480, delay: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
            }
        }

        var selectedWinId = windows.length ? windows[0].windowId : null;
        var winPillNodes = {};

        function updateS03Window(winId, interactive) {
            selectedWinId = winId;
            Object.keys(winPillNodes).forEach(function (id) {
                winPillNodes[id].classList.toggle('is-active', id === selectedWinId);
            });

            var winObj = windows.find(function (w) { return w.windowId === selectedWinId; });
            var winOffers = offers.filter(function (o) { return o.windowId === selectedWinId; });
            var prices = winOffers.map(function (o) { return o.priceCents; }).filter(function (v) { return typeof v === 'number'; });
            var kcals = winOffers.map(function (o) {
                var d = dishMap[o.dishId];
                return d && d.nutrition && typeof d.nutrition.energyKcal === 'number' ? d.nutrition.energyKcal : null;
            }).filter(function (v) { return v !== null; });

            var winName = winObj ? winObj.name : (selectedWinId || '西一窗口');
            if (traceWinEl) traceWinEl.textContent = winName;
            if (evWinNameEl) evWinNameEl.textContent = winName;

            if (traceSummaryEl && winOffers.length) {
                var minP = prices.length ? Math.min.apply(null, prices) : 0;
                var maxP = prices.length ? Math.max.apply(null, prices) : 0;
                var minK = kcals.length ? Math.min.apply(null, kcals) : 0;
                var maxK = kcals.length ? Math.max.apply(null, kcals) : 0;
                traceSummaryEl.textContent = '共 ' + winOffers.length + ' 份报价 · ' + fmtYuan(minP) + ' – ' + fmtYuan(maxP) + ' · ' + minK + ' – ' + maxK + ' 大卡';
            }

            if (traceSampleEl && winOffers.length) {
                var sampleOffer = winOffers[0];
                var sampleDish = dishMap[sampleOffer.dishId] || {};
                var sampleKcal = sampleDish.nutrition ? sampleDish.nutrition.energyKcal : '--';
                traceSampleEl.textContent = '示例路径：' + (sampleDish.name || sampleOffer.dishId) +
                    '（' + fmtYuan(sampleOffer.priceCents) + ' / ' + sampleKcal + ' 大卡）→ 第一步合规单餐 → 第二步全天三餐';
            }

            if (evOffersTbody) {
                evOffersTbody.innerHTML = winOffers.map(function (o) {
                    var d = dishMap[o.dishId] || {};
                    var meals = (o.mealWindows || []).map(function (m) { return mealLabelMap[m] || m; }).join('/');
                    var kcal = d.nutrition && typeof d.nutrition.energyKcal === 'number' ? d.nutrition.energyKcal + ' kcal' : '--';
                    var portion = o.portionCode === 'half' ? ' [半份]' : '';
                    return '<tr><td>' + esc((d.name || o.dishId) + portion) + '</td>' +
                        '<td>' + esc(meals) + '</td>' +
                        '<td>' + esc(kcal) + '</td>' +
                        '<td>' + esc(fmtYuan(o.priceCents)) + '</td></tr>';
                }).join('');
            }

            if (interactive) {
                var activeBtn = winPillNodes[winId];
                if (activeBtn && s03StageMenu) {
                    var c = relCenter(activeBtn, s03StageMenu);
                    safeBurstRing(s03StageMenu, c.x, c.y, 'var(--c-v2)');
                }
                fireS03PipePulses();
                safeFlashLift(traceBarEl);
            }
        }

        var shortWinNameMap = {
            'w-shandong-pancake': '煎饼烤冷面'
        };

        if (winPillsEl && windows.length) {
            winPillsEl.innerHTML = '';
            windows.forEach(function (w) {
                var count = offers.filter(function (o) { return o.windowId === w.windowId; }).length;
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 's03-win-pill';
                btn.setAttribute('data-win-id', w.windowId);

                var nameSpan = document.createElement('span');
                nameSpan.className = 's03-win-pill-name';
                nameSpan.textContent = shortWinNameMap[w.windowId] || w.name;
                nameSpan.title = w.name;

                var countSpan = document.createElement('span');
                countSpan.className = 's03-win-pill-cnt mono';
                countSpan.textContent = String(count);

                btn.appendChild(nameSpan);
                btn.appendChild(countSpan);
                btn.addEventListener('click', function () {
                    updateS03Window(w.windowId, true);
                });
                winPillsEl.appendChild(btn);
                winPillNodes[w.windowId] = btn;
            });
            updateS03Window(selectedWinId, false);
        }

        /* =====================================================
           SLIDE 04: GREEDY 11-FRAME LIVE ENGINE (INCREMENTAL DOM)
           Director keyframes: #1 (0) -> #2 (1) -> #3 (2) -> #11 (10)
           ===================================================== */
        var subsetOffers = aa.subsetOffers || [];
        var candidates = aa.candidates || [];
        var greedyFrames = aa.greedyFrames || [];
        var offerMap = {};
        subsetOffers.forEach(function (o) { offerMap[o.offerId] = o; });
        var candMap = {};
        candidates.forEach(function (c) { candMap[c.id] = c; });

        var s04Keyframes = [
            { idx: 0, label: '#1 热干面起步' },
            { idx: 1, label: '#2 加选大份小馄饨' },
            { idx: 2, label: '#3 止步于 16 元' },
            { idx: 10, label: '#11 终解停留 16 元' }
        ];
        var s04Idx = 0;

        var s04KeyframeBtn = document.getElementById('s04KeyframeBtn');
        var s04PrevBtn = document.getElementById('s04PrevBtn');
        var s04NextBtn = document.getElementById('s04NextBtn');
        var s04ResetBtn = document.getElementById('s04ResetBtn');
        var s04OffersGrid = document.getElementById('s04OffersGrid');
        var s04KfDots = document.querySelectorAll('#s04KfRail .s04-kf-dot');

        // Build 8 offer cards ONCE (incremental attribute updates only on frame change)
        var s04CardRefs = [];
        var catLabelMap = { staple: '主食', soup: '汤品', protein: '套餐' };
        if (s04OffersGrid && subsetOffers.length) {
            s04OffersGrid.innerHTML = '';
            subsetOffers.forEach(function (o) {
                var card = document.createElement('div');
                card.className = 's04-offer-card apple-glass';

                var top = document.createElement('div');
                top.className = 's04-oc-top';

                var dishSpan = document.createElement('span');
                dishSpan.className = 's04-oc-dish';
                dishSpan.textContent = o.dishName;

                var tagSpan = document.createElement('span');
                tagSpan.className = 's04-oc-tag';
                tagSpan.textContent = catLabelMap[o.category] || o.category;

                top.appendChild(dishSpan);
                top.appendChild(tagSpan);

                var meta = document.createElement('div');
                meta.className = 's04-oc-meta';

                var winSpan = document.createElement('span');
                winSpan.textContent = o.windowName;

                var numSpan = document.createElement('span');
                numSpan.className = 'mono';
                numSpan.textContent = o.nutrition.energyKcal + ' 大卡';

                var priceSpan = document.createElement('span');
                priceSpan.className = 's04-oc-price mono';
                priceSpan.textContent = fmtYuan(o.priceCents);

                meta.appendChild(winSpan);
                meta.appendChild(numSpan);
                meta.appendChild(priceSpan);

                card.appendChild(top);
                card.appendChild(meta);
                s04OffersGrid.appendChild(card);

                s04CardRefs.push({
                    offer: o,
                    cardEl: card,
                    tagEl: tagSpan,
                    defaultTag: catLabelMap[o.category] || o.category
                });
            });
        }

        // Populate Slide 04 Evidence Table ONCE
        var s04EvTbody = document.getElementById('s04EvFramesTbody');
        if (s04EvTbody && greedyFrames.length) {
            s04EvTbody.innerHTML = greedyFrames.map(function (f) {
                var cb = f.currentBest;
                var names = cb ? (cb.offerIds || []).map(function (id) { return offerMap[id] ? offerMap[id].dishName : id; }).join(' + ') : '--';
                var metric = cb ? (fmtYuan(cb.priceCents) + ' / ' + cb.energyKcal + ' kcal / ' + fmtInt(cb.deviationBp) + ' bp') : '--';
                return '<tr><td>#' + esc(f.step) + '</td><td>' + esc(f.phase) + '</td><td>' + esc(f.capMode || 'cross-window') + '</td>' +
                    '<td>' + esc((cb ? cb.candidateId + ' · ' : '') + names) + '</td><td>' + esc(metric) + '</td></tr>';
            }).join('');
        }

        var winNameMap04 = {
            'w-wuhan-hotdry-noodles': '武汉热干面',
            'w-chuanxiang-xiaochu': '川湘小厨'
        };
        var phaseMap04 = {
            'seed': '选定首菜',
            'extend': '继续加菜',
            'stop': '无法再加 · 终止',
            'combine': '跨窗比较',
            'result': '最终结果'
        };

        var s04StepCounterEl = document.getElementById('s04StepCounter');
        var s04PhaseBadgeEl = document.getElementById('s04PhaseBadge');
        var s04WinScopeEl = document.getElementById('s04WinScope');
        var s04PathDishesEl = document.getElementById('s04PathDishes');
        var s04CandBadgeEl = document.getElementById('s04CandBadge');
        var s04MetricPriceEl = document.getElementById('s04MetricPrice');
        var s04MetricKcalEl = document.getElementById('s04MetricKcal');
        var s04MetricDevEl = document.getElementById('s04MetricDev');
        var s04BudgetGaugeValEl = document.getElementById('s04BudgetGaugeVal');
        var s04KcalGaugeValEl = document.getElementById('s04KcalGaugeVal');
        var s04BudgetBarEl = document.getElementById('s04BudgetBar');
        var s04KcalBarEl = document.getElementById('s04KcalBar');
        var s04GaugesEl = document.getElementById('s04Gauges');
        var s04DeltaLineEl = document.getElementById('s04DeltaLine');
        var s04VerdictBoxEl = document.getElementById('s04VerdictBox');
        var s04TrapTagEl = document.getElementById('s04TrapTag');
        var s04NarrationEl = document.getElementById('s04NarrationText');
        var s04RepSummaryEl = document.getElementById('s04RepSummary');

        function getNextS04Keyframe(curIdx) {
            for (var i = 0; i < s04Keyframes.length; i++) {
                if (s04Keyframes[i].idx > curIdx) return s04Keyframes[i];
            }
            return s04Keyframes[0];
        }

        function renderGreedyFrame(idx, animate) {
            if (!greedyFrames.length) return;
            s04Idx = Math.max(0, Math.min(greedyFrames.length - 1, idx));
            var f = greedyFrames[s04Idx];
            var prevF = s04Idx > 0 ? greedyFrames[s04Idx - 1] : null;
            var isTrapFrame = (f.step === 3 || f.step === 8 || f.phase === 'result');

            if (s04StepCounterEl) s04StepCounterEl.textContent = '第 ' + f.step + ' / ' + greedyFrames.length + ' 帧';
            if (s04PhaseBadgeEl) {
                s04PhaseBadgeEl.textContent = phaseMap04[f.phase] || f.phase;
                s04PhaseBadgeEl.className = 'tag ' + (isTrapFrame ? 'tone-warn' : (f.phase === 'extend' ? 'tone-ok' : 'tone-v2'));
            }
            if (s04WinScopeEl) {
                s04WinScopeEl.textContent = f.windowId
                    ? ('当前窗口：' + (winNameMap04[f.windowId] || f.windowId))
                    : '跨窗口代表最终比选';
            }

            var hlIds = (f.highlight && f.highlight.offerIds) ? f.highlight.offerIds : [];
            var prevHlIds = (prevF && prevF.windowId === f.windowId && prevF.capMode === f.capMode && prevF.highlight && prevF.highlight.offerIds)
                ? prevF.highlight.offerIds
                : [];

            // Incremental DOM attribute updates on the 8 existing cards
            s04CardRefs.forEach(function (ref) {
                var o = ref.offer;
                var inPath = hlIds.indexOf(o.offerId) !== -1;
                var isNew = inPath && f.phase === 'extend' && prevHlIds.indexOf(o.offerId) === -1;
                var inScope = !f.windowId || o.windowId === f.windowId;

                var cls = 's04-offer-card apple-glass';
                var tagTxt = ref.defaultTag;
                if (inPath && isTrapFrame) {
                    cls += ' is-locked-stop';
                    tagTxt = f.phase === 'result' ? '止步 16 元' : '无法扩选';
                } else if (isNew) {
                    cls += ' is-newly-added';
                    tagTxt = '本步加入';
                } else if (inPath) {
                    cls += ' is-selected';
                    tagTxt = '已选入';
                } else if (!inScope) {
                    cls += ' is-dimmed';
                }
                ref.cardEl.className = cls;
                ref.tagEl.textContent = tagTxt;

                if (animate && inPath) {
                    safeFlashLift(ref.cardEl);
                }
            });

            if (f.currentBest) {
                var cb = f.currentBest;
                var dishNames = (cb.offerIds || []).map(function (id) {
                    return offerMap[id] ? offerMap[id].dishName : id;
                }).join(' + ');
                if (s04PathDishesEl) s04PathDishesEl.textContent = dishNames;
                if (s04CandBadgeEl) s04CandBadgeEl.textContent = cb.candidateId;
                if (s04MetricPriceEl) s04MetricPriceEl.textContent = fmtYuan(cb.priceCents);
                if (s04MetricKcalEl) s04MetricKcalEl.textContent = fmtInt(cb.energyKcal) + ' 大卡';
                if (s04MetricDevEl) s04MetricDevEl.textContent = fmtInt(cb.deviationBp);

                var budgetPct = Math.min(100, (cb.priceCents / 1800) * 100);
                var remainYuan = Math.max(0, (1800 - cb.priceCents) / 100);
                var kcalPct = Math.min(100, (cb.energyKcal / 1053) * 100);
                if (s04BudgetBarEl) {
                    s04BudgetBarEl.style.width = budgetPct.toFixed(1) + '%';
                    s04BudgetBarEl.classList.toggle('is-stuck', isTrapFrame && cb.priceCents === 1600);
                }
                if (s04KcalBarEl) {
                    s04KcalBarEl.style.width = kcalPct.toFixed(1) + '%';
                }
                if (s04BudgetGaugeValEl) {
                    s04BudgetGaugeValEl.textContent = fmtYuan(cb.priceCents) + ' / ¥18 · ' +
                        (remainYuan === 2 && isTrapFrame ? '仅剩 ¥2，不足以再加 ¥3 鸡蛋汤' : ('剩余 ¥' + remainYuan));
                }
                if (s04KcalGaugeValEl) {
                    s04KcalGaugeValEl.textContent = fmtInt(cb.energyKcal) + ' / 1,053 大卡（' + Math.round(kcalPct) + '%）';
                }

                if (s04DeltaLineEl) {
                    if (prevF && prevF.currentBest && prevF.windowId === f.windowId && prevF.capMode === f.capMode && f.phase === 'extend') {
                        var diff = cb.deviationBp - prevF.currentBest.deviationBp;
                        s04DeltaLineEl.textContent = '营养偏差（bp）越低越贴近目标 · 本步减少 ' + fmtInt(Math.abs(diff)) + ' bp，当前局部收益最大';
                        s04DeltaLineEl.className = 's04-delta-line text-ok';
                    } else if (f.phase === 'stop' && f.windowId === 'w-wuhan-hotdry-noodles') {
                        s04DeltaLineEl.textContent = '再加任何菜品都会超过 18 元预算或扩大偏差，当前分支提前终止';
                        s04DeltaLineEl.className = 's04-delta-line text-warn';
                    } else if (f.phase === 'result') {
                        s04DeltaLineEl.textContent = '营养偏差（bp）越低越贴近目标 · 最终停在 ¥16 / 922 大卡（偏差 6,272 bp，仍缺 131 大卡）';
                        s04DeltaLineEl.className = 's04-delta-line text-warn';
                    } else {
                        s04DeltaLineEl.textContent = '营养偏差（bp）越低越贴近目标 · 先选单品偏差最小的一道菜起步';
                        s04DeltaLineEl.className = 's04-delta-line text-v2';
                    }
                }
            }

            if (s04VerdictBoxEl) s04VerdictBoxEl.classList.toggle('is-trap', isTrapFrame);
            if (s04TrapTagEl) s04TrapTagEl.hidden = !isTrapFrame;

            if (s04NarrationEl) {
                if (f.step === 1) {
                    s04NarrationEl.textContent = '第 1 步先选单品最接近目标的热干面（8 元 · 506 大卡），已用去接近一半预算。';
                } else if (f.step === 2) {
                    s04NarrationEl.textContent = '第 2 步选择当前降低偏差最多的大份小馄饨（+8 元），总价达到 16 元、热量 922 大卡。';
                } else if (f.step === 3) {
                    s04NarrationEl.textContent = '花去 16 元后仅剩 2 元，已无法加入 3 元的鸡蛋汤。由于贪心过程不支持回退重选，这一分支只能在此终止。';
                } else if (f.phase === 'result') {
                    s04NarrationEl.textContent = '跨窗口比较后，最终方案停留在「热干面 + 大份小馄饨」（16 元 · 922 大卡）。每步只做局部最优选择，因此错过了 17 元的更优组合。';
                } else {
                    s04NarrationEl.textContent = f.narration || '';
                }
            }

            if (s04RepSummaryEl) {
                var reps = f.stateTable || [];
                if (!reps.length) {
                    s04RepSummaryEl.textContent = '已记录的窗口代表：当前窗口仍在扩展中';
                } else {
                    var repText = reps.map(function (cid) {
                        var c = candMap[cid];
                        if (!c) return cid;
                        var n = (c.offerIds || []).map(function (id) { return offerMap[id] ? offerMap[id].dishName : id; }).join(' + ');
                        return n + ' (' + fmtYuan(c.priceCents) + ')';
                    }).join(' ｜ ');
                    s04RepSummaryEl.textContent = '已记录的窗口代表：' + repText;
                }
            }

            if (animate && isTrapFrame) {
                safeFlashLift(s04VerdictBoxEl);
                if (s04GaugesEl) {
                    safeBurstRing(s04GaugesEl, Math.round(s04GaugesEl.clientWidth * 0.86), 34, 'var(--c-warn)');
                }
            }

            if (s04KeyframeBtn) {
                var nxt = getNextS04Keyframe(s04Idx);
                s04KeyframeBtn.textContent = (s04Idx >= greedyFrames.length - 1)
                    ? ('重播关键帧（' + nxt.label + '）')
                    : ('下一关键帧（' + nxt.label + '）');
            }

            Array.prototype.forEach.call(s04KfDots, function (dot) {
                var dIdx = parseInt(dot.getAttribute('data-step-idx'), 10);
                dot.classList.toggle('is-active', dIdx === s04Idx);
            });

            if (s04PrevBtn) s04PrevBtn.disabled = s04Idx === 0;
            if (s04NextBtn) s04NextBtn.disabled = s04Idx === greedyFrames.length - 1;
        }

        if (s04KeyframeBtn) {
            s04KeyframeBtn.addEventListener('click', function () {
                var nxt = getNextS04Keyframe(s04Idx);
                renderGreedyFrame(nxt.idx, true);
            });
        }
        if (s04PrevBtn) s04PrevBtn.addEventListener('click', function () { renderGreedyFrame(s04Idx - 1, true); });
        if (s04NextBtn) s04NextBtn.addEventListener('click', function () { renderGreedyFrame(s04Idx + 1, true); });
        if (s04ResetBtn) s04ResetBtn.addEventListener('click', function () { renderGreedyFrame(0, false); });
        Array.prototype.forEach.call(s04KfDots, function (dot) {
            dot.addEventListener('click', function () {
                var dIdx = parseInt(dot.getAttribute('data-step-idx'), 10);
                if (!isNaN(dIdx)) renderGreedyFrame(dIdx, true);
            });
        });
        renderGreedyFrame(0, false);

        /* =====================================================
           SLIDE 05: DP 33-FRAME LIVE ENGINE & 256-BUCKET CHAIN SVG
           Director keyframes: #13 -> #19 -> #23 -> #29 -> #30 -> #31 -> #33
           ===================================================== */
        var dpFrames = aa.dpV1VsV2Frames || [];
        var s05Keyframes = [
            { idx: 12, label: '#13 烧麦 + 热干面' },
            { idx: 18, label: '#19 发现最优解 c18' },
            { idx: 22, label: '#23 93 号槽冲突 c4' },
            { idx: 28, label: '#29 走访 378 vs 1' },
            { idx: 29, label: '#30 近似分桶合并' },
            { idx: 30, label: '#31 截断保留前 10' },
            { idx: 32, label: '#33 确定 17 元最优' }
        ];
        var s05Idx = 0;

        // Precompute exact insertion frame and slot index (0..255) for each candidate c1..c28
        var candSlotMap = {};
        var candInsertStep = {};
        dpFrames.forEach(function (f) {
            if (f.phase === 'exact-dominance' && f.highlight && f.highlight.candidateId && f.v2) {
                candSlotMap[f.highlight.candidateId] = f.v2.slot;
                candInsertStep[f.highlight.candidateId] = f.step;
            }
        });

        // Populate Slide 05 Evidence 28-State Table ONCE
        var s05EvTbody = document.getElementById('s05EvStatesTbody');
        if (s05EvTbody && candidates.length) {
            s05EvTbody.innerHTML = candidates.map(function (c) {
                var names = (c.offerIds || []).map(function (id) { return offerMap[id] ? offerMap[id].dishName : id; }).join(' + ');
                var slotNum = candSlotMap[c.id];
                var slotStr = typeof slotNum === 'number' ? ('#' + slotNum + (slotNum === 93 ? ' ★' : '')) : '--';
                return '<tr><td>' + esc(c.id) + '</td><td>' + esc(names) + '</td><td>' + esc(fmtYuan(c.priceCents)) +
                    '</td><td>' + esc(c.nutrition.energyKcal) + ' kcal</td><td>' + esc(fmtInt(c.deviationBp)) +
                    '</td><td>' + esc(slotStr) + '</td></tr>';
            }).join('');
        }

        // Build 256-Bucket Chain SVG ONCE (zero innerHTML rebuild on step!)
        var hashSvg = document.getElementById('s05HashSvg');
        var s05SvgWrap = document.getElementById('s05SvgWrap');
        var svgRefs = {
            v1LabelSub: null,
            v1Cells: [],
            v1CellMap: {},
            rulerTicks: {},
            rulerPtr: null,
            rulerPtrBg: null,
            rulerPtrText: null,
            laserBeam: null,
            laserDot: null,
            routePath: null,
            chainBandGroup: null,
            slot93HeadBox: null,
            slot93HeadNodeRect: null,
            slot93HeadNodeText: null,
            slot93HeadNodeSub: null,
            slot93Arrow1: null,
            slot93TailNodeG: null,
            slot93TailNodeRect: null,
            slot93TailNodeText: null,
            slot93TailNodeSub: null,
            slot93HitBadge: null,
            slot93FootText: null,
            slot61Node: null,
            slot61Text: null,
            slot161Node: null,
            slot161Text: null,
            activeSlotHeadText: null,
            activeSlotBox: null,
            activeSlotNodeText: null,
            activeSlotStatusText: null,
            phaseOverlayGroup: null,
            phaseOverlayTitle: null,
            phaseOverlayLine1: null,
            phaseOverlayLine2: null,
            phaseOverlayBadge: null
        };

        if (hashSvg) {
            hashSvg.innerHTML = '';

            // --- BAND 1: Old v1 Linear Scan Strip (2x14 grid, all labels >= 20px, y=0..124) ---
            hashSvg.appendChild(svgEl('text', {
                x: 16, y: 26, fill: 'var(--c-cut)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '旧版 v1.0：每加入 1 个候选状态，从头线性扫描全表'));

            svgRefs.v1LabelSub = svgEl('text', {
                x: 1124, y: 26, 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)'
            }, '本步扫描 0 项 · 累计 0 次');
            hashSvg.appendChild(svgRefs.v1LabelSub);

            var cols = 14;
            var cellW = 73.5;
            var cellH = 34;
            var cellGapX = 6;
            var cellGapY = 6;
            var startX = 16;
            candidates.forEach(function (c, i) {
                var col = i % cols;
                var row = Math.floor(i / cols);
                var cx = startX + col * (cellW + cellGapX);
                var cy = 38 + row * (cellH + cellGapY);
                var g = svgEl('g');
                var rect = svgEl('rect', {
                    x: cx, y: cy, width: cellW, height: cellH, rx: 7,
                    fill: 'var(--surface-elevated)', stroke: 'var(--grid-line)', 'stroke-width': 1.5
                });
                var txt = svgEl('text', {
                    x: cx + cellW / 2, y: cy + 24, 'text-anchor': 'middle',
                    fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 800, 'font-family': 'var(--font-mono)'
                }, c.id);
                g.appendChild(rect);
                g.appendChild(txt);
                hashSvg.appendChild(g);
                var cellObj = { id: c.id, rect: rect, txt: txt, cx: cx + cellW / 2, by: cy + cellH };
                svgRefs.v1Cells.push(cellObj);
                svgRefs.v1CellMap[c.id] = cellObj;
            });

            // Divider
            hashSvg.appendChild(svgEl('line', {
                x1: 16, y1: 124, x2: 1124, y2: 124, stroke: 'var(--grid-line)', 'stroke-width': 1.2
            }));

            // --- BAND 2: New v2 256 Hash Buckets Ruler (0..255, y=134..252) ---
            hashSvg.appendChild(svgEl('text', {
                x: 16, y: 152, fill: 'var(--c-v2)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '新版 v2.0：256 槽哈希桶链（0–255 号槽），按哈希直接定位'));

            hashSvg.appendChild(svgEl('text', {
                x: 1124, y: 152, 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)'
            }, '28 个候选分布在 1–252 号槽'));

            // Ruler track x=24..1116 (width=1092)
            var rulerX = 24;
            var rulerW = 1092;
            var rulerY = 200;
            hashSvg.appendChild(svgEl('rect', {
                x: rulerX, y: rulerY, width: rulerW, height: 22, rx: 7,
                fill: 'var(--surface-elevated)', stroke: 'var(--grid-line)', 'stroke-width': 1.5
            }));

            // Slot #93 permanent marker line on ruler
            var x93 = rulerX + (93 / 255) * rulerW;
            hashSvg.appendChild(svgEl('rect', {
                x: x93 - 4.5, y: rulerY - 4, width: 9, height: 30, rx: 3,
                fill: 'var(--c-warn-soft)', stroke: 'var(--c-warn)', 'stroke-width': 1.5
            }));

            // Populate tick markers for all 28 real occupied slots
            candidates.forEach(function (c) {
                var slot = candSlotMap[c.id];
                if (typeof slot !== 'number') return;
                var tx = rulerX + (slot / 255) * rulerW;
                var tick = svgEl('rect', {
                    x: tx - 2.5, y: rulerY + 2, width: 5, height: 18, rx: 2,
                    fill: 'var(--c-v2)', opacity: 0
                });
                hashSvg.appendChild(tick);
                svgRefs.rulerTicks[c.id] = { el: tick, x: tx, slot: slot };
            });

            // Scale labels (>= 20px)
            hashSvg.appendChild(svgEl('text', { x: rulerX, y: 246, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)' }, '0 号'));
            hashSvg.appendChild(svgEl('text', { x: x93, y: 246, 'text-anchor': 'middle', fill: 'var(--c-warn-ink)', 'font-size': 20, 'font-weight': 800, 'font-family': 'var(--font-mono)' }, '93 号槽 ★'));
            hashSvg.appendChild(svgEl('text', { x: rulerX + rulerW, y: 246, 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)' }, '255 号'));

            // Dynamic laser probe beam from candidate cell -> target drawer on ruler (placed behind pointer label)
            svgRefs.laserBeam = svgEl('path', {
                d: 'M 0 0 L 0 0', fill: 'none', stroke: 'var(--c-v2)', 'stroke-width': 2.6,
                'stroke-dasharray': '7 4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0
            });
            svgRefs.laserDot = svgEl('circle', {
                cx: 0, cy: 211, r: 6.5, fill: 'var(--c-v2)', stroke: '#FFFFFF', 'stroke-width': 2, opacity: 0
            });
            hashSvg.appendChild(svgRefs.laserBeam);
            hashSvg.appendChild(svgRefs.laserDot);

            // Dynamic active slot pointer on ruler (pill backdrop keeps text crisp above beam)
            svgRefs.rulerPtr = svgEl('polygon', {
                points: '0,0 10,0 5,10', fill: 'var(--c-v2)', opacity: 0
            });
            svgRefs.rulerPtrBg = svgEl('rect', {
                x: 470, y: 162, width: 196, height: 26, rx: 8,
                fill: 'var(--surface-elevated)', stroke: 'var(--c-v2)', 'stroke-width': 1.5, opacity: 0
            });
            svgRefs.rulerPtrText = svgEl('text', {
                x: 570, y: 182, 'text-anchor': 'middle', fill: 'var(--c-v2)', 'font-size': 20, 'font-weight': 800, 'font-family': 'var(--font-mono)', opacity: 0
            }, '');
            hashSvg.appendChild(svgRefs.rulerPtr);
            hashSvg.appendChild(svgRefs.rulerPtrBg);
            hashSvg.appendChild(svgRefs.rulerPtrText);

            // Routing beam from ruler down to bucket inspector
            svgRefs.routePath = svgEl('path', {
                d: 'M 422 222 L 422 266', fill: 'none', stroke: 'var(--c-v2)', 'stroke-width': 3, 'stroke-dasharray': '6 4', opacity: 0
            });
            hashSvg.appendChild(svgRefs.routePath);

            // --- BAND 3: Zoomed Bucket Inspector (y=266..512) ---
            svgRefs.chainBandGroup = svgEl('g');

            // Card A: Focused Collision Bucket #93 (big left card x=16..648, y=266..512)
            svgRefs.slot93HeadBox = svgEl('rect', {
                x: 16, y: 266, width: 632, height: 246, rx: 16,
                fill: 'var(--surface-elevated)', stroke: 'var(--grid-line)', 'stroke-width': 2
            });
            svgRefs.chainBandGroup.appendChild(svgRefs.slot93HeadBox);

            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 36, y: 302, fill: 'var(--ink-primary)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '93 号哈希槽（头插桶链）'));

            // Hit badge (shown on #23+ collision)
            var hitBadgeG = svgEl('g', { opacity: 0 });
            hitBadgeG.appendChild(svgEl('rect', {
                x: 432, y: 278, width: 198, height: 34, rx: 9,
                fill: 'var(--c-v2)', stroke: 'var(--c-v2)', 'stroke-width': 1
            }));
            hitBadgeG.appendChild(svgEl('text', {
                x: 531, y: 301, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 20, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '唯一冲突 0 → 1'));
            svgRefs.slot93HitBadge = hitBadgeG;
            svgRefs.chainBandGroup.appendChild(hitBadgeG);

            // 93 号槽 anchor pill
            svgRefs.chainBandGroup.appendChild(svgEl('rect', {
                x: 36, y: 336, width: 132, height: 70, rx: 12,
                fill: 'var(--c-warn-soft)', stroke: 'var(--c-warn)', 'stroke-width': 2
            }));
            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 102, y: 368, 'text-anchor': 'middle', fill: 'var(--c-warn-ink)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '93 号槽'));
            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 102, y: 394, 'text-anchor': 'middle', fill: 'var(--c-warn-ink)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)'
            }, 'heads[93]'));

            // Arrow heads[93] -> node 1
            svgRefs.chainBandGroup.appendChild(svgEl('line', {
                x1: 168, y1: 371, x2: 214, y2: 371, stroke: 'var(--ink-secondary)', 'stroke-width': 2.5
            }));

            // Node 1 (Head of slot #93 chain: empty -> c4 at #5 -> c22 head-inserted at #23!)
            svgRefs.slot93HeadNodeRect = svgEl('rect', {
                x: 218, y: 332, width: 180, height: 78, rx: 12,
                fill: 'var(--surface)', stroke: 'var(--grid-line)', 'stroke-width': 2
            });
            svgRefs.slot93HeadNodeText = svgEl('text', {
                x: 308, y: 366, 'text-anchor': 'middle', fill: 'var(--ink-secondary)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-mono)'
            }, '空槽 (-1)');
            svgRefs.slot93HeadNodeSub = svgEl('text', {
                x: 308, y: 396, 'text-anchor': 'middle', fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 600, 'font-family': 'var(--font-sans)'
            }, '待 #5 写入 c4');
            svgRefs.chainBandGroup.appendChild(svgRefs.slot93HeadNodeRect);
            svgRefs.chainBandGroup.appendChild(svgRefs.slot93HeadNodeText);
            svgRefs.chainBandGroup.appendChild(svgRefs.slot93HeadNodeSub);

            // chainNext arrow -> tail node c4 (appears at #23 head-insertion)
            svgRefs.slot93Arrow1 = svgEl('line', {
                x1: 398, y1: 371, x2: 444, y2: 371, stroke: 'var(--c-v2)', 'stroke-width': 3, opacity: 0
            });
            svgRefs.chainBandGroup.appendChild(svgRefs.slot93Arrow1);

            // Node 2 (Tail of slot #93 chain at #23+: c4 -> -1)
            var tailG = svgEl('g', { opacity: 0 });
            svgRefs.slot93TailNodeRect = svgEl('rect', {
                x: 448, y: 332, width: 180, height: 78, rx: 12,
                fill: 'var(--c-warn-soft)', stroke: 'var(--c-warn)', 'stroke-width': 2.5
            });
            svgRefs.slot93TailNodeText = svgEl('text', {
                x: 538, y: 366, 'text-anchor': 'middle', fill: 'var(--ink-primary)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-mono)'
            }, 'c4 小份馄饨');
            svgRefs.slot93TailNodeSub = svgEl('text', {
                x: 538, y: 396, 'text-anchor': 'middle', fill: 'var(--c-warn-ink)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)'
            }, '→ -1（比对 +1）');
            tailG.appendChild(svgRefs.slot93TailNodeRect);
            tailG.appendChild(svgRefs.slot93TailNodeText);
            tailG.appendChild(svgRefs.slot93TailNodeSub);
            svgRefs.slot93TailNodeG = tailG;
            svgRefs.chainBandGroup.appendChild(tailG);

            // Bottom line inside slot #93 card (fits comfortably inside 632px card width)
            svgRefs.slot93FootText = svgEl('text', {
                x: 36, y: 482, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-mono)'
            }, 'heads[93] → c22 → c4 → -1 · 头插法 (L2241)');
            svgRefs.chainBandGroup.appendChild(svgRefs.slot93FootText);

            // Card B (Right top x=668..1124, y=266..382): Active Current Frame Bucket
            svgRefs.activeSlotBox = svgEl('rect', {
                x: 668, y: 266, width: 456, height: 116, rx: 16,
                fill: 'var(--surface-elevated)', stroke: 'var(--c-v2)', 'stroke-width': 2
            });
            svgRefs.chainBandGroup.appendChild(svgRefs.activeSlotBox);

            svgRefs.activeSlotHeadText = svgEl('text', {
                x: 688, y: 302, fill: 'var(--c-v2)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '当前写入槽位：初始空表');
            svgRefs.activeSlotNodeText = svgEl('text', {
                x: 688, y: 336, fill: 'var(--ink-primary)', 'font-size': 21, 'font-weight': 700, 'font-family': 'var(--font-sans)'
            }, '点击「下一关键帧」查看 #13 / #19 / #23');
            svgRefs.activeSlotStatusText = svgEl('text', {
                x: 688, y: 368, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 600, 'font-family': 'var(--font-sans)'
            }, '256 个空哈希槽已就绪，按槽位直接写入');
            svgRefs.chainBandGroup.appendChild(svgRefs.activeSlotHeadText);
            svgRefs.chainBandGroup.appendChild(svgRefs.activeSlotNodeText);
            svgRefs.chainBandGroup.appendChild(svgRefs.activeSlotStatusText);

            // Card C (Right bottom x=668..1124, y=396..512): Two Landmark Buckets (#161 c12 & #61 c18)
            svgRefs.slot161Node = svgEl('rect', {
                x: 668, y: 396, width: 220, height: 116, rx: 16,
                fill: 'var(--surface-elevated)', stroke: 'var(--grid-line)', 'stroke-width': 1.8
            });
            svgRefs.chainBandGroup.appendChild(svgRefs.slot161Node);
            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 686, y: 430, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 800, 'font-family': 'var(--font-mono)'
            }, '161 号槽'));
            svgRefs.slot161Text = svgEl('text', {
                x: 686, y: 464, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-sans)'
            }, '待 #13 写入 c12');
            svgRefs.chainBandGroup.appendChild(svgRefs.slot161Text);
            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 686, y: 496, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 600, 'font-family': 'var(--font-mono)'
            }, '烧麦 + 热干面 ¥14'));

            svgRefs.slot61Node = svgEl('rect', {
                x: 904, y: 396, width: 220, height: 116, rx: 16,
                fill: 'var(--surface-elevated)', stroke: 'var(--grid-line)', 'stroke-width': 1.8
            });
            svgRefs.chainBandGroup.appendChild(svgRefs.slot61Node);
            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 922, y: 430, fill: 'var(--c-ok)', 'font-size': 20, 'font-weight': 800, 'font-family': 'var(--font-mono)'
            }, '61 号槽 ★'));
            svgRefs.slot61Text = svgEl('text', {
                x: 922, y: 464, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 700, 'font-family': 'var(--font-sans)'
            }, '待 #19 写入 c18');
            svgRefs.chainBandGroup.appendChild(svgRefs.slot61Text);
            svgRefs.chainBandGroup.appendChild(svgEl('text', {
                x: 922, y: 496, fill: 'var(--ink-secondary)', 'font-size': 20, 'font-weight': 600, 'font-family': 'var(--font-mono)'
            }, '最优解 ¥17'));

            hashSvg.appendChild(svgRefs.chainBandGroup);

            // --- Phase Overlay for #30 (quantize-merge) / #31 (state-cap) ---
            var ovG = svgEl('g', { opacity: 0, 'pointer-events': 'none' });
            ovG.appendChild(svgEl('rect', {
                x: 16, y: 266, width: 1108, height: 246, rx: 16,
                fill: 'var(--surface-elevated)', stroke: 'var(--c-warn)', 'stroke-width': 2.5
            }));
            svgRefs.phaseOverlayBadge = svgEl('text', {
                x: 42, y: 310, fill: 'var(--c-warn-ink)', 'font-size': 22, 'font-weight': 800, 'font-family': 'var(--font-mono)'
            }, '');
            svgRefs.phaseOverlayTitle = svgEl('text', {
                x: 42, y: 362, fill: 'var(--ink-primary)', 'font-size': 29, 'font-weight': 800, 'font-family': 'var(--font-sans)'
            }, '');
            svgRefs.phaseOverlayLine1 = svgEl('text', {
                x: 42, y: 414, fill: 'var(--ink-primary)', 'font-size': 24, 'font-weight': 700, 'font-family': 'var(--font-sans)'
            }, '');
            svgRefs.phaseOverlayLine2 = svgEl('text', {
                x: 42, y: 464, fill: 'var(--ink-secondary)', 'font-size': 22, 'font-weight': 600, 'font-family': 'var(--font-mono)'
            }, '');
            ovG.appendChild(svgRefs.phaseOverlayBadge);
            ovG.appendChild(svgRefs.phaseOverlayTitle);
            ovG.appendChild(svgRefs.phaseOverlayLine1);
            ovG.appendChild(svgRefs.phaseOverlayLine2);
            svgRefs.phaseOverlayGroup = ovG;
            hashSvg.appendChild(ovG);
        }

        var s05KeyframeBtn = document.getElementById('s05KeyframeBtn');
        var s05PrevBtn = document.getElementById('s05PrevBtn');
        var s05NextBtn = document.getElementById('s05NextBtn');
        var s05ResetBtn = document.getElementById('s05ResetBtn');
        var s05KfDots = document.querySelectorAll('#s05KfRail .s05-kf-dot');

        var s05StepCounterEl = document.getElementById('s05StepCounter');
        var s05PhaseBadgeEl = document.getElementById('s05PhaseBadge');
        var s05StructTagEl = document.getElementById('s05StructTag');
        var s05V1ValEl = document.getElementById('s05V1Visits');
        var s05V2ValEl = document.getElementById('s05V2Visits');
        var s05V1BarEl = document.getElementById('s05V1Bar');
        var s05V2BarEl = document.getElementById('s05V2Bar');
        var s05V1SubEl = document.getElementById('s05V1Sub');
        var s05V2SubEl = document.getElementById('s05V2Sub');
        var s05V2BoxEl = document.getElementById('s05V2Box');
        var s05BestCardEl = document.getElementById('s05BestCard');
        var s05BestKickerEl = document.getElementById('s05BestKicker');
        var s05BestBadgeEl = document.getElementById('s05BestBadge');
        var s05BestDishEl = document.getElementById('s05BestDish');
        var s05BestMetricsEl = document.getElementById('s05BestMetrics');
        var s05NarrationEl = document.getElementById('s05NarrationText');

        var phaseMap05 = {
            'root': '初始空表',
            'exact-dominance': '哈希桶链查重',
            'quantize-merge': '近似分桶合并',
            'state-cap': '上限截断留 10',
            'budget-witness': '保留低价候选',
            'result': '最终定案'
        };

        function getNextS05Keyframe(curIdx) {
            for (var i = 0; i < s05Keyframes.length; i++) {
                if (s05Keyframes[i].idx > curIdx) return s05Keyframes[i];
            }
            return s05Keyframes[0];
        }

        function getDishNames(offerIds) {
            return (offerIds || []).map(function (id) {
                return offerMap[id] ? offerMap[id].dishName : id;
            }).join(' + ');
        }

        var s05SecondBurstTimer = null;

        function renderDpFrame(idx, animate) {
            if (!dpFrames.length) return;
            if (s05SecondBurstTimer) { clearTimeout(s05SecondBurstTimer); s05SecondBurstTimer = null; }

            s05Idx = Math.max(0, Math.min(dpFrames.length - 1, idx));
            var f = dpFrames[s05Idx];
            var step = f.step;

            if (s05StepCounterEl) s05StepCounterEl.textContent = '第 ' + step + ' / ' + dpFrames.length + ' 帧';
            if (s05PhaseBadgeEl) {
                s05PhaseBadgeEl.textContent = phaseMap05[f.phase] || f.phase;
                var toneCls = 'tone-v2';
                if (f.phase === 'quantize-merge' || f.phase === 'state-cap') toneCls = 'tone-warn';
                else if (f.phase === 'result') toneCls = 'tone-ok';
                s05PhaseBadgeEl.className = 'tag ' + toneCls;
            }
            if (s05StructTagEl) {
                if (f.phase === 'quantize-merge') {
                    s05StructTagEl.textContent = '超限近似分桶 · planner.cpp:2295';
                    s05StructTagEl.className = 'tag tone-warn mono';
                } else if (f.phase === 'state-cap') {
                    s05StructTagEl.textContent = '排序截断 · maxDpStates=10';
                    s05StructTagEl.className = 'tag tone-warn mono';
                } else {
                    s05StructTagEl.textContent = 'tableCap=256 · heads[93] · planner.cpp:2241';
                    s05StructTagEl.className = 'tag tone-v2 mono';
                }
            }

            // Exact real visit counts strictly following algo-animation-data.json
            var v1Visits = 0;
            var v2Visits = 0;
            var stepV1Scanned = 0;
            var v1SubText = '初始状态，尚未开始扫描';
            var v2SubText = '前 22 步均命中空槽，桶链走访为 0 次';
            var isCollisionFrame = (step === 23);

            if (f.comparisons) {
                v1Visits = f.comparisons.v1LinearVisits;
                v2Visits = f.comparisons.v2ChainVisits;
                v1SubText = '精确查重累计线性扫描 378 次';
                v2SubText = '全程仅第 23 步在 93 号槽比对 1 次（378 vs 1）';
            } else if (f.v1 && f.v2) {
                v1Visits = f.v1.cumulativeVisits;
                v2Visits = f.v2.cumulativeVisits;
                stepV1Scanned = f.v1.visitedStateIds ? f.v1.visitedStateIds.length : 0;
                v1SubText = '本步扫描 ' + stepV1Scanned + ' 项 · 累计 ' + v1Visits + ' 次';
                if (f.v2.visitedStateIds && f.v2.visitedStateIds.length > 0) {
                    v2SubText = '93 号槽命中已有节点 ' + f.v2.visitedStateIds.join(', ') + '，仅比对 1 次（0 → 1）';
                } else {
                    v2SubText = '命中 ' + f.v2.slot + ' 号空槽（比对 +0 · 累计 ' + v2Visits + ' 次）';
                }
            } else if (f.phase !== 'root') {
                var f29 = dpFrames[28];
                if (f29 && f29.v1 && f29.v2) {
                    v1Visits = f29.v1.cumulativeVisits;
                    v2Visits = f29.v2.cumulativeVisits;
                }
                v1SubText = '精确查重已累计线性扫描 ' + v1Visits + ' 次';
                v2SubText = '精确查重仅走访 ' + v2Visits + ' 次；进入后续合并与截断';
            }

            if (s05V1ValEl) s05V1ValEl.textContent = String(v1Visits);
            if (s05V2ValEl) s05V2ValEl.textContent = String(v2Visits);
            if (s05V1BarEl) s05V1BarEl.style.width = Math.min(100, (v1Visits / 378) * 100).toFixed(1) + '%';
            if (s05V2BarEl) s05V2BarEl.style.width = (v2Visits > 0 ? 5.5 : 0) + '%';
            if (s05V1SubEl) s05V1SubEl.textContent = v1SubText;
            if (s05V2SubEl) s05V2SubEl.textContent = v2SubText;
            if (s05V2BoxEl) s05V2BoxEl.classList.toggle('is-hit', isCollisionFrame);

            // Update SVG Band 1 (v1 28-cell linear scan strip) incrementally
            var keptSet = {};
            (f.stateTable || []).forEach(function (id) { keptSet[id] = true; });
            var prunedSet = {};
            (f.pruned || []).forEach(function (id) { prunedSet[id] = true; });
            var focusId = f.highlight && f.highlight.candidateId ? f.highlight.candidateId : null;
            var scannedSet = {};
            if (f.v1 && f.v1.visitedStateIds) {
                f.v1.visitedStateIds.forEach(function (id) { scannedSet[id] = true; });
            }

            if (svgRefs.v1LabelSub) {
                svgRefs.v1LabelSub.textContent = (f.v1 ? ('本步扫描 ' + stepV1Scanned + ' 项 · 累计 ' + v1Visits + ' 次') : ('累计扫描 ' + v1Visits + ' 次'));
            }

            svgRefs.v1Cells.forEach(function (cell) {
                var cid = cell.id;
                var inserted = (candInsertStep[cid] || 99) <= step;
                if (prunedSet[cid]) {
                    cell.rect.setAttribute('fill', 'var(--c-cut-soft)');
                    cell.rect.setAttribute('stroke', 'var(--c-cut)');
                    cell.rect.setAttribute('stroke-dasharray', '4 2');
                    cell.rect.setAttribute('opacity', '0.55');
                    cell.txt.setAttribute('fill', 'var(--c-cut)');
                } else if (focusId === cid) {
                    cell.rect.setAttribute('fill', 'var(--c-v2)');
                    cell.rect.setAttribute('stroke', 'var(--c-v2)');
                    cell.rect.removeAttribute('stroke-dasharray');
                    cell.rect.setAttribute('opacity', '1');
                    cell.txt.setAttribute('fill', '#FFFFFF');
                } else if (scannedSet[cid]) {
                    cell.rect.setAttribute('fill', 'var(--c-cut-soft)');
                    cell.rect.setAttribute('stroke', 'var(--c-cut)');
                    cell.rect.removeAttribute('stroke-dasharray');
                    cell.rect.setAttribute('opacity', '1');
                    cell.txt.setAttribute('fill', 'var(--c-cut)');
                } else if (keptSet[cid] || inserted) {
                    cell.rect.setAttribute('fill', 'var(--c-v2-soft)');
                    cell.rect.setAttribute('stroke', 'var(--c-v2)');
                    cell.rect.removeAttribute('stroke-dasharray');
                    cell.rect.setAttribute('opacity', '1');
                    cell.txt.setAttribute('fill', 'var(--c-v2)');
                } else {
                    cell.rect.setAttribute('fill', 'var(--surface-elevated)');
                    cell.rect.setAttribute('stroke', 'var(--grid-line)');
                    cell.rect.removeAttribute('stroke-dasharray');
                    cell.rect.setAttribute('opacity', '0.45');
                    cell.txt.setAttribute('fill', 'var(--ink-secondary)');
                }
            });

            // Update SVG Band 2 (256-drawer ruler ticks, pointer & laser probe beam)
            Object.keys(svgRefs.rulerTicks).forEach(function (cid) {
                var tk = svgRefs.rulerTicks[cid];
                var insStep = candInsertStep[cid] || 99;
                if (step >= insStep) {
                    tk.el.setAttribute('opacity', prunedSet[cid] ? '0.28' : '1');
                    tk.el.setAttribute('fill', focusId === cid ? 'var(--c-warn)' : (tk.slot === 93 ? 'var(--c-warn)' : 'var(--c-v2)'));
                } else {
                    tk.el.setAttribute('opacity', '0');
                }
            });

            if (f.v2 && typeof f.v2.slot === 'number' && svgRefs.rulerPtr && svgRefs.rulerPtrText && svgRefs.routePath) {
                var px = 24 + (f.v2.slot / 255) * 1092;
                var lblX = Math.max(114, Math.min(1026, px));
                svgRefs.rulerPtr.setAttribute('points', (px - 6) + ',189 ' + (px + 6) + ',189 ' + px + ',199');
                svgRefs.rulerPtr.setAttribute('opacity', '1');
                svgRefs.rulerPtr.setAttribute('fill', 'var(--c-v2)');
                if (svgRefs.rulerPtrBg) {
                    svgRefs.rulerPtrBg.setAttribute('x', (lblX - 98).toFixed(1));
                    svgRefs.rulerPtrBg.setAttribute('opacity', '0.96');
                }
                svgRefs.rulerPtrText.setAttribute('x', lblX.toFixed(1));
                svgRefs.rulerPtrText.setAttribute('opacity', '1');
                svgRefs.rulerPtrText.textContent = (focusId || '') + ' → 槽 #' + f.v2.slot;

                // Laser beam from candidate cell down to ruler slot
                var srcCell = focusId ? svgRefs.v1CellMap[focusId] : null;
                if (srcCell && svgRefs.laserBeam && svgRefs.laserDot) {
                    var sx = srcCell.cx;
                    var sy = srcCell.by;
                    var midY = 128;
                    var beamD = 'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) +
                        ' L ' + sx.toFixed(1) + ' ' + midY +
                        ' L ' + px.toFixed(1) + ' ' + midY +
                        ' L ' + px.toFixed(1) + ' 200';
                    svgRefs.laserBeam.setAttribute('d', beamD);
                    svgRefs.laserBeam.setAttribute('stroke', 'var(--c-v2)');
                    svgRefs.laserBeam.setAttribute('opacity', '0.78');
                    svgRefs.laserDot.setAttribute('cx', px.toFixed(1));
                    svgRefs.laserDot.setAttribute('cy', '211');
                    svgRefs.laserDot.setAttribute('opacity', '1');
                    if (animate) {
                        playOneShotStroke(svgRefs.laserBeam, 340);
                    }
                }

                var destX = (f.v2.slot === 93) ? 308 : 896;
                svgRefs.routePath.setAttribute('d', 'M ' + px.toFixed(1) + ' 222 L ' + px.toFixed(1) + ' 252 L ' + destX + ' 252 L ' + destX + ' 266');
                svgRefs.routePath.setAttribute('opacity', '1');
                svgRefs.routePath.setAttribute('stroke', 'var(--c-v2)');
                if (animate) {
                    playOneShotStroke(svgRefs.routePath, 300);
                }
            } else {
                if (svgRefs.rulerPtr) svgRefs.rulerPtr.setAttribute('opacity', '0');
                if (svgRefs.rulerPtrBg) svgRefs.rulerPtrBg.setAttribute('opacity', '0');
                if (svgRefs.rulerPtrText) svgRefs.rulerPtrText.setAttribute('opacity', '0');
                if (svgRefs.routePath) svgRefs.routePath.setAttribute('opacity', '0');
                if (svgRefs.laserBeam) svgRefs.laserBeam.setAttribute('opacity', '0');
                if (svgRefs.laserDot) svgRefs.laserDot.setAttribute('opacity', '0');
            }

            // Update SVG Band 3 (Zoomed drawer cards vs Phase Overlay for #30-#31)
            var showPhaseOverlay = (f.phase === 'quantize-merge' || f.phase === 'state-cap');
            if (svgRefs.chainBandGroup && svgRefs.phaseOverlayGroup) {
                svgRefs.chainBandGroup.setAttribute('opacity', showPhaseOverlay ? '0' : '1');
                svgRefs.phaseOverlayGroup.setAttribute('opacity', showPhaseOverlay ? '1' : '0');
            }

            if (showPhaseOverlay && svgRefs.phaseOverlayTitle) {
                if (f.phase === 'quantize-merge') {
                    svgRefs.phaseOverlayBadge.textContent = '第 30 步 · 超限近似分桶（开放寻址 · planner.cpp:2295）';
                    svgRefs.phaseOverlayTitle.textContent = '营养接近的状态归入同桶，只保留偏差更低者';
                    svgRefs.phaseOverlayLine1.textContent = '保留 c26 奥尔良鸡丁套餐（更优）｜合并去除 c27 醋溜木须套餐';
                    svgRefs.phaseOverlayLine2.textContent = '28 个精确状态 → 合并为 27 桶（20 kcal / 50 dg 分桶）；精确查重仍为 378 vs 1';
                } else {
                    svgRefs.phaseOverlayBadge.textContent = '第 31 步 · 状态上限截断（maxDpStates = ' + (f.maxDpStates || 10) + '）';
                    svgRefs.phaseOverlayTitle.textContent = '28 状态 → 27 桶 → 按偏差排序，保留前 10 项、淘汰后 17 项';
                    svgRefs.phaseOverlayLine1.textContent = '保留前 10 名候选（含最优解 c18、c14、c12），淘汰末尾 17 项';
                    svgRefs.phaseOverlayLine2.textContent = '第 32 步会额外保留最低价候选 c1（鸡蛋汤 ¥3），防止低预算场景无解';
                }
            } else {
                // Slot #93 state (strictly keeps head-insertion order: heads[93] -> c22 -> c4 -> -1)
                var hasC4 = step >= 5;
                var hasC22 = step >= 23;
                if (svgRefs.slot93HeadBox) {
                    svgRefs.slot93HeadBox.setAttribute('stroke', isCollisionFrame ? 'var(--c-v2)' : (hasC4 ? 'var(--c-warn)' : 'var(--grid-line)'));
                    svgRefs.slot93HeadBox.setAttribute('stroke-width', isCollisionFrame ? '3.5' : '2');
                }
                if (svgRefs.slot93HeadNodeRect && svgRefs.slot93HeadNodeText && svgRefs.slot93HeadNodeSub) {
                    if (hasC22) {
                        svgRefs.slot93HeadNodeRect.setAttribute('fill', 'var(--c-v2-soft)');
                        svgRefs.slot93HeadNodeRect.setAttribute('stroke', 'var(--c-v2)');
                        svgRefs.slot93HeadNodeText.setAttribute('fill', 'var(--c-v2)');
                        svgRefs.slot93HeadNodeText.textContent = 'c22 头插节点';
                        svgRefs.slot93HeadNodeSub.setAttribute('fill', 'var(--ink-primary)');
                        svgRefs.slot93HeadNodeSub.textContent = 'next → c4';
                    } else if (hasC4) {
                        svgRefs.slot93HeadNodeRect.setAttribute('fill', 'var(--c-v2-soft)');
                        svgRefs.slot93HeadNodeRect.setAttribute('stroke', 'var(--c-v2)');
                        svgRefs.slot93HeadNodeText.setAttribute('fill', 'var(--ink-primary)');
                        svgRefs.slot93HeadNodeText.textContent = 'c4 小份馄饨';
                        svgRefs.slot93HeadNodeSub.setAttribute('fill', 'var(--ink-secondary)');
                        svgRefs.slot93HeadNodeSub.textContent = '¥5 · 263 大卡';
                    } else {
                        svgRefs.slot93HeadNodeRect.setAttribute('fill', 'var(--surface)');
                        svgRefs.slot93HeadNodeRect.setAttribute('stroke', 'var(--grid-line)');
                        svgRefs.slot93HeadNodeText.setAttribute('fill', 'var(--ink-secondary)');
                        svgRefs.slot93HeadNodeText.textContent = '空槽 (-1)';
                        svgRefs.slot93HeadNodeSub.setAttribute('fill', 'var(--ink-secondary)');
                        svgRefs.slot93HeadNodeSub.textContent = '待 #5 写入 c4';
                    }
                }
                if (svgRefs.slot93Arrow1) svgRefs.slot93Arrow1.setAttribute('opacity', hasC22 ? '1' : '0');
                if (svgRefs.slot93TailNodeG) {
                    svgRefs.slot93TailNodeG.setAttribute('opacity', hasC22 ? '1' : '0');
                    if (svgRefs.slot93TailNodeRect && svgRefs.slot93TailNodeSub) {
                        svgRefs.slot93TailNodeRect.setAttribute('fill', isCollisionFrame ? 'var(--c-warn-soft)' : 'var(--surface)');
                        svgRefs.slot93TailNodeRect.setAttribute('stroke', isCollisionFrame ? 'var(--c-warn)' : 'var(--grid-line)');
                        svgRefs.slot93TailNodeSub.textContent = isCollisionFrame ? '→ -1（比对 +1）' : '→ -1（链尾）';
                    }
                }
                if (svgRefs.slot93HitBadge) svgRefs.slot93HitBadge.setAttribute('opacity', hasC22 ? '1' : '0');

                // Active Bucket Card
                if (f.v2 && focusId && candMap[focusId]) {
                    var fc = candMap[focusId];
                    var compactNames = (fc.offerIds || []).map(function (id) {
                        var n = offerMap[id] ? offerMap[id].dishName : id;
                        return n.replace('南方小馄饨', '馄饨');
                    }).join(' + ');
                    svgRefs.activeSlotHeadText.textContent = '当前命中：' + f.v2.slot + ' 号哈希槽';
                    svgRefs.activeSlotNodeText.textContent = focusId + ' · ' + compactNames;
                    svgRefs.activeSlotStatusText.textContent = isCollisionFrame
                        ? '槽内已有 c4，仅比对 1 次后头插入链'
                        : '目标槽为空，直接写入（比对 0 次）';
                    svgRefs.activeSlotBox.setAttribute('stroke', isCollisionFrame ? 'var(--c-warn)' : 'var(--c-v2)');
                } else if (f.phase === 'result') {
                    svgRefs.activeSlotHeadText.textContent = '最终最优：61 号哈希槽 (c18)';
                    svgRefs.activeSlotNodeText.textContent = '鸡蛋汤 + 烧麦 + 热干面';
                    svgRefs.activeSlotStatusText.textContent = '¥17 · 1,049 大卡 · 5,932 bp（378 vs 1）';
                    svgRefs.activeSlotBox.setAttribute('stroke', 'var(--c-ok)');
                } else if (f.phase === 'budget-witness') {
                    svgRefs.activeSlotHeadText.textContent = '低价保底：90 号哈希槽 (c1)';
                    svgRefs.activeSlotNodeText.textContent = 'c1 · 鸡蛋汤（最低价候选）';
                    svgRefs.activeSlotStatusText.textContent = '¥3 · 108 大卡 · 防止预算收紧后无解';
                    svgRefs.activeSlotBox.setAttribute('stroke', 'var(--c-warn)');
                } else {
                    svgRefs.activeSlotHeadText.textContent = '当前写入槽位：初始空表';
                    svgRefs.activeSlotNodeText.textContent = '点击「下一关键帧」查看 #13 / #19 / #23';
                    svgRefs.activeSlotStatusText.textContent = '256 个空哈希槽已就绪，按槽位直接写入';
                    svgRefs.activeSlotBox.setAttribute('stroke', 'var(--grid-line)');
                }

                // Landmark cards #161 (c12 at #13) and #61 (c18 at #19)
                if (svgRefs.slot161Node && svgRefs.slot161Text) {
                    var hasC12 = step >= 13;
                    svgRefs.slot161Node.setAttribute('stroke', hasC12 ? 'var(--c-v2)' : 'var(--grid-line)');
                    svgRefs.slot161Node.setAttribute('fill', step === 13 ? 'var(--c-v2-soft)' : 'var(--surface-elevated)');
                    svgRefs.slot161Text.textContent = hasC12 ? '已入槽 c12（0 次）' : '待 #13 写入 c12';
                    svgRefs.slot161Text.setAttribute('fill', hasC12 ? 'var(--c-v2)' : 'var(--ink-secondary)');
                }
                if (svgRefs.slot61Node && svgRefs.slot61Text) {
                    var hasC18 = step >= 19;
                    svgRefs.slot61Node.setAttribute('stroke', hasC18 ? 'var(--c-ok)' : 'var(--grid-line)');
                    svgRefs.slot61Node.setAttribute('fill', (step === 19 || step === 33) ? 'var(--c-ok-soft)' : 'var(--surface-elevated)');
                    svgRefs.slot61Text.textContent = hasC18 ? '已入槽 c18（最优）' : '待 #19 写入 c18';
                    svgRefs.slot61Text.setAttribute('fill', hasC18 ? 'var(--c-ok)' : 'var(--ink-secondary)');
                }
            }

            // Keynote climax burstRing right on 93 号槽 center at step #23!
            if (animate && isCollisionFrame && s05SvgWrap) {
                var burstPt = svgPointToWrapPx(s05SvgWrap, 1140, 520, 308, 371);
                safeBurstRing(s05SvgWrap, burstPt.x, burstPt.y, 'var(--c-v2)');
                s05SecondBurstTimer = setTimeout(function () {
                    safeBurstRing(s05SvgWrap, burstPt.x, burstPt.y, 'var(--c-warn)');
                }, 140);
                safeFlashLift(s05V2BoxEl);
            }

            // Right Side: Current Best Card
            var isWinnerStep = (step === 19 || step === 33);
            if (s05BestCardEl) s05BestCardEl.classList.toggle('is-winner', isWinnerStep);
            if (f.currentBest) {
                var cb = f.currentBest;
                if (s05BestKickerEl) {
                    s05BestKickerEl.textContent = f.phase === 'result'
                        ? '最终最优解（优于贪心 16 元方案）'
                        : (f.phase === 'budget-witness' ? '低价保底候选' : '当前最优组合');
                }
                if (s05BestBadgeEl) s05BestBadgeEl.textContent = cb.candidateId;
                if (s05BestDishEl) s05BestDishEl.textContent = getDishNames(cb.offerIds);
                if (s05BestMetricsEl) {
                    s05BestMetricsEl.textContent = fmtYuan(cb.priceCents) + ' · ' + fmtInt(cb.energyKcal) + ' 大卡 · ' + fmtInt(cb.deviationBp) + ' bp';
                }
            } else if (f.phase === 'state-cap') {
                if (s05BestKickerEl) s05BestKickerEl.textContent = '截断后保留前 10 项';
                if (s05BestBadgeEl) s05BestBadgeEl.textContent = '留 10 / 汰 17';
                if (s05BestDishEl) s05BestDishEl.textContent = '榜首保留 c18（鸡蛋汤 + 烧麦 + 热干面）';
                if (s05BestMetricsEl) s05BestMetricsEl.textContent = '28 状态 → 27 桶 → 保留前 10 项';
            } else {
                if (s05BestKickerEl) s05BestKickerEl.textContent = '当前最优组合';
                if (s05BestBadgeEl) s05BestBadgeEl.textContent = '初始空表';
                if (s05BestDishEl) s05BestDishEl.textContent = '等待 28 个合法单餐依次入表';
                if (s05BestMetricsEl) s05BestMetricsEl.textContent = '预算 ≤ ¥18 · 午餐目标 1,053 大卡';
            }

            if (animate && isWinnerStep) {
                safeFlashLift(s05BestCardEl);
            }

            // Right Side: Step narration tailored to keyframes
            if (s05NarrationEl) {
                if (step === 13) {
                    s05NarrationEl.textContent = '第 13 步：烧麦 + 热干面（14 元）直接写入 161 号空槽。此时旧版线性扫描已累计 66 次，新版桶链比对仍为 0 次。';
                } else if (step === 19) {
                    s05NarrationEl.textContent = '第 19 步：生成 17 元最优组合「鸡蛋汤 + 烧麦 + 热干面」（1,049 大卡），直接写入 61 号空槽，桶链比对仍为 0 次。';
                } else if (step === 23) {
                    s05NarrationEl.textContent = '第 23 步：c22 映射到 93 号槽并与已有节点 c4 比对 1 次（0 → 1），随后以头插法挂成「heads[93] → c22 → c4 → -1」；旧版此刻已扫描 231 次。';
                } else if (step === 29) {
                    s05NarrationEl.textContent = '28 个候选全部完成精确查重：旧版线性扫描累计走访 378 次，新版 256 槽哈希桶链总共只走访 1 次。';
                } else if (step === 30) {
                    s05NarrationEl.textContent = '当状态数超限时启动近似分桶，把热量与营养接近的状态归入同一桶，保留偏差更低的奥尔良鸡丁套餐，合并去除醋溜木须套餐。';
                } else if (step === 31) {
                    s05NarrationEl.textContent = '按状态上限 10 截断：将 27 个桶按营养偏差排序，保留前 10 项，淘汰末尾 17 项。';
                } else if (step === 33) {
                    s05NarrationEl.textContent = '最终定案：鸡蛋汤 + 烧麦 + 热干面（17 元 · 1,049 大卡 · 5,932 bp），比贪心方案多花 1 元，营养偏差减少 340 bp。';
                } else {
                    s05NarrationEl.textContent = f.narration || '';
                }
            }

            if (s05KeyframeBtn) {
                var nxt = getNextS05Keyframe(s05Idx);
                s05KeyframeBtn.textContent = (s05Idx >= dpFrames.length - 1)
                    ? ('重播关键帧（' + nxt.label + '）')
                    : ('下一关键帧（' + nxt.label + '）');
            }

            Array.prototype.forEach.call(s05KfDots, function (dot) {
                var dIdx = parseInt(dot.getAttribute('data-step-idx'), 10);
                dot.classList.toggle('is-active', dIdx === s05Idx);
            });

            if (s05PrevBtn) s05PrevBtn.disabled = s05Idx === 0;
            if (s05NextBtn) s05NextBtn.disabled = s05Idx === dpFrames.length - 1;
        }

        if (s05KeyframeBtn) {
            s05KeyframeBtn.addEventListener('click', function () {
                var nxt = getNextS05Keyframe(s05Idx);
                renderDpFrame(nxt.idx, true);
            });
        }
        if (s05PrevBtn) s05PrevBtn.addEventListener('click', function () { renderDpFrame(s05Idx - 1, true); });
        if (s05NextBtn) s05NextBtn.addEventListener('click', function () { renderDpFrame(s05Idx + 1, true); });
        if (s05ResetBtn) s05ResetBtn.addEventListener('click', function () { renderDpFrame(0, false); });
        Array.prototype.forEach.call(s05KfDots, function (dot) {
            dot.addEventListener('click', function () {
                var dIdx = parseInt(dot.getAttribute('data-step-idx'), 10);
                if (!isNaN(dIdx)) renderDpFrame(dIdx, true);
            });
        });
        renderDpFrame(0, false);

        /* =====================================================
           SLIDE LIFECYCLE HOOK
           ===================================================== */
        document.addEventListener('deck:slidechange', function (e) {
            var num = e && e.detail ? e.detail.slideNumber : 0;
            if (num === 2) {
                playS02EnterEffects();
            } else {
                cancelS02Anims();
            }
            if (num !== 5 && s05SecondBurstTimer) {
                clearTimeout(s05SecondBurstTimer);
                s05SecondBurstTimer = null;
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSlides01To05);
    } else {
        initSlides01To05();
    }
})();
