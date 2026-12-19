/*
 * Solitaire: the table, the hands on it and the flow of a game. Rules and the solver live in engine.js, and the solver
 * runs in worker.js; the cards are drawn in art.js.
 */
(() => {
  const E = SolitaireEngine, $ = (id) => document.getElementById(id), stage = $('stage');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), DEAL_CAP = 4000, THINK_CAP = 40000;
  const KEY = 'solitaire-v1';

  /* ----- what is kept between visits ----- */
  const blank = () => ({ played: 0, won: 0, streak: 0, best: 0, time: 0, moves: 0, score: 0 });
  const store = { opts: { k: 1, table: 'baize', large: null, four: false, right: false, auto: false, sound: true }, stats: { 1: blank(), 3: blank() }, daily: { last: '', streak: 0 }, game: null };
  try {
    const was = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (was) { Object.assign(store.opts, was.opts); for (const k of [1, 3]) Object.assign(store.stats[k], was.stats && was.stats[k]); Object.assign(store.daily, was.daily); store.game = was.game || null; }
  } catch (e) { /* a broken save starts afresh */ }
  const opts = store.opts;
  function save() {
    store.game = G && !G.over ? { seed: G.seed, k: G.k, daily: G.daily, moves: G.moves, ms: Math.round(G.ms), counted: G.counted, replay: G.replay } : null;
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* no storage: play on without saving */ }
  }

  /* ----- the solver, in a worker when the browser allows one ----- */
  const ask = (() => {
    const waiting = new Map();
    let worker = null, id = 0;
    const here = (q) => setTimeout(() => q.done(E[q.fn](...q.args)), 30);
    try {
      worker = new Worker('worker.js');
      worker.onmessage = (e) => { const q = waiting.get(e.data.id); waiting.delete(e.data.id); if (q) q.done(e.data.r); };
      worker.onerror = () => { worker = null; for (const q of waiting.values()) here(q); waiting.clear(); };
    } catch (e) { worker = null; }
    return (fn, ...args) => new Promise((done) => {
      const q = { fn, args, done };
      if (!worker) return here(q);
      waiting.set(++id, q);
      worker.postMessage({ id, fn, args });
    });
  })();
  const ready = {}; // the next deal for each way of drawing, worked out while this one is played
  const anySeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  const fetchDeal = (k) => ask('findDeal', anySeed(), k, DEAL_CAP);

  /* ----- the cards on the table ----- */
  const cards = [], slots = {}, where = [];
  for (let c = 0; c < 52; c++) {
    const el = document.createElement('div');
    el.className = 'card shut';
    el.dataset.c = c;
    el.innerHTML = `<div class="in"><div class="fc"></div><div class="bk">${Art.back}</div></div>`;
    cards.push({ el, in: el.firstChild, fc: el.querySelector('.fc'), x: 0, y: 0, z: 0, up: false, timer: 0 });
  }
  const TURN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.300-5.600M20 4v5h-5"/></svg>';
  for (const id of ['s', 'w', 'f0', 'f1', 'f2', 'f3', 't0', 't1', 't2', 't3', 't4', 't5', 't6']) {
    const el = document.createElement('div');
    el.className = id === 's' ? 'slot turn' : 'slot';
    el.innerHTML = id === 's' ? TURN : id[0] === 'f' ? Art.suitIcon(+id[1]) : '';
    if (id === 'w') el.style.background = 'none', el.style.boxShadow = 'none';
    slots[id] = { el, x: 0, y: 0 };
    stage.append(el);
  }
  for (const c of cards) stage.append(c.el);

  let G = null, S = null; // the game (seed, moves, states) and the position on the table
  let busy = true, look = { cw: 0, ch: 0, large: null };

  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const side = matchMedia('(max-height: 480px) and (orientation: landscape)').matches, small = W < 560;
    let cw, ch, gap;
    const put = (id, x, y) => { const s = slots[id]; s.x = Math.round(x); s.y = Math.round(y); s.el.style.transform = `translate(${s.x}px,${s.y}px)`; };
    if (side) {
      ch = Math.min((H - 12 - 18) / 4, ((W - 16) / 9.9) * 1.42);
      cw = ch / 1.42;
      gap = Math.min(cw * 0.22, (W - 16 - 9 * cw) / 9);
      const total = 9 * cw + 10 * gap, x0 = (W - total) / 2, left = x0, right = x0 + 8 * cw + 10 * gap, step = (H - 12 - ch) / 3;
      const [sx, fx] = opts.right ? [right, left] : [left, right];
      put('s', sx, 6); put('w', sx, 6 + ch + 8);
      for (let i = 0; i < 4; i++) put('f' + i, fx, 6 + i * step);
      for (let i = 0; i < 7; i++) put('t' + i, x0 + cw + 2 * gap + i * (cw + gap), 6);
      look.fan = [0, ch * 0.3];
    } else {
      const pad = small ? 7 : 20;
      cw = small ? (W - 2 * pad - 6 * 4) / 7 : Math.min((W - 2 * pad) / 7.96, 134);
      cw = Math.min(cw, H / 3.9 / 1.42);
      gap = small ? Math.min(cw * 0.16, (W - 2 * pad - 7 * cw) / 6) : cw * 0.16;
      ch = cw * 1.42;
      const x0 = (W - 7 * cw - 6 * gap) / 2, at = (i) => x0 + i * (cw + gap), y1 = 6, y2 = y1 + ch + Math.max(12, ch * 0.16);
      const big = opts.large === null ? cw < 72 : opts.large, f = big ? 0.42 : 0.3;
      put('s', at(opts.right ? 6 : 0), y1); put('w', at(opts.right ? 5 : 1), y1);
      for (let i = 0; i < 4; i++) put('f' + i, at(opts.right ? i : i + 3), y1);
      for (let i = 0; i < 7; i++) put('t' + i, at(i), y2);
      look.fan = [cw * f, 0];
    }
    $('app').style.setProperty('--board', side || small ? '100%' : Math.round(7 * cw + 6 * gap) + 'px');
    look.step = side ? [0.11, 0.3] : small ? [0.15, 0.4] : [0.11, 0.285];
    look.side = side; look.cw = cw; look.ch = ch; look.H = H;
    stage.style.setProperty('--cw', cw.toFixed(2) + 'px');
    stage.style.setProperty('--ch', ch.toFixed(2) + 'px');
    const large = opts.large === null ? cw < 72 : opts.large;
    if (large !== look.large) { look.large = large; cards.forEach((c, i) => { c.fc.innerHTML = Art.svg(i, large); }); }
    render({ still: true });
  }

  /** Work out where every card belongs and send it there. */
  function render({ still = false, deal = false } = {}) {
    if (!S) return;
    const { ch, H, fan } = look, to = (c, p, i, idx, x, y, z, up, top, deep) => { where[c] = { p, i, idx, up, top }; move(c, x, y, z, up, deep, still, deal); };
    const n = S.T.length, s = slots.s, w = slots.w;
    for (let q = n - 1; q >= S.p; q--) to(S.T[q], 's', 0, q, s.x, s.y, n - q, false, q === S.p, q > S.p + 2);
    const shown = S.k === 3 ? Math.min(3, S.p) : 1, dir = opts.right && !look.side ? -1 : 1;
    for (let q = 0; q < S.p; q++) {
      // the last three stay fanned out; with the stock on the right the fan opens to the left, top card nearest the stock
      const back = S.p - 1 - q, step = dir > 0 ? Math.max(0, shown - 1 - back) : -Math.min(back, shown - 1);
      to(S.T[q], 'w', 0, q, w.x + step * fan[0], w.y + step * fan[1], 30 + q, true, back === 0, back > shown + 1);
    }
    for (let x = 0; x < 4; x++) for (let r = 0; r < S.f[x]; r++) to(x * 13 + r, 'f', x, r, slots['f' + x].x, slots['f' + x].y, 10 + r, true, r === S.f[x] - 1, r < S.f[x] - 3);
    for (let i = 0; i < 7; i++) {
      const d = S.down[i], u = S.up[i], t = slots['t' + i];
      const room = H - t.y - ch - 6, want = d.length * look.step[0] + Math.max(0, u.length - 1) * look.step[1], squeeze = Math.min(1, room / (want * ch || 1));
      const a = ch * look.step[0] * squeeze, b = ch * look.step[1] * squeeze;
      d.forEach((c, j) => to(c, 't', i, j - d.length, t.x, t.y + j * a, 10 + j, false, false));
      u.forEach((c, j) => to(c, 't', i, j, t.x, t.y + d.length * a + j * b, 20 + j, true, j === u.length - 1));
    }
    slots.s.el.classList.toggle('dry', n === 0);
    cards.forEach((k, c) => { const o = where[c]; k.el.classList.toggle('live', o.p === 's' || (o.up && (o.p === 't' || o.top))); });
    hud();
  }
  function move(c, x, y, z, up, deep, still, deal) {
    const k = cards[c], el = k.el, far = Math.abs(k.x - x) + Math.abs(k.y - y) > 1 || el.classList.contains('held');
    const wait = deal ? where[c].p === 't' ? dealt(c) : 0 : 0;
    el.classList.remove('held');
    el.style.visibility = deep ? 'hidden' : '';
    el.style.transition = still ? 'none' : '';
    el.style.transitionDelay = wait ? wait + 'ms' : '';
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    clearTimeout(k.timer);
    if (far && !still) { el.style.zIndex = 1000 + z; k.timer = setTimeout(() => { el.style.zIndex = z; el.style.transitionDelay = ''; }, 250 + wait); } else el.style.zIndex = z;
    k.x = x; k.y = y; k.z = z;
    if (k.up !== up) {
      k.up = up;
      const show = () => el.classList.toggle('shut', !k.up);
      if (still || calm.matches) show();
      else setTimeout(() => {
        k.in.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 80, easing: 'ease-in' });
        setTimeout(() => { show(); k.in.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 110, easing: 'ease-out' }); }, 78);
      }, wait ? wait + 120 : 0);
    }
  }
  /** Cards are dealt row by row, as at a real table. */
  function dealt(c) {
    const { i, idx } = where[c], row = idx < 0 ? S.down[i].length + idx : S.down[i].length;
    return (row * 7 - (row * (row - 1)) / 2 + (i - row)) * 26;
  }

  /* ----- time, moves, score ----- */
  const clock = (ms) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const steps = () => G.moves.reduce((n, m) => n + (m[5] ? 0 : 1), 0);
  const text = (id, t) => { if ($(id).textContent !== String(t)) $(id).textContent = t; };
  function hud() {
    text('sTime', clock(G.ms)); text('sMoves', steps()); text('sScore', G.final || Math.max(0, G.points[G.points.length - 1]));
    text('mode', (G.k === 3 ? 'Draw three' : 'Draw one') + (G.daily ? ', daily deal' : ''));
    $('bUndo').disabled = busy || G.over || !G.moves.length;
    $('bHint').disabled = G.over;
    $('bFinish').hidden = busy || G.over || !finishable();
  }
  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), d = Math.min(1000, now - last);
    last = now;
    if (!G || G.over || !G.counted || document.hidden || document.querySelector('dialog[open]')) return;
    G.ms += d;
    text('sTime', clock(G.ms));
  }, 250);
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  /* ----- starting a game ----- */
  const ticket = { n: 0 };
  async function start(how) {
    const mine = ++ticket.n, k = opts.k;
    leave(how);
    stopParty(); clearHint(); notice();
    busy = true; hold = null;
    let g;
    if (how === 'again') g = { seed: G.seed, k: G.k, daily: G.daily, counted: G.counted && !G.over, replay: G.over || G.replay, ms: G.over ? 0 : G.ms };
    else if (how === 'daily') {
      const day = today();
      let h = 2166136261;
      for (const ch of 'oolo-solitaire-' + day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
      // checked for draw three, so the same cards can be won both ways
      g = { seed: await ask('findDeal', h, 3, DEAL_CAP), k, daily: day, replay: store.daily.last === day };
    } else { const p = ready[k] || fetchDeal(k); ready[k] = null; g = { seed: await p, k, daily: '' }; }
    if (mine !== ticket.n) return;
    G = Object.assign({ moves: [], states: [], points: [0], ms: 0, over: false, counted: false, replay: false, final: 0, plan: null, idle: 0 }, g);
    S = E.deal(G.seed, G.k);
    G.states.push(S);
    GS.level(1);
    // gather every card on the stock, then deal
    const full = S;
    S = { k: full.k, T: full.down.flat().concat(full.up.flat(), full.T), p: 0, f: [0, 0, 0, 0], down: [[], [], [], [], [], [], []], up: [[], [], [], [], [], [], []] };
    render({ still: true });
    void stage.offsetWidth;
    S = full;
    Sound.deal();
    render({ deal: true });
    setTimeout(() => { if (mine !== ticket.n) return; busy = false; hud(); save(); if (!ready[k]) ready[k] = fetchDeal(k); }, calm.matches ? 50 : 1050);
    hud();
  }
  /** A game left unfinished ends the winning streak, unless it is only being restarted. */
  function leave(how) {
    if (!G || G.over || !G.counted || G.replay || how === 'again') return;
    store.stats[G.k].streak = 0;
  }
  function resume(g) {
    G = { seed: g.seed, k: g.k, daily: g.daily || '', moves: [], states: [], points: [0], ms: g.ms || 0, over: false, counted: !!g.counted, replay: !!g.replay, final: 0, plan: null, idle: 0 };
    S = E.deal(G.seed, G.k);
    G.states.push(S);
    for (const m of g.moves) { if (!E.legal(S, m)) break; push(m); }
    if (E.won(S)) return false;
    busy = false;
    GS.level(1);
    render({ still: true });
    ready[opts.k] = fetchDeal(opts.k);
    return true;
  }
  const today = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  /* ----- playing ----- */
  function push(m) {
    G.points.push(G.points[G.points.length - 1] + E.points(S, m));
    S = E.apply(S, m);
    G.moves.push(m); G.states.push(S);
  }
  function play(m, quiet) {
    const was = S, c = E.carried(S, m[0] === 'd' ? ['w'] : m);
    clearHint(); notice();
    push(m);
    if (!G.counted) { G.counted = true; if (!G.replay) store.stats[G.k].played++; }
    if (m[0] === 'd') { S.p ? Sound.flick() : Sound.place(); say(S.p ? Art.name(S.T[S.p - 1]) + ' drawn' : 'Waste turned over'); }
    else {
      m[3] === 'f' ? Sound.up(c[0] % 13) : Sound.place();
      const u = S.up[m[4]];
      say(Art.name(c[0]) + (m[3] === 'f' ? ' sent up' : u.length > m[2] ? ' on ' + Art.name(u[u.length - m[2] - 1]) : ' to column ' + (m[4] + 1)) + (E.reveals(was, m) ? ', ' + Art.name(S.up[m[1]][0]) + ' turned over' : ''));
    }
    render();
    if (E.won(S)) return win();
    if (quiet) return;
    save();
    // a whole trip through the stock with nothing played, or no stock at all: look whether the game is lost
    G.idle = m[0] === 'd' ? G.idle + 1 : 0;
    if ((m[0] === 'd' && S.p === 0 && G.idle > Math.ceil(S.T.length / S.k)) || (!S.T.length && m[0] !== 'd' && !finishable())) checkLost();
    if (opts.auto && m[0] !== 'd' && m[0] !== 'f') tidy(); else if (opts.auto && m[0] === 'd') tidy();
  }
  /** Option: cards nothing can need any more go up by themselves. They come back down with the move that freed them. */
  function tidy() {
    const at = G, n = G.moves.length;
    setTimeout(() => {
      if (G !== at || G.moves.length !== n || busy || hold) return;
      const m = safeMove();
      if (!m) return;
      play(m, true);
      if (!G.over) { save(); tidy(); }
    }, 190);
  }
  function safeMove() {
    for (let i = 0; i < 7; i++) { const u = S.up[i], c = u[u.length - 1]; if (u.length && E.safe(S, c)) return ['t', i, 1, 'f', E.suit(c), 1]; }
    const c = S.T[S.p - 1];
    return S.p && E.safe(S, c) ? ['w', 0, 1, 'f', E.suit(c), 1] : null;
  }
  function undo() {
    if (busy || !G || G.over || !G.moves.length) return;
    clearHint(); notice();
    do { var m = G.moves.pop(); G.states.pop(); G.points.pop(); } while (m[5] && G.moves.length);
    S = G.states[G.states.length - 1];
    G.idle = 0;
    Sound.flick();
    say('Move taken back');
    render();
    save();
  }
  const draw = () => { if (!busy && !G.over && S.T.length) play(['d']); };

  /** The best place for a tapped card: up if it can go, then on another card, then an empty column. */
  function bestMove(at) {
    const from = at.p === 'w' ? ['w', 0, 1] : at.p === 't' ? ['t', at.i, S.up[at.i].length - at.idx] : null;
    if (!from) return null;
    const c = E.carried(S, from);
    if (!c) return null;
    const up = [...from, 'f', E.suit(c[0])];
    if (E.legal(S, up)) return up;
    const spots = [0, 1, 2, 3, 4, 5, 6].map((j) => [...from, 't', j]).filter((m) => E.legal(S, m));
    const on = spots.find((m) => S.up[m[4]].length);
    if (on) return on;
    return at.p === 't' && !S.down[at.i].length && at.idx === 0 ? null : spots[0] || null;
  }
  function tap(c) {
    const at = where[c], m = at.up ? bestMove(at) : null;
    if (m) return play(m);
    if (!at.up || at.p === 'f') return;
    Sound.no();
    const k = cards[c].el;
    k.classList.remove('no'); void k.offsetWidth; k.classList.add('no');
    setTimeout(() => k.classList.remove('no'), 320);
  }

  /* ----- fingers and mice ----- */
  let hold = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || hold || e.target.closest('button, .notice')) return;
    Sound.wake(); clearHint(); cursor(null);
    if (busy || !G || G.over) return;
    const el = e.target.closest('.card'), c = el ? +el.dataset.c : -1, at = el && where[c];
    // by place, not by card: on quick taps the last card drawn is still flying off the stock
    const r = stage.getBoundingClientRect(), sx = e.clientX - r.left - slots.s.x, sy = e.clientY - r.top - slots.s.y;
    if (sx >= 0 && sy >= 0 && sx <= look.cw && sy <= look.ch) return draw();
    if (!at || !at.up || (at.p !== 't' && !at.top)) return;
    const list = at.p === 't' ? S.up[at.i].slice(at.idx) : [c];
    hold = { id: e.pointerId, c, at, list, x: e.clientX, y: e.clientY, on: false };
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that is already gone */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.on) { if (Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 4 : 9)) return; hold.on = true; Sound.flick(); }
    hold.dx = dx; hold.dy = dy;
    hold.list.forEach((c, i) => { const k = cards[c]; clearTimeout(k.timer); k.el.classList.add('held'); k.el.style.transition = 'none'; k.el.style.zIndex = 3000 + i; k.el.style.transform = `translate3d(${k.x + dx}px,${k.y + dy}px,0)`; });
  });
  function drop(e) {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold;
    hold = null;
    if (!h.on) { if (e.type === 'pointerup') tap(h.c); return; }
    const m = e.type === 'pointerup' && target(h);
    for (const c of h.list) cards[c].el.style.transition = '';
    if (m) play(m); else { Sound.place(); render(); }
  }
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  stage.addEventListener('contextmenu', (e) => e.preventDefault());
  /** The legal pile the held card covers most. */
  function target(h) {
    const { cw, ch } = look, k = cards[h.list[0]], x = k.x + h.dx, y = k.y + h.dy;
    const from = h.at.p === 'w' ? ['w', 0, 1] : h.at.p === 'f' ? ['f', h.at.i, 1] : ['t', h.at.i, h.list.length];
    let best = null, most = cw * ch * 0.06;
    const over = (m, bx, by, bh) => {
      const area = Math.max(0, cw - Math.abs(x - bx)) * Math.max(0, Math.min(y + ch, by + bh) - Math.max(y, by));
      if (area > most && E.legal(S, m)) { most = area; best = m; }
    };
    for (let i = 0; i < 4; i++) over([...from, 'f', E.suit(h.list[0])], slots['f' + i].x, slots['f' + i].y, ch);
    for (let i = 0; i < 7; i++) { const u = S.up[i], end = u.length ? cards[u[u.length - 1]].y : slots['t' + i].y; over([...from, 't', i], slots['t' + i].x, slots['t' + i].y, end - slots['t' + i].y + ch * 1.5); }
    return best;
  }

  /* ----- finishing on its own once nothing is hidden ----- */
  const finishable = () => S && S.down.every((d) => !d.length) && (S.k === 1 || !S.T.length) && S.f.some((n) => n < 13);
  async function finish() {
    if (busy || !finishable()) return;
    busy = true; hud();
    const at = G;
    while (G === at && !G.over) {
      const c = S.T[S.p - 1];
      let m = null;
      for (let i = 0; i < 7 && !m; i++) { const u = S.up[i]; if (u.length && E.goesUp(S, u[u.length - 1])) m = ['t', i, 1, 'f', E.suit(u[u.length - 1]), 1]; }
      if (!m && S.p && E.goesUp(S, c)) m = ['w', 0, 1, 'f', E.suit(c), 1];
      play(m || ['d', 0, 0, 0, 0, 1], true);
      await new Promise((r) => setTimeout(r, m ? 85 : 40));
    }
  }

  /* ----- hints ----- */
  let hinting = 0, wipe = null;
  function clearHint() { if (wipe) wipe(); wipe = null; hinting++; $('bHint').classList.remove('wait'); }
  async function hint() {
    if (busy || !G || G.over) return;
    clearHint(); notice(); cursor(null);
    const mine = hinting, id = E.key(S, true);
    let m = G.plan && G.plan.get(id);
    if (!m) {
      $('bHint').classList.add('wait');
      const a = await ask('solve', S, THINK_CAP);
      if (mine !== hinting) return;
      if (a.r === 'lost') return lost(mine);
      $('bHint').classList.remove('wait');
      if (a.r === 'win') {
        G.plan = new Map();
        let s = S;
        for (const p of a.path) { G.plan.set(E.key(s, true), p); s = E.apply(s, p); }
        m = a.path[0];
      } else m = guess();
    }
    GS.hint();
    point(m);
  }
  /** Too deep to solve: show something sensible. */
  function guess() {
    const all = [];
    for (let i = 0; i < 7; i++) if (S.up[i].length) {
      const n = S.up[i].length, c = S.up[i][n - 1], up = ['t', i, 1, 'f', E.suit(c)];
      if (E.legal(S, up)) all.push([3, up]);
      for (let j = 0; j < 7; j++) { const m = ['t', i, n, 't', j]; if (E.legal(S, m) && S.down[i].length) all.push([4, m]); }
    }
    if (S.p) { const c = S.T[S.p - 1], up = ['w', 0, 1, 'f', E.suit(c)]; if (E.legal(S, up)) all.push([2, up]); for (let j = 0; j < 7; j++) { const m = ['w', 0, 1, 't', j]; if (E.legal(S, m)) all.push([1, m]); } }
    all.sort((a, b) => b[0] - a[0]);
    return all.length ? all[0][1] : ['d'];
  }
  function point(m) {
    const ringed = [], ghosts = [];
    const ring = (el) => { el.classList.add('ring'); ringed.push(el); };
    if (m[0] === 'd') {
      ring(S.p < S.T.length ? cards[S.T[S.p]].el : slots.s.el);
      say(S.p < S.T.length ? 'Hint: draw from the stock' : 'Hint: turn the waste over');
    } else {
      const list = E.carried(S, m), u = m[3] === 't' ? S.up[m[4]] : null, spot = slots[m[3] + m[4]];
      const tx = spot.x, ty = u && u.length ? cards[u[u.length - 1]].y + look.ch * 0.3 : spot.y, a = cards[list[0]];
      list.forEach((c) => {
        const k = cards[c];
        ring(k.el);
        if (calm.matches) return;
        const g = k.el.cloneNode(true);
        g.classList.remove('live'); g.classList.add('ghost');
        g.style.zIndex = 4000 + ghosts.length;
        stage.append(g); ghosts.push(g);
        const from = `translate3d(${k.x}px,${k.y}px,0)`, to = `translate3d(${tx + k.x - a.x}px,${ty + k.y - a.y}px,0)`;
        g.style.opacity = 0;
        g.animate([{ transform: from, opacity: 0 }, { transform: from, opacity: 0.9, offset: 0.12 }, { transform: to, opacity: 0.9, offset: 0.62 }, { transform: to, opacity: 0.9, offset: 0.82 }, { transform: to, opacity: 0 }], { duration: 1250, iterations: 2, easing: 'ease-in-out' });
      });
      if (calm.matches) ring(u && u.length ? cards[u[u.length - 1]].el : spot.el);
      say(`Hint: ${Art.name(list[0])} ${m[3] === 'f' ? 'goes up' : u.length ? 'onto ' + Art.name(u[u.length - 1]) : 'to empty column ' + (m[4] + 1)}`);
    }
    const t = setTimeout(() => { if (wipe) { wipe(); wipe = null; } }, 2600);
    wipe = () => { clearTimeout(t); ringed.forEach((el) => el.classList.remove('ring')); ghosts.forEach((g) => g.remove()); };
  }
  async function checkLost() {
    clearHint();
    const mine = hinting, a = await ask('solve', S, THINK_CAP);
    if (mine === hinting && a.r === 'lost') lost(mine);
  }
  async function lost(mine) {
    const at = G, n = await ask('lastWinnable', G.states, THINK_CAP);
    if (mine !== hinting || G !== at) return;
    $('bHint').classList.remove('wait');
    const off = G.moves.length - n;
    notice('This deal can’t be won from here any more.', [[off === 1 ? 'Go back 1 move' : `Go back ${off} moves`, () => {
      G.moves.length = n; G.states.length = G.points.length = n + 1;
      S = G.states[n]; G.idle = 0;
      notice(); Sound.flick(); render(); save();
    }], ['Keep playing', () => notice()]]);
  }
  function notice(msg, buttons) {
    const el = $('notice');
    el.hidden = !msg;
    el.textContent = '';
    if (!msg) return;
    const s = document.createElement('span');
    s.textContent = msg;
    el.append(s);
    for (const [label, fn] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; el.append(b); }
  }
  const say = (t) => { $('say').textContent = t; };

  /* ----- winning ----- */
  function win() {
    const ms = G.ms, secs = Math.floor(ms / 1000), bonus = Math.max(0, 900 - secs), moves = steps(), st = store.stats[G.k], fresh = [];
    G.over = true; busy = false;
    G.final = G.points[G.points.length - 1] + bonus;
    if (!G.replay) {
      st.won++; st.streak++; st.best = Math.max(st.best, st.streak);
      if (st.won > 1) { if (ms < st.time) fresh.push('fastest win'); if (moves < st.moves) fresh.push('fewest moves'); if (G.final > st.score) fresh.push('best score'); }
      st.time = st.won > 1 ? Math.min(st.time, ms) : ms; st.moves = st.won > 1 ? Math.min(st.moves, moves) : moves; st.score = Math.max(st.score, G.final);
    }
    let line = fresh.length ? 'New record: ' + fresh.join(', ') + '.' : st.streak > 1 && !G.replay ? `That makes ${st.streak} wins in a row.` : 'All four suits, ace to king.';
    if (G.daily && G.daily === today() && store.daily.last !== G.daily) {
      store.daily.streak = store.daily.last === today(-1) ? store.daily.streak + 1 : 1;
      store.daily.last = G.daily;
      line = store.daily.streak > 1 ? `Daily deal done, ${store.daily.streak} days in a row.` : 'Daily deal done. Come back tomorrow for the next one.';
    }
    save(); hud();
    if (!G.replay) GS.score(G.final); // a deal you have already won would be too easy to score with
    $('wonP').textContent = line;
    figures('wonF', [['Time', clock(ms)], ['Moves', moves], ['Score', G.final]]);
    say('You won');
    setTimeout(() => { Sound.win(); party(() => open('won')); }, 420);
  }
  const figures = (id, list) => { $(id).innerHTML = list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''); };

  /* The old victory lap: every card leaps off its pile and bounces away, leaving a trail. */
  let partyRun = 0;
  function stopParty() { partyRun++; $('party').hidden = true; $('party').onpointerdown = null; for (const k of cards) k.el.style.opacity = ''; }
  async function party(done) {
    const mine = ++partyRun, cv = $('party'), g = cv.getContext('2d'), { cw, ch } = look, dpr = Math.min(2, devicePixelRatio || 1);
    let told = false;
    const tell = () => { if (!told && mine === partyRun) { told = true; done(); } };
    if (calm.matches) return tell();
    const css = getComputedStyle(stage), ink = [0, 1, 2, 3].map((s) => (opts.four && s === 2 ? '#197546' : opts.four && s === 3 ? '#2360c2' : css.getPropertyValue(s & 1 ? '--red' : '--ink').trim()));
    const sprites = await Promise.all(cards.map(async (_, c) => {
      const f = Art.face(c, look.large), b = document.createElement('canvas'), x = b.getContext('2d'), img = new Image();
      b.width = Math.ceil(cw * dpr); b.height = Math.ceil(ch * dpr);
      img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${b.width}" height="${b.height}" viewBox="0 0 100 142">${f.art.replaceAll('var(--sc)', ink[f.s])}</svg>`);
      try { await img.decode(); } catch (e) { /* the card still has its letters */ }
      x.scale(b.width / 100, b.height / 142);
      x.beginPath(); x.roundRect(0.5, 0.5, 99, 141, 8.5); x.fillStyle = '#fffefa'; x.fill(); x.strokeStyle = 'rgba(10,20,20,.55)'; x.lineWidth = 1; x.stroke(); x.clip();
      try { x.drawImage(img, 0, 0, 100, 142); } catch (e) { /* as above */ }
      x.fillStyle = ink[f.s];
      for (const t of f.texts) { x.save(); if (t.rot) { x.translate(100, 142); x.rotate(Math.PI); } x.font = `700 ${t.size}px "Zilla Slab", Georgia, serif`; if (t.t === '10' && 'letterSpacing' in x) x.letterSpacing = -t.size * 0.07 + 'px'; x.fillText(t.t, t.x, t.y); x.restore(); }
      return b;
    }));
    if (mine !== partyRun) return;
    cv.hidden = false;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const box = stage.getBoundingClientRect(), floor = innerHeight - ch, u = ch / 110, fly = [];
    let next = 0, t0 = performance.now(), due = 0;
    cv.onpointerdown = tell;
    setTimeout(tell, 3200);
    const step = () => {
      for (const p of fly) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.42 * u;
        if (p.y > floor) { p.y = floor; p.vy *= -0.8; }
        g.drawImage(sprites[p.c], p.x, p.y, cw, ch);
      }
      for (let i = fly.length; i--;) if (fly[i].x < -cw || fly[i].x > innerWidth) fly.splice(i, 1);
    };
    const frame = (now) => {
      if (mine !== partyRun) return;
      // the same speed on a 60 and a 144 Hz screen
      for (let n = 0; now - t0 > 16 && n < 4; n++) {
        t0 += 16.67;
        if (next < 52 && --due <= 0) {
          const r = 12 - (next >> 2), s = next & 3, c = s * 13 + r, way = Math.random() < 0.5 ? -1 : 1;
          fly.push({ c, x: box.left + slots['f' + s].x, y: box.top + slots['f' + s].y, vx: way * (1.6 + Math.random() * 4.2) * u, vy: -(Math.random() * 6) * u });
          cards[c].el.style.opacity = 0;
          next++; due = 11;
        }
        step();
      }
      if (now - t0 > 100) t0 = now;
      if (next < 52 || fly.length) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ----- panels ----- */
  const open = (id) => { const d = $(id); if (!d.open) d.showModal(); };
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => { if (d.id === 'won') stopParty(); if (!document.querySelector('dialog[open]')) stage.focus({ preventScroll: true }); });
  }
  const press = (box, on) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', on(b)));
  function openNew() {
    clearHint();
    press($('segDraw'), (b) => +b.dataset.k === opts.k);
    const d = store.daily, day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    const run = d.last === today() || d.last === today(-1) ? d.streak : 0;
    $('dailyNote').textContent = d.last === today() ? `${day}: done${run > 1 ? `, ${run} days in a row` : ''}` : `${day}, the same cards for everyone${run ? `. ${run} ${run > 1 ? 'days' : 'day'} in a row so far` : ''}`;
    $('bAgain').disabled = !G;
    open('new');
  }
  $('segDraw').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; opts.k = +b.dataset.k; press($('segDraw'), (x) => x === b); save(); if (!ready[opts.k]) ready[opts.k] = fetchDeal(opts.k); };
  const begin = (how) => () => { Sound.wake(); for (const d of document.querySelectorAll('dialog[open]')) d.close(); start(how); };
  $('bDeal').onclick = $('bNext').onclick = begin('new');
  $('bDaily').onclick = begin('daily');
  $('bAgain').onclick = $('bSame').onclick = begin('again');
  $('bOther').onclick = () => { $('won').close(); openNew(); };
  $('bNew').onclick = openNew;
  $('bUndo').onclick = undo;
  $('bHint').onclick = () => { Sound.wake(); hint(); };
  $('bFinish').onclick = () => { Sound.wake(); finish(); };
  $('bHow').onclick = () => { $('opts').close(); open('how'); };

  function showStats(k) {
    const s = store.stats[k], n = (v) => (s.won ? v : '–');
    press($('segStats'), (b) => +b.dataset.k === k);
    figures('figures', [['Games', s.played], ['Won', s.won], ['Win rate', s.played ? Math.round((100 * s.won) / s.played) + '%' : '–'], ['Fastest win', n(clock(s.time))], ['Fewest moves', n(s.moves)], ['Best score', n(s.score)], ['Wins in a row', s.streak], ['Longest run', s.best]]);
  }
  $('segStats').onclick = (e) => { const b = e.target.closest('button'); if (b) showStats(+b.dataset.k); };
  $('bStats').onclick = () => { clearHint(); showStats(G ? G.k : opts.k); open('stats'); };

  const TABLES = [['baize', 'Baize'], ['harbour', 'Harbour'], ['mulberry', 'Mulberry'], ['midnight', 'Midnight']];
  $('tables').innerHTML = TABLES.map(([id, name]) => `<button type="button" data-table="${id}"><i></i><span>${name}</span></button>`).join('');
  $('tables').onclick = (e) => { const b = e.target.closest('button'); if (b) { opts.table = b.dataset.table; dress(); save(); } };
  const SWITCHES = [['sound', 'Sound'], ['large', 'Large print cards', 'Bigger numbers and suits'], ['four', 'Four suit colours', 'Clubs in green, diamonds in blue'], ['right', 'Stock on the right', 'Closer to your right thumb'], ['auto', 'Send safe cards up', 'When no other card can need them']];
  $('switches').innerHTML = SWITCHES.map(([id, name, note]) => `<button class="switch" type="button" role="switch" data-o="${id}"><span>${name}${note ? `<small>${note}</small>` : ''}</span><i></i></button>`).join('');
  $('switches').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const o = b.dataset.o;
    opts[o] = !(o === 'large' ? look.large : opts[o]);
    dress(); layout(); save();
    if (o === 'sound') Sound.wake();
    if (o === 'auto' && opts.auto && G && !G.over && G.moves.length) tidy();
    b.setAttribute('aria-checked', !!opts[o]);
  };
  $('bOpts').onclick = () => { clearHint(); dress(); open('opts'); };
  function dress() {
    document.documentElement.dataset.table = opts.table;
    stage.classList.toggle('four', opts.four);
    Sound.set(opts.sound);
    press($('tables'), (b) => b.dataset.table === opts.table);
    for (const b of $('switches').children) b.setAttribute('aria-checked', !!(b.dataset.o === 'large' ? look.large : opts[b.dataset.o]));
  }

  /* ----- playing with the keyboard ----- */
  let cur = null;
  function cursor(to) {
    for (const el of stage.querySelectorAll('.ring.cur')) el.classList.remove('ring', 'cur');
    cur = to;
    if (!to) return;
    const c = cardAt(to), el = c === undefined ? slots[to.id].el : cards[c].el;
    el.classList.add('ring', 'cur');
    say(c === undefined ? (to.id === 's' ? 'Empty stock' : to.id === 'w' ? 'Empty waste' : to.id[0] === 'f' ? 'Empty place at the top' : 'Empty column ' + (+to.id[1] + 1)) : to.id === 's' ? `Stock, ${S.T.length - S.p} cards` : Art.name(c) + (to.id[0] === 't' ? ', column ' + (+to.id[1] + 1) : to.id === 'w' ? ', waste' : ', at the top'));
  }
  function cardAt({ id, idx }) {
    if (id === 's') return S.T[S.p];
    if (id === 'w') return S.T[S.p - 1];
    if (id[0] === 'f') return S.f[+id[1]] ? +id[1] * 13 + S.f[+id[1]] - 1 : undefined;
    return S.up[+id[1]][idx];
  }
  const TOP = ['s', 'w', 'f0', 'f1', 'f2', 'f3'], COLS = ['t0', 't1', 't2', 't3', 't4', 't5', 't6'];
  const stop = (id) => ({ id, idx: id[0] === 't' ? Math.max(0, S.up[+id[1]].length - 1) : 0 });
  const near = (ids, x) => ids.reduce((a, b) => (Math.abs(slots[b].x - x) < Math.abs(slots[a].x - x) ? b : a));
  function steer(key) {
    if (!cur) return cursor(stop('t3'));
    const row = cur.id[0] === 't' ? COLS : TOP.slice().sort((a, b) => slots[a].x - slots[b].x || slots[a].y - slots[b].y), n = row.indexOf(cur.id);
    if (key === 'ArrowLeft') return cursor(stop(row[(n + row.length - 1) % row.length]));
    if (key === 'ArrowRight') return cursor(stop(row[(n + 1) % row.length]));
    if (cur.id[0] === 't') {
      const len = S.up[+cur.id[1]].length;
      if (key === 'ArrowUp') return cursor(cur.idx > 0 ? { id: cur.id, idx: cur.idx - 1 } : stop(near(TOP, slots[cur.id].x)));
      if (cur.idx < len - 1) cursor({ id: cur.id, idx: cur.idx + 1 });
    } else if (key === 'ArrowDown') cursor(stop(near(COLS, slots[cur.id].x)));
  }
  addEventListener('keydown', (e) => {
    if (e.altKey || !G || document.querySelector('dialog[open]')) return;
    const k = e.key, low = k.toLowerCase(), inButton = e.target.closest && e.target.closest('button');
    if ((e.ctrlKey || e.metaKey) && low === 'z') { e.preventDefault(); return undo(); }
    if (e.ctrlKey || e.metaKey) return;
    Sound.wake();
    if (k.startsWith('Arrow')) { e.preventDefault(); if (!busy && !G.over) { clearHint(); steer(k); } }
    else if ((k === 'Enter' || k === ' ') && !inButton) {
      e.preventDefault();
      if (busy || G.over || !cur) return;
      const c = cardAt(cur), id = cur.id;
      if (id === 's') draw(); else if (c !== undefined) tap(c);
      if (!G.over) cursor(stop(id));
    } else if (low === 'd') { draw(); if (cur) cursor(stop(cur.id)); }
    else if (low === 'u' || low === 'z') { undo(); if (cur) cursor(stop(cur.id)); }
    else if (low === 'h') hint();
    else if (low === 'n') openNew();
    else if (low === 'f') finish();
    else if (k === 'Escape') { clearHint(); notice(); cursor(null); }
  });

  /* ----- begin ----- */
  dress();
  layout();
  new ResizeObserver(() => { if (hold) hold = null; layout(); }).observe(stage);
  if (!store.game || !resume(store.game)) start('new');
})();
