/**
 * Builds public/sprout-splash/levels.js. Each level is laid out from a seed, then a checker
 * finds a downhill dig path from the water to the sprout around every hazard, digs it in the
 * real simulation and lets the water run. A level is kept only if that path waters the sprout
 * and reaches all three flowers; the amount of water the sprout needs is set from that run.
 *   node scripts/gen-sprout-levels.mjs
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const E = require('../public/sprout-splash/engine.js');
const { COLS, ROWS } = E;

const NAMES = [
  'First Sip', 'Side Step', 'Stone Shelf', 'Detour', 'Two Puddles', 'Zigzag', 'Mossy Bank', 'Green Thief', 'Rocky Road', 'Moss Maze',
  'Bad Ooze', 'Steer Clear', 'Toxic Neighbours', 'Narrow Escape', 'Garden Gate', 'Hold the Line', 'Double Gate', 'Lock Step', 'Hot Spot', 'Steam Room',
  'Fire and Rain', 'Magma Maze', 'Everything Grows', 'Ooze and Embers', 'Gatekeeper', 'Deep Roots', 'Underworld', 'Long Way Down', 'Last Drop', 'Bloom',
];

function plan(L, rand) {
  const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
  return {
    rocks: L === 1 ? 0 : Math.min(9, 1 + Math.floor(L / 3) + ri(0, 1)),
    pools: L >= 5 && (L === 5 || rand() < 0.45) ? 2 : 1,
    caves: L >= 4 ? (L >= 12 ? ri(1, 2) : 1) : 0,
    moss: L >= 7 && L <= 10 ? ri(1, 2) : L >= 23 ? ri(1, 2) : L > 10 && rand() < 0.3 ? 1 : 0,
    poison: L >= 11 && L <= 14 ? (L >= 13 ? 2 : 1) : L >= 23 ? ri(1, 2) : L > 14 && rand() < 0.4 ? 1 : 0,
    gates: L >= 15 && L <= 18 ? (L >= 17 ? 2 : 1) : L >= 25 ? ri(1, 2) : L >= 19 && rand() < 0.4 ? 1 : 0,
    lava: L >= 19 && L <= 22 ? (L >= 21 ? 2 : 1) : L >= 24 ? ri(1, 2) : 0,
    ratio: Math.min(0.8, 0.5 + L * 0.011),
    noise: 1 + L * 0.08,
  };
}

function build(L, seed) {
  const rand = E.rng(seed * 7919 + L * 104729);
  const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const p = plan(L, rand);
  const g = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => (x === 0 || x === COLS - 1 || y === ROWS - 1 ? 'R' : '#')));
  const res = Array.from({ length: ROWS }, () => new Array(COLS).fill(false));
  const reserve = (x0, y0, x1, y1, m) => {
    for (let y = y0 - m; y <= y1 + m; y++) for (let x = x0 - m; x <= x1 + m; x++) if (y >= 0 && x >= 0 && y < ROWS && x < COLS) res[y][x] = true;
  };
  const free = (x0, y0, x1, y1, m) => {
    if (x0 < 1 || x1 > COLS - 2 || y0 < 1 || y1 > 33) return false;
    for (let y = y0 - m; y <= y1 + m; y++) for (let x = x0 - m; x <= x1 + m; x++) if (y >= 0 && x >= 0 && y < ROWS && x < COLS && res[y][x]) return false;
    return true;
  };
  const fill = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };

  // the sprout's pot: a funnel two characters wide in a rock cup
  const tx = L === 1 ? 11 : ri(3, 19);
  fill(tx - 2, 33, tx + 3, 34, 'R');
  g[32][tx - 1] = 'R'; g[32][tx + 2] = 'R';
  g[32][tx] = 'T'; g[32][tx + 1] = 'T';
  reserve(tx - 2, 30, tx + 3, 34, 0);

  // water pools near the top
  const pools = [];
  for (let k = 0; k < p.pools; k++) {
    for (let tries = 0; tries < 60; tries++) {
      const pw = p.pools === 2 ? ri(4, 6) : ri(5, 8), ph = ri(3, 4);
      const px = L === 1 ? 9 : ri(1, COLS - 1 - pw), py = ri(1, 4);
      if (!free(px, py, px + pw - 1, py + ph - 1, 1)) continue;
      fill(px, py, px + pw - 1, py + ph - 1, 'W');
      g[py + ph - 1][px] = '#'; g[py + ph - 1][px + pw - 1] = '#';
      reserve(px, py, px + pw - 1, py + ph - 1, 1);
      pools.push({ x0: px, y0: py, x1: px + pw - 1, y1: py + ph - 1 });
      break;
    }
  }
  if (pools.length !== p.pools) return null;
  const P = pools[0];
  const line = (t) => [Math.round((P.x0 + P.x1) / 2 + (tx + 0.5 - (P.x0 + P.x1) / 2) * t), Math.round(P.y1 + (31 - P.y1) * t)];

  // gate shelves: a rock band right across with a gate in it
  const gates = [];
  for (let k = 0; k < p.gates; k++) {
    for (let tries = 0; tries < 60; tries++) {
      const r = ri(P.y1 + 3, 28), gw = ri(2, 3), gx = ri(2, COLS - 3 - gw);
      let ok = true;
      for (let x = 1; x <= COLS - 2; x++) if (res[r][x] || res[r - 1][x] || res[r + 1][x]) ok = false;
      if (!ok) continue;
      fill(1, r, COLS - 2, r, 'R');
      fill(gx, r, gx + gw - 1, r, 'G');
      reserve(1, r, COLS - 2, r, 1);
      gates.push(r);
      break;
    }
  }
  if (gates.length !== p.gates) return null;

  // hazards: the first of each lands near the straight line from water to sprout, to force a detour
  const place = (ch, n, sizes, nearLine) => {
    for (let k = 0; k < n; k++) {
      let done = false;
      for (let tries = 0; tries < 120 && !done; tries++) {
        const [w, h] = sizes[ri(0, sizes.length - 1)];
        let x, y;
        if (nearLine && k === 0 && tries < 60) {
          const [lx, ly] = line(0.3 + rand() * 0.45);
          x = lx - Math.floor(w / 2) + ri(-2, 2); y = ly - Math.floor(h / 2) + ri(-1, 1);
        } else { x = ri(1, COLS - 1 - w); y = ri(P.y1 + 2, 30 - h); }
        if (!free(x, y, x + w - 1, y + h - 1, 1)) continue;
        fill(x, y, x + w - 1, y + h - 1, ch);
        reserve(x, y, x + w - 1, y + h - 1, ch === 'R' ? 0 : 1);
        done = true;
      }
      if (!done) return false;
    }
    return true;
  };
  if (!place('P', p.poison, [[3, 2], [4, 2], [3, 3], [5, 2]], true)) return null;
  if (!place('L', p.lava, [[3, 2], [4, 2], [2, 2], [5, 2]], true)) return null;
  if (!place('M', p.moss, [[2, 2], [3, 2], [2, 3]], true)) return null;
  if (!place('.', p.caves, [[3, 2], [2, 3], [4, 3]], false)) return null;
  if (!place('R', p.rocks, [[5, 1], [7, 1], [9, 1], [1, 4], [1, 5], [3, 2], [6, 1], [2, 2]], true)) return null;

  // blocked for the path: solids, hazards and one character around hazards and caves
  const blocked = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => 'RMPL.'.includes(g[y][x])));
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (!'MPL.'.includes(g[y][x])) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && xx >= 0 && yy < ROWS && xx < COLS) blocked[yy][xx] = true;
    }
  }
  // keep dug paths off pools other than at their floor, so water leaves from the bottom
  const noise = Array.from({ length: ROWS * COLS }, () => rand() * p.noise);

  // downhill-only search (no moving up) from a pool to the funnel
  const route = (pool) => {
    const dist = new Float64Array(ROWS * COLS).fill(Infinity), prev = new Int32Array(ROWS * COLS).fill(-1);
    const q = [];
    for (let x = pool.x0; x <= pool.x1; x++) { const i = pool.y1 * COLS + x; if (g[pool.y1][x] === 'W') { dist[i] = 0; q.push(i); } }
    for (let x = pool.x0; x <= pool.x1; x++) for (let y = pool.y0; y < pool.y1; y++) { const i = y * COLS + x; dist[i] = 0; q.push(i); }
    // Dijkstra over a small grid: a plain sorted queue is fine
    const done = new Uint8Array(ROWS * COLS);
    while (q.length) {
      let bi = 0;
      for (let k = 1; k < q.length; k++) if (dist[q[k]] < dist[q[bi]]) bi = k;
      const i = q[bi]; q[bi] = q[q.length - 1]; q.pop();
      if (done[i]) continue;
      done[i] = 1;
      const x = i % COLS, y = (i / COLS) | 0;
      if (g[y][x] === 'T') {
        const path = [];
        for (let c = i; c !== -1; c = prev[c]) path.push(c);
        return path.reverse();
      }
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 1 || nx > COLS - 2 || ny > ROWS - 2) continue;
        const ch = g[ny][nx];
        if (ch !== 'T' && (blocked[ny][nx] || ch === 'W')) continue;
        const j = ny * COLS + nx;
        const c = dist[i] + 1 + (dx ? 0.6 : 0) + noise[j];
        if (c < dist[j]) { dist[j] = c; prev[j] = i; q.push(j); }
      }
    }
    return null;
  };
  const paths = pools.map(route);
  if (paths.some((x) => !x)) return null;
  const main = paths[0];

  // flowers: on floors where falling water lands and spreads, a little way back from the turn
  const dig = new Set(paths.flat());
  const stars = [];
  const cand = [];
  for (let k = 1; k + 1 < main.length; k++) {
    const a = main[k - 1], b = main[k], c = main[k + 1];
    if (b - a === COLS && Math.abs(c - b) === 1) cand.push([b, b - c]);
  }
  for (let n = cand.length - 1; n > 0; n--) { const m = Math.floor(rand() * (n + 1)); [cand[n], cand[m]] = [cand[m], cand[n]]; }
  for (const [b, d] of cand) {
    if (stars.length === 3) break;
    const x = b % COLS, y = (b / COLS) | 0, len = ri(2, 3);
    const spur = [];
    let ok = true;
    for (let s = 1; s <= len; s++) {
      const xx = x + d * s;
      if (xx < 1 || xx > COLS - 2 || blocked[y][xx] || g[y][xx] !== '#' || dig.has(y * COLS + xx)) { ok = false; break; }
      if (g[y + 1][xx] === '.' || dig.has((y + 1) * COLS + xx)) { ok = false; break; }
      spur.push(y * COLS + xx);
    }
    if (!ok || stars.some(([sx, sy]) => Math.abs(sx - (x + d * len)) + Math.abs(sy - y) < 4)) continue;
    spur.forEach((i) => dig.add(i));
    stars.push([x + d * len, y]);
  }
  // not enough turns: the rest sit on the path itself, spread along it
  for (let k = 1; stars.length < 3 && k <= 6; k++) {
    const c = main[Math.floor((main.length * k) / 7)];
    const x = c % COLS, y = (c / COLS) | 0;
    if (g[y][x] !== '#' || stars.some(([sx, sy]) => Math.abs(sx - x) + Math.abs(sy - y) < 5)) continue;
    stars.push([x, y]);
  }
  if (stars.length < 3) return null;

  const map = g.map((r) => r.join(''));
  const level = { map, stars, need: Infinity };

  // play it: dig the path, open the gates on it, let the water run
  const w = E.create(level, 99);
  for (const i of dig) E.digChar(w, i % COLS, (i / COLS) | 0);
  for (const gt of w.gates) if (gt.chars.some(([x, y]) => dig.has(y * COLS + x))) gt.open = true;
  let last = 0, still = 0;
  for (let s = 0; s < 12000 && still < 700; s++) {
    E.step(w);
    if (w.fill === last) still++; else { still = 0; last = w.fill; }
    if (w.poisoned) return null;
  }
  const got = w.stars.filter((s) => s.got).length;
  if (got < 3 || w.fill < w.water0 * 0.4) return null;
  // without digging, nothing should reach the sprout
  const idle = E.create(level, 5);
  for (const gt of idle.gates) gt.open = true;
  for (let s = 0; s < 1500; s++) E.step(idle);
  if (idle.fill > 0) return null;

  const need = Math.max(40, Math.round(w.fill * p.ratio));
  return { id: L, name: NAMES[L - 1], map, stars, need, water: w.water0, botFill: w.fill, path: paths.flat().length, gates: w.gates.length };
}

const out = [];
for (let L = 1; L <= 30; L++) {
  let lv = null, seed = 1;
  for (; seed < 400 && !lv; seed++) lv = build(L, seed);
  if (!lv) throw new Error(`level ${L}: no valid layout`);
  console.log(String(L).padStart(2), lv.name.padEnd(17), `seed=${seed - 1}`, `water=${lv.water}`, `bot=${lv.botFill}`, `need=${lv.need}`, `path=${lv.path}`, `gates=${lv.gates}`);
  out.push({ id: lv.id, name: lv.name, map: lv.map, stars: lv.stars, need: lv.need });
}
writeFileSync(
  new URL('../public/sprout-splash/levels.js', import.meta.url),
  '/* Generated by scripts/gen-sprout-levels.mjs: every level was watered by a checker digging a path in the real simulation. */\n' +
    'window.SPROUT_LEVELS = [\n' +
    out.map((l) => `  {"id":${l.id},"name":${JSON.stringify(l.name)},"need":${l.need},"stars":${JSON.stringify(l.stars)},"map":[\n${l.map.map((r) => `    "${r}"`).join(',\n')}\n  ]}`).join(',\n') +
    '\n];\n',
);
console.log('wrote', out.length, 'levels');
