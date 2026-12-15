// Checks the 2048 rules: how lines merge in all four directions, and that whole random games keep their books right.
//   node scripts/check-2048.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/2048/engine.js");
let ids = 0;
const next = () => ++ids;
const board = (values) => values.map((v) => (v ? { id: next(), v } : null));
const values = (cells) => cells.map((t) => (t ? t.v : 0));

const LINES = [
  [[2, 2, 2, 2], [4, 4, 0, 0], 8],
  [[2, 2, 2, 0], [4, 2, 0, 0], 4],
  [[4, 2, 2, 0], [4, 4, 0, 0], 4], // a merged tile does not merge again
  [[2, 0, 0, 2], [4, 0, 0, 0], 4],
  [[0, 0, 2, 4], [2, 4, 0, 0], 0],
  [[2, 4, 2, 4], null, 0],
  [[1024, 1024, 0, 2], [2048, 2, 0, 0], 2048],
];
// where cell k of a line, counted from the wall, sits on the board (line 1 of 4)
const AT = { left: (k) => 4 + k, right: (k) => 7 - k, up: (k) => k * 4 + 1, down: (k) => (3 - k) * 4 + 1 };
for (const [dir, at] of Object.entries(AT))
  for (const [from, to, gained] of LINES) {
    const start = Array(16).fill(0);
    from.forEach((v, k) => (start[at(k)] = v));
    const r = E.move(board(start), dir, next);
    if (!to) {
      assert.equal(r, null, `${dir} ${from}`);
      continue;
    }
    const want = Array(16).fill(0);
    to.forEach((v, k) => (want[at(k)] = v));
    assert.deepEqual(values(r.cells), want, `${dir} ${from}`);
    assert.equal(r.gained, gained, `${dir} ${from}`);
  }

assert.equal(E.canMove(board([2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2])), false);
assert.equal(E.canMove(board([2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 4])), true);
assert.equal(E.canMove(board([2, 4, 2, 8, 4, 2, 4, 8, 2, 4, 2, 4, 4, 2, 4, 2])), true);

const GAMES = 300;
let best = 0;
for (let g = 0; g < GAMES; g++) {
  let cells = E.empty();
  E.spawn(cells, next);
  E.spawn(cells, next);
  for (;;) {
    const dirs = Object.keys(E.DIRS).sort(() => Math.random() - 0.5);
    const r = dirs.map((d) => E.move(cells, d, next)).find(Boolean);
    assert.equal(!!r, E.canMove(cells), "canMove agrees with move");
    if (!r) break;
    const sum = (c) => values(c).reduce((a, b) => a + b, 0);
    assert.equal(sum(r.cells), sum(cells), "a move keeps the total");
    assert.equal(r.slides.length, cells.filter(Boolean).length, "every tile has a slide");
    for (const s of r.slides) assert.equal(cells[s.from].id, s.id);
    for (const m of r.merges) assert.equal(r.cells[m.at].id, m.id);
    cells = r.cells;
    assert.ok(E.spawn(cells, next), "a move always leaves room for a new tile");
  }
  best = Math.max(best, E.highest(cells));
}
console.log(`2048: ${LINES.length * 4} line merges and ${GAMES} random games check out (highest tile ${best}).`);
