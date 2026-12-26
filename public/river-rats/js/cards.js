// Cards are integers 0..51: rank = c >> 2 (0 is a two, 12 an ace), suit = c & 3.
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const SUITS = ['clubs', 'diamonds', 'hearts', 'spades'];
const ONE = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'];
const MANY = ONE.map((n) => (n === 'six' ? 'sixes' : n + 's'));

export const cardName = (c) => `${ONE[c >> 2]} of ${SUITS[c & 3]}`;

// Small seedable generator for tests and simulations.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The real game shuffles from the browser's cryptographic source.
const pool = new Uint32Array(64);
let left = 0;
export function fairRandom() {
  if (!left) { crypto.getRandomValues(pool); left = pool.length; }
  return pool[--left] / 4294967296;
}

export function shuffled(rng) {
  const d = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = d[i]; d[i] = d[j]; d[j] = t;
  }
  return d;
}

const top = (m) => 31 - Math.clz32(m);
const bits = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const keep = (m, n) => { let k = bits(m); while (k-- > n) m &= m - 1; return m; };
// Highest rank of a straight in the mask, or -1. An ace also counts below the two.
function straight(m) {
  const x = (m << 1) | (m >> 12 & 1);
  const r = x & (x << 1) & (x << 2) & (x << 3) & (x << 4);
  return r ? top(r) - 1 : -1;
}

// Scores the best five cards out of any number. A bigger number is a better hand.
// The hand's category sits above bit 20: 0 high card ... 8 straight flush.
export function score(cards, n = cards.length) {
  let a = 0, b = 0, c = 0, d = 0;
  for (let i = 0; i < n; i++) {
    const bit = 1 << (cards[i] >> 2);
    switch (cards[i] & 3) { case 0: a |= bit; break; case 1: b |= bit; break; case 2: c |= bit; break; default: d |= bit; }
  }
  const all = a | b | c | d;
  let fl = 0;
  if (n >= 5) fl = bits(a) >= 5 ? a : bits(b) >= 5 ? b : bits(c) >= 5 ? c : bits(d) >= 5 ? d : 0;
  if (fl) { const s = straight(fl); if (s >= 0) return 8 << 20 | s; }
  const four = a & b & c & d;
  if (four) { const q = top(four); const k = all & ~(1 << q); return 7 << 20 | q << 4 | (k ? top(k) : 0); }
  const three = (a & b & c) | (a & b & d) | (a & c & d) | (b & c & d);
  const two = (a & b) | (a & c) | (a & d) | (b & c) | (b & d) | (c & d);
  if (three) {
    const t = top(three), p = two & ~(1 << t);
    if (p) return 6 << 20 | t << 4 | top(p);
  }
  if (fl) return 5 << 20 | keep(fl, 5);
  const s = straight(all);
  if (s >= 0) return 4 << 20 | s;
  if (three) { const t = top(three); return 3 << 20 | t << 13 | keep(all & ~(1 << t), 2); }
  if (two) {
    const p = top(two), q = two & ~(1 << p);
    if (q) {
      const r = top(q), k = all & ~(1 << p) & ~(1 << r);
      return 2 << 20 | p << 8 | r << 4 | (k ? top(k) : 0);
    }
    return 1 << 20 | p << 13 | keep(all & ~(1 << p), 3);
  }
  return keep(all, 5);
}

export const category = (s) => s >> 20;

export function handName(s) {
  const v = s & 0xfffff;
  switch (s >> 20) {
    case 8: return v === 12 ? 'Royal flush' : `Straight flush, ${ONE[v]} high`;
    case 7: return `Four ${MANY[v >> 4]}`;
    case 6: return `Full house, ${MANY[v >> 4]} over ${MANY[v & 15]}`;
    case 5: return `Flush, ${ONE[top(v)]} high`;
    case 4: return `Straight, ${ONE[v]} high`;
    case 3: return `Three ${MANY[v >> 13]}`;
    case 2: return `Two pair, ${MANY[v >> 8]} and ${MANY[v >> 4 & 15]}`;
    case 1: return `Pair of ${MANY[v >> 13]}`;
    default: return `${ONE[top(v)][0].toUpperCase()}${ONE[top(v)].slice(1)} high`;
  }
}

// The five cards that make the hand, for highlighting.
export function bestFive(cards) {
  if (cards.length <= 5) return cards.slice();
  let best = -1, pick = null;
  const n = cards.length, h = [];
  (function go(i) {
    if (h.length === 5) { const s = score(h); if (s > best) { best = s; pick = h.slice(); } return; }
    if (n - i < 5 - h.length) return;
    h.push(cards[i]); go(i + 1); h.pop(); go(i + 1);
  })(0);
  return pick;
}

// Index 0..168 of a starting hand: suited above the diagonal, offsuit below.
export function holeIndex(a, b) {
  let hi = a >> 2, lo = b >> 2;
  if (hi < lo) { const t = hi; hi = lo; lo = t; }
  return (a & 3) === (b & 3) ? hi * 13 + lo : lo * 13 + hi;
}
