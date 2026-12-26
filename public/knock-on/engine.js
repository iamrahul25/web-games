// The rules of Knock-On, with no drawing, so tests and the level tools can run them.
//
// Time moves in beats. A falling piece strikes its target cell one beat later.
// Directions: 0 east, 1 south, 2 west, 3 north.
//
// Map characters: ' ' no floor, '.' floor, '#' wall, '%' cracked wall, 'o' fishbowl, 'B' bell.
// Piece kinds (all drawn as dominoes):
//   S start         d domino      c corner     t tall      s slant     y splitter
//   k roller        r tin phone   z sleeper    h hammer    b bomb      m parrot     p plank
//   K key           D padlocked   G ticker (rot = period * 10 + beat)  W crate (rot = way it falls)

export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const AXIS = new Set(['d', 't', 'h', 'y', 'z', 'K', 'p']);
const PLAIN_COPY = new Set(['S', 'K', 'D', 'G', 'W', 'r']); // a parrot hit by these acts as a plain domino
export const isAxis = k => AXIS.has(k);
export const rotations = k => (AXIS.has(k) || k === 'c' || k === 's') ? 2 : 1;
export const cornerOut = (r, d) => (r & 1) ? 3 - d : d ^ 1;
export function slantOffset(r, d) {
  if (r & 1) return d === 0 || d === 3 ? [1, -1] : [-1, 1];
  return d === 0 || d === 1 ? [1, 1] : [-1, -1];
}
export const tickerOpen = (rot, t) => t % Math.floor(rot / 10) === rot % 10;

/** Turn a level's JSON into arrays that run() can copy quickly. */
export function compile(level) {
  const h = level.map.length, w = Math.max(...level.map.map(r => r.length));
  const kind = new Array(w * h), rot = new Array(w * h).fill(0);
  let bells = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = level.map[y][x] ?? ' ';
    kind[y * w + x] = c;
    if (c === 'B') bells++;
  }
  let start = null;
  for (const [x, y, k, r] of level.parts) {
    kind[y * w + x] = k; rot[y * w + x] = r;
    if (k === 'S') start = { x, y, d: r };
  }
  return { w, h, kind, rot, bells, start };
}

/**
 * Play the chain out.
 * placed: [[x, y, kind, rot]]. Returns { win, broke, rung, log, ticks }.
 * With `lazy` (a Uint8Array of cells the solver has decided to leave empty) the run stops at the first
 * undecided empty cell the chain asks about and returns { need } instead. The solver branches on that.
 */
export function run(C, placed, lazy = null, wantLog = true, spareRadio = false) {
  const { w, h } = C;
  const g = C.kind.slice(), rot = C.rot.slice();
  for (const [x, y, k, r] of placed) { g[y * w + x] = k; rot[y * w + x] = r; }
  const down = new Uint8Array(w * h), crate = {}, log = [], q = [];
  let rung = 0, broke = 0, open = false, t = 0, need = null, ticks = 0;
  const note = wantLog ? (e, x, y, extra) => { log.push({ t, e, x, y, ...extra }); } : () => {};
  const push = (at, ev) => { (q[at] ??= []).push(ev); };
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;

  function fall(x, y, d, k, r, from) {
    const i = y * w + x;
    down[i] = 1;
    const [dx, dy] = DIRS[d];
    const hit = (hx, hy, hd, more) => push(t + 1, { x: hx, y: hy, d: hd, k, r, src: [x, y], ...more });
    switch (k) {
      case 'c': { const o = cornerOut(r, d), [ox, oy] = DIRS[o]; note('fall', x, y, { d, k, out: o }); hit(x + ox, y + oy, o); return; }
      case 's': { const [ox, oy] = slantOffset(r, d); note('fall', x, y, { d, k, slant: [ox, oy] }); hit(x + ox, y + oy, d); return; }
      case 'y': note('fall', x, y, { d, k }); for (const o of [(d + 1) & 3, (d + 3) & 3]) hit(x + DIRS[o][0], y + DIRS[o][1], o); return;
      case 't': note('fall', x, y, { d, k }); hit(x + dx, y + dy, d, { over: true }); return;
      case 'z': note('doze', x, y, { d }); push(t + 2, { wake: true, x, y, d, k, r }); return;
      case 'b': note('fuse', x, y, { d }); for (let o = 0; o < 4; o++) hit(x + DIRS[o][0], y + DIRS[o][1], o); push(t + 1, { boom: true, x, y }); return;
      case 'k': note('roll', x, y, { d }); g[i] = '_'; down[i] = 0; push(t + 1, { slide: true, x, y, d, ox: x, oy: y }); return;
      case 'r': {
        note('fall', x, y, { d, k }); hit(x + dx, y + dy, d);
        if (from !== 'phone') {
          let p = -1;
          for (let j = 0; j < g.length; j++) if (j !== i && g[j] === 'r') { p = j; break; }
          if (p < 0 && lazy && spareRadio) { need = { partner: true, d, t }; return; }
          if (p >= 0 && !down[p]) { note('call', x, y, { tx: p % w, ty: (p / w) | 0 }); push(t + 1, { phone: true, x: p % w, y: (p / w) | 0, d }); }
        }
        return;
      }
      case 'K': note('fall', x, y, { d, k }); if (!open) { open = true; note('unlock', x, y); } hit(x + dx, y + dy, d); return;
      default: note('fall', x, y, { d, k }); hit(x + dx, y + dy, d);
    }
  }

  // Something strikes cell (x, y) travelling in direction d. k/r describe the piece that did it.
  function land(ev) {
    let { x, y, d, k, r, over, src } = ev;
    for (;;) {
      const i = y * w + x, c = inside(x, y) ? g[i] : ' ';
      const low = c === ' ' || c === '.' || c === '_' || c === 'o' || down[i];
      if (over && low) {
        if (c === '.' && lazy && !lazy[i]) { need = { x, y, d, k, r, t, over: true }; return; }
        if (c === 'o' && !down[i]) note('over', x, y, { d, src }); over = false; x += DIRS[d][0]; y += DIRS[d][1];
        continue;
      }
      if (c === ' ') {
        if (k === 'p' && inside(x, y)) { g[i] = '_'; note('bridge', x, y, { d, src }); } else note('lost', x, y, { d, src });
        return;
      }
      if (c === '.') {
        if (lazy && !lazy[i]) { need = { x, y, d, k, r, t }; return; }
        note('miss', x, y, { d, src }); return;
      }
      if (c === '_' || down[i]) { note('miss', x, y, { d, src }); return; }
      if (c === '#') { note('block', x, y, { d, src }); return; }
      if (c === '%') {
        if (k === 'h' || k === 'b') {
          g[i] = '_'; note('smash', x, y, { d, src });
          if (k === 'h') push(t + 1, { x: x + DIRS[d][0], y: y + DIRS[d][1], d, k, r, src });
        } else note('block', x, y, { d, src });
        return;
      }
      if (c === 'o') { broke++; down[i] = 1; note('break', x, y, { d, src }); return; }
      if (c === 'B') { rung++; down[i] = 1; note('ring', x, y, { d, src }); return; }
      if (c === 'W') {
        const s = crate[i]?.t === t ? crate[i] : (crate[i] = { t, n: 0 });
        s.n++;
        if (s.n === 2) fall(x, y, rot[i], 'W', 0);
        else note('shove', x, y, { d, src });
        return;
      }
      if (c === 'D' && !open) { note('locked', x, y, { d, src }); return; }
      if (c === 'G' && !tickerOpen(rot[i], t)) { note('early', x, y, { d, src }); return; }
      if (AXIS.has(c) && (rot[i] & 1) !== (d & 1)) { note('side', x, y, { d, src }); return; }
      if (c === 'S') { note('block', x, y, { d, src }); return; }
      if (c === 'm') { const copy = PLAIN_COPY.has(k) ? 'd' : k; note('copy', x, y, { k: copy }); fall(x, y, d, copy, r); return; }
      fall(x, y, d, c, rot[i]);
      return;
    }
  }

  function slide(ev) {
    const { x, y, d, ox, oy } = ev, nx = x + DIRS[d][0], ny = y + DIRS[d][1], i = y * w + x, j = ny * w + nx;
    const c = inside(nx, ny) ? g[j] : ' ';
    if (c === '.' && lazy && !lazy[j]) { need = { x: nx, y: ny, d, k: 'k', r: 0, t, slide: true }; return; }
    if (c === ' ') { note('plunge', nx, ny, { d, ox, oy }); return; }
    if (c === '.' || c === '_') { note('glide', nx, ny, { d, ox, oy }); push(t + 1, { slide: true, x: nx, y: ny, d, ox, oy }); return; }
    note('park', x, y, { d, ox, oy });
    g[i] = 'k'; down[i] = 1;
    land({ x: nx, y: ny, d, k: 'k', r: 0, src: [ox, oy] });
  }

  const s = C.start;
  fall(s.x, s.y, s.d, 'S', 0);
  for (t = 1; t < q.length && !need; t++) {
    const evs = q[t];
    if (!evs) continue;
    ticks = t;
    // Keys first, so a lock struck on the same beat is already open.
    evs.sort((a, b) => (g[b.y * w + b.x] === 'K') - (g[a.y * w + a.x] === 'K'));
    for (const ev of evs) {
      if (ev.boom) note('boom', ev.x, ev.y);
      else if (ev.wake) { note('fall', ev.x, ev.y, { d: ev.d, k: 'z' }); push(t + 1, { x: ev.x + DIRS[ev.d][0], y: ev.y + DIRS[ev.d][1], d: ev.d, k: 'z', r: 0, src: [ev.x, ev.y] }); }
      else if (ev.phone) { if (!down[ev.y * w + ev.x]) fall(ev.x, ev.y, ev.d, 'r', 0, 'phone'); }
      else if (ev.slide) slide(ev);
      else land(ev);
      if (need) break;
    }
  }
  if (need) return { need };
  return { win: rung === C.bells && !broke, broke, rung, log, ticks };
}

/**
 * Find ways to win using pieces from `tray` (a string of kinds).
 * It only branches where the chain actually goes, so it is quick even on big boards.
 */
export function solve(C, tray, { limit = 50, maxNodes = 60000, fixed = [] } = {}) {
  const count = {};
  for (const k of tray) count[k] = (count[k] || 0) + 1;
  const kinds = Object.keys(count), placed = fixed.slice(), empty = new Uint8Array(C.w * C.h), sols = [];
  let nodes = 0, noPartner = false, capped = false;
  function rec() {
    if (sols.length >= limit) return;
    if (++nodes > maxNodes) { capped = true; return; }
    const out = run(C, placed, empty, false, !noPartner && count.r > 0);
    if (!out.need) { if (out.win) sols.push(placed.slice(fixed.length)); return; }
    const n = out.need;
    if (n.partner) {
      count.r--;
      for (let i = 0; i < C.kind.length; i++) {
        if (C.kind[i] !== '.' || empty[i]) continue;
        const x = i % C.w, y = (i / C.w) | 0;
        if (placed.some(p => p[0] === x && p[1] === y)) continue;
        placed.push([x, y, 'r', 0]); rec(); placed.pop();
        if (capped || sols.length >= limit) break;
      }
      count.r++;
      noPartner = true; rec(); noPartner = false;
      return;
    }
    const i = n.y * C.w + n.x;
    for (const k of kinds) {
      if (!count[k]) continue;
      count[k]--;
      const rots = AXIS.has(k) ? [n.d & 1] : (k === 'c' || k === 's') ? [0, 1] : [0];
      for (const r of rots) { placed.push([n.x, n.y, k, r]); rec(); placed.pop(); }
      count[k]++;
      if (capped) return;
    }
    empty[i] = 1; rec(); empty[i] = 0;
  }
  rec();
  return { sols, nodes, capped };
}
