// Bilingual machinery for the whole project: English and Italian.
//
// The rule, carried over from the full version of Evolutionary Laboratories and
// applied here to every room: ENGLISH IS THE SOURCE. It lives where it is written — in the
// markup, in the help registry, in each room's own prose — and is never
// duplicated in a translation file. Italian is an OVERLAY, keyed by name, and
// anything missing from it simply falls back to the English. That way the two
// versions cannot silently drift apart, and a half-finished translation
// degrades into a readable page instead of a broken one.
//
// Three kinds of text, three mechanisms:
//
//   1. MARKUP — <p data-i18n="hw.sub">English…</p>. The English original is
//      cached the first time the language changes, so it survives being
//      overwritten. Attributes go through data-i18n-attr="title:key;alt:key2".
//
//   2. RUNTIME PROSE — the paragraphs the rooms build as they run:
//      I18N.t('lk.reading', 'D is now {d}.', { d: '0.12' })
//      The English template is the second argument, so the room source still
//      reads as English. An Italian entry may be a plain string with the same
//      {placeholders}, or a function (vars) => '…' when the grammar needs to
//      branch — Italian plurals and genders usually do.
//
//   3. HELP TOPICS — js/help.js holds the English registry; js/i18n-it.js
//      supplies HELP_IT with the same keys.
//
// IMPORTANT constraint for anyone adding data-i18n to the markup: translating a
// node replaces its innerHTML, so it must not contain any element a room caches
// a reference to (the <span class="value"> readouts, the canvases) or binds a
// listener to directly. Wrap the static words in their own inner <span
// data-i18n="…"> instead. Help buttons are exempt — the help modal is bound by
// delegation, so it does not care whether the button node is replaced.
(function () {
  'use strict';

  const STORE_KEY = 'evolab-lang';
  const LANGS = ['en', 'it'];

  // Filled in by js/i18n-it.js, which loads after this file.
  const dicts = { en: {}, it: {} };

  let lang = 'en';
  const enCache = new Map();     // data-i18n key -> the English original
  const listeners = [];

  const dict = () => dicts[lang] || null;

  // {name} substitution, used for plain-string entries in either language.
  function fill(tpl, vars) {
    if (!vars) return tpl;
    return String(tpl).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  }

  // DECIMAL SEPARATOR. Italian writes 0,5 where English writes 0.5, and the
  // rooms produce their numbers with toFixed(), which always emits a dot. This
  // swaps the separator on a finished DISPLAY string — a dot with a digit on
  // each side, which in prose is never anything but a decimal point.
  //
  // Only ever call it on text the reader sees. Numbers that are really code —
  // SVG path data, hsl() colours, anything that gets parsed back — must keep
  // their dots, so they do not go through here.
  function dec(s) {
    if (lang !== 'it') return s;
    return String(s).replace(/(\d)\.(\d)/g, '$1,$2');
  }

  // Format a number for display in the current language: num(0.5, 2) -> "0,50".
  function num(x, digits) {
    const n = Number(x);
    return dec(digits == null ? String(n) : n.toFixed(digits));
  }

  // Look up a runtime string. `en` is the English template written at the call
  // site; it is returned untouched whenever there is no Italian for this key,
  // which is what makes a partial translation safe.
  // Runtime prose goes through dec() on the way out, so a room can keep passing
  // plain toFixed() output as a {placeholder} and still read correctly in Italian.
  function t(key, en, vars) {
    const d = dict();
    const entry = d && Object.prototype.hasOwnProperty.call(d, key) ? d[key] : en;
    return dec(typeof entry === 'function' ? entry(vars || {}) : fill(entry, vars));
  }

  function applyMarkup(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const d = dict();
    scope.querySelectorAll('[data-i18n]').forEach(node => {
      const key = node.dataset.i18n;
      if (!key) return;
      if (!enCache.has(key)) enCache.set(key, node.innerHTML);
      const v = d && d[key];
      node.innerHTML = (typeof v === 'string' && v) || enCache.get(key);
    });
    // data-i18n-attr="aria-label:key;title:otherKey"
    scope.querySelectorAll('[data-i18n-attr]').forEach(node => {
      node.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, key] = pair.split(':').map(s => s && s.trim());
        if (!attr || !key) return;
        const cacheKey = 'attr:' + key + ':' + attr;
        if (!enCache.has(cacheKey)) enCache.set(cacheKey, node.getAttribute(attr) || '');
        const v = d && d[key];
        node.setAttribute(attr, (typeof v === 'string' && v) || enCache.get(cacheKey));
      });
    });
  }

  // Slider readouts and the little stat lines ship with a starting value written
  // straight into the markup, and a room only rewrites them once the reader
  // touches something — so they would sit there with the wrong separator until
  // then. These carry nothing but numbers, so the swap is safe in both
  // directions and does not need the English original cached.
  const NUMERIC_SEL = '.value, .stat, .wheel-pct';
  function localiseNumericNodes(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const from = lang === 'it' ? /(\d)\.(\d)/g : /(\d),(\d)/g;
    scope.querySelectorAll(NUMERIC_SEL).forEach(node => {
      if (node.children.length) return;
      const txt = node.textContent;
      const next = txt.replace(from, '$1' + (lang === 'it' ? ',' : '.') + '$2');
      if (next !== txt) node.textContent = next;
    });
  }

  function setLang(next) {
    lang = LANGS.indexOf(next) >= 0 ? next : 'en';
    document.documentElement.lang = lang;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* private mode */ }
    applyMarkup(document);
    localiseNumericNodes(document);
    updateSwitch();
    // Rooms re-render their own generated prose; the help modal re-renders any
    // topic currently open.
    listeners.forEach(fn => { try { fn(lang); } catch (e) { console.error(e); } });
    document.dispatchEvent(new CustomEvent('lab:langchange', { detail: { lang } }));
  }

  function updateSwitch() {
    document.querySelectorAll('#langSwitch button[data-lang]').forEach(b => {
      const on = b.dataset.lang === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  const API = {
    get lang() { return lang; },
    t,
    fill,
    dec,
    num,
    setLang,
    applyMarkup,
    // A room calls this once; it fires on every subsequent language change.
    onChange(fn) { if (typeof fn === 'function') listeners.push(fn); },
    // js/i18n-it.js hands its tables over through this.
    register(code, table) { Object.assign(dicts[code] || (dicts[code] = {}), table || {}); }
  };
  window.I18N = API;

  // Remembered choice first, then the browser's own language.
  document.addEventListener('DOMContentLoaded', () => {
    const sw = document.getElementById('langSwitch');
    if (sw) sw.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-lang]');
      if (btn) setLang(btn.dataset.lang);
    });

    let saved = null;
    try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* private mode */ }
    const guess = (navigator.language || 'en').toLowerCase().indexOf('it') === 0 ? 'it' : 'en';
    setLang(saved || guess);
  });
})();
