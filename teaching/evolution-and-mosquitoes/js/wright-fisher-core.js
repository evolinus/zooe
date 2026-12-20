// Shared engine behind the Drift & Selection Room.
//
// Both rooms are the same Wright-Fisher machinery — population grid, spinning
// wheel, frequency/binomial/variance charts, history scrubber, "run 10
// simulations" — differing only in how the sampling probability for the next
// generation is computed. Drift Room samples directly from the current
// frequency; with s above 0 it is first reweighted by a fitness advantage before
// sampling. That single function (`cfg.samplingFreq`) is the one thing each
// room supplies; everything else lives here once.
//
// To add a new room built on this same engine: call createWrightFisherRoom
// with a new `suffix` (matching a `_<suffix>` id convention in the HTML) and
// a `samplingFreq(freq, state)` function. Set `selection: true` if the room
// should show the deterministic reference trajectory, the pre-adjustment
// wheel marker, and the "N·f′" binomial label — see selection-room.js.
function createWrightFisherRoom(cfg) {
  const suffix = cfg.suffix;
  const id = (name) => document.getElementById(`${name}_${suffix}`);

  const DOM = {
    sliderN: id('sliderN'),
    sliderF: id('sliderF'),
    sliderG: id('sliderG'),
    sliderS: id('sliderS'), // only present in rooms with selection: true
    nVal: id('nVal'),
    fVal: id('fVal'),
    gVal: id('gVal'),
    sVal: id('sVal'),
    btnRun: id('btnRun'),
    btnRun10: id('btnRun10'),
    btnPause: id('btnPause'),
    btnReset: id('btnReset'),
    genDisp: id('genDisplay'),
    spinDisp: id('spinDisplay'),
    freqDisp: id('freqDisplay'),
    deltaFDisp: id('deltaFDisplay'),
    statusBar: id('statusBar'),
    fixBanner: id('fixBanner'),
    wheelCvs: id('wheelCanvas'),
    popCvs: id('popCanvas'),
    chartCvs: id('chartCanvas'),
    timeScrubber: id('timeScrubber'),
    scrubVal: id('scrubVal'),
    legendA: id('legendA'),
    legenda: id('legenda'),
    singleRunStage: id('singleRunStage'),
    readingRow: id('readingRow'),
    scrubberRow: id('scrubberRow'),
    chartWrap: id('chartWrap'),
    multiRunSummary: id('multiRunSummary')
  };

  const CTX = {
    w: DOM.wheelCvs.getContext('2d'),
    p: DOM.popCvs.getContext('2d'),
    c: DOM.chartCvs.getContext('2d')
  };

  // English is written here; js/i18n-it.js overrides by key. See js/i18n.js.
  const T = (key, en, vars) => (window.I18N ? I18N.t(key, en, vars)
    : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

  const COLORS = {
    paper: '#EDE6D6',
    paperDim: '#E2D9C4',
    ink: '#262220',
    inkSoft: '#5A5249',
    rule: '#cabfa8',
    alleleA: '#2E5C8A',
    alleleB: '#A8442A',
    stamp: '#C08A2E', // canvas contexts can't resolve var(--stamp), so mirror it literally here
    deterministic: '#262220' // dashed reference line for the noise-free selection trajectory
  };

  // Ten visually distinct colors for the "Run 10 Simulations" overlay chart.
  const MULTI_RUN_COLORS = [
    '#3D6E6E', '#A8442A', '#7A5C99', '#C08A2E', '#3C6E3F',
    '#8B3E62', '#3A5A8C', '#B5651D', '#4F7CAC', '#9B4F4F'
  ];

  let state = {
    N: 50, f: 0.5, G: 100, s: cfg.selection ? (cfg.defaultS ?? 0.1) : 0,
    running: false, stopFlag: false,
    pauseRequested: false, paused: false,
    resumeResolve: null,
    wheelAngle: 0, wheelAnim: null,
    freqHistory: [], population: [],
    historyCache: [],
    detHistory: [],
    multiRunMode: false, multiRuns: [], multiRunning: false,
    // Set the moment the reader moves the generations slider, after which the
    // default stops following N and s. Their number, not ours.
    gTouched: false
  };

  // Every individual carries one copy of the gene, so the population array is
  // simply N entries of 'A' or 'B' and the pool sampled each generation is N.
  function countAlleles(pop) {
    const a = pop.filter(x => x === 'A').length;
    return { a, total: pop.length };
  }

  // The deterministic starting population at the chosen initial frequency —
  // individuals are assigned to hit f as closely as rounding allows and then
  // shuffled, rather than drawn with fresh sampling noise.
  function makeInitialPopulation(f) {
    const countA = Math.round(f * state.N);
    const pop = [];
    for (let i = 0; i < state.N; i++) pop.push(i < countA ? 'A' : 'B');
    shuffle(pop);
    const counted = countAlleles(pop);
    return { pop, freq: counted.a / counted.total };
  }

  // The sampling probability actually used to draw each individual for the
  // next generation. For Drift Room this is just the current frequency; for
  // s above 0 it's been reweighted by fitness first. Reused as the
  // no-noise recursion for the deterministic reference trajectory too.
  function samplingFreq(freq) {
    return cfg.samplingFreq(freq, state);
  }

  const _rBuf = new Uint32Array(1);
  function cryptoRand() {
    crypto.getRandomValues(_rBuf);
    return _rBuf[0] / 0x100000000;
  }

  function cryptoRandBatch(count) {
    const buf = new Uint32Array(count);
    crypto.getRandomValues(buf);
    const out = new Float64Array(count);
    for (let i = 0; i < count; i++) out[i] = buf[i] / 0x100000000;
    return out;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

  function applyGCap() {
    const maxG = Math.floor(4.5 * state.N);
    DOM.sliderG.max = maxG;
    if (state.G > maxG) {
      state.G = maxG; DOM.sliderG.value = state.G; DOM.gVal.textContent = state.G;
    }
  }

  // How long the run needs to be to show what the room is about. Both figures
  // are the textbook diffusion results for a haploid population of N gene
  // copies:
  //
  //   neutral    E[T_fix] ≈ 2N
  //   selected   E[T_fix] ≈ (2/s)·ln N     — the deterministic sweep time
  //
  // The selected figure runs away as s approaches zero, where the honest
  // answer is that drift decides and fixation takes the neutral time. So it is
  // capped at the neutral value, which also covers s = 0 without a special case.
  function expectedFixationTime() {
    const neutral = 2 * state.N;
    if (!DOM.sliderS || !state.s) return neutral;
    return Math.min((2 / state.s) * Math.log(state.N), neutral);
  }

  // Half as long again as the fixation time, so a run at the default settings
  // has room to finish rather than stopping part-way through the wander.
  function defaultG() {
    const g = Math.round(1.5 * expectedFixationTime());
    return Math.max(+DOM.sliderG.min, Math.min(g, +DOM.sliderG.max));
  }

  function applyDefaultG() {
    if (state.gTouched) return;
    state.G = defaultG();
    DOM.sliderG.value = state.G;
    DOM.gVal.textContent = state.G;
  }

  // Computes the noise-free trajectory selection alone would produce, with no
  // sampling drift — the reference dashed line. For Drift Room (identity
  // samplingFreq) this is just flat at f0, so it's only drawn when
  // cfg.selection is true.
  function computeDeterministicHistory(f0, G) {
    const hist = [f0];
    let f = f0;
    for (let g = 1; g <= G; g++) {
      f = samplingFreq(f);
      hist.push(f);
    }
    return hist;
  }

  // A control moved while the room is idle. In the single-run view that is a
  // fresh start at the new settings. The ten-run view keeps its place, but its
  // ten runs were made at the old settings and answer a question nobody is
  // asking any more, so they are cleared: what it shows instead is the
  // expectation for the new settings and the point the next ten will start
  // from — the same thing init() leaves on the single-run chart.
  function onControl() {
    if (state.running || state.multiRunning) return;
    if (!state.multiRunMode) { init(); return; }
    state.detHistory = computeDeterministicHistory(state.f, state.G);
    state.multiRuns = Array.from({ length: 10 }, () => [state.f]);
    DOM.multiRunSummary.textContent = '';
    setStatus(() => T('wf.ready10', 'Ready. Press Run 10 Simulations.'));
    drawMultiChart(state.multiRuns, state.G);
  }

  DOM.sliderN.addEventListener('input', () => {
    state.N = +DOM.sliderN.value; DOM.nVal.textContent = state.N;
    applyGCap(); applyDefaultG();
    onControl();
  });

  DOM.sliderF.addEventListener('input', () => {
    state.f = +DOM.sliderF.value; DOM.fVal.textContent = state.f.toFixed(2);
    onControl();
  });

  DOM.sliderG.addEventListener('input', () => {
    state.gTouched = true;
    state.G = +DOM.sliderG.value; DOM.gVal.textContent = state.G;
    if (state.multiRunMode) onControl();
    else if (!state.running) {
      state.detHistory = computeDeterministicHistory(state.f, state.G);
      drawChart(state.freqHistory, state.G);
    }
  });

  if (DOM.sliderS) {
    DOM.sliderS.addEventListener('input', () => {
      state.s = +DOM.sliderS.value; DOM.sVal.textContent = state.s.toFixed(2);
      applyDefaultG();
      onControl();
    });
  }

  // The population legend. An individual carries one gene copy, so it IS an
  // allele. innerHTML, not textContent: the allele symbol is italic and its
  // index is not.
  function updateLegend() {
    const V = (t) => String(t).replace(/([A-Za-z])([\u2080\u2081\u2082])/g, '<var>$1</var>$2');
    if (DOM.legendA) DOM.legendA.innerHTML = V(T('wf.legendA', 'Allele A₁'));
    if (DOM.legenda) DOM.legenda.innerHTML = V(T('wf.legenda', 'Allele A₂'));
  }

  // Reset and "Pause after gen" share one slot in the transport bar: while a
  // single run is playing — or paused part-way through it — the pause control
  // takes Reset's place, and Reset returns once the run ends. Run 10 has no
  // pause control of its own, so it leaves Reset in place and merely disables it.
  function showPauseControl(on) {
    DOM.btnPause.style.display = on ? '' : 'none';
    DOM.btnReset.style.display = on ? 'none' : '';
  }

  DOM.btnPause.addEventListener('click', () => {
    if (!state.running) return;
    if (!state.pauseRequested && !state.paused) {
      state.pauseRequested = true;
      DOM.btnPause.textContent = T('wf.pauseReq', '⏸ Pause requested…');
    } else if (state.paused) {
      state.paused = false; state.pauseRequested = false;
      DOM.btnPause.textContent = T('wf.pauseAfter', '⏸ Pause after gen');
      if (state.resumeResolve) { state.resumeResolve(); state.resumeResolve = null; }
    } else {
      state.pauseRequested = false; DOM.btnPause.textContent = T('wf.pauseAfter', '⏸ Pause after gen');
    }
  });

  function waitForResume() {
    return new Promise(res => { state.resumeResolve = res; });
  }

  // The status bar is written from several places. Storing the thunk rather than
  // the finished string lets a language switch re-run it; the transient
  // per-generation lines skip this, since the next tick rewrites them anyway.
  let lastStatus = null;
  const setStatus = (fn, asHtml) => {
    lastStatus = fn;
    lastStatus.html = !!asHtml;
    if (asHtml) DOM.statusBar.innerHTML = fn(); else DOM.statusBar.textContent = fn();
  };
  const replayStatus = () => { if (lastStatus) setStatus(lastStatus, lastStatus.html); };

  // The fixation banner keeps its builder for the same reason. The Pause
  // button's label is worked out from the run's state rather than stored, so a
  // language switch can simply ask for it again.
  let lastBanner = null;
  const setBanner = (fn) => { lastBanner = fn; DOM.fixBanner.innerHTML = fn ? fn() : ''; };
  const pauseLabel = () => state.paused ? T('wf.resume', '▶ Resume simulation')
    : state.pauseRequested ? T('wf.pauseReq', '⏸ Pause requested…')
    : T('wf.pauseAfter', '⏸ Pause after gen');

  function init() {
    setMultiRunMode(false);
    // The room is idle here, so the transport slot shows Reset. runSimulation()
    // calls init() before it shows the pause control, never after.
    showPauseControl(false);
    updateLegend();
    applyGCap(); // enforce the room's G cap (4.5 × N) from the first load, not only after N changes
    applyDefaultG(); // and open on a G long enough to reach fixation, until the reader sets their own

    const initial = makeInitialPopulation(state.f);
    state.population = initial.pop;

    state.freqHistory = [initial.freq];
    state.detHistory = computeDeterministicHistory(state.f, state.G);
    state.wheelAngle = 0;

    state.historyCache = [{
      population: [...state.population],
      freq: initial.freq
    }];

    DOM.timeScrubber.min = 0;
    DOM.timeScrubber.max = 0;
    DOM.timeScrubber.value = 0;
    DOM.scrubVal.textContent = 0;
    DOM.timeScrubber.disabled = true;

    drawWheel(samplingFreq(state.f), 0, cfg.selection ? state.f : null);
    drawPopSettled(state.population);
    drawChart(state.freqHistory, state.G);

    DOM.genDisp.textContent = '0';
    DOM.spinDisp.textContent = '—';
    DOM.freqDisp.textContent = state.f.toFixed(3);

    if (initial.freq === 0 || initial.freq === 1) {
      { const n = state.N, f = state.f.toFixed(2);
        setBanner(() => T('wf.alreadyFixed', 'Everyone already carries the same allele at <var>N</var>={n}, <var>p</var>={f}. Change the sliders to see something happen.',
          { n, f })); }
      setStatus(() => T('wf.alreadyFixedStatus', 'Population already fixed — adjust parameters.'));
    } else {
      setStatus(() => T('wf.ready', 'Ready. Press Run Simulation.'));
      setBanner(null);
    }
  }

  // markerFreq (optional): the pre-adjustment frequency, shown as a thin tick
  // around the rim so you can see how far selection moved the wheel from
  // where plain drift would have left it.
  function drawWheel(freq, angle, markerFreq = null) {
    scaleCanvas(DOM.wheelCvs, CTX.w, 150, 150);
    const cx = 75, cy = 75, r = 70;
    const ctx = CTX.w;
    ctx.clearRect(0, 0, 150, 150);

    const angleA = freq * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.arc(cx, cy, r, angle, angle + angleA); ctx.closePath();
    ctx.fillStyle = COLORS.alleleA; ctx.fill();

    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.arc(cx, cy, r, angle + angleA, angle + Math.PI*2); ctx.closePath();
    ctx.fillStyle = COLORS.alleleB; ctx.fill();

    // Shows how far selection moved the A/B split from where plain drift
    // would have left it (markerFreq), without adding a third wedge that
    // could be mistaken for a third possible outcome — this is a thin band
    // along the rim, outside the real two-outcome pie, plus a numeric
    // readout of the exact shift.
    if (markerFreq !== null) {
      const preAngle = angle + markerFreq * Math.PI * 2;
      const postAngle = angle + angleA;
      const a1 = Math.min(preAngle, postAngle), a2 = Math.max(preAngle, postAngle);
      if (a2 - a1 > 0.001) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, a1, a2, false);
        ctx.arc(cx, cy, r - 10, a2, a1, true);
        ctx.closePath();
        ctx.fillStyle = COLORS.stamp;
        ctx.globalAlpha = 0.75;
        ctx.fill();
        ctx.restore();
      }
      if (DOM.deltaFDisp) {
        const delta = freq - markerFreq;
        DOM.deltaFDisp.textContent = (delta >= 0 ? '+' : '') + delta.toFixed(3);
      }
    } else if (DOM.deltaFDisp) {
      DOM.deltaFDisp.textContent = '—';
    }

    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 3; ctx.stroke();

    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI*2);
    ctx.fillStyle = COLORS.paper; ctx.fill();
    ctx.lineWidth = 2; ctx.stroke();
  }

  // Generations 1 and 2 are spun one individual at a time, five draws at a
  // second each so the reader can see what a draw is, then everything left in
  // the generation inside one four-second budget however many individuals
  // there are. Generation 3 is also spun one at a time but skips the slow
  // start, spending that same four-second budget evenly across the whole
  // population so it visibly plays faster. The budget is what makes the
  // pacing independent of N — the old schedule ramped over a fixed nine draws
  // and then held 50ms for every draw after that, so a generation took as
  // long as the population was big, and at N = 200 the animated generations
  // together ran for the better part of a minute.
  const SLOW_DRAWS = 5;      // held at the slow speed, whatever N is
  const SLOW_TOTAL = 1000;   // ms per slow draw
  const RAMP_BUDGET = 4000;  // ms shared across the rest of a generation's draws
  // spinWheel resolves on an animation frame, so no draw can take less than
  // one however small a duration it is given.
  const FRAME_MS = 17;

  // Starts near the slow speed and eases down quadratically to a twentieth of
  // it. Normalised against its own sum so the whole ramp lands on the budget.
  function rampWeight(j, R) {
    const t = R > 1 ? j / (R - 1) : 1;
    return 1 - 0.95 * t * t;
  }
  let rampSumCache = { R: -1, sum: 0 };
  function rampWeightSum(R) {
    if (rampSumCache.R !== R) {
      let sum = 0;
      for (let j = 0; j < R; j++) sum += rampWeight(j, R);
      rampSumCache = { R, sum };
    }
    return rampSumCache.sum;
  }

  function getSpinTiming(spinIdx, genIdx, genes) {
    if (genIdx >= 3) {
      // No slow start left to ease down from — split the same budget evenly.
      const total = Math.max(FRAME_MS, RAMP_BUDGET / genes);
      return { dur: Math.round(total * 0.82), gap: Math.round(total * 0.18) };
    }
    if (spinIdx < SLOW_DRAWS) {
      return { dur: Math.round(SLOW_TOTAL * 0.82), gap: Math.round(SLOW_TOTAL * 0.18) };
    }
    const R = Math.max(1, genes - SLOW_DRAWS);
    const share = RAMP_BUDGET * rampWeight(spinIdx - SLOW_DRAWS, R) / rampWeightSum(R);
    const total = Math.max(FRAME_MS, share);
    return { dur: Math.round(total * 0.82), gap: Math.round(total * 0.18) };
  }

  function spinWheel(freq, dur, markerFreq = null) {
    return new Promise(resolve => {
      const X_deg = cryptoRand() * 360;
      const X_rad = X_deg * Math.PI / 180;
      const outcome = X_deg < freq * 360 ? 'A' : 'B';

      const fullSpins = 3 + Math.floor(cryptoRand() * 3);
      const totalRot  = -Math.PI/2 - X_rad + fullSpins * Math.PI * 2;
      const start     = performance.now();
      state.wheelAngle = 0;

      function frame(ts) {
        const raw = Math.min((ts - start) / dur, 1);
        const t   = 1 - Math.pow(1 - raw, 3);
        state.wheelAngle = totalRot * t;
        drawWheel(freq, state.wheelAngle, markerFreq);

        if (raw < 1) {
          state.wheelAnim = requestAnimationFrame(frame);
        } else {
          state.wheelAngle = ((totalRot % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
          state.wheelAnim  = null;
          resolve(outcome);
        }
      }
      if (state.wheelAnim) cancelAnimationFrame(state.wheelAnim);
      state.wheelAnim = requestAnimationFrame(frame);
    });
  }

  // The population panel stretches to match the Sampling Wheel card beside it,
  // so its height is read off the wrapper rather than hard-coded.
  function popHeight() {
    return Math.round(DOM.popCvs.parentElement.clientHeight) || 200;
  }

  function popGeom(count) {
    const W = DOM.popCvs.parentElement.offsetWidth || 700;
    const H = popHeight();
    const cols = Math.ceil(Math.sqrt(count * W / H));
    const rows = Math.ceil(count / cols);
    return { W, H, cols, cellW: W / cols, cellH: H / rows, r: Math.min(W/cols, H/rows) * 0.28 };
  }

  function alleleColor(al) { return al === 'A' ? COLORS.alleleA : COLORS.alleleB; }

  // Every individual of the population is drawn as a small mosquito, blue or
  // red: this is a population of mosquitoes, and a mosquito says so more
  // plainly than a dot does. The colour only says which of the two alleles it
  // carries — see the 'popGrid' help topic for why it can stand for any pair.
  //
  // One mosquito, facing left like the ones in the other rooms, drawn in a
  // 40 x 24 box that is scaled to width gw and centred on (cx, cy). The same
  // outline is the mask behind the legend's mosquitoes (.al-dot in index.html).
  function drawMosquitoGlyph(ctx, cx, cy, gw, color) {
    ctx.save();
    ctx.translate(cx - gw / 2, cy - gw * 0.3);
    ctx.scale(gw / 40, gw / 40);
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(27, 12.8, 9.5, 3, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(15, 11, 4.3, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8.6, 12, 3, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1.2;
    [[6, 13.5, 0.5, 18], [8, 9.5, 3.5, 5], [9.5, 9, 6.5, 3.5],
     [13, 13.5, 10, 22.5], [15, 14, 15.5, 23], [17.5, 13.5, 21, 22.5]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.ellipse(21, 6.2, 8, 2.4, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // How wide a mosquito may be in a cell: nearly the cell's width, but never so
  // wide that it is taller than the cell.
  const glyphWidth = (cellW, cellH) => Math.min(cellW * 0.9, cellH * 0.9 * (40 / 24));

  // A diploid individual is one circle split into two half-discs: the left half
  // is the first gamete's allele, the right half the second's. Two of the same
  // allele read as a solid disc (AA blue, aa red); one of each reads as a
  // blue/red split. a0/a1 may be null while an individual is still being
  // assembled — that half is left empty, showing only the outline.
  function drawPopSettled(pop) {
    const counted = countAlleles(pop);
    DOM.popCvs.setAttribute('aria-label', T('wf.aria.popHap',
      '{n} individuals, {a} of them carrying A1, a frequency of {f}.',
      { n: pop.length, a: counted.a, f: (counted.a / counted.total).toFixed(3) }));
    const { W, H, cols, cellW, cellH, r } = popGeom(pop.length);
    scaleCanvas(DOM.popCvs, CTX.p, W, H);
    const ctx = CTX.p;
    ctx.clearRect(0,0,W,H);
    const gw = glyphWidth(cellW, cellH);
    pop.forEach((type, i) => {
      const cx = cellW * ((i%cols) + 0.5), cy = cellH * (Math.floor(i/cols) + 0.5);
      drawMosquitoGlyph(ctx, cx, cy, gw, alleleColor(type));
    });
  }

  // The animated first-3-generations intro: N allele discs filled one at a
  // time, with a highlight on the individual about to be drawn (−1 once the
  // generation is complete).
  function drawPopInProgress(drawnGenes, highlightGene) {
    const total = state.N;
    const { W, H, cols, cellW, cellH, r } = popGeom(total);
    scaleCanvas(DOM.popCvs, CTX.p, W, H);
    const ctx = CTX.p;
    ctx.clearRect(0,0,W,H);
    const gw = glyphWidth(cellW, cellH);
    for (let i = 0; i < total; i++) {
      const cx = cellW * ((i%cols) + 0.5), cy = cellH * (Math.floor(i/cols) + 0.5);
      if (i === highlightGene) {
        ctx.beginPath(); ctx.arc(cx, cy, r*1.2, 0, Math.PI*2);
        ctx.fillStyle = COLORS.paperDim; ctx.fill();
        ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 2; ctx.stroke();
      } else if (i < drawnGenes.length) {
        drawMosquitoGlyph(ctx, cx, cy, gw, alleleColor(drawnGenes[i]));
      }
    }
  }


  function genAxisStep(maxG) {
    if (maxG <= 20) return 5;
    if (maxG <= 60) return 10;
    if (maxG <= 150) return 20;
    if (maxG <= 400) return 50;
    if (maxG <= 900) return 100;
    return 200;
  }

  function drawGenXAxis(ctx, W, H, padL, padR, padB, maxG) {
    const graphW = W - padL - padR;
    const axisY = H - padB;
    const step = genAxisStep(maxG);

    ctx.setLineDash([]);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, axisY); ctx.lineTo(W - padR, axisY); ctx.stroke();

    ctx.fillStyle = COLORS.inkSoft;
    ctx.font = '9px ui-monospace, monospace';
    ctx.textAlign = 'center';

    // If maxG isn't a multiple of the tick step, an extra label gets drawn at
    // the true end (below). When that end label would land too close to the
    // last regular tick, drop the regular tick's label so the two don't
    // collide into unreadable overlapping text.
    const hasExtraLabel = maxG % step !== 0;
    const lastRegular = Math.floor(maxG / step) * step;
    const MIN_LABEL_GAP_PX = 26;
    const collides = hasExtraLabel && (graphW - (lastRegular / maxG) * graphW) < MIN_LABEL_GAP_PX;

    for (let g = 0; g <= maxG; g += step) {
      const x = padL + (g / maxG) * graphW;
      ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, axisY + 5); ctx.stroke();
      if (g === lastRegular && collides) continue;
      ctx.fillText(String(g), x, axisY + 16);
    }
    if (hasExtraLabel) {
      const x = padL + graphW;
      ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, axisY + 5); ctx.stroke();
      ctx.fillText(String(maxG), x, axisY + 16);
    }

    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(T('wf.axisGen', 'Generation'), padL + graphW / 2, axisY + 30);
    ctx.textAlign = 'left';
  }

  function drawYAxisTitle(ctx, text, x, padT, graphH) {
    ctx.save();
    ctx.translate(x, padT + graphH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.inkSoft;
    ctx.font = '10px ui-monospace, monospace';
    fillSci(ctx, text, 0, 0);
    ctx.restore();
  }

  // A canvas is pixels, so its aria-label is the only account of it a screen
  // reader gets. Rewritten as the picture is redrawn, which is read when the
  // reader arrives at the chart rather than announced over them: this redraws
  // every generation, and a live region here would talk through the whole run.
  function describeChart(freqHistory, currentG) {
    const f = freqHistory[Math.min(currentG, freqHistory.length - 1)];
    if (f === undefined) return T('wf.aria.chartEmpty', 'Allele frequency against generation — no run yet');
    const at = f <= 0 ? T('wf.aria.lost', 'lost')
             : f >= 1 ? T('wf.aria.fixed', 'fixed')
             : f.toFixed(3);
    return T('wf.aria.chart',
      'Frequency of allele A1 against generation. At generation {g} it is {f}.',
      { g: currentG, f: at });
  }

  // In the lecture's presentation view (html.stage, see index.html) the chart
  // takes whatever height its card has been given, so the room fits one
  // projector screen with nothing to scroll; everywhere else the height is fixed.
  function chartHeight(fallback) {
    if (!document.documentElement.classList.contains('stage')) return fallback;
    const h = DOM.chartCvs.parentElement.clientHeight;
    return h > 80 ? h : fallback;
  }

  function drawChart(freqHistory, maxG, currentG = freqHistory.length - 1) {
    DOM.chartCvs.setAttribute('aria-label', describeChart(freqHistory, currentG));
    const W = DOM.chartCvs.parentElement.offsetWidth || 700;
    const H = chartHeight(180);
    scaleCanvas(DOM.chartCvs, CTX.c, W, H);
    const ctx = CTX.c;
    ctx.clearRect(0, 0, W, H);

    const padL = 46, padR = 20, padT = 15, padB = 40;
    const graphW = W - padL - padR;
    const graphH = H - padT - padB;

    const visibleLen = Math.min(currentG + 1, freqHistory.length);

    // Stacked bars: for each generation, the fraction of the population carrying
    // allele A (blue, bottom) vs allele a (red, top), split at that generation's f.
    // Drawn first so gridlines, axes, and the frequency line stay crisp on top.
    if (visibleLen > 0) {
      const barW = Math.max(1, graphW / maxG);
      ctx.save();
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < visibleLen; i++) {
        const x = padL + (i / maxG) * graphW;
        const splitY = padT + graphH * (1 - freqHistory[i]);
        ctx.fillStyle = COLORS.alleleA;
        ctx.fillRect(x, splitY, barW, (padT + graphH) - splitY);
        ctx.fillStyle = COLORS.alleleB;
        ctx.fillRect(x, padT, barW, splitY - padT);
      }
      ctx.restore();
    }

    ctx.strokeStyle = COLORS.rule;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    [0, 0.25, 0.5, 0.75, 1.0].forEach(v => {
      const y = padT + graphH * (1 - v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = COLORS.inkSoft;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(v.toFixed(2), padL - 6, y + 4);
    });
    ctx.setLineDash([]);
    ctx.textAlign = 'left';

    drawGenXAxis(ctx, W, H, padL, padR, padB, maxG);
    drawYAxisTitle(ctx, T('wf.axisFreq', 'Frequency <var>p</var>'), 12, padT, graphH);

    // Deterministic (noise-free) reference trajectory — shows what selection
    // alone would do with no sampling drift, so the gap between this line and
    // the actual jagged one is visually "how much of this is luck."
    if (cfg.selection && state.detHistory.length > 1) {
      ctx.beginPath();
      for (let i = 0; i <= maxG; i++) {
        const f = i < state.detHistory.length ? state.detHistory[i] : state.detHistory[state.detHistory.length - 1];
        const x = padL + (i / maxG) * graphW;
        const y = padT + graphH * (1 - f);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.save();
      ctx.strokeStyle = COLORS.deterministic;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 4]);
      ctx.globalAlpha = 0.55;
      ctx.stroke();
      ctx.restore();
    }

    if (visibleLen > 0) {
      ctx.beginPath();
      for (let i = 0; i < visibleLen; i++) {
        const x = padL + (i / maxG) * graphW;
        const y = padT + graphH * (1 - freqHistory[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (currentG !== undefined && currentG < visibleLen) {
      const x = padL + (currentG / maxG) * graphW;
      ctx.save();
      ctx.strokeStyle = COLORS.stamp;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, H - padB); ctx.stroke();
      ctx.restore();

      const y = padT + graphH * (1 - freqHistory[currentG]);
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.stamp; ctx.fill();
    }
  }

  // Draws several independent frequency trajectories overlaid on one chart —
  // used by "Run 10 Simulations". Each line stops where its own history
  // actually ends (fixation or the run's last generation), it isn't extended
  // flat to maxG.
  function drawMultiChart(runs, maxG) {
    const W = DOM.chartCvs.parentElement.offsetWidth || 700;
    const H = chartHeight(360);
    scaleCanvas(DOM.chartCvs, CTX.c, W, H);
    const ctx = CTX.c;
    ctx.clearRect(0, 0, W, H);

    const padL = 46, padR = 20, padT = 15, padB = 40;
    const graphW = W - padL - padR;
    const graphH = H - padT - padB;

    ctx.strokeStyle = COLORS.rule;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    [0, 0.25, 0.5, 0.75, 1.0].forEach(v => {
      const y = padT + graphH * (1 - v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = COLORS.inkSoft;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(v.toFixed(2), padL - 6, y + 4);
    });
    ctx.setLineDash([]);
    ctx.textAlign = 'left';

    drawGenXAxis(ctx, W, H, padL, padR, padB, maxG);
    drawYAxisTitle(ctx, T('wf.axisFreq', 'Frequency <var>p</var>'), 12, padT, graphH);

    if (cfg.selection && state.detHistory.length > 1) {
      ctx.beginPath();
      for (let i = 0; i <= maxG; i++) {
        const f = i < state.detHistory.length ? state.detHistory[i] : state.detHistory[state.detHistory.length - 1];
        const x = padL + (i / maxG) * graphW;
        const y = padT + graphH * (1 - f);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.save();
      ctx.strokeStyle = COLORS.deterministic;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.globalAlpha = 0.55;
      ctx.stroke();
      ctx.restore();
    }

    runs.forEach((history, i) => {
      if (!history.length) return;
      ctx.beginPath();
      for (let g = 0; g < history.length; g++) {
        const x = padL + (g / maxG) * graphW;
        const y = padT + graphH * (1 - history[g]);
        if (g === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = MULTI_RUN_COLORS[i % MULTI_RUN_COLORS.length];
      ctx.lineWidth = 1.75;
      ctx.stroke();
    });

    // Before the ten have taken a step, all of them sit on one point: the
    // starting frequency, marked as the single-run chart marks generation 0.
    if (!runs.some(r => r.length > 1)) {
      ctx.beginPath(); ctx.arc(padL, padT + graphH * (1 - state.f), 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.stamp; ctx.fill();
    }
  }

  // Shows/hides the panels that only make sense for a single, generation-by-
  // generation run (wheel, population grid, binomial panels, scrubber),
  // leaving just the frequency chart when comparing 10 runs at once.
  function setMultiRunMode(active) {
    state.multiRunMode = active;
    const display = active ? 'none' : '';
    DOM.singleRunStage.style.display = display;
    DOM.readingRow.style.display = display;
    DOM.scrubberRow.style.display = display;
    DOM.chartWrap.classList.toggle('multi-run', active);
    DOM.btnRun10.classList.toggle('secondary', !active);
    DOM.btnRun.classList.toggle('secondary', active);
    if (!active) DOM.multiRunSummary.textContent = '';
  }

  function renderMultiSummary() {
    const cur = state.lastBatch;
    if (!cur) { DOM.multiRunSummary.textContent = ''; return; }
    let html = T('wf.multiSummary',
      'A₁ won {a} times (average generation {ag}) · A₂ won {b} times (average generation {bg}) · still mixed: {poly}', cur);
    const prev = state.prevBatch;
    if (prev) html += '<br>' + T('wf.multiPrev',
      'The batch before this one (<var>N</var> = {n}, <var>s</var> = {s}, <var>p</var> = {f}): A₁ won {a} of 10.',
      { n: prev.n, s: prev.s.toFixed(2), f: prev.f.toFixed(2), a: prev.a });
    DOM.multiRunSummary.innerHTML = html;
  }

  function scrubToRoom(genIndex) {
    DOM.scrubVal.textContent = genIndex;
    const cache = state.historyCache[genIndex];
    if (!cache) return;

    DOM.genDisp.textContent = genIndex;
    DOM.freqDisp.textContent = cache.freq.toFixed(3);
    DOM.spinDisp.textContent = '—';

    const pFreq = genIndex === 0 ? state.f : state.historyCache[genIndex - 1].freq;
    const pDraw = samplingFreq(pFreq);
    state.wheelAngle = 0;
    drawWheel(pDraw, 0, cfg.selection ? pFreq : null);
    drawPopSettled(cache.population);
    drawChart(state.freqHistory, state.G, genIndex);
  }

  DOM.timeScrubber.addEventListener('input', (e) => {
    if (!state.running || state.paused) {
      scrubToRoom(parseInt(e.target.value));
    }
  });

  DOM.btnRun.addEventListener('click', async () => {
    if (state.running) return;

    if (state.multiRunMode) {
      setMultiRunMode(false);
      init();
    }

    const currentMax = state.historyCache.length - 1;
    if (parseInt(DOM.timeScrubber.value) < currentMax) {
      scrubToRoom(currentMax);
      DOM.timeScrubber.value = currentMax;
    }

    state.running = true; state.stopFlag = false; state.paused = false; state.pauseRequested = false;

    DOM.btnRun.disabled = true; DOM.btnRun10.disabled = true; DOM.btnReset.disabled = true;
    DOM.sliderN.disabled = true; DOM.sliderF.disabled = true; DOM.sliderG.disabled = true;
    if (DOM.sliderS) DOM.sliderS.disabled = true;
    DOM.timeScrubber.disabled = true;

    let gStart = state.freqHistory.length - 1;
    state.endedByFixation = false;
    if (gStart >= state.G) { init(); gStart = 0; }

    // After the init() above, which resets the slot to Reset for the idle state.
    showPauseControl(true);
    DOM.btnPause.textContent = T('wf.pauseAfter', '⏸ Pause after gen');

    for (let gen = gStart + 1; gen <= state.G; gen++) {
      if (state.stopFlag) break;
      if (state.pauseRequested) {
        state.paused = true;
        state.pauseRequested = false;
        DOM.btnPause.textContent = T('wf.resume', '▶ Resume simulation');
        { const g0 = gen - 1; setStatus(() => T('wf.paused', 'Paused at generation {g}. Drag the History Scrubber to look back, or press Resume.', { g: g0 })); }
        if (state.historyCache.length > 1) DOM.timeScrubber.disabled = false;
        await waitForResume();
        const liveMax = state.historyCache.length - 1;
        if (parseInt(DOM.timeScrubber.value) < liveMax) {
          scrubToRoom(liveMax);
          DOM.timeScrubber.value = liveMax;
        }
        state.paused = false;
        DOM.btnPause.textContent = T('wf.pauseAfter', '⏸ Pause after gen');
        DOM.timeScrubber.disabled = true;
      }

      DOM.genDisp.textContent = gen;
      const currentF = state.freqHistory[gen - 1];
      const pDraw = samplingFreq(currentF);
      const genes = state.N;
      let drawnGenes = []; // raw allele draws for this generation, length genes

      if (gen <= 3) {
        DOM.statusBar.textContent = T('wf.sampling', 'Generation {g}: sampling individuals one-by-one…', { g: gen });
        for (let i = 0; i < genes; i++) {
          if (state.stopFlag) break;
          DOM.spinDisp.textContent = `${i + 1} / ${genes}`;
          const outcome = await spinWheel(pDraw, getSpinTiming(i, gen, genes).dur, cfg.selection ? currentF : null);
          drawnGenes.push(outcome);
          drawPopInProgress(drawnGenes, i + 1 < genes ? i + 1 : -1);
          await delay(getSpinTiming(i, gen, genes).gap);
        }
      } else {
        DOM.statusBar.textContent = T('wf.simulating', 'Simulating generation {g}…', { g: gen });
        DOM.spinDisp.textContent = T('wf.instant', 'instant');
        drawWheel(pDraw, state.wheelAngle, cfg.selection ? currentF : null);
        const rands = cryptoRandBatch(genes);
        for (let i = 0; i < genes; i++) drawnGenes.push(rands[i] < pDraw ? 'A' : 'B');
      }

      if (state.stopFlag) break;

      const nextPop = drawnGenes;
      const counted = countAlleles(nextPop);
      const nextFreq = counted.a / counted.total;
      state.population = nextPop;
      state.freqHistory.push(nextFreq);

      state.historyCache.push({
        population: [...nextPop],
        freq: nextFreq
      });

      DOM.timeScrubber.max = gen;
      DOM.timeScrubber.value = gen;
      DOM.scrubVal.textContent = gen;

      DOM.freqDisp.textContent = nextFreq.toFixed(3);
      drawPopSettled(nextPop);
      drawChart(state.freqHistory, state.G);

      if (gen > 3) await delay(200); // ~5 generations/sec once past the animated intro

      if (nextFreq === 0 || nextFreq === 1) {
        { const a = nextFreq === 1 ? 'A₁' : 'A₂', g = gen;
          setBanner(() => T('wf.fixBanner', 'Allele {a} reached FIXATION at generation {g}!', { a, g })); }
        { const gf = gen; setStatus(() => T('wf.fixStatus', 'Finished: one allele filled the whole population at generation {g}.', { g: gf })); }
        state.endedByFixation = true;
        break;
      }
    }

    state.running = false;
    DOM.btnRun.disabled = false; DOM.btnRun10.disabled = false; DOM.btnReset.disabled = false;
    DOM.sliderN.disabled = false; DOM.sliderF.disabled = false; DOM.sliderG.disabled = false;
    if (DOM.sliderS) DOM.sliderS.disabled = false;
    if (state.historyCache.length > 1) DOM.timeScrubber.disabled = false;
    showPauseControl(false);
    // An explicit flag, rather than matching a substring of the status-bar text.
    if (!state.endedByFixation && !state.paused) {
      setStatus(() => T('wf.finished', 'Simulation finished.'));
    }
  });

  DOM.btnRun10.addEventListener('click', async () => {
    if (state.running || state.multiRunning) return;

    state.stopFlag = true; // in case a single run is paused mid-way
    if (state.resumeResolve) { state.resumeResolve(); state.resumeResolve = null; }

    state.multiRunning = true;
    setMultiRunMode(true);
    DOM.multiRunSummary.textContent = ''; // clear any previous run's summary until this one finishes
    DOM.btnRun.disabled = true; DOM.btnRun10.disabled = true; DOM.btnReset.disabled = true;
    DOM.sliderN.disabled = true; DOM.sliderF.disabled = true; DOM.sliderG.disabled = true;
    if (DOM.sliderS) DOM.sliderS.disabled = true;

    const N = state.N, f0 = state.f, G = state.G, genes = state.N;
    state.detHistory = computeDeterministicHistory(f0, G);
    const runs = Array.from({ length: 10 }, () => [f0]);
    const isActive = Array(10).fill(true);
    const fixation = Array(10).fill(null); // { gen, allele } once a run fixes

    // Pace generations so a run that goes the full distance takes ~5s total,
    // regardless of G — fast for large G, comfortably watchable for small G.
    const delayPerGen = Math.max(0, 5000 / G);

    for (let g = 1; g <= G; g++) {
      for (let i = 0; i < 10; i++) {
        if (!isActive[i]) continue;
        const freq = runs[i][runs[i].length - 1];
        const pDraw = samplingFreq(freq);
        const rands = cryptoRandBatch(genes);
        let countA = 0;
        for (let k = 0; k < genes; k++) if (rands[k] < pDraw) countA++;
        const nextFreq = countA / genes;
        runs[i].push(nextFreq);
        if (nextFreq === 0 || nextFreq === 1) {
          isActive[i] = false;
          fixation[i] = { gen: g, allele: nextFreq === 1 ? 'A' : 'B' };
        }
      }

      DOM.statusBar.textContent = T('wf.running10', 'Running 10 simulations… generation {g} / {max}', { g, max: G });
      drawMultiChart(runs, G);

      if (isActive.every(a => !a)) break;
      if (delayPerGen > 0) await delay(delayPerGen);
    }

    state.multiRuns = runs;

    const fixedARuns = fixation.filter(f => f && f.allele === 'A');
    const fixedBRuns = fixation.filter(f => f && f.allele === 'B');
    const polymorphic = 10 - fixedARuns.length - fixedBRuns.length;
    const avg = (arr) => arr.length ? (arr.reduce((s, f) => s + f.gen, 0) / arr.length).toFixed(1) : '—';

    // The batch before this one is kept and shown under the new result. "What
    // decides is N × s" is only a sentence until the reader sees the same
    // advantage win 10 of 10 in a big population and 6 of 10 in a small one,
    // and that comparison needs both numbers on screen at once.
    state.prevBatch = state.lastBatch || null;
    state.lastBatch = { n: N, s: state.s, f: f0,
      a: fixedARuns.length, ag: avg(fixedARuns), b: fixedBRuns.length, bg: avg(fixedBRuns), poly: polymorphic };
    renderMultiSummary();
    setStatus(() => T('wf.ran10', 'Ran 10 separate populations with the same settings (<var>N</var>={n}, <var>p</var>={f}, <var>G</var>={g}).',
      { n: N, f: f0, g: G }), true);

    state.multiRunning = false;
    DOM.btnRun.disabled = false; DOM.btnRun10.disabled = false; DOM.btnReset.disabled = false;
    DOM.sliderN.disabled = false; DOM.sliderF.disabled = false; DOM.sliderG.disabled = false;
    if (DOM.sliderS) DOM.sliderS.disabled = false;
  });

  // Leaving the room pauses a single run at the next generation instead of
  // letting it sample on in a hidden tab. It pauses rather than stops so the
  // reader can come back and press Resume where they left off; Run 10 has no
  // pause of its own, but it is bounded at a few seconds, so it is left alone.
  document.addEventListener('lab:tabchange', (e) => {
    if (e.detail.tabId === cfg.tabId) return;
    if (state.running && !state.paused && !state.pauseRequested) {
      state.pauseRequested = true;
      DOM.btnPause.textContent = T('wf.pauseReq', '⏸ Pause requested…');
    }
  });

  DOM.btnReset.addEventListener('click', () => {
    state.stopFlag = true;
    if (state.resumeResolve) { state.resumeResolve(); state.resumeResolve = null; }
    init();
  });

  window.addEventListener('resize', () => {
    if (state.multiRunMode) {
      drawMultiChart(state.multiRuns, state.G);
    } else if (!state.running || state.paused) {
      const curGen = parseInt(DOM.timeScrubber.value) || 0;
      if (state.historyCache && state.historyCache[curGen]) scrubToRoom(curGen);
    }
  });

  // A language switch redraws the legend and whatever generation is on screen
  // (the chart and the population panels carry text of their own) and re-runs
  // the status line. The per-generation status text is rewritten by the next
  // tick anyway, so only the states a reader can sit in are replayed here.
  if (window.I18N) I18N.onChange(() => {
    updateLegend();
    if (lastBanner) DOM.fixBanner.innerHTML = lastBanner();
    if (state.running) DOM.btnPause.textContent = pauseLabel();
    if (DOM.spinDisp && state.running && !/\d|—/.test(DOM.spinDisp.textContent)) DOM.spinDisp.textContent = T('wf.instant', 'instant');
    if (state.multiRunMode && DOM.multiRunSummary.textContent) renderMultiSummary();
    replayStatus();
    const cur = parseInt(DOM.timeScrubber && DOM.timeScrubber.value, 10);
    if (state.historyCache && Number.isFinite(cur) && state.historyCache[cur]) scrubToRoom(cur);
  });

  init();
}
