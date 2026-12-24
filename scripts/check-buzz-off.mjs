// Plays every Buzz Off level headlessly with its stored solution stroke over many bee seeds, and checks that
// (1) the solution is a legal stroke within the ink budget, (2) it survives almost every seed, and
// (3) doing nothing loses, so the level is not trivial.
// A level that comes out close to the limit is played on more seeds: 16 are too few to tell 87% from 96%.
// Usage: node scripts/check-buzz-off.mjs [levelNumber] [--seeds N] [--verbose]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'buzz-off');
for (const f of ['engine.js', 'levels.js']) new Function(readFileSync(join(dir, f), 'utf8'))();
const E = globalThis.BuzzEngine, LEVELS = globalThis.BUZZ_LEVELS;

const args = process.argv.slice(2);
const only = args.find((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--seeds');
const si = args.indexOf('--seeds');
const SEEDS = si >= 0 ? +args[si + 1] : 16;
const LIMIT = 0.9, CLOSE = 0.12, MORE = 4; // within CLOSE of the limit: MORE times the seeds
const verbose = args.includes('--verbose');

function run(L, stroke, seed) {
  const sim = E.create(L, seed);
  sim.release(stroke);
  let guard = 0;
  while ((sim.state === 'run') && guard++ < 20000) { sim.step(); sim.ev.length = 0; }
  return { state: sim.state, why: sim.why, at: sim.loseAt };
}

function legal(L, stroke) {
  const sim = E.create(L, 1);
  for (let i = 0; i < stroke.length; i++) {
    const [x, y] = stroke[i];
    if (!sim.canDraw(x, y)) return `point ${i} (${x},${y}) is blocked`;
    if (i && !sim.segClear(stroke[i - 1][0], stroke[i - 1][1], x, y)) return `segment ${i - 1}->${i} is blocked`;
  }
  return null;
}

// The obvious answer: a plain dome over each hamster. A good level (after the first) should not fall to it.
function naive(L) {
  let best = 0, tried = 0;
  const p0 = L.pets;
  const xs = p0.map((p) => p.x), cx = (Math.min(...xs) + Math.max(...xs)) / 2, span = (Math.max(...xs) - Math.min(...xs)) / 2;
  const base = Math.max(...p0.map((p) => p.y)) + E.PET_R + 0.5 - 6.5;
  for (const extra of [8, 18, 30, 45]) {
    const r = span + E.PET_R + E.LINE_R + extra + 8;
    const stroke = Array.from({ length: 25 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 24; return [cx + r * Math.cos(a), base + (r * 0.9 + 6) * Math.sin(a)]; });
    if (legal(L, stroke) || E.strokeLength(stroke) > L.ink) continue;
    tried++;
    let w = 0;
    for (let s = 1; s <= 6; s++) if (run(L, stroke, s * 3571).state === 'won') w++;
    best = Math.max(best, w);
  }
  return tried ? `${best}/6` : 'n/a';
}

let bad = 0;
LEVELS.forEach((L, i) => {
  const id = i + 1;
  if (only && +only !== id) return;
  const len = E.strokeLength(L.sol);
  const err = legal(L, L.sol);
  let wins = 0; const fails = {};
  let seeds = 0;
  const play = (n) => {
    while (seeds < n) {
      const r = run(L, L.sol, ++seeds * 7919);
      if (r.state === 'won') wins++; else fails[r.why] = (fails[r.why] || 0) + 1;
    }
  };
  play(SEEDS);
  if (wins < SEEDS && Math.abs(wins / SEEDS - LIMIT) < CLOSE) play(SEEDS * MORE);
  let empty = 0; const ew = {};
  for (let s = 1; s <= 6; s++) { const r = run(L, null, s * 104729); if (r.state === 'lost') { empty++; ew[r.why] = (ew[r.why] || 0) + 1; } }
  const ok = !err && wins / seeds >= LIMIT && empty === 6 && len <= L.ink;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${String(id).padStart(2)} ${L.name.padEnd(20)} solution ${wins}/${seeds}  ink ${Math.round(len)}/${L.ink} (${Math.round((len / L.ink) * 100)}%)  empty-loses ${empty}/6` +
    `  naive-dome ${naive(L)}` + (err ? `  ILLEGAL: ${err}` : '') + (Object.keys(fails).length ? `  fails ${JSON.stringify(fails)}` : '') + (verbose ? `  empty ${JSON.stringify(ew)}` : ''));
});
console.log(bad ? `\n${bad} level(s) need work.` : '\nAll levels pass.');
process.exitCode = bad ? 1 : 0;
