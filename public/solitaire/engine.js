/*
 * Solitaire: rules and solver. No DOM in here: it also runs in worker.js, so the table never stutters, and in
 * scripts/check-solitaire.mjs.
 * Cards are 0..51: suit = c / 13 (0 spades, 1 hearts, 2 clubs, 3 diamonds; odd suits are red), rank = c % 13 (0 = ace).
 * A state: k cards per draw, T the 24 stock cards in drawing order, p how many of them are drawn (T[p-1] is the top of
 * the waste), f cards on each foundation, down and up the face-down and face-up cards of the seven columns.
 * A move: ['d'] draws (or turns the waste over); [from, index, count, to, index] with 'w' waste, 't' column, 'f' foundation.
 */
const SolitaireEngine = (() => {
  const suit = (c) => (c / 13) | 0, rank = (c) => c % 13;

  function deal(seed, k) {
    let a = seed >>> 0;
    const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const deck = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const down = [], up = [];
    for (let i = 0; i < 7; i++) { down.push(deck.splice(0, i)); up.push(deck.splice(0, 1)); }
    return { k, T: deck, p: 0, f: [0, 0, 0, 0], down, up };
  }

  /** May card c be put on card t of a column? t undefined = an empty column, which takes only kings. */
  const stacks = (c, t) => (t === undefined ? rank(c) === 12 : rank(t) === rank(c) + 1 && ((suit(t) ^ suit(c)) & 1) === 1);
  const goesUp = (s, c) => s.f[suit(c)] === rank(c);
  const last = (a) => a[a.length - 1];

  /** The cards a move would carry, or null when there are none. */
  function carried(s, m) {
    const [from, i, n] = m;
    if (from === 'w') return s.p > 0 ? [s.T[s.p - 1]] : null;
    if (from === 'f') return s.f[i] > 0 ? [i * 13 + s.f[i] - 1] : null;
    return n > 0 && s.up[i].length >= n ? s.up[i].slice(-n) : null;
  }
  function legal(s, m) {
    if (m[0] === 'd') return s.T.length > 0;
    const c = carried(s, m);
    if (!c) return false;
    if (m[3] === 'f') return m[0] !== 'f' && c.length === 1 && suit(c[0]) === m[4] && goesUp(s, c[0]);
    if (m[0] === 't' && m[1] === m[4]) return false;
    return stacks(c[0], last(s.up[m[4]]));
  }
  /** The state after a legal move; the old state is left as it was. */
  function apply(s, m) {
    const r = { k: s.k, T: s.T, p: s.p, f: s.f, down: s.down, up: s.up };
    if (m[0] === 'd') { r.p = s.p === s.T.length ? 0 : Math.min(s.p + s.k, s.T.length); return r; }
    const c = carried(s, m);
    r.up = s.up.slice();
    if (m[0] === 'w') { r.T = s.T.slice(); r.T.splice(s.p - 1, 1); r.p = s.p - 1; }
    else if (m[0] === 'f') { r.f = s.f.slice(); r.f[m[1]]--; }
    else {
      const left = s.up[m[1]].slice(0, -m[2]);
      if (!left.length && s.down[m[1]].length) { r.down = s.down.slice(); r.down[m[1]] = s.down[m[1]].slice(0, -1); left.push(last(s.down[m[1]])); }
      r.up[m[1]] = left;
    }
    if (m[3] === 'f') { if (r.f === s.f) r.f = s.f.slice(); r.f[m[4]]++; } else r.up[m[4]] = r.up[m[4]].concat(c);
    return r;
  }
  /** Did this move turn over a face-down card? */
  const reveals = (s, m) => m[0] === 't' && s.up[m[1]].length === m[2] && s.down[m[1]].length > 0;
  const points = (s, m) => (m[0] === 'd' ? 0 : (m[3] === 'f' ? 10 : m[0] === 'w' ? 5 : m[0] === 'f' ? -15 : 0) + (reveals(s, m) ? 5 : 0));
  const won = (s) => s.f[0] + s.f[1] + s.f[2] + s.f[3] === 52;

  function key(s, exact) {
    const cols = [];
    for (let i = 0; i < 7; i++) {
      let t = String.fromCharCode(s.down[i].length ? 64 + i * 8 + s.down[i].length : 63);
      for (const c of s.up[i]) t += String.fromCharCode(200 + c);
      cols.push(t);
    }
    if (!exact) cols.sort();
    return cols.join('') + String.fromCharCode(600 + s.f[0] * 14 + s.f[1], 600 + s.f[2] * 14 + s.f[3]) + (exact || s.k > 1 ? String.fromCharCode(400 + s.p) : '');
  }

  /** No card can ever need this one in a column any more, so sending it up is free. */
  function safe(s, c) {
    if (!goesUp(s, c)) return false;
    const r = rank(c), o = suit(c) & 1 ? 0 : 1;
    return r <= 1 || (s.f[o] >= r && s.f[o + 2] >= r);
  }

  /** Every position of the waste that can be reached without playing a card. */
  function reach(s) {
    const n = s.T.length, seen = [];
    if (s.k === 1) { for (let q = 1; q <= n; q++) seen.push(q); return seen; }
    const mark = new Set();
    const add = (q) => { if (q > 0 && !mark.has(q)) { mark.add(q); seen.push(q); } };
    let q = s.p; add(q);
    while (q < n) { q = Math.min(q + s.k, n); add(q); }
    q = 0;
    while (q < n) { q = Math.min(q + s.k, n); add(q); }
    return seen;
  }

  function nextMoves(s) {
    for (let i = 0; i < 7; i++) { const u = s.up[i]; if (u.length && safe(s, last(u))) return [[0, ['t', i, 1, 'f', suit(last(u))]]]; }
    const spots = reach(s);
    if (s.k === 1) for (const q of spots) if (safe(s, s.T[q - 1])) return [[q, ['w', 0, 1, 'f', suit(s.T[q - 1])]]];
    const out = [];
    let empty = -1;
    for (let i = 0; i < 7; i++) if (!s.up[i].length) { empty = i; break; }
    for (let i = 0; i < 7; i++) {
      const u = s.up[i];
      if (!u.length) continue;
      if (goesUp(s, last(u))) out.push([0, ['t', i, 1, 'f', suit(last(u))]]);
      for (let a = 0; a < u.length; a++) {
        const c = u[a];
        if (rank(c) === 12) { if (a === 0 && s.down[i].length && empty >= 0) out.push([0, ['t', i, u.length - a, 't', empty]]); continue; }
        for (let j = 0; j < 7; j++) if (j !== i && s.up[j].length && stacks(c, last(s.up[j]))) out.push([0, ['t', i, u.length - a, 't', j]]);
      }
    }
    for (const q of spots) {
      const c = s.T[q - 1];
      if (goesUp(s, c)) out.push([q, ['w', 0, 1, 'f', suit(c)]]);
      if (rank(c) === 12) { if (empty >= 0) out.push([q, ['w', 0, 1, 't', empty]]); continue; }
      for (let j = 0; j < 7; j++) if (s.up[j].length && stacks(c, last(s.up[j]))) out.push([q, ['w', 0, 1, 't', j]]);
    }
    for (let x = 0; x < 4; x++) if (s.f[x] > 2) {
      const c = x * 13 + s.f[x] - 1;
      for (let j = 0; j < 7; j++) if (s.up[j].length && stacks(c, last(s.up[j]))) out.push([0, ['f', x, 1, 't', j]]);
    }
    return out;
  }

  function cost(s, g) {
    let h = 0;
    for (let i = 0; i < 7; i++) { const d = s.down[i].length; h += d * 6 + (d ? 2 : 0); }
    for (let x = 0; x < 4; x++) h += (13 - s.f[x]) * 3;
    h += s.T.length * 2;
    // a low card buried under its own column holds everything up
    for (let i = 0; i < 7; i++) for (const c of s.down[i]) if (rank(c) < 3) h += 2;
    return Math.max(0, Math.round(h + g * 0.35));
  }

  /**
   * Best-first search with every card known. Says 'win' with the moves, 'lost' when every line has been tried, and
   * 'unknown' when it gives up after `cap` positions. Same answer every time for the same state and cap.
   */
  function solve(start, cap) {
    if (won(start)) return { r: 'win', path: [], nodes: 0 };
    const seen = new Set([key(start)]), heap = [];
    let low = 0, open = 1, nodes = 0;
    const push = (n) => { const b = cost(n.s, n.g); (heap[b] || (heap[b] = [])).push(n); if (b < low) low = b; };
    low = 1e9; push({ s: start, g: 0, up: null, q: 0, m: null });
    while (open > 0 && nodes < cap) {
      while (!heap[low] || !heap[low].length) low++;
      const n = heap[low].pop();
      open--; nodes++;
      for (const [q, m] of nextMoves(n.s)) {
        const from = q ? { k: n.s.k, T: n.s.T, p: q, f: n.s.f, down: n.s.down, up: n.s.up } : n.s;
        const s = apply(from, m), id = key(s);
        if (seen.has(id)) continue;
        seen.add(id);
        const child = { s, g: n.g + 1, up: n, q, m };
        if (won(s)) return { r: 'win', path: unroll(child), nodes };
        push(child); open++;
      }
    }
    return { r: open ? 'unknown' : 'lost', nodes };
  }
  /** The search jumps straight to a waste card; write out the draws a player needs to get there. */
  function unroll(n) {
    const steps = [];
    for (; n.up; n = n.up) {
      steps.push(n.m);
      if (n.q) { const draws = []; let s = n.up.s; for (let i = 0; s.p !== n.q && i < 99; i++) { draws.push(['d']); s = apply(s, ['d']); } steps.push(...draws); }
    }
    return steps.reverse();
  }

  /** The first deal from `seed` on that is known to have a solution. */
  function findDeal(seed, k, cap) {
    for (let i = 0; i < 400; i++) { const s = (seed + i * 7919) >>> 0; if (solve(deal(s, k), cap).r === 'win') return s; }
    return seed;
  }
  /** The latest of these states that can still be won (the first one always can). */
  function lastWinnable(states, cap) {
    let lo = 0, hi = states.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (solve(states[mid], cap).r === 'win') lo = mid; else hi = mid - 1; }
    return lo;
  }

  return { suit, rank, deal, legal, carried, apply, reveals, points, won, key, safe, goesUp, stacks, solve, findDeal, lastWinnable };
})();
if (typeof module !== 'undefined') module.exports = SolitaireEngine;
