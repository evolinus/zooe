  (function(){
    // English is written here; js/i18n-it.js overrides by key. See js/i18n.js.
    const T = (key, en, vars) => (window.I18N ? I18N.t(key, en, vars)
      : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

    const SVGNS = 'http://www.w3.org/2000/svg';

    // A "random mutation" means: the probability that a given derived state
    // arises does NOT depend on how good or bad that state is for the mosquito.
    // Each character has its own wheel of possible derived states, and the
    // slice sizes (probabilities) are fixed properties of mutation — selection
    // never touches them. That invariance is the whole point of this room.

    // ---- The mutable characters and their derived-state wheels ----
    // pct values within each wheel sum to 100. `favoured` marks the state a
    // mosquito that feeds on the blood of ANIMALS is selected for (revealed
    // only once selection is simulated). This is not a copy of the Animal host
    // in the Adaptation Room: the plain mosquito this room starts from already
    // has the ordinary body and medium needle that host wants, so copying it
    // would leave a single ★ on four wheels. Here every wheel gets at least
    // one favoured slice, so every wheel has something for selection to find.
    // The effects are deliberately large — 25% and 50% for the needle and the
    // wings, roughly 50% for the body shapes. The room is about what "random"
    // means, so the reader has to be able to see at a glance that the mutant
    // is different from the ancestor; small steps buried the point under a
    // game of spot-the-difference. The four body shapes each change a
    // different part, so no two of them come out looking like the same insect:
    // Slender thins everything, Rounder makes the abdomen short and fat,
    // Elongated stretches the abdomen, and Hunchbacked swells the thorax.
    function scaleNeedle(g, f){ g.probLen *= f; }
    function scaleWings(g, f){ g.wingLen *= f; g.wingW *= f; }
    function setColour(g, hue, light){
      g.headHue = hue; g.thoraxHue = hue; g.abdHue = hue;
      g.headLight = light; g.thoraxLight = light; g.abdLight = light;
    }

    const WHEELS = [
      {
        key: 'shape', label: 'Body shape', short: 'Shape',
        sectors: [
          { id:'slender',   label:'Slender',     pct:20, favoured:true, apply:g=>{ g.thoraxRy *= 0.70; g.abdRy *= 0.55; g.headRy *= 0.85; } },
          { id:'rounder',   label:'Rounder',     pct:30,                apply:g=>{ g.abdRy *= 1.60; g.abdRx *= 0.75; } },
          { id:'elongated', label:'Elongated',   pct:35,                apply:g=>{ g.abdRx *= 1.40; } },
          { id:'humped',    label:'Hunchbacked', pct:15,                apply:g=>{ g.thoraxRy *= 1.45; g.thoraxRx *= 1.20; } },
        ]
      },
      {
        key: 'colour', label: 'Body colour', short: 'Colour',
        sectors: [
          { id:'yellow', label:'Yellow', pct:15,                fill:'hsl(50,70%,52%)',  apply:g=>setColour(g,50,55) },
          { id:'green',  label:'Green',  pct:35,                fill:'hsl(125,45%,38%)', apply:g=>setColour(g,125,36) },
          { id:'red',    label:'Red',    pct:20,                fill:'hsl(4,60%,45%)',   apply:g=>setColour(g,4,42) },
          { id:'dark',   label:'Dark',   pct:30, favoured:true, fill:'hsl(28,30%,18%)',  apply:g=>setColour(g,28,15) },
        ]
      },
      {
        key: 'needle', label: 'Needle length', short: 'Needle',
        sectors: [
          { id:'n50up', label:'50% longer',  pct:15, favoured:true, apply:g=>scaleNeedle(g,1.50) },
          { id:'n25up', label:'25% longer',  pct:25, favoured:true, apply:g=>scaleNeedle(g,1.25) },
          { id:'n25dn', label:'25% shorter', pct:40,                apply:g=>scaleNeedle(g,0.75) },
          { id:'n50dn', label:'50% shorter', pct:20,                apply:g=>scaleNeedle(g,0.50) },
        ]
      },
      {
        key: 'wings', label: 'Wing size', short: 'Wings',
        sectors: [
          { id:'w50up', label:'50% bigger',  pct:20,                apply:g=>scaleWings(g,1.50) },
          { id:'w25up', label:'25% bigger',  pct:30,                apply:g=>scaleWings(g,1.25) },
          { id:'w25dn', label:'25% smaller', pct:40, favoured:true, apply:g=>scaleWings(g,0.75) },
          { id:'w50dn', label:'50% smaller', pct:10, favoured:true, apply:g=>scaleWings(g,0.50) },
        ]
      },
    ];

    // Muted palette for shape / needle / wing sectors (the colour wheel colours
    // itself with the hue each slice represents).
    const SECTOR_PALETTE = ['#3D6E6E', '#A8442A', '#B8862E', '#7A5C99'];
    // Outline marking a slice the habitat favours, once selection is switched on.
    // Near-black rather than a hue: one of the sector fills is itself ochre, so
    // the old stamp colour all but vanished on the very slice it was marking,
    // and a red would have collided with the rust fill next to it. A dark
    // neutral is the one thing that reads clearly against all six fills.
    const FAVOURED_STROKE = '#262220';

    function originalGenome(){
      const g = freshAncestor('mosquito');
      // A plain "wild-type" brown mosquito, deliberately in none of the
      // derived colour states so every colour mutation is visibly a change.
      setColour(g, 28, 44);
      return g;
    }

    // The wheel and slice names are data, not prose, so they need their own
    // lookup: 'Body shape' -> mu.wheel.shape, 'Slender' -> mu.sec.slender.
    const wheelLabel = (w) => T('mu.wheel.' + w.key, w.label);
    const wheelShort = (w) => T('mu.wheelShort.' + w.key, w.short);
    const secLabel = (sec) => T('mu.sec.' + sec.id, sec.label);

    // ---- DOM handles ----
    const wheelGrid   = document.getElementById('wheelGrid_mut');
    const spinBtn     = document.getElementById('spinBtn_mut');
    const resetBtn    = document.getElementById('resetBtn_mut');
    const rerunBtn    = document.getElementById('rerunBtn_mut');
    const batchBtn    = document.getElementById('batchBtn_mut');
    const fateTitles  = document.querySelectorAll('[data-fate-view]');
    const scenarioSeg = document.getElementById('scenarioSeg_mut');
    const selPanel    = document.getElementById('selPanel_mut');
    const selSliders  = document.getElementById('selSliders_mut');
    const readingText = document.getElementById('readingText_mut');
    // The reading paragraph is always written through setReading, which keeps
    // the function that built it. A language switch calls that function again,
    // so whatever the reader is looking at — the start text, what the wheels
    // landed on, a batch summary — comes back in the new language instead of
    // staying in the old one until the next spin.
    let lastReading = null;
    function setReading(build){ lastReading = build; readingText.innerHTML = build(); }
    const mutStat     = document.getElementById('mutStat_mut');
    const origCanvas  = document.getElementById('fishOrig_mut');
    const mutCanvas   = document.getElementById('fishMut_mut');
    const origCtx     = origCanvas.getContext('2d');
    const mutCtx      = mutCanvas.getContext('2d');
    const freqCanvas  = document.getElementById('freqCanvas_mut');
    const freqCtx     = freqCanvas.getContext('2d');
    const freqStat    = document.getElementById('freqStat_mut');
    const popCanvas   = document.getElementById('fishPop_mut');
    const popCtx      = popCanvas.getContext('2d');
    const popStat     = document.getElementById('popStat_mut');
    const nSlider     = document.getElementById('nSlider_mut');
    const nVal        = document.getElementById('nVal_mut');

    let original = originalGenome();
    let mutant = null;
    let spinning = false;
    let spinTimer = null, pendingSpin = null;
    // The Derived alleles panel shows one of two things: 'single', the four
    // lines of one run, or 'batch', a tally of how often each of the same four
    // mutations took over across BATCH_RUNS separate runs. One run is one roll
    // of the dice — most spins end with four lines on the floor, and a reader
    // cannot tell from that alone whether a favoured allele really does better
    // or just got lucky. A hundred runs turn the story into a probability. The
    // view is sticky: changing N, s or the scenario while looking at the tally
    // re-runs the tally, not a single run.
    const BATCH_RUNS = 100;
    // The batch is cheap enough to compute at once; it is revealed over
    // BATCH_MS anyway, the bars climbing as runs come in, so the reader sees
    // the tally being made rather than a chart that was simply there.
    const BATCH_MS = 2000;
    let fateView = 'single';
    let batchRAF = null, batchRunning = false;
    const batch = { runs: 0, fixed: {} }; // fixed: key -> number of runs in which that allele took over
    let selectionActive = false;        // natural-selection mode on/off
    let popN = Number(nSlider.value);   // population size (individuals = gene copies, haploid)
    // Generations to run defaults to 2.5·N, but is extended (see simulateAlleleAdaptive)
    // whenever an allele hasn't yet fixed or been lost by then — popG always reflects
    // the actual length of the last run's shared axis, not just the nominal default.
    let popG = defaultG();
    const wheelState = {}; // key -> { rot, group, paths, resultEl, legendEl, chosen }
    function defaultG(){ return Math.round(popN * 2.5); }

    // Each of the four traits is its own independent locus: the spun derived
    // state is one allele, with its own frequency trajectory and final value.
    const alleleState = {}; // key -> { chosen, trajectory, finalFreq }
    WHEELS.forEach(w => { alleleState[w.key] = { chosen: null, trajectory: null, finalFreq: null }; });
    // A single selection coefficient s (magnitude), shared by all four traits;
    // the animal host sets the sign — a favoured derived allele is advantageous, any
    // other is deleterious.
    let sValue = 0.2;
    // Line colour for each trait in the frequency chart.
    const TRAIT_LINE = { shape: '#3D6E6E', colour: '#A8442A', needle: '#C08A2E', wings: '#7A5C99' };
    // The frequency chart plays out over ANIM_MS: animShownGen is how many
    // generations are revealed so far, and the "After G gens" mosquito is only
    // drawn once the run finishes.
    const ANIM_MS = 3000;
    let animShownGen = 0;   // generations currently drawn (== popG when idle)
    let animating = false;
    let animRAF = null;

    // ---- canvas sizing (shared engine) ----
    // Clear any inline size scaleCanvas left behind so the CSS width:100%
    // governs the measurement. Without this, a single measurement taken while
    // the card is momentarily tiny (e.g. mid tab-switch) pins the canvas to
    // that size — the inline width beats the stylesheet and every later
    // measurement just reads the stuck value back.
    function withSize(canvas, cb, attempt){
      canvas.style.width = '';
      canvas.style.height = '';
      const size = Math.round(canvas.getBoundingClientRect().width);
      if(size < 1) return; // genuinely hidden — nothing to draw yet
      if(size <= 8){
        // Bogus tiny width right as the tab un-hides: retry after layout+paint.
        if((attempt || 0) < 12) requestAnimationFrame(() => withSize(canvas, cb, (attempt || 0) + 1));
        return;
      }
      cb(size);
    }
    function renderFish(canvas, ctx, genome){
      withSize(canvas, size => {
        scaleCanvas(canvas, ctx, size, size);
        drawGenome(ctx, size, size, genome, 'mosquito');
      });
    }
    function renderAll(){
      renderFish(origCanvas, origCtx, original);
      if(mutant) renderFish(mutCanvas, mutCtx, mutant);
      drawFreqChart();
      // Only show the outcome mosquito once the run has finished playing out.
      if(!mutant || animating || batchRunning) return;
      if(fateView === 'batch'){ if(batch.runs) renderFish(popCanvas, popCtx, popGenomeFromBatch()); }
      else if(hasTrajectories()) renderFish(popCanvas, popCtx, popGenomeFromAlleles());
    }
    function hasTrajectories(){ return WHEELS.some(w => alleleState[w.key].trajectory); }
    function favouredCount(){ return WHEELS.filter(w => { const c = alleleState[w.key].chosen; return c && c.favoured; }).length; }
    // The Mutant panel names how many of the four derived states the animal
    // host favours — but only once natural selection is switched on.
    function updateMutStat(){
      if(!mutant){ mutStat.textContent = T('mu.spinPrompt', '— spin the wheels —'); return; }
      mutStat.textContent = selectionActive
        ? T('mu.statFav', '4 mutations · {n} favoured ★', { n: favouredCount() })
        : T('mu.statApplied', 'four mutations applied');
    }
    // Observe the stable parent cards (never the canvases we resize) so every
    // panel is (re)drawn once the cards actually have a size — e.g. when the
    // hidden tab is first shown — without depending on a well-timed resize.
    const panelRO = new ResizeObserver(renderAll);
    [origCanvas, mutCanvas, freqCanvas, popCanvas].forEach(c => panelRO.observe(c.parentElement));
    window.addEventListener('resize', renderAll);

    // ---- derived-allele fate (Wright–Fisher, drift ± selection) ----
    // Each derived allele enters a population of N individuals as a single copy,
    // so it starts at frequency 1/N. Each generation the next N copies are drawn
    // at random from the current pool. Without selection (sEff = 0) that is pure
    // drift; with selection the current frequency is first reweighted by the
    // derived allele's relative fitness (1 + sEff) exactly as in the Selection
    // Room — sEff > 0 for a habitat-favoured state, sEff < 0 for any other.
    //
    // Runs at least minG generations. If the allele is still segregating (not
    // fixed at N, not lost at 0) once minG is reached, the SAME run just keeps
    // going — not a fresh restart — until it fixes or is lost, or the generous
    // safety-cap maxG is hit (which a finite absorbing chain will essentially
    // never reach in practice). Returns the full history, whatever length that
    // turns out to be.
    function simulateAlleleAdaptive(N, sEff, minG, maxG){
      const w = 1 + sEff;
      let count = 1;
      const hist = [count / N];
      let g = 0;
      while(true){
        g++;
        if(count > 0 && count < N){
          const f = count / N;
          const fp = (f * w) / (f * w + (1 - f)); // fitness-adjusted sampling frequency
          let next = 0;
          for(let k = 0; k < N; k++){ if(Math.random() < fp) next++; }
          count = next;
        }
        hist.push(count / N); // once lost (0) or fixed (N), it stays there
        const fixedOrLost = (count === 0 || count === N);
        if(g >= minG && fixedOrLost) break;
        if(g >= maxG) break; // safety net — should not normally be reached
      }
      return hist;
    }

    // The same process as simulateAlleleAdaptive, kept to the one fact the
    // batch needs — did the allele take over? — so a hundred runs need no
    // histories. A run continues until the allele has taken over or
    // disappeared, exactly as a single run does; maxG is the same safety net,
    // and a run that somehow reaches it counts as not taking over.
    function fixes(N, sEff, maxG){
      const w = 1 + sEff;
      let count = 1;
      for(let g = 0; g < maxG && count > 0 && count < N; g++){
        const f = count / N;
        const fp = (f * w) / (f * w + (1 - f));
        let next = 0;
        for(let k = 0; k < N; k++){ if(Math.random() < fp) next++; }
        count = next;
      }
      return count === N;
    }

    // Effective selection coefficient on a trait's derived allele: 0 when
    // natural selection is off; otherwise +s if the spun state is favoured, −s
    // if it is not (the host sets the sign, the slider the magnitude).
    function effectiveS(key){
      if(!selectionActive) return 0;
      const chosen = alleleState[key].chosen;
      if(!chosen) return 0;
      return chosen.favoured ? sValue : -sValue;
    }

    const CHART = { ink:'#262220', inkSoft:'#5A5249', rule:'#cabfa8' };

    // Rewritten as the chart is redrawn. Read when the reader reaches the panel,
    // not announced at them: this redraws every frame of the reveal.
    function describeFreqChart(){
      if(!hasTrajectories()) return T('mu.aria.freqEmpty',
        'Frequency of the four derived alleles against generation — nothing spun yet');
      const parts = WHEELS.map(w => {
        const st = alleleState[w.key];
        const f = st.trajectory ? st.trajectory[Math.min(animShownGen, st.trajectory.length - 1)] : 0;
        const where = f <= 0 ? T('mu.aria.lost', 'lost')
                    : f >= 1 ? T('mu.aria.fixed', 'fixed')
                    : f.toFixed(2);
        return `${T('mu.wheel.' + w.key, w.label)}: ${where}`;
      });
      return T('mu.aria.freq',
        'Frequency of the four derived alleles against generation. At generation {g}, {list}.',
        { g: animShownGen, list: parts.join(', ') });
    }

    function drawFreqChart(){
      if(fateView === 'batch') return drawBatchChart();
      freqCanvas.setAttribute('aria-label', describeFreqChart());
      withSize(freqCanvas, size => {
        // The only panel in the room that is not square: it spans three tracks
        // so four lines have room to be told apart. Its height comes from the
        // square Mutant canvas next to it, not from its own width, so the row
        // lines up instead of standing three times as tall as its neighbours.
        // On a narrow window everything is one column and the two agree anyway.
        const sibling = Math.round(mutCanvas.getBoundingClientRect().width);
        const height = sibling > 8 ? sibling : size;
        scaleCanvas(freqCanvas, freqCtx, size, height);
        const ctx = freqCtx, W = size, H = height;
        ctx.clearRect(0, 0, W, H);
        const padL = 26, padR = 8, padT = 26, padB = 18;
        const x0 = padL, x1 = W - padR, y0 = padT, y1 = H - padB;
        ctx.font = '9px ui-monospace, Menlo, monospace';
        ctx.textBaseline = 'middle';

        // y grid + labels (frequency 0 … 1)
        ctx.strokeStyle = CHART.rule; ctx.fillStyle = CHART.inkSoft; ctx.lineWidth = 1;
        [0, 0.5, 1].forEach(v => {
          const y = y1 - v * (y1 - y0);
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          ctx.textAlign = 'right'; ctx.fillText(v === 0.5 ? '.5' : String(v), x0 - 3, y);
        });
        // x baseline labels
        ctx.textAlign = 'left'; ctx.fillText('gen 0', x0, y1 + 9);
        ctx.textAlign = 'right'; ctx.fillText('gen ' + popG, x1, y1 + 9);

        // in-canvas legend across the top: one key per trait
        let lx = x0;
        WHEELS.forEach(wheel => {
          ctx.strokeStyle = TRAIT_LINE[wheel.key]; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(lx, 12); ctx.lineTo(lx + 11, 12); ctx.stroke();
          ctx.fillStyle = CHART.inkSoft; ctx.textAlign = 'left';
          ctx.fillText(wheelShort(wheel), lx + 14, 12);
          lx += (x1 - x0) / 4;
        });

        if(!hasTrajectories()){
          ctx.fillStyle = CHART.inkSoft; ctx.textAlign = 'center';
          ctx.fillText(T('mu.spinToRun', 'spin to run'), (x0 + x1) / 2, (y0 + y1) / 2);
          return;
        }

        // one line per trait, revealed only up to animShownGen (the animation
        // plays the G generations out over ANIM_MS; when idle this is popG).
        WHEELS.forEach(wheel => {
          const hist = alleleState[wheel.key].trajectory;
          if(!hist) return;
          const G = hist.length - 1;
          const upto = Math.max(0, Math.min(animShownGen, G));
          const px = g => x0 + (G ? g / G : 0) * (x1 - x0);
          const py = f => y1 - f * (y1 - y0);
          ctx.strokeStyle = TRAIT_LINE[wheel.key]; ctx.lineWidth = 1.6;
          ctx.lineJoin = 'round'; ctx.globalAlpha = 0.9;
          ctx.beginPath();
          for(let g = 0; g <= upto; g++){ const X = px(g), Y = py(hist[g]); g ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
          ctx.stroke();
          // moving tip marker
          ctx.globalAlpha = 1; ctx.fillStyle = TRAIT_LINE[wheel.key];
          ctx.beginPath(); ctx.arc(px(upto), py(hist[upto]), 2.4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      });
    }

    // The population's typical mosquito after G generations: apply each trait's
    // derived state only where that allele reached the majority — a mosaic
    // built locus by locus from the four independent fates.
    function popGenomeFromAlleles(){
      const g = originalGenome();
      WHEELS.forEach(wheel => {
        const st = alleleState[wheel.key];
        if(st.chosen && st.finalFreq !== null && st.finalFreq >= 0.5) st.chosen.apply(g);
      });
      return g;
    }

    function stopAnimation(){
      if(animRAF){ cancelAnimationFrame(animRAF); animRAF = null; }
      animating = false;
      if(batchRAF){ cancelAnimationFrame(batchRAF); batchRAF = null; }
      batchRunning = false;
    }

    // Draw the outcome mosquito and final captions once the run has fully played out.
    function finalizeRun(){
      animating = false;
      renderFish(popCanvas, popCtx, popGenomeFromAlleles());
      writeRunStats();
    }

    // Separate from finalizeRun so a language switch can rewrite them.
    function writeRunStats(){
      const derived = WHEELS.filter(w => alleleState[w.key].finalFreq >= 0.5).length;
      freqStat.textContent = selectionActive
        ? T('mu.statDriftSel', 'drift + selection')
        : T('mu.statDrift', 'neutral drift');
      popStat.textContent = derived === 0 ? T('mu.statAllAnc', 'all ancestral')
        : derived === 4 ? T('mu.statAllDer', 'fully derived')
        : T('mu.statSomeDer', '{n} / 4 derived', { n: derived });
    }

    function runTrajectories(animate){
      stopAnimation();
      setFateView('single');
      if(!mutant){
        WHEELS.forEach(w => { alleleState[w.key].trajectory = null; alleleState[w.key].finalFreq = null; });
        popG = defaultG(); // preview axis back to the nominal 2.5·N until the next run
        freqStat.textContent = '—'; popStat.textContent = '—';
        popCtx.clearRect(0, 0, popCanvas.width, popCanvas.height);
        animShownGen = 0;
        drawFreqChart();
        return;
      }
      // Each trait runs at least the nominal 2.5·N generations; any allele still
      // segregating at that point keeps going until it fixes or is lost. The four
      // traits can therefore finish at different generations — pad the shorter
      // ones (repeating their already-settled value) so all four lines share one
      // common axis, and use the longest as the displayed G.
      const minG = defaultG();
      const maxG = Math.max(minG * 8, 2000); // generous safety net, not a normal stopping point
      WHEELS.forEach(wheel => {
        const st = alleleState[wheel.key];
        st.trajectory = simulateAlleleAdaptive(popN, effectiveS(wheel.key), minG, maxG);
      });
      const maxLen = Math.max(...WHEELS.map(w => alleleState[w.key].trajectory.length));
      WHEELS.forEach(wheel => {
        const st = alleleState[wheel.key];
        while(st.trajectory.length < maxLen) st.trajectory.push(st.trajectory[st.trajectory.length - 1]);
        st.finalFreq = st.trajectory[st.trajectory.length - 1];
      });
      popG = maxLen - 1;

      if(!animate){
        animShownGen = popG;
        drawFreqChart();
        finalizeRun();
        return;
      }

      // Reveal the moving frequency over ANIM_MS, holding the outcome mosquito back.
      animating = true;
      animShownGen = 0;
      popCtx.clearRect(0, 0, popCanvas.width, popCanvas.height);
      freqStat.textContent = T('mu.running', 'running…');
      popStat.textContent = T('mu.running', 'running…');
      const start = performance.now();
      const step = now => {
        // A frame's timestamp is when the frame began, which can fall a moment
        // before `start` was read: unclamped, the first frame asked for
        // generation −1 and the chart's description threw on it.
        const t = Math.max(0, Math.min(1, (now - start) / ANIM_MS));
        animShownGen = Math.round(t * popG);
        drawFreqChart();
        if(t < 1){ animRAF = requestAnimationFrame(step); }
        else { animRAF = null; animShownGen = popG; drawFreqChart(); finalizeRun(); }
      };
      animRAF = requestAnimationFrame(step);
    }

    // ---- wheel geometry ----
    function pt(cx, cy, r, angDeg){
      const a = angDeg * Math.PI / 180;
      return [cx + r*Math.sin(a), cy - r*Math.cos(a)];
    }
    function sectorPath(cx, cy, r, a1, a2){
      const [x1,y1] = pt(cx,cy,r,a1);
      const [x2,y2] = pt(cx,cy,r,a2);
      const large = (a2 - a1) > 180 ? 1 : 0;
      return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    }

    function buildWheel(wheel){
      const card = document.createElement('div');
      card.className = 'wheel-card';
      card.innerHTML = `
        <div class="wheel-head">
          <span class="name">${wheelLabel(wheel)}</span>
          <button class="help-btn" data-help="mutWheel"></button>
        </div>
        <div class="wheel-stage">
          <div class="wheel-pointer"></div>
          <svg class="wheel-svg" viewBox="0 0 200 200" aria-hidden="true">
            <g class="wheel-rot" style="transform-box: fill-box; transform-origin: center;"></g>
            <circle cx="100" cy="100" r="7" class="wheel-hub"></circle>
          </svg>
        </div>
        <div class="wheel-result mono" data-role="result">—</div>
        <ul class="wheel-legend"></ul>
      `;
      wheelGrid.appendChild(card);

      const group = card.querySelector('.wheel-rot');
      const legendEl = card.querySelector('.wheel-legend');
      const resultEl = card.querySelector('[data-role="result"]');
      const paths = {};

      let acc = 0;
      wheel.sectors.forEach((sec, i) => {
        const span = sec.pct / 100 * 360;
        const a1 = acc, a2 = acc + span; acc = a2;
        const fill = wheel.key === 'colour' ? sec.fill : SECTOR_PALETTE[i % SECTOR_PALETTE.length];

        const path = document.createElementNS(SVGNS, 'path');
        path.setAttribute('d', sectorPath(100, 100, 90, a1, a2));
        path.setAttribute('fill', fill);
        path.setAttribute('stroke', 'var(--paper)');
        path.setAttribute('stroke-width', '1.5');
        path.dataset.sector = sec.id;
        group.appendChild(path);
        paths[sec.id] = path;

        // probability label (P) at the slice mid-angle — the sector's angular
        // size IS this probability, so P=0.2 reads more honestly than "20%".
        const mid = (a1 + a2) / 2;
        const [lx, ly] = pt(100, 100, 56, mid);
        const txt = document.createElementNS(SVGNS, 'text');
        txt.setAttribute('x', lx.toFixed(1));
        txt.setAttribute('y', ly.toFixed(1));
        txt.setAttribute('class', 'wheel-pct');
        txt.textContent = 'P=' + sec.pct / 100;
        group.appendChild(txt);

        sec._mid = mid; sec._span = span; sec._fill = fill;
      });

      // The favoured-slice outline lives on its own stroke-only path, drawn
      // after every fill and label in the group. Outlining the fill path itself
      // does not work: the wedges share edges and are painted in order, so the
      // next slice's paper stroke lands on top of the previous one's highlight
      // and rubs out the shared radius — the outline came out solid on one side
      // and faint on the other depending on which neighbour was drawn later.
      const outlines = {};
      wheel.sectors.forEach(sec => {
        const o = document.createElementNS(SVGNS, 'path');
        o.setAttribute('d', paths[sec.id].getAttribute('d'));
        o.setAttribute('fill', 'none');
        o.setAttribute('stroke', 'none');
        o.setAttribute('stroke-width', '4');
        o.setAttribute('stroke-linejoin', 'round');
        o.setAttribute('pointer-events', 'none');
        group.appendChild(o);
        outlines[sec.id] = o;
      });

      wheelState[wheel.key] = { rot: 0, group, paths, outlines, resultEl, legendEl, chosen: null };
      renderLegend(wheel);
    }

    function renderLegend(wheel){
      const st = wheelState[wheel.key];
      st.legendEl.innerHTML = '';
      wheel.sectors.forEach(sec => {
        const li = document.createElement('li');
        li.className = 'wheel-legend-item';
        if(st.chosen === sec.id) li.classList.add('is-landed');
        if(selectionActive && sec.favoured) li.classList.add('is-favoured');
        li.innerHTML = `
          <span class="wheel-sw" style="background:${sec._fill}"></span>
          <span class="wheel-lg-label">${secLabel(sec)}${selectionActive && sec.favoured ? ' <span class="fav-star">★</span>' : ''}</span>
        `;
        st.legendEl.appendChild(li);
      });
    }

    function refreshFavouredHighlight(){
      WHEELS.forEach(wheel => {
        const st = wheelState[wheel.key];
        wheel.sectors.forEach(sec => {
          st.outlines[sec.id].setAttribute(
            'stroke', selectionActive && sec.favoured ? FAVOURED_STROKE : 'none');
        });
        renderLegend(wheel);
      });
    }

    // ---- spinning ----
    function pickSector(wheel){
      let roll = Math.random() * 100, acc = 0;
      for(const sec of wheel.sectors){ acc += sec.pct; if(roll <= acc) return sec; }
      return wheel.sectors[wheel.sectors.length - 1];
    }

    function spin(){
      if(spinning) return;
      spinning = true;
      spinBtn.disabled = true;
      resetBtn.disabled = true;
      if(batchRunning) finishBatch();
      rerunBtn.disabled = true;
      batchBtn.disabled = true;
      mutStat.textContent = T('mu.spinning', 'spinning…');

      const chosen = {};
      WHEELS.forEach((wheel, i) => {
        const st = wheelState[wheel.key];
        const sec = pickSector(wheel);
        chosen[wheel.key] = sec;
        st.chosen = sec.id;

        // Rotate so the chosen slice's centre stops under the top pointer.
        const desiredMod = ((-sec._mid) % 360 + 360) % 360;
        const curMod = ((st.rot % 360) + 360) % 360;
        const delta = (desiredMod - curMod + 360) % 360;
        const jitter = (Math.random() - 0.5) * sec._span * 0.5;
        const spins = 5 + i; // stagger so they don't all stop at once
        st.rot += 360 * spins + delta + jitter;
        st.group.style.transition = 'transform 2.8s cubic-bezier(0.16, 0.9, 0.24, 1)';
        st.group.style.transform = `rotate(${st.rot}deg)`;
        st.resultEl.textContent = '…';
      });

      pendingSpin = chosen;
      spinTimer = setTimeout(() => completeSpin(true), 3100);
    }

    // ---- a hundred runs at once ----
    function setFateView(view){
      fateView = view;
      fateTitles.forEach(el => { el.hidden = el.dataset.fateView !== view; });
    }
    // N, s and the scenario replay whichever view the reader is looking at.
    function replayFates(){
      if(fateView === 'batch') runBatch(true);
      else runTrajectories(true);
    }

    // A fixation probability is easy to misread at three digits, and 1/N runs
    // from 0.1 at N = 10 to 0.003 at N = 300, so keep two significant places.
    // fmtFrac is for values that go through T(), which swaps the decimal point
    // itself; shownFrac is for the ones drawn straight onto the canvas.
    const fmtFrac = f => f >= 0.01 || f === 0 ? f.toFixed(2) : f.toFixed(3);
    const shownFrac = f => (window.I18N ? I18N.dec(fmtFrac(f)) : fmtFrac(f));

    function runBatch(animate){
      stopAnimation();
      if(!mutant) return;
      setFateView('batch');
      // Everything a run depends on is fixed at the press, so moving a slider
      // mid-reveal cannot leave the tally half one setting and half another.
      batch.runs = 0;
      batch.n = popN;
      batch.sel = selectionActive;
      batch.s = sValue;
      batch.maxG = Math.max(defaultG() * 8, 2000);
      batch.sEff = {};
      WHEELS.forEach(w => { batch.fixed[w.key] = 0; batch.sEff[w.key] = effectiveS(w.key); });
      popCtx.clearRect(0, 0, popCanvas.width, popCanvas.height);
      if(!animate){ finishBatch(); return; }

      // The buttons are held disabled for the reveal, which is also what tells
      // sound.js the run is still going.
      batchRunning = true;
      rerunBtn.disabled = true;
      batchBtn.disabled = true;
      popStat.textContent = T('mu.running', 'running…');
      const start = performance.now();
      const step = now => {
        const t = Math.max(0, Math.min(1, (now - start) / BATCH_MS));
        advanceBatch(Math.round(t * BATCH_RUNS));
        freqStat.textContent = T('mu.batchProgress', 'run {k} / {n}', { k: batch.runs, n: BATCH_RUNS });
        drawBatchChart();
        if(t < 1){ batchRAF = requestAnimationFrame(step); }
        else { batchRAF = null; finishBatch(); }
      };
      batchRAF = requestAnimationFrame(step);
    }

    function advanceBatch(upto){
      while(batch.runs < upto){
        WHEELS.forEach(w => { if(fixes(batch.n, batch.sEff[w.key], batch.maxG)) batch.fixed[w.key]++; });
        batch.runs++;
      }
    }

    // Completes whatever runs are left at once — the end of the reveal, or the
    // reader leaving the room, which should find a finished tally on return.
    function finishBatch(){
      if(batchRAF){ cancelAnimationFrame(batchRAF); batchRAF = null; }
      advanceBatch(BATCH_RUNS);
      batchRunning = false;
      rerunBtn.disabled = spinning;
      batchBtn.disabled = spinning;
      drawBatchChart();
      renderFish(popCanvas, popCtx, popGenomeFromBatch());
      writeBatchStats();
      updateReadingAfterBatch();
    }

    // Separate from finishBatch so a language switch can rewrite them.
    function writeBatchStats(){
      freqStat.textContent = batch.sel
        ? T('mu.statDriftSel', 'drift + selection')
        : T('mu.statDrift', 'neutral drift');
      const derived = WHEELS.filter(w => batch.fixed[w.key] * 2 >= BATCH_RUNS).length;
      popStat.textContent = derived === 0 ? T('mu.batchPopNone', 'most runs: all ancestral')
        : derived === 4 ? T('mu.batchPopAll', 'most runs: fully derived')
        : T('mu.batchPopSome', 'most runs: {k} / 4 derived', { k: derived });
    }

    // The "After G gens" panel, for a batch: the mosquito most runs ended with,
    // wearing a new version only where that allele took over in at least half
    // of them — the single run's majority rule, applied across runs. Under
    // drift that is nearly always the original mosquito, which is the honest answer.
    function popGenomeFromBatch(){
      const g = originalGenome();
      WHEELS.forEach(wheel => {
        const sec = alleleState[wheel.key].chosen;
        if(sec && batch.fixed[wheel.key] * 2 >= BATCH_RUNS) sec.apply(g);
      });
      return g;
    }

    function describeBatchChart(){
      const parts = WHEELS.map(w => `${wheelLabel(w)}: ${fmtFrac(batch.fixed[w.key] / BATCH_RUNS)}`);
      return T('mu.aria.batch',
        'Fraction of {n} runs in which each derived allele took over, after {k} runs. {list}. With luck alone, 1/N = {u}.',
        { n: BATCH_RUNS, k: batch.runs, list: parts.join(', '), u: fmtFrac(1 / batch.n) });
    }

    // Splits text into at most two lines no wider than maxW, breaking at the
    // last space that lets the first line fit. A single word too long for
    // either is left whole: better a word that touches its neighbour than one
    // cut in half.
    function fitLines(ctx, text, maxW){
      if(ctx.measureText(text).width <= maxW) return [text];
      const words = text.split(' ');
      for(let k = words.length - 1; k > 0; k--){
        const first = words.slice(0, k).join(' ');
        if(ctx.measureText(first).width <= maxW) return [first, words.slice(k).join(' ')];
      }
      return [text];
    }

    // One bar per trait, the fraction of the BATCH_RUNS runs in which its
    // derived allele took over. The bars grow as the runs come in, so their
    // height is always out of the full hundred and they never jump down. Same
    // canvas, sizing and axis as the lines, so the panel changes what it says
    // without changing shape.
    function drawBatchChart(){
      freqCanvas.setAttribute('aria-label', describeBatchChart());
      withSize(freqCanvas, size => {
        const sibling = Math.round(mutCanvas.getBoundingClientRect().width);
        const height = sibling > 8 ? sibling : size;
        scaleCanvas(freqCanvas, freqCtx, size, height);
        const ctx = freqCtx, W = size, H = height;
        ctx.clearRect(0, 0, W, H);
        ctx.font = '9px ui-monospace, Menlo, monospace';
        ctx.textBaseline = 'middle';
        // Each bar's slice name gets one slot's width. On a phone that is under
        // 70px, and "50% più piccole ★" is 92 — so a name that does not fit
        // breaks onto a second line rather than printing over its neighbour,
        // and the bottom margin grows a line to hold it.
        const padL = 26, padR = 8, padT = 30;
        const slot = (W - padL - padR) / 4;
        const names = WHEELS.map(wheel => {
          const sec = alleleState[wheel.key].chosen;
          return fitLines(ctx, secLabel(sec) + (batch.sel && sec.favoured ? ' ★' : ''), slot - 6);
        });
        const padB = 32 + 11 * (Math.max(...names.map(n => n.length)) - 1);
        const x0 = padL, x1 = W - padR, y0 = padT, y1 = H - padB;

        ctx.strokeStyle = CHART.rule; ctx.fillStyle = CHART.inkSoft; ctx.lineWidth = 1;
        [0, 0.5, 1].forEach(v => {
          const y = y1 - v * (y1 - y0);
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          ctx.textAlign = 'right'; ctx.fillText(v === 0.5 ? '.5' : String(v), x0 - 3, y);
        });

        const u0 = 1 / batch.n;
        const yr = y1 - u0 * (y1 - y0);
        const barW = Math.min(slot * 0.5, 56);
        WHEELS.forEach((wheel, i) => {
          const cx = x0 + slot * (i + 0.5);
          const frac = batch.fixed[wheel.key] / BATCH_RUNS;
          const top = y1 - frac * (y1 - y0);
          ctx.fillStyle = TRAIT_LINE[wheel.key]; ctx.globalAlpha = 0.9;
          ctx.fillRect(cx - barW / 2, top, barW, y1 - top);
          ctx.globalAlpha = 1;
          ctx.textAlign = 'center';
          ctx.fillStyle = CHART.ink;
          // Above the dashed line as well as the bar: at the usual luck-alone
          // values the two are a pixel or two apart and the line would strike
          // the number through.
          ctx.fillText(shownFrac(frac), cx, Math.min(top, yr) - 7);
          // Trait, then the slice the wheel landed on — the bar is about that
          // particular mutation, and under selection its star is the reason
          // the bar stands where it does.
          ctx.fillStyle = CHART.inkSoft;
          ctx.fillText(wheelShort(wheel), cx, y1 + 10);
          ctx.fillStyle = CHART.ink;
          names[i].forEach((line, k) => ctx.fillText(line, cx, y1 + 22 + 11 * k));
        });

        // What luck alone gives a single new copy, drawn over the bars so a bar
        // that reaches it does not hide it. Its key sits in the top margin:
        // beside the line itself it landed on whichever bar was nearest the
        // right edge.
        ctx.strokeStyle = CHART.ink; ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(x0, yr); ctx.lineTo(x1, yr); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, 12); ctx.lineTo(x0 + 16, 12); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = CHART.inkSoft; ctx.textAlign = 'left';
        ctx.fillText(T('mu.batchNeutral', 'luck alone: 1/N = {u}', { u: fmtFrac(u0) }), x0 + 21, 12);
      });
    }

    function updateReadingAfterBatch(){
      setReading(() => {
        const parts = WHEELS.map(w => T('mu.batchPart', '<strong>{sec}</strong> {trait} in {k}', {
          sec: secLabel(alleleState[w.key].chosen).toLowerCase(),
          trait: wheelLabel(w).toLowerCase(),
          k: batch.fixed[w.key],
        }));
        const list = parts.slice(0, 3).join(', ') + T('mu.and', ' and ') + parts[3];
        const expected = BATCH_RUNS / batch.n;
        const vars = {
          list, n: batch.n, runs: BATCH_RUNS, s: batch.s.toFixed(2), u: fmtFrac(1 / batch.n),
          k: expected >= 1 ? String(Math.round(expected)) : T('mu.fewerThanOne', 'fewer than one'),
        };
        return batch.sel
          ? T('mu.batchReadingSel',
              'The same four mutations, played out {runs} times with <var>s</var> = {s}. They took over in: {list} of the {runs} runs. ' +
              'The dashed line is what luck alone would give. The <span class="fav-star">★</span> favoured alleles should stand well above it, and the rest at or below it. ' +
              'The wheels decided which mutations appeared; selection decides how often each one wins.', vars)
          : T('mu.batchReadingNeutral',
              'The same four mutations, played out {runs} times in a population of <var>N</var> = {n}. They took over in: {list} of the {runs} runs. ' +
              'With luck alone, a single new copy takes over about 1 time in <var>N</var> (the dashed line), so expect about {k} in {runs} for each. ' +
              'Every bar should be close to the line, whichever slice its wheel landed on: luck does not care which mutation it was.', vars);
      });
    }

    // What the spin lands on. Normally called by its own timer with animate
    // true; called with false when the reader leaves the room mid-spin, which
    // applies the same outcome without playing it out to an empty tab.
    function completeSpin(animate){
      if(spinTimer){ clearTimeout(spinTimer); spinTimer = null; }
      if(!pendingSpin) return;
      const chosen = pendingSpin; pendingSpin = null;

      mutant = originalGenome();
      WHEELS.forEach(wheel => {
        const sec = chosen[wheel.key];
        sec.apply(mutant);
        alleleState[wheel.key].chosen = sec;
        const st = wheelState[wheel.key];
        st.resultEl.textContent = secLabel(sec);
        st.resultEl.classList.add('has-result');
        renderLegend(wheel);
      });
      renderFish(mutCanvas, mutCtx, mutant);
      updateMutStat();
      runTrajectories(animate);
      spinning = false;
      spinBtn.disabled = false;
      resetBtn.disabled = false;
      rerunBtn.disabled = false;   // there are mutations to re-run now
      batchBtn.disabled = false;
      updateReadingAfterSpin(chosen);
    }

    function updateReadingAfterSpin(chosen){
      setReading(() => {
        const parts = WHEELS.map(w => T('mu.landedPart', '<strong>{sec}</strong> {trait}',
          { sec: secLabel(chosen[w.key]).toLowerCase(), trait: wheelLabel(w).toLowerCase() }));
        const tail = selectionActive
          ? T('mu.tail.sel',
              'Each new version now starts as a <strong>single copy</strong> in the population, and the four lines follow all four of them at once. ' +
              'With natural selection on, the <span class="fav-star">★</span> favoured alleles are pushed <em>up</em> and the rest <em>down</em> — yet the wheels that produced them never changed.')
          : T('mu.tail.drift',
              'Each new version now starts as a <strong>single copy</strong> in the population. The four lines follow all four of them, moving by pure luck — and usually disappearing. ' +
              'Switch on <strong>natural selection</strong> to let an advantage act on their <em>fate</em> (never on their origin).');
        return T('mu.landed', 'The four wheels landed on {first} and {last}. ',
          { first: parts.slice(0, 3).join(', '), last: parts[3] }) + tail;
      });
    }

    // ---- natural selection panel ----
    // A single selection coefficient, shared by all four characters: the host
    // sets each trait's sign (favoured vs not), this one slider its magnitude.
    function buildSelectionSliders(){
      selSliders.innerHTML = '';
      const field = document.createElement('div');
      field.className = 'field';
      // The two wordy parts get their own spans so they can be relabelled
      // without replacing the whole <label> — doing that would detach the
      // value readout below and silently stop it updating.
      field.innerHTML = `
        <label><span class="mu-sel-label">${T('mu.selLabel', 'Selection coefficient')}</span> <span class="sym"><var>s</var></span> <span class="mu-sel-all">${T('mu.selAll', '(all four features)')}</span> <span class="value" id="selVal_all">${sValue.toFixed(2)}</span></label>
        <input type="range" id="selInt_all" min="0" max="1" step="0.01" value="${sValue}">
      `;
      selSliders.appendChild(field);
      const slider = field.querySelector('input');
      const val = field.querySelector('.value');
      // Live feedback while dragging (value, pulse, reading); replay the
      // trajectories only on release so the 3-second animation isn't restarted
      // on every tick.
      slider.addEventListener('input', () => {
        sValue = Number(slider.value);
        val.textContent = sValue.toFixed(2);
        onSelectionSliderMove();
      });
      slider.addEventListener('change', replayFates);
    }

    function onSelectionSliderMove(){
      // Pulse every favoured slice across all four wheels so the reader looks —
      // and sees that none of them changes size.
      WHEELS.forEach(wheel => {
        const st = wheelState[wheel.key];
        wheel.sectors.filter(s => s.favoured).forEach(s => {
          [st.paths[s.id], st.outlines[s.id]].forEach(p => {
            p.classList.remove('pulse');
            void p.getBBox();
            p.classList.add('pulse');
          });
        });
      });
      // The trajectories are replayed on the slider's 'change' (release) event.
      setReading(() => T('mu.selReading',
        'The strength of selection is now <strong><span class="sym"><var>s</var></span> = {s}</strong>, the same for all four features. ' +
        'Two things happen at once. None of the four wheels moves — every favoured slice (<span class="fav-star">★</span>) stays exactly as big as it was — so selection still cannot bias which mutation appears. ' +
        'But in the <strong>Derived alleles</strong> panel the trajectories bend: each favoured allele is pushed up, the disfavoured ones down. ' +
        "Mutation stays random; only an allele's <em>fate</em> now feels fitness.", { s: sValue.toFixed(2) }));
    }

    // A segmented control rather than a disclosure toggle below the wheels: a
    // toggle a reader has to think to open made one scenario the room and the
    // other an extra — a reader could work through the whole thing without ever
    // noticing there was a second one. Neutral is the default because it is the
    // case the wheels alone already show.
    function setScenario(active){
      if (active === selectionActive) return;
      selectionActive = active;
      scenarioSeg.querySelectorAll('button').forEach(b => {
        b.classList.toggle('active', (b.dataset.scenario === 'selection') === active);
      });
      selPanel.classList.toggle('open', selectionActive);
      refreshFavouredHighlight();
      updateMutStat(); // show/hide the favoured-allele count on the Mutant panel
      replayFates(); // fate now follows selection (or reverts to pure drift)
      setReading(() => selectionActive
        ? T('mu.scenarioSelection',
            'The scenario is <strong>selection</strong>. This mosquito feeds on the blood of animals, which favour ' +
            '<strong>a slender body</strong>, <strong>dark colouring</strong>, <strong>a long needle</strong> and <strong>small wings</strong> — now marked ' +
            '<span class="fav-star">★</span>. The wheels are unchanged (mutation still cannot tell which change would help), but each new allele\'s ' +
            'line now bends with how useful it is here: favoured up, the rest down. Raise the shared <span class="sym"><var>s</var></span> and watch.')
        : T('mu.scenarioNeutral',
            'The scenario is <strong>neutral</strong> — the four alleles are back to pure drift. Choose <em>Selection</em> again to compare.'));
    }

    // ---- reset ----
    function reset(){
      if(spinning) return;
      stopAnimation();
      setFateView('single');
      rerunBtn.disabled = true;
      batchBtn.disabled = true;
      mutant = null;
      animShownGen = 0;
      popG = defaultG(); // preview axis back to the nominal 2.5·N
      WHEELS.forEach(w => { alleleState[w.key].chosen = null; alleleState[w.key].trajectory = null; alleleState[w.key].finalFreq = null; });
      mutCtx.clearRect(0, 0, mutCanvas.width, mutCanvas.height);
      popCtx.clearRect(0, 0, popCanvas.width, popCanvas.height);
      updateMutStat();
      freqStat.textContent = '—'; popStat.textContent = '—';
      drawFreqChart();
      WHEELS.forEach(wheel => {
        const st = wheelState[wheel.key];
        st.chosen = null;
        st.resultEl.textContent = '—';
        st.resultEl.classList.remove('has-result');
        renderLegend(wheel);
      });
      setReading(startReadingHTML);
    }

    function startReadingHTML(){
      return T('mu.startReading',
        `Press <strong>Spin</strong> to make one mutation happen in each of the four features. ` +
        `Watch where each wheel stops: the slices are different sizes, so some changes turn up far more often than ` +
        `others — but a slice's size shows only how <em>easily mutation produces</em> that change, never how useful it would be.`);
    }

    // ---- wire up ----
    WHEELS.forEach(buildWheel);
    buildSelectionSliders();
    setReading(startReadingHTML);
    renderAll();

    spinBtn.addEventListener('click', spin);
    // Same four mutations, a fresh draw of their fates. The wheels are not spun
    // again — the point is that identical mutations, at identical frequencies
    // and selection, still go different ways from one run to the next.
    rerunBtn.addEventListener('click', () => {
      if (spinning || !mutant) return;
      runTrajectories(true);
    });
    // Same four mutations again, but a hundred fresh draws of their fates,
    // tallied rather than plotted.
    batchBtn.addEventListener('click', () => {
      if (spinning || !mutant) return;
      runBatch(true);
    });
    resetBtn.addEventListener('click', reset);
    // Nothing in this room should still be moving once the reader has gone to
    // another one: a spin still on its timer is landed at once, and a trajectory
    // still being revealed jumps to its outcome. They come back to a finished
    // run rather than to one playing to nobody, or to a half-spun room.
    document.addEventListener('lab:tabchange', (e) => {
      if(e.detail.tabId === 'mutation') return;
      completeSpin(false);
      if(animating){
        stopAnimation();
        animShownGen = popG;
        drawFreqChart();
        finalizeRun();
      }
      if(batchRunning) finishBatch();
    });
    scenarioSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-scenario]');
      if (btn) setScenario(btn.dataset.scenario === 'selection');
    });
    // Update the readout live (G is locked at 2.5·N); replay — and re-animate —
    // only when the slider is released.
    nSlider.addEventListener('input', () => { popN = Number(nSlider.value); popG = defaultG(); nVal.textContent = popN; });
    nSlider.addEventListener('change', replayFates);

    // The wheels carry their own labels and the reading is prose, so both are
    // rebuilt rather than merely redrawn.
    if (window.I18N) I18N.onChange(() => {
      WHEELS.forEach(w => {
        renderLegend(w);
        const head = wheelState[w.key].group.closest('.wheel-card').querySelector('.wheel-head .name');
        if (head) head.textContent = wheelLabel(w);
        // The result caption is a slice name once a wheel has landed. The
        // wheel's own state keeps only the slice's id; the slice itself, which
        // secLabel needs, is on the allele — handing it the id printed
        // "undefined" under every wheel.
        const sec = alleleState[w.key].chosen;
        if (sec && !spinning) wheelState[w.key].resultEl.textContent = secLabel(sec);
      });
      updateMutStat();
      renderAll();
      if (lastReading) readingText.innerHTML = lastReading();
      if (fateView === 'batch' && batch.runs && !batchRunning) writeBatchStats();
      else if (fateView === 'single' && animating){
        freqStat.textContent = T('mu.running', 'running…');
        popStat.textContent = T('mu.running', 'running…');
      } else if (fateView === 'single' && hasTrajectories()) writeRunStats();
    });
  })();
