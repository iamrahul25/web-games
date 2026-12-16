// Checks the physics and the rules of Corner Pocket, then lets the bot levels play each other to see that every game ends
// and the stronger levels really win more.
//   node scripts/check-corner-pocket.mjs        (add a number to play that many games per match, 40 by default, about a minute and a half; 0 skips them)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../public/corner-pocket/physics.js");
const Rules = require("../public/corner-pocket/rules.js");
const Bot = require("../public/corner-pocket/bot.js");
const GAMES = process.argv[2] === undefined ? 40 : Number(process.argv[2]);
const seeded = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const table = (...balls) => P.world(balls.map(([id, x, y]) => P.ball(id, x, y)));
const play = (w, shot) => { P.strike(w, { side: 0, up: 0, ...shot }); return P.run(w); };
/** Balls are where balls can be: on the cloth and not inside each other. */
function sound(w, what) {
  const on = w.balls.filter((b) => b.st === 0);
  for (const b of on) {
    assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y), `${what}: ball ${b.id} has a place`);
    const near = Math.min(...P.POCKETS.map((p) => Math.hypot(p.x - b.x, p.y - b.y)));
    if (near > 14) assert.ok(Math.abs(b.x) < P.HW - P.R + 0.1 && Math.abs(b.y) < P.HH - P.R + 0.1, `${what}: ball ${b.id} is on the cloth`);
    for (const c of on) if (c.id > b.id) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) > P.D - 0.02, `${what}: balls ${b.id} and ${c.id} don't overlap`);
  }
}

// ---------- physics ----------
{
  // a full hit passes on almost all the speed; a stun shot stops dead, follow runs on and draw comes back
  const at = (up) => {
    const w = table([0, -40, 0], [1, -10, 0]);
    P.strike(w, { angle: 0, power: 0.4, side: 0, up });
    let n = 0;
    while (P.step(w) && n++ < 200) { /* up to 0.8 s */ }
    return P.get(w, 0).x;
  };
  const follow = at(0.9), draw = at(-1), mid = at(-0.35);
  assert.ok(follow > 0, `follow runs on (${follow})`);
  assert.ok(draw < -25, `draw comes back (${draw})`);
  assert.ok(Math.abs(mid + 10 + P.D) < 12, `a stun shot stays near the hit (${mid})`);
}
{
  // side spin opens or closes the angle off a cushion
  const off = (side) => {
    const w = table([0, -20, 0]);
    P.strike(w, { angle: Math.PI / 4, power: 0.4, side, up: 0 });
    while (P.get(w, 0).vy > 0) P.step(w);
    return Math.atan2(-P.get(w, 0).vy, P.get(w, 0).vx);
  };
  assert.ok(off(1) < off(0) - 0.04 && off(-1) > off(0) + 0.02, "side spin changes the rebound");
}
{
  // nothing gains energy: a lone ball only slows down
  const w = table([0, 0, 0]);
  P.strike(w, { angle: 0.7, power: 1, side: 0.8, up: -0.6 });
  let last = Infinity;
  const energy = (b) => b.vx ** 2 + b.vy ** 2 + 0.4 * P.R ** 2 * (b.wx ** 2 + b.wy ** 2 + b.wz ** 2);
  for (let i = 0; i < 4000 && P.step(w) && P.get(w, 0).st === 0; i++) { const e = energy(P.get(w, 0)); assert.ok(e <= last * 1.0001, "energy never grows"); last = e; }
}
for (let i = 0; i < 300; i++) {
  const rng = seeded(i + 1), w = P.rack(["eight", "nine"][i % 2], rng);
  const twin = P.clone(w);
  const shot = { angle: (rng() - 0.5) * 0.06, power: 0.5 + rng() * 0.5, side: rng() * 2 - 1, up: rng() * 2 - 1 };
  const a = play(w, shot), b = play(twin, shot);
  assert.ok(a.time < 25, "every break comes to rest");
  assert.deepEqual(w.balls.map((q) => [q.id, q.x, q.y, q.st]), twin.balls.map((q) => [q.id, q.x, q.y, q.st]), "the same shot ends the same way");
  assert.deepEqual(a.potted, b.potted);
  sound(w, `break ${i}`);
  for (let k = 0; k < 6; k++) {
    if (P.get(w, 0).st) break;
    play(w, { angle: rng() * 6.3, power: rng(), side: rng() * 2 - 1, up: rng() * 2 - 1 });
    sound(w, `shot ${i}.${k}`);
  }
}
{
  // straight shots go in: a corner and a side pocket
  const s = Math.SQRT1_2;
  const w = table([0, 40, -10], [1, 60, 10]);
  assert.deepEqual(play(w, { angle: Math.atan2(48 - 10, 98 - 60), power: 0.4 }).potted, [1], "a straight pot into the corner");
  const v = table([0, 0, 0], [5, 0, 25]);
  assert.deepEqual(play(v, { angle: Math.PI / 2, power: 0.35, up: -0.4 }).potted, [5], "a straight pot into the side");
  assert.ok(s > 0);
}

// ---------- rules ----------
const log = (o = {}) => ({ first: 1, rails: 1, railed: new Set([1, 2, 3, 4]), potted: [], ...o });
const all = Array.from({ length: 15 }, (_, i) => i + 1);
const opened = (extra) => Object.assign(Rules.create("eight", 2), { broken: true, hand: "" }, extra);
{
  let s = Rules.create("eight", 2), r = Rules.judge(s, log({ railed: new Set([3]) }), all);
  assert.equal(r.foul, "weak"); assert.equal(s.turn, 1); assert.equal(s.hand, "any");
  s = Rules.create("eight", 2); r = Rules.judge(s, log({ potted: [3] }), all);
  assert.ok(r.again && !s.groups[0], "a ball on the break keeps the turn but the table stays open");
  s = Rules.create("eight", 2); r = Rules.judge(s, log({ potted: [8] }), all);
  assert.ok(!s.over && r.spot[0] === 8 && r.again, "the 8 on the break comes back");

  s = opened(); r = Rules.judge(s, log({ potted: [10, 2], first: 10 }), all);
  assert.deepEqual(s.groups, ["stripe", "solid"]); assert.ok(r.again); assert.deepEqual(r.got, [10]);
  r = Rules.judge(s, log({ first: 2 }), all.filter((i) => i !== 10 && i !== 2));
  assert.equal(r.foul, "wrong"); assert.equal(s.turn, 1);
  s = opened(); assert.equal(Rules.judge(s, log({ first: 8 }), all).foul, "wrong", "the 8 may not be hit first on an open table");
  s = opened(); assert.equal(Rules.judge(s, log({ first: -1 }), all).foul, "miss");
  s = opened(); assert.equal(Rules.judge(s, log({ rails: 0 }), all).foul, "rail");
  s = opened(); r = Rules.judge(s, log({ potted: [3, 0] }), all);
  assert.ok(r.foul === "scratch" && !s.groups[0] && s.hand === "any" && s.turn === 1);

  s = opened({ groups: ["solid", "stripe"] }); Rules.judge(s, log({ first: 1, potted: [8] }), [1, 8, 9]);
  assert.equal(s.over.team, 1, "the 8 too early loses");
  s = opened({ groups: ["solid", "stripe"] }); Rules.judge(s, log({ first: 8, potted: [8] }), [8, 9]);
  assert.equal(s.over.team, 0, "the 8 at the end wins");
  s = opened({ groups: ["solid", "stripe"] }); Rules.judge(s, log({ first: 8, potted: [8, 0] }), [8, 9]);
  assert.equal(s.over.team, 1, "the 8 with the cue ball loses");
  s = Object.assign(Rules.create("eight", 4, 2), { broken: true }); Rules.judge(s, log({ potted: [12], first: 12 }), all);
  assert.deepEqual(s.groups, ["stripe", "solid"], "seats 0 and 2 are one team");
}
{
  const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  let s = Object.assign(Rules.create("nine", 3), { broken: true });
  assert.deepEqual(Rules.legal(s, [4, 7, 9]), [4]);
  assert.equal(Rules.judge(s, log({ first: 4 }), nine).foul, "wrong");
  s = Object.assign(Rules.create("nine", 3), { broken: true }); Rules.judge(s, log({ first: 1, potted: [9] }), nine);
  assert.equal(s.over.team, 0, "the 9 off a legal hit wins");
  s = Object.assign(Rules.create("nine", 3), { broken: true });
  const r = Rules.judge(s, log({ first: 1, potted: [9, 0] }), nine);
  assert.ok(!s.over && r.spot[0] === 9 && s.turn === 1, "the 9 on a foul comes back");
}
{
  let s = Object.assign(Rules.create("cut", 3), { broken: true });
  assert.deepEqual(Rules.wanted(s, [1, 6, 11]), [6, 11]);
  let r = Rules.judge(s, log({ potted: [7] }), [1, 7, 11]);
  assert.ok(s.out[1] && r.again && !s.over, "a player without balls is out");
  Rules.judge(s, log({ potted: [11] }), [1, 11]);
  assert.equal(s.over.team, 0, "the last player with balls wins");
  s = Object.assign(Rules.create("cut", 3), { broken: true });
  r = Rules.judge(s, log({ potted: [0] }), [1, 2, 7, 8, 11, 12]);
  assert.deepEqual(r.spot, [6, 13], "a foul gives the others a ball back");
  s = Object.assign(Rules.create("cut", 3, 2), { broken: true, out: [true, false, false] });
  Rules.judge(s, log(), [7, 11]);
  assert.equal(s.turn, 1, "players who are out are passed over");
}
console.log("physics and rules ok");

// ---------- the levels play each other ----------
const stats = {};
function game(kind, levels, seed, first = 0) {
  const rng = seeded(seed), w = P.rack(kind, rng), s = Rules.create(kind, levels.length, first);
  let n = 0;
  while (!s.over && n++ < 400) {
    const lv = levels[s.turn], skill = typeof lv === "number" ? lv : Bot.LEVELS.indexOf(lv), st = (stats[lv] ??= { shots: 0, pots: 0, fouls: 0, ms: 0, max: 0 });
    const t = performance.now(), shot = Bot.think(s, w, skill, rng), ms = performance.now() - t;
    st.ms += ms; st.max = Math.max(st.max, ms); st.shots++;
    if (shot.place) {
      assert.ok(s.hand, "only with the ball in hand");
      assert.ok(P.free(w, shot.place.x, shot.place.y, 0, s.hand), `${lv} puts the cue ball on a free place`);
      Object.assign(P.get(w, 0), shot.place, { st: 0, z: 0 });
    }
    const before = P.onTable(w), r = Rules.judge(s, play(w, shot), before);
    if (r.got.length) st.pots++;
    if (r.foul) st.fouls++;
    for (const id of r.spot) P.spot(w, id);
    if (P.get(w, 0).st) Object.assign(P.get(w, 0), P.ball(0, 0, 0), { st: 2 });
    sound(w, `${kind} ${seed}`);
  }
  assert.ok(s.over, `${kind} ${levels} ${seed}: the game ends`);
  return { over: s.over, n };
}
let weak = 0;
if (GAMES) {
  for (const kind of ["eight", "nine"]) {
    for (const [a, b] of [["medium", "easy"], ["hard", "medium"], ["elite", "hard"]]) {
      let wins = 0, shots = 0;
      for (let i = 0; i < GAMES; i++) {
        const g = game(kind, i % 2 ? [b, a] : [a, b], 100 + i * 7, (i >> 1) % 2);
        wins += g.over.team === i % 2 ? 1 : 0;
        shots += g.n;
      }
      console.log(`${kind}: ${a} beats ${b} in ${wins} of ${GAMES}, ${(shots / GAMES).toFixed(0)} shots a game`);
      if (wins < GAMES * 0.55) { weak++; console.log("  ^ not clearly stronger"); }
    }
  }
  for (let i = 0; i < Math.max(2, GAMES / 3); i++) {
    game("cut", ["easy", "medium", "hard"], 900 + i, i % 3);
    game("eight", ["medium", "easy", "hard", "elite"], 950 + i, i % 4);
    game("nine", ["medium", "easy", "hard", 1.5], 980 + i, i % 4);
  }
  for (const [lv, st] of Object.entries(stats)) console.log(`${lv}: pots with ${Math.round((st.pots / st.shots) * 100)}% of its shots, fouls ${Math.round((st.fouls / st.shots) * 100)}%, thinks ${(st.ms / st.shots).toFixed(0)} ms (longest ${st.max.toFixed(0)})`);
}
if (weak) { console.error(`${weak} match(es) were not clearly won by the stronger level`); process.exitCode = 1; }
else console.log("all ok");
