// The Adaptation Room: two founder mosquitoes, Peppa and Momo, whose
// ancestors all fed on FLOWERS. Each founder splits into a Flower lineage,
// which stays on flowers, and a Habitat lineage, which moves to a new host —
// a fruit or an animal. Six traits (body shape, colour, eyes, antennae, needle,
// wings) are each modeled as an independent haploid locus: while monomorphic,
// it has a per-generation chance (its mutation rate) of producing a new
// variant, which then runs a real haploid Wright-Fisher trajectory — the same
// selection+drift math as the Drift & Selection Room — until it fixes
// (becomes the new baseline, ready to mutate again) or is lost. A mutation's effective selection coefficient is signed at the moment
// it arises: positive if it happens to nudge the trait in its lineage's
// host-preferred direction, negative otherwise. Both lineages are under
// selection; what differs is the host. On flowers, selection holds the features
// where they already are; on a new host, it moves them.
(function () {
  // English is written here; js/i18n-it.js overrides by key. See js/i18n.js.
  const T = (key, en, vars) => (window.I18N ? I18N.t(key, en, vars)
    : String(en).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

  const DOMg = (name) => document.getElementById(`${name}_adapt`);
  const FOUNDERS = ['peppa', 'momo'];
  const CONDITIONS = ['flower', 'habitat'];

  // The two founders are NOT independent draws. Before the adaptation run
  // begins, the flower-feeding ancestor is copied and mutated for PRE.shared
  // generations, then split in two and copied on for the rest of PRE.gens —
  // the same process as the Branching Room. Peppa and Momo are the two tips:
  // cousins with a real shared history, not strangers.
  const PRE = {
    gens: 1000,        // generations from the root to each founder
    shared: 400,       // generations the two founders' ancestors still shared
    mutSize: 3         // on the Branching Room's 0..50 mutation-size scale
  };
  // The same slider-to-sigma mapping the Branching Room uses. Kept LOW on
  // purpose: the mosquito parameters are bounded, and above ~sigma 0.015 a
  // 1000-generation walk saturates against those bounds, which makes every tip
  // equidistant from every other and erases the branching order entirely. A
  // bigger mutation size looks like it should separate the lineages more; it
  // actually destroys the only signal the reconstruction has to work with.
  const PRE_SIGMA = 0.005 + (PRE.mutSize / 50) * 0.12;
  const TRAITS = ['shape', 'colour', 'eyes', 'antennae', 'needle', 'wings'];
  const TRAIT_LABEL = { shape: 'Body shape', colour: 'Colour', eyes: 'Eyes', antennae: 'Antennae', needle: 'Needle', wings: 'Wings' };
  const traitLabel = (t) => T('ad.trait.' + t, TRAIT_LABEL[t]);
  // The legs are left out on purpose: they keep whatever length the founder
  // had. Six rows are already a lot for the table to hold.
  const TRAIT_PARAMS = {
    shape: ['headRx', 'headRy', 'thoraxRx', 'thoraxRy', 'abdRx', 'abdRy'],
    colour: ['headHue', 'headLight', 'thoraxHue', 'thoraxLight', 'abdHue', 'abdLight'],
    eyes: ['eyeR', 'eyeHue'],
    antennae: ['antLen'],
    needle: ['probLen'],
    wings: ['wingLen', 'wingW']
  };
  const HABITAT_LABEL = { flower: 'Flower', fruit: 'Fruit', animal: 'Animal' };
  const habitatLabel = (h) => T('ad.hab.' + h, HABITAT_LABEL[h]);
  const HABITAT_DESCRIPTION = {
    flower: 'Keeps: slender body, yellow colour, big broad wings, long needle, big eyes, short antennae',
    fruit: 'Favors: round body, red colour, short needle, small eyes, medium antennae',
    animal: 'Favors: ordinary body, dark colour, long antennae, medium needle'
  };
  const habitatDescription = (h) => T('ad.habDesc.' + h, HABITAT_DESCRIPTION[h]);

  // The thunk is stored rather than the finished string, so a language switch
  // can re-run it and get the same message in the other language.
  let lastStatus = null;
  const setStatus = (fn) => { lastStatus = fn; DOM.statusBar.textContent = fn(); };

  // How round the body is: depth over length, averaged over thorax and abdomen.
  function roundnessOf(v) { return (v.thoraxRy / v.thoraxRx + v.abdRy / v.abdRx) / 2; }
  const segs = ['head', 'thorax', 'abd'];
  function hueDist(hue, target) {
    const d = Math.abs(hue - target) % 360;
    return d > 180 ? 360 - d : d;
  }
  // Each body part has its own colour, so "how yellow" is the average over all three.
  function meanHueDist(v, target) { return segs.reduce((x, k) => x + hueDist(v[k + 'Hue'], target), 0) / 3; }
  function meanLight(v) { return segs.reduce((x, k) => x + v[k + 'Light'], 0) / 3; }
  function wingSizeOf(v) { return v.wingLen + v.wingW; }
  function wingBreadthOf(v) { return v.wingW / v.wingLen; }
  // "Medium" and "ordinary" are the values of the plain mosquito the other
  // rooms start from — not the flower-feeding ancestor, which is more slender
  // and longer-needled than that. The host favours whatever moves a trait
  // TOWARDS them, from either side.
  const MIDDLE = (() => {
    const anc = freshAncestor('mosquito');
    return { roundness: roundnessOf(anc), antLen: anc.antLen, probLen: anc.probLen };
  })();

  // The ancestral host is the FLOWER. The ancestor of both founders fed on
  // flowers and was suited to them: a slender body, yellow colour, a long
  // needle to reach the nectar, big eyes, short antennae, and big broad wings. Flower is not
  // offered as a habitat: it is where every line starts. Each founder's
  // Flower line stays there, and its Habitat line moves to a new host — a
  // fruit or an animal — that simply happened to be there. That is the
  // "opportunity" the room is about.
  function flowerAncestor() {
    const g = freshAncestor('mosquito');
    Object.assign(g, { thoraxRx: 22, thoraxRy: 10, abdRx: 34, abdRy: 6.5,
                       eyeR: 7.5, probLen: 40, antLen: 14,
                       wingLen: 62, wingW: 20 });
    segs.forEach(k => { g[k + 'Hue'] = 52; g[k + 'Light'] = 55; });
    g.headLight = 50;
    return g;
  }
  // What a fruit rewards: a round body, red colour, a short needle, small eyes
  // and medium antennae. Nobody starts here — it is the value a Fruit line is
  // pulled TOWARDS from the flower-suited ancestor.
  function fruitTarget() {
    const g = freshAncestor('mosquito');
    Object.assign(g, { thoraxRx: 18, thoraxRy: 16, abdRx: 26, abdRy: 13,
                       eyeR: 3.5, probLen: 15, antLen: MIDDLE.antLen });
    segs.forEach(k => { g[k + 'Hue'] = 4; g[k + 'Light'] = 40; });
    g.headLight = 34;
    return g;
  }
  // During the prehistory the flower keeps doing its job: the features it
  // cares about are pulled a little way back towards the flower-suited values
  // every generation, so the two founders arrive still recognisably
  // flower-feeders, while everything the flower ignores (legs, eye colour)
  // drifts freely. Without this the long neutral prehistory scattered
  // those features across their whole range and the founders no longer looked
  // adapted to anything.
  const FLOWER_HELD = [...TRAIT_PARAMS.shape, ...TRAIT_PARAMS.colour, 'eyeR', 'antLen', 'probLen', 'wingLen', 'wingW'];
  const FLOWER_PULL = 0.03;
  // The flower-suited values themselves: where the prehistory is pulled back to,
  // and what the Flower lines' host keeps favouring during the run.
  const FLOWER_ROOT = flowerAncestor();
  const FRUIT_TARGET = fruitTarget();
  function holdToFlower(g, anc) {
    for (const k of FLOWER_HELD) {
      if (SHAPES.mosquito.params[k].circular) {
        const d = ((g[k] - anc[k]) % 360 + 540) % 360 - 180;
        g[k] = ((anc[k] + d * (1 - FLOWER_PULL)) % 360 + 360) % 360;
      } else {
        g[k] = anc[k] + (g[k] - anc[k]) * (1 - FLOWER_PULL);
      }
    }
    return g;
  }
  const towards = (a, d, target) => Math.abs(a - target) - Math.abs(d - target);

  // Signed score: positive means the derived values are favored over the
  // ancestral ones for this trait in this habitat. null = not under selection
  // here (effective s stays 0 regardless of direction). Only the SIGN of the
  // score is used (see stepLocus: sEff = sign(score) · sMag), so a single-
  // preference scorer needs no normalization — its raw difference already has
  // the right sign. Normalization matters only where a trait bundles two
  // sub-preferences (the colours, the wings): there each half is
  // scaled to a comparable ~0-1 range first, so the SIGN of their sum reflects
  // both preferences fairly rather than being dominated by whichever
  // sub-parameter happens to have the bigger natural units.
  //
  // Nothing in these tables says what a mosquito is FOR. Each host simply
  // rewards whatever happens to work on it: a long needle reaches the nectar
  // deep in a flower, long antennae pick up the smell of an animal, and so
  // on. Swap the host and the "best" mosquito changes with it.
  const HABITAT_SCORERS = {
    // The old host. Every trait it cares about is already where it wants it,
    // so it favours whatever moves a trait back TOWARDS the flower-suited
    // value and holds back whatever moves it away: selection that keeps
    // things as they are.
    flower: {
      shape: (a, d) => towards(roundnessOf(a), roundnessOf(d), roundnessOf(FLOWER_ROOT)),
      colour: (a, d) => 0.5 * ((meanHueDist(a, FLOWER_ROOT.abdHue) - meanHueDist(d, FLOWER_ROOT.abdHue)) / 180)
                      + 0.5 * (towards(meanLight(a), meanLight(d), meanLight(FLOWER_ROOT)) / 54),
      eyes: (a, d) => towards(a.eyeR, d.eyeR, FLOWER_ROOT.eyeR),
      antennae: (a, d) => towards(a.antLen, d.antLen, FLOWER_ROOT.antLen),
      needle: (a, d) => towards(a.probLen, d.probLen, FLOWER_ROOT.probLen),
      // big AND broad wings, averaged
      wings: (a, d) => 0.5 * (towards(wingSizeOf(a), wingSizeOf(d), wingSizeOf(FLOWER_ROOT)) / 64)
                     + 0.5 * (towards(wingBreadthOf(a), wingBreadthOf(d), wingBreadthOf(FLOWER_ROOT)) / 0.5),
    },
    // A new host: it favours whatever moves a trait towards the fruit-suited
    // value, from either side — a rounder body, redder colour, a shorter
    // needle, smaller eyes. It ignores the wings.
    fruit: {
      shape: (a, d) => towards(roundnessOf(a), roundnessOf(d), roundnessOf(FRUIT_TARGET)),
      colour: (a, d) => 0.5 * ((meanHueDist(a, FRUIT_TARGET.abdHue) - meanHueDist(d, FRUIT_TARGET.abdHue)) / 180)
                      + 0.5 * (towards(meanLight(a), meanLight(d), meanLight(FRUIT_TARGET)) / 54),
      eyes: (a, d) => towards(a.eyeR, d.eyeR, FRUIT_TARGET.eyeR),
      antennae: (a, d) => towards(a.antLen, d.antLen, FRUIT_TARGET.antLen),
      needle: (a, d) => towards(a.probLen, d.probLen, FRUIT_TARGET.probLen),
      wings: null,
    },
    animal: {
      shape: (a, d) => towards(roundnessOf(a), roundnessOf(d), MIDDLE.roundness), // favors an ordinary body
      colour: (a, d) => meanLight(a) - meanLight(d),                         // favors dark
      eyes: null,
      antennae: (a, d) => d.antLen - a.antLen,                               // favors longer antennae
      needle: (a, d) => towards(a.probLen, d.probLen, MIDDLE.probLen),      // favors a medium needle
      wings: null,
    }
  };

  const COLORS = { stamp: '#C08A2E', ink: '#262220', inkSoft: '#5A5249' };

  function rand() { return Math.random(); }
  function gauss() {
    const u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // --- DOM ---
  const DOM = {
    sliderG: DOMg('sliderG'), gVal: DOMg('gVal'),
    sliderS: DOMg('sliderS'), sVal: DOMg('sVal'),
    sliderN: DOMg('sliderN'), nVal: DOMg('nVal'),
    btnRun: DOMg('btnRun'), btnReset: DOMg('btnReset'),
    statusBar: DOMg('statusBar'),
    timeScrubber: DOMg('timeScrubber'), scrubVal: DOMg('scrubVal'), scrubMaxLabel: DOMg('scrubMaxLabel'),
    avgDeltaSummary: DOMg('avgDeltaSummary'), avgAdaptedSummary: DOMg('avgAdaptedSummary'),
  };
  // The junior version exposes one selection strength and one population size
  // for the whole room; mutation size and mutation rate are fixed at values
  // that make a 5000-generation run readable.
  const MUT_SIZE = 0.10;   // how big a change a new variant makes
  const MUT_RATE = 0.010;  // chance per generation that a variant appears
  const habitatSegs = {};
  FOUNDERS.forEach(f => { habitatSegs[f] = DOMg(`habitatSeg_${f}`); });
  const traitTableWraps = {}, traitTableTitles = {};
  FOUNDERS.forEach(f => CONDITIONS.forEach(c => {
    traitTableWraps[`${f}_${c}`] = DOMg(`traitTableWrap_${f}_${c}`);
    traitTableTitles[`${f}_${c}`] = DOMg(`traitTableTitle_${f}_${c}`);
  }));

  // --- state ---
  let params = {
    G: +DOM.sliderG.value,
    mutSize: MUT_SIZE,
    s: {}, mu: {}, N: {}, habitat: {}
  };
  // Every trait shares the one selection strength and the one mutation rate;
  // the per-trait tables downstream still read params.s[t] / params.mu[t].
  function applyShared() {
    const sVal = +DOM.sliderS.value, n = +DOM.sliderN.value;
    TRAITS.forEach(t => { params.s[t] = sVal; params.mu[t] = MUT_RATE; });
    FOUNDERS.forEach(f => CONDITIONS.forEach(c => { params.N[`${f}_${c}`] = n; }));
  }
  FOUNDERS.forEach(f => {
    params.habitat[f] = habitatSegs[f].querySelector('button.active').dataset.habitat;
  });
  applyShared();

  let founders = {}; // f -> full ancestor genome (all mosquito params)
  let checkpoints = null; // array of { gen, lineages: { key -> { loci: {trait -> snapshot} } } }

  function evolveLine(genome, gens) {
    let g = genome;
    for (let i = 0; i < gens; i++) g = holdToFlower(mutate(g, PRE_SIGMA, 'mosquito'), FLOWER_ROOT);
    return g;
  }

  // Runs the prehistory and hands back the two founders.
  function buildFounders() {
    const shared = evolveLine(FLOWER_ROOT, PRE.shared);
    founders = {};
    FOUNDERS.forEach(f => { founders[f] = evolveLine(shared, PRE.gens - PRE.shared); });
  }

  const founderGenomeFor = (key) => founders[key.split('_')[0]];

  // --- per-locus simulation ---
  function newLocusState(founderGenome, trait) {
    const fixedValues = {};
    TRAIT_PARAMS[trait].forEach(p => fixedValues[p] = founderGenome[p]);
    return { fixedValues, segregating: null, fixCount: 0, mutationCount: 0, neutralFixCount: 0, neutralMutationCount: 0 };
  }

  function mutateTraitValues(fixedValues, trait, sigmaFrac) {
    const out = {};
    for (const p of TRAIT_PARAMS[trait]) {
      const def = SHAPES.mosquito.params[p];
      const range = def.max - def.min;
      if (def.circular) {
        let nv = fixedValues[p] + gauss() * sigmaFrac * range * 0.5;
        nv = ((nv - def.min) % range + range) % range + def.min;
        out[p] = nv;
      } else {
        let nv = fixedValues[p] + gauss() * sigmaFrac * range;
        out[p] = Math.min(def.max, Math.max(def.min, nv));
      }
    }
    return out;
  }

  // Haploid Wright-Fisher step: selection tilts the odds, then N offspring each
  // draw their parent's version. Haploid like every other room — the Read me
  // tells the reader that each mosquito here carries one copy of each gene, and
  // this room used to be the one exception (diploid, derived fully dominant).
  // Switching it changed little that a reader can see: over 200 runs at the
  // defaults (N 50, s 0.2, G 5000) the Flower lines travel 0.08 either way and
  // the Habitat lines 0.30 against 0.28, every scored trait still moving the
  // host's way. At s = 0 the two lines still travel the same distance, with
  // twice as many neutral changes sticking (one chance in N rather than 2N).
  function haploidStep(freq, sEff, N) {
    const fPost = freq * (1 + sEff) / (1 + freq * sEff);
    let count = 0;
    for (let i = 0; i < N; i++) if (rand() < fPost) count++;
    return count / N;
  }

  function stepLocus(locus, trait, N, mu, sMag, habitat, sigmaFrac) {
    if (locus.segregating) {
      const seg = locus.segregating;
      const nf = haploidStep(seg.freq, seg.s, N);
      if (nf <= 0) {
        locus.segregating = null; // lost — ancestral baseline unchanged
      } else if (nf >= 1) {
        locus.fixedValues = seg.derivedValues; // fixed — new baseline
        locus.segregating = null;
        locus.fixCount++;
        if (seg.s === 0) locus.neutralFixCount++;
      } else {
        seg.freq = nf;
      }
    } else if (rand() < mu) {
      const derivedValues = mutateTraitValues(locus.fixedValues, trait, sigmaFrac);
      // sEff stays 0 (selectively neutral) whenever this trait has no scorer
      // for the lineage's host (the wings, on fruit; or s is set to 0) —
      // and, rarely, when a scored mutation's derived value lands close
      // enough to ancestral that its signed score rounds to zero anyway.
      let sEff = 0;
      const scorer = habitat ? HABITAT_SCORERS[habitat][trait] : null;
      if (scorer) {
        const score = scorer(locus.fixedValues, derivedValues);
        sEff = Math.abs(score) > 1e-9 ? Math.sign(score) * sMag : 0;
      }
      locus.segregating = { derivedValues, freq: 1 / N, s: sEff };
      locus.mutationCount++;
      if (sEff === 0) locus.neutralMutationCount++;
    }
  }

  function snapshotLocus(locus) {
    return {
      fixedValues: { ...locus.fixedValues },
      segregating: locus.segregating ? { derivedValues: { ...locus.segregating.derivedValues }, freq: locus.segregating.freq } : null,
      fixCount: locus.fixCount,
      mutationCount: locus.mutationCount,
      neutralFixCount: locus.neutralFixCount,
      neutralMutationCount: locus.neutralMutationCount
    };
  }

  // Renders the tree directly from the live, in-progress `loci` state (not
  // from the `checkpoints` array), so the run can be watched as it computes
  // instead of only being replayable afterward.
  function renderLiveGen(gen, loci) {
    renderTree(gen, (key) => {
      const snapLineage = {};
      TRAITS.forEach(t => { snapLineage[t] = snapshotLocus(loci[key][t]); });
      return snapLineage;
    });
  }

  // --- full run ---
  async function runSimulation() {
    DOM.btnRun.disabled = true; DOM.btnReset.disabled = true;
    DOM.timeScrubber.disabled = true;
    setControlsDisabled(true);
    setStatus(() => T('ad.simulating', 'Simulating…'));
    await new Promise(r => setTimeout(r, 20)); // let the UI paint before the heavy loop

    const G = params.G;
    // The axis is drawn for this run's length from here on.
    runG = G; treeDirty = true;
    const interval = 10; // one checkpoint every 10 generations
    // Panels update live every G/100 generations as the run computes, paced
    // so the whole run — live plotting included — takes a fixed 8s total,
    // independent of G (the same total duration the old replay-after-the-
    // fact used).
    const RENDER_TICKS = 100;
    const TOTAL_DURATION_MS = 8000;
    const renderInterval = Math.max(1, Math.round(G / RENDER_TICKS));
    const msPerTick = TOTAL_DURATION_MS / RENDER_TICKS;

    const lineageKeys = [];
    FOUNDERS.forEach(f => CONDITIONS.forEach(c => lineageKeys.push(`${f}_${c}`)));

    const loci = {}; // key -> trait -> locus state
    lineageKeys.forEach(key => {
      const base = founderGenomeFor(key);
      loci[key] = {};
      TRAITS.forEach(t => { loci[key][t] = newLocusState(base, t); });
    });

    checkpoints = [];
    const pushCheckpoint = (gen) => {
      const snap = { gen, lineages: {} };
      lineageKeys.forEach(key => {
        snap.lineages[key] = {};
        TRAITS.forEach(t => { snap.lineages[key][t] = snapshotLocus(loci[key][t]); });
      });
      checkpoints.push(snap);
    };

    pushCheckpoint(0);

    for (let gen = 1; gen <= G; gen++) {
      for (const key of lineageKeys) {
        const N = params.N[key];
        const habitat = hostOf(key);
        for (const t of TRAITS) {
          stepLocus(loci[key][t], t, N, params.mu[t], params.s[t], habitat, params.mutSize);
        }
      }
      if (gen % interval === 0 || gen === G) pushCheckpoint(gen);
      if (gen % renderInterval === 0 || gen === G) {
        setStatus(() => T('ad.simulatingGen', 'Simulating… generation {g} / {max}', { g: gen, max: G }));
        renderLiveGen(gen, loci);
        await new Promise(r => setTimeout(r, msPerTick)); // paced to a fixed 8s total, not just "yield"
      }
    }

    setStatus(() => T('ad.done', 'Done — {n} checkpoints across {g} generations.', { n: checkpoints.length, g: G }));
    DOM.timeScrubber.min = 0;
    DOM.timeScrubber.max = checkpoints.length - 1;
    DOM.timeScrubber.value = checkpoints.length - 1;
    DOM.timeScrubber.disabled = false;
    DOM.scrubMaxLabel.textContent = G;
    DOM.btnRun.disabled = false; DOM.btnReset.disabled = false;
    setControlsDisabled(false);

    renderCheckpoint(checkpoints.length - 1);
    renderAverageDistance();
  }

  function setControlsDisabled(disabled) {
    DOM.sliderG.disabled = disabled;
    DOM.sliderS.disabled = disabled;
    DOM.sliderN.disabled = disabled;
    FOUNDERS.forEach(f => {
      habitatSegs[f].querySelectorAll('button').forEach(b => b.disabled = disabled);
    });
  }

  // --- rendering ---
  function fullGenome(founderGenome, traitValues) {
    // Merges the founder's fixed anatomy with the given per-trait overrides.
    return { ...founderGenome, ...traitValues };
  }

  // A trait row is shaded as "other" whenever this host has no scorer for that
  // trait at all — i.e. it was never actually under selection here, regardless
  // of how many mutations it had. Otherwise it's shaded "selected". The
  // aggregate Neutral row (mutations that arose with no effect either way)
  // gets its own distinct shade.
  function traitTableHTML(snapLineage, habitat) {
    let totalMuts = 0, totalSubs = 0, neutralMuts = 0, neutralSubs = 0;
    let rows = '';
    TRAITS.forEach(t => {
      const locus = snapLineage[t];
      totalMuts += locus.mutationCount;
      totalSubs += locus.fixCount;
      neutralMuts += locus.neutralMutationCount;
      neutralSubs += locus.neutralFixCount;
      const underSelection = habitat && HABITAT_SCORERS[habitat][t];
      const rowClass = underSelection ? 'adapt-row-selected' : 'adapt-row-other';
      rows += `<tr class="${rowClass}"><td>${traitLabel(t)}</td><td class="adapt-num">${locus.mutationCount}</td><td class="adapt-num">${locus.fixCount}</td></tr>`;
    });
    rows += `<tr class="adapt-row-neutralsum"><td>${T('ad.tbl.neutral', 'Neutral')}</td><td class="adapt-num">${neutralMuts}</td><td class="adapt-num">${neutralSubs}</td></tr>`;
    rows += `<tr class="adapt-total"><td>${T('ad.tbl.total', 'Total')}</td><td class="adapt-num">${totalMuts}</td><td class="adapt-num">${totalSubs}</td></tr>`;
    return `<table class="adapt-trait-table"><tr><th>${T('ad.tbl.trait', 'Trait')}<button class="help-btn" data-help="traitTable"></button></th><th>${T('ad.tbl.mut', 'Mut.')}</th><th>${T('ad.tbl.subs', 'Subs.')}</th></tr>${rows}</table>`;
  }

  // Consensus: for each trait, the form most of the line carries (>50% of
  // individuals). Each mosquito carries one copy, so that is just the
  // derived version's frequency.
  function consensusGenomeFor(snapLineage, founderGenome) {
    const overrides = {};
    TRAITS.forEach(t => {
      const locus = snapLineage[t];
      let showDerived = false;
      if (locus.segregating) showDerived = locus.segregating.freq > 0.5;
      const values = showDerived ? locus.segregating.derivedValues : locus.fixedValues;
      TRAIT_PARAMS[t].forEach(p => overrides[p] = values[p]);
    });
    return fullGenome(founderGenome, overrides);
  }

  // --- the tree ---
  // The whole room is drawn as one family tree, read left to right like the
  // Branching Room's. The flower-feeding ancestor splits into the ancestors of
  // Peppa and Momo, and each of those then splits into a Flower line and a
  // Habitat line. Two separate rows, one per founder, hid the first half of
  // that story: the reader was told the founders were cousins and never shown
  // it.
  //
  // Only the right-hand part is drawn to scale. The prehistory (root to
  // founders) gets a fixed width, PRE_W, whatever the run's length: it is
  // there to say "these two are related", not to be measured. From the
  // founders onwards the run is fitted to what is left of the panel, so
  // generation G always lands at the right-hand edge.
  //
  // The lanes put the two Habitat lines next to each other in the middle, so
  // that two mosquitoes on the same new host can be compared side by side —
  // that comparison is the convergence the room is about.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  // CARD is the square a mosquito is drawn in; SLOT is the room the layout
  // gives it. The drawing leaves a wide empty margin inside its square, so the
  // squares are allowed to overlap their neighbours and the captions: that
  // makes the mosquitoes a third bigger without making the tree any taller.
  const CARD = 200, SLOT = 116, CAPTION_H = 30, BAND_PAD = 16, LANE_GAP = SLOT + CAPTION_H + BAND_PAD + 4, LABEL_W = 150;
  const MARGIN_X = CARD / 2 + 12, MARGIN_TOP = SLOT / 2 + CAPTION_H + 8;
  const PRE_W = 260, MIN_CANVAS_W = 720, LINE_W = 3;
  // The branches fade out in an oval round each mosquito, as in the Branching
  // Room; the numbers are that room's, scaled to this card.
  const FADE_X = 114, FADE_Y = 94, HIDDEN = 0.7;
  const ROOT_LANE = 1.5;
  const FOUNDER_LANE = { peppa: 0.5, momo: 2.5 };
  const TIP_LANE = { peppa_flower: 0, peppa_habitat: 1, momo_habitat: 2, momo_flower: 3 };
  const TIP_KEYS = Object.keys(TIP_LANE);
  const FOUNDER_NAME = { peppa: 'Peppa', momo: 'Momo' };
  // A new line eases out of its ancestor's lane over the first 16% of the run.
  const EASE_FRAC = 0.16;
  const ease = t => t * t * (3 - 2 * t);

  // The little shapes tiled faintly behind the tree, one set per host: flowers
  // across the plain background, apples in a fruit's red band, dogs in an
  // animal's blue one. They are a hint at "a different food" for the eye that
  // has not read the captions yet, so they are kept pale enough to sit behind
  // the mosquitoes and the words without competing with them. Each icon is
  // drawn in a small box of its own and placed by the tile.
  const HOST_ICON = {
    flower: { w: 70, h: 70, icons: [[8, 8, 1], [43, 43, 1]],
      art: '<g fill="#B8862E" fill-opacity=".2">' + [0, 72, 144, 216, 288].map(a =>
             `<ellipse cx="12" cy="5.5" rx="3.2" ry="5" transform="rotate(${a} 12 12)"/>`).join('') + '</g>' +
           '<circle cx="12" cy="12" r="2.6" fill="#7A4D00" fill-opacity=".26"/>' },
    fruit: { w: 76, h: 70, icons: [[10, 8, 1], [48, 40, 1]],
      art: '<path d="M12 8C10 5 4 6 4 12c0 5 4 9 6 9 1 0 1.5-.7 2-.7s1 .7 2 .7c2 0 6-4 6-9 0-6-6-7-8-4z" fill="#D2422D" fill-opacity=".22"/>' +
           '<path d="M12 8c0-2 .6-3.6 2.2-5" stroke="#7A2A1E" stroke-opacity=".45" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
           '<ellipse cx="15.5" cy="4.2" rx="3" ry="1.5" transform="rotate(-25 15.5 4.2)" fill="#3F7A3A" fill-opacity=".45"/>' },
    animal: { w: 112, h: 84, icons: [[8, 6, 1.3], [62, 46, 1.3]],
      art: '<g fill="#1E4A8C" fill-opacity=".22"><ellipse cx="12" cy="9" rx="8" ry="3.8"/>' +
           '<rect x="5" y="10" width="2" height="7" rx="1"/><rect x="8.5" y="10" width="2" height="7" rx="1"/>' +
           '<rect x="15" y="10" width="2" height="7" rx="1"/><rect x="18.5" y="10" width="2" height="7" rx="1"/>' +
           '<circle cx="21" cy="5.5" r="3.2"/><ellipse cx="24.6" cy="6.6" rx="2.4" ry="1.5"/></g>' +
           '<ellipse cx="19.6" cy="4" rx="1.2" ry="2.3" transform="rotate(-20 19.6 4)" fill="#1E4A8C" fill-opacity=".5"/>' +
           '<path d="M4.5 7C1.5 4 2.5 1.5 2.5 1" stroke="#1E4A8C" stroke-opacity=".22" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
           '<circle cx="21.8" cy="5" r=".6" fill="#EDE6D6"/>' }
  };

  const treeCanvas = DOMg('treeCanvas'), linesSvg = DOMg('linesSvg');
  const treeWrap = treeCanvas.parentElement;
  let canvasW = MIN_CANVAS_W;
  let treeDirty = true;       // the static part has to be rebuilt before the next draw
  let runG = null;            // length of the run on screen; null before the first run
  let tree = null;            // { cards, paths } of the current build
  const treeG = () => runG || params.G;

  const laneY = (lane) => MARGIN_TOP + lane * LANE_GAP;
  const rootX = () => MARGIN_X;
  const founderX = () => MARGIN_X + PRE_W;
  const endX = () => canvasW - MARGIN_X;
  const tipX = (gen) => founderX() + (gen / treeG()) * (endX() - founderX());
  const axisY = () => laneY(3) + SLOT / 2 + 14;

  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }

  // A branch that leaves (x0, yFrom), eases to yTo over easeW pixels and then
  // runs level as far as x1. Sampled every 2px, and kept out of the hidden
  // middle of the fade round the mosquito at each end. These numbers are SVG
  // path data, so they keep their dots in Italian too.
  function branchD(x0, yFrom, yTo, easeW, x1) {
    const yAt = (x) => yFrom + (yTo - yFrom) * ease(Math.min(1, Math.max(0, (x - x0) / easeW)));
    const yEnd = yAt(x1);
    const hx = HIDDEN * FADE_X, hy = HIDDEN * FADE_Y;
    const out = (x, y, cx, cy) => ((x - cx) / hx) ** 2 + ((y - cy) / hy) ** 2 >= 0.98;
    const pts = [];
    for (let x = x0; x < x1; x += 2) pts.push([x, yAt(x)]);
    pts.push([x1, yEnd]);
    const kept = pts.filter(([x, y]) => out(x, y, x0, yFrom) && out(x, y, x1, yEnd));
    if (kept.length < 2) return '';
    return kept.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('');
  }

  function addCard(id, ariaLabel) {
    const card = document.createElement('div');
    card.className = 'adapt-node-card';
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', ariaLabel);
    card.appendChild(canvas);
    treeCanvas.appendChild(card);
    const fade = svgEl('ellipse', { rx: FADE_X, ry: FADE_Y, fill: 'url(#adaptFadeDisc)' }, tree.fadeG);
    const patFade = svgEl('ellipse', { rx: 92, ry: 68, fill: 'url(#adaptPatDisc)' }, tree.patFadeG);
    tree.cards[id] = { el: card, ctx: canvas.getContext('2d'), fade, patFade };
  }

  function placeCard(id, x, y, genome) {
    const c = tree.cards[id];
    c.fade.setAttribute('cx', x); c.fade.setAttribute('cy', y);
    c.patFade.setAttribute('cx', x); c.patFade.setAttribute('cy', y);
    c.el.style.left = (x - CARD / 2) + 'px';
    c.el.style.top = (y - CARD / 2) + 'px';
    drawGenome(c.ctx, 256, 256, genome, 'mosquito');
  }

  function addLabel(cls, text, left, top, width) {
    const div = document.createElement('div');
    div.className = 'adapt-tree-label ' + cls;
    div.textContent = text;
    div.style.left = left + 'px'; div.style.top = top + 'px'; div.style.width = width + 'px';
    treeCanvas.appendChild(div);
    return div;
  }

  // Everything that does not move during a run: the coloured bands, the axis,
  // the prehistory, the ancestors and every label. Rebuilt from nothing when
  // the panel's width, a host, the founders or the language changes. The
  // width is 0 while the room's tab is hidden — hence the floor; opening the
  // tab fires a resize (nav.js), which rebuilds it at its real width.
  function buildTree() {
    canvasW = Math.max(MIN_CANVAS_W, treeWrap.clientWidth);
    const totalH = axisY() + 44;
    treeCanvas.style.width = canvasW + 'px'; treeCanvas.style.height = totalH + 'px';
    linesSvg.setAttribute('width', canvasW); linesSvg.setAttribute('height', totalH);
    treeCanvas.querySelectorAll('.adapt-node-card, .adapt-tree-label').forEach(el => el.remove());
    while (linesSvg.firstChild) linesSvg.removeChild(linesSvg.firstChild);
    tree = { cards: {}, paths: {} };

    // A Habitat line's lane is tinted with its host's colour — red for a
    // fruit, blue for an animal — from just past its founder to the end of the
    // run. The Flower lanes are left on plain paper: nothing has changed for
    // them. The colour is what says "a different food" at a glance, before
    // any caption is read.
    // The hosts' own colours are dark, chosen for text and lines; thinned out
    // over the paper the animal's navy turns grey. The bands use a brighter
    // red and blue of the same two families so they still read as colours —
    // and more of the blue, because the paper is yellowish and cancels it.
    const BAND_FILL = { fruit: ['#D2422D', 0.17], animal: ['#2A78F0', 0.27] };
    const bandX = founderX() + SLOT / 2 + 10, bandW = canvasW - 6 - bandX;
    const bandTop = (lane) => laneY(lane) - SLOT / 2 - CAPTION_H;

    // One tiling pattern per host, in a defs of its own that comes first.
    const patDefs = svgEl('defs', {}, linesSvg);
    Object.keys(HOST_ICON).forEach(host => {
      const h = HOST_ICON[host];
      const pat = svgEl('pattern', { id: 'adaptPat_' + host, patternUnits: 'userSpaceOnUse', width: h.w, height: h.h }, patDefs);
      pat.innerHTML = h.icons.map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${h.art}</g>`).join('');
    });
    // The shapes fade out in a soft oval round each mosquito (the discs are
    // added with the cards), so a mosquito is never drawn over a busy patch.
    // That is a fade of the pattern only: nothing is painted behind the
    // mosquito itself.
    const patGrad = svgEl('radialGradient', { id: 'adaptPatDisc' }, patDefs);
    svgEl('stop', { offset: 0, 'stop-color': '#000', 'stop-opacity': 0.9 }, patGrad);
    svgEl('stop', { offset: 0.6, 'stop-color': '#000', 'stop-opacity': 0.8 }, patGrad);
    svgEl('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0 }, patGrad);
    const patMask = svgEl('mask', { id: 'adaptPatFade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: '100%', height: '100%' }, patDefs);
    svgEl('rect', { x: 0, y: 0, width: '100%', height: '100%', fill: '#fff' }, patMask);
    tree.patFadeG = svgEl('g', {}, patMask);
    // Flowers over the whole background; each band is first wiped back to
    // plain paper so that its own host's shapes are the only ones in it.
    const flowerG = svgEl('g', { mask: 'url(#adaptPatFade)' }, linesSvg);
    svgEl('rect', { x: 0, y: 0, width: canvasW, height: axisY() - 8, fill: 'url(#adaptPat_flower)' }, flowerG);
    FOUNDERS.forEach(f => {
      const host = params.habitat[f];
      const band = { x: bandX, y: bandTop(TIP_LANE[`${f}_habitat`]), width: bandW, height: SLOT + CAPTION_H + BAND_PAD, rx: 8 };
      svgEl('rect', { ...band, fill: 'var(--paper)' }, linesSvg);
      svgEl('rect', { ...band, fill: BAND_FILL[host][0], 'fill-opacity': BAND_FILL[host][1] }, linesSvg);
      svgEl('rect', { ...band, fill: `url(#adaptPat_${host})`, mask: 'url(#adaptPatFade)' }, linesSvg);
    });

    // The generation axis covers the run only; the prehistory has no scale.
    // Ticks fall on a round step giving at most ten intervals.
    const G = treeG(), y = axisY();
    const step = [100, 200, 250, 500, 1000, 2000].find(s => G / s <= 10) || 2000;
    const axisText = (x, yy, str, anchor) => {
      svgEl('text', { x, y: yy, 'text-anchor': anchor, 'font-family': 'ui-monospace, monospace', 'font-size': 11,
        fill: 'var(--ink-soft)' }, linesSvg).textContent = str;
    };
    for (let t = 0; t <= G; t += step) {
      svgEl('line', { x1: tipX(t), y1: y, x2: tipX(t), y2: y + 5, stroke: 'var(--ink-soft)', 'stroke-width': 1 }, linesSvg);
      axisText(tipX(t), y + 18, t, 'middle');
    }
    svgEl('line', { x1: tipX(0), y1: y, x2: tipX(G), y2: y, stroke: 'var(--ink-soft)', 'stroke-width': 1 }, linesSvg);
    axisText(tipX(G), y + 36, T('ad.tree.axis', 'generation →'), 'end');

    const defs = svgEl('defs', {}, linesSvg);
    const grad = svgEl('radialGradient', { id: 'adaptFadeDisc' }, defs);
    svgEl('stop', { offset: HIDDEN, 'stop-color': '#000', 'stop-opacity': 1 }, grad);
    svgEl('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0 }, grad);
    const mask = svgEl('mask', { id: 'adaptFade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: '100%', height: '100%' }, defs);
    svgEl('rect', { x: 0, y: 0, width: '100%', height: '100%', fill: '#fff' }, mask);
    tree.fadeG = svgEl('g', {}, mask);
    const branchG = svgEl('g', { mask: 'url(#adaptFade)' }, linesSvg);
    const addPath = (color) => svgEl('path', { fill: 'none', stroke: color, 'stroke-width': LINE_W }, branchG);

    // Every line that feeds on flowers is drawn in the flower's colour: the
    // prehistory and the two Flower lines. A Habitat line takes its host's.
    addCard('root', T('ad.tree.aria.root', 'The flower-feeding ancestor of both mosquitoes'));
    placeCard('root', rootX(), laneY(ROOT_LANE), FLOWER_ROOT);
    addLabel('adapt-label-flower', T('ad.tree.root', 'Flower-feeding ancestor'),
      rootX() - LABEL_W / 2, laneY(ROOT_LANE) + SLOT / 2 + 2, LABEL_W);
    FOUNDERS.forEach(f => {
      const fy = laneY(FOUNDER_LANE[f]);
      addPath('var(--habitat-flower)').setAttribute('d', branchD(rootX(), laneY(ROOT_LANE), fy, PRE_W, founderX()));
      addCard(f, T('ad.tree.aria.founder', '{f}’s ancestor at generation 0', { f: FOUNDER_NAME[f] }));
      placeCard(f, founderX(), fy, founders[f]);
      // Right-aligned and pulled to the left, clear of the Habitat branch
      // that leaves the founder downwards on this side.
      addLabel('adapt-label-flower adapt-label-founder', T('ad.tree.founder', '{f}’s ancestor - G0', { f: FOUNDER_NAME[f] }),
        founderX() - LABEL_W - 10, fy + SLOT / 2 + 2, LABEL_W + 20);
    });
    // Each lane's caption states that line's host and what it favours, in the
    // host's colour. Right-aligned, so the mosquito leaving its founder at the
    // left never passes over the words.
    TIP_KEYS.forEach(key => {
      const [f, c] = key.split('_');
      const host = hostOf(key);
      const text = c === 'habitat'
        ? T('ad.habCaption', '{h} host - {d}', { h: habitatLabel(host), d: habitatDescription(host) })
        : T('ad.flowerCaption', 'Stays on flowers - {d}', { d: habitatDescription('flower') });
      addLabel('adapt-lane-caption', text, bandX + 8, bandTop(TIP_LANE[key]) + 4, bandW - 16)
        .style.color = c === 'habitat' ? `var(--habitat-${host})` : 'var(--stamp-deep)';
      tree.paths[key] = addPath(`var(--habitat-${host})`);
      addCard(key, c === 'habitat'
        ? T('ad.tree.aria.habitat', '{f}’s {h} line — the typical mosquito right now', { f: FOUNDER_NAME[f], h: habitatLabel(host) })
        : T('ad.tree.aria.flower', '{f}’s Flower line — the typical mosquito right now', { f: FOUNDER_NAME[f] }));
    });
    treeDirty = false;
    renderHostLegend();
  }

  /* The lecture's presentation view (html.stage, see index.html) hides the
     captions written across the lanes: on a projector, with the tree shown
     reduced, they are too small to read. The same words go instead into a
     legend under the tree, one line per host in use, each beside the shape
     tiled in its lane, so the class can still match "what this food favours"
     to the band it belongs to. The legend is built here, in the same language
     and from the same strings as the captions; outside that view CSS hides it. */
  function renderHostLegend() {
    let box = document.getElementById('hostLegend_adapt');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hostLegend_adapt';
      box.className = 'adapt-host-legend';
      treeWrap.insertAdjacentElement('afterend', box);
    }
    const strong = (art) => art.replace(/(fill|stroke)-opacity="[^"]*"/g, '$1-opacity=".9"');
    const hosts = ['flower'];
    TIP_KEYS.forEach(key => {
      const h = hostOf(key);
      if (key.split('_')[1] === 'habitat' && hosts.indexOf(h) < 0) hosts.push(h);
    });
    box.innerHTML = '';
    hosts.forEach(host => {
      const ic = HOST_ICON[host];
      const item = document.createElement('div');
      item.className = 'adapt-host-item';
      item.style.setProperty('--host', host === 'flower' ? 'var(--stamp-deep)' : `var(--habitat-${host})`);
      item.innerHTML = `<svg viewBox="0 0 ${host === 'animal' ? 28 : 24} 24" aria-hidden="true">${strong(ic.art)}</svg>`;
      const txt = document.createElement('span');
      txt.textContent = host === 'flower'
        ? T('ad.flowerCaption', 'Stays on flowers - {d}', { d: habitatDescription('flower') })
        : T('ad.habCaption', '{h} host - {d}', { h: habitatLabel(host), d: habitatDescription(host) });
      item.appendChild(txt);
      box.appendChild(item);
    });
  }

  // Moves the four tips to generation `gen` and redraws them and their
  // branches. snapOf(key) hands back that line's per-trait snapshot.
  function renderTree(gen, snapOf) {
    if (treeDirty || !tree) buildTree();
    DOM.scrubVal.textContent = gen;
    const x = tipX(gen), easeW = Math.max(1, EASE_FRAC * (endX() - founderX()));
    TIP_KEYS.forEach(key => {
      const f = key.split('_')[0];
      const snapLineage = snapOf(key);
      const fy = laneY(FOUNDER_LANE[f]), ty = laneY(TIP_LANE[key]);
      const y = fy + (ty - fy) * ease(Math.min(1, (x - founderX()) / easeW));
      tree.paths[key].setAttribute('d', branchD(founderX(), fy, ty, easeW, x));
      placeCard(key, x, y, consensusGenomeFor(snapLineage, founders[f]));
      renderTraitTable(key, snapLineage);
    });
  }

  // The four tables sit below the tree, in the tree's own top-to-bottom order,
  // each under a title in its host's colour.
  function renderTraitTable(key, snapLineage) {
    const f = key.split('_')[0], host = hostOf(key);
    traitTableTitles[key].textContent = T('ad.tblTitle', '{f} · {h} line', { f: FOUNDER_NAME[f], h: habitatLabel(host) });
    traitTableTitles[key].style.color = host === 'flower' ? 'var(--stamp-deep)' : `var(--habitat-${host})`;
    traitTableWraps[key].innerHTML = traitTableHTML(snapLineage, host);
  }

  function renderCheckpoint(idx) {
    if (!checkpoints || !checkpoints[idx]) return;
    const snap = checkpoints[idx];
    renderTree(snap.gen, (key) => snap.lineages[key]);
  }

  // A Flower lineage stays on the ancestral host; a Habitat lineage feeds on
  // whichever new host its founder was given.
  function hostOf(key) {
    const [f, c] = key.split('_');
    return c === 'habitat' ? params.habitat[f] : 'flower';
  }

  // How far each line ended up from the mosquito it started as, averaged over the
  // two founders and split by host. This is the one number the room is really
  // about: the flower holds its lines in place, a new host moves them.
  //
  // Δ says how far a lineage travelled, and nothing about which way: a small
  // population under selection can end up just as far from its founder as a
  // large one, spending the distance on changes its habitat never asked for.
  // The adapted count below is what Δ cannot show — of the traits a habitat
  // actually scores, how many ended up moved the way that habitat prefers.
  function renderAverageDistance() {
    if (!checkpoints) { DOM.avgDeltaSummary.textContent = ''; DOM.avgAdaptedSummary.textContent = ''; return; }
    const last = checkpoints[checkpoints.length - 1];
    const ownDelta = { flower: [], habitat: [] };
    const finalHabitatGenome = {};
    FOUNDERS.forEach(f => CONDITIONS.forEach(c => {
      const key = `${f}_${c}`;
      const genome = consensusGenomeFor(last.lineages[key], founderGenomeFor(key));
      ownDelta[c].push(normDist(founders[f], genome, 'mosquito'));
      if (c === 'habitat') finalHabitatGenome[f] = genome;
    }));
    const avg = (arr) => arr.reduce((x, y) => x + y, 0) / arr.length;
    DOM.avgDeltaSummary.textContent =
      T('ad.avgDelta', 'Flower: {n} · New host: {h}',
        { n: avg(ownDelta.flower).toFixed(3), h: avg(ownDelta.habitat).toFixed(3) });

    const adapted = FOUNDERS.map(f => {
      const hab = params.habitat[f];
      const scored = TRAITS.filter(t => HABITAT_SCORERS[hab][t]);
      const improved = scored.filter(t =>
        HABITAT_SCORERS[hab][t](founders[f], finalHabitatGenome[f]) > 0).length;
      const name = f.charAt(0).toUpperCase() + f.slice(1);
      return T('ad.own.adaptedFounder', '{f} {k}/{m}', { f: name, k: improved, m: scored.length });
    });
    DOM.avgAdaptedSummary.textContent = adapted.join(' · ');
  }

  DOM.timeScrubber.addEventListener('input', (e) => {
    renderCheckpoint(parseInt(e.target.value));
  });

  // --- control wiring ---
  DOM.sliderG.addEventListener('input', () => {
    params.G = +DOM.sliderG.value; DOM.gVal.textContent = params.G;
    // Before the first run the axis shows the length about to be run.
    if (!checkpoints) renderCurrentView();
  });
  DOM.sliderS.addEventListener('input', () => { DOM.sVal.textContent = (+DOM.sliderS.value).toFixed(2); applyShared(); });
  DOM.sliderN.addEventListener('input', () => { DOM.nVal.textContent = DOM.sliderN.value; applyShared(); });

  FOUNDERS.forEach(f => {
    habitatSegs[f].querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        params.habitat[f] = btn.dataset.habitat;
        habitatSegs[f].querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
        // Re-render everything: the lane's colour and caption, the branch's
        // colour and the trait table's row shading all follow the host.
        renderCurrentView();
      });
    });
  });

  DOM.btnRun.addEventListener('click', () => { runSimulation(); });

  DOM.btnReset.addEventListener('click', () => {
    checkpoints = null; runG = null;
    DOM.timeScrubber.min = 0; DOM.timeScrubber.max = 0; DOM.timeScrubber.value = 0;
    DOM.timeScrubber.disabled = true;
    DOM.scrubVal.textContent = 0; DOM.scrubMaxLabel.textContent = 0;
    setStatus(() => T('ad.newFounders', 'New founders made. Make your choices and press Run.'));
    DOM.avgDeltaSummary.textContent = ''; DOM.avgAdaptedSummary.textContent = '';
    init();
  });

  window.addEventListener('resize', () => {
    renderCurrentView();
  });

  // Called whenever something the static part of the tree depends on may have
  // changed (width, hosts, founders, language), so it always rebuilds it.
  function renderCurrentView() {
    treeDirty = true;
    if (checkpoints) {
      renderCheckpoint(parseInt(DOM.timeScrubber.value) || checkpoints.length - 1);
    } else {
      // No run yet — show each lineage as an unmutated copy of its founder.
      renderTree(0, (key) => {
        const zeroSnap = {};
        TRAITS.forEach(t => { zeroSnap[t] = newLocusState(founderGenomeFor(key), t); });
        return zeroSnap;
      });
    }
  }

  function init() {
    buildFounders();
    renderCurrentView();
    setStatus(() => T('ad.ready', 'Make your choices and press Run.'));
  }

  // The lineage cards, the trait table and the distance readout are all built
  // from prose, so a language switch redraws the whole current view.
  if (window.I18N) I18N.onChange(() => {
    renderCurrentView();
    renderAverageDistance();
    if (lastStatus) DOM.statusBar.textContent = lastStatus();
  });

  init();
})();
