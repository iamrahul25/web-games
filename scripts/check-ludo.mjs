// Checks the Ludo rules and the dice, then plays whole games between bots to see that every game ends, no token is ever
// lost and the stronger bots really win more.
//   node scripts/check-ludo.mjs          (add a number to play that many games per match, 2000 by default)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/ludo/engine.js");
const { YARD, HOME, LAST } = E;
const GAMES = Number(process.argv[2]) || 2000;

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const N = YARD;
/** A game with these tokens, and the dice that will be rolled. */
function board(tokens, more = {}) {
  const g = E.fresh({ seats: tokens.map((t, s) => s).filter((s) => tokens[s]), turn: 0 });
  g.tokens = tokens.map((t) => t && t.slice());
  return Object.assign(g, more);
}
const throwing = (...dice) => () => dice.shift();

// ---------- the board ----------
assert.equal(E.RING.length, 52);
assert.equal(new Set(E.RING.map(String)).size, 52, "every square of the loop is a different one");
E.RING.forEach(([x, y], i) => {
  const [a, b] = E.RING[(i + 1) % 52], dx = Math.abs(a - x), dy = Math.abs(b - y);
  assert.ok(Math.max(dx, dy) === 1, `square ${i} touches the next one`);
});
assert.deepEqual([0, 1, 2, 3].map((s) => E.cell(s, 0)), [[6, 13], [1, 6], [8, 1], [13, 8]], "start squares");
assert.deepEqual([0, 1, 2, 3].map((s) => E.cell(s, LAST)), [[7, 14], [0, 7], [7, 0], [14, 7]], "the last square before the home column");
assert.deepEqual([0, 1, 2, 3].map((s) => E.cell(s, 55)), [[7, 9], [5, 7], [7, 5], [9, 7]], "the last square of the home column");
assert.equal(Array.from({ length: 52 }, (_, i) => i).filter(E.isSafe).length, 8);
for (let s = 0; s < 4; s++) {
  // the same quarter turn takes seat s to seat s + 1, so nobody has a better road
  for (let p = 0; p < HOME; p++) {
    const [x, y] = E.cell(s, p);
    assert.deepEqual(E.cell((s + 1) % 4, p), [14 - y, x]);
  }
}

// ---------- leaving the yard ----------
{
  const g = board([[N, N, N, N], null, [N, N, N, N], null]);
  for (const die of [1, 2, 3, 4, 5]) {
    const at = g.turn, r = E.roll(g, throwing(die));
    assert.ok(r.stuck && g.turn !== at && !g.die, `a ${die} brings nobody out`);
  }
  g.turn = 0;
  E.roll(g, throwing(6));
  assert.deepEqual(E.options(g), [0, 1, 2, 3]);
  assert.deepEqual(E.choices(g), [0], "four tokens in the yard are one and the same choice");
  const m = E.move(g, 2);
  assert.deepEqual([m.from, m.to, m.again, g.turn, g.die], [N, 0, true, 0, 0], "a six brings one out and rolls again");
  assert.equal(E.move(g, 2), null, "no move without a roll");
  E.roll(g, throwing(4));
  assert.equal(E.roll(g, throwing(4)), null, "no second roll before moving");
  assert.equal(E.move(g, 0), null, "a token in the yard can't use a four");
  E.move(g, 2);
  assert.deepEqual([g.tokens[0], g.turn], [[N, N, 4, N], 2]);
}
// ---------- three sixes ----------
{
  const g = board([[10, N, N, N], null, [N, N, N, N], null]);
  for (let i = 0; i < 2; i++) { assert.ok(!E.roll(g, throwing(6)).burnt); E.move(g, 0); }
  const r = E.roll(g, throwing(6));
  assert.ok(r.burnt && g.turn === 2 && g.tokens[0][0] === 22 && g.sixes === 0, "the third six is lost");
  const h = board([[10, N, N, N], null, [N, N, N, N], null]);
  for (const die of [6, 6]) { E.roll(h, throwing(die)); E.move(h, 0); }
  E.roll(h, throwing(5));
  E.move(h, 0);
  assert.deepEqual([h.turn, h.sixes], [2, 0]);
}
// ---------- capturing ----------
{
  // seat 0 on its step 25 and seat 1 on its step 12 share a square
  assert.equal(E.square(0, 25), E.square(1, 12));
  const g = board([[22, N, N, N], [12, 12, 3, N], null, null]);
  E.roll(g, throwing(3));
  const m = E.move(g, 0);
  assert.deepEqual(m.hits, [[1, 0], [1, 1]], "everyone on the square goes back");
  assert.deepEqual([g.tokens[1], m.again, g.turn, g.hits[0]], [[N, N, 3, N], true, 0, 2], "and the player rolls again");
  // a star, a start square and the home column are safe
  const star = board([[18, N, N, N], [8, N, N, N], null, null]);
  assert.ok(E.isSafe(E.square(1, 8)) && E.square(0, 21) === E.square(1, 8));
  E.roll(star, throwing(3));
  assert.deepEqual([E.move(star, 0).hits, star.tokens[1][0]], [[], 8]);
  const start = board([[N, N, N, N], [39, N, N, N], null, null]);
  assert.equal(E.square(1, 39), E.square(0, 0));
  E.roll(start, throwing(6));
  assert.deepEqual([E.move(start, 0).hits, start.tokens[1][0]], [[], 39], "coming out captures nobody either");
  const own = board([[4, 7, N, N], [N, N, N, N], null, null]);
  E.roll(own, throwing(3));
  assert.deepEqual([E.move(own, 0).hits, own.tokens[0]], [[], [7, 7, N, N]], "your own tokens share a square");
}
// ---------- the last steps ----------
{
  const g = board([[54, 40, N, N], null, [N, N, N, N], null]);
  E.roll(g, throwing(3));
  assert.deepEqual(E.options(g), [1], "home needs the exact roll");
  g.die = 2;
  const m = E.move(g, 0);
  assert.ok(m.home && m.again && !m.finished && g.turn === 0, "reaching home rolls again");
  const stuck = board([[53, HOME, HOME, HOME], null, [N, N, N, N], null]);
  const r = E.roll(stuck, throwing(6));
  assert.ok(r.stuck && stuck.turn === 0 && !stuck.die, "a six that can't be used still rolls again");
  assert.ok(E.roll(stuck, throwing(4)).stuck && stuck.turn === 2);
  const win = board([[53, HOME, HOME, HOME], null, [30, N, N, N], null]);
  E.roll(win, throwing(3));
  const w = E.move(win, 0);
  assert.ok(w.finished && win.over && !w.again);
  assert.deepEqual(win.places, [0, 2]);
  // with three or four, the others play on for the next place
  const four = board([[53, HOME, HOME, HOME], [5, N, N, N], [30, N, N, N], [2, HOME, N, N]]);
  E.roll(four, throwing(3));
  E.move(four, 0);
  assert.ok(!four.over && four.turn === 1);
  four.turn = 3;
  E.roll(four, throwing(1));
  E.move(four, 0);
  assert.equal(four.turn, 1, "whoever is done gets no more turns");
  E.settle(four);
  assert.deepEqual(four.places, [0, 3, 2, 1], "the rest is placed by tokens home, then by how far they came");
  assert.ok(!E.valid(four));
}
// ---------- the quick game ----------
{
  const g = E.fresh({ seats: [0, 2], quick: true, turn: 0 });
  assert.deepEqual([g.tokens[0], g.goal], [[0, N, N, N], 2]);
  g.tokens[0] = [55, HOME, N, N];
  E.roll(g, throwing(1));
  assert.ok(E.move(g, 0).finished && g.over);
}
// ---------- saved games ----------
{
  const g = JSON.parse(JSON.stringify(E.fresh({ seats: [0, 1, 2], turn: 1 })));
  assert.ok(E.valid(g));
  for (const bad of [null, {}, { ...g, turn: 3 }, { ...g, die: 7 }, { ...g, die: 3 }, { ...g, over: true }, { ...g, tokens: [[0, 0, 0, 99], g.tokens[1], g.tokens[2], null] }]) assert.ok(!E.valid(bad));
}
// ---------- the dice ----------
{
  const n = 600000, count = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) count[E.dice() - 1]++;
  const chi = count.reduce((s, c) => s + (c - n / 6) ** 2 / (n / 6), 0);
  assert.ok(chi < 30, `all six sides come up equally often (${count})`); // five degrees of freedom: 30 is one in 70,000
  console.log(`dice: ${count.map((c) => ((c / n) * 100).toFixed(2) + "%").join(" ")}`);
}

// ---------- whole games ----------
/** Plays a game and checks the board after every step. levels: a bot level for each seat in use. */
function play(levels, rand, quick) {
  const seats = levels.map((l, s) => s).filter((s) => levels[s]);
  const g = E.fresh({ seats, quick, turn: seats[Math.floor(rand() * seats.length)] });
  const die = () => 1 + Math.floor(rand() * 6);
  let turns = 0;
  while (!g.over) {
    assert.ok(++turns < 5000, "the game ends");
    const r = E.roll(g, die);
    if (g.die) {
      const seat = g.turn, all = E.options(g), pick = E.think(g, levels[seat], rand);
      assert.ok(all.includes(pick), `${levels[seat]} makes a move that is allowed`);
      const m = E.move(g, pick);
      assert.ok(m.to > m.from && m.to <= HOME);
      for (const [s, i] of m.hits) assert.ok(s !== seat && g.tokens[s][i] === YARD);
    } else assert.ok(r.stuck || r.burnt);
    if (!g.over) assert.ok(E.valid(g), "the board makes sense");
    // two colours never share a square that isn't safe
    const seen = new Map();
    for (const s of seats) for (const p of g.tokens[s]) {
      const sq = E.square(s, p);
      if (sq < 0 || E.isSafe(sq)) continue;
      assert.ok((seen.get(sq) ?? s) === s);
      seen.set(sq, s);
    }
  }
  assert.deepEqual(g.places.slice().sort(), seats);
  assert.equal(E.homeCount(g, g.places[0]), g.goal);
  return { winner: g.places[0], turns, g };
}

/** How often each level wins over `n` games, with the seats changing every game. */
function match(levels, n, quick) {
  const rand = seeded(n + levels.length), wins = levels.map(() => 0);
  let turns = 0, sixes = levels.map(() => 0), rolls = levels.map(() => 0);
  for (let i = 0; i < n; i++) {
    const at = levels.length === 2 ? [0, 2] : levels.map((_, k) => k), table = [null, null, null, null];
    levels.forEach((l, k) => { table[at[(k + i) % levels.length]] = k; });
    const r = play(table.map((k) => (k === null ? null : levels[k])), rand, quick);
    wins[table[r.winner]]++;
    turns += r.turns;
    table.forEach((k, s) => { if (k !== null) { sixes[k] += r.g.rolls[s][5]; rolls[k] += r.g.rolls[s].reduce((a, b) => a + b, 0); } });
  }
  const rate = wins.map((w) => w / n);
  sixes = sixes.map((s, k) => s / rolls[k]);
  for (const s of sixes) assert.ok(Math.abs(s - 1 / 6) < 0.01, "no level rolls more sixes than another");
  console.log(`${levels.join(" - ").padEnd(34)} wins ${rate.map((r) => (r * 100).toFixed(1) + "%").join("  ")}   ${Math.round(turns / n)} rolls a game${quick ? ", quick" : ""}`);
  return rate;
}
const a = match(["normal", "easy"], GAMES);
const b = match(["hard", "normal"], GAMES);
const c = match(["hard", "easy"], GAMES);
match(["hard", "normal"], GAMES, true);
match(["easy", "easy", "easy"], GAMES / 2);
match(["normal", "normal", "normal", "normal"], GAMES / 2);
const four = match(["hard", "easy", "easy", "easy"], GAMES / 2);
const lone = match(["easy", "hard", "hard", "hard"], GAMES / 2);
if (GAMES >= 1000) {
  assert.ok(a[0] > 0.62, "Normal beats Easy clearly");
  assert.ok(b[0] > 0.55, "Hard beats Normal clearly");
  assert.ok(c[0] > 0.72, "Hard beats Easy by far");
  assert.ok(four[0] > 0.4 && lone[0] < 0.15, "and at a table of four");
}
console.log("Ludo: all good");
