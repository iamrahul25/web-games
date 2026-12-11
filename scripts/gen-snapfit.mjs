// Builds public/snapfit/levels.js. For every level it cuts the level's pictures into fragments, scatters them on the
// board with some blank blocks, glues some neighbours into mixed blocks, adds the level's obstacles, then asks the
// breadth-first solver for the fewest moves that clear the board. It keeps the candidate whose par is highest inside
// the level's range. Seeded, so repeatable.
// Usage: node scripts/gen-snapfit.mjs [--check] [--only N]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'snapfit');
new Function(readFileSync(join(dir, 'engine.js'), 'utf8'))();
const E = globalThis.SnapEngine;
const CHECK = process.argv.includes('--check');
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',').map(Number) : null;

// pics: picture sizes; frag: biggest fragment; blank: blank cells; mix: chance to glue neighbours;
// ob: { way, pin, ice } counts; par: [min, max] wanted
const PLAN = [
  // ---- Farm
  { n: 'First Snap', th: 'farm', w: 4, h: 4, pics: [2], frag: 2, blank: 0, mix: 0, ob: {}, par: [2, 3],
    tip: 'Drag a block. Line the picture pieces up and the picture snaps together!' },
  { n: 'Barn Door', th: 'farm', w: 4, h: 5, pics: [2], frag: 2, blank: 3, mix: 0, ob: {}, par: [2, 3],
    tip: 'Purple blocks have no picture: just slide them out of the way. Blocks can go around corners.' },
  { n: 'Hay Bales', th: 'farm', w: 5, h: 5, pics: [2, 2], frag: 2, blank: 3, mix: 0.2, ob: {}, par: [3, 4],
    tip: 'The picture can snap anywhere on the board. Only the formation matters.' },
  // ---- Fruit
  { n: 'Fruit Stand', th: 'fruit', w: 5, h: 5, pics: [2, 2], frag: 2, blank: 4, mix: 0.4, ob: {}, par: [3, 5],
    tip: 'One block can carry pieces of two pictures. Snapping one picture breaks the block apart.' },
  { n: 'Juicy', th: 'fruit', w: 5, h: 6, pics: [2, 2], frag: 3, blank: 6, mix: 0.4, ob: {}, par: [4, 6] },
  { n: 'Orchard', th: 'fruit', w: 6, h: 6, mask: ['#....#', '......', '......', '......', '......', '#....#'], pics: [2, 2, 2], frag: 2, blank: 4, mix: 0.4, ob: {}, par: [4, 6] },
  // ---- Food
  { n: 'Drive-Thru', th: 'food', w: 5, h: 6, pics: [2, 2], frag: 2, blank: 5, mix: 0.3, ob: { way: 2 }, par: [4, 6],
    tip: 'Arrow blocks slide only the way their arrows point.' },
  { n: 'Lunch Rush', th: 'food', w: 6, h: 6, pics: [2, 2, 2], frag: 2, blank: 5, mix: 0.4, ob: { way: 2 }, par: [5, 7] },
  { n: 'Big Bite', th: 'food', w: 6, h: 6, pics: [3, 2], frag: 3, blank: 4, mix: 0.3, ob: { way: 1 }, par: [5, 7],
    tip: 'Big pictures come in nine pieces.' },
  // ---- Sweets
  { n: 'Sugar Rush', th: 'sweets', w: 6, h: 6, pics: [2, 2, 2], frag: 2, blank: 6, mix: 0.4, ob: { way: 3 }, par: [5, 8] },
  { n: 'Candy Lock', th: 'sweets', w: 6, h: 6, pics: [2, 2], frag: 2, blank: 6, mix: 0.3, ob: { pin: 2 }, par: [5, 7],
    tip: 'Bolted blocks never move. Build your pictures around them.' },
  { n: 'Sprinkles', th: 'sweets', w: 6, h: 6, mask: ['......', '......', '..##..', '......', '......', '......'], pics: [2, 2, 2], frag: 2, blank: 4, mix: 0.4, ob: { pin: 1, way: 2 }, par: [6, 8] },
  // ---- Ocean
  { n: 'Tide Pool', th: 'ocean', w: 6, h: 7, pics: [3, 2], frag: 3, blank: 5, mix: 0.4, ob: { way: 2 }, par: [6, 8] },
  { n: 'Coral Maze', th: 'ocean', w: 6, h: 7, pics: [2, 2, 2], frag: 2, blank: 7, mix: 0.4, ob: { way: 3, pin: 1 }, par: [6, 9] },
  { n: 'Deep Blue', th: 'ocean', w: 6, h: 6, pics: [2, 2, 2], frag: 2, blank: 6, mix: 0.4, ob: { ice: 1 }, par: [5, 8],
    tip: 'Frozen blocks thaw once enough pictures have snapped. The number shows how many.' },
  // ---- Camp
  { n: 'Trailhead', th: 'camp', w: 6, h: 7, pics: [2, 2, 2], frag: 2, blank: 7, mix: 0.4, ob: { ice: 2 }, par: [6, 9] },
  { n: 'Campfire', th: 'camp', w: 7, h: 7, pics: [2, 2, 2, 2], frag: 2, blank: 7, mix: 0.4, ob: { way: 2 }, par: [7, 10] },
  { n: 'Starry Tent', th: 'camp', w: 7, h: 7, mask: ['#.....#', '.......', '.......', '.......', '.......', '.......', '#.....#'], pics: [3, 2, 2], frag: 3, blank: 5, mix: 0.4, ob: { ice: 1, pin: 1 }, par: [7, 10] },
  // ---- Jungle
  { n: 'Vine Swing', th: 'jungle', w: 7, h: 7, pics: [2, 2, 2, 2], frag: 3, blank: 7, mix: 0.5, ob: {}, par: [7, 10] },
  { n: 'Canopy', th: 'jungle', w: 7, h: 7, pics: [2, 2, 2, 2], frag: 2, blank: 7, mix: 0.4, ob: { way: 3, ice: 1 }, par: [7, 10] },
  { n: 'King of Beasts', th: 'jungle', w: 7, h: 8, pics: [3, 3], frag: 3, blank: 6, mix: 0.4, ob: { way: 2 }, par: [7, 10] },
  // ---- Space
  { n: 'Liftoff', th: 'space', w: 7, h: 7, pics: [2, 2, 2, 2], frag: 2, blank: 7, mix: 0.4, ob: { way: 3, pin: 1 }, par: [7, 11] },
  { n: 'Orbit', th: 'space', w: 7, h: 8, mask: ['.......', '.......', '.......', '...#...', '...#...', '.......', '.......', '.......'], pics: [2, 2, 2, 2], frag: 2, blank: 6, mix: 0.4, ob: { ice: 2 }, par: [8, 11] },
  { n: 'Galaxy', th: 'space', w: 7, h: 8, pics: [3, 2, 2, 2], frag: 3, blank: 5, mix: 0.4, ob: { way: 3, ice: 1 }, par: [8, 12] },
  // ---- Music
  { n: 'Soundcheck', th: 'music', w: 7, h: 8, pics: [2, 2, 2, 2], frag: 3, blank: 8, mix: 0.5, ob: { way: 3, pin: 1, ice: 1 }, par: [8, 12] },
  { n: 'Encore', th: 'music', w: 7, h: 8, pics: [3, 3, 2], frag: 3, blank: 6, mix: 0.4, ob: { way: 2 }, par: [8, 12] },
  { n: 'Grand Finale', th: 'music', w: 8, h: 8, mask: ['##....##', '#......#', '........', '........', '........', '........', '#......#', '##....##'], pics: [2, 2, 2, 2], frag: 2, blank: 6, mix: 0.4, ob: { way: 4, pin: 1, ice: 1 }, par: [8, 13] },
  // ---- Magic
  { n: 'Spellbook', th: 'magic', w: 7, h: 8, pics: [2, 2, 2, 2], frag: 3, blank: 8, mix: 0.5, ob: { way: 3, ice: 2 }, par: [9, 13] },
  { n: 'Dragon Hoard', th: 'magic', w: 7, h: 8, pics: [3, 3, 2], frag: 3, blank: 5, mix: 0.4, ob: { way: 2, pin: 1 }, par: [9, 14] },
  { n: 'Wizard Tower', th: 'magic', w: 7, h: 8, pics: [3, 2, 2, 2], frag: 3, blank: 5, mix: 0.5, ob: { way: 2, pin: 1, ice: 1 }, par: [9, 14] },
];

function rng(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];

/** Cut an n x n picture into connected fragments of at most `max` cells. Cells: [pr, pc]. */
function fragments(n, max, R) {
  const left = new Set();
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) left.add(r * n + c);
  const out = [];
  while (left.size) {
    const arr = [...left];
    const s = arr[Math.floor(R() * arr.length)];
    const want = 1 + Math.floor(R() * max);
    const frag = [s]; left.delete(s);
    while (frag.length < want) {
      const opts = [];
      for (const k of frag) for (let d = 0; d < 4; d++) {
        const r = Math.floor(k / n) + DR[d], c = (k % n) + DC[d];
        if (r >= 0 && c >= 0 && r < n && c < n && left.has(r * n + c)) opts.push(r * n + c);
      }
      if (!opts.length) break;
      const p = opts[Math.floor(R() * opts.length)];
      frag.push(p); left.delete(p);
    }
    out.push(frag.map((k) => [Math.floor(k / n), k % n]));
  }
  // a picture in one piece would snap at once: split it
  if (out.length === 1) return fragments(n, Math.max(1, max - 1), R);
  return out;
}

/** A random blank polyomino of `size` cells, as offsets. */
function blob(size, R) {
  const cells = [[0, 0]];
  while (cells.length < size) {
    const a = cells[Math.floor(R() * cells.length)], d = Math.floor(R() * 4);
    const r = a[0] + DR[d], c = a[1] + DC[d];
    if (!cells.some((x) => x[0] === r && x[1] === c)) cells.push([r, c]);
  }
  const mr = Math.min(...cells.map((x) => x[0])), mc = Math.min(...cells.map((x) => x[1]));
  return cells.map((x) => [x[0] - mr, x[1] - mc]);
}

function candidate(P, arts, R) {
  const W = P.w, H = P.h;
  const grid = new Int16Array(W * H).fill(-1);
  if (P.mask) P.mask.forEach((row, r) => { for (let c = 0; c < W; c++) if (row[c] === '#') grid[r * W + c] = -2; });
  // pieces to place: picture fragments, then blank blobs
  const items = [];
  P.pics.forEach((n, p) => { for (const f of fragments(n, P.frag, R)) items.push(f.map(([pr, pc]) => [pr, pc, p, pr, pc])); });
  let blanks = P.blank;
  while (blanks > 0) { const s = Math.min(blanks, 1 + Math.floor(R() * 3)); blanks -= s; items.push(blob(s, R).map(([r, c]) => [r, c, -1, 0, 0])); }
  items.sort((a, b) => b.length - a.length);
  const placed = [];
  for (const it of items) {
    const mr = Math.min(...it.map((x) => x[0])), mc = Math.min(...it.map((x) => x[1]));
    const cells = it.map((x) => [x[0] - mr, x[1] - mc, x[2], x[3], x[4]]);
    let ok = false;
    for (let t = 0; t < 200 && !ok; t++) {
      const r = Math.floor(R() * H), c = Math.floor(R() * W);
      if (cells.every((x) => { const rr = r + x[0], cc = c + x[1]; return rr < H && cc < W && grid[rr * W + cc] === -1; })) {
        const id = placed.length;
        for (const x of cells) grid[(r + x[0]) * W + c + x[1]] = id;
        placed.push({ r, c, cells, f: '' });
        ok = true;
      }
    }
    if (!ok) return null;
  }
  // glue neighbouring items into mixed blocks (never two parts of the same picture)
  const parent = placed.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const pics = (g) => new Set(placed.flatMap((b, i) => (find(i) === g ? b.cells.map((x) => x[2]).filter((p) => p >= 0) : [])));
  const size = (g) => placed.reduce((s, b, i) => s + (find(i) === g ? b.cells.length : 0), 0);
  for (let i = 0; i < W * H; i++) {
    const a = grid[i];
    if (a < 0) continue;
    for (const j of [i + 1, i + W]) {
      if ((j === i + 1 && j % W === 0) || j >= W * H) continue;
      const b = grid[j];
      if (b < 0 || find(a) === find(b) || R() > P.mix) continue;
      const pa = pics(find(a)), pb = pics(find(b));
      if ([...pa].some((p) => pb.has(p))) continue;
      if (size(find(a)) + size(find(b)) > 5) continue;
      parent[find(b)] = find(a);
    }
  }
  const groups = new Map();
  placed.forEach((b, i) => { const g = find(i); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(b); });
  let blocks = [];
  for (const g of groups.values()) {
    const abs = g.flatMap((b) => b.cells.map((x) => [b.r + x[0], b.c + x[1], x[2], x[3], x[4]]));
    const r0 = Math.min(...abs.map((x) => x[0])), c0 = Math.min(...abs.map((x) => x[1]));
    abs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    blocks.push({ r: r0, c: c0, f: '', cells: abs.map((x) => [x[0] - r0, x[1] - c0, x[2], x[3], x[4]]) });
  }
  blocks.sort((a, b) => a.r - b.r || a.c - b.c);
  // obstacles
  const ob = P.ob || {};
  const pick = (pred) => { const o = blocks.filter((b) => !b.f && pred(b)); return o.length ? o[Math.floor(R() * o.length)] : null; };
  for (let k = 0; k < (ob.pin || 0); k++) { const b = pick((b) => b.cells.length <= 3 && b.cells.every((x) => x[2] < 0)); if (b) b.f = 'p'; }
  for (let k = 0; k < (ob.way || 0); k++) { const b = pick(() => true); if (b) b.f = R() < 0.5 ? 'h' : 'v'; }
  for (let k = 0; k < (ob.ice || 0); k++) {
    const b = pick((b) => b.cells.some((x) => x[2] >= 0));
    if (b) b.f = 'i' + (1 + Math.floor(R() * Math.min(2, P.pics.length - 1)));
  }
  const level = { w: W, h: H, mask: P.mask, pics: P.pics.map((n, p) => ({ n, art: arts[p] })), blocks };
  const G = E.parse(level), st = E.init(G, level);
  if (E.snapped(G, st)) return null;
  return level;
}

const lines = [];
let bad = 0;
const old = CHECK ? (new Function(readFileSync(join(dir, 'levels.js'), 'utf8') + '; return globalThis.SNAP_LEVELS;'))() : null;

for (let li = 0; li < PLAN.length; li++) {
  const P = PLAN[li];
  if (CHECK) {
    const L = old[li];
    const G = E.parse(L);
    let st = E.init(G, L);
    for (const [bi, r, c] of L.sol) {
      const ok = E.reach(G, st, bi).some((x) => x[0] === r && x[1] === c);
      if (!ok) { console.log(`L${li + 1}: illegal move in sol`); bad++; break; }
      st = E.move(G, st, bi, r, c).st;
    }
    const okWin = E.won(G, st);
    console.log(`L${li + 1} ${L.name}: sol ${okWin ? 'clears' : 'FAILS'} in ${L.sol.length}, par ${L.par}`);
    if (!okWin || L.sol.length !== L.par) bad++;
    continue;
  }
  if (ONLY && !ONLY.includes(li + 1)) continue;
  const R = rng(9001 + li * 131);
  const arts = [0, 1, 2, 3].sort(() => R() - 0.5).slice(0, P.pics.length);
  let best = null;
  const t0 = Date.now();
  for (let a = 0; a < 3000 && Date.now() - t0 < (ONLY ? 150000 : 30000); a++) {
    const L = candidate(P, arts, R);
    if (!L) continue;
    const G = E.parse(L);
    const st0 = E.init(G, L);
    const big = P.w * P.h > 50;
    const s = (big ? null : E.solve(G, st0, { optimal: true, cap: 60000 })) || E.solve(G, st0, { cap: big ? 150000 : 120000, weight: big ? 2 : 1.4 });
    if (!s || s.moves < 4) continue;
    const score = Math.min(s.moves, P.par[1]) * 10 - Math.max(0, s.moves - P.par[1]) * 25 - Math.max(0, P.par[0] - s.moves) * 15 + L.blocks.length * 0.1;
    if (!best || score > best.score) best = { L, s, score };
    if (s.moves === P.par[1]) break;
  }
  if (!best) { console.log(`L${li + 1} ${P.n}: NO LEVEL`); bad++; continue; }
  const { L, s } = best;
  const time = Math.round((45 + s.moves * 12 + P.pics.length * 6) / 5) * 5;
  const out = { name: P.n, theme: P.th, w: L.w, h: L.h };
  if (L.mask) out.mask = L.mask;
  Object.assign(out, { pics: L.pics, blocks: L.blocks, par: s.moves, time, sol: s.path });
  if (P.tip) out.tip = P.tip;
  lines[li] = '  ' + JSON.stringify(out);
  console.log(`L${li + 1} ${P.n}: par ${s.moves} (want ${P.par.join('-')}), ${L.blocks.length} blocks, ${s.states} states, ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

if (process.env.SNAP_PART) { writeFileSync(process.env.SNAP_PART, JSON.stringify(lines.map((l, i) => [i, l]).filter((x) => x[1]))); process.exit(bad ? 1 : 0); }
if (CHECK) { console.log(bad ? `${bad} problem(s)` : 'all levels ok'); process.exit(bad ? 1 : 0); }
if (ONLY) {
  const prev = (new Function(readFileSync(join(dir, 'levels.js'), 'utf8') + '; return globalThis.SNAP_LEVELS;'))();
  prev.forEach((l, i) => { if (!lines[i]) lines[i] = '  ' + JSON.stringify(l); });
}
writeFileSync(join(dir, 'levels.js'),
  '/* Snapfit levels, generated by scripts/gen-snapfit.mjs: do not edit by hand. Block key in engine.js. sol = one fewest-move clearing. */\n' +
  'globalThis.SNAP_LEVELS = [\n' + lines.join(',\n') + ',\n];\n');
console.log(bad ? `${bad} level(s) failed` : 'wrote 30 levels');
