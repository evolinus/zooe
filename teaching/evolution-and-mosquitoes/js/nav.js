    function switchTab(tabId, evt) {
      document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach(el => {
        el.classList.remove('active');
        el.setAttribute('aria-selected', 'false');
      });

      document.getElementById('tab-' + tabId).classList.add('active');
      const btn = document.getElementById('tabbtn-' + tabId) ||
        (evt ? evt.currentTarget : document.querySelector(`.tab-btn[onclick*="${tabId}"]`));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Dispatch a global resize notification to ensure hidden SVG/Canvas components recalculate safely
      window.dispatchEvent(new Event('resize'));
      // Rooms that animate on a timer listen for this so they can stop when the
      // reader navigates away instead of playing on in a hidden tab.
      document.dispatchEvent(new CustomEvent('lab:tabchange', { detail: { tabId: tabId } }));
    }

    /* Arrow keys along the tab bar. role="tab" tells a screen reader this is a
       tab list, and a reader who is told that reaches for the arrow keys — so
       the roles were promising a behaviour the page did not have.

       Focus moves; the room does not change with it (Enter/Space activate,
       which they already do as native buttons) — arrow keys just move focus
       along the bar. No roving tabindex either, so every tab stays in the Tab
       order and a reader who navigates that way loses nothing. */
    document.addEventListener('keydown', (e) => {
      const tab = e.target.closest && e.target.closest('.tab-btn');
      if (!tab) return;
      const bar = tab.closest('[role="tablist"]');
      if (!bar) return;
      const tabs = [...bar.querySelectorAll('.tab-btn')];
      const i = tabs.indexOf(tab);
      if (i < 0) return;

      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;

      // Arrows would otherwise scroll the page out from under the bar.
      e.preventDefault();
      next.focus();
    });

    // The segmented controls are ordinary buttons with an .active class, which
    // says nothing to a screen reader. Mirroring that class onto aria-pressed
    // centrally means no room has to remember to do it in its own handler.
    function syncSegmented(root) {
      (root || document).querySelectorAll('.segmented').forEach(group => {
        group.querySelectorAll('button').forEach(b => {
          b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
        });
      });
    }
    // Bubbles to the document after the room's own delegated handler has moved
    // the .active class, so it always reads the settled state.
    document.addEventListener('click', (e) => {
      const group = e.target.closest && e.target.closest('.segmented');
      if (group) syncSegmented(group.parentElement);
    });

    document.addEventListener('DOMContentLoaded', () => syncSegmented());

    /* Pressing Run scrolls its results into view.
       Every deck sits above the panels it drives, and on a laptop window the
       taller rooms put those panels below the fold — so a reader could press
       Run, see the button go grey, and think nothing had happened. Each run
       button names its own panel in data-results rather than the handler
       guessing from the DOM, because what counts as "the result" differs per
       room: Fate has two decks with a panel each, and the Mutation Room's
       Spin, Run again and scenario buttons all bring back the Original mosquito
       and the wheels, which now sit below its deck as they do in the full
       version.

       The Branching Room aims at its lineage legend rather than at the tree,
       so the colour key arrives on screen with the tree under it. It used to
       be left out, when the tree grew down the page and keepGenInView()
       followed it; the tree now runs across the page at a fixed height, as in
       the full version, and keepGenInView() only scrolls it sideways on a
       phone.

       It listens in the capture phase, and that is load-bearing rather than
       incidental. Run in the ordinary bubble phase, the scroll is asked for
       after the room's handler has already started its timer or its
       animation loop, and in the busiest rooms the work on the main thread
       starves the smooth scroll and the page never moves at all. Going first
       means the animation is under way before the simulation starts
       competing with it. Measuring that early is safe because every panel it
       targets is static markup that the room fills in, so the box is already
       where it will be.

       Pressing Run always brings the panel back, even when it is partly on
       screen already. The test for doing nothing is whether the page is
       within a few pixels of where the scroll would put it, not whether the
       panel is somewhere in the upper part of the window: a reader who had
       scrolled down to read the chart and then pressed Run again was left
       where they were, because the panel still counted as visible.

       There is no sticky bar to clear here — unlike the full version, this
       page's tab strip scrolls away with the rest of it — so the destination
       is just the panel's own top, with a small margin. */
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-results]');
      if (!btn) return;
      const target = document.querySelector(btn.getAttribute('data-results'));
      if (!target) return;

      const destination = () => Math.max(0,
        window.pageYOffset + target.getBoundingClientRect().top - 10);
      // Already there, to within a pixel or two of rounding.
      const settled = () => Math.abs(window.pageYOffset - destination()) < 4;
      const bring = (behavior) => window.scrollTo({ top: destination(), behavior: behavior });

      if (settled()) return;
      const smooth = !(window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      bring(smooth ? 'smooth' : 'auto');

      // One correction pass once the press has finished doing whatever it does,
      // because going first has two costs. A room that hides a panel on the
      // press shortens the page under a scroll that was aimed at the old
      // layout, and overshoots. A room that does all its work in one go
      // without yielding never leaves the main thread free for the animation,
      // and does not move at all. The same test decides both: if the page is
      // not at the destination by now, put it there. A panel with no height
      // was hidden by the press and is not ours to chase.
      setTimeout(() => {
        if (!target.getBoundingClientRect().height) return;
        if (settled()) return;
        bring('auto');
      }, 500);
    }, true);

    /* Embedded in the lecture deck (presentazione/lezione.html).
       The deck shows this page in an iframe and chooses the room, so the
       page's own tab strip and language switch go (see html.embed in
       index.html). Messages, not a #hash or a shared variable, because a page
       opened from a file:// URL is cut off from its parent in most browsers:
       postMessage is the one channel that works there as well as on a server.

       Keys are the other half. While the lab holds focus the deck's own key
       handler hears nothing, and the presenter would have to click out of the
       lab to turn the page. A clicker sends Page Up / Page Down, so those two
       are passed up; the arrows stay with the lab (tab bar, sliders). */
    if (/[?&]embed\b/.test(location.search)) {
      document.documentElement.classList.add('embed');

      /* The deck's strip holds the Run button in the presentation view, so it has
         to know when a run is going: a room ignores its controls meanwhile, and a
         button that does nothing looks broken. The deck names the room's own Run
         button (m.watch); while that is disabled, the room is busy. */
      let watched = null, watchObs = null;
      const reportBusy = () => parent.postMessage(
        { type: 'lab-busy', busy: !!(watched && watched.disabled) }, '*');

      window.addEventListener('message', (e) => {
        const m = e.data || {};
        if (m.type !== 'lab') return;
        if (m.lang && window.I18N) I18N.setLang(m.lang);
        if (m.tab && document.getElementById('tab-' + m.tab)) {
          switchTab(m.tab);
          window.scrollTo(0, 0);
        }
        /* Presentation view: only the panels the class should watch, laid out
           to fit one screen (html.stage in index.html). The deck keeps the Run
           button and the two or three fixed settings in its own strip, so here
           the sliders, the help buttons and every paragraph of prose go. */
        if (typeof m.view === 'string') {
          document.documentElement.classList.toggle('stage', m.view === 'stage');
          document.documentElement.classList.remove('show-tables');   // a second view starts closed
          window.dispatchEvent(new Event('resize'));
        }
        // a strip button that swaps one panel for another (Adaptation: tree / tables)
        if (m.toggleClass) {
          document.documentElement.classList.toggle(m.toggleClass);
          window.dispatchEvent(new Event('resize'));
        }
        if (typeof m.watch === 'string') {
          if (watchObs) watchObs.disconnect();
          watched = m.watch ? document.querySelector(m.watch) : null;
          if (watched) {
            watchObs = new MutationObserver(reportBusy);
            watchObs.observe(watched, { attributes: true, attributeFilter: ['disabled'] });
          }
          reportBusy();
        }
        if (m.scale && m.scale !== window.labScale) {
          window.labScale = m.scale;
          window.dispatchEvent(new Event('resize'));
        }

        /* A slide can open the room already set up (the selection slide in the
           Drift room starts with s above 0), so the presenter does not have to
           drag sliders in front of the class. Sliders are moved the way a hand
           would, with an input event, so the numbers beside them follow.
           m.reset is pressed first and given a moment: a room ignores its
           sliders while a run is going, so the run has to be stopped before
           the new settings can take. */
        const press = (list) => [].concat(list || []).forEach((sel) => {
          const b = document.querySelector(sel);
          if (b && !b.disabled) b.click();
        });
        const apply = () => {
          if (m.set) Object.keys(m.set).forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.value = m.set[id];
            el.dispatchEvent(new Event('input', { bubbles: true }));
          });
          press(m.click);   // CSS selectors: a segmented choice as well as a button
        };
        if (m.reset) { press(m.reset); setTimeout(apply, 250); } else apply();
      });

      /* "Ready" goes up on load, not on DOMContentLoaded: the page chooses its own
         language on DOMContentLoaded, and the deck's choice has to come after it.
         If the deck never hears this, it tells the presenter the lab could not load. */
      window.addEventListener('load', () => parent.postMessage({ type: 'lab-ready' }, '*'));

      document.addEventListener('keydown', (e) => {
        if (e.key !== 'PageDown' && e.key !== 'PageUp') return;
        e.preventDefault();
        parent.postMessage({ type: 'lab-key', key: e.key }, '*');
      });
    }
