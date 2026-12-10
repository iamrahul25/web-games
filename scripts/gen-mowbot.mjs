// Builds public/mowbot/levels.js. For every level it carves many random lawns (a sliding random walk, so the
// paths feel like the mower's own moves), adds that level's hazards, runs a breadth-first search for the fewest
// moves and keeps the hardest board inside the level's move range. Seeded, so it is repeatable.
// Usage: node scripts/gen-mowbot.mjs [--check] [--from N]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'mowbot');
new Function(readFileSync(join(dir, 'engine.js'), 'utf8'))();
const E = globalThis.MowEngine;

// size, walk length, hazards, move range. Hazard keys: saw, pond, tall, mud, spike, arrow, portal, patrol, gate
const PLAN = [
  { n: 'First Cut', w: 7, h: 9, walk: 10, hz: {}, mv: [5, 8], tip: 'Swipe (or use the arrow keys) and Mowbot rolls until something stops it. Mow every patch of grass.' },
  { n: 'Garden Path', w: 7, h: 9, walk: 12, hz: {}, mv: [7, 10] },
  { n: 'Hedge Row', w: 7, h: 10, walk: 14, hz: {}, mv: [8, 12] },
  { n: 'Watch the Blade', w: 7, h: 10, walk: 14, hz: { saw: 1 }, mv: [8, 12], tip: 'Saw blades break Mowbot. Never roll into one.' },
  { n: 'Saw Corner', w: 8, h: 10, walk: 16, hz: { saw: 2 }, mv: [9, 13] },
  { n: 'Lily Pond', w: 8, h: 10, walk: 16, hz: { pond: 1, saw: 1 }, mv: [10, 14], tip: 'Ponds are deep. Mowbot cannot swim.' },
  { n: 'Backyard', w: 8, h: 11, walk: 18, hz: { saw: 2, pond: 1 }, mv: [10, 15] },
  { n: 'Tall Weeds', w: 8, h: 11, walk: 18, hz: { tall: 3, saw: 1 }, mv: [11, 16], tip: 'Tall grass needs two passes. Roll over it twice.' },
  { n: 'Overgrown', w: 8, h: 11, walk: 20, hz: { tall: 4, saw: 2 }, mv: [12, 17] },
  { n: 'Muddy Patch', w: 8, h: 11, walk: 20, hz: { mud: 2, saw: 1 }, mv: [12, 17], tip: 'Mud stops Mowbot dead in its tracks. Use it to stop mid-row.' },
  { n: 'Soggy Lawn', w: 9, h: 11, walk: 20, hz: { mud: 2, tall: 2, pond: 1 }, mv: [12, 18] },
  { n: 'Blade Runner', w: 9, h: 11, walk: 22, hz: { saw: 3, mud: 1, tall: 2 }, mv: [13, 18] },
  { n: 'Spike Strip', w: 8, h: 11, walk: 20, hz: { spike: 2, saw: 1 }, mv: [12, 17], tip: 'Spikes go up and down after every move. Cross while they are down.' },
  { n: 'Tick Tock', w: 9, h: 11, walk: 22, hz: { spike: 3, tall: 2 }, mv: [13, 18] },
  { n: 'Rose Garden', w: 9, h: 12, walk: 22, hz: { spike: 2, saw: 2, mud: 1 }, mv: [14, 19] },
  { n: 'Signposts', w: 8, h: 11, walk: 20, hz: { arrow: 2, saw: 1 }, mv: [12, 17], tip: 'Arrow pads turn Mowbot the way they point.' },
  { n: 'Roundabout', w: 9, h: 11, walk: 22, hz: { arrow: 3, tall: 2, saw: 1 }, mv: [13, 18] },
  { n: 'Detour', w: 9, h: 12, walk: 24, hz: { arrow: 2, spike: 2, mud: 1 }, mv: [14, 20] },
  { n: 'Wormhole', w: 8, h: 11, walk: 20, hz: { portal: 1, saw: 1 }, mv: [12, 17], tip: 'Roll into a portal and pop out of its twin, still rolling.' },
  { n: 'Shortcut', w: 9, h: 11, walk: 22, hz: { portal: 1, tall: 2, saw: 2 }, mv: [13, 19] },
  { n: 'Fairy Ring', w: 9, h: 12, walk: 24, hz: { portal: 2, mud: 1, saw: 1 }, mv: [14, 20] },
  { n: 'Patrol', w: 8, h: 11, walk: 20, hz: { patrol: 1 }, mv: [12, 17], tip: 'Patrol saws move one step after each of your moves. Time your run.' },
  { n: 'Guard Duty', w: 9, h: 11, walk: 22, hz: { patrol: 1, saw: 1, tall: 2 }, mv: [13, 19] },
  { n: 'Night Shift', w: 9, h: 12, walk: 24, hz: { patrol: 2, mud: 1 }, mv: [14, 20] },
  { n: 'Garden Gate', w: 8, h: 11, walk: 20, hz: { gate: 1, saw: 1 }, mv: [12, 18], tip: 'Rolling over the button opens closed gates and closes open ones.' },
  { n: 'Lock and Key', w: 9, h: 11, walk: 22, hz: { gate: 2, tall: 2 }, mv: [13, 19] },
  { n: 'Switchback', w: 9, h: 12, walk: 24, hz: { gate: 2, spike: 2, saw: 1 }, mv: [14, 20] },
  { n: 'Greenhouse', w: 9, h: 12, walk: 24, hz: { saw: 3, tall: 3, mud: 2 }, mv: [15, 21] },
  { n: 'Orchard', w: 9, h: 12, walk: 26, hz: { pond: 2, arrow: 2, tall: 2 }, mv: [15, 21] },
  { n: 'Topiary', w: 9, h: 12, walk: 26, hz: { spike: 3, portal: 1, saw: 1 }, mv: [15, 22] },
  { n: 'Labyrinth', w: 10, h: 12, walk: 28, hz: { saw: 3, mud: 2, tall: 3 }, mv: [16, 22] },
  { n: 'Sprinkler Field', w: 9, h: 12, walk: 20, hz: { pond: 2, patrol: 1, arrow: 1 }, mv: [16, 22] },
  { n: 'Mole Hills', w: 10, h: 12, walk: 20, hz: { mud: 3, spike: 2, tall: 2 }, mv: [16, 23] },
  { n: 'Crossroads', w: 10, h: 12, walk: 20, hz: { arrow: 3, portal: 1, saw: 2 }, mv: [16, 23] },
  { n: 'Iron Gate', w: 10, h: 12, walk: 20, hz: { gate: 2, patrol: 1, tall: 2 }, mv: [16, 23] },
  { n: 'Bramble Maze', w: 10, h: 13, walk: 21, hz: { saw: 4, tall: 4, mud: 1 }, mv: [17, 24] },
  { n: 'Moonlit Lawn', w: 10, h: 13, walk: 21, hz: { spike: 3, patrol: 1, mud: 1 }, mv: [17, 24] },
  { n: 'Hall of Mirrors', w: 10, h: 13, walk: 21, hz: { portal: 2, arrow: 2, saw: 2 }, mv: [17, 25] },
  { n: 'Floodplain', w: 10, h: 13, walk: 21, hz: { pond: 3, gate: 1, tall: 3 }, mv: [17, 25] },
  { n: 'Sawmill', w: 10, h: 13, walk: 22, hz: { saw: 4, patrol: 2, mud: 1 }, mv: [18, 26] },
  { n: 'Clockwork', w: 10, h: 13, walk: 22, hz: { spike: 4, gate: 1, arrow: 1 }, mv: [18, 26] },
  { n: 'Secret Garden', w: 10, h: 13, walk: 22, hz: { portal: 2, gate: 1, tall: 3, saw: 1 }, mv: [18, 26] },
  { n: 'Grand Estate', w: 10, h: 14, walk: 22, hz: { saw: 3, spike: 2, mud: 2, tall: 3 }, mv: [19, 28] },
  { n: 'Royal Hedges', w: 10, h: 14, walk: 22, hz: { patrol: 2, arrow: 2, gate: 1, tall: 2 }, mv: [19, 28] },
  { n: 'Master Mower', w: 10, h: 14, walk: 23, hz: { saw: 3, portal: 1, spike: 2, mud: 1, tall: 3, pond: 1 }, mv: [20, 30] },
];

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DV = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/** A lawn carved by sliding moves: long straight runs, the shape of the mower's own paths. */
function carve(w, h, walk, r) {
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  let y = Math.floor(r() * h), x = Math.floor(r() * w);
  const sy = y, sx = x;
  g[y][x] = '.';
  let last = -1;
  for (let k = 0; k < walk; k++) {
    let d;
    do d = Math.floor(r() * 4); while (d === last || (last >= 0 && (d ^ 1) === last && r() < 0.8));
    last = d;
    const [dy, dx] = DV[d];
    const len = 1 + Math.floor(r() * Math.max(w, h) * 0.7);
    for (let s = 0; s < len; s++) {
      const ny = y + dy, nx = x + dx;
      if (ny < 0 || nx < 0 || ny >= h || nx >= w) break;
      y = ny; x = nx; g[y][x] = '.';
    }
  }
  // an occasional open 2x2 room makes for real choices
  if (r() < 0.6) {
    const fl = [];
    for (let yy = 0; yy < h - 1; yy++) for (let xx = 0; xx < w - 1; xx++) if (g[yy][xx] === '.') fl.push([yy, xx]);
    if (!fl.length) { g[sy][sx] = "S"; return g; }
    const [ry, rx] = fl[Math.floor(r() * fl.length)];
    g[ry][rx] = g[ry + 1][rx] = g[ry][rx + 1] = g[ry + 1][rx + 1] = '.';
  }
  g[sy][sx] = 'S';
  return g;
}

function floorCells(g, filter) {
  const out = [];
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (filter(g[y][x], y, x)) out.push([y, x]);
  return out;
}
const nb = (g, y, x) => DV.filter(([dy, dx]) => g[y + dy] && g[y + dy][x + dx] && g[y + dy][x + dx] !== '#').length;

/** Each hazard is placed on its own and kept only if the lawn can still be mowed. */
function addHazards(g, hz, r) {
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const plain = (gg) => floorCells(gg, (ch) => ch === '.');
  const saws = [];
  const putOne = (gg, ch, pref) => {
    let cand = plain(gg);
    if (pref) { const p = cand.filter(([y, x]) => pref(gg, y, x)); if (p.length) cand = p; }
    if (!cand.length) return false;
    const [y, x] = pick(cand);
    gg[y][x] = typeof ch === 'function' ? ch(gg, y, x) : ch;
    return true;
  };
  const deadEnd = (gg, y, x) => nb(gg, y, x) <= 2;
  const corridor = (gg, y, x) => nb(gg, y, x) === 2;
  const gateSpot = (gg, y, x) => {
    const w = (yy, xx) => (gg[yy]?.[xx] ?? '#') === '#';
    return (!w(y - 1, x) && !w(y + 1, x) && w(y, x - 1) && w(y, x + 1)) || (!w(y, x - 1) && !w(y, x + 1) && w(y - 1, x) && w(y + 1, x));
  };
  const arrowCh = (gg, y, x) => {
    const open = DV.map(([dy, dx], i) => ((gg[y + dy]?.[x + dx] ?? '#') !== '#' ? i : -1)).filter((i) => i >= 0);
    return 'UDLR'[open.length ? pick(open) : Math.floor(r() * 4)];
  };
  const ops = [];
  for (let k = 0; k < (hz.saw || 0); k++) ops.push((gg) => putOne(gg, 'X', deadEnd));
  for (let k = 0; k < (hz.pond || 0); k++) ops.push((gg) => putOne(gg, '~', deadEnd));
  for (let k = 0; k < (hz.mud || 0); k++) ops.push((gg) => putOne(gg, 'm', (g2, y, x) => nb(g2, y, x) >= 2));
  for (let k = 0; k < (hz.tall || 0); k++) ops.push((gg) => putOne(gg, 'T'));
  for (let k = 0; k < (hz.spike || 0); k++) ops.push((gg) => putOne(gg, r() < 0.5 ? '^' : 'v', corridor));
  for (let k = 0; k < (hz.arrow || 0); k++) ops.push((gg) => putOne(gg, arrowCh, (g2, y, x) => nb(g2, y, x) >= 3));
  for (let k = 0; k < (hz.portal || 0); k++) ops.push((gg) => putOne(gg, String(k + 1)) && putOne(gg, String(k + 1)));
  for (let k = 0; k < (hz.gate || 0); k++) ops.push((gg) => putOne(gg, r() < 0.5 ? 'G' : 'g', gateSpot) && (k > 0 || putOne(gg, 'B')));
  for (let k = 0; k < (hz.patrol || 0); k++) ops.push((gg, sw) => {
    const runs = [];
    for (let y = 0; y < gg.length; y++) for (let x = 0; x < gg[0].length; x++) {
      for (const [dy, dx] of [[0, 1], [1, 0]]) {
        const cells = [];
        let yy = y, xx = x;
        while (gg[yy] && gg[yy][xx] === '.' && cells.length < 5) { cells.push([yy, xx]); yy += dy; xx += dx; }
        if (cells.length >= 3) runs.push(cells);
      }
    }
    const taken = new Set(sw.flatMap((s) => s.track.map(([a, b]) => a + ',' + b)));
    const free = runs.filter((rn) => rn.every(([a, b]) => !taken.has(a + ',' + b)));
    if (!free.length) return false;
    const track = pick(free);
    sw.push({ track, at: Math.floor(r() * (2 * (track.length - 1))) });
    return true;
  });
  // shuffle, so no hazard type always gets the best spots
  for (let i = ops.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ops[i], ops[j]] = [ops[j], ops[i]]; }
  let cur = g.map((row) => row.slice()), curSaws = [];
  for (const op of ops) {
    let ok = false;
    for (let t = 0; t < 7 && !ok; t++) {
      const gg = cur.map((row) => row.slice()), sw = curSaws.map((s) => ({ track: s.track, at: s.at }));
      if (!op(gg, sw)) continue;
      const L = { map: gg.map((row) => row.join('')), saws: sw };
      const G = E.parse(L);
      if (sw.some((s) => E.sawCell({ track: s.track.map(([a, b]) => a * G.W + b), at: s.at }, 0) === G.start)) continue;
      if (E.solve(G, E.init(G), 120000).path) { cur = gg; curSaws = sw; ok = true; }
    }
    if (!ok) return null;
  }
  void saws;
  return { g: cur, saws: curSaws };
}

function tryLevel(p, r) {
  const g0 = carve(p.w, p.h, p.walk, r);
  const floor = floorCells(g0, (ch) => ch !== '#').length;
  if (floor < p.w * p.h * 0.32 || floor > p.w * p.h * 0.7) return null;
  // the bare lawn must be solvable before hazards go in
  if (!E.solve(E.parse({ map: g0.map((row) => row.join('')) }), E.init(E.parse({ map: g0.map((row) => row.join('')) })), 120000).path) return null;
  const hz = addHazards(g0, p.hz, r);
  if (!hz) return null;
  const L = { map: hz.g.map((row) => row.join('')), saws: hz.saws };
  const G = E.parse(L);
  const res = E.solve(G, E.init(G), 400000);
  if (!res.path) return null;
  return { L, moves: res.path.length, nodes: res.nodes, path: res.path };
}

function trimWalls(L) {
  // drop all-wall border rows/columns, keeping the lawn compact
  let m = L.map.slice();
  const shift = { r: 0, c: 0 };
  while (m.length > 1 && /^#+$/.test(m[0])) { m.shift(); shift.r++; }
  while (m.length > 1 && /^#+$/.test(m[m.length - 1])) m.pop();
  while (m.every((row) => row[0] === '#')) { m = m.map((row) => row.slice(1)); shift.c++; }
  while (m.every((row) => row[row.length - 1] === '#')) m = m.map((row) => row.slice(0, -1));
  const saws = L.saws.map((s) => ({ track: s.track.map(([a, b]) => [a - shift.r, b - shift.c]), at: s.at }));
  return { map: m, saws };
}

function check(levels) {
  let bad = 0;
  levels.forEach((L, i) => {
    const G = E.parse(L);
    const res = E.solve(G, E.init(G), 600000);
    const ok = res.path && res.path.length === L.par;
    // replay the stored solution
    let st = E.init(G), last = null;
    for (const d of L.solution) { last = E.move(G, st, d); st = last.st; if (last.result === 'dead') break; }
    const replay = last && last.result === 'win';
    if (!ok || !replay) bad++;
    console.log(`${ok && replay ? 'ok  ' : 'FAIL'} L${i + 1} ${L.name.padEnd(16)} ${G.W}x${G.H} par ${L.par} bfs ${res.path ? res.path.length : 'NO'} (${res.nodes} nodes) replay ${replay}`);
  });
  console.log(bad ? `${bad} level(s) failed` : `all ${levels.length} levels pass`);
  process.exit(bad ? 1 : 0);
}

if (process.argv.includes('--check')) {
  new Function(readFileSync(join(dir, 'levels.js'), 'utf8'))();
  check(globalThis.MOW_LEVELS);
}

const fi = process.argv.indexOf('--from');
const from = fi >= 0 ? +process.argv[fi + 1] - 1 : 0;
let out = [];
if (from > 0 && existsSync(join(dir, 'levels.js'))) {
  new Function(readFileSync(join(dir, 'levels.js'), 'utf8'))();
  out = globalThis.MOW_LEVELS.slice(0, from);
}

for (let i = from; i < PLAN.length; i++) {
  const p = PLAN[i];
  const r = rng(4242 + i * 104729);
  let best = null, near = null, tries = 0, inRange = 0;
  const t0 = Date.now();
  const [lo, hi] = p.mv;
  const gap = (m) => (m < lo ? lo - m : m > hi ? m - hi : 0);
  const hz = { ...p.hz };
  let lastEase = t0;
  while (tries < 6000 && inRange < 10 && Date.now() - t0 < 120000) {
    tries++;
    // nothing solvable yet: ease off one of the most common hazards every 30 s
    if (!best && !near && Date.now() - lastEase > 20000) {
      const cost = { patrol: 5, portal: 4, gate: 3, spike: 2 };
      const k = Object.keys(hz).sort((a, b) => (cost[b] || 0) * 10 + hz[b] - ((cost[a] || 0) * 10 + hz[a]))[0];
      if (hz[k] > 1) hz[k]--; else delete hz[k];
      lastEase = Date.now();
      console.log(`  easing ${p.n}: ${JSON.stringify(hz)}`);
    }
    const c = tryLevel({ ...p, hz }, r);
    if (!c) continue;
    if (gap(c.moves)) { if (!near || gap(c.moves) < gap(near.moves)) near = c; continue; }
    inRange++;
    // more moves and a bigger search space make a harder lawn
    const score = c.moves + Math.log10(c.nodes + 1) * 2;
    if (!best || score > best.score) best = { ...c, score };
  }
  best = best || near;
  if (!best) throw new Error(`level ${i + 1}: nothing solvable in ${tries} tries`);
  const L = trimWalls(best.L);
  const entry = { name: p.n, map: L.map, saws: L.saws, par: best.moves, solution: best.path };
  if (p.tip) entry.tip = p.tip;
  out.push(entry);
  console.log(`L${i + 1} ${p.n.padEnd(16)} ${L.map[0].length}x${L.map.length} par ${best.moves} (want ${p.mv.join('-')}) nodes ${best.nodes} | ${inRange} in range / ${tries} tries`);
  writeFileSync(join(dir, 'levels.js'), `/* Mowbot levels, generated by scripts/gen-mowbot.mjs: do not edit by hand. Map key in engine.js. */\nglobalThis.MOW_LEVELS = [\n${out.map((x) => '  ' + JSON.stringify(x)).join(',\n')},\n];\n`);
}
console.log(`wrote ${out.length} levels`);
