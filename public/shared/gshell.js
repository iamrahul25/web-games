/* Oolo game shell helpers for the standalone HTML games. Pairs with gshell.css. */
(function () {
  const DIFF = ['Easy', 'Medium', 'Hard', 'Expert'];
  const byId = (id) => document.getElementById(id);

  window.GS = {
    /** Difficulty group for a 0-based level index: four equal groups, Easy to Expert. */
    diff(i, total) {
      return DIFF[Math.min(3, Math.floor((i * 4) / Math.max(1, total)))];
    },

    /**
     * Fill the level header. Any field left out keeps its text.
     * { game, eyebrow: "Level 3 of 20", title, tag, tip }
     */
    head(o) {
      const eye = byId('gsEye');
      if (eye && (o.game || o.eyebrow)) {
        const game = o.game || eye.dataset.game || eye.querySelector('b')?.textContent || '';
        eye.innerHTML = '';
        const b = document.createElement('b');
        b.textContent = game;
        eye.dataset.game = b.textContent;
        const dot = document.createElement('i');
        const s = document.createElement('span');
        s.textContent = o.eyebrow || '';
        eye.append(b, dot, s);
      }
      if (o.title !== undefined && byId('gsTitle')) {
        byId('gsTitle').textContent = o.title;
        byId('gsTitle').title = o.title;
      }
      if (o.tag !== undefined && byId('gsTag')) byId('gsTag').textContent = o.tag || '';
      if (o.tip !== undefined && byId('gsTip')) byId('gsTip').textContent = o.tip;
    },

    /** The space the board may use: the stage's content box, in CSS pixels. */
    stage() {
      const el = document.querySelector('.gs-stage');
      if (!el) return { w: innerWidth, h: innerHeight };
      return { w: el.clientWidth, h: el.clientHeight };
    },

    /** Re-run a game's fit function whenever the stage changes size. */
    onResize(fn) {
      const el = document.querySelector('.gs-stage') || document.body;
      new ResizeObserver(() => fn()).observe(el);
    },

    /** Bump a stat value so a change is noticed. */
    bump(el) {
      if (typeof el === 'string') el = byId(el);
      if (!el) return;
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    },
  };
})();
