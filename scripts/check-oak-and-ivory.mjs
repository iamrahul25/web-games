// Checks the backgammon rules of Oak & Ivory, then lets the bot levels play each other to see that the stronger ones win.
//   node scripts/check-oak-and-ivory.mjs          (add a number to set the games per match, 10 by default, 0 for none)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/oak-and-ivory/engine.js");
const GAMES = process.argv[2] === undefined ? 10 : Number(process.argv[2]);

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A position from { point: count } for each side, in that side's own numbering (25 bar, 0 off). */
function pos(mine, theirs) {
  const side = (o) => { const a = new Array(26).fill(0); for (const [k, v] of Object.entries(o)) a[k] = v; return a; };
  return [side(mine), side(theirs)];
}

// ---------- the rules ----------
const start = E.initialPos();
assert.equal(E.pips(start[0]), 167, "167 pips at the start");
assert.equal(start[0].reduce((a, b) => a + b), 15, "15 checkers a side");

// Every opening roll can be played in full.
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const g = E.genMoves(start, 0, [a, b]);
  assert.equal(g.max, a === b ? 4 : 2, `opening ${a}-${b} uses every die`);
}
// A blocked point cannot be landed on.
assert.equal(E.target(start, 0, 24, 5), -1, "24 to 19: the other side holds that point with five");
assert.equal(E.target(start, 0, 24, 1), 23, "24 to 23 is open");
// A checker on the bar must come in first.
{
  const p = pos({ 25: 1, 13: 14 }, { 6: 2 });
  const g = E.genMoves(p, 0, [1, 2]);
  assert.ok(g.moves.every((m) => m.steps[0].from === 25), "the bar comes first");
}
// If only one die can be played, it must be the higher one.
{
  // 13 can go to 7 or to 11, but not on from either (5 is blocked), and the checkers on 20 are stuck (14 and 18 are blocked).
  const q = pos({ 13: 1, 20: 14 }, { 20: 2, 11: 2, 7: 2, 1: 9 });
  const g = E.genMoves(q, 0, [6, 2]);
  assert.equal(g.max, 1, "only one die can be played");
  assert.ok(g.moves.every((m) => m.steps[0].die === 6), "and it must be the 6");
}
// Bearing off with a higher die needs no checker on a higher point.
{
  const p = pos({ 3: 1, 2: 14 }, { 24: 15 });
  assert.equal(E.target(p, 0, 3, 6), 0, "a 6 bears off from the 3 point");
  const q = pos({ 3: 1, 5: 1, 2: 13 }, { 24: 15 });
  assert.equal(E.target(q, 0, 3, 6), -1, "not while a checker sits on the 5 point");
}
// Gammons and backgammons.
assert.deepEqual(E.result(pos({ 0: 15 }, { 0: 3, 10: 12 })), { winner: 0, points: 1 }, "a single game");
assert.deepEqual(E.result(pos({ 0: 15 }, { 10: 15 })), { winner: 0, points: 2 }, "a gammon");
assert.deepEqual(E.result(pos({ 0: 15 }, { 20: 1, 10: 14 })), { winner: 0, points: 3 }, "a backgammon");
assert.deepEqual(E.result(pos({ 0: 15 }, { 25: 1, 10: 14 })), { winner: 0, points: 3 }, "a backgammon from the bar");
console.log("rules: ok");

// ---------- the bots ----------
/** One game between two bot levels; returns the winning side and the points. */
function play(levels, rng) {
  let p = E.initialPos(), side = rng() < 0.5 ? 0 : 1;
  for (let turn = 0; turn < 2000; turn++) {
    const dice = E.roll(rng);
    const g = E.genMoves(p, side, dice);
    if (g.moves.length) p = E.chooseMove(p, side, dice, levels[side], rng, { skill: 0.5 }).pos;
    const r = E.result(p);
    if (r) return r;
    side = 1 - side;
  }
  throw new Error("a game did not end");
}
if (GAMES > 0) {
  const pairs = [["medium", "easy"], ["hard", "medium"], ["elite", "easy"]];
  for (const [strong, weak] of pairs) {
    const rng = seeded(7);
    let won = 0, lost = 0;
    for (let i = 0; i < GAMES; i++) {
      const levels = i % 2 ? [strong, weak] : [weak, strong];
      const r = play(levels, rng);
      if (levels[r.winner] === strong) won += r.points; else lost += r.points;
    }
    console.log(`${strong} vs ${weak}: ${won} points to ${lost}`);
    if (GAMES >= 10) assert.ok(won > lost, `${strong} should beat ${weak}`);
  }
}
