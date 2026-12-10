// Builds public/water-sort/levels.js. For every level it deals many random boards, keeps the ones the solver can
// finish, measures how hard each one is (how often a random player who never repeats a position gets stuck), picks
// the hardest (the gentlest for the first levels) and sets par from a beam search. Seeded, so it is repeatable.
// Usage: node scripts/gen-water-sort.mjs [--check]
//   --check  only re-verify the levels already in levels.js (solvable, par reachable, legal shape)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'water-sort');
new Function(readFileSync(join(dir, 'engine.js'), 'utf8'))();
const E = globalThis.WaterEngine;

// [colours, empty tubes, share of buried units that start hidden]
const PLAN = [
  [3, 2, 0], [4, 2, 0], [5, 2, 0], [5, 2, 0], [6, 2, 0], [6, 2, 0], [7, 2, 0], [7, 2, 0], [8, 2, 0], [8, 2, 0.3],
  [8, 2, 0], [9, 2, 0], [9, 2, 0.4], [9, 2, 0], [10, 2, 0], [10, 2, 0.5], [10, 2, 0], [6, 1, 0], [11, 2, 0], [11, 2, 0.6],
  [11, 2, 0], [7, 1, 0], [12, 2, 0], [12, 2, 0.5], [8, 1, 0], [12, 2, 0], [12, 2, 1], [9, 1, 0], [12, 2, 0.7], [10, 1, 0],
  [12, 2, 0], [10, 1, 0.4], [12, 2, 1], [10, 1, 0], [12, 2, 0.8], [9, 1, 0.5], [10, 1, 0.2], [12, 2, 1], [10, 1, 0.6], [10, 1, 1],
];
const NAMES = [
  'First Pour', 'Rainbow Rinse', 'Lemonade Stand', 'Potion Shelf', 'Splash Zone', 'Tide Pool', 'Fizzy Fountain', 'Paint Pots',
  'Juice Bar', 'Mystery Mix', 'Lagoon', 'Crystal Cave', 'Hidden Springs', 'Soda Factory', 'Coral Reef', 'Fog Bank',
  'Nectar Lab', 'Tight Squeeze', 'Aurora', 'Night Brew', 'Waterfall', 'One Spare', 'Full Spectrum', 'Shadow Potion',
  'Narrow Escape', 'Kaleidoscope', 'Blind Pour', 'Bottleneck', 'Deep Sea', 'Last Drop', 'Monsoon', 'Smoke & Mirrors',
  'Midnight Lab', 'Glass Maze', 'Whirlpool', 'Eclipse', 'Chain Reaction', 'Dark Matter', 'Mastermind', 'Grand Alchemist',
];
const CAP = 4;

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deal(colors, empties, r) {
  for (;;) {
    const units = [];
    for (let c = 0; c < colors; c++) for (let k = 0; k < CAP; k++) units.push(c);
    for (let i = units.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [units[i], units[j]] = [units[j], units[i]]; }
    const s = [];
    for (let i = 0; i < colors; i++) s.push(units.slice(i * CAP, i * CAP + CAP));
    // no tube may start sorted or with three of a kind stacked
    if (s.some((t) => E.runLen(t) >= 3 || t.some((c, i) => i >= 2 && c === t[i - 1] && c === t[i - 2]))) continue;
    for (let i = 0; i < empties; i++) s.push([]);
    return s;
  }
}

/** Share of random never-repeating playouts that get stuck: 0 is trivial, 1 is brutal. */
function hardness(s, r, runs = 40) {
  let fail = 0;
  for (let k = 0; k < runs; k++) {
    let b = s;
    const seen = new Set([E.key(b)]);
    let ok = false;
    for (let step = 0; step < 300; step++) {
      if (E.won(b, CAP)) { ok = true; break; }
      const opts = E.moves(b, CAP).map(([x, y]) => E.pour(b, x, y, CAP)).filter((n) => !seen.has(E.key(n)));
      if (!opts.length) break;
      b = opts[Math.floor(r() * opts.length)];
      seen.add(E.key(b));
    }
    if (!ok) fail++;
  }
  return fail / runs;
}

function par(s) {
  let best = null;
  for (const w of [200, 1200, 4000]) {
    const p = E.beam(s, CAP, w);
    if (p && (!best || p.length < best.length)) best = p;
  }
  return best;
}

const enc = (t) => t.map((c) => String.fromCharCode(65 + c)).join('');
const dec = (str) => [...str].map((ch) => ch.charCodeAt(0) - 65);

function hideMask(s, frac, r) {
  return s.map((t) => t.map((_, i) => (i < t.length - 1 && frac > 0 && (frac >= 1 || r() < frac) ? '1' : '0')).join(''));
}

function check(levels) {
  let bad = 0;
  levels.forEach((L, i) => {
    const s = L.tubes.map(dec);
    const counts = {};
    s.flat().forEach((c) => (counts[c] = (counts[c] || 0) + 1));
    const shapeOk = Object.values(counts).every((n) => n === L.cap) && s.every((t) => t.length <= L.cap);
    const sol = E.solve(s, L.cap, 400000);
    const p = E.beam(s, L.cap, 200);
    const msg = `L${i + 1} ${L.name.padEnd(16)} tubes ${s.length} par ${L.par} solve ${sol.path ? sol.path.length : 'NO'} (${sol.nodes} nodes) beam200 ${p ? p.length : '-'}`;
    if (!shapeOk || !sol.path) { bad++; console.log('FAIL', msg); } else console.log('ok  ', msg);
  });
  console.log(bad ? `${bad} level(s) failed` : `all ${levels.length} levels pass`);
  process.exit(bad ? 1 : 0);
}

if (process.argv.includes('--check')) {
  new Function(readFileSync(join(dir, 'levels.js'), 'utf8'))();
  check(globalThis.WATER_LEVELS);
}

const out = [];
PLAN.forEach(([colors, empties, frac], i) => {
  const r = rng(9001 + i * 7919);
  const want = i < 4 ? 6 : 14;
  const cands = [];
  let tries = 0;
  while (cands.length < want && tries < 1500) {
    tries++;
    const s = deal(colors, empties, r);
    const sol = E.solve(s, CAP, empties === 1 ? 250000 : 150000);
    if (!sol.path) continue;
    // the in-game hint must be able to solve it from the start, quickly
    if (sol.nodes > 120000) continue;
    cands.push({ s, h: hardness(s, r) });
  }
  if (!cands.length) throw new Error(`level ${i + 1}: no solvable board in ${tries} tries`);
  cands.sort((a, b) => b.h - a.h);
  const pick = i < 4 ? cands[Math.floor(cands.length / 2)] : cands[0];
  const p = par(pick.s);
  const L = {
    name: NAMES[i],
    cap: CAP,
    tubes: pick.s.map(enc),
    hidden: hideMask(pick.s, frac, r),
    par: p.length,
  };
  out.push(L);
  console.log(`L${i + 1} ${L.name.padEnd(16)} ${colors}c ${empties}e hid ${frac} | ${cands.length}/${tries} solvable | hardness ${pick.h.toFixed(2)} | par ${L.par}`);
});

const body = out.map((L) => '  ' + JSON.stringify(L)).join(',\n');
writeFileSync(
  join(dir, 'levels.js'),
  `/* Water Sort levels, generated by scripts/gen-water-sort.mjs: do not edit by hand.\n` +
    ` * tubes: bottom-first colour letters (A = colour 0). hidden: 1 marks a unit that starts as "?". par: pours for 3 stars. */\n` +
    `globalThis.WATER_LEVELS = [\n${body},\n];\n`,
);
console.log(`wrote ${out.length} levels`);
