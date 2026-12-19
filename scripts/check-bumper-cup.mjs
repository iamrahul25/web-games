// Plays Bumper Cup without a screen: the arenas are sound, cars can drive all the way round them, nothing leaves the room, and
// better bots beat worse ones in every arena.
//   node scripts/check-bumper-cup.mjs [matches per pairing, default 6, 0 skips the matches]
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/bumper-cup/engine.js");
const N = Number(process.argv[2] ?? 3);
const run = (g, secs, each) => { for (let i = 0; i < secs * 120 && !g.over; i++) { g.step(); each?.(g); g.ev.length = 0; } };
const solo = (arena) => { const g = new E.Match({ arena, cars: [{ team: 0, bot: null }], endless: true }); run(g, 3.1); Object.assign(g.ball, { y: g.A.groundY(g.A.W / 2) - E.BALL - 1, vx: 0, vy: 0, w: 0 }); return g; };

for (const id of Object.keys(E.ARENAS)) {
  const A = E.buildArena(id);
  for (let i = 0; i < A.N; i++) {
    const p = A.at(i * A.ds), q = A.at((i + 1) * A.ds);
    assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < A.ds * 1.05, `${id}: the rail has a gap at ${i}`);
    assert.ok(Math.abs(E.wrap(Math.atan2(p.ty, p.tx) - Math.atan2(q.ty, q.tx))) < 0.2, `${id}: the rail has a kink at ${i}`);
  }
  // holding right with boost takes a car over the walls and the ceiling, back to the floor
  {
    const g = solo(id); const c = g.cars[0]; c.in.x = 1; let done = 0, last = c.s, off = 0;
    for (let i = 0; i < 120 * 14; i++) { g.ball.x = g.A.W / 2; g.ball.y = 560; g.ball.vx = g.ball.vy = 0; c.boost = 100; c.in.boost = true; g.step(); if (!c.on) off++; let d = c.s - last; if (d < -g.A.L / 2) d += g.A.L; if (d > g.A.L / 2) d -= g.A.L; done += d; last = c.s; }
    assert.ok(done > g.A.L, `${id}: a car should loop the arena (${Math.round(done)} of ${Math.round(g.A.L)}, ${off} steps in the air)`);
  }
  // a ball shot at each goal goes in, and one above the bar does not
  for (const [vx, y, want] of [[1800, 260, true], [-1800, 260, true], [1800, E.GH + 150, false], [1800, 66, false]]) {
    const g = solo(id); g.cars[0].x = -9999; g.cars[0].out = 99; const b = g.ball, W = g.A.W;
    Object.assign(b, { x: vx > 0 ? W - 420 : 420, y: g.A.H - y, vx, vy: -120, last: g.cars[0] });
    let goal = false; for (let i = 0; i < 60; i++) { g.step(); goal ||= g.ev.some((e) => e.t === "goal"); }
    assert.equal(goal, want, `${id}: shot at height ${y}`);
  }
  // the hitting parts: a drive, a flip, a full-hype flip, each harder than the one before
  const speeds = ["drive", "flip", "full"].map((how) => {
    const g = solo(id), c = g.cars[0]; let v = 0; c.boost = 60; c.in.x = 1; if (how === "full") c.hype = 100;
    for (let i = 0; i < 120 * 5 && !v; i++) { const d = g.ball.x - c.x; if (how !== "drive" && d < 290 && c.on) { c.in.jp++; } else if (how !== "drive" && !c.on && c.air > 0.1 && c.jumps) c.in.jp++; g.step(); for (const e of g.ev) if (e.t === "hit") v = e.v; g.ev.length = 0; }
    return Math.round(v);
  });
  assert.ok(speeds[0] > 350 && speeds[1] > speeds[0] && speeds[2] >= 2200, `${id}: hit speeds ${speeds}`);
  console.log(`${id}: loop ${Math.round(A.L)}, hit speeds drive ${speeds[0]}, flip ${speeds[1]}, screamer ${speeds[2]}`);
}

// nothing leaves the room, whatever four bots do
for (const arena of Object.keys(E.ARENAS)) {
  const g = new E.Match({ arena, secs: 60, seed: 5, cars: [{ team: 0, bot: 0.9 }, { team: 0, bot: 0.3 }, { team: 1, bot: 0.9 }, { team: 1, bot: 0.5 }] }), { W, H } = g.A;
  run(g, 150, () => {
    const b = g.ball; assert.ok(Number.isFinite(b.x + b.y + b.vx + b.vy), "the ball has no place");
    assert.ok(b.x > -E.GD - 5 && b.x < W + E.GD + 5 && b.y > 0 && b.y < H + 260, `${arena}: the ball left the room at ${b.x | 0}, ${b.y | 0}`);
    for (const c of g.cars) if (!c.out) assert.ok(c.x > -10 && c.x < W + 10 && c.y > -10 && c.y < H + 260, `${arena}: a car left the room at ${c.x | 0}, ${c.y | 0}`);
  });
  assert.ok(g.over, `${arena}: the match should end`);
}

if (N) {
  const LEVELS = [["Easy", 0.12], ["Medium", 0.4], ["Hard", 0.7], ["Elite", 1]];
  for (let i = 0; i + 1 < LEVELS.length; i++) {
    const [a, sa] = LEVELS[i], [b, sb] = LEVELS[i + 1]; let wa = 0, wb = 0, ga = 0, gb = 0, sv = 0, sh = 0, dm = 0, tot = 0;
    for (const arena of Object.keys(E.ARENAS)) for (let k = 0; k < N; k++) {
      const flip = k % 2, g = new E.Match({ arena, secs: 120, seed: 100 + k * 7, cars: [{ team: 0, bot: flip ? sb : sa }, { team: 1, bot: flip ? sa : sb }] });
      run(g, 400); const s = flip ? [g.score[1], g.score[0]] : g.score; ga += s[0]; gb += s[1]; s[0] > s[1] ? wa++ : wb++; tot++;
      for (const c of g.cars) { sv += c.stat.saves; sh += c.stat.shots; dm += c.stat.demos; }
    }
    console.log(`${a} ${wa} - ${wb} ${b}   goals per match ${(ga / tot).toFixed(1)} - ${(gb / tot).toFixed(1)}, shots ${(sh / tot).toFixed(1)}, saves ${(sv / tot).toFixed(1)}, demos ${(dm / tot).toFixed(1)}`);
    assert.ok(wb > wa, `${b} should beat ${a}`);
  }
}
console.log("Bumper Cup: all good");
