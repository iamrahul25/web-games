// Solves every Marble Mosaic board with a breadth-first search and checks that its move goal is the fewest possible.
//   node scripts/check-marble-mosaic.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const LEVELS = createRequire(import.meta.url)("../public/marble-mosaic/levels.js");

/** The fewest rolls that paint every tile, or -1. A state is the marble's tile and the painted tiles, as two 30-bit numbers. */
function solve(map) {
  const rows = map.split("/"), W = rows[0].length;
  assert.ok(rows.every((r) => r.length === W && /^[#.S]+$/.test(r)), "a straight-edged map");
  const ids = new Map();
  rows.forEach((r, y) => [...r].forEach((c, x) => c !== "#" && ids.set(y * W + x, ids.size)));
  assert.ok(ids.size <= 60, "the game's hints count at most 60 tiles");
  const cells = [...ids.keys()];
  const add = (paint, id) => (id < 30 ? [paint[0] | (1 << id), paint[1]] : [paint[0], paint[1] | (1 << (id - 30))]);
  const rolls = cells.map((k) =>
    [[0, -1], [1, 0], [0, 1], [-1, 0]].flatMap(([dx, dy]) => {
      let x = k % W, y = Math.floor(k / W), paint = [0, 0], end = -1;
      while (x + dx >= 0 && x + dx < W && ids.has((y + dy) * W + x + dx)) {
        x += dx;
        y += dy;
        end = ids.get(y * W + x);
        paint = add(paint, end);
      }
      return end < 0 ? [] : [[end, ...paint]];
    }),
  );
  const [fullLo, fullHi] = cells.reduce((paint, _, id) => add(paint, id), [0, 0]);
  const at = map.replaceAll("/", "").indexOf("S");
  assert.equal(map.split("S").length, 2, "one start");
  const start = [ids.get(at), ...add([0, 0], ids.get(at))];
  const seen = cells.map(() => new Set());
  let front = [start];
  for (let depth = 1; front.length; depth++) {
    const next = [];
    for (const [at, lo, hi] of front) {
      for (const [end, l, h] of rolls[at]) {
        const nl = lo | l, nh = hi | h;
        if (nl === fullLo && nh === fullHi) return depth;
        const key = nh * 2 ** 30 + nl;
        if (seen[end].has(key)) continue;
        seen[end].add(key);
        next.push([end, nl, nh]);
      }
    }
    front = next;
  }
  return -1;
}

assert.equal(LEVELS.length, 60);
assert.equal(new Set(LEVELS.map(([map]) => map)).size, 60, "no board twice");
LEVELS.forEach(([map, goal], i) => assert.equal(solve(map), goal, `level ${i + 1}: the goal is not the fewest moves`));
console.log(`All 60 boards can be painted, in ${LEVELS[0][1]} to ${Math.max(...LEVELS.map((l) => l[1]))} moves, and every goal is the fewest possible.`);
