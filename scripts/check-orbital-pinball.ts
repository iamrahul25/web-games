import assert from "node:assert/strict";
import { Game, Ball, DT, rank, R, Z } from "../games-src/orbital-pinball/game";

function simulate(g: Game, seconds: number) {
  for (let i = 0; i < seconds / DT && g.state === "active"; i++) {
    g.step();
    for (const b of g.balls) {
      assert.ok(Number.isFinite(b.x + b.z + b.h + b.vx + b.vz));
      assert.ok(b.x >= -5 && b.x <= 6.06 && b.z >= 0);
    }
  }
}

const hits = new Set<string>();
for (let n = 0; n <= 100; n++) {
  const g = new Game((kind) => hits.add(kind));
  g.charge = n / 100;
  g.step();
  g.launch();
  simulate(g, 2);
  assert.ok(
    g.balls.some((b) => b.x < 5),
    "Ball did not leave the shooter lane at " + n + "%",
  );
  simulate(g, 45);
  assert.equal(g.state, "ready", "No-input ball stuck at " + n + "%");
}
for (const k of ["bumper", "sling", "spin", "target", "orbit", "lane", "lost"]) assert.ok(hits.has(k), k);
console.log("PASS  101 launch strengths, returns, drains and scoring surfaces");

for (const s of [-1, 1]) {
  const g = new Game();
  g.launch();
  const b = new Ball(4.55 * s, 13.3, 0, 6);
  g.balls = [b];
  simulate(g, 0.62);
  assert.ok(b.z > 15.5 && Math.abs(b.x) < 4.2, "Ball stalled in a side lane");
  const flip = new Ball(s * 1.3, Z - 0.54, 0, 10);
  g.balls = [flip];
  g.pressed[s === 1 ? 1 : 0] = true;
  simulate(g, 0.08);
  assert.ok(flip.vz < -10, "Weak flipper");
  g.pressed = [false, false];
  const ramp = new Ball(s * 3.72, 9.58, 0, -16);
  g.balls = [ramp];
  simulate(g, 0.42);
  assert.ok(ramp.h > 0.4);
  simulate(g, 0.89);
  assert.equal(ramp.rail, 0);
  assert.ok(ramp.x * s < 0, "Orbit should exit on the opposite side");
}
const g = new Game();
g.launch();
g.balls = [new Ball(-R - 0.04, 11, 32, 0), new Ball(R + 0.04, 11, -32, 0)];
g.step();
assert.ok(g.balls[0].vx < 0 && g.balls[1].vx > 0, "Head-on collision");
g.balls = [new Ball(0, 11)];
for (let j = 0; j < 5; j++) g.hit("bumper", g.balls[0]);
assert.equal(g.balls.length, 3);
assert.equal(g.multi, 2);
assert.equal(g.mission, 1);
assert.equal(g.comboPts, 500);
for (const i of [0, 1, 2]) g.hit("lane", g.balls[0], i);
assert.equal(g.multi, 3);
for (const s of [-1, 1, -1]) g.hit("orbit", g.balls[0], s);
assert.ok(g.badges.has(4));
assert.equal(g.stock, 4);
g.points(100000);
assert.equal(g.stock, 5);
assert.equal(rank(g.score), 4);
console.log("PASS  Side lanes, flippers, raised ramp, ball collisions, combos, missions, bonuses and ranks");

const run = new Game();
for (let n = 3; n > 0; n--) {
  assert.equal(run.stock, n);
  run.launch();
  simulate(run, 45);
}
assert.equal(run.state, "over");
assert.ok(run.score > 0);
const saved = new Game();
saved.launch();
saved.balls = [new Ball(0, 19.57, 0, 12)];
saved.step();
assert.equal(saved.state, "active");
assert.equal(saved.saver, 0);
assert.equal(saved.stock, 3);
console.log("PASS  Three-ball game, ball saver and game over");
