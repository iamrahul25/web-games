/**
 * Builds public/neon-link/levels.js. Each level starts from a finished board: the grid is
 * covered by random non-crossing lines (passing straight over bridges), then obstacles are
 * added that the finished board already respects: blocked cells, thin walls between cells
 * no line crosses, and tinted cells on a line of their colour. The line ends become the dots,
 * so every level is solvable, and the stored solution powers the hint button.
 *   node scripts/gen-neon-levels.mjs
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const E = require('../public/neon-link/engine.js');

const NAMES = [
  'Spark', 'Glow', 'Flicker', 'Beam', 'Pulse', 'Gap', 'Holes', 'Detour', 'Fence', 'Divider',
  'Maze Walls', 'Corridor', 'Overpass', 'Crossroads', 'Two Bridges', 'Flyover', 'Color Gate', 'Checkpoint', 'Toll Road', 'Lanes',
  'Night City', 'Circuit', 'Switchboard', 'Neon Grid', 'Rush Hour', 'Mainframe', 'Motherboard', 'Metropolis', 'Overload', 'Full Power',
];

// size, pairs, blocks, walls, bridges, tints per level
const PLAN = [
  [5, 4, 0, 0, 0, 0], [5, 5, 0, 0, 0, 0], [6, 5, 0, 0, 0, 0], [6, 6, 0, 0, 0, 0], [7, 6, 0, 0, 0, 0],
  [7, 6, 3, 0, 0, 0], [7, 7, 4, 0, 0, 0], [8, 7, 5, 0, 0, 0], [8, 7, 0, 6, 0, 0], [8, 8, 2, 8, 0, 0],
  [9, 8, 0, 10, 0, 0], [9, 8, 4, 10, 0, 0], [8, 7, 0, 0, 1, 0], [9, 8, 2, 0, 1, 0], [9, 8, 0, 6, 2, 0],
  [10, 9, 3, 4, 2, 0], [9, 8, 0, 0, 0, 4], [10, 9, 3, 0, 0, 5], [10, 9, 0, 8, 1, 4], [10, 10, 4, 6, 1, 5],
  [11, 10, 4, 8, 1, 4], [11, 10, 0, 12, 2, 4], [11, 11, 5, 8, 2, 5], [11, 11, 6, 10, 2, 6], [12, 11, 4, 10, 2, 5],
  [12, 12, 6, 12, 2, 6], [12, 12, 8, 12, 3, 6], [12, 12, 6, 14, 3, 7], [12, 13, 8, 14, 3, 7], [12, 13, 8, 16, 4, 8],
];

function generate(n, pairs, nBlocks, nWalls, nBridges, nTints, rand) {
  const w = n, h = n, N = w * h;
  const xy = (i) => [i % w, (i / w) | 0];
  const nb = (i) => {
    const [x, y] = xy(i), r = [];
    if (x > 0) r.push(i - 1); if (x < w - 1) r.push(i + 1); if (y > 0) r.push(i - w); if (y < h - 1) r.push(i + w);
    return r;
  };
  const shuffle = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

  // blocked cells, in mirrored pairs for a tidy look; the rest must stay connected
  const blocked = new Uint8Array(N);
  let tries = 0;
  while (blocked.reduce((a, b) => a + b, 0) < nBlocks && tries++ < 200) {
    const i = Math.floor(rand() * N), j = N - 1 - i;
    if (blocked[i] || blocked[j]) continue;
    blocked[i] = 1; if (blocked.reduce((a, b) => a + b, 0) < nBlocks) blocked[j] = 1;
  }
  {
    const start = blocked.indexOf(0), seen = new Uint8Array(N), st = [start]; seen[start] = 1;
    let cnt = 1;
    while (st.length) for (const j of nb(st.pop())) if (!blocked[j] && !seen[j]) { seen[j] = 1; cnt++; st.push(j); }
    if (cnt !== N - blocked.reduce((a, b) => a + b, 0)) return null;
  }
  // bridges: inner cells whose four neighbours are open, not next to another bridge
  const bridge = new Uint8Array(N);
  const inner = shuffle([...Array(N).keys()].filter((i) => { const [x, y] = xy(i); return x > 0 && y > 0 && x < w - 1 && y < h - 1 && !blocked[i] && nb(i).every((j) => !blocked[j]); }));
  for (const i of inner) {
    if ([...bridge].reduce((a, b) => a + b, 0) >= nBridges) break;
    const [x, y] = xy(i);
    let near = false;
    for (let k = 0; k < N; k++) if (bridge[k]) { const [bx, by] = xy(k); if (Math.abs(bx - x) + Math.abs(by - y) < 3) near = true; }
    if (!near) bridge[i] = 1;
  }
  if ([...bridge].reduce((a, b) => a + b, 0) < nBridges) return null;

  // cover the board with walks
  const occ = new Int16Array(N).fill(-1), bH = new Int16Array(N).fill(-1), bV = new Int16Array(N).fill(-1);
  const isFree = (i) => !blocked[i] && !bridge[i] && occ[i] < 0;
  const paths = [];
  const free = () => { let c = 0; for (let i = 0; i < N; i++) if (isFree(i)) c++; return c; };
  const total = free() + 2 * nBridges;
  const avg = total / pairs;
  const degree = (i) => nb(i).filter(isFree).length;

  const stepOptions = (path) => {
    const last = path[path.length - 1], out = [];
    for (const j of nb(last)) {
      if (isFree(j)) out.push([j]);
      else if (bridge[j]) {
        const d = j - last, k = j + d, ax = Math.abs(d) === 1 ? 'h' : 'v';
        if (ax === 'h' && (xy(j)[1] !== xy(k)[1])) continue;
        if ((ax === 'h' ? bH : bV)[j] >= 0 || k < 0 || k >= N || !isFree(k)) continue;
        out.push([j, k]);
      }
    }
    return out;
  };
  const claim = (c, cells, from) => {
    let prev = from;
    for (const j of cells) {
      if (bridge[j]) (Math.abs(j - prev) === 1 ? bH : bV)[j] = c; else occ[j] = c;
      prev = j;
    }
  };

  while (free() > 0) {
    const c = paths.length;
    const cands = [];
    let best = 9;
    for (let i = 0; i < N; i++) if (isFree(i)) { const d = degree(i); if (d < best) { best = d; cands.length = 0; } if (d === best) cands.push(i); }
    const s = cands[Math.floor(rand() * cands.length)];
    const path = [s];
    occ[s] = c;
    const target = Math.max(3, Math.round(avg * (0.6 + rand() * 0.8)));
    while (path.length < target) {
      const opts = stepOptions(path);
      if (!opts.length) break;
      // mostly Warnsdorff (fewest onward moves), sometimes random, to keep lines winding
      let pick;
      if (rand() < 0.75) {
        let bd = 9;
        for (const o of opts) { const end = o[o.length - 1]; occ[end] = 99; const d = degree(end); occ[end] = -1; if (d < bd) { bd = d; pick = o; } }
      } else pick = opts[Math.floor(rand() * opts.length)];
      claim(c, pick, path[path.length - 1]);
      path.push(...pick);
    }
    if (path.length < 3) {
      // too short: glue onto the end of a neighbouring line
      let merged = false;
      for (const p of paths) {
        for (const [endIdx, sIdx] of [[p.length - 1, 0], [p.length - 1, path.length - 1], [0, 0], [0, path.length - 1]]) {
          const e = p[endIdx], q = path[sIdx];
          if (!E.adjacent({ w }, e, q) || bridge[e]) continue;
          const pc = occ[e];
          let ext = sIdx === 0 ? path.slice() : path.slice().reverse();
          for (const j of ext) occ[j] = pc;
          if (endIdx === p.length - 1) p.push(...ext); else p.unshift(...ext.reverse());
          merged = true; break;
        }
        if (merged) break;
      }
      if (!merged) return null;
    } else paths.push(path);
  }
  for (let i = 0; i < N; i++) if (bridge[i] && (bH[i] < 0 || bV[i] < 0)) return null;
  if (Math.abs(paths.length - pairs) > 1 || paths.length > E.COLORS.length) return null;
  // no line may end on a bridge, and no two ends of one colour may touch (too easy)
  for (const p of paths) if (bridge[p[0]] || bridge[p[p.length - 1]] || E.adjacent({ w }, p[0], p[p.length - 1])) return null;

  // walls between neighbouring cells that no line steps across
  const stepSet = new Set();
  for (const p of paths) for (let k = 1; k < p.length; k++) stepSet.add(Math.min(p[k - 1], p[k]) * N + Math.max(p[k - 1], p[k]));
  const wallCands = [];
  for (let i = 0; i < N; i++) for (const j of nb(i)) if (j > i && !blocked[i] && !blocked[j] && !stepSet.has(i * N + j)) wallCands.push([i, j]);
  const walls = shuffle(wallCands).slice(0, nWalls);
  // tinted cells in the middle of lines
  const tintCands = [];
  paths.forEach((p, c) => { for (let k = 2; k < p.length - 2; k++) if (!bridge[p[k]]) tintCands.push([p[k], c]); });
  const tints = [];
  for (const t of shuffle(tintCands)) { if (tints.length >= nTints) break; if (!tints.some(([, c]) => c === t[1])) tints.push(t); }
  if (tints.length < nTints) return null;

  // shuffle colour order so neighbours differ from level to level
  const order = shuffle([...paths.keys()]);
  const sol = order.map((k) => paths[k]);
  const remap = new Map(order.map((k, c) => [k, c]));
  const lv = {
    w, h,
    dots: sol.map((p) => [p[0], p[p.length - 1]]),
    blocks: [...blocked.keys()].filter((i) => blocked[i]),
    bridges: [...bridge.keys()].filter((i) => bridge[i]),
    walls,
    tints: tints.map(([i, c]) => [i, remap.get(c)]),
    sol,
  };
  const err = E.verify(E.prepare(lv), sol);
  if (err) throw new Error('generator made an invalid board: ' + err);
  return lv;
}

const out = [];
PLAN.forEach(([n, pairs, b, wl, br, t], k) => {
  const rand = E.rng(1000 + k * 7717);
  let lv = null, a = 0;
  while (!lv && a++ < 300000) lv = generate(n, pairs, b, wl, br, t, rand);
  if (!lv) throw new Error(`level ${k + 1} failed`);
  out.push({ id: k + 1, name: NAMES[k], ...lv });
  console.log(String(k + 1).padStart(2), NAMES[k].padEnd(12), `${n}x${n}`, `pairs=${lv.dots.length}`, `blocks=${lv.blocks.length} walls=${lv.walls.length} bridges=${lv.bridges.length} tints=${lv.tints.length}`, `tries=${a}`);
});
writeFileSync(
  new URL('../public/neon-link/levels.js', import.meta.url),
  '/* Generated by scripts/gen-neon-levels.mjs from finished boards, so every level is solvable. */\nwindow.NEON_LEVELS = [\n' + out.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n];\n',
);
console.log('wrote', out.length);
