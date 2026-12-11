// Builds public/ringlet/levels.js. For every level it fills the level's board shape with random rings and rods, adds
// that level's obstacles, scrambles the turns (no piece may start free) and asks the beam solver for a short
// clearing sequence. It keeps the candidate whose par is highest inside the level's range. Seeded, so repeatable.
// Usage: node scripts/gen-ringlet.mjs [--check] [--only N]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'ringlet');
new Function(readFileSync(join(dir, 'engine.js'), 'utf8'))();
const E = globalThis.RingEngine;
const CHECK = process.argv.includes('--check');
const ONLY = process.argv.includes('--only') ? +process.argv[process.argv.indexOf('--only') + 1] : 0;

// themes: items (emoji) per theme
const T = {
  kitten: ['🐱', '🧶', '🐟'],
  garden: ['🌷', '🐝', '🌻'],
  bakery: ['🧁', '🍩', '🍪'],
  ocean: ['🐠', '🐚', '🐙'],
  space: ['⭐', '🌙', '🪐'],
};
// mix: weights of C ring, U arc, O ring, rod. ob: bolt, ice, rev counts, twin: [group sizes]
const PLAN = [
  // ---- Kitten Nook
  { n: 'First Twist', th: 'kitten', shape: ['###', '###'], mix: [6, 1, 0, 1], ob: {}, par: [4, 7], slack: 3,
    tip: 'Tap a ring to turn it. A clasp that touches a ring locks the two together. Free every ring!' },
  { n: 'Cozy Corner', th: 'kitten', shape: ['###', '###', '###'], mix: [6, 2, 0, 2], ob: {}, par: [6, 10], slack: 3,
    tip: 'Rings float away the moment nothing holds them. One release can free its neighbours too.' },
  { n: 'Pawprint', th: 'kitten', shape: ['.##.', '####', '####'], mix: [6, 2, 0, 2], ob: {}, par: [7, 11], slack: 3 },
  { n: 'Yarn Ball', th: 'kitten', shape: ['####', '####', '####'], mix: [5, 1, 3, 2], ob: {}, par: [8, 13], slack: 3,
    tip: 'Full rings have no gap. Turn their neighbours’ clasps away instead.' },
  { n: 'Cat Nap', th: 'kitten', shape: ['#..#', '####', '####', '.##.'], mix: [5, 2, 3, 2], ob: {}, par: [9, 14], slack: 3 },
  { n: 'Whiskers', th: 'kitten', shape: ['##.##', '#####', '#####'], mix: [5, 2, 3, 2], ob: {}, par: [10, 15], slack: 3 },
  // ---- Bloom Garden
  { n: 'Tulip Bed', th: 'garden', shape: ['.#.#.', '#####', '.###.', '.###.'], mix: [5, 2, 2, 2], ob: { bolt: 2 }, par: [9, 14], slack: 3,
    tip: 'Bolted pieces never turn. Work around them.' },
  { n: 'Sprout', th: 'garden', shape: ['.###.', '#####', '#####', '.#.#.'], mix: [5, 2, 2, 2], ob: { bolt: 2 }, par: [11, 16], slack: 3 },
  { n: 'Sunflower', th: 'garden', shape: ['.###.', '#####', '##.##', '#####', '.###.'], mix: [5, 2, 3, 2], ob: { bolt: 2 }, par: [13, 19], slack: 3 },
  { n: 'Beehive', th: 'garden', shape: ['.###', '####', '####', '###.'], mix: [5, 2, 3, 2], ob: { bolt: 3 }, par: [11, 16], slack: 3 },
  { n: 'Butterfly', th: 'garden', shape: ['##.##', '#####', '.###.', '#####', '##.##'], mix: [5, 2, 3, 2], ob: { bolt: 3 }, par: [14, 21], slack: 2 },
  { n: 'Garden Gate', th: 'garden', shape: ['#####', '#.#.#', '#####', '#####'], mix: [5, 2, 3, 2], ob: { bolt: 3 }, par: [14, 21], slack: 2 },
  // ---- Sweet Bakery
  { n: 'Cupcake', th: 'bakery', shape: ['.###.', '#####', '#####', '.###.', '.###.'], mix: [5, 2, 3, 2], ob: { ice: 3, bolt: 1 }, par: [15, 22], slack: 2,
    tip: 'Frozen pieces need one tap to crack the ice before they turn.' },
  { n: 'Donut', th: 'bakery', shape: ['.####.', '##..##', '##..##', '.####.'], mix: [5, 2, 3, 2], ob: { ice: 3, bolt: 2 }, par: [14, 21], slack: 2 },
  { n: 'Cookie Jar', th: 'bakery', shape: ['.##.', '####', '####', '####', '####'], mix: [5, 2, 3, 2], ob: { ice: 3, bolt: 2 }, par: [15, 22], slack: 2 },
  { n: 'Layer Cake', th: 'bakery', shape: ['######', '.####.', '######', '.####.'], mix: [5, 2, 3, 2], ob: { ice: 4, bolt: 2 }, par: [16, 24], slack: 2 },
  { n: 'Candy Twist', th: 'bakery', shape: ['##..##', '######', '######', '##..##'], mix: [5, 2, 3, 2], ob: { rev: 4, ice: 2, bolt: 1 }, par: [16, 24], slack: 2,
    tip: 'Pieces with a pink arrow turn the other way, anticlockwise.' },
  { n: 'Pretzel', th: 'bakery', shape: ['##.##', '#####', '##.##', '#####', '##.##'], mix: [5, 2, 3, 2], ob: { rev: 4, ice: 2, bolt: 2 }, par: [17, 25], slack: 2 },
  // ---- Ocean Cove
  { n: 'Little Fish', th: 'ocean', shape: ['.##..#', '######', '######', '.##..#'], mix: [5, 2, 3, 2], ob: { rev: 4, ice: 2, bolt: 2 }, par: [16, 24], slack: 2 },
  { n: 'Seashell', th: 'ocean', shape: ['..##..', '.####.', '######', '######', '.#..#.'], mix: [5, 2, 3, 2], ob: { rev: 4, ice: 3, bolt: 2 }, par: [17, 25], slack: 2 },
  { n: 'Octopus', th: 'ocean', shape: ['.####.', '######', '######', '#.##.#'], mix: [5, 2, 3, 2], ob: { twin: [2, 2], bolt: 2 }, par: [16, 24], slack: 2,
    tip: 'Twin rings share a chain badge. Turn one and every twin of that colour turns with it.' },
  { n: 'Coral Reef', th: 'ocean', shape: ['#.#.#.', '######', '.#####', '######', '#.#.#.'], mix: [5, 2, 3, 2], ob: { twin: [2, 3], ice: 2, bolt: 2 }, par: [18, 27], slack: 2 },
  { n: 'Lighthouse', th: 'ocean', shape: ['..##..', '.####.', '..##..', '..##..', '.####.', '######'], mix: [5, 2, 3, 2], ob: { twin: [3], rev: 3, bolt: 2 }, par: [16, 24], slack: 2 },
  { n: 'Whirlpool', th: 'ocean', shape: ['######', '##..##', '#....#', '#....#', '##..##', '######'], mix: [5, 2, 3, 2], ob: { twin: [2, 2], rev: 3, ice: 2, bolt: 2 }, par: [18, 27], slack: 2 },
  // ---- Starry Night
  { n: 'Crescent Moon', th: 'space', shape: ['..####', '.###..', '###...', '###...', '.###..', '..####'], mix: [5, 2, 3, 2], ob: { twin: [2, 2], rev: 3, ice: 2, bolt: 2 }, par: [18, 27], slack: 2 },
  { n: 'Rocket', th: 'space', shape: ['..##..', '.####.', '.####.', '.####.', '######', '#.##.#'], mix: [5, 2, 3, 2], ob: { twin: [2, 3], rev: 3, ice: 3, bolt: 2 }, par: [20, 30], slack: 2 },
  { n: 'Saturn', th: 'space', shape: ['.####.', '######', '######', '######', '.####.'], mix: [5, 2, 3, 2], ob: { twin: [3, 2], rev: 4, ice: 3, bolt: 2 }, par: [21, 32], slack: 2 },
  { n: 'Constellation', th: 'space', shape: ['##..##', '##..##', '######', '######', '##..##', '##..##'], mix: [5, 2, 3, 2], ob: { twin: [2, 2, 2], rev: 4, ice: 3, bolt: 3 }, par: [22, 34], slack: 2 },
  { n: 'Galaxy', th: 'space', shape: ['.####.', '######', '##..##', '##..##', '######', '.####.'], mix: [5, 2, 3, 2], ob: { twin: [3, 3], rev: 4, ice: 3, bolt: 3 }, par: [22, 34], slack: 2 },
  { n: 'Starlight', th: 'space', shape: ['..##..', '######', '######', '.####.', '######', '##..##'], mix: [5, 2, 3, 2], ob: { twin: [3, 2, 2], rev: 4, ice: 4, bolt: 3 }, par: [24, 36], slack: 2 },
];

function seeded(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const ARC = [0b0111, 0b0011, 0b1111, 0]; // C, U, O, rod

function pickW(rnd, w) { const t = w.reduce((a, b) => a + b, 0); let x = rnd() * t; for (let k = 0; k < w.length; k++) { x -= w[k]; if (x < 0) return k; } return w.length - 1; }
function bits(m) { const o = []; for (let d = 0; d < 4; d++) if (m & (1 << d)) o.push(d); return o; }

function candidate(plan, rnd) {
  const cells = [];
  plan.shape.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') cells.push([r, c]); }));
  const has = new Set(cells.map(([r, c]) => r * 64 + c));
  const pieces = cells.map(([r, c]) => {
    const nbs = [0, 1, 2, 3].filter((d) => has.has((r + E.DR[d]) * 64 + c + E.DC[d]));
    const k = pickW(rnd, plan.mix);
    const arc = ARC[k];
    let clasp;
    if (k === 3) {
      // rod: straight (two opposite clasps), elbow, or a single clasp
      const v = rnd();
      clasp = v < 0.4 ? 0b0101 : v < 0.85 ? 0b0011 : 0b0001;
    } else {
      // one or two clasps on covered sides; more neighbours, more clasps
      const sides = bits(arc);
      const want = nbs.length >= 3 && rnd() < 0.55 ? 2 : 1;
      clasp = 0;
      const pool = sides.slice();
      for (let q = 0; q < want && pool.length; q++) clasp |= 1 << pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    }
    return [r, c, arc, clasp, Math.floor(rnd() * 4), '', -1];
  });
  // obstacles: distinct pieces
  const free = pieces.map((_, i) => i);
  const take = (filter) => {
    const opts = free.filter((i) => filter(pieces[i]));
    if (!opts.length) return -1;
    const i = opts[Math.floor(rnd() * opts.length)];
    free.splice(free.indexOf(i), 1);
    return i;
  };
  const ob = plan.ob;
  for (let q = 0; q < (ob.bolt || 0); q++) { const i = take((p) => p[2] && p[2] !== 15); if (i >= 0) pieces[i][5] += 'b'; }
  for (let q = 0; q < (ob.ice || 0); q++) { const i = take(() => true); if (i >= 0) pieces[i][5] += 'f'; }
  for (let q = 0; q < (ob.rev || 0); q++) { const i = take((p) => p[2] !== 15 || p[3] !== 0); if (i >= 0) pieces[i][5] += 'r'; }
  (ob.twin || []).forEach((size, g) => {
    for (let q = 0; q < size; q++) { const i = take((p) => p[2] !== 0); if (i >= 0) pieces[i][5] += 't' + g; }
  });
  // items in rings (not rods): about half the rings, the three kinds in turn
  let it = Math.floor(rnd() * 3);
  pieces.forEach((p) => { if (p[2] && rnd() < 0.55) p[6] = it++ % 3; });
  // no piece may start free: re-turn free pieces (and then their neighbours) until everything is held
  const level = { pieces, items: T[plan.th] };
  for (let tries = 0; tries < 400; tries++) {
    const G = E.parse(level), s = E.init(G);
    const held = new Uint8Array(G.n);
    for (const [a, b] of E.locks(G, s)) { held[a] = 1; held[b] = 1; }
    const loose = [];
    for (let i = 0; i < G.n; i++) if (!held[i]) loose.push(i);
    if (!loose.length) return level;
    const i = loose[Math.floor(rnd() * loose.length)];
    const nb = G.nb[i].filter((j) => j >= 0);
    const j = rnd() < 0.6 || !nb.length ? i : nb[Math.floor(rnd() * nb.length)];
    pieces[j][4] = Math.floor(rnd() * 4);
    if (tries > 200 && rnd() < 0.3) {
      // a stubborn piece: give it an extra clasp toward a neighbour
      const p = pieces[i];
      const d = G.nb[i].findIndex((x) => x >= 0);
      const m = d >= 0 ? E.rotMask(1 << d, 4 - p[4]) : 0;
      if (m && (!p[2] || p[2] & m)) p[3] |= m;
    }
  }
  return null;
}

function parOf(level, quick) {
  const G = E.parse(level), s = E.init(G);
  let best = null;
  const runs = quick ? [{ width: 250 }] : [{ width: 2500 }, { width: 1200, rnd: 0.6, seed: 7 }, { width: 1200, rnd: 0.9, seed: 99 }, { width: 6000 }];
  for (const o of runs) {
    const r = E.solve(G, s, o);
    if (r && (!best || r.moves < best.moves)) best = r;
  }
  return best;
}

function build(plan, li) {
  const rnd = seeded(9000 + li * 7919);
  const hi = plan.par[1];
  let best = null;
  const t0 = Date.now();
  for (let k = 0; k < 220 && Date.now() - t0 < 25000; k++) {
    const lv = candidate(plan, rnd);
    if (!lv) continue;
    const q = parOf(lv, true);
    if (!q || q.moves > hi + 6) continue;
    const score = q.moves > hi ? hi - (q.moves - hi) * 0.5 : q.moves;
    if (!best || score > best.score) best = { lv, score, q: q.moves };
    if (q.moves >= hi) break;
  }
  if (!best) throw new Error('no level for ' + plan.n);
  const r = parOf(best.lv, false);
  const out = { name: plan.n, theme: plan.th, items: best.lv.items, pieces: best.lv.pieces, par: r.moves, limit: r.moves + plan.slack, sol: r.path };
  if (plan.tip) out.tip = plan.tip;
  return out;
}

function verify(lv) {
  // replay the stored solution
  const G = E.parse(lv);
  let s = E.init(G);
  for (const i of lv.sol) { const r = E.tap(G, s, i); if (!r) return 'bad tap ' + i; s = r.st; }
  if (E.left(s)) return 'not cleared';
  if (lv.sol.length !== lv.par || lv.limit < lv.par) return 'par mismatch';
  const s0 = E.init(G), h = new Uint8Array(G.n);
  for (const [a, b] of E.locks(G, s0)) { h[a] = 1; h[b] = 1; }
  if (h.some((x) => !x)) return 'a piece starts free';
  return '';
}

if (CHECK) {
  new Function(readFileSync(join(dir, 'levels.js'), 'utf8'))();
  const L = globalThis.RING_LEVELS;
  let bad = 0;
  L.forEach((lv, i) => { const e = verify(lv); if (e) { bad++; console.log(`L${i + 1} ${lv.name}: ${e}`); } else console.log(`L${i + 1} ${lv.name}: ok  pieces ${lv.pieces.length}  par ${lv.par}  limit ${lv.limit}`); });
  if (bad || L.length !== 30) { console.error(bad + ' bad'); process.exit(1); }
  console.log('all ' + L.length + ' levels clear');
} else {
  let prev = [];
  try { new Function(readFileSync(join(dir, 'levels.js'), 'utf8'))(); prev = globalThis.RING_LEVELS || []; } catch (e) { /* first run */ }
  const out = [];
  PLAN.forEach((plan, li) => {
    if (ONLY && ONLY !== li + 1 && prev[li]) { out.push(prev[li]); return; }
    const t = Date.now();
    const lv = build(plan, li);
    const e = verify(lv);
    if (e) throw new Error(plan.n + ': ' + e);
    console.log(`L${li + 1} ${plan.n}: pieces ${lv.pieces.length} par ${lv.par} (range ${plan.par}) limit ${lv.limit}  ${((Date.now() - t) / 1000).toFixed(1)}s`);
    out.push(lv);
  });
  const body = out.map((lv) => '  ' + JSON.stringify(lv)).join(',\n');
  writeFileSync(join(dir, 'levels.js'),
    `/* Ringlet levels, generated by scripts/gen-ringlet.mjs: do not edit by hand. Piece key in engine.js. sol = one clearing sequence. */\nglobalThis.RING_LEVELS = [\n${body}\n];\n`);
  console.log('wrote', out.length, 'levels');
}
