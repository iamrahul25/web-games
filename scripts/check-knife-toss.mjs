// Checks the Knife Toss level generator: every level is deterministic, nothing on a target overlaps, every target has
// room to spare for its knives, orbiting pebbles leave the throwing line open most of the time, spins stay within a
// fair speed, and a level that introduces a feature actually contains it. Run: npm run check:knife
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const KT = require('../public/knife-toss/gen.js');
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);

const has = {
  gem: (t) => t.gems.length > 0,
  stuck: (t) => t.stuck.length > 0,
  swing: (t) => t.spin.type === 'swing',
  boss: (t) => !!t.boss,
  pulse: (t) => t.spin.type === 'pulse',
  gold: (t) => t.gems.some((g) => g.gold),
  plate: (t) => t.plates.length > 0,
  flip: (t) => t.flip,
  ramp: (t) => t.spin.type === 'ramp',
  orbit: (t) => t.orbit.length > 0,
  chaos: (t) => t.spin.type === 'chaos',
  small: (t) => t.r < KT.R,
  twin: (t) => t.orbit.length >= 2,
};

function checkTarget(t, where, n) {
  if (t.knives < 4 || t.knives > 14) bad(where, `${t.knives} knives`);
  const cap = KT.capacity(t);
  if (cap < t.knives + 3) bad(where, `room for ${cap} knives, needs ${t.knives} plus slack`);
  const sep = KT.sepAt(t.r);
  // stuck knives apart from each other, gems and plates
  for (let i = 0; i < t.stuck.length; i++) {
    for (let j = i + 1; j < t.stuck.length; j++) if (KT.adist(t.stuck[i], t.stuck[j]) < sep * 1.5) bad(where, 'stuck knives touch');
    for (const p of t.plates) if (KT.adist(t.stuck[i], p.a) < p.w + sep) bad(where, 'stuck knife on a plate');
    for (const g of t.gems) if (KT.adist(t.stuck[i], g.a) < (KT.GEM_R + KT.KNIFE_HW) / (t.r + KT.GEM_OUT)) bad(where, 'stuck knife on a gem');
  }
  for (const g of t.gems) for (const p of t.plates) if (KT.adist(g.a, p.a) < p.w + 0.1) bad(where, 'gem over a plate');
  for (let i = 0; i < t.plates.length; i++) for (let j = i + 1; j < t.plates.length; j++) {
    if (KT.adist(t.plates[i].a, t.plates[j].a) < t.plates[i].w + t.plates[j].w) bad(where, 'plates overlap');
  }
  // the spin: sample a minute of it; never faster than 6.5 rad/s, and the target must actually turn
  let peak = 0, turned = 0;
  for (let s = 0; s < 6000; s++) { const w = KT.omega(t.spin, s / 100); peak = Math.max(peak, Math.abs(w)); turned += Math.abs(w) / 100; }
  if (peak > 6.5) bad(where, `spins at ${peak.toFixed(2)} rad/s`);
  if (turned < 30) bad(where, 'barely turns');
  // pebbles: the throwing line (straight below the centre) must be clear at least 80% of the time
  if (t.orbit.length) {
    let clear = 0;
    const N = 4000;
    for (let s = 0; s < N; s++) {
      const time = (s / N) * 20;
      const hit = t.orbit.some((o) => {
        const a = o.ph + o.w * time;
        const x = Math.cos(a) * o.rr;
        const y = Math.sin(a) * o.rr;
        return y > 0 && Math.abs(x) < KT.PEBBLE_R + KT.KNIFE_HW + 4;
      });
      if (!hit) clear++;
    }
    if (clear / N < 0.8) bad(where, `pebbles block the line ${(100 - (clear / N) * 100).toFixed(0)}% of the time`);
    for (const o of t.orbit) if (o.rr - KT.PEBBLE_R < t.r + KT.GEM_OUT + KT.GEM_R) bad(where, 'pebble orbit scrapes the rim');
  }
  if (n !== undefined && n <= 25 && t.spin.type !== 'steady' && Math.abs(t.spin.s) > 3.6) bad(where, 'too fast for Easy');
}

let total = 0;
for (let n = 1; n <= KT.LEVELS; n++) {
  const L = KT.level(n);
  if (JSON.stringify(L) !== JSON.stringify(KT.level(n))) bad(`level ${n}`, 'not deterministic');
  if (!L.targets.length) bad(`level ${n}`, 'no targets');
  if ((n % 10 === 0) !== !!L.targets[L.targets.length - 1].boss) bad(`level ${n}`, 'boss placement');
  L.targets.forEach((t, i) => { checkTarget(t, `level ${n} target ${i + 1}`, n); total++; });
  if (L.intro) {
    const f = has[L.intro.k];
    if (!L.targets.some(f)) bad(`level ${n}`, `introduces ${L.intro.k} but has none`);
  }
  // no feature before it is introduced
  for (const F of KT.FEATURES) {
    if (n >= F.at || F.k === 'boss') continue;
    if (L.targets.some(has[F.k])) bad(`level ${n}`, `has ${F.k} before level ${F.at}`);
  }
}
// Endless: an empty wheel, unlimited knives, and a room count that falls with every knife until the wheel is full
for (let i = 0; i < 60; i++) {
  const t = KT.endlessWheel(i);
  total++;
  if (t.knives !== Infinity || t.stuck.length || t.plates.length || t.orbit.length) bad(`endless ${i}`, 'not an open wheel');
  // the random spin: turns both ways within a minute and never gets too fast
  let lo = 0, hi = 0;
  for (let s = 0; s < 3600; s++) { KT.wander(t.spin, 1 / 60, 50, Math.random); lo = Math.min(lo, t.spin.s); hi = Math.max(hi, t.spin.s); }
  if (lo > -0.4 || hi < 0.4 || Math.max(-lo, hi) > 2.7) bad(`endless ${i}`, `spin from ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
  const sep = KT.sepAt(t.r), inn = [];
  let left = KT.room(inn, t.r);
  for (let k = 0; left > 0 && k < 1e5; k++) {
    const a = ((i * 0.37 + k * 2.39996) % (Math.PI * 2));
    if (inn.some((b) => KT.adist(a, b) < sep)) continue;
    inn.push(a);
    const now = KT.room(inn, t.r);
    if (now >= left) bad(`endless ${i}`, `room went from ${left} to ${now}`);
    left = now;
  }
  if (left > 0 || inn.length < 25) bad(`endless ${i}`, `ended with ${inn.length} knives in and room for ${left}`);
}
for (const day of [20261213, 20270101, 20270615]) KT.daily(day).targets.forEach((t, i) => { checkTarget(t, `daily ${day} ${i}`); total++; });

if (problems.length) {
  console.error(`${problems.length} problem(s):\n` + problems.slice(0, 60).join('\n'));
  process.exit(1);
}
console.log(`Knife Toss: ${KT.LEVELS} levels, ${total} targets checked, all fair.`);
