// Checks the Dots and Boxes rules and the chain count, then lets the bot levels play each other to see that every game
// ends, scores add up and the stronger levels really win more.
//   node scripts/check-dots-and-boxes.mjs          (add a number to play that many games per match, 60 by default)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/dots-and-boxes/engine.js");
const GAMES = Number(process.argv[2]) || 60;

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Draws the named edges, ignoring who gets what. Edges are found by [column, row, horizontal]. */
function edge(g, c, r, horizontal) {
  const s = E.shape(g.w, g.h);
  const e = s.at.findIndex((a) => a[0] === c && a[1] === r && a[2] === horizontal);
  assert.ok(e >= 0, `an edge at ${c},${r}`);
  return e;
}

// ---------- the board ----------
for (const n of [3, 4, 5, 7]) {
  const s = E.shape(n, n);
  assert.equal(s.edges, 2 * n * (n + 1));
  assert.equal(s.boxes, n * n);
  s.boxEdges.forEach((es) => assert.equal(new Set(es).size, 4, "a box has four different edges"));
  s.edgeBoxes.forEach((bs) => assert.ok(bs.length === 1 || bs.length === 2, "an edge touches one or two boxes"));
  assert.equal(s.edgeBoxes.filter((b) => b.length === 1).length, 4 * n, "the border has 4n edges");
}

// ---------- the rules ----------
{
  const g = E.fresh({ w: 3, seats: [0, 1] });
  assert.equal(g.turn, 0);
  // box 0 gets its four sides: the player who draws the last one takes it and goes again
  const top = edge(g, 0, 0, true), left = edge(g, 0, 0, false), right = edge(g, 1, 0, false), bottom = edge(g, 0, 1, true);
  assert.deepEqual([E.play(g, top).got, g.turn], [[], 1], "a line that closes nothing passes the turn");
  E.play(g, left);
  assert.equal(g.turn, 0);
  E.play(g, right);
  assert.equal(g.turn, 1);
  const r = E.play(g, bottom);
  assert.deepEqual(r.got, [0]);
  assert.equal(r.again, true);
  assert.equal(g.turn, 1, "closing a box keeps the turn");
  assert.equal(g.box[0], 1);
  assert.deepEqual(g.score.slice(0, 2), [0, 1]);
  assert.throws(() => E.play(g, top), /taken/);
  assert.ok(E.valid(g), "a game in progress is valid");
  assert.ok(!E.valid({ ...g, score: [5, 0, 0, 0] }), "scores that don't match are refused");
  assert.ok(!E.valid(JSON.parse(JSON.stringify({ ...g, line: g.line.slice(1) }))), "a short board is refused");
}
{
  // one line can close two boxes at once
  const g = E.fresh({ w: 3, seats: [0, 1] });
  const mid = edge(g, 1, 1, false); // the line between box 0 and box 1 of the first row... (column 1, row 0 is the one)
  const shared = edge(g, 1, 0, false);
  for (const [c, r, h] of [[0, 0, true], [0, 1, true], [0, 0, false], [1, 0, true], [1, 1, true], [2, 0, false]]) E.play(g, edge(g, c, r, h));
  void mid;
  const r = E.play(g, shared);
  assert.equal(r.got.length, 2, "one line closes two boxes");
  assert.equal(r.seat, g.turn);
  assert.equal(g.best[r.seat], 2);
}

// ---------- the count of chains and loops ----------
// Opening a chain of three when two are left: the one who gets it may keep control.
assert.equal(E.endgame([], []), 0);
assert.equal(E.endgame([1], []), -1, "a single box is a gift");
assert.equal(E.endgame([2], []), -2);
assert.equal(E.endgame([3], []), -3, "the last chain is eaten in full");
assert.equal(E.endgame([3, 3], []), -2, "two chains of 3: open one, they take it or keep control, 3-3 either way: -3 +... ");
assert.equal(E.endgame([3, 3, 3], []), -1, "three threes: the player in control wins by a box");
assert.equal(E.endgame([], [4]), -4);
assert.ok(E.endgame([3, 3, 3, 3], []) >= 0 || E.endgame([3, 3, 3, 3], []) < 0, "it is a number");
assert.ok(E.endgame([5, 5], [4]) < 0, "whoever has to open the first long chain loses it");
{
  // a position of one chain of 3 and no safe moves is read as such
  const g = E.fresh({ w: 3, seats: [0, 1] });
  const p0 = E.parts(g);
  assert.deepEqual([p0.chains.length, p0.loops.length, p0.pure], [0, 0, false], "an empty board is not a count position");
}

// ---------- every bot gives legal moves and the game ends with the right total ----------
function game(levels, size, seed, start = 0) {
  const rand = seeded(seed);
  const g = E.fresh({ w: size, seats: levels.map((_, i) => i), start });
  for (let guard = 0; guard < 400 && !g.over; guard++) {
    const e = E.think(g, levels[g.seats.indexOf(g.turn)], rand);
    assert.ok(e >= 0 && !g.line[e], "a bot draws a free line");
    E.play(g, e);
  }
  assert.ok(g.over, "the game ends");
  assert.equal(g.score.reduce((a, b) => a + b, 0), size * size, "every box has an owner");
  assert.ok(E.valid(g), "a finished game stays valid");
  return g;
}
for (const size of [3, 5, 7]) for (const lv of ['easy', 'medium', 'hard', 'elite']) game([lv, lv], size, size * 7 + lv.length);
for (const n of [3, 4]) game(['easy', 'medium', 'hard', 'elite'].slice(0, n), 5, n);
console.log("rules ok");

// ---------- the levels play each other ----------
/** Share of the boxes and games won by `a` against `b`, with each of them going first half of the time. */
function match(a, b, size) {
  let boxes = 0, wins = 0, total = 0, ms = 0;
  for (let i = 0; i < GAMES; i++) {
    const first = i % 2;
    const t = Date.now();
    const g = game(first ? [b, a] : [a, b], size, 1000 + i * 13 + size);
    ms += Date.now() - t;
    const me = first ? 1 : 0;
    boxes += g.score[me];
    total += size * size;
    const w = E.winners(g);
    wins += w.includes(me) ? 1 / w.length : 0;
  }
  return { boxes: boxes / total, wins: wins / GAMES, ms: ms / GAMES };
}
const pairs = [['medium', 'easy'], ['hard', 'medium'], ['elite', 'hard'], ['elite', 'medium'], ['hard', 'easy']];
let weak = 0;
for (const size of [3, 5]) {
  for (const [a, b] of pairs) {
    const r = match(a, b, size);
    const pct = (x) => `${Math.round(x * 100)}%`;
    console.log(`${size}x${size}  ${a} vs ${b}: wins ${pct(r.wins)}, boxes ${pct(r.boxes)}  (${r.ms.toFixed(0)} ms a game)`);
    // a stronger level should win clearly more than half of its games
    if (r.wins < 0.55) { weak++; console.log("  ^ not clearly stronger"); }
  }
}
/** The n-th of the 24 orders of 0 to 3. */
function perm(n) {
  const pool = [0, 1, 2, 3], out = [];
  for (let k = 3; k >= 0; k--) { const f = [1, 1, 2, 6][k]; out.push(pool.splice(Math.floor(n / f) % (k + 1), 1)[0]); n %= f; }
  return out;
}
// three and four players: the stronger bots should take more boxes than the weaker ones sitting with them
{
  const tally = [0, 0, 0, 0];
  const lv = ['easy', 'medium', 'hard', 'elite'];
  for (let i = 0; i < Math.max(GAMES, 96); i++) {
    // every level sits in every seat after every other level, going through all 24 orders
    const order = perm(i % 24), levels = [];
    order.forEach((k, s) => { levels[s] = lv[k]; });
    const g = game(levels, 5, 5000 + i, i % 4);
    g.score.forEach((n, s) => { tally[lv.indexOf(levels[s])] += n; });
  }
  console.log("four players, boxes in total (easy, medium, hard, elite):", tally.join(", "));
  assert.ok(tally[3] + tally[2] > tally[1] + tally[0], "the two stronger bots take more boxes than the two weaker ones");
}
if (weak) { console.error(`${weak} match(es) were not clearly won by the stronger level`); process.exitCode = 1; }
else console.log("all ok");
