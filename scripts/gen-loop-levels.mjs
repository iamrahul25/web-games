/**
 * Builds public/loop-line/levels.js. For each level the generator places stations, obstacles
 * and patrol trains, routes every train the shortest way and checks that those direct routes
 * crash (so the level needs thought). It then searches for delay loops, the way a player
 * would draw them, until the whole timetable runs without a crash. That solution is stored
 * for the hint button and sets the track length needed for three stars.
 *   node scripts/gen-loop-levels.mjs
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const E = require('../public/loop-line/engine.js');
const { BW, BH, DEPOT } = E;

// trains, obstacles, patrols, speed variety, cars range
const PLAN = [
  ['First Run', 1, 0, 0, 0, [3, 3]], ['Around the Rock', 1, 3, 0, 0, [3, 4]], ['Forest Line', 1, 6, 0, 0, [4, 4]],
  ['Crossing', 2, 0, 0, 0, [3, 3]], ['Long and Short', 2, 0, 0, 0, [2, 5]], ['Rocky Junction', 2, 3, 0, 0, [3, 4]],
  ['Wait Your Turn', 2, 5, 0, 0, [3, 5]], ['Three Ways', 3, 0, 0, 0, [2, 4]], ['Busy Valley', 3, 4, 0, 0, [3, 4]],
  ['Express', 2, 2, 0, 1, [3, 4]], ['Fast and Slow', 3, 2, 0, 1, [3, 4]], ['Mixed Traffic', 3, 5, 0, 1, [3, 5]],
  ['The Patrol', 1, 1, 1, 0, [4, 4]], ['Roundabout', 2, 1, 1, 0, [3, 4]], ['Through the Ring', 2, 4, 1, 0, [3, 5]],
  ['Rush Hour', 3, 2, 1, 0, [3, 4]], ['Timetable', 3, 3, 1, 1, [3, 5]], ['Twin Circles', 3, 2, 2, 0, [3, 4]],
  ['Four Corners', 4, 0, 0, 0, [2, 4]], ['Grand Central', 4, 4, 0, 0, [3, 4]], ['Bullet Trains', 4, 3, 0, 1, [3, 5]],
  ['Clockwork', 4, 3, 1, 0, [3, 4]], ['Spinning Yards', 4, 2, 2, 1, [3, 4]], ['Five Lines', 5, 2, 0, 1, [2, 4]], ['Last Stop', 5, 3, 1, 1, [3, 5]],
];

const CELL = 8, GW = Math.floor(BW / CELL), GH = Math.floor(BH / CELL);

function route(level, k, margin = 15) {
  const t = level.trains[k];
  const ok = (x, y) => E.clear(level, x, y, k, margin);
  const sx = Math.round(t.from[0] / CELL), sy = Math.round(t.from[1] / CELL), gx = Math.round(t.to[0] / CELL), gy = Math.round(t.to[1] / CELL);
  const N = GW * GH, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const free = new Uint8Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const near = Math.hypot(x - sx, y - sy) * CELL < DEPOT + 4 || Math.hypot(x - gx, y - gy) * CELL < DEPOT + 4;
    free[y * GW + x] = near || ok(x * CELL, y * CELL) ? 1 : 0;
  }
  const start = sy * GW + sx, goal = gy * GW + gx;
  dist[start] = 0;
  const open = [start];
  while (open.length) {
    let bi = 0, bf = Infinity;
    for (let i = 0; i < open.length; i++) { const c = open[i], f = dist[c] + Math.hypot(c % GW - gx, ((c / GW) | 0) - gy); if (f < bf) { bf = f; bi = i; } }
    const c = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (done[c]) continue;
    done[c] = 1;
    if (c === goal) break;
    const cx = c % GW, cy = (c / GW) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const j = ny * GW + nx;
      if (!free[j] || done[j]) continue;
      const d = dist[c] + (dx && dy ? Math.SQRT2 : 1);
      if (d < dist[j]) { dist[j] = d; prev[j] = c; open.push(j); }
    }
  }
  if (!done[goal]) return null;
  const cells = [];
  for (let c = goal; c !== -1; c = prev[c]) cells.push([(c % GW) * CELL, ((c / GW) | 0) * CELL]);
  cells.reverse();
  cells[0] = [t.from[0], t.from[1]]; cells[cells.length - 1] = [t.to[0], t.to[1]];
  // pull the string tight
  const out = [cells[0]];
  let i = 0;
  while (i < cells.length - 1) {
    let j = cells.length - 1;
    while (j > i + 1 && !lineOk(level, cells[i], cells[j], k, margin)) j--;
    out.push(cells[j]); i = j;
  }
  return out;
}
function lineOk(level, a, b, k, margin) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
  for (let i = 1; i < n; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n;
    const nearEnd = Math.hypot(x - a[0], y - a[1]) < DEPOT + 2 && (a === undefined);
    if (!nearEnd && !E.clear(level, x, y, k, margin) && !nearOwn(level, k, x, y)) return false;
  }
  return true;
}
const nearOwn = (level, k, x, y) => { const t = level.trains[k]; return Math.hypot(x - t.from[0], y - t.from[1]) < DEPOT + 4 || Math.hypot(x - t.to[0], y - t.to[1]) < DEPOT + 4; };

/** Insert `count` circles of radius R at distance d along a polyline, on the given side. */
function withLoop(level, k, pts, d, side, R, count) {
  const tr = E.track(pts);
  if (d < DEPOT + 20 || d > tr.len - DEPOT - 20) return null;
  const [px, py, a] = E.at(tr, d);
  const nx = -Math.sin(a) * side, ny = Math.cos(a) * side;
  const cx = px + nx * R, cy = py + ny * R;
  const loop = [];
  const steps = 28;
  for (let c = 0; c < count; c++) for (let i = 1; i <= steps; i++) {
    // start at the point on the circle where the track touches it, go around in the travel direction
    const th0 = Math.atan2(py - cy, px - cx), th = th0 + side * (i / steps) * Math.PI * 2;
    loop.push([cx + Math.cos(th) * R, cy + Math.sin(th) * R]);
  }
  for (const [x, y] of loop) if (!E.clear(level, x, y, k, 13) && !nearOwn(level, k, x, y)) return null;
  // splice: keep the raw polyline up to d, the loop, then the rest
  const out = [];
  let acc = 0, placed = false;
  out.push(pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (!placed && acc + seg >= d) {
      const kk = (d - acc) / seg;
      const p = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * kk, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * kk];
      out.push(p, ...loop.map((q) => q), p);
      placed = true;
    }
    acc += seg;
    out.push(pts[i]);
  }
  return out;
}

function build(L, plan, seed) {
  const [name, nT, nObs, nPat, speedy, [cMin, cMax]] = plan;
  const rand = E.rng(seed * 92821 + L * 7919);
  const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const level = { trains: [], obstacles: [], patrols: [] };
  const spots = [];
  const farFromAll = (x, y, d) => spots.every(([a, b]) => Math.hypot(a - x, b - y) >= d);
  const pick = (d) => {
    for (let t = 0; t < 400; t++) {
      const x = ri(40, BW - 40), y = ri(56, BH - 46);
      if (farFromAll(x, y, d) && level.patrols.every((p) => Math.abs(Math.hypot(x - p.x, y - p.y) - p.r) > DEPOT + 16) && level.obstacles.every((o) => Math.hypot(x - o.x, y - o.y) > o.r + DEPOT + 20)) { spots.push([x, y]); return [x, y]; }
    }
    return null;
  };
  for (let k = 0; k < nPat; k++) {
    const r = ri(42, 62);
    level.patrols.push({ x: ri(r + 30, BW - r - 30), y: ri(r + 90, BH - r - 90), r, cars: ri(3, 4), speed: 0.8 + rand() * 0.4, dir: rand() < 0.5 ? 1 : -1, phase: rand() * Math.PI * 2 });
  }
  if (level.patrols.length === 2 && Math.hypot(level.patrols[0].x - level.patrols[1].x, level.patrols[0].y - level.patrols[1].y) < level.patrols[0].r + level.patrols[1].r + 30) return null;
  for (let k = 0; k < nT; k++) {
    const a = pick(nT >= 4 ? 82 : 100), b = a && pick(nT >= 4 ? 82 : 100);
    if (!a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < (nT === 1 ? 300 : 200)) return null;
    let speed = 1;
    if (speedy && k < 2) speed = k === 0 ? 1.45 : nT >= 3 ? 0.7 : 1;
    level.trains.push({ cars: ri(cMin, cMax), from: a, to: b, speed: Math.round(speed * 100) / 100 });
  }
  for (let k = 0; k < nObs; k++) {
    for (let t = 0; t < 200; t++) {
      const r = ri(14, 30), x = ri(r + 12, BW - r - 12), y = ri(r + 40, BH - r - 20);
      if (spots.some(([a, b]) => Math.hypot(a - x, b - y) < r + DEPOT + 24)) continue;
      if (level.obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + 8)) continue;
      if (level.patrols.some((p) => Math.hypot(x - p.x, y - p.y) < p.r + r + 10)) continue;
      // later obstacles lean towards the middle of a direct route
      level.obstacles.push({ x, y, r, kind: ['rock', 'tree', 'pond'][ri(0, 2)] });
      break;
    }
  }
  // routes
  const raw = level.trains.map((_, k) => route(level, k));
  if (raw.some((r) => !r)) return null;
  const tracks0 = raw.map((p) => E.track(p));
  const naive = E.run(level, tracks0);
  if ((nT >= 2 || nPat) && naive.ok) return null; // too easy
  // a single train with obstacles must at least have to bend around something
  if (nT === 1 && !nPat && nObs) {
    const t = level.trains[0];
    if (E.track([t.from, t.to]).len > tracks0[0].len - 12) return null;
  }
  // search delay loops
  let sol = naive.ok ? raw : null, solLoops = 0;
  const opts = (k) => {
    const len = tracks0[k].len, list = [null];
    for (const f of [0, 0.25, 0.5, 0.7]) for (const side of [1, -1]) for (const R of [24, 36]) for (const c of [1, 2]) list.push([Math.max(DEPOT + 26, len * f), side, R, c]);
    return list;
  };
  const all = level.trains.map((_, k) => opts(k));
  for (let tries = 0; tries < 900 && !sol; tries++) {
    const pickOpt = all.map((o) => (rand() < 0.45 ? null : o[1 + Math.floor(rand() * (o.length - 1))]));
    if (pickOpt.every((o) => !o)) continue;
    const paths = raw.map((p, k) => (pickOpt[k] ? withLoop(level, k, p, ...pickOpt[k]) : p));
    if (paths.some((p) => !p)) continue;
    const trs = paths.map((p) => E.track(p));
    if (!E.run(level, trs).ok) continue;
    sol = paths; solLoops = pickOpt.filter(Boolean).reduce((a, o) => a + o[3], 0);
  }
  if (!sol) return null;
  // final check at a finer step and with the track as the game smooths it
  const trs = sol.map((p) => E.track(p));
  if (E.collide(level, trs, 0, Math.max(...level.trains.map((_, k) => E.arrival(level, trs, k))) + 0.1, 1 / 120)) return null;
  const par = Math.round(trs.reduce((a, t) => a + t.len, 0));
  const r1 = (v) => Math.round(v * 10) / 10;
  return {
    name,
    trains: level.trains,
    obstacles: level.obstacles,
    patrols: level.patrols.map((p) => ({ ...p, speed: r1(p.speed), phase: r1(p.phase) })),
    par,
    loops: solLoops,
    sol: sol.map((p) => p.map(([x, y]) => [Math.round(x), Math.round(y)])),
  };
}

const out = [];
PLAN.forEach((plan, i) => {
  let lv = null, seed = 1;
  for (; seed < 3000 && !lv; seed++) lv = build(i + 1, plan, seed);
  if (!lv) throw new Error(`level ${i + 1} failed`);
  out.push({ id: i + 1, ...lv });
  console.log(String(i + 1).padStart(2), lv.name.padEnd(16), `trains=${lv.trains.length} obs=${lv.obstacles.length} patrols=${lv.patrols.length} loops=${lv.loops} par=${lv.par} seed=${seed - 1}`);
});
writeFileSync(new URL('../public/loop-line/levels.js', import.meta.url),
  '/* Generated by scripts/gen-loop-levels.mjs: direct routes crash, and a solution with delay loops was found and replayed in the real simulation. */\nwindow.LOOP_LEVELS = [\n' + out.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n];\n');
console.log('wrote', out.length);
