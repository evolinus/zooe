  // The Fate Room — what happens to ONE new mutation.
  //
  // The room runs an ordinary haploid Wright-Fisher model, but arranged the other
  // way round from the Drift & Selection Room: instead of starting half and half
  // and asking where the frequency wanders, it starts with a single mutant mosquito
  // and asks whether that one mosquito's descendants ever become the whole swarm.
  //
  // Two populations are shown side by side, one where the mutation is lost and
  // one where it survives. Those two are NOT a fair sample, and the room says so
  // out loud: a whole batch of independent populations is simulated first, the
  // true lost/survived tally is reported, and only then are one loser and one
  // winner pulled out of the batch to display. Without that counter, two equal
  // panels would teach a 50/50 outcome when the real answer is 1/N.
  //
  // Simplified from the full version: one shape (the mosquito), no speed control.
  (function () {
    // English is written here; js/i18n-it.js overrides by key. See js/i18n.js.
    const T = (key, en, vars) => (window.I18N ? I18N.t(key, en, vars)
      : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

    const SHAPE = 'mosquito';
    const SPEED_MS = 90;          // fixed: one control fewer than the full version

    const C = {
      ink: '#262220', inkSoft: '#5A5249', rule: '#cabfa8', paper: '#EDE6D6',
      // stamp draws the box; stampDeep writes in it. The verdict is bold 15px,
      // which is under the size WCAG counts as large, so it needs 4.5:1 and the
      // light gold gives 2.44:1 on this paper. Mirrors --stamp-deep in index.html.
      stamp: '#C08A2E', stampDeep: '#7A4D00', accent: '#6E7B3F',
      pop: ['#3D6E6E', '#A8442A']   // Swarm 1, Swarm 2 — identity, not outcome
    };

    let N = 20;
    // Fixed, not a dial: this room is about the fate of one mutation, so the
    // size of that mutation is the same in every visit.
    const mutSigmaFrac = 0.005 + (7 / 10) * 0.12;

    let ancestor = freshAncestor(SHAPE);
    let mutant = null;
    let batch = null;            // { total, losses, fixations, runs:[runA, runB] }
    let gen = 0, maxG = 0, playing = false, timer = null;

    const el = (id) => document.getElementById(id + '_fate');
    const nSeg = el('nSeg');
    const mutateBtn = el('mutateBtn'), simBtn = el('simBtn'), resetBtn = el('resetBtn');
    const statusLine = el('statusLine');
    const ancCvs = el('ancCanvas'), mutCvs = el('mutCanvas');
    const mutSummary = el('mutSummary');
    const oddsBox = el('odds');
    const chartCvs = el('chart');
    const readingText = el('readingText');
    const gameBtn = el('gameBtn'), gameReset = el('gameReset');
    const gameStats = el('gameStats'), gameBoard = el('gameBoard');
    const panels = [
      { wrap: el('pop0Wrap'), cvs: el('pop0Canvas'), stat: el('pop0Stat'), nameKey: 'fate.name', nameEn: 'Swarm 1' },
      { wrap: el('pop1Wrap'), cvs: el('pop1Canvas'), stat: el('pop1Stat'), nameKey: 'fate.name2', nameEn: 'Swarm 2' }
    ];

    // ---------------------------------------------------------------- model

    // One population, followed from a single mutant until the mutation is gone
    // or is all that is left. Both are dead ends, so the loop always finishes.
    function runOnePopulation(n) {
      const hist = [1 / n];
      let k = 1;
      while (k > 0 && k < n) {
        let next = 0;
        for (let i = 0; i < n; i++) if (Math.random() < k / n) next++;
        k = next;
        hist.push(k / n);
      }
      return { hist, fixed: k === n, gens: hist.length - 1 };
    }

    // A batch big enough that the tally is worth quoting: 20N runs gives roughly
    // twenty survivors whatever N is, since each one survives with probability
    // 1/N. If the batch happened to produce none, keep going — the room needs one
    // survivor to show, and the honest total goes up with it.
    //
    // Twenty rather than a handful because the room reports the ratio
    // total/survivors, and that ratio is biased upwards when the denominator is
    // both small and random: averaged over batches it overstates the rarity by
    // roughly one part in (number of survivors). At five survivors that is a 20%
    // exaggeration, in the one room that cannot afford to exaggerate this. Twenty
    // brings it to a few per cent, and a batch still costs a couple of
    // milliseconds at the largest N on offer.
    function runBatch(n) {
      const target = Math.max(200, 20 * n);
      let losses = 0, fixations = 0, total = 0;
      let aLoss = null, aFix = null;
      while (total < target || !aFix) {
        const r = runOnePopulation(n);
        total++;
        if (r.fixed) { fixations++; if (!aFix) aFix = r; }
        else { losses++; if (!aLoss) aLoss = r; }
        if (total > 200000) break;      // guard; unreachable for the offered N
      }
      // Which panel gets the survivor is a coin flip, so a reader cannot learn
      // "the left one always wins" and stop watching the mosquito.
      const runs = Math.random() < 0.5 ? [aLoss, aFix] : [aFix, aLoss];
      return { total, losses, fixations, runs };
    }

    // ------------------------------------------------------------- drawing

    // Both the population grid and the chart's axis icons need the same two mosquitoes
    // at whatever pixel size the layout ended up giving them, so each is rendered
    // once into an offscreen canvas and then blitted.
    //
    // Keyed by size, because two different sizes are live at once — the grid's
    // cell and the chart's 34-odd-pixel axis icon — and a single-slot cache would
    // just be re-rendered by whichever asked last, every tick.
    let spriteCache = {};
    function sprites(size) {
      if (!spriteCache[size]) {
        spriteCache[size] = {
          anc: renderSprite(ancestor, size),
          mut: mutant ? renderSprite(mutant, size) : null
        };
      }
      return spriteCache[size];
    }
    function renderSprite(genome, size) {
      const c = document.createElement('canvas');
      const x = c.getContext('2d');
      scaleCanvas(c, x, size, size);
      drawGenome(x, size, size, genome, SHAPE);
      return c;
    }
    function clearSprites() { spriteCache = {}; }

    function gridShape(n) {
      const cols = n <= 12 ? 4 : n <= 20 ? 5 : 10;
      return { cols, rows: Math.ceil(n / cols) };
    }

    // The two step-1 canvases: the mosquito before and the mosquito after, side by
    // side so the reader finds the change by comparing them.
    function drawStep1(attempt) {
      const box = ancCvs.parentElement.getBoundingClientRect();
      if (Math.round(box.width) <= 8) {
        if ((attempt || 0) < 12) requestAnimationFrame(() => drawStep1((attempt || 0) + 1));
        return;
      }
      [[ancCvs, (ctx, s) => drawGenome(ctx, s, s, ancestor, SHAPE)],
       [mutCvs, (ctx, s) => { if (mutant) drawGenome(ctx, s, s, mutant, SHAPE); }]
      ].forEach(([cvs, draw]) => {
        cvs.style.width = ''; cvs.style.height = '';
        const s = Math.round(cvs.getBoundingClientRect().width);
        if (s <= 8) return;
        const ctx = cvs.getContext('2d');
        scaleCanvas(cvs, ctx, s, s);
        ctx.clearRect(0, 0, s, s);
        draw(ctx, s);
      });
    }

    // One population: N mosquitoes, the mutants ringed in gold. Which cells hold the
    // mutants is redrawn at random every generation, which is what the model
    // actually says — the next generation is a fresh set of offspring, not the
    // same mosquito flying to a new spot.
    function drawPopulation(panel, freq, outcome) {
      const cvs = panel.cvs;
      cvs.setAttribute('aria-label', T('fate.aria.pop',
        '{name}: the mutation is at frequency {f}.',
        { name: T(panel.nameKey, panel.nameEn),
          f: freq <= 0 ? T('fate.aria.lost', '0 — it has been lost')
           : freq >= 1 ? T('fate.aria.fixed', '1 — it has fixed')
           : freq.toFixed(3) }));
      const w = Math.round(panel.wrap.getBoundingClientRect().width);
      const h = Math.round(panel.wrap.getBoundingClientRect().height);
      if (w <= 8 || h <= 8) return;
      const ctx = cvs.getContext('2d');
      scaleCanvas(cvs, ctx, w, h);
      ctx.clearRect(0, 0, w, h);

      const { cols, rows } = gridShape(N);
      const pad = 8;
      // The outcome stamp always gets its own band at the bottom, whether or not
      // one is showing yet, so the grid never jumps when the run ends and the
      // stamp never lands on top of a mosquito.
      const stampBand = 30;
      const cell = Math.floor(Math.min((w - pad * 2) / cols, (h - pad * 2 - stampBand) / rows));
      const gridW = cell * cols, gridH = cell * rows;
      const x0 = (w - gridW) / 2, y0 = pad + (h - pad * 2 - stampBand - gridH) / 2;
      const spriteSize = Math.max(12, cell - 6);
      const sp = sprites(spriteSize);

      const k = Math.round(freq * N);
      const isMut = new Array(N).fill(false);
      const idx = [];
      for (let i = 0; i < N; i++) idx.push(i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      for (let i = 0; i < k; i++) isMut[idx[i]] = true;

      for (let i = 0; i < N; i++) {
        const cx = x0 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * cell;
        const img = isMut[i] && sp.mut ? sp.mut : sp.anc;
        if (isMut[i]) {
          ctx.save();
          ctx.strokeStyle = C.stamp;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx + cell / 2, cy + cell / 2, cell / 2 - 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.drawImage(img, cx + (cell - spriteSize) / 2, cy + (cell - spriteSize) / 2, spriteSize, spriteSize);
      }

      if (outcome) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = 'bold 15px ui-monospace, monospace';
        const label = outcome === 'fixed'
          ? T('fate.stampFixed', 'MUTATION SURVIVED')
          : T('fate.stampLost', 'MUTATION LOST');
        const tw = ctx.measureText(label).width;
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = C.paper;
        ctx.fillRect(w / 2 - tw / 2 - 12, h - 34, tw + 24, 24);
        ctx.strokeStyle = outcome === 'fixed' ? C.stamp : C.inkSoft;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w / 2 - tw / 2 - 12, h - 34, tw + 24, 24);
        ctx.globalAlpha = 1;
        ctx.fillStyle = outcome === 'fixed' ? C.stampDeep : C.inkSoft;
        ctx.fillText(label, w / 2, h - 17);
        ctx.restore();
      }
    }

    // The frequency chart. The y axis is the whole point of the room, so it is
    // labelled with the two mosquitoes themselves: the starting mosquito sits at 0, the
    // mutant at 1, and everything in between is a swarm holding both.
    function drawChart() {
      const H = 300;
      const box = chartCvs.parentElement.getBoundingClientRect();
      const W = Math.round(box.width);
      if (W <= 8) return;
      const ctx = chartCvs.getContext('2d');
      scaleCanvas(chartCvs, ctx, W, H);
      ctx.clearRect(0, 0, W, H);

      // Left gutter, in three lanes so nothing overlaps: the rotated axis title,
      // then the two mosquitoes that label what 0 and 1 mean, then the numbers.
      const icon = 36, iconX = 26, tickRight = 26 + icon + 34;
      const padL = tickRight + 8, padR = 22, padT = 24, padB = 44;
      const graphW = W - padL - padR, graphH = H - padT - padB;
      const X = (g) => padL + (maxG ? (g / maxG) * graphW : 0);
      const Y = (f) => padT + graphH * (1 - f);

      ctx.strokeStyle = C.rule; ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      [0, 0.25, 0.5, 0.75, 1].forEach(v => {
        ctx.beginPath(); ctx.moveTo(padL, Y(v)); ctx.lineTo(W - padR, Y(v)); ctx.stroke();
        ctx.fillStyle = C.inkSoft;
        ctx.font = '10px ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(v.toFixed(2), tickRight, Y(v) + 4);
      });
      ctx.setLineDash([]);

      // Where every mutation starts: 1/N, one mosquito out of N. The label goes hard
      // right, because at small N this line sits almost on top of the axis and
      // the losing population is doing its business at the left-hand end.
      ctx.save();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1.25;
      ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(padL, Y(1 / N)); ctx.lineTo(W - padR, Y(1 / N)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.accent;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(T('fate.startLine', 'one mosquito in {n} — where the mutation starts', { n: N }), W - padR, Y(1 / N) - 6);
      ctx.restore();

      // Axis icons: the starting mosquito at 0, the mutant at 1 — the room's whole
      // claim, that a frequency is a statement about which mosquito you would meet.
      const sp = sprites(icon);
      ctx.drawImage(sp.anc, iconX, Y(0) - icon / 2, icon, icon);
      if (sp.mut) ctx.drawImage(sp.mut, iconX, Y(1) - icon / 2, icon, icon);

      // x axis
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, Y(0)); ctx.lineTo(W - padR, Y(0)); ctx.stroke();
      ctx.fillStyle = C.inkSoft;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      const ticks = Math.min(maxG, 8);
      for (let i = 0; i <= ticks; i++) {
        const g = Math.round((i / ticks) * maxG);
        ctx.fillText(String(g), X(g), Y(0) + 16);
      }
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillStyle = C.ink;
      ctx.fillText(T('fate.axisGen', 'Generation'), padL + graphW / 2, H - 10);

      ctx.save();
      ctx.translate(13, padT + graphH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = C.ink;
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillText(T('fate.axisFreq', 'How common the mutation is'), 0, 0);
      ctx.restore();

      if (!batch) return;

      batch.runs.forEach((run, i) => {
        const upto = Math.min(gen, run.gens);
        ctx.beginPath();
        for (let g = 0; g <= upto; g++) {
          const x = X(g), y = Y(run.hist[g]);
          if (g === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = C.pop[i];
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(X(upto), Y(run.hist[upto]), 4, 0, Math.PI * 2);
        ctx.fillStyle = C.pop[i];
        ctx.fill();
      });

      // A key rather than labels floating at the ends of the curves: a losing run
      // finishes within a generation or two, so its end sits in the same few
      // pixels as the axis, the starting line and the first number. The key also
      // names which swarm above each colour belongs to.
      ctx.save();
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'left';
      batch.runs.forEach((run, i) => {
        const y = padT + 12 + i * 16;
        ctx.fillStyle = C.pop[i];
        ctx.beginPath(); ctx.arc(padL + 14, y - 4, 4, 0, Math.PI * 2); ctx.fill();
        const done = gen >= run.gens;
        const lbl = !done
          ? T('fate.keyRunning', 'Swarm {p} — still going', { p: i + 1 })
          : run.fixed
            ? T('fate.keyFixed', 'Swarm {p} — mutation survived, generation {g}', { p: i + 1, g: run.gens })
            : T('fate.keyLost', 'Swarm {p} — mutation lost, generation {g}', { p: i + 1, g: run.gens });
        ctx.fillText(lbl, padL + 24, y);
      });
      ctx.restore();
    }

    // ------------------------------------------------------ the parents game
    //
    // Step 3 is the same model as step 2, slowed down to one generation per
    // press. The lecture plays it with the class (half blue, half red); here it
    // follows the room's one mutant instead, because what it explains is the
    // yellow box: a mosquito that is neither better nor worse still has about
    // one chance in three of leaving no offspring at all — (1 − 1/N)^N, close
    // to 1/e for any N on offer — and when the one mutant is that mosquito, the
    // mutation is gone in a generation. Counting the faded squares makes that
    // third visible.
    //
    // The generations are drawn one under the other, G0 at the top, so a press
    // adds a row instead of replacing the board: the reader sees who had
    // offspring and who those offspring are in the same picture. Every G0
    // mosquito gets a background colour of its own, and every offspring takes
    // its parent's. That is the "who is whose child" question answered without
    // lines between rows, and it shows a second thing for free: the colours
    // thin out generation after generation, by chance alone, until one family
    // is everybody's — the same drift, seen in families instead of in one gene.
    //
    // game.rows: one per generation, oldest first. A row holds
    //   c    — who has the mutation (1) and who not (0), one per place;
    //   fam  — the G0 mosquito each one descends from (its colour);
    //   par  — for G1 on, the place of each one's parent in the row above;
    //   kids — once the next generation is drawn, how many offspring each had.
    let game = null;
    // Across every game played since the page opened: how often the mutant had
    // no offspring in its very first generation. The point of the tally is that
    // it comes out near a third whatever the swarm size, so it is not reset
    // when N changes.
    let firstTries = 0, firstLosses = 0;
    // With many generations the board would grow without end: past this many
    // rows only G0 (where the colours come from) and the latest ones stay.
    const GAME_ROWS_SHOWN = 5;

    const count = (a) => a.reduce((x, y) => x + y, 0);

    function newGame() {
      const c = new Array(N).fill(0);
      c[Math.floor(Math.random() * N)] = 1;
      game = { rows: [{ c, fam: c.map((_, i) => i), kids: null }] };
      renderGame();
    }

    function stepGame() {
      if (!mutant || !game) return;
      const last = game.rows[game.rows.length - 1];
      const k = count(last.c);
      if (k === 0 || k === N) return;
      const p = [];
      for (let i = 0; i < N; i++) p.push(Math.floor(Math.random() * N));
      // The offspring are lined up in the order of their parents: the first
      // parent's children first, then the second's, and so on. Who has how
      // many children is unchanged (the draw is the same); only the seating
      // is, and with it the lines from parents to offspring never cross —
      // each parent fans out to a block of its own just below. It also puts
      // each family's colour in one block, which makes the thinning easy to see.
      p.sort((a, b) => a - b);
      last.kids = new Array(N).fill(0);
      p.forEach(j => { last.kids[j]++; });
      game.rows.push({ c: p.map(j => last.c[j]), fam: p.map(j => last.fam[j]), par: p, kids: null });
      if (game.rows.length === 2) {
        firstTries++;
        if (!count(game.rows[1].c)) firstLosses++;
      }
      renderGame();
    }

    // The two pictures, made once per mutation and shared by every square of
    // the board; the squares scale them, so a resize does not need new ones.
    let tileImgs = null;
    function gameImages() {
      if (!tileImgs) {
        tileImgs = {
          anc: renderSprite(ancestor, 72).toDataURL(),
          mut: mutant ? renderSprite(mutant, 72).toDataURL() : null
        };
      }
      return tileImgs;
    }

    // Family colours: hues spread by the golden angle, so neighbours on the
    // board never get two near shades even at N = 50; pastel, so that the
    // mosquito drawn on top stays the thing one looks at. The edge is the same
    // hue, darker. The lines to the offspring are all one neutral colour: the
    // squares already say the family, and one colour keeps the gold lines of
    // the mutation the only ones that stand out.
    const famHue = (f) => Math.round((f * 137.508) % 360);
    const famColour = (f) => 'hsl(' + famHue(f) + ' 55% 91%)';
    const famEdge = (f) => 'hsl(' + famHue(f) + ' 32% 70%)';

    // One generation in a single row where it fits (12 and 20 do on a laptop),
    // otherwise as few lines as keep a square at least 26 px; every generation
    // uses the same shape, so a place sits under the same place above it.
    // A generation on several lines is filled column by column, not line by
    // line: the order of the places (and so the order of the offspring, which
    // follow their parents) runs left to right across all its lines, and the
    // lines to the next generation fan out downwards instead of crossing over
    // from the first line of parents to the first line of offspring.
    function gameShape(n) {
      const gap = 4;
      const w = Math.max(200, gameBoard.clientWidth - 64);   // 64: the row label
      const maxCols = Math.max(1, Math.floor((w + gap) / (26 + gap)));
      const lines = Math.ceil(n / maxCols);
      const cols = Math.ceil(n / lines);
      const size = Math.min(52, Math.floor((w - (cols - 1) * gap) / cols));
      return { cols, lines, size };
    }

    function rowHtml(row, g, imgs, shape) {
      const n = row.c.length, k = count(row.c);
      let tiles = '';
      for (let i = 0; i < n; i++) {
        const m = row.c[i] === 1 && imgs.mut;
        tiles += '<div class="fg-t' + (m ? ' mut' : '') + (row.kids && !row.kids[i] ? ' none' : '') + '"' +
          ' style="background:' + famColour(row.fam[i]) + ';border-color:' + famEdge(row.fam[i]) + '">' +
          '<img src="' + (m ? imgs.mut : imgs.anc) + '" alt="">' +
          (row.kids ? '<em>×' + row.kids[i] + '</em>' : '') + '</div>';
      }
      return '<div class="fg-gen" data-g="' + g + '"><div class="fg-lbl"><b>G' + g + '</b><span>' +
        T('fate.game.rowMut', '{k} with the mutation', { k }) + '</span></div>' +
        '<div class="fg-row" style="grid-auto-flow:column;grid-template-columns:repeat(' + shape.cols + ',' + shape.size + 'px);' +
        'grid-template-rows:repeat(' + shape.lines + ',' + shape.size + 'px)">' + tiles + '</div></div>';
    }

    // Thin lines from every parent to each of its offspring in the row below,
    // so the family tree can be read directly, not only through the colours.
    // All the same neutral colour, except the ones that carry the mutation.
    // They run from the bottom of the parent's square to the top of the
    // child's, under the squares (where a generation takes two lines, a line
    // crossing the parents' second line disappears behind it rather than over
    // a mosquito). A line that carries the mutation is gold and a little
    // thicker: the mutation's own path through the generations.
    // Only between rows that really are parent and offspring — not across the
    // gap where generations are hidden.
    function drawKinLines() {
      if (!game) return;
      const box = gameBoard.getBoundingClientRect();
      if (box.width < 8) return;                 // room hidden: drawn on opening
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'fg-lines');
      svg.setAttribute('width', box.width);
      svg.setAttribute('height', box.height);
      svg.setAttribute('aria-hidden', 'true');
      const tilesOf = (g) => {
        const r = gameBoard.querySelector('.fg-gen[data-g="' + g + '"] .fg-row');
        return r ? [...r.children] : null;
      };
      game.rows.forEach((row, g) => {
        if (!row.par) return;
        const kids = tilesOf(g), parents = tilesOf(g - 1);
        if (!kids || !parents) return;
        row.par.forEach((j, i) => {
          const a = parents[j].getBoundingClientRect(), b = kids[i].getBoundingClientRect();
          const x1 = a.left + a.width / 2 - box.left, y1 = a.bottom - box.top - 1;
          const x2 = b.left + b.width / 2 - box.left, y2 = b.top - box.top + 1;
          const ln = document.createElementNS(NS, 'line');
          ln.setAttribute('x1', x1.toFixed(1)); ln.setAttribute('y1', y1.toFixed(1));
          ln.setAttribute('x2', x2.toFixed(1)); ln.setAttribute('y2', y2.toFixed(1));
          if (row.c[i]) ln.setAttribute('class', 'mut');
          svg.appendChild(ln);
        });
      });
      gameBoard.insertBefore(svg, gameBoard.firstChild);
    }

    function renderGame() {
      if (!game) return;
      const rows = game.rows, n = rows[0].c.length;
      const imgs = gameImages(), shape = gameShape(n);
      let html = '';
      rows.forEach((row, g) => {
        const hidden = rows.length > GAME_ROWS_SHOWN && g > 0 && g < rows.length - (GAME_ROWS_SHOWN - 1);
        if (!hidden) html += rowHtml(row, g, imgs, shape);
        else if (g === 1) html += '<p class="fg-skip">' + T('fate.game.skip', '⋯ generations G1 to G{to} are not shown ⋯',
          { to: rows.length - GAME_ROWS_SHOWN }) + '</p>';
      });
      gameBoard.innerHTML = html;
      drawKinLines();

      const g = rows.length - 1, last = rows[g], k = count(last.c);
      gameBoard.setAttribute('aria-label', T('fate.game.aria',
        'A swarm of {n} mosquitoes, generation {g}: {k} have the mutation.', { n, g, k }));

      const out = [];
      if (!mutant) {
        out.push('<p>' + T('fate.game.needMut', 'First make a mutation in step 1: this game follows it.') + '</p>');
      } else {
        out.push('<p class="big">' + T('fate.game.gen', 'Generation {g} · with the mutation: {k} of {n}', { g, k, n }) + '</p>');
        if (g > 0) {
          const none = rows[g - 1].kids.filter(x => !x).length;
          out.push('<p>' + T('fate.game.none2', 'No offspring in generation {p}: <strong>{none} of {n}</strong> mosquitoes — the faded ones. None of them was worse than the others.', { p: g - 1, none, n }) + '</p>');
        }
        if (k === 0) {
          out.push('<p class="alert">' + T('fate.game.lost', 'The mutation is gone, and it cannot come back. Press <em>Start again</em> for a new try.') + '</p>');
        } else if (k === n) {
          out.push('<p class="alert">' + T('fate.game.fixed', 'Every mosquito has the mutation now: it is fixed. It was never better than the old version — it was simply picked, generation after generation, by chance.') + '</p>');
        }
        if (g > 0) {
          const fams = new Set(last.fam).size;
          out.push('<p class="soft">' + T('fate.game.families', 'Colours left: <strong>{f} of {n}</strong>. Each colour is the family of one mosquito of G0; a colour that is gone does not come back either.', { f: fams, n }) + '</p>');
        }
        if (g > 1) {
          out.push('<p class="soft">' + T('fate.game.hist', 'With the mutation, generation by generation: {h}', { h: rows.map(r => count(r.c)).join(' → ') }) + '</p>');
        }
        if (firstTries) {
          out.push('<p class="soft">' + T('fate.game.tally',
            'Your tries so far: the mutant had no offspring at all in its very first generation in <strong>{lost} out of {tries}</strong>. Over many tries it is about one in three.',
            { lost: firstLosses, tries: firstTries }) + '</p>');
        }
      }
      gameStats.innerHTML = out.join('');

      gameBtn.disabled = !mutant || k === 0 || k === n;
      gameBtn.textContent = g === 0
        ? T('fate.game.draw', '🎲 Draw the parents')
        : T('fate.game.next', '➜ Next generation');
    }

    // ---------------------------------------------------------------- flow

    function redrawAll() {
      drawStep1();
      redrawSimulation();
    }

    // Steps 2 only. Step 1 does not change while a simulation runs, and
    // re-measuring those three canvases every generation would force a layout
    // reflow per tick for nothing.
    function redrawSimulation() {
      panels.forEach((p, i) => {
        if (!batch) { const ctx = p.cvs.getContext('2d'); ctx.clearRect(0, 0, p.cvs.width, p.cvs.height); return; }
        const run = batch.runs[i];
        const g = Math.min(gen, run.gens);
        drawPopulation(p, run.hist[g], g >= run.gens ? (run.fixed ? 'fixed' : 'lost') : null);
      });
      drawChart();
    }

    function setPanelStats() {
      panels.forEach((p, i) => {
        if (!batch) { p.stat.textContent = T('fate.awaiting', 'waiting'); return; }
        const run = batch.runs[i];
        const g = Math.min(gen, run.gens);
        const k = Math.round(run.hist[g] * N);
        p.stat.innerHTML = T('fate.popStat', 'gen {g} · {k} of {n} have the mutation', { g, k, n: N });
      });
    }

    function stopPlaying() {
      playing = false;
      clearInterval(timer);
      simBtn.textContent = T('fate.sim', '▶ Let time run');
      simBtn.disabled = !mutant;
    }

    function tick() {
      if (gen >= maxG) { stopPlaying(); finishReading(); return; }
      gen++;
      setPanelStats();
      redrawSimulation();
      statusLine.textContent = T('fate.status', 'generation {g} / {max}', { g: gen, max: maxG });
      if (gen >= maxG) { stopPlaying(); finishReading(); }
    }

    function startSimulation() {
      if (!mutant) return;
      stopPlaying();
      batch = runBatch(N);
      maxG = Math.max(batch.runs[0].gens, batch.runs[1].gens);
      gen = 0;
      showOdds();
      setPanelStats();
      redrawAll();
      readingText.innerHTML = runReading();
      playing = true;
      simBtn.textContent = T('fate.pause', '⏸ Pause');
      timer = setInterval(tick, SPEED_MS);
    }

    function showOdds() {
      if (!batch) { oddsBox.innerHTML = ''; return; }
      const oneIn = Math.round(batch.total / batch.fixations);
      oddsBox.innerHTML = T('fate.odds',
        '<p><strong>Careful — these two swarms are not typical.</strong><button class="help-btn" data-help="fateOdds"></button> To find one swarm where the mutation survived, the computer had to run <strong>{total}</strong> of them. The mutation was lost in <strong>{losses}</strong> and survived in only <strong>{fix}</strong> — roughly one in {oneIn}.</p>' +
        '<p class="fate-odds-theory">That is not bad luck on the day. A brand-new mutation that gives no advantage survives about <var>1/N</var> of the time — here 1 in {n}, or {pct} out of every 100. The two swarms above are one loser and one winner picked out of that pile, put side by side because you would almost never see the winner otherwise.</p>',
        { total: batch.total, losses: batch.losses, fix: batch.fixations, oneIn, n: N, pct: (100 / N).toFixed(0) });
    }

    // ---- prose builders ----
    // Every string the room shows is a pure function of (mutant, batch, gen),
    // so a language switch can rebuild all of it rather than tracking what was
    // last written into each node.
    const idleReading = () => T('fate.reading.idle',
      'Every version of every gene, in every living thing, started as a single mutation in a single individual. This room follows one of them from the moment it appears.');

    const mutReading = () => T('fate.reading.mut',
      'So far this mutation exists in exactly one mosquito. Press <strong>Let time run</strong> to drop that mosquito into a swarm of <strong>{n}</strong> and find out what happens to it.',
      { n: N });

    const runReading = () => T('fate.reading.run',
      'Both swarms start the same way: <strong>one</strong> mutant mosquito among <strong>{n}</strong>. Nothing helps it and nothing gets in its way — every mosquito has exactly the same chance of having babies.',
      { n: N });

    // Before the mutation the caption stays empty: the deck above already says
    // to press Make a mutation, and saying it twice is noise.
    const mutSummaryText = () => T('fate.mutSummary',
      'One copying mistake, and the mosquito has moved <strong>Δ {d}</strong> away from its parent. Nothing picked this change, and nothing checked whether it was any good — it is simply how the copy came out.',
      { d: normDist(ancestor, mutant, SHAPE).toFixed(2) });

    function finishReading() {
      if (!batch) return;
      const fixRun = batch.runs.find(r => r.fixed), lossRun = batch.runs.find(r => !r.fixed);
      const gens = (n) => n === 1 ? T('fate.gen1', '1 generation') : T('fate.genN', '{n} generations', { n });
      readingText.innerHTML = T('fate.reading.done',
        'The mutation had vanished from one swarm after <strong>{lost}</strong>, and had taken over the other after <strong>{fix}</strong>. That gap is normal: a mutation that is going to be lost usually goes almost straight away, while one that is going to take over needs about <strong>2 × {n}</strong> generations to get there. Same mutation, same swarm size, same rules — the only difference was luck.',
        { lost: gens(lossRun.gens), fix: gens(fixRun.gens), n: N });
      statusLine.textContent = T('fate.statusDone', 'finished — generation {g}', { g: maxG });
    }

    function newMutation() {
      stopPlaying();
      mutant = mutate(ancestor, mutSigmaFrac, SHAPE);
      batch = null; gen = 0; maxG = 0;
      clearSprites(); tileImgs = null;
      oddsBox.innerHTML = '';
      simBtn.disabled = false;
      mutSummary.innerHTML = mutSummaryText();
      readingText.innerHTML = mutReading();
      statusLine.textContent = T('fate.statusMut', 'mutation made — ready to run');
      setPanelStats();
      redrawAll();
      newGame();
    }

    // The ancestor is the caller's to choose. Opening the room starts from the
    // standard mosquito, as the Copying and Branching rooms do; only "New starting
    // mosquito" asks for a random one. This used to randomise every time, so the
    // room never opened on the mosquito the other rooms had just shown.
    function resetRoom(startFrom) {
      stopPlaying();
      ancestor = startFrom;
      mutant = null; batch = null; gen = 0; maxG = 0;
      clearSprites(); tileImgs = null;
      simBtn.disabled = true;
      oddsBox.innerHTML = '';
      mutSummary.innerHTML = '';
      readingText.innerHTML = idleReading();
      statusLine.textContent = T('fate.statusIdle', 'no mutation yet');
      setPanelStats();
      redrawAll();
      newGame();
    }

    // --------------------------------------------------------------- wiring

    mutateBtn.addEventListener('click', newMutation);
    gameBtn.addEventListener('click', stepGame);
    gameReset.addEventListener('click', newGame);
    resetBtn.addEventListener('click', () => resetRoom(mutate(freshAncestor(SHAPE), 0.4, SHAPE)));
    simBtn.addEventListener('click', () => {
      if (playing) { stopPlaying(); statusLine.textContent = T('fate.statusPaused', 'paused at generation {g}', { g: gen }); return; }
      if (batch && gen < maxG) {
        playing = true;
        simBtn.textContent = T('fate.pause', '⏸ Pause');
        timer = setInterval(tick, SPEED_MS);
        return;
      }
      startSimulation();
    });

    nSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-n]'); if (!btn) return;
      [...nSeg.children].forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      N = Number(btn.dataset.n);
      stopPlaying();
      batch = null; gen = 0; maxG = 0;
      oddsBox.innerHTML = '';
      if (mutant) {
        readingText.innerHTML = mutReading();
        statusLine.textContent = T('fate.statusMut', 'mutation made — ready to run');
      }
      setPanelStats();
      redrawSimulation();
      newGame();
    });

    window.addEventListener('resize', () => { clearSprites(); redrawAll(); renderGame(); });
    document.addEventListener('lab:tabchange', (e) => {
      if (e.detail.tabId !== 'fate') stopPlaying();
      else { clearSprites(); requestAnimationFrame(() => { redrawAll(); renderGame(); }); }
    });

    // A language switch rebuilds every string from the room's current state and
    // redraws the canvases, whose axis labels and stamps are text too. A run in
    // progress keeps running.
    if (window.I18N) I18N.onChange(() => {
      mutSummary.innerHTML = mutant ? mutSummaryText() : '';
      simBtn.textContent = playing ? T('fate.pause', '⏸ Pause') : T('fate.sim', '▶ Let time run');
      showOdds();
      setPanelStats();
      if (!mutant) {
        readingText.innerHTML = idleReading();
        statusLine.textContent = T('fate.statusIdle', 'no mutation yet');
      } else if (!batch) {
        readingText.innerHTML = mutReading();
        statusLine.textContent = T('fate.statusMut', 'mutation made — ready to run');
      } else if (gen >= maxG) {
        finishReading();                     // writes its own status line
      } else {
        readingText.innerHTML = runReading();
        statusLine.textContent = playing
          ? T('fate.status', 'generation {g} / {max}', { g: gen, max: maxG })
          : T('fate.statusPaused', 'paused at generation {g}', { g: gen });
      }
      clearSprites();
      redrawAll();
      renderGame();
    });

    resetRoom(freshAncestor(SHAPE));
  })();
