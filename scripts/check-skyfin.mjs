// Plays Skyfin without a screen: the gaps are always inside the sky, and the title screen's autopilot can fly far, so
// no gap is out of reach of the one before it.
//   node scripts/check-skyfin.mjs [runs]
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/skyfin/engine.js");
const RUNS = Number(process.argv[2] ?? 12);
const GOAL = 120;

// no tap at all ends in the clouds, without a point
{
  const g = new E.Game(1, 400);
  g.start();
  for (let i = 0; i < 1200 && g.state !== "over"; i++) g.step(1 / 120);
  assert.equal(g.state, "over");
  assert.equal(g.score, 0);
}

const scores = [];
for (let seed = 1; seed <= RUNS; seed++) {
  const g = new E.Game(seed, seed % 2 ? 320 : 900); // a phone, then a wide window
  g.start();
  for (let i = 0; i < 120 * 400 && g.state === "play" && g.score < GOAL; i++) {
    if (E.autopilot(g, 24)) g.flap();
    g.step(1 / 120);
    for (const o of g.obs) {
      assert.ok(o.cy - o.amp - o.gap / 2 > 40 && o.cy + o.amp + o.gap / 2 < E.GROUND, `seed ${seed}: gap ${o.id} leaves the sky`);
      assert.ok(o.gap > E.R * 8, `seed ${seed}: gap ${o.id} is too narrow`);
    }
  }
  scores.push(g.score);
}
scores.sort((a, b) => a - b);
console.log(`Autopilot scores over ${RUNS} runs (stopped at ${GOAL}): ${scores.join(", ")}`);
assert.ok(scores[Math.floor(RUNS / 2)] >= 100, "the autopilot should reach the Crystal medal in most runs");
