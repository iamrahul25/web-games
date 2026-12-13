// Checks the Helix Drop level generator: every level is deterministic, every floor can be passed, the start is safe,
// and a level that introduces a feature actually contains it. Run: npm run check:helix
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HD = require('../public/helix-drop/gen.js');
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);

const has = {
  danger: (r) => r.slices.includes('danger'),
  fragile: (r) => r.slices.includes('fragile'),
  spin: (r) => r.spin !== 0,
  jelly: (r) => r.slices.includes('jelly'),
  power: (r) => !!r.power,
  pulse: (r) => r.slices.includes('pulse'),
  blade: (r) => !!r.blade,
  ghost: (r) => r.slices.includes('ghost'),
  slider: (r) => !!r.slider,
  reverse: (r) => r.spin < 0,
  glass: (r) => !!r.glass,
};

function checkRing(r, where, first) {
  if (r.slices.length !== HD.SLICES) return bad(where, `${r.slices.length} slices`);
  const gaps = r.slices.filter((s) => s === 'gap').length;
  if (gaps < 2) bad(where, 'gap narrower than two slices');
  if (gaps > 4) bad(where, `gap of ${gaps} slices`);
  // the gap is one run of slices, so the ball can always line up with it
  const runs = r.slices.filter((s, i) => s === 'gap' && r.slices[(i + HD.SLICES - 1) % HD.SLICES] !== 'gap').length;
  if (runs !== 1) bad(where, `${runs} gap runs`);
  const plain = r.slices.filter((s) => s === 'safe').length;
  if (!r.glass && plain < 2) bad(where, `only ${plain} safe slabs`);
  if (r.glass && r.slices.some((s) => s !== 'gap' && s !== 'fragile')) bad(where, 'glass floor with other slabs');
  if (first) {
    for (const k of [2, 3, 4]) if (r.slices[k] !== 'safe') bad(where, `start slab ${k} is ${r.slices[k]}`);
    if (r.spin || r.blade || r.slider) bad(where, 'first floor has a hazard');
  }
  if (Math.abs(r.spin) > 2.6) bad(where, `spin ${r.spin.toFixed(2)} too fast`);
}

const rows = [];
for (let n = 1; n <= HD.LEVELS; n++) {
  const lv = HD.level(n);
  if (JSON.stringify(lv) !== JSON.stringify(HD.level(n))) bad(`L${n}`, 'not deterministic');
  const last = lv.rings[lv.rings.length - 1];
  if (!last.finish || lv.rings.slice(0, -1).some((r) => r.finish)) bad(`L${n}`, 'finish floor is not last');
  lv.rings.slice(0, -1).forEach((r, i) => checkRing(r, `L${n} floor ${i}`, i === 0));
  for (const f of HD.FEATURES) {
    const count = lv.rings.filter((r) => !r.finish && has[f.k](r)).length;
    if (n < f.at && count) bad(`L${n}`, `${f.k} appears before level ${f.at}`);
    if (n === f.at && !count) bad(`L${n}`, `introduces ${f.k} but has none`);
  }
  if (lv.boss !== (n % 10 === 0)) bad(`L${n}`, 'boss flag');
  rows.push({ n, floors: lv.rings.length - 1, gems: lv.rings.filter((r) => r.gem).length });
}
for (let seed = 1; seed <= 20; seed++) for (let i = 0; i < 400; i++) checkRing(HD.endlessRing(seed, i), `endless ${seed}/${i}`, i === 0);

const floors = rows.map((r) => r.floors);
console.log(`${HD.LEVELS} levels, ${Math.min(...floors)}-${Math.max(...floors)} floors, ${rows.reduce((a, r) => a + r.gems, 0)} gems`);
for (const t of HD.TIERS) {
  const ls = rows.filter((r) => r.n >= t.from && r.n <= t.to);
  console.log(`  ${t.name.padEnd(7)} levels ${t.from}-${t.to}: avg ${(ls.reduce((a, r) => a + r.floors, 0) / ls.length).toFixed(1)} floors`);
}
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems.slice(0, 60)) console.log('  ' + p);
  process.exit(1);
}
console.log('all good');
