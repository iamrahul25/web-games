// Checks the Sunpane rules: placing, full lines, streaks, skies and Reglazes, then plays whole games to see that every
// hand can be placed and how long a run lasts.
//   node scripts/check-sunpane.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/sunpane/engine.js");
const { N } = E;

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shape = (n, w) => E.SHAPES.find((s) => s.cells.length === n && s.w === w).id;
const DOT = shape(1, 1);
const run = (filled, hand) => Object.assign(E.fresh(seeded(1)), { board: Array.from({ length: 64 }, (_, i) => filled(i % N, Math.floor(i / N), i)), hand });

assert.equal(new Set(E.SHAPES.map((s) => s.cells.join("|"))).size, E.SHAPES.length, "no shape twice");
for (const s of E.SHAPES) assert.equal(s.spots.length, (N - s.w + 1) * (N - s.h + 1));

// one row: a dot fills the gap
{
  const r = run((x, y) => (y === 7 && x < 7 ? 1 + (x % 2) : 0), [{ s: DOT, c: 3 }, { s: DOT, c: 4 }, null]);
  assert.deepEqual(E.wouldFill(r.board, DOT, 7, 7), [7]);
  assert.equal(E.place(r, 0, 0, 7), null, "a taken pane is refused");
  const e = E.place(r, 0, 7, 7);
  assert.deepEqual(e.lines, [7]);
  assert.equal(e.cleared.length, 8);
  assert.equal(e.sky, true);
  assert.equal(e.gained, 1 + 10 + 300);
  assert.equal(r.streak, 1);
  for (let k = 0; k < E.GLOW; k++) {
    assert.equal(r.streak, 1, "the glow holds");
    r.hand = [{ s: DOT, c: 1 }, { s: DOT, c: 1 }, null];
    E.place(r, 0, k * 2, 0);
  }
  assert.equal(r.streak, 0, "the glow goes out");
}
// a row and a column at once, in one colour, on a streak of three
{
  const r = run((x, y) => ((x === 2) !== (y === 5) ? 6 : x === 7 && y === 0 ? 1 : 0), [{ s: DOT, c: 6 }, null, null]);
  r.streak = 2;
  const e = E.place(r, 0, 2, 5);
  assert.deepEqual([e.lines.length, e.pure, e.cleared.length, e.sky, e.dealt], [2, 2, 15, false, true]);
  assert.equal(e.gained, 1 + (30 + 100) * 3);
}
// the next sky brings a Reglaze, never more than three
{
  const r = run((x, y) => (y === 0 && x ? 2 : 0), [{ s: DOT, c: 6 }, null, null]);
  Object.assign(r, { toward: E.need(0) - 1, charges: E.CHARGES });
  assert.equal(E.place(r, 0, 0, 0).hours, 1);
  assert.deepEqual([r.hour, r.toward, r.charges], [1, 0, E.CHARGES]);
}
// stuck, then over
{
  const r = run((x, y) => ((x + y) % 2 ? 1 : 0), [{ s: shape(4, 2), c: 6 }, null, null]);
  assert.deepEqual([E.stuck(r), E.over(r)], [true, false]);
  assert.ok(E.reglaze(r, seeded(4)));
  assert.equal(E.stuck(r), false, "a Reglaze always brings a piece that fits");
  assert.equal(E.reglaze(r), false, "no charge left");
}

// whole games
const spots = (r) => r.hand.flatMap((p, slot) => {
  const out = [];
  if (p) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (E.fits(r.board, p.s, x, y)) out.push({ slot, x, y });
  return out;
});
/** A player that looks one piece ahead: fill lines, keep the window open and smooth. */
function careful(r, list) {
  let best = null, top = -Infinity;
  for (const m of list) {
    const b = r.board.slice();
    for (const [cx, cy] of E.SHAPES[r.hand[m.slot].s].cells) b[(m.y + cy) * N + m.x + cx] = 1;
    const full = E.LINES.filter((l) => l.every((c) => b[c]));
    for (const l of full) for (const c of l) b[c] = 0;
    let edges = 0, left = 0;
    for (let i = 0; i < 64; i++) {
      left += b[i] ? 1 : 0;
      if (i % N < N - 1 && !b[i] !== !b[i + 1]) edges++;
      if (i < 56 && !b[i] !== !b[i + N]) edges++;
    }
    const v = full.length * 12 - edges * 1.5 - left;
    if (v > top) { top = v; best = m; }
  }
  return best;
}
function games(count, choose, limit) {
  const scores = [], pieces = [];
  let hands = 0, fair = 0, slowest = 0;
  for (let g = 0; g < count; g++) {
    const rnd = seeded(g + 100);
    const r = E.fresh(rnd);
    while (!E.over(r) && r.placed < limit) {
      if (E.stuck(r)) { E.reglaze(r, rnd); continue; }
      const m = choose(r, spots(r), rnd);
      const before = r.board.filter(Boolean).length;
      const t = performance.now();
      const e = E.place(r, m.slot, m.x, m.y, rnd);
      slowest = Math.max(slowest, performance.now() - t);
      assert.equal(r.board.filter(Boolean).length, before + e.cells.length - e.cleared.length);
      assert.ok(!E.LINES.some((l) => l.every((c) => r.board[c])), "no full line stays");
      if (e.dealt) {
        hands++;
        if (E.solvable(...E.bitsOf(r.board), r.hand.map((p) => p.s), { n: 200000 })) fair++;
      }
    }
    scores.push(r.score);
    pieces.push(r.placed);
  }
  const mid = (l) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)];
  const high = Math.max(...scores);
  return `median ${mid(scores)} points and ${mid(pieces)} pieces, highest ${high}; ${((fair / hands) * 100).toFixed(1)}% of hands can all be placed; slowest move ${slowest.toFixed(1)} ms`;
}
console.log("Random player: ", games(200, (r, l, rnd) => l[Math.floor(rnd() * l.length)], 3000));
console.log("Careful player:", games(60, careful, 3000));
