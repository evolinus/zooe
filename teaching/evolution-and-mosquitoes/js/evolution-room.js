// The Drift & Selection Room: the Drift and Selection rooms of the full
// version, merged into one.
//
// The two used to be separate because one had a selection coefficient and the
// other did not. Here there is a single room with an s slider that starts at 0,
// so the room IS the Drift Room until the student moves it. That makes the
// point better than two rooms could: drift never switches off, selection is
// something you add on top of it.
//
// Haploid only — one individual carries one allele — so there are no genotypes
// and no dominance to explain.
(function () {
  createWrightFisherRoom({
    suffix: 'drift',
    tabId: 'drifting',
    selection: true,
    defaultS: 0,
    // Allele A has relative fitness (1+s) against a's 1. At s = 0 this returns
    // the frequency untouched and the room is pure drift.
    samplingFreq: (freq, state) => {
      const weighted = freq * (1 + state.s);
      return weighted / (weighted + (1 - freq));
    }
  });
})();
