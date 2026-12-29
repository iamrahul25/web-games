/* Oolo game shell helpers for the standalone HTML games. Pairs with gshell.css. */
(function () {
  const DIFF = ['Easy', 'Medium', 'Hard', 'Expert'];
  const byId = (id) => document.getElementById(id);

  const GAME = location.pathname.split('/')[1] || '';

  // ---------- stars that arrive while the game is open ----------
  // The site puts the account's stars into the game's save (writeGameStars in src/lib/player/game-saves.ts), and so does
  // the same game in another tab. The open game doesn't know them and saves its own older copy, so they are kept here
  // and added to everything it saves from then on. It shows them the next time it opens.
  const OWN = GAME + '-v1';
  let arrived = null;
  const withArrived = (text) => {
    if (!arrived) return text;
    try {
      const save = JSON.parse(text);
      let more = false;
      if (!save || typeof save !== 'object' || Array.isArray(save)) return text;
      // Some games only save which levels are open.
      if (!save.stars) save.stars = {};
      if (typeof save.stars !== 'object') return text;
      for (const [level, n] of Object.entries(arrived.stars)) if (!(save.stars[level] >= n)) { save.stars[level] = n; more = true; }
      if (typeof save.unlocked === 'number' && save.unlocked < arrived.unlocked) { save.unlocked = arrived.unlocked; more = true; }
      return more ? JSON.stringify(save) : text;
    } catch (e) { return text; }
  };
  addEventListener('storage', (e) => {
    if (e.key !== OWN || !e.newValue) return;
    try {
      const save = JSON.parse(e.newValue);
      if (!save || !save.stars || typeof save.stars !== 'object') return;
      arrived = arrived || { stars: {}, unlocked: 1 };
      for (const [level, n] of Object.entries(save.stars)) if (typeof n === 'number' && n > (arrived.stars[level] || 0)) arrived.stars[level] = n;
      if (save.unlocked > arrived.unlocked) arrived.unlocked = save.unlocked;
      // The game may have saved between the site's write and this event.
      const now = localStorage.getItem(OWN);
      if (now && now !== e.newValue && withArrived(now) !== now) localStorage.setItem(OWN, now);
    } catch (e) { /* not a save with stars */ }
  });

  // ---------- whose saves ----------
  // When another account signs in on this browser, the saves change hands (src/lib/player/save-owner.ts). A game that
  // was already open still has the previous player's progress in memory: from then on it must not save it.
  try {
    const switched = () => localStorage.getItem('oolo.switched.v1');
    const atLoad = switched(), put = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) { if (switched() === atLoad) put.call(this, key, key === OWN && this === localStorage ? withArrived(String(value)) : value); };
  } catch (e) { /* no storage: nothing to protect */ }

  // ---------- play telemetry ----------
  // Games report what happens; the page around the frame (src/lib/telemetry) turns it into attempts, restarts,
  // quits and play time. Opened on its own (not in the site's frame), these calls do nothing.
  const framed = window.parent !== window;
  let current = 0, watching = false;
  const post = (type, data) => {
    if (!framed) return;
    try { window.parent.postMessage(Object.assign({ oolo: 't', type, game: GAME, level: current }, data), location.origin); } catch (e) { /* never break the game */ }
  };
  let lastAct = 0;
  const act = () => { if (watching) return; const now = Date.now(); if (now - lastAct > 2000) { lastAct = now; post('act'); } };
  for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, act, { capture: true, passive: true });
  // The frame can load before the page's tracker listens; when it starts it asks for the current level again.
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.oolo === 't-ready') { if (watching) post('watch', { on: true }); else if (current) post('level'); } });

  // ---------- the leaderboard on a game's end screen ----------
  // The page around the game answers (src/lib/player/end-board.ts): it knows who is signed in. Without it there is no board.
  const told = {};
  const ask = (want, more) => { try { window.parent.postMessage(Object.assign({ oolo: 'board', want, game: GAME }, more), location.origin); } catch (e) { /* never break the game */ } };
  addEventListener('message', (e) => { if (e.origin === location.origin && e.source === window.parent && e.data && e.data.oolo === 'board-is' && told[e.data.want]) told[e.data.want](e.data); });

  // ---------- a game's own progress, synced with the player's account ----------
  // The form and its merge rules are described in src/lib/player/game-save.ts (the site) and backend/src/lib/game-save.js.
  const mergeSave = (a, b) => {
    if (!a || !b) return a || b || null;
    const out = {}, max = Object.assign({}, a.max), cnt = Object.assign({}, a.cnt);
    for (const [k, v] of Object.entries(b.max || {})) max[k] = Math.max(max[k] || 0, v);
    if (Object.keys(max).length) out.max = max;
    const has = [...new Set([...(a.has || []), ...(b.has || [])])].sort(); if (has.length) out.has = has;
    for (const [copy, c] of Object.entries(b.cnt || {})) { const mine = cnt[copy] || {}; cnt[copy] = {}; for (const k of new Set([...Object.keys(mine), ...Object.keys(c)])) cnt[copy][k] = Math.max(mine[k] || 0, c[k] || 0); }
    if (Object.keys(cnt).length) out.cnt = cnt;
    const p = a.pick, q = b.pick, pick = !p || !q ? p || q : p.at !== q.at ? (p.at > q.at ? p : q) : JSON.stringify(p) >= JSON.stringify(q) ? p : q;
    if (pick) out.pick = pick;
    return Object.keys(out).length ? out : null;
  };

  window.GS = {
    /**
     * Keeps a game's own progress (coins, what was bought, choices) in step with the player's account: the site sends it
     * when a player is signed in, and puts the account's back, merged, also while the game is open. `get()` reads it,
     * `put(form)` merges the game's latest into it, `on(fn)` calls fn(form) when the account's arrives.
     */
    sync(slug) {
      const key = 'oolo.sync.' + slug + '.v1';
      const read = () => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
      return {
        get: read,
        merge: mergeSave,
        put(form) { const was = localStorage.getItem(key), next = JSON.stringify(mergeSave(read(), form)); if (next !== was) try { localStorage.setItem(key, next); } catch (e) { /* storage full */ } },
        on(fn) { addEventListener('storage', (e) => { if (e.key === key && e.newValue) fn(read()); }); },
      };
    },
    /** A level (1-based) starts or restarts. Call at the top of the game's level-loading function. */
    level(n) { watching = false; current = n; post('level'); },
    /** The player only watches a bot play (true) or is back (false). While it is on, nothing counts as their play. */
    watch(on) { if (!on && !watching) return; watching = !!on; current = 0; post('watch', { on: watching }); },
    /** The player did something that this page can't see, such as on a phone they hold as the controller. Call it as often as you like. */
    act,
    /** The current level is solved. extra: { moves, ms } when the game counts them. */
    win(stars, extra) { post('win', Object.assign({ stars }, extra || {})); },
    /** The game ended the try without a win (time up, out of moves, ...). */
    fail(reason) { post('fail', { reason: reason || 'fail' }); },
    /** A hint or helper was used. */
    hint() { post('hint'); },
    /** An endless run is over with this score: it is the player's best when higher. */
    score(n) { post('score', { score: Math.max(0, Math.round(Number(n) || 0)) }); },
    /** A whole run of a level game is over and cleared no level: it still counts as played today. Call it after GS.fail. */
    done() { post('done'); },

    /**
     * This game's all-time leaderboard, for the end screen: call it right after GS.score. fn({ board }) or fn({ error }) is
     * called, and again when the player signs in. board: { rows: [{ rank, name, score, you }], you: { rank, score } when the
     * player is not in rows, total, listed, guest } (src/lib/player/place-on-board.ts). top: how many rows. GS.board(null)
     * ends it: call that when the next run starts. public/jelly-stack/end.js is an example.
     */
    board(fn, top) {
      told.board = fn;
      if (!fn) { if (framed) ask('done'); } else if (framed) ask('board', { top: top || 5 }); else fn({ error: 'The leaderboard shows when you play on the site.' });
    },
    /** fn({ best }): the player's best score on any device, for a game without levels. Not called outside the site. */
    best(fn) { told.best = fn; if (framed) ask('best'); },
    /** Opens the site's leaderboard popup for this game, where a guest can sign in. */
    openBoard() { if (framed) ask('open'); },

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
        // long names take a smaller size on phones, so they fit beside the stats
        byId('gsTitle').classList.toggle('gs-long', String(o.title).length > 12);
      }
      if (o.tag !== undefined && byId('gsTag')) byId('gsTag').textContent = o.tag || '';
      if (o.tip !== undefined && byId('gsTip')) byId('gsTip').textContent = o.tip;
    },

    /**
     * Show a level's tutorial in the header's tip line (title in the accent colour), so it never covers the board.
     * Pass nothing to put back the game's standing instruction.
     */
    note(title, text) {
      const tip = byId('gsTip');
      if (!tip) return;
      if (tip.dataset.base === undefined) tip.dataset.base = tip.textContent;
      tip.textContent = '';
      if (!title && !text) {
        tip.textContent = tip.dataset.base;
        return;
      }
      const b = document.createElement('b');
      b.textContent = title + ' ';
      tip.append(b, text || '');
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

    /**
     * Two-finger zoom and pan for a board whose cells get small on a phone. One finger still plays as before: the
     * game only ever sees single-finger touches. A second finger turns the touch into a zoom, and `onCancel` lets the
     * game drop whatever the first finger had started. The board is scaled with a CSS transform, so a game that maps
     * touches through getBoundingClientRect needs no change.
     *   el       the board element (inside .gs-stage)
     *   small()  true when the board's cells are small enough to be worth a "Pinch to zoom" hint
     * Returns { reset() }: call it when a new level loads or the board is re-fitted.
     */
    pinch(el, { onCancel, small, max = 3, key = 'board' } = {}) {
      const stage = el.closest('.gs-stage') || el.parentElement;
      stage.classList.add('gs-zoomable');
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'gs-zoomreset';
      reset.textContent = 'Reset zoom';
      reset.hidden = true;
      const hint = document.createElement('p');
      hint.className = 'gs-zoomhint';
      hint.textContent = 'Pinch to zoom';
      hint.hidden = true;
      stage.append(reset, hint);

      let s = 1, tx = 0, ty = 0;
      const pts = new Map();
      let gesture = null, swallow = false, quietUntil = 0;

      const apply = () => {
        el.style.transformOrigin = '0 0';
        el.style.transform = s === 1 ? '' : `translate(${tx}px, ${ty}px) scale(${s})`;
        reset.hidden = s === 1;
      };
      // Keep the zoomed board over the stage: it may not slide off it, and while it is smaller than the stage it
      // stays inside it.
      const clamp = (base) => {
        s = Math.min(max, Math.max(1, s));
        if (s < 1.02) { s = 1; tx = ty = 0; return; }
        const S = stage.getBoundingClientRect();
        const axis = (b, size, lo, hi, t) => {
          const big = size * s;
          const min = big > hi - lo ? hi - big : lo;
          const maxL = big > hi - lo ? lo : hi - big;
          return Math.min(maxL, Math.max(min, b + t)) - b;
        };
        tx = axis(base.left, base.width, S.left, S.right, tx);
        ty = axis(base.top, base.height, S.top, S.bottom, ty);
      };
      // the board's box without the zoom
      const baseRect = () => {
        const r = el.getBoundingClientRect();
        return { left: r.left - tx, top: r.top - ty, width: r.width / s, height: r.height / s };
      };
      const two = () => [...pts.values()];
      const mid = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const dist = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y) || 1;

      const stop = (e) => { e.stopImmediatePropagation(); e.preventDefault(); };
      stage.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 2 && !gesture) {
          const p = two(), m = mid(p), base = baseRect();
          gesture = { d0: dist(p), s0: s, base, u: (m.x - base.left - tx) / s, v: (m.y - base.top - ty) / s };
          if (!swallow && onCancel) onCancel();
          swallow = true;
          hint.hidden = true;
        }
        if (swallow) stop(e);
      }, true);
      stage.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (gesture && pts.size >= 2) {
          const p = two().slice(0, 2), m = mid(p), g = gesture;
          s = g.s0 * (dist(p) / g.d0);
          s = Math.min(max, Math.max(1, s));
          tx = m.x - g.base.left - g.u * s;
          ty = m.y - g.base.top - g.v * s;
          clamp(g.base);
          apply();
        }
        if (swallow) stop(e);
      }, true);
      const end = (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.delete(e.pointerId);
        if (pts.size < 2) gesture = null;
        if (swallow) {
          stop(e);
          // the fingers of a zoom never count as a tap, even the one lifted last
          if (pts.size === 0) { swallow = false; quietUntil = performance.now() + 350; }
        }
      };
      stage.addEventListener('pointerup', end, true);
      stage.addEventListener('pointercancel', end, true);
      stage.addEventListener('click', (e) => {
        if (e.target === reset) return;
        if (swallow || performance.now() < quietUntil) stop(e);
      }, true);
      reset.addEventListener('click', () => { s = 1; tx = ty = 0; apply(); });

      const hintKey = 'oolo.pinchHint.' + key;
      return {
        reset() {
          s = 1; tx = ty = 0; apply();
          // once per visit, on a touch screen, when the board is small
          let seen = true;
          try { seen = sessionStorage.getItem(hintKey) === '1'; } catch (e) {}
          if (!seen && matchMedia('(pointer: coarse)').matches && small && small()) {
            try { sessionStorage.setItem(hintKey, '1'); } catch (e) {}
            hint.hidden = false;
            setTimeout(() => { hint.hidden = true; }, 3500);
          }
        },
      };
    },
  };
})();
