  (function(){
    // English is written here; js/i18n-it.js overrides by key. See js/i18n.js.
    const T = (key, en, vars) => (window.I18N ? I18N.t(key, en, vars)
      : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

    const LINEAGE_COLORS = ['#3D6E6E', '#A8442A', '#7A5C99'];
    const LINEAGE_LETTERS = ['A', 'B', 'C'];
    // A line's name is built when it is shown, so it follows the language.
    const lineName = (x) => T('cp.line', 'Line {x}', { x });

    const currentShape = 'mosquito';   // the mosquito is the only shape
    const MANY = 50;               // the crowd view: as many lines as the full version runs
    let lineageCount = 1;
    let mutSigmaFrac = 0.005 + (3/10)*0.12; let speedMs = 50; let maxGen = 100;
    let playing = false; let timer = null; let ancestor = freshAncestor(currentShape); let lineages = []; 

    const stageArea = document.getElementById('stageArea_copy');
    const statusLine = document.getElementById('statusLine_copy');
    const readingText = document.getElementById('readingText_copy');
    const divergenceLine = document.getElementById('divergenceLine_copy');
    const playBtn = document.getElementById('playBtn_copy');
    const stepBtn = document.getElementById('stepBtn_copy');
    const resetBtn = document.getElementById('resetBtn_copy');
    const mutRate = document.getElementById('mutRate_copy');
    const mutVal = document.getElementById('mutVal_copy');
        const maxGenInput = document.getElementById('maxGen_copy');
    const maxGenVal = document.getElementById('maxGenVal_copy');
    const seg = document.getElementById('lineageCountSeg_copy');
        const timeScrubber = document.getElementById('timeScrubber_copy');
    const scrubVal = document.getElementById('scrubVal_copy');

    function buildStage(){
      // Cards are always laid out on a 3-wide grid (even with 1 or 2 lineages showing)
      // so a card's physical size never changes as you switch between 1/2/3 lineages.
      let cols = lineageCount === MANY ? 10 : 3;
      stageArea.style.setProperty('--cols', cols); stageArea.innerHTML = ''; lineages = [];
      timeScrubber.min = 0; timeScrubber.max = 0; timeScrubber.value = 0;
      scrubVal.textContent = 0; timeScrubber.disabled = true;

      for(let i=0;i<lineageCount;i++){
        const color = LINEAGE_COLORS[i % LINEAGE_COLORS.length];
        const letter = lineageCount === MANY ? String(i+1) : LINEAGE_LETTERS[i];
        const name = lineName(letter);
        const card = document.createElement('div');
        
        // The crowd view has no card heading, so its canvas carries the only
        // name that lineage has; the named cards repeat theirs, since a heading
        // beside a picture does not tell a screen reader what the picture is.
        if (lineageCount === MANY) {
          card.innerHTML = `<canvas class="stage-canvas" role="img" aria-label="${T('cp.aria.line', '{name}, current shape', { name })}" style="background:transparent; border:none;"></canvas>`;
        } else {
          card.className = 'lineage-card'; card.style.setProperty('--accent', color);
          card.innerHTML = `
            <div class="lineage-head">
              <span class="name" style="color:${color}">${name}</span>
              <span class="stat mono" data-role="stat">gen 0 · Δ 0.00</span>
            </div>
            <canvas class="stage-canvas" role="img" aria-label="${T('cp.aria.line', '{name}, current shape', { name })}"></canvas>
          `;
        }

        stageArea.appendChild(card); const canvas = card.querySelector('canvas'); const ctx = canvas.getContext('2d');
        const genome = {...ancestor};
        const lineage = {
          genome, history:[genome], color, name: name, letter, canvas, ctx,
          nameEl: card.querySelector('.lineage-head .name'),
          statEl: card.querySelector('[data-role="stat"]')
        };
        lineages.push(lineage); renderLineage(lineage);
      }
      updateReading(0);
    }

    // Size the canvas's backing bitmap to match its real rendered box (times the
    // device pixel ratio) right before every draw, so the mosquito stays crisp at any
    // card size. scaleCanvas writes an inline width, so that inline value has to
    // be cleared before measuring — otherwise each measurement just reads back
    // whatever was written last and the canvas can never change size again.
    // A hidden tab measures 0, and a laid-out-but-empty box measures just its
    // 2px of border; both mean "not ready", so retry on the next frame rather
    // than baking a useless size in.
    function renderLineage(lineage, attempt){
      lineage.canvas.style.width = '';
      lineage.canvas.style.height = '';
      const size = Math.round(lineage.canvas.getBoundingClientRect().width);
      if (size <= 8) {
        if ((attempt || 0) < 12) requestAnimationFrame(() => renderLineage(lineage, (attempt || 0) + 1));
        return;
      }
      scaleCanvas(lineage.canvas, lineage.ctx, size, size);
      drawGenome(lineage.ctx, size, size, lineage.genome, currentShape);
    }

    // Re-render at the correct resolution when the window (or the tab becoming
    // visible again) changes the cards' actual size.
    window.addEventListener('resize', () => lineages.forEach(l => renderLineage(l)));

    function stepAll(){
      // history[0] is the original, which is not a copy, so the copy about to
      // be made is numbered by the length of the history so far: the first step
      // makes copy 1. The reader asked for maxGen copies, so there is still one
      // to make while that number is maxGen itself — stopping at >= would end
      // the run at 99 of the 100 that were asked for.
      const genIndex = lineages[0].history.length; if(genIndex > maxGen){ stopPlaying(); return; }
      lineages.forEach(lineage=>{
        const next = mutate(lineage.genome, mutSigmaFrac, currentShape);
        lineage.genome = next; lineage.history.push(next); renderLineage(lineage);
        if (lineage.statEl) {
          const dAncestor = normDist(ancestor, next, currentShape);
          lineage.statEl.textContent = T('cp.stat', 'gen {g} · Δ {d} from origin', { g: genIndex, d: dAncestor.toFixed(2) });
        }
      });
      timeScrubber.max = genIndex; timeScrubber.value = genIndex; scrubVal.textContent = genIndex;
      statusLine.textContent = T('cp.status', 'gen {g} / {max} — {state}',
        { g: genIndex, max: maxGen, state: playing ? T('cp.state.copying', 'copying…') : T('cp.state.stepped', 'stepped') });
      updateReading(genIndex); if(genIndex + 1 > maxGen) stopPlaying();
    }

    function scrubTo(genIndex) {
      scrubVal.textContent = genIndex;
      lineages.forEach(lineage => {
        const historicalGenome = lineage.history[genIndex]; lineage.genome = historicalGenome; renderLineage(lineage);
        if (lineage.statEl) {
          const dAncestor = normDist(ancestor, historicalGenome, currentShape);
          lineage.statEl.textContent = T('cp.stat', 'gen {g} · Δ {d} from origin', { g: genIndex, d: dAncestor.toFixed(2) });
        }
      });
      updateReading(genIndex);
    }

    timeScrubber.addEventListener('input', (e) => { if(!playing) scrubTo(parseInt(e.target.value)); });

    function updateReading(genIndex){
      if(lineages.length > 1 && lineages.length <= 10){
        let pairs = [];
        for(let i=0;i<lineages.length;i++){
          for(let j=i+1;j<lineages.length;j++){
            const d = normDist(lineages[i].history[genIndex], lineages[j].history[genIndex], currentShape);
            pairs.push(`${lineages[i].letter}↔${lineages[j].letter}: Δ ${window.I18N ? I18N.num(d, 2) : d.toFixed(2)}`);
          }
        }
        divergenceLine.textContent = pairs.join('   ·   ');
      } else { divergenceLine.textContent = ''; }

      if(genIndex <= 0){
        readingText.innerHTML = lineages.length > 1
          ? T('cp.gen0.many', 'Generation 0. Every line is still an identical copy of the same mosquito.')
          : T('cp.gen0.one', 'Generation 0. This is the original mosquito — nothing has been copied yet.');
        return;
      }
      // Every reading names its number as Δ and says what Δ is, with the help
      // button beside it. A bare "0.29 away" left the reader to guess what the
      // number counted, and the old fixed caption under the reading only made
      // sense when there was a row of pairs above it — with 3 lines, not 1 or 50.
      let dMaxPair = 0;
      for (let i = 0; i < lineages.length; i++)
        for (let j = i + 1; j < lineages.length; j++)
          dMaxPair = Math.max(dMaxPair, normDist(lineages[i].history[genIndex], lineages[j].history[genIndex], currentShape));
      if(lineages.length === 1){
        const d = normDist(ancestor, lineages[0].history[genIndex], currentShape);
        readingText.innerHTML = T('cp.read.one',
          'At generation <strong>{g}</strong> this mosquito is <strong>Δ = {d}</strong> away from the original.<button class="help-btn" data-help="divergence"></button> Δ is one number for how different two mosquitoes are: it adds up how far every feature has moved, so 0.00 would mean a perfect copy. No single copy changed much — the small changes just never stopped adding up.',
          { g: genIndex, d: d.toFixed(2) });
      } else if (lineages.length === MANY) {
        // The crowd has no pairs row and no card headings, so the reading is the
        // only place its numbers can go: how far a line has typically travelled,
        // and how far apart the two most different ones have ended up.
        const dAvg = lineages.reduce((sum, l) => sum + normDist(ancestor, l.history[genIndex], currentShape), 0) / lineages.length;
        readingText.innerHTML = T('cp.read.many',
          'At generation <strong>{g}</strong>, the {n} lines are on average <strong>Δ = {avg}</strong> away from the original mosquito,<button class="help-btn" data-help="divergence"></button> and the two most different ones are <strong>Δ = {max}</strong> apart. Δ is one number for how different two mosquitoes are: 0.00 would mean a perfect copy. They all started from the same mosquito.',
          { g: genIndex, n: MANY, avg: dAvg.toFixed(2), max: dMaxPair.toFixed(2) });
      } else {
        readingText.innerHTML = T('cp.read.pair',
          'At generation <strong>{g}</strong>, mosquitoes that started out <em>exactly the same</em> are now up to <strong>Δ = {d}</strong> apart<button class="help-btn" data-help="divergence"></button> — and each one has gone its own way. Δ is one number for how different two mosquitoes are: 0.00 would mean they are still identical. The line below gives it for each pair.',
          { g: genIndex, d: dMaxPair.toFixed(2) });
      }
    }

    function startPlaying(){
      if(playing) return;
      const currentMax = lineages[0].history.length - 1; if(currentMax >= maxGen) return;
      if (parseInt(timeScrubber.value) < currentMax) { scrubTo(currentMax); timeScrubber.value = currentMax; }
      playing = true; playBtn.textContent = T('cp.pause', '⏸ Pause'); stepBtn.disabled = true; timeScrubber.disabled = true;
      timer = setInterval(stepAll, speedMs);
    }

    function stopPlaying(){
      playing = false; playBtn.textContent = T('cp.play', '▶ Start copying'); stepBtn.disabled = false;
      if (lineages[0].history.length > 1) timeScrubber.disabled = false;
      clearInterval(timer); const genIndex = lineages[0].history.length - 1;
      statusLine.textContent = T('cp.status', 'gen {g} / {max} — {state}', { g: genIndex, max: maxGen, state: T('cp.state.stopped', 'stopped') });
    }

    // A run is for watching. Leaving the room stops it rather than letting it
    // play on, unwatched, in a hidden tab — the reader comes back to the
    // generation they left, not to a finished run.
    document.addEventListener('lab:tabchange', (e)=>{ if(e.detail.tabId !== 'copying') stopPlaying(); });

    playBtn.addEventListener('click', ()=>{ if(playing) stopPlaying(); else startPlaying(); });
    stepBtn.addEventListener('click', ()=>{
      if(!playing) {
        const currentMax = lineages[0].history.length - 1;
        if (parseInt(timeScrubber.value) < currentMax) { scrubTo(currentMax); timeScrubber.value = currentMax; }
        stepAll(); timeScrubber.disabled = false;
      }
    });

    resetBtn.addEventListener('click', ()=>{
      stopPlaying(); ancestor = mutate(freshAncestor(currentShape), 0.4, currentShape);
      buildStage(); statusLine.textContent = T('cp.status', 'gen {g} / {max} — {state}', { g: 0, max: maxGen, state: T('cp.state.idle', 'idle') });
    });


    mutRate.addEventListener('input', ()=>{ 
      mutVal.textContent = mutRate.value; mutSigmaFrac = 0.005 + (mutRate.value/10)*0.12; 
    });
    maxGenInput.addEventListener('input', ()=>{ 
      maxGen = Math.max(2, Math.min(400, Number(maxGenInput.value)||40)); maxGenVal.textContent = maxGen; 
      const genIndex = lineages[0].history.length - 1; statusLine.textContent = T('cp.status', 'gen {g} / {max} — {state}', { g: genIndex, max: maxGen, state: playing ? T('cp.state.copying', 'copying…') : T('cp.state.idle', 'idle') }); 
    });
    seg.addEventListener('click', (e)=>{ 
      const btn = e.target.closest('button[data-n]'); if(!btn) return; stopPlaying(); 
      [...seg.children].forEach(b=>b.classList.remove('active')); btn.classList.add('active'); 
      lineageCount = Number(btn.dataset.n); buildStage(); statusLine.textContent = T('cp.status', 'gen {g} / {max} — {state}', { g: 0, max: maxGen, state: T('cp.state.idle', 'idle') }); 
    });

    // A language switch redraws the generated prose. The simulation itself is
    // left alone, so a run in progress is never interrupted.
    if (window.I18N) I18N.onChange(() => {
      const g = lineages.length ? lineages[0].history.length - 1 : 0;
      updateReading(g);
      statusLine.textContent = T('cp.status', 'gen {g} / {max} — {state}',
        { g, max: maxGen, state: playing ? T('cp.state.copying', 'copying…') : T('cp.state.idle', 'idle') });
      playBtn.textContent = playing ? T('cp.pause', '⏸ Pause') : T('cp.play', '▶ Start copying');
      // Card headings and canvas names were written when the stage was built.
      lineages.forEach(l => {
        const name = lineName(l.letter);
        if (l.nameEl) l.nameEl.textContent = name;
        l.canvas.setAttribute('aria-label', T('cp.aria.line', '{name}, current shape', { name }));
        const shown = Math.max(0, l.history.indexOf(l.genome));   // the scrubber may be showing an earlier copy
        if (l.statEl) l.statEl.textContent = T('cp.stat', 'gen {g} · Δ {d} from origin', { g: shown, d: normDist(ancestor, l.history[shown], currentShape).toFixed(2) });
      });
    });

    buildStage();
  })();
