// Level layouts, the slide rules, the generator and the solver. No drawing here.
// Grid characters: '#' wall, '.' floor, 'o' stud pad, 'S' start.

export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIR_LIST = Object.keys(DIRS);

const HAND = {
  1: ['S....', '.###.', '.###.', '.....'],
  2: ['#.....', '#.###.', '#.###.', 'S.###.', '#####.'],
  3: ['....#', '.#...', '.#...', '.#...', '.#...', 'S....'],
  4: ['...#..', '.#....', '.#....', '.#....', '......', '##..#.', 'S...#.'],
  10: [
    '###.#####',
    '###...#..',
    '###.#....',
    '##.......',
    '#..#...#.',
    '..#.##..#',
    '..#...#..',
    '.....##..',
    '.....#.o.',
    '...#o...#',
    '..o......',
    'S........',
  ],
};

export function parse(rows) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const wall = new Uint8Array(w * h).fill(1), pad = new Uint8Array(w * h);
  let start = 0;
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    const i = y * w + x;
    if (c !== '#') wall[i] = 0;
    if (c === 'o') pad[i] = 1;
    if (c === 'S') start = i;
  }));
  return { w, h, wall, pad, start, key: -1 };
}

// Cells the ball passes when pushed from `from`, ending where it stops.
// A stud pad catches the ball only after a run-up of two cells or more.
export function slide(L, from, dir) {
  const [dx, dy] = DIRS[dir], out = [];
  let x = from % L.w, y = (from / L.w) | 0;
  for (;;) {
    x += dx; y += dy;
    if (x < 0 || y < 0 || x >= L.w || y >= L.h) break;
    const i = y * L.w + x;
    if (L.wall[i]) break;
    out.push(i);
    if (L.pad[i] && out.length >= 2) break;
  }
  return out;
}

// Every stop reachable from the start, what gets painted, and whether the player can get stuck.
export function analyse(L) {
  const seen = new Map([[L.start, null]]), queue = [L.start], back = new Map();
  const painted = new Uint8Array(L.w * L.h);
  painted[L.start] = 1;
  while (queue.length) {
    const p = queue.shift();
    for (const d of DIR_LIST) {
      const path = slide(L, p, d);
      if (!path.length) continue;
      for (const c of path) painted[c] = 1;
      const e = path[path.length - 1];
      if (!back.has(e)) back.set(e, []);
      back.get(e).push(p);
      if (!seen.has(e)) { seen.set(e, 1); queue.push(e); }
    }
  }
  // Once the ball has left the start it may never come back; that is fine as long as every
  // stop can still reach every other one. So check from the first stop after the start.
  const stops = [...seen.keys()];
  const anchor = stops.length > 1 ? stops[stops.length - 1] : L.start;
  const can = new Set([anchor]), q2 = [anchor];
  while (q2.length) for (const p of back.get(q2.shift()) || []) if (!can.has(p)) { can.add(p); q2.push(p); }
  const fromAnchor = new Set([anchor]), q3 = [anchor], reach = new Uint8Array(L.w * L.h);
  reach[L.start] = 1;
  while (q3.length) {
    const p = q3.shift();
    for (const d of DIR_LIST) {
      const path = slide(L, p, d);
      for (const c of path) reach[c] = 1;
      const e = path[path.length - 1];
      if (path.length && !fromAnchor.has(e)) { fromAnchor.add(e); q3.push(e); }
    }
  }
  const safe = stops.every(s => can.has(s)) && painted.every((v, i) => v === reach[i]);
  return { painted, safe, stops: stops.length };
}

// Nearest sequence of pushes that paints something new. Null when nothing is left to reach.
export function nextMoves(L, pos, painted) {
  const from = new Map([[pos, null]]), queue = [pos];
  while (queue.length) {
    const p = queue.shift();
    let best = null, gain = 0;
    for (const d of DIR_LIST) {
      const path = slide(L, p, d);
      if (!path.length) continue;
      const g = path.reduce((n, c) => n + !painted[c], 0);
      if (g > gain) { gain = g; best = d; }
      const e = path[path.length - 1];
      if (!from.has(e)) { from.set(e, [p, d]); queue.push(e); }
    }
    if (best) {
      const moves = [best];
      for (let n = from.get(p); n; n = from.get(n[0])) moves.unshift(n[1]);
      return moves;
    }
  }
  return null;
}

// Whole solution, by always taking the nearest useful push.
export function solve(L, pos = L.start, done = null, limit = 400) {
  const painted = done ? Uint8Array.from(done) : new Uint8Array(L.w * L.h);
  painted[pos] = 1;
  const all = [];
  while (all.length < limit) {
    if (L.wall.every((w, i) => w || painted[i])) return all;
    const m = nextMoves(L, pos, painted);
    if (!m) return null;
    for (const d of m) {
      const path = slide(L, pos, d);
      for (const c of path) painted[c] = 1;
      pos = path[path.length - 1];
      all.push(d);
    }
  }
  return null;
}

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Open rooms with notched edges and scattered blocks.
function openRoom(R, w, h, pads) {
  const wall = new Uint8Array(w * h), pad = new Uint8Array(w * h);
  const int = n => Math.floor(R() * n);
  for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    if (R() < 0.45) continue;
    let depth = 1 + int(Math.ceil(w / 2.4));
    for (let y = 0; y < h / 2.4 && depth > 0; y++) {
      for (let x = 0; x < depth; x++) wall[(cy ? h - 1 - y : y) * w + (cx ? w - 1 - x : x)] = 1;
      depth -= int(3);
    }
  }
  for (let n = 1 + int(3); n--;) {
    const side = int(4), a = int(side < 2 ? w : h);
    wall[side === 0 ? a : side === 1 ? (h - 1) * w + a : side === 2 ? a * w : a * w + w - 1] = 1;
  }
  for (let n = Math.round(w * h * (0.05 + R() * 0.06)); n--;) {
    let x = int(w), y = int(h), len = 1 + int(3);
    const v = R() < 0.5;
    while (len-- && x < w && y < h) { wall[y * w + x] = 1; if (v) y++; else x++; }
  }
  for (let n = pads; n--;) pad[int(w * h)] = 1;
  return { w, h, wall, pad };
}

// Narrow winding corridors.
function corridors(R, w, h, pads) {
  const wall = new Uint8Array(w * h).fill(1), keep = new Uint8Array(w * h), pad = new Uint8Array(w * h);
  let x = Math.floor(R() * w), y = h - 1;
  wall[y * w + x] = 0;
  for (let n = 0, fails = 0; n < w + h && fails < 60;) {
    const [dx, dy] = DIRS[DIR_LIST[Math.floor(R() * 4)]], len = 2 + Math.floor(R() * Math.max(w, h) * 0.8);
    const cells = [];
    let ok = true;
    for (let k = 1; k <= len; k++) {
      const a = x + dx * k, b = y + dy * k;
      if (a < 0 || b < 0 || a >= w || b >= h || keep[b * w + a]) { ok = false; break; }
      cells.push(b * w + a);
    }
    const a = x + dx * (len + 1), b = y + dy * (len + 1), inside = a >= 0 && b >= 0 && a < w && b < h;
    if (!ok || (inside && !wall[b * w + a])) { fails++; continue; }
    if (inside) keep[b * w + a] = 1;
    for (const c of cells) wall[c] = 0;
    x += dx * len; y += dy * len; n++; fails = 0;
  }
  for (let n = pads; n--;) pad[Math.floor(R() * w * h)] = 1;
  return { w, h, wall, pad };
}

function trim(L) {
  let x0 = L.w, x1 = -1, y0 = L.h, y1 = -1;
  L.wall.forEach((v, i) => {
    if (v) return;
    const x = i % L.w, y = (i / L.w) | 0;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  });
  const w = x1 - x0 + 1, h = y1 - y0 + 1, wall = new Uint8Array(w * h), pad = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y + y0) * L.w + x + x0;
    wall[y * w + x] = L.wall[i]; pad[y * w + x] = L.wall[i] ? 0 : L.pad[i];
  }
  return { w, h, wall, pad, start: ((L.start / L.w | 0) - y0) * w + (L.start % L.w) - x0, key: -1 };
}

const cache = new Map();
export function getLevel(n) {
  if (cache.has(n)) return cache.get(n);
  const L = HAND[n] ? parse(HAND[n]) : generate(n);
  L.moves = solve(L).length;
  L.floor = L.wall.reduce((a, v) => a + !v, 0);
  if (n % 3 === 2) {
    const R = rng(n + 9001), free = [];
    L.wall.forEach((v, i) => { if (!v && !L.pad[i] && i !== L.start) free.push(i); });
    L.key = free[Math.floor(R() * free.length)];
  }
  cache.set(n, L);
  return L;
}

function generate(n) {
  const R = rng(n), hard = Math.min(1, n / 60), breather = n % 5 === 1;
  const w = Math.min(9, 6 + Math.round(hard * 3 * R() + hard)), h = Math.min(12, 7 + Math.round(hard * 4 * R() + hard));
  const target = (breather ? 10 : 12 + hard * 22), minFloor = w * h * 0.42;
  let best = null, bestScore = 1e9;
  for (let k = 0; k < 90; k++) {
    const pads = n < 8 ? 0 : Math.floor(R() * 4);
    const G = (n % 3 === 0 ? corridors : openRoom)(R, w, h, pads);
    const open = [];
    G.wall.forEach((v, i) => { if (!v) open.push(i); });
    if (!open.length) continue;
    G.start = open.reduce((a, b) => ((b / w | 0) * 2 - b % w > (a / w | 0) * 2 - a % w ? b : a));
    G.pad[G.start] = 0;
    const A = analyse(G);
    if (!A.safe) continue;
    G.wall.forEach((v, i) => { if (!A.painted[i]) G.wall[i] = 1; });
    const floor = A.painted.reduce((a, v) => a + v, 0);
    if (floor < minFloor * (n % 3 === 0 ? 0.75 : 1)) continue;
    const s = solve(G);
    if (!s) continue;
    const score = Math.abs(s.length - target) - G.pad.reduce((a, v, i) => a + (v && !G.wall[i]), 0);
    if (score < bestScore) { bestScore = score; best = trim(G); }
    if (score <= 0) break;
  }
  return best || parse(HAND[4]);
}
