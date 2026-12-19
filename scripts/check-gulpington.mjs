// Gulpington: plays whole games without a screen and checks the models, the pacing and the promise that something you can almost swallow is in view. npm run check:gulpington
import { TYPES, TOWNS, geo } from '../public/gulpington/models.js';
import { Sim, SKILL } from '../public/gulpington/sim.js';
const bad = (m) => { throw new Error(m); }, dt = 1 / 60, pct = (v) => (v * 100).toFixed(1) + '%';
for (const town of Object.keys(TOWNS)) for (const T of TYPES) { const g = geo(); T.make(g, TOWNS[town]); if (!g.p.length || g.p.some((v) => !Number.isFinite(v)) || g.n.some((v) => !Number.isFinite(v))) bad(`${town}: the ${T.id} has bad numbers`); }
/** One game played by the computer in your place. asp: the shape of the screen. */
const play = (town, mode, skill, seed, asp) => {
  const s = new Sim({ town, mode, skill, seed }); s.auto = true; s.autoSkill = { ...SKILL.normal, wild: .2 }; s.cam.asp = asp; s.camera(1); let first = 0;
  while (!s.over && s.t < (mode === 'rush' ? 125 : 600)) { s.tick(dt); if (!first && s.me.r >= 2.2) first = s.t; for (const h of s.holes) for (const k of ['x', 'z', 'm', 'r']) if (!Number.isFinite(h[k])) bad(`${town} ${mode}: ${h.name}'s ${k} is ${h[k]}`); }
  if (!s.over) bad(`${town} ${mode} ${skill}: no end after ${s.t.toFixed(0)} s`); return { s, seen: s.shown / s.want, rank: s.rank().indexOf(s.me) + 1, first };
};
const ranks = { easy: [], normal: [], hard: [] }; let low = 1, games = 0;
for (const asp of [1.7, .5]) for (const town of Object.keys(TOWNS)) {
  for (const skill of Object.keys(ranks)) for (const seed of [3, 11]) { const r = play(town, 'rush', skill, seed, asp); games++; ranks[skill].push(r.rank); low = Math.min(low, r.seen); if (r.seen < .97) bad(`${town} ${skill}: something to grow into was in view only ${pct(r.seen)} of the time`); }
  const r = play(town, 'sweep', 'normal', 3, asp); games++; if (r.s.eaten !== r.s.total) bad(`${town}: ${r.s.total - r.s.eaten} things could not be swallowed`); if (r.seen < .88) bad(`${town} sweep: in view only ${pct(r.seen)}`); console.log(`${town} swept in ${r.s.t.toFixed(0)} s, next bite in view ${pct(r.seen)}`);
}
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length; if (mean(ranks.easy) > mean(ranks.hard)) bad('Easy is harder than Hard');
console.log(`${games} games, next bite in view at least ${pct(low)} of every rush; places ${Object.entries(ranks).map(([k, l]) => `${k} ${l.join('')}`).join(', ')}`);
