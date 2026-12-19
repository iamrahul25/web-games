// Checks the Solitaire rules and solver: dealing, legal moves, undoable states, scoring, and that every line the solver
// calls a win really wins when it is played move by move.
//   node scripts/check-solitaire.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/solitaire/engine.js");
const CAP = 4000; // DEAL_CAP in game.js
const S = 0, H = 13, C = 26, D = 39; // add the rank: 0 is the ace, 12 the king
const table = (over) => ({ k: 1, T: [], p: 0, f: [0, 0, 0, 0], down: [[], [], [], [], [], [], []], up: [[], [], [], [], [], [], []], ...over });
const all = (s) => [...s.T, ...s.down.flat(), ...s.up.flat(), ...s.f.flatMap((n, x) => Array.from({ length: n }, (_, r) => x * 13 + r))].sort((a, b) => a - b);
const DECK = Array.from({ length: 52 }, (_, i) => i);

// a deal is a whole deck, laid out as it should be, and the same for the same number
for (let seed = 0; seed < 50; seed++) {
  const s = E.deal(seed, 1);
  assert.deepEqual(all(s), DECK);
  assert.deepEqual(s.down.map((d) => d.length), [0, 1, 2, 3, 4, 5, 6]);
  assert.ok(s.up.every((u) => u.length === 1) && s.T.length === 24);
  assert.deepEqual(s, E.deal(seed, 1));
}

// columns build down in alternating colours; only kings start an empty one
{
  const s = table({ up: [[S + 6], [H + 5], [C + 5], [D + 12, S + 11], [], [H + 11], []] });
  assert.ok(E.legal(s, ["t", 1, 1, "t", 0]), "red 6 on black 7");
  assert.ok(!E.legal(s, ["t", 2, 1, "t", 0]), "black 6 on black 7");
  assert.ok(!E.legal(s, ["t", 1, 1, "t", 4]), "a 6 on an empty column");
  assert.ok(E.legal(s, ["t", 3, 2, "t", 4]), "a king brings its queen along");
  assert.ok(!E.legal(s, ["t", 5, 1, "t", 3]), "a queen on a queen");
}

// suits go up in order, one card at a time, on their own place, and can come back down
{
  const s = table({ f: [0, 1, 0, 0], up: [[H + 1], [H + 2, S + 1], [S + 2], [], [], [], []] });
  assert.ok(E.legal(s, ["t", 0, 1, "f", 1]));
  assert.ok(!E.legal(s, ["t", 0, 1, "f", 0]), "another suit's place");
  assert.ok(!E.legal(s, ["t", 2, 1, "f", 0]), "the 3 before the 2");
  const up = E.apply(s, ["t", 0, 1, "f", 1]);
  assert.equal(up.f[1], 2);
  assert.equal(s.f[1], 1, "the state before a move is left alone");
  assert.ok(E.legal(up, ["f", 1, 1, "t", 2]), "a red 2 back down on a black 3");
  assert.deepEqual(all(E.apply(up, ["f", 1, 1, "t", 2])), all(s));
}

// a card left uncovered turns over, and scores
{
  const s = table({ down: [[D + 8, C + 3], [], [], [], [], [], []], up: [[H + 5], [S + 6], [], [], [], [], []] });
  const m = ["t", 0, 1, "t", 1];
  assert.ok(E.reveals(s, m));
  assert.equal(E.points(s, m), 5);
  const n = E.apply(s, m);
  assert.deepEqual([n.down[0], n.up[0], n.up[1]], [[D + 8], [C + 3], [S + 6, H + 5]]);
}

// the stock: one or three at a time, over again without end, always in the same order
for (const k of [1, 3]) {
  let s = E.deal(9, k);
  const order = [...s.T];
  for (let i = 0; i < 24 / k; i++) s = E.apply(s, ["d"]);
  assert.equal(s.p, 24);
  s = E.apply(s, ["d"]);
  assert.equal(s.p, 0);
  assert.deepEqual(s.T, order);
}

/** Every legal move, with none of the solver's shortcuts. */
function anyMove(s) {
  const out = s.T.length ? [["d"]] : [];
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      out.push(["w", 0, 1, "t", j]);
      for (let n = 1; n <= s.up[i].length; n++) out.push(["t", i, n, "t", j]);
    }
    for (let x = 0; x < 4; x++) out.push(["t", i, 1, "f", x], ["w", 0, 1, "f", x], ["f", x, 1, "t", i]);
  }
  return out.filter((m) => E.legal(s, m));
}

// when the solver calls a game lost, trying every legal move finds no win either
{
  let checked = 0;
  for (let seed = 0; seed < 4000 && checked < 12; seed++) {
    let s = E.deal(seed, seed % 2 ? 1 : 3);
    for (let i = 0; i < 70 && !E.won(s); i++) {
      const moves = anyMove(s).filter((m) => m[0] !== "f");
      if (!moves.length) break;
      s = E.apply(s, moves[(i * 31 + seed) % moves.length]);
    }
    const a = E.solve(s, 60);
    if (a.r !== "lost") continue;
    const seen = new Set([E.key(s)]), todo = [s];
    while (todo.length && seen.size < 60000) {
      const now = todo.pop();
      assert.ok(!E.won(now), `deal ${seed} was called lost but can be won`);
      for (const m of anyMove(now)) {
        const n = E.apply(now, m), id = E.key(n, true);
        if (!seen.has(id)) { seen.add(id); todo.push(n); }
      }
    }
    if (!todo.length) checked++;
  }
  assert.ok(checked >= 12, `only ${checked} lost games were checked to the end`);
}

// what the solver calls a win is one, for both ways of drawing, and every dealt game has one
for (const k of [1, 3]) {
  let longest = 0;
  const t = Date.now();
  for (let i = 0; i < 60; i++) {
    const seed = E.findDeal(i * 104729, k, CAP), { r, path } = E.solve(E.deal(seed, k), CAP);
    assert.equal(r, "win");
    let s = E.deal(seed, k);
    for (const m of path) {
      assert.ok(E.legal(s, m), `illegal ${m} in deal ${seed}`);
      s = E.apply(s, m);
    }
    assert.ok(E.won(s));
    longest = Math.max(longest, path.length);
  }
  console.log(`draw ${k}: 60 deals solved and played out, ${Math.round((Date.now() - t) / 60)} ms each, longest line ${longest} moves`);
}

// going back finds a position that can be won
{
  const seed = E.findDeal(5, 1, CAP), states = [E.deal(seed, 1)];
  for (let i = 0; i < 40; i++) {
    const s = states.at(-1), moves = [];
    for (let a = 0; a < 7; a++) for (let n = 1; n <= s.up[a].length; n++) for (let b = 0; b < 7; b++) moves.push(["t", a, n, "t", b]);
    for (let b = 0; b < 7; b++) moves.push(["w", 0, 1, "t", b]);
    const ok = moves.filter((m) => E.legal(s, m));
    states.push(E.apply(s, ok.length && i % 3 ? ok[(i * 7) % ok.length] : ["d"]));
  }
  for (const s of states) assert.deepEqual(all(s), DECK);
  assert.equal(E.solve(states[E.lastWinnable(states, CAP)], CAP).r, "win");
}

console.log("Solitaire: all checks passed");
