// Builds public/pipe-bloom/levels.js. For every level it grows a random maze over the board, takes the maze's path
// from the tap to the flower bed as the designed route, fills the rest with random pipes (so most boards have more
// than one route), adds that level's obstacles, scrambles the rotations and asks the solver for the fewest taps.
// It keeps the board whose par sits highest inside the level's range. Seeded, so it is repeatable.
// Usage: node scripts/gen-pipe-bloom.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'pipe-bloom');
new Function(readFileSync(join(dir, 'engine.js'), 'utf8'))();
const E = globalThis.PipeEngine;
const CHECK = process.argv.includes('--check');

// w x h, ends ('lr' left to right, 'tb' top to bottom, 'lb', 'tr', 'll' same side...), obstacles, par range
// obstacle keys: rock, bolt, crack, one (one-way), ice (frozen), gear: [group sizes]
const PLAN = [
  { n: 'First Drops', w: 3, h: 3, ends: ['lr'], ob: {}, par: [2, 3], tip: 'Tap a pipe to turn it. Join the tap to the flower bed and the water does the rest.' },
  { n: 'Garden Hose', w: 4, h: 4, ends: ['lr'], ob: {}, par: [3, 5] },
  { n: 'Morning Dew', w: 4, h: 5, ends: ['tb', 'lr'], ob: {}, par: [4, 6], tip: 'You do not need every pipe. Find the route with the fewest taps for 3 stars.' },
  { n: 'Pebble Path', w: 5, h: 5, ends: ['lr', 'lb'], ob: { rock: 2 }, par: [5, 7], tip: 'Rocks block the way. Pipe around them.' },
  { n: 'Puddles', w: 5, h: 5, ends: ['tb', 'lr'], ob: { rock: 3 }, par: [6, 8] },
  { n: 'Seed Rows', w: 5, h: 6, ends: ['lr', 'tr'], ob: { rock: 3 }, par: [7, 9] },
  { n: 'Watering Can', w: 5, h: 6, ends: ['tb', 'lb'], ob: { rock: 4 }, par: [7, 10] },
  { n: 'Bolted Down', w: 5, h: 6, ends: ['lr'], ob: { bolt: 3, rock: 2 }, par: [7, 10], tip: 'Pipes with gold bolts are stuck. Build your route around them.' },
  { n: 'Tool Shed', w: 6, h: 6, ends: ['lr', 'tb'], ob: { bolt: 3, rock: 3 }, par: [8, 11] },
  { n: 'Sunflower', w: 6, h: 6, ends: ['lb', 'tr'], ob: { bolt: 4, rock: 3 }, par: [9, 12] },
  { n: 'Two Ways', w: 6, h: 7, ends: ['lr', 'tb'], ob: { bolt: 3, rock: 4 }, par: [9, 13], tip: 'Most gardens have more than one route. The shortest one is not always the obvious one.' },
  { n: 'Greenhouse', w: 6, h: 7, ends: ['tb', 'lb'], ob: { bolt: 4, rock: 4 }, par: [10, 14] },
  { n: 'Crackle', w: 5, h: 6, ends: ['lr'], ob: { crack: 3, rock: 1 }, par: [7, 10], tip: 'Cracked pipes burst when water reaches them. Keep the water away from the cracks.' },
  { n: 'Leaky Bucket', w: 6, h: 6, ends: ['tb', 'lr'], ob: { crack: 4, rock: 2 }, par: [8, 12] },
  { n: 'Old Plumbing', w: 6, h: 7, ends: ['lb', 'tr'], ob: { crack: 4, bolt: 3, rock: 2 }, par: [10, 13] },
  { n: 'Drizzle', w: 6, h: 7, ends: ['lr', 'tb'], ob: { crack: 5, rock: 3 }, par: [10, 14] },
  { n: 'Compost Heap', w: 7, h: 7, ends: ['tb', 'lr'], ob: { crack: 5, bolt: 3, rock: 3 }, par: [11, 15] },
  { n: 'One Way Street', w: 5, h: 6, ends: ['lr'], ob: { one: 3, rock: 2 }, par: [7, 11], tip: 'Arrow pipes let water through in one direction only. Turn the arrow to face the flow.' },
  { n: 'Downstream', w: 6, h: 7, ends: ['tb', 'lb'], ob: { one: 4, rock: 2 }, par: [9, 13] },
  { n: 'Sluice Gate', w: 6, h: 7, ends: ['lr', 'tr'], ob: { one: 4, crack: 3, rock: 2 }, par: [10, 14] },
  { n: 'Mill Race', w: 7, h: 7, ends: ['tb', 'lr'], ob: { one: 4, bolt: 3, rock: 3 }, par: [11, 15] },
  { n: 'Riverbend', w: 7, h: 8, ends: ['lb', 'lr'], ob: { one: 5, crack: 3, rock: 3 }, par: [12, 16] },
  { n: 'Frosty Morning', w: 5, h: 6, ends: ['lr', 'tb'], ob: { ice: 3, rock: 2 }, par: [8, 12], tip: 'Frozen pipes carry no water. The first tap cracks the ice, the next ones turn the pipe.' },
  { n: 'Cold Snap', w: 6, h: 7, ends: ['tb', 'lr'], ob: { ice: 4, rock: 3 }, par: [10, 14] },
  { n: 'Thaw', w: 6, h: 7, ends: ['lb', 'tr'], ob: { ice: 4, crack: 3, rock: 2 }, par: [11, 15] },
  { n: 'Icicles', w: 7, h: 7, ends: ['lr', 'tb'], ob: { ice: 4, one: 3, rock: 3 }, par: [12, 16] },
  { n: 'Winter Garden', w: 7, h: 8, ends: ['tb', 'lb'], ob: { ice: 5, bolt: 3, crack: 3, rock: 2 }, par: [13, 17] },
  { n: 'Gear Works', w: 5, h: 6, ends: ['lr'], ob: { gear: [2], rock: 2 }, par: [7, 11], tip: 'Pipes with the same coloured gear turn together. Tap one and they all turn.' },
  { n: 'Clockwork', w: 6, h: 7, ends: ['tb', 'lr'], ob: { gear: [3], rock: 3 }, par: [9, 13] },
  { n: 'Cogs and Sprockets', w: 6, h: 7, ends: ['lb', 'tr'], ob: { gear: [2, 2], rock: 3 }, par: [10, 14] },
  { n: 'Water Wheel', w: 7, h: 7, ends: ['lr', 'tb'], ob: { gear: [3], crack: 3, rock: 3 }, par: [11, 15] },
  { n: 'Gearbox', w: 7, h: 8, ends: ['tb', 'lb'], ob: { gear: [3, 2], bolt: 3, rock: 3 }, par: [12, 16] },
  { n: 'Orchard', w: 7, h: 8, ends: ['lr', 'tr'], ob: { crack: 4, one: 3, ice: 2, rock: 3 }, par: [13, 17] },
  { n: 'Rain Barrel', w: 7, h: 8, ends: ['tb', 'lr'], ob: { bolt: 4, crack: 4, gear: [2], rock: 3 }, par: [13, 18] },
  { n: 'Lily Pads', w: 7, h: 8, ends: ['lb', 'tb'], ob: { one: 4, ice: 3, crack: 3, rock: 3 }, par: [14, 18] },
  { n: 'Topiary', w: 7, h: 8, ends: ['lr', 'tr'], ob: { gear: [3], one: 3, bolt: 3, rock: 3 }, par: [14, 19] },
  { n: 'Fountain Square', w: 7, h: 9, ends: ['tb', 'lr'], ob: { crack: 5, ice: 3, bolt: 3, rock: 3 }, par: [15, 19] },
  { n: 'Hedge Maze', w: 7, h: 9, ends: ['ll', 'lb'], ob: { rock: 7, crack: 3, one: 3 }, par: [15, 20] },
  { n: 'Spring Melt', w: 7, h: 9, ends: ['tb', 'lr'], ob: { ice: 5, gear: [2, 2], rock: 3 }, par: [15, 20] },
  { n: 'Rose Arbor', w: 8, h: 8, ends: ['lr', 'tb'], ob: { crack: 5, one: 4, bolt: 3, rock: 4 }, par: [16, 21] },
  { n: 'Irrigation', w: 8, h: 9, ends: ['tb', 'lb'], ob: { gear: [3, 2], crack: 4, ice: 3, rock: 3 }, par: [16, 22] },
  { n: 'Pumphouse', w: 8, h: 9, ends: ['lr', 'tr'], ob: { one: 5, ice: 4, bolt: 3, rock: 4 }, par: [17, 22] },
  { n: 'Monsoon', w: 8, h: 9, ends: ['tb', 'll'], ob: { crack: 6, one: 4, gear: [3], rock: 4 }, par: [17, 23] },
  { n: 'Bamboo Grove', w: 8, h: 9, ends: ['lr', 'lb'], ob: { ice: 5, crack: 5, bolt: 4, rock: 4 }, par: [18, 23] },
  { n: 'Koi Pond', w: 8, h: 9, ends: ['tb', 'tr'], ob: { gear: [3, 3], one: 4, crack: 4, rock: 3 }, par: [18, 24] },
  { n: 'Grand Canal', w: 8, h: 10, ends: ['tb', 'lr'], ob: { one: 5, ice: 4, crack: 5, bolt: 3, rock: 4 }, par: [19, 25] },
  { n: 'Labyrinth', w: 8, h: 10, ends: ['ll', 'tb'], ob: { rock: 8, crack: 5, gear: [3], ice: 3 }, par: [19, 25] },
  { n: 'Floodgate', w: 8, h: 10, ends: ['lr', 'lb'], ob: { gear: [3, 2], one: 5, ice: 4, crack: 4, rock: 4 }, par: [20, 26] },
  { n: 'Botanical', w: 8, h: 10, ends: ['tb', 'tr'], ob: { crack: 6, ice: 5, one: 5, bolt: 4, rock: 4 }, par: [21, 27] },
  { n: 'Full Bloom', w: 8, h: 10, ends: ['tb', 'lr'], ob: { gear: [3, 3], crack: 6, one: 5, ice: 4, bolt: 3, rock: 4 }, par: [22, 28] },
];

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// IN / OUT positions for an end style: [r, c, side]
function ends(kind, w, h, R) {
  const ri = (n) => Math.floor(R() * n);
  switch (kind) {
    case 'lr': return [[ri(h), 0, 3], [ri(h), w - 1, 1]];
    case 'tb': return [[0, ri(w), 0], [h - 1, ri(w), 2]];
    case 'lb': return [[ri(Math.ceil(h / 2)), 0, 3], [h - 1, Math.floor(w / 2) + ri(Math.ceil(w / 2)), 2]];
    case 'tr': return [[0, ri(Math.ceil(w / 2)), 0], [Math.floor(h / 2) + ri(Math.ceil(h / 2)), w - 1, 1]];
    case 'll': { const a = ri(Math.max(1, Math.floor(h / 3))); return [[a, 0, 3], [h - 1 - ri(Math.max(1, Math.floor(h / 3))), 0, 3]]; }
  }
}

const TYPES_FOR = (m) => { // a pipe type and rotation whose mask equals m, for 2-opening masks
  for (const t of ['I', 'L']) for (let r = 0; r < 4; r++) if (E.rotMask(E.BASE[t], r) === m) return [t, r];
  for (const t of ['T', 'X']) for (let r = 0; r < 4; r++) if (E.rotMask(E.BASE[t], r) === m) return [t, r];
  return null;
};

function build(P, R) {
  const { w, h } = P;
  const N = w * h;
  const ob = P.ob;
  const [inn, out] = ends(P.ends[Math.floor(R() * P.ends.length)], w, h, R);
  const inI = inn[0] * w + inn[1], outI = out[0] * w + out[1];
  if (inI === outI) return null;
  // rocks first, never on the ends
  const rock = new Uint8Array(N);
  for (let k = 0, tries = 0; k < (ob.rock || 0) && tries < 200; tries++) {
    const i = Math.floor(R() * N);
    if (i === inI || i === outI || rock[i]) continue;
    rock[i] = 1; k++;
  }
  // random-DFS maze over free cells, then the tree path from in to out
  const parent = new Int32Array(N).fill(-2);
  const stack = [inI]; parent[inI] = -1;
  while (stack.length) {
    const i = stack[stack.length - 1];
    const r = (i / w) | 0, c = i % w;
    const nb = [];
    for (let s = 0; s < 4; s++) {
      const nr = r + E.DR[s], nc = c + E.DC[s];
      if (nr < 0 || nc < 0 || nr >= h || nc >= w) continue;
      const j = nr * w + nc;
      if (rock[j] || parent[j] !== -2) continue;
      nb.push(j);
    }
    if (!nb.length) { stack.pop(); continue; }
    const j = nb[Math.floor(R() * nb.length)];
    parent[j] = i; stack.push(j);
  }
  if (parent[outI] === -2) return null;
  const path = [];
  for (let i = outI; i !== -1; i = parent[i]) path.unshift(i);
  const minLen = Math.round((w + h) * 0.9);
  if (path.length < minLen) return null;
  const sideTo = (a, b) => { const dr = ((b / w) | 0) - ((a / w) | 0), dc = (b % w) - (a % w); return dr === -1 ? 0 : dc === 1 ? 1 : dr === 1 ? 2 : 3; };
  const cells = Array.from({ length: N }, () => ({ t: '.', rot: 0, mods: '' }));
  const onPath = new Uint8Array(N);
  const entry = new Int8Array(N), exit = new Int8Array(N);
  path.forEach((i, k) => {
    onPath[i] = 1;
    const sIn = k === 0 ? inn[2] : E.opp(sideTo(path[k - 1], i));
    const sOut = k === path.length - 1 ? out[2] : sideTo(i, path[k + 1]);
    entry[i] = sIn; exit[i] = sOut;
    let m = (1 << sIn) | (1 << sOut);
    // sometimes a tee or cross on the route: more ways through, and more ways to leak
    const up = R();
    if (up < 0.14) { const extra = [0, 1, 2, 3].filter((s) => !((m >> s) & 1)); m |= 1 << extra[Math.floor(R() * extra.length)]; }
    else if (up < 0.17) m = 15;
    const [t, rot] = TYPES_FOR(m);
    cells[i] = { t, rot, mods: '' };
  });
  const bag = ['L', 'L', 'L', 'L', 'I', 'I', 'I', 'T', 'T', 'T', 'X'];
  for (let i = 0; i < N; i++) {
    if (onPath[i]) continue;
    if (rock[i]) { cells[i] = { t: '#', rot: 0, mods: '' }; continue; }
    if (R() < 0.05) { cells[i] = { t: '.', rot: 0, mods: '' }; continue; }
    cells[i] = { t: bag[Math.floor(R() * bag.length)], rot: Math.floor(R() * 4), mods: '' };
  }
  const isPipe = (i) => 'ILTXO'.includes(cells[i].t);
  const plain = (i) => isPipe(i) && !cells[i].mods;
  const pick = (pred) => { const c = []; for (let i = 0; i < N; i++) if (pred(i)) c.push(i); return c.length ? c[Math.floor(R() * c.length)] : -1; };
  const adjPath = (i) => { const r = (i / w) | 0, c = i % w; for (let s = 0; s < 4; s++) { const nr = r + E.DR[s], nc = c + E.DC[s]; if (nr >= 0 && nc >= 0 && nr < h && nc < w && onPath[nr * w + nc]) return true; } return false; };

  // one-way: straight route cells first
  for (let k = 0; k < (ob.one || 0); k++) {
    let i = pick((j) => onPath[j] && plain(j) && cells[j].t === 'I' && R() < 0.75);
    if (i >= 0) { cells[i] = { t: 'O', rot: exit[i], mods: '' }; continue; }
    i = pick((j) => !onPath[j] && plain(j));
    if (i >= 0) cells[i] = { t: 'O', rot: Math.floor(R() * 4), mods: '' };
  }
  // bolted: half on the route (already right), half off it
  for (let k = 0; k < (ob.bolt || 0); k++) {
    const i = pick((j) => plain(j) && (k % 2 === 0 ? onPath[j] : !onPath[j]));
    if (i >= 0) cells[i].mods = 'b';
  }
  // cracked: off the route, next to it if possible
  for (let k = 0; k < (ob.crack || 0); k++) {
    let i = pick((j) => !onPath[j] && plain(j) && adjPath(j));
    if (i < 0) i = pick((j) => !onPath[j] && plain(j));
    if (i >= 0) cells[i].mods = 'c';
  }
  // frozen: mostly on the route
  for (let k = 0; k < (ob.ice || 0); k++) {
    const i = pick((j) => plain(j) && cells[j].t !== 'X' && (k % 3 === 2 ? !onPath[j] : onPath[j]));
    if (i >= 0) cells[i].mods = 'f';
  }
  // gear groups: one member on the route, the rest anywhere
  (ob.gear || []).forEach((size, g) => {
    for (let k = 0; k < size; k++) {
      const i = pick((j) => plain(j) && cells[j].t !== 'X' && (k === 0 ? onPath[j] : R() < 0.5 || !onPath[j]));
      if (i >= 0) cells[i].mods = 'g' + g;
    }
  });
  // drop gear groups that ended up with one member
  for (const g of (ob.gear || []).keys()) {
    const mem = cells.filter((c) => c.mods === 'g' + g);
    if (mem.length < 2) mem.forEach((c) => { c.mods = ''; });
  }
  // scramble
  const gearDelta = (ob.gear || []).map(() => 1 + Math.floor(R() * 3));
  for (let i = 0; i < N; i++) {
    const c = cells[i];
    if (!isPipe(i) || c.mods === 'b') continue;
    const g = c.mods.match(/g(\d)/);
    if (g) c.rot = (c.rot + 4 - gearDelta[+g[1]]) & 3;
    else c.rot = Math.floor(R() * 4);
  }
  const board = [];
  for (let r = 0; r < h; r++) {
    const row = [];
    for (let c = 0; c < w; c++) { const x = cells[r * w + c]; row.push('ILTXO'.includes(x.t) ? x.t + x.rot + x.mods : x.t); }
    board.push(row.join(' '));
  }
  return { board, in: inn, out };
}

function rate(level) {
  const G = E.parse(level), st = E.init(G);
  if (E.flood(G, st).win) return null;
  const r = E.solve(G, st, 600000);
  if (!r.plan || !r.exhausted) return null;
  return r.cost;
}

if (CHECK) {
  new Function(readFileSync(join(dir, 'levels.js'), 'utf8'))();
  let bad = 0;
  globalThis.PIPE_LEVELS.forEach((L, k) => {
    const G = E.parse(L), st = E.init(G);
    const r = E.solve(G, st, 2000000);
    // play the plan to be sure it waters the bed
    let s = st;
    for (let g = 0; g < G.gears.length; g++) for (let t = 0; t < r.gearTurns[g]; t++) s = E.tap(G, s, G.gears[g].find((j) => !s.ice[j])).st;
    for (const p of r.plan) { while (s.ice[p.i] || s.rot[p.i] !== p.rot) s = E.tap(G, s, p.i).st; }
    const ok = E.flood(G, s).win && r.cost === L.par && !E.flood(G, st).win;
    if (!ok) bad++;
    console.log(`${String(k + 1).padStart(2)} ${L.name.padEnd(20)} ${G.W}x${G.H} par ${L.par} solver ${r.cost} ${ok ? 'ok' : 'BAD'}`);
  });
  console.log(bad ? `${bad} bad levels` : 'all levels ok');
  process.exit(bad ? 1 : 0);
}

const out = [];
PLAN.forEach((P, k) => {
  const R = rng(9001 + k * 7919);
  let best = null, bestScore = -Infinity;
  for (let a = 0; a < 400; a++) {
    const lv = build(P, R);
    if (!lv) continue;
    const cost = rate({ ...lv, name: P.n });
    if (cost === null || cost < P.par[0]) continue;
    const score = cost <= P.par[1] ? cost : P.par[1] - (cost - P.par[1]) * 2;
    if (score > bestScore) { bestScore = score; best = { ...lv, par: cost }; }
    if (cost === P.par[1]) break;
  }
  if (!best) { console.error(`level ${k + 1} ${P.n}: nothing found`); process.exit(1); }
  const L = { name: P.n, board: best.board, in: best.in, out: best.out, par: best.par };
  if (P.tip) L.tip = P.tip;
  out.push(L);
  console.log(`${String(k + 1).padStart(2)} ${P.n.padEnd(20)} ${P.w}x${P.h} par ${best.par} [${P.par}]`);
});
writeFileSync(join(dir, 'levels.js'),
  '/* Pipe Bloom levels, generated by scripts/gen-pipe-bloom.mjs: do not edit by hand. Board key in engine.js. */\n' +
  'globalThis.PIPE_LEVELS = [\n' + out.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n];\n');
console.log(`wrote ${out.length} levels`);
