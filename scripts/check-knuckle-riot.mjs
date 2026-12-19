// Knuckle Riot: plays whole rounds with the computer on both sides and checks the rules hold. npm run check:knuckle-riot
import { createRequire } from 'node:module';
const load = createRequire(import.meta.url); for (const f of ['core', 'rig', 'moves', 'engine']) load(`../public/knuckle-riot/${f}.js`);
const { KR } = globalThis, bad = (m) => { throw new Error(m); };
const round = (a, b, la, lb, seed) => {
  const S = new KR.Fight(a, b), B = [new KR.Brain(la, seed), new KR.Brain(lb, seed + 99)], n = {}; S.live = true; let t = 0;
  while (!S.over && t++ < 60 * 60 * 3) {
    S.step([B[0].think(S, 0), B[1].think(S, 1)]); for (const e of S.events) { n[e.k] = (n[e.k] || 0) + 1; if (e.m) n['m:' + e.m] = (n['m:' + e.m] || 0) + 1; } S.events.length = 0;
    for (const f of S.f) { for (const k of ['x', 'y', 'vx', 'vy', 'hp', 'meter']) if (!Number.isFinite(f[k])) bad(`${a}-${b}: ${k} is ${f[k]} in ${f.st}`); if (Math.abs(f.x) > KR.HALF + .5 || f.y < -.01 || f.y > 9) bad(`${a}-${b}: out of the ring at ${f.x}, ${f.y} in ${f.st}`); if (f.hp < 0 || f.hp > f.max) bad(`${a}-${b}: health ${f.hp}`); if (!['stand', 'crouch', 'guard'].includes(f.st) && f.t > 400) bad(`${a}-${b}: stuck in ${f.st}`); }
  }
  if (!S.over) bad(`${a}-${b}: no end`); return { win: S.over.win, how: S.over.how, t, n, best: Math.max(S.f[0].best, S.f[1].best), hp: S.f.map((f) => f.hp) };
};
const wins = {}, seen = {}; let rounds = 0, kos = 0, time = 0, best = 0; for (const id of KR.IDS) wins[id] = [0, 0];
for (const a of KR.IDS) for (const b of KR.IDS) for (let s = 1; s <= 12; s++) { const r = round(a, b, 1, 1, s * 37); rounds++; time += r.t; best = Math.max(best, r.best); if (r.how === 'ko') kos++; for (const k in r.n) seen[k] = (seen[k] || 0) + r.n[k]; if (a !== b) { wins[a][1]++; wins[b][1]++; if (r.win >= 0) wins[[a, b][r.win]][0]++; } }
let hard = 0; for (let s = 1; s <= 40; s++) if (round('raze', 'raze', 2, 0, s).win === 0) hard++; if (hard < 32) bad(`the hard computer beat the easy one only ${hard} times in 40`);
for (const k of ['hit', 'block', 'perfect', 'armor', 'grab', 'super', 'rush', 'wall', 'ground', 'shot', 'clash', 'comboEnd', 'm:js', 'm:ds', 'm:dk', 'm:fp']) if (!seen[k]) bad(`never happened: ${k}`);
console.log(`${rounds} rounds, ${kos} knockouts, ${(time / rounds / 60).toFixed(0)} s each, longest combo ${best}, hard beats easy ${hard}/40`); console.log(Object.entries(wins).map(([k, [w, n]]) => `${k} ${Math.round(w / n * 100)}%`).join(', ')); if (process.argv.includes('-v')) console.log(seen);
