// Checks the checkers rules of Hop & Crown, then lets the bot levels play each other to see that the stronger ones win.
//   node scripts/check-hop-and-crown.mjs          (add a number to set the games per match, 6 by default, 0 for none)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/hop-and-crown/engine.js");
const GAMES = process.argv[2] === undefined ? 6 : Number(process.argv[2]);
const CLASSIC = { flying: false }, FLYING = { flying: true };

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A board from { square (1 to 32, as in the move book): piece }. */
function board(pieces) {
  const b = new Int8Array(32);
  for (const [s, p] of Object.entries(pieces)) b[s - 1] = p;
  return b;
}
const moves = (pieces, side, rules) => E.genMoves(board(pieces), side, rules).map(E.notation).sort();

// ---------- the rules ----------
// The number of ways the first moves of English draughts can go is well known, so it proves the move generator.
const count = (b, side, depth) => (depth ? E.genMoves(b, side, CLASSIC).reduce((n, m) => n + count(E.apply(b, m), -side, depth - 1), 0) : 1);
[7, 49, 302, 1469, 7361, 36768, 179740, 845931].forEach((n, i) => {
  for (const side of [1, -1]) assert.equal(count(E.initial(), side, i + 1), n, `positions after ${i + 1} moves`);
});

assert.deepEqual(moves({ 18: 1, 30: 1, 15: -1 }, 1, CLASSIC), ["18x11"], "a jump is compulsory");
assert.deepEqual(moves({ 26: 1, 23: -1, 15: -1 }, 1, CLASSIC), ["26x19x10"], "a jump goes on while it can");
assert.deepEqual(moves({ 18: 1, 23: -1 }, 1, CLASSIC), ["18-14", "18-15"], "an ordinary piece does not jump backward");
assert.deepEqual(moves({ 18: 1, 23: -1 }, 1, FLYING), ["18x27"], "with flying kings it does");
assert.deepEqual(moves({ 18: 2, 23: -1 }, 1, CLASSIC), ["18x27"], "a king jumps backward");
assert.deepEqual(moves({ 11: 1, 8: -1, 7: -1 }, 1, CLASSIC), ["11x2", "11x4"], "the piece that is crowned stops");
assert.equal(E.apply(board({ 5: 1 }), { from: 4, path: [0], caps: [], crown: true })[0], 2, "the far row crowns");
assert.ok(moves({ 29: 2, 18: -1 }, 1, FLYING).every((m) => m.startsWith("29x")), "a flying king captures from afar");
assert.equal(moves({ 29: 2 }, 1, FLYING).length, 7, "and crosses the whole diagonal");
assert.equal(moves({ 29: 2 }, 1, CLASSIC).length, 1, "a classic king takes one step");

{
  // a position that comes back for the third time is a draw
  const g = E.newGame(CLASSIC, 1);
  g.b = board({ 1: -2, 32: 2 });
  g.reps = { [E.posKey(g.b, 1)]: 1 };
  g.moves = E.genMoves(g.b, 1, g.rules);
  const step = (from, to) => E.play(g, g.moves.find((m) => m.from === from - 1 && m.path[0] === to - 1));
  for (let i = 0; i < 2; i++) { assert.equal(g.over, null); step(32, 28); step(1, 5); step(28, 32); step(5, 1); }
  assert.deepEqual(g.over, { winner: 0, reason: "repeat" });
  E.undo(g);
  assert.equal(g.over, null, "undo takes the draw back");
}
{
  const g = E.newGame(CLASSIC, 1);
  g.b = board({ 18: 1, 15: -1 });
  g.moves = E.genMoves(g.b, 1, g.rules);
  E.play(g, g.moves[0]);
  assert.deepEqual(g.over, { winner: 1, reason: "captured" });
}
console.log("rules ok");

// ---------- the bots ----------
/** One game, with the thinking time cut down. Returns 1 when side A wins, -1 for side B, 0 for a draw. */
function game(a, b, rules, seed) {
  const rng = seeded(seed), g = E.newGame(rules, seed % 2 ? 1 : -1);
  for (let n = 0; !g.over; n++) {
    assert.ok(n < 600, "the game ends");
    const { move } = E.chooseMove(g.b, g.side, g.side > 0 ? a : b, { rules, rng, timeScale: 0.12, skill: 0.4 });
    const legal = g.moves.find((m) => E.sameMove(m, move));
    assert.ok(legal, "a bot plays a legal move");
    E.play(g, legal);
  }
  return g.over.winner;
}
if (GAMES) {
  for (const rules of [CLASSIC, FLYING]) {
    for (const [strong, weak] of [["medium", "easy"], ["hard", "medium"], ["elite", "hard"], ["adaptive", "easy"]]) {
      let won = 0, drawn = 0;
      for (let i = 0; i < GAMES; i++) {
        // each level has both sides of the board in turn
        const r = i % 2 ? -game(weak, strong, rules, 10 + i) : game(strong, weak, rules, 10 + i);
        if (r > 0) won++;
        else if (!r) drawn++;
      }
      const points = won + drawn / 2;
      console.log(`${rules.flying ? "flying " : "classic"}  ${strong} vs ${weak}: ${won} won, ${drawn} drawn, ${GAMES - won - drawn} lost`);
      if (points < GAMES / 2) { console.log("  ^ the stronger level did not come out ahead"); process.exitCode = 1; }
    }
  }
}
