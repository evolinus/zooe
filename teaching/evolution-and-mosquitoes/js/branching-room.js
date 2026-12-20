  (function(){
    // English is written here; js/i18n-it.js overrides by key. See js/i18n.js.
    const T = (key, en, vars) => (window.I18N ? I18N.t(key, en, vars)
      : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

    const LEAF_COLOR = { C: 'var(--leaf-c)', D: 'var(--leaf-d)', F: 'var(--leaf-g)', G: 'var(--leaf-h)' };

    // Four lines survive: C, D, F and G. A splits into B and C at generation 0,
    // B into D and E, and E into F and G — so F and G, the last two to split,
    // are always the closest relatives.
    function buildTopology(N, s2, s3){
      const s1 = 0; const end = N;
      const laneD=0, laneF=1, laneG=2, laneC=3;
      const laneE = (laneF+laneG)/2; const laneB = (laneD+laneE)/2; const laneA = (laneB+laneC)/2;

      const defs = [
        {id:'A', parent:null, start:0,  end:s1,  lane:laneA, children:['B','C'], color:'var(--ink)'},
        {id:'B', parent:'A',  start:s1, end:s2,  lane:laneB, children:['D','E'], color:'var(--ink)'},
        {id:'C', parent:'A',  start:s1, end:end, lane:laneC, children:[],        color:LEAF_COLOR.C},
        {id:'D', parent:'B',  start:s2, end:end, lane:laneD, children:[],        color:LEAF_COLOR.D},
        {id:'E', parent:'B',  start:s2, end:s3,  lane:laneE, children:['F','G'], color:'var(--ink)'},
        {id:'F', parent:'E',  start:s3, end:end, lane:laneF, children:[],        color:LEAF_COLOR.F},
        {id:'G', parent:'E',  start:s3, end:end, lane:laneG, children:[],        color:LEAF_COLOR.G},
      ];
      return {defs, milestones:{s1,s2,s3,end}, numLanes:4};
    }

    const currentShape = 'mosquito';   // the mosquito is the only shape
    let mutSigmaFrac = 0.005 + (3/50)*0.12; let speedMs = 33; let N = 500;   // 33 ms/gen — 50% faster than the Copying Room's 50
    let playing = false; let timer = null; let g = 0;

    const MIN_SPLIT_GAP = 5;
    function defaultSplits(forN){ return { s2: Math.round(forN*0.4), s3: Math.round(forN*0.7) }; }
    let { s2: splitS2, s3: splitS3 } = defaultSplits(N);

    let topo = buildTopology(N, splitS2, splitS3); let nodesById = {}; let activeNodes = []; let rootAncestorGenome = null;
    let historyCache = [];

    // Time runs left to right and the whole run is fitted to the panel's width,
    // so generation N always lands at the right-hand edge whatever N is — the
    // tree is read the same way as the split selector above it, which is drawn
    // with the same lanes in the same order (D at the top, C at the bottom).
    // The margins are half a card each so the first and last shapes, which sit
    // centred on their generation, stay inside the panel. Below MIN_CANVAS_W the
    // generations would be too crowded to read, so a phone scrolls sideways
    // instead. All of this, and the curves and the fade below, match the full
    // version; the tree used to grow down the page, two pixels a generation,
    // so a default run was a thousand pixels tall and had to be chased.
    // Each shape sits straight on the page, with no square, border or label
    // behind it. The branches lie under every shape, and each fades out in an
    // oval round every shape's centre — fully drawn outside FADE_X by FADE_Y, gone inside HIDDEN
    // of that. The oval is wider than tall because the mosquito is — its needle and
    // abdomen reach nearly to the card's sides — and a round fade wide enough to
    // clear them swallowed the short fork of a late split whole.
    const FADE_X = 103, FADE_Y = 85, HIDDEN = 0.7;
    const LANE_GAP = 150, CARD = 180, MARGIN_X = CARD/2 + 12, MARGIN_TOP = CARD/2 + 8, MARGIN_BOTTOM = CARD/2 + 48;
    const MIN_CANVAS_W = 720;
    const LINE_W = 3;
    let canvasW = MIN_CANVAS_W;

    const mutRate = document.getElementById('mutRate_branch');
    const mutVal = document.getElementById('mutVal_branch');
    const maxGenInput = document.getElementById('maxGen_branch');
    const maxGenVal = document.getElementById('maxGenVal_branch');
    const treeSelector = document.getElementById('treeSelector_branch');
    const selSvg = document.getElementById('selSvg_branch');
    const splitValsLabel = document.getElementById('splitVals_branch');
    const playBtn = document.getElementById('playBtn_branch');
    const stepBtn = document.getElementById('stepBtn_branch');
    const resetBtn = document.getElementById('resetBtn_branch');
    const statusLine = document.getElementById('statusLine_branch');
    const looksText = document.getElementById('looksText_branch');
    const treeCanvas = document.getElementById('treeCanvas_branch');
    const linesSvg = document.getElementById('linesSvg_branch');
    const legend = document.getElementById('legend_branch');
    const timeScrubber = document.getElementById('timeScrubber_branch');
    const scrubVal = document.getElementById('scrubVal_branch');
    const treeWrap = treeCanvas.parentElement;

    function genX(gen){ return MARGIN_X + (gen / N) * (canvasW - 2*MARGIN_X); }
    function laneY(lane){ return MARGIN_TOP + lane*LANE_GAP; }
    const axisY = () => laneY(topo.numLanes-1) + CARD/2 + 12;
    function genAt(x){ return (x - MARGIN_X) / (canvasW - 2*MARGIN_X) * N; }

    // A new lineage leaves its parent's shape and eases into its own lane
    // rather than jumping there at a right angle: a smoothstep over 16% of the
    // run, the same curve as the tree on the lab's homepage. The ease is cut
    // short for a lineage born nearer the end than that, so every leaf is level
    // on its own lane by generation N however late its split was dragged. It is
    // measured from where the parent actually stopped, which is still on its
    // way down if its own split came less than a transition ago.
    const ease = t => t*t*(3 - 2*t);
    const transGens = node => Math.max(1, Math.min(Math.round(N*0.16), N - node.start));
    function nodeY(node, gen){
      if(!node.parent) return laneY(node.lane);
      const from = nodeY(nodesById[node.parent], node.start), to = laneY(node.lane);
      const t = Math.min(1, Math.max(0, (gen - node.start) / transGens(node)));
      return from + (to - from)*ease(t);
    }

    // A lineage's branch while its shape is at atGen: sampled every 2px along
    // the ease and straight once level, and kept out of the hidden middle of
    // the fade round both the shape it split from and the shape it has reached.
    function branchD(node, atGen){
      const g0 = node.start, g1 = Math.max(g0, atGen);
      const x0 = genX(g0), y0 = nodeY(node, g0), xt = genX(g1), yt = nodeY(node, g1);
      const hx = HIDDEN*FADE_X, hy = HIDDEN*FADE_Y;
      const out = (x, y, cx, cy) => ((x - cx)/hx)**2 + ((y - cy)/hy)**2 >= 0.98;
      const level = Math.min(g1, g0 + transGens(node));
      const step = genAt(MARGIN_X + 2);
      const gens = [];
      for(let gen = g0; gen < level; gen += step) gens.push(gen);
      gens.push(level, genAt(x0 + hx), genAt(xt - hx), g1);
      const pts = gens.filter(gen => gen >= g0 && gen <= g1).sort((a, b) => a - b)
        .map(gen => [genX(gen), nodeY(node, gen)])
        .filter(([x, y]) => out(x, y, x0, y0) && out(x, y, xt, yt));
      if(pts.length < 2) return '';
      return pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('');
    }

    // The panel is the same size from generation 0 to N: the scale is set by the
    // total, not by how far the run has got. Its width is read from the page each
    // time, which is 0 while the room's tab is hidden — hence the floor.
    function sizeCanvas(){
      canvasW = Math.max(MIN_CANVAS_W, treeWrap.clientWidth);
      const totalH = laneY(topo.numLanes-1) + MARGIN_BOTTOM;
      treeCanvas.style.width = canvasW + 'px'; treeCanvas.style.height = totalH + 'px';
      linesSvg.setAttribute('width', canvasW); linesSvg.setAttribute('height', totalH);
      linesSvg.style.width = canvasW+'px'; linesSvg.style.height = totalH+'px';
    }

    // The generation axis, with a faint gridline at each tick. Drawn first after
    // every clear so the branches sit on top of it. Ticks fall on a round step
    // giving at most ten intervals, so the labels never collide at N = 2000.
    function drawAxis(){
      const step = [10, 20, 25, 50, 100, 200, 250, 500].find(s => N / s <= 10) || 500;
      const y = axisY();
      for(let t = 0; t <= N; t += step){
        const x = genX(t);
        const grid = svgLine(x, MARGIN_TOP - CARD/2, x, y, 'var(--paper-dim)', false); grid.setAttribute('stroke-width', 1);
        const tick = svgLine(x, y, x, y + 5, 'var(--ink-soft)', false); tick.setAttribute('stroke-width', 1);
        svgText(x, y + 18, t, 'middle');
      }
      const axis = svgLine(genX(0), y, genX(N), y, 'var(--ink-soft)', false); axis.setAttribute('stroke-width', 1);
      svgText(genX(N), y + 36, T('br.axis', 'generation →'), 'end');
    }

    function svgText(x, y, str, anchor){
      const el = document.createElementNS('http://www.w3.org/2000/svg','text');
      el.setAttribute('x', x); el.setAttribute('y', y); el.setAttribute('text-anchor', anchor);
      el.setAttribute('font-family', 'ui-monospace, monospace'); el.setAttribute('font-size', 11);
      el.setAttribute('fill', 'var(--ink-soft)'); el.textContent = str; linesSvg.insertBefore(el, branchG);
    }

    // Only a phone, where the panel is wider than the screen, has anywhere to
    // scroll: keep the growing tips in sight there.
    function keepGenInView(genIndex){
      const x = genX(genIndex), view = treeWrap.clientWidth, left = treeWrap.scrollLeft;
      if (x < left + CARD || x > left + view - CARD) treeWrap.scrollLeft = x - view*0.6;
    }

    function clampSplits(){
      splitS2 = Math.max(MIN_SPLIT_GAP, Math.min(splitS2, N - 2*MIN_SPLIT_GAP));
      splitS3 = Math.max(splitS2 + MIN_SPLIT_GAP, Math.min(splitS3, N - MIN_SPLIT_GAP));
    }

    function syncSplitInputs(){
      splitValsLabel.textContent = `B→D,E: ${splitS2} · E→F,G: ${splitS3}`; updateSelector();
    }

    function updateSelector() {
      const w = treeSelector.clientWidth; const h = treeSelector.clientHeight; selSvg.innerHTML = ''; 
      const padX = 20; const padY = 15; const effW = w - padX * 2; const effH = h - padY * 2;

      function getX(gen) { return padX + (gen / N) * effW; }
      function getY(lane) { return padY + (lane / 3) * effH; }

      const laneD = 0, laneF = 1, laneG = 2, laneC = 3;
      const laneE = (laneF + laneG) / 2; const laneB = (laneD + laneE) / 2; const laneA = (laneB + laneC) / 2;

      const s1 = 0; const s1x = getX(s1); const s2x = getX(splitS2); const s3x = getX(splitS3); const endx = getX(N);

      function drawLine(x1, y1, x2, y2, color, width=2) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2);
        line.setAttribute('stroke', color); line.setAttribute('stroke-width', width); selSvg.appendChild(line);
      }

      function drawNode(x, y, color, id) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x); circle.setAttribute('cy', y); circle.setAttribute('r', 8);
        circle.setAttribute('fill', color); circle.setAttribute('stroke', 'var(--paper)'); circle.setAttribute('stroke-width', 2);
        circle.style.cursor = 'ew-resize'; circle.dataset.node = id; selSvg.appendChild(circle);
      }

      const cInk = 'var(--ink)';
      drawLine(s1x, getY(laneA), s1x, getY(laneB), cInk); drawLine(s1x, getY(laneA), s1x, getY(laneC), cInk);
      drawLine(s1x, getY(laneC), endx, getY(laneC), 'var(--leaf-c)'); drawLine(s1x, getY(laneB), s2x, getY(laneB), cInk);
      drawLine(s2x, getY(laneB), s2x, getY(laneD), cInk); drawLine(s2x, getY(laneB), s2x, getY(laneE), cInk);
      drawLine(s2x, getY(laneD), endx, getY(laneD), 'var(--leaf-d)'); drawLine(s2x, getY(laneE), s3x, getY(laneE), cInk);
      drawLine(s3x, getY(laneE), s3x, getY(laneF), cInk); drawLine(s3x, getY(laneE), s3x, getY(laneG), cInk);
      drawLine(s3x, getY(laneF), endx, getY(laneF), 'var(--leaf-g)'); drawLine(s3x, getY(laneG), endx, getY(laneG), 'var(--leaf-h)');

      drawNode(s2x, getY(laneB), 'var(--leaf-d)', 's2'); drawNode(s3x, getY(laneE), 'var(--leaf-g)', 's3');
    }

    let dragNode = null;
    treeSelector.addEventListener('pointerdown', (e) => {
      if (playing) return; const target = e.target;
      if (target.tagName === 'circle' && target.dataset.node) { dragNode = target.dataset.node; treeSelector.setPointerCapture(e.pointerId); }
    });
    treeSelector.addEventListener('pointermove', (e) => {
      if (!dragNode) return; const rect = treeSelector.getBoundingClientRect(); const padX = 20; const effW = rect.width - padX * 2;
      let x = e.clientX - rect.left - padX; let gen = Math.round((x / effW) * N);
      if (dragNode === 's2') splitS2 = gen; if (dragNode === 's3') splitS3 = gen;
      clampSplits(); buildStage(); 
    });
    treeSelector.addEventListener('pointerup', (e) => { if (dragNode) { treeSelector.releasePointerCapture(e.pointerId); dragNode = null; } });

    function buildLegend(){
      legend.innerHTML = '';
      const splitFrom = (x) => T('br.legend.split', 'split from {x}', { x });
      const items = [
        ['A–B–E', 'var(--ink)', T('br.legend.anc', 'Ancestors')], ['C', LEAF_COLOR.C, splitFrom('A')], ['D', LEAF_COLOR.D, splitFrom('B')],
        ['F', LEAF_COLOR.F, splitFrom('E')], ['G', LEAF_COLOR.G, splitFrom('E')],
      ];
      for(const [label,color,title] of items){
        const div = document.createElement('div'); div.className = 'item'; div.title = title;
        div.innerHTML = `<span class="swatch" style="background:${color}"></span><span class="mono" style="font-size:12px;">${label}</span>`;
        legend.appendChild(div);
      }
    }

    // The SVG is rebuilt from nothing on every reset and scrub, so the fade is
    // too: a white mask over the branches with one soft dark disc per shape,
    // moved with its card in placeCard().
    const SVG_NS = 'http://www.w3.org/2000/svg';
    let branchG = null, fadeG = null;
    function clearSvg(){
      while(linesSvg.firstChild) linesSvg.removeChild(linesSvg.firstChild);
      const el = (tag, attrs, parent) => {
        const e = document.createElementNS(SVG_NS, tag);
        for(const k in attrs) e.setAttribute(k, attrs[k]);
        parent.appendChild(e); return e;
      };
      const defs = el('defs', {}, linesSvg);
      const grad = el('radialGradient', { id: 'branchFadeDisc' }, defs);
      el('stop', { offset: HIDDEN, 'stop-color': '#000', 'stop-opacity': 1 }, grad);
      el('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0 }, grad);
      const mask = el('mask', { id: 'branchFade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: '100%', height: '100%' }, defs);
      el('rect', { x: 0, y: 0, width: '100%', height: '100%', fill: '#fff' }, mask);
      fadeG = el('g', {}, mask);
      branchG = el('g', { mask: 'url(#branchFade)' }, linesSvg);
    }

    // The axis goes in before the branches so they are drawn over its grid.
    function svgLine(x1,y1,x2,y2,color,dashed){
      const el = document.createElementNS('http://www.w3.org/2000/svg','line');
      el.setAttribute('x1',x1); el.setAttribute('y1',y1); el.setAttribute('x2',x2); el.setAttribute('y2',y2);
      el.setAttribute('stroke', color); el.setAttribute('stroke-width', LINE_W);
      if(dashed) el.setAttribute('stroke-dasharray','4,4'); linesSvg.insertBefore(el, branchG); return el;
    }

    // A lineage's branch, from its birth to where its shape is at atGen. The
    // fork is not drawn on its own: it is the two daughters' branches easing
    // out of their parent's square, one up and one down.
    function svgBranch(node, atGen, color){
      const el = document.createElementNS('http://www.w3.org/2000/svg','path');
      el.setAttribute('d', branchD(node, atGen)); el.setAttribute('fill', 'none');
      el.setAttribute('stroke', color); el.setAttribute('stroke-width', LINE_W);
      branchG.appendChild(el); return el;
    }

    function saveBranchingState(currentG) {
      const snapshot = { g: currentG, nodes: {} };
      for (const def of topo.defs) {
        const liveNode = nodesById[def.id];
        if (liveNode && liveNode.genome) {
          snapshot.nodes[def.id] = {
            genome: Object.assign({}, liveNode.genome),
            frozen: liveNode.frozen
          };
        }
      }
      historyCache[currentG] = snapshot;
      timeScrubber.max = currentG;
      timeScrubber.value = currentG;
      scrubVal.textContent = currentG;
    }

    // The room says that looking alike is not being related, and until now the
    // reader had to take that on trust. Once all four lines exist this names the
    // pair that looks most alike and sets it beside the pair that really is most
    // closely related — F and G, always, because E is the last line to split.
    // In most runs the two pairs differ, which is the point made on the spot.
    const LEAVES = ['C', 'D', 'F', 'G'];
    function updateLooks(){
      if (!looksText) return;
      const live = LEAVES.map(id => nodesById[id]).filter(n => n && n.genome);
      if (live.length < LEAVES.length) {
        looksText.innerHTML = T('br.looks.wait', 'Once all four lines exist, this line will compare the two mosquitoes that <em>look</em> most alike with the two that are really the closest relatives.');
        return;
      }
      let best = null;
      for (let i = 0; i < live.length; i++)
        for (let j = i + 1; j < live.length; j++) {
          const d = normDist(live[i].genome, live[j].genome, currentShape);
          if (!best || d < best.d) best = { a: live[i].id, b: live[j].id, d };
        }
      const dSis = normDist(nodesById.F.genome, nodesById.G.genome, currentShape);
      looksText.innerHTML = (best.a === 'F' && best.b === 'G')
        ? T('br.looks.same', 'At generation {g} the two mosquitoes that look most alike are <strong>F</strong> and <strong>G</strong> (Δ {d}) — and they really are the closest relatives, the last two to split. Looks got it right this time. Run it again, or drag the splits closer together, and often they will not.',
            { g, d: best.d.toFixed(2) })
        : T('br.looks.differ', 'At generation {g} the two mosquitoes that look most alike are <strong>{a}</strong> and <strong>{b}</strong> (Δ {d}). But the closest relatives are <strong>F</strong> and <strong>G</strong>, the last two to split (Δ {dr}). Going by looks alone would pair up the wrong mosquitoes.',
            { g, a: best.a, b: best.b, d: best.d.toFixed(2), dr: dSis.toFixed(2) });
    }

    function buildStage(){
      stopPlaying(); clampSplits(); syncSplitInputs(); clearSvg();
      clearCards(); g = 0;
      
      historyCache = [];
      timeScrubber.min = 0; timeScrubber.max = 0; timeScrubber.value = 0;
      scrubVal.textContent = 0; timeScrubber.disabled = true;

      topo = buildTopology(N, splitS2, splitS3); nodesById = {};
      for(const def of topo.defs){
        nodesById[def.id] = Object.assign({}, def, { genome: null, cardEl: null, ctx: null, lineEl: null, frozen: false });
      }
      sizeCanvas(); drawAxis();

      const A = nodesById.A; A.genome = rootAncestorGenome;
      A.lineEl = svgBranch(A, 0, 'var(--ink)');
      ensureCard(A); positionCard(A, 0); activeNodes = [A];

      saveBranchingState(0);
      statusLine.textContent = T('br.status', 'gen {g} / {max} — {state}', { g: 0, max: N, state: T('br.state.idle', 'idle') });
      updateLooks();
    }

    function clearCards(){ treeCanvas.querySelectorAll('.node-card').forEach(el => el.remove()); }

    function ensureCard(node){
      if(node.cardEl) return;
      const card = document.createElement('div'); card.className = 'node-card';
      const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
      // One shape per lineage on the tree. Nothing on screen names it — the
      // colour of its branch does that — so the canvas names itself.
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', T('br.aria.card', 'Lineage {id}, current shape', { id: node.id }));
      card.appendChild(canvas);
      treeCanvas.appendChild(card); node.cardEl = card; node.ctx = canvas.getContext('2d');
      const disc = document.createElementNS(SVG_NS, 'ellipse');
      disc.setAttribute('rx', FADE_X); disc.setAttribute('ry', FADE_Y); disc.setAttribute('fill', 'url(#branchFadeDisc)');
      fadeG.appendChild(disc); node.fadeEl = disc;
    }

    function placeCard(node, atGen){
      const x = genX(atGen), y = nodeY(node, atGen);
      node.fadeEl.setAttribute('cx', x); node.fadeEl.setAttribute('cy', y);
      node.cardEl.style.left = (x - CARD/2) + 'px'; node.cardEl.style.top  = (y - CARD/2) + 'px'; node.cardEl.style.display = 'block';
    }

    function positionCard(node, atGen){
      placeCard(node, atGen);
      drawGenome(node.ctx, 256, 256, node.genome, currentShape);
    }

    function finalizeNode(node){
      node.frozen = true; node.lineEl.setAttribute('d', branchD(node, node.end));
      if(node.children.length === 0) return;

      const kids = node.children.map(id=>nodesById[id]);
      // With no card borders, a surviving lineage is told apart by its branch
      // alone, so it is drawn in its own colour from the start rather than only
      // once the history is scrubbed.
      for(const child of kids){
        child.genome = Object.assign({}, node.genome);
        child.lineEl = svgBranch(child, node.end, child.color);
        ensureCard(child); positionCard(child, node.end); activeNodes.push(child);
      }
    }

    function tick(){
      if(g >= N){ stopPlaying(); return; }
      if(g === 0 && activeNodes.includes(nodesById.A) && !nodesById.A.frozen) { finalizeNode(nodesById.A); activeNodes = activeNodes.filter(n => n !== nodesById.A); }

      g++; const stillActive = [];
      for(const node of activeNodes){
        node.genome = mutate(node.genome, mutSigmaFrac, currentShape); positionCard(node, g); node.lineEl.setAttribute('d', branchD(node, g));
        if(g >= node.end){ finalizeNode(node); } else { stillActive.push(node); }
      }
      activeNodes = stillActive;
      statusLine.textContent = T('br.status', 'gen {g} / {max} — {state}',
        { g, max: N, state: playing ? T('br.state.copying', 'copying…') : T('br.state.stepped', 'stepped') });
      keepGenInView(g);

      saveBranchingState(g);
      updateLooks();
      if(g >= N){ stopPlaying(); }
    }

    function scrubTo(genIndex) {
      g = genIndex;
      scrubVal.textContent = genIndex;
      const cache = historyCache[genIndex];
      if (!cache) return;

      activeNodes = [];
      clearSvg(); sizeCanvas(); drawAxis();
      clearCards();

      for (const def of topo.defs) {
        const nodeData = cache.nodes[def.id];
        if (!nodeData) {
          if (nodesById[def.id]) {
            nodesById[def.id].genome = null;
            nodesById[def.id].frozen = false;
            nodesById[def.id].cardEl = null;
          }
          continue;
        }

        nodesById[def.id].genome = Object.assign({}, nodeData.genome);
        nodesById[def.id].frozen = nodeData.frozen;
        nodesById[def.id].cardEl = null; 

        const node = nodesById[def.id];
        node.lineEl = svgBranch(node, Math.min(genIndex, node.end), def.color);

        ensureCard(node);
        placeCard(node, Math.min(genIndex, node.end));

        if (!node.frozen) activeNodes.push(node);
        drawGenome(node.ctx, 256, 256, node.genome, currentShape);
      }

      statusLine.textContent = T('br.status', 'gen {g} / {max} — {state}', { g: genIndex, max: N, state: T('br.state.stopped', 'stopped') });
      keepGenInView(genIndex);
      updateLooks();
    }

    timeScrubber.addEventListener('input', (e) => { if(!playing) scrubTo(parseInt(e.target.value)); });

    function startPlaying(){
      if(playing) return; if(g >= N) return;
      const currentMax = historyCache.length - 1;
      if (parseInt(timeScrubber.value) < currentMax) { scrubTo(currentMax); timeScrubber.value = currentMax; }
      playing = true; playBtn.textContent = T('br.pause', '⏸ Pause'); stepBtn.disabled = true; maxGenInput.disabled = true;
      timeScrubber.disabled = true;
      treeSelector.style.pointerEvents = 'none'; treeSelector.style.opacity = '0.5';
      timer = setInterval(tick, speedMs);
    }
    function stopPlaying(){
      playing = false; playBtn.textContent = T('br.play', '▶ Start copying'); stepBtn.disabled = false; maxGenInput.disabled = false;
      if (historyCache.length > 1) timeScrubber.disabled = false;
      treeSelector.style.pointerEvents = 'auto'; treeSelector.style.opacity = '1';
      clearInterval(timer); statusLine.textContent = T('br.status', 'gen {g} / {max} — {state}', { g: g, max: N, state: T('br.state.stopped', 'stopped') });
    }

    // Same as the other rooms that animate: walking away stops the run instead
    // of leaving it to play on in a hidden tab.
    document.addEventListener('lab:tabchange', (e)=>{ if(e.detail.tabId !== 'branching') stopPlaying(); });

    playBtn.addEventListener('click', ()=>{ if(playing) stopPlaying(); else startPlaying(); });
    stepBtn.addEventListener('click', ()=>{ 
      if(!playing) {
        const currentMax = historyCache.length - 1;
        if (parseInt(timeScrubber.value) < currentMax) { scrubTo(currentMax); timeScrubber.value = currentMax; }
        tick(); 
        if (historyCache.length > 1) timeScrubber.disabled = false;
      }
    });
    resetBtn.addEventListener('click', ()=>{ rootAncestorGenome = mutate(freshAncestor(currentShape), 0.4, currentShape); buildStage(); });

    mutRate.addEventListener('input', ()=>{ mutVal.textContent = mutRate.value; mutSigmaFrac = 0.005 + (mutRate.value/50)*0.12; });
    maxGenInput.addEventListener('input', ()=>{ maxGenVal.textContent = maxGenInput.value; });
    maxGenInput.addEventListener('change', ()=>{
      N = Math.max(100, Math.min(2000, Number(maxGenInput.value)||500)); maxGenInput.value = N; maxGenVal.textContent = N; buildStage();
    });

    // The tree's scale depends on the panel's width, so a new width means
    // redrawing it — at generation 0 too, and mid-run, since the room is also
    // laid out once while its tab is still hidden and has no width at all.
    // Opening the tab fires this (nav.js dispatches a resize on every switch).
    // scrubTo() rebuilds the picture from the history at the current generation;
    // a running timer carries on from there.
    window.addEventListener('resize', () => {
      if(!playing) updateSelector();
      const w = Math.max(MIN_CANVAS_W, treeWrap.clientWidth);
      if (treeWrap.clientWidth === 0 || w === canvasW || !historyCache[g]) return;
      const wasPlaying = playing;
      scrubTo(g);
      if (wasPlaying) statusLine.textContent = T('br.status', 'gen {g} / {max} — {state}',
        { g, max: N, state: T('br.state.copying', 'copying…') });
    });

    // The button label and the leaf legend are prose, so they are rewritten by
    // hand. The tree carries one phrase of its own, the axis label, so a tree
    // at rest is rebuilt from its history; a running one picks the new label
    // up at its next reset or scrub.
    if (window.I18N) I18N.onChange(() => {
      playBtn.textContent = playing ? T('br.pause', '⏸ Pause') : T('br.play', '▶ Start copying');
      buildLegend(); updateLooks();
      if (!playing && historyCache[g]){
        scrubTo(g);
        if (g === 0) statusLine.textContent = T('br.status', 'gen {g} / {max} — {state}', { g: 0, max: N, state: T('br.state.idle', 'idle') });
      }
    });

    buildLegend(); rootAncestorGenome = freshAncestor(currentShape); buildStage();
  })();
