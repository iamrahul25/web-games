// Gulpington: plays whole games without a screen and checks the models, the town, the endless rush and the promise that something you can almost swallow is in view. npm run check:gulpington
import { TYPES, TOWNS, geo } from "../public/gulpington/models.js";
import { Sim, SKILL } from "../public/gulpington/sim.js";
import { SIDE, layTown } from "../public/gulpington/town.js";
import { runParts } from "./parts.mjs";

const bad = (m) => { throw new Error(m); }, dt = 1 / 60, LONG = 180, pct = (v) => (v * 100).toFixed(1) + "%", mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const perType = (list) => { const n = TYPES.map(() => 0); for (const o of list) if (!o.gift && o.st !== 2) n[o.T.k]++; return n; };

/** One game played by the computer in your place. asp: the shape of the screen. A rush is watched for LONG seconds or until you are swallowed. */
const play = (town, mode, skill, seed, asp) => {
  const s = new Sim({ town, mode, skill, seed }), start = perType(s.objs); s.auto = true; s.autoSkill = { ...SKILL.normal, wild: .2 }; s.cam.asp = asp; s.camera(1); let wide = 0, popped = 0;
  const regrow = s.regrow.bind(s); s.regrow = (d) => { const n = s.objs.length; regrow(d); for (const o of s.objs.slice(n)) if (s.seen(o, 1.1)) popped++; };
  while (!s.over && s.t < (mode === "rush" ? LONG : 900)) { s.tick(dt); for (const h of s.holes) { wide = Math.max(wide, h.R); for (const k of ["x", "z", "m", "r"]) if (!Number.isFinite(h[k])) bad(`${town} ${mode}: ${h.name}'s ${k} is ${h[k]}`); } }
  const what = `${town} ${mode} ${skill} ${seed}`;
  if (mode === "sweep") { if (!s.over) bad(`${what}: no end after ${s.t.toFixed(0)} s`); return { s, seen: s.shown / s.want }; }
  if (s.over && !s.me.by) bad(`${what}: ended after ${s.t.toFixed(0)} s without anyone swallowing you`);
  if (popped) bad(`${what}: ${popped} things came back in plain view`); if (wide > 20) bad(`${what}: a hole grew to ${wide.toFixed(1)}`);
  if (perType(s.objs).some((n, k) => n > start[k])) bad(`${what}: more of something than the village began with`);
  if (s.t >= LONG - 1 && s.objs.length < 500) bad(`${what}: only ${s.objs.length} things left after ${LONG} s`);
  return { s, seen: s.shown / s.want };
};

function rules() {
  for (const town of Object.keys(TOWNS)) for (const T of TYPES) { const g = geo(); T.make(g, TOWNS[town]); if (!g.p.length || g.p.some((v) => !Number.isFinite(v)) || g.n.some((v) => !Number.isFinite(v))) bad(`${town}: the ${T.id} has bad numbers`); }
  // every crossing can be reached by road, whatever the roadworks close
  const lay = layTown(TOWNS.gulp, 5), been = new Set(["0,0"]), todo = [[0, 0]]; while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a <= SIDE && b <= SIDE && !been.has(`${a},${b}`) && !lay.closed.has(lay.key(i, j, a, b))) { been.add(`${a},${b}`); todo.push([a, b]); } }
  if (lay.blocks.length !== 49 || been.size !== (SIDE + 1) ** 2) bad(`${lay.blocks.length} blocks, ${been.size} crossings within reach`);
  // a wider hole ends your run, a narrower one does not
  for (const [r, over] of [[5, true], [1, false]]) { const s = new Sim({ seed: 4 }), h = s.holes[1]; s.me.safe = h.safe = 0; h.m = r ** 2.15; h.r = h.R = r; h.x = s.me.x; h.z = s.me.z; s.tick(dt); if (s.over !== over) bad(`a rival ${r} wide on top of you: over is ${s.over}`); }
  // what is swallowed comes back where it stood, and the train comes back whole
  const s = new Sim({ seed: 6 }), home = s.objs.filter((o) => !o.go).map((o) => [o, o.x, o.z]); s.holes.length = 1; for (const o of s.objs) if (o !== s.train[5]) o.st = 2; s.me.x = s.me.z = 0;
  s.move = () => {}; s.deliver = () => {}; for (let t = 0; t < 100; t += dt) s.tick(dt);
  const back = home.filter(([o]) => o.st === 0); if (back.length < home.length * .8) bad(`only ${back.length} of ${home.length} things came back`); if (back.some(([o, x, z]) => Math.hypot(o.x - x, o.z - z) > .5)) bad("something came back in another place");
  if (s.train.some((o) => o.st !== 0)) bad("the train did not come back"); for (let k = 1; k < 8; k++) { const [a, b] = [s.train[k - 1], s.train[k]], d = a.go.s - b.go.s; if (Math.abs(d - (k === 1 ? 6.1 : 5.6)) > .01) bad(`wagon ${k} is ${d.toFixed(1)} behind`); }
  console.log(`${TYPES.length} models, ${lay.blocks.length} blocks, ${s.total} things; ${back.length} of ${home.length} back after 100 s, and the train`);
}

const village = (town, asp) => () => {
  const runs = {}; let low = 1;
  for (const skill of ["easy", "normal", "hard"]) { runs[skill] = (asp > 1 ? [3, 11] : [3]).map((seed) => play(town, "rush", skill, seed, asp)); for (const r of runs[skill]) { low = Math.min(low, r.seen); if (r.seen < .97) bad(`${town} ${skill}: something to grow into was in view only ${pct(r.seen)} of the time`); } }
  const points = Object.fromEntries(Object.entries(runs).map(([k, l]) => [k, mean(l.map((r) => r.s.me.score))])); if (points.easy < points.hard) bad(`${town}: Easy is harder than Hard`);
  if (!Object.values(runs).flat().some((r) => r.s.t >= LONG - 1)) bad(`${town}: no run lasted ${LONG} s`);
  const r = play(town, "sweep", "normal", 3, asp); if (r.s.eaten !== r.s.total) bad(`${town}: ${r.s.total - r.s.eaten} things could not be swallowed`); if (r.seen < .88) bad(`${town} sweep: in view only ${pct(r.seen)}`);
  console.log(`${town} ${asp > 1 ? "wide" : "tall"}: next bite in view at least ${pct(low)}; ${Object.entries(runs).map(([k, l]) => `${k} ${l.map((r) => `${r.s.me.score} in ${r.s.t.toFixed(0)} s`).join(", ")}`).join("; ")}; swept in ${r.s.t.toFixed(0)} s`);
};
await runParts(import.meta.url, [rules, ...[1.7, .5].flatMap((asp) => Object.keys(TOWNS).map((town) => village(town, asp)))]);
