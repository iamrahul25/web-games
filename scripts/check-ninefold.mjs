// Checks Ninefold's puzzles: every one has exactly one solution, the stored one, and the worlds get harder.
//   node scripts/check-ninefold.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../public/ninefold/engine.js");
const LEVELS = require("../public/ninefold/levels.js");

assert.equal(LEVELS.length, 60);
assert.equal(new Set(LEVELS.map((l) => l.puzzle)).size, 60, "no puzzle twice");
const worlds = Array.from({ length: 6 }, () => []);
LEVELS.forEach((level, i) => {
  assert.equal(level.id, i + 1);
  assert.equal(level.world, Math.floor(i / 10));
  assert.match(level.puzzle, /^\d{81}$/);
  assert.match(level.solution, /^[1-9]{81}$/);
  const { count, sol } = E.solve(E.parse(level.puzzle), 2);
  assert.equal(count, 1, `level ${level.id} has ${count ? "more than one solution" : "no solution"}`);
  assert.equal(sol.join(""), level.solution, `level ${level.id}: wrong solution stored`);
  worlds[level.world].push({ given: [...level.puzzle].filter((c) => c !== "0").length, tier: E.grade(E.parse(level.puzzle)).maxTier });
});

const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const tiers = worlds.map((w) => mean(w.map((l) => l.tier)));
worlds.forEach((w, i) => console.log(`World ${i + 1}: ${mean(w.map((l) => l.given)).toFixed(1)} numbers given, hardest technique ${tiers[i].toFixed(1)} of 5 on average`));
for (let i = 1; i < 6; i++) assert.ok(tiers[i] >= tiers[i - 1], `world ${i + 1} is easier than world ${i}`);
console.log("All 60 puzzles have exactly one solution.");
