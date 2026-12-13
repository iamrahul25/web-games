// Checks the Stack Tower level generator: every level is deterministic, reaches its target height, introduces each
// mechanic on its own level (and never before), and every floor can be dropped perfectly by a human: the checker runs
// the game's own slab motion and looks for a moment when the slab is centred, moving slowly enough to hit, at full
// length, and no drone beam is on the tower. Run: npm run check:stack
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ST = require('../public/stack-tower/gen.js');
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const KINDS = ['plain', 'rush', 'golden', 'ice', 'heavy', 'crumble'];
const MIN_WINDOW = 0.034; // seconds: the slab must spend at least this long inside the perfect zone
const DT = 1 / 480;

function checkFloor(f, where, base, tol) {
  if (!['x', 'z', 'd'].includes(f.axis)) bad(where, `axis ${f.axis}`);
  if (f.side !== 1 && f.side !== -1) bad(where, `side ${f.side}`);
  if (!KINDS.includes(f.kind)) bad(where, `kind ${f.kind}`);
  if (f.h !== (f.kind === 'heavy' ? 2 : 1)) bad(where, `height ${f.h} for ${f.kind}`);
  if (!(f.speed >= 1.5 && f.speed <= 5.6)) bad(where, `speed ${f.speed}`);
  if (f.breath && f.fickle) bad(where, 'stretchy and fickle');
  if (f.pulse && !(f.pulse > 0 && f.pulse <= 0.6)) bad(where, `pulse ${f.pulse}`);
  if (f.wind && !(Math.abs(f.wind) <= 0.5)) bad(where, `wind ${f.wind}`);
  if (f.ice && !(f.ice > 0 && f.ice <= 0.55)) bad(where, `ice ${f.ice}`);
  if ((f.kind === 'ice') !== !!f.ice) bad(where, 'ice slide without an ice slab');
  if (f.kind === 'heavy' && f.axis === 'd') bad(where, 'heavy diagonal slab');
  if (f.kind === 'rush' && (f.pulse || f.wind)) bad(where, 'rush slab with surge or wind');
  if (f.drones && f.axis === 'd') bad(where, 'drone on a diagonal floor');
  if (f.gem && f.power) bad(where, 'gem and power on one slab');
  if (f.gem) {
    const [gx, gz] = f.gem, s = Math.max(Math.abs(gx), Math.abs(gz));
    if (s < 0.15 || s > 0.45) bad(where, `gem offset ${s}`);
    if (f.axis === 'x' && gz !== 0) bad(where, 'gem off the travel axis');
    if (f.axis === 'z' && gx !== 0) bad(where, 'gem off the travel axis');
  }
  if (f.power && !['slow', 'auto', 'widen'].includes(f.power)) bad(where, `power ${f.power}`);
  // a perfect drop must be possible within 25 seconds
  const half = base / 2;
  const st = ST.startMotion(f, f.axis === 'd' ? half * Math.SQRT2 : half);
  let ok = false;
  for (let t = 0; t < 25 && !ok; t += DT) {
    const sp = ST.step(st, f, DT);
    const land = st.u + (f.ice ? f.ice * st.dir : 0);
    const off = f.axis === 'd' ? land / Math.SQRT2 : land;
    if (Math.abs(off) > tol * 0.5) continue;
    if (ST.stretch(f, st) < 0.95) continue;
    if (ST.droneOn(f, st.t, half)) continue;
    const along = f.axis === 'd' ? sp / Math.SQRT2 : sp;
    if ((2 * tol) / along < MIN_WINDOW) continue;
    ok = true;
  }
  if (!ok) bad(where, `no fair perfect drop (${JSON.stringify(f)})`);
}

const rows = [];
for (let n = 1; n <= ST.LEVELS; n++) {
  const lv = ST.level(n);
  const w = `L${n}`;
  if (JSON.stringify(lv) !== JSON.stringify(ST.level(n))) bad(w, 'not deterministic');
  const height = lv.floors.reduce((a, f) => a + f.h, 0);
  if (height !== lv.target) bad(w, `floors add up to ${height}, target ${lv.target}`);
  if (lv.boss !== (n % 10 === 0)) bad(w, 'boss flag');
  if (lv.boss && !lv.bossName) bad(w, 'boss without a name');
  if (!(lv.stars[0] < lv.stars[1] && lv.stars[1] <= lv.floors.length)) bad(w, `star thresholds ${lv.stars}`);
  if (!(lv.base >= 2.5 && lv.base <= 3.4)) bad(w, `base ${lv.base}`);
  lv.floors.forEach((f, i) => checkFloor(f, `${w} floor ${i}`, lv.base, lv.tol));
  for (const f of ST.FEATURES) {
    if (f.meta) continue;
    const count = lv.floors.filter(ST.shows[f.k]).length;
    if (n < f.at && count) bad(w, `${f.k} appears before level ${f.at}`);
    if (n === f.at && count < 2) bad(w, `introduces ${f.k} but shows it ${count} time(s)`);
  }
  if (lv.intro && lv.intro.at !== n) bad(w, 'intro on the wrong level');
  rows.push({ n, target: lv.target, drops: lv.floors.length, gems: lv.floors.filter((f) => f.gem).length, golden: lv.floors.filter((f) => f.kind === 'golden').length });
}
const prev = rows.map((r) => r.target);
for (let i = 1; i < prev.length; i++) if (rows[i].n % 10 !== 0 && rows[i - 1].n % 10 !== 0 && prev[i] < prev[i - 1]) bad(`L${rows[i].n}`, 'target lower than the level before');

for (let seed = 1; seed <= 12; seed++) {
  for (let i = 0; i < 300; i++) checkFloor(ST.endlessFloor(seed, i), `endless ${seed}/${i}`, ST.baseSize(0), ST.endlessTol(i));
}
for (let day = 0; day < 40; day++) {
  const dt = new Date(Date.UTC(2026, 0, 1) + day * 86400000);
  const key = dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
  const lv = ST.daily(key);
  if (JSON.stringify(lv) !== JSON.stringify(ST.daily(key))) bad(`daily ${key}`, 'not deterministic');
  if (lv.floors.reduce((a, f) => a + f.h, 0) !== lv.target) bad(`daily ${key}`, 'height does not match target');
  lv.floors.forEach((f, i) => checkFloor(f, `daily ${key} floor ${i}`, lv.base, lv.tol));
}

console.log(`${ST.LEVELS} levels, targets ${Math.min(...prev)}-${Math.max(...prev)} floors, ${rows.reduce((a, r) => a + r.gems, 0)} gem slabs, ${rows.reduce((a, r) => a + r.golden, 0)} golden slabs`);
for (const t of ST.TIERS) {
  const ls = rows.filter((r) => r.n >= t.from && r.n <= t.to);
  console.log(`  ${t.name.padEnd(7)} levels ${t.from}-${t.to}: avg target ${(ls.reduce((a, r) => a + r.target, 0) / ls.length).toFixed(1)}, avg drops ${(ls.reduce((a, r) => a + r.drops, 0) / ls.length).toFixed(1)}`);
}
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems.slice(0, 60)) console.log('  ' + p);
  process.exit(1);
}
console.log('all good');
