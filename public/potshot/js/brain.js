// The CPU player. It finds angles that land on the enemy, tries its weapons in a copy of the world, and picks what works.
// Skill 0 to 1 sets how many it tries, how greedy it is and how shaky its hands are.
import { WEAPON } from './weapons.js';
import { Terrain } from './terrain.js';
import { clamp, rng } from './util.js';

const scratch = { t: null };
const miss = (s, t, e, r) => r.tank ? 0 : r.out ? 900 + Math.abs(r.x - e.x) : Math.hypot(r.x - e.x, r.y - e.cy);

// A generator: the game runs a slice per frame, tests run it to the end.
export function* aims(s, t, tr) {
  const e = s.tanks[1 - t.i], out = [];
  if (tr?.ray || tr?.short) { const [mx, my] = [t.x, t.y - 21], a = Math.atan2(-(e.cy - my), (e.x - mx) * t.dir) * 180 / Math.PI; for (const d of [0, 1, -1]) out.push({ aim: clamp(Math.round(a + d + (tr.short ? 4 : 0)), -20, 200), pow: 100, m: Math.abs(d) * 10 }); return out; }
  for (let aim = 20; aim <= 85; aim += 5) {
    let best = null; for (let pow = 16; pow <= 100; pow += 4) { const m = miss(s, t, e, s.trace(t, tr, aim, pow)); if (!best || m < best.m) best = { aim, pow, m }; }
    for (const d of [2, 1]) for (const k of [-1, 1]) { const pow = best.pow + d * k; if (pow > 100) continue; const m = miss(s, t, e, s.trace(t, tr, aim, pow)); if (m < best.m) best = { aim, pow, m }; }
    out.push(best); yield;
  }
  return out.sort((a, b) => a.m - b.m || Math.abs(a.aim - 50) - Math.abs(b.aim - 50));
}
export function tryShot(s, id, aim, pow) {
  const f = s.fork(scratch.t ||= new Terrain()), me = s.cur, a = f.score.slice(), wasIn = f.foe().buried; f.fire(id, aim, pow); let n = 0; while (!f.quiet && n++ < 900) { f.step(); f.events.length = 0; }
  return { gain: f.score[me] - a[me] - (f.score[1 - me] - a[1 - me]) + (f.foe().buried && !wasIn ? 7 : 0), n };
}
export function* plan(s, ids, skill, rand = rng(1), shotsFired = 0, stay = false) {
  const t = s.me, uniq = [...new Set(ids)], base = yield* aims(s, t, null); let pick = null; const tried = [];
  const count = Math.round(2 + skill * 8), list = rand.shuffle(uniq).sort((a, b) => WEAPON[a].use - WEAPON[b].use).slice(0, count);
  for (const id of list) {
    const w = WEAPON[id], own = w.tr ? yield* aims(s, t, w.tr) : base, near = own.filter(a => a.m < 60), c = [own[0]]; if (skill > 0.45 && near.length > 2) c.push(near[near.length - 1]); if (skill > 0.75 && near.length > 4) c.push(near[near.length >> 1]);
    if (w.tr?.ray && skill > 0.3) for (let d = -24; d <= 40; d += 4) c.push({ aim: c[0].aim + d, pow: 100, m: 0 });
    for (const a of c) { const r = tryShot(s, id, a.aim, a.pow); tried.push({ id, ...a, gain: r.gain }); yield; }
  }
  tried.sort((a, b) => b.gain - a.gain);
  // Good players use the best tool; poor ones grab something from the pile.
  pick = tried[Math.min(tried.length - 1, Math.floor(rand() ** (1 + skill * 4) * tried.length * (1 - skill * 0.75)))];
  // Going nowhere from here: drive somewhere else.
  if (!stay && (tried[0].gain < 6 || t.buried) && t.moves > 0 && skill > 0.1 && rand() < 0.35 + skill * 0.6) return { move: rand() < 0.5 ? -1 : 1 };
  // Shaky hands, steadier with every shot this match.
  const wob = Math.pow(1 - skill, 1.6) * 30 / (1 + shotsFired * 0.1) + (skill >= 1 ? 0 : 0.35), g = () => (rand() + rand() + rand()) / 1.5 - 1, ray = WEAPON[pick.id].tr?.ray;
  return { id: pick.id, aim: clamp(Math.round(pick.aim + g() * wob * (ray ? 0.35 : 0.7)), -20, 200), pow: clamp(Math.round(pick.pow + g() * wob), 5, 100), gain: pick.gain };
}
export function run(gen) { let r; do r = gen.next(); while (!r.done); return r.value; }
