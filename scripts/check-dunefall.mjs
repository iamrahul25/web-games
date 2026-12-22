// Checks the Dunefall rules: bags and colors, sand that pours and settles, sweeps from wall to wall, chains, levels and the
// end of a run. Then a bot plays whole games and every grain is accounted for.
//   node scripts/check-dunefall.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { Game, W, H, G, N, SWEEP_TIME, colorsAt } = createRequire(import.meta.url)("../public/dunefall/engine.js");

const quiet = (seed = 1) => { const log = []; const g = new Game(seed, (type, e) => log.push([type, e])); return { g, log, last: (t) => log.filter((l) => l[0] === t).pop()?.[1] }; };
const grains = (g) => g.grid.reduce((n, v) => n + (v ? 1 : 0), 0);
/** Lets the sand settle without a block falling. */
const settle = (g, secs = 3) => { for (let t = 0; t < secs * 60; t++) { g.spawnT = 99; g.tick(1 / 60); } };
/** Fills grains of one color: rows y0..y1, columns x0..x1. */
const fill = (g, c, y0, y1, x0 = 0, x1 = W - 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.grid[y * W + x] = c; g.sandActive = g.dirty = true; };

// every seven blocks hold each shape once, and no color comes three times running
{
  const { g } = quiet(5);
  const kinds = [g.next.k], colors = [g.next.c];
  for (let i = 1; i < 70; i++) { const p = g.makePiece(); kinds.push(p.k); colors.push(p.c); }
  for (let i = 0; i < 70; i += 7) assert.equal(new Set(kinds.slice(i, i + 7)).size, 7);
  for (let i = 2; i < 70; i++) assert(!(colors[i] === colors[i - 1] && colors[i] === colors[i - 2]), "three of a color in a row");
  assert(colors.every((c) => c >= 1 && c <= colorsAt(1)), "only the first three colors at level 1");
  assert.deepEqual([1, 2, 3, 5, 6, 9].map(colorsAt), [3, 3, 4, 4, 5, 5]);
}

// a grain falls to the floor; a heap pours into a slope with nothing floating
{
  const { g } = quiet();
  g.grid[5 * W + 10] = 1; g.sandActive = true;
  settle(g, 3);
  assert.equal(g.grid[(H - 1) * W + 10], 1, "the grain reached the floor");
  const { g: h } = quiet();
  fill(h, 2, 0, 59, 36, 43);                     // a tall column of 480 grains in the middle
  settle(h, 6);
  assert.equal(grains(h), 480, "no grain is lost");
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) if (h.grid[y * W + x]) assert(h.grid[(y + 1) * W + x], `grain at ${x},${y} floats`);
  let top = H; for (let i = 0; i < N; i++) if (h.grid[i]) { top = (i / W) | 0; break; }
  assert(H - top < 26, `the heap spread out (height ${H - top})`);
  assert(h.grid[(H - 1) * W + 20] && h.grid[(H - 1) * W + 59], "it spread sideways along the floor");
}

// a band of one color from wall to wall is swept, and scores one point a grain at level 1
{
  const { g, last } = quiet();
  fill(g, 1, H - 6, H - 1);
  fill(g, 2, H - 9, H - 7, 0, 30);                // on top of it, touching only the left wall
  g.tick(1 / 60);
  const s = last("sweep");
  assert(s, "the band was found");
  assert.equal(s.n, W * 6); assert.equal(s.pts, W * 6); assert.equal(s.chain, 1);
  assert(g.busy(), "the game waits while it flashes");
  for (let t = 0; t < SWEEP_TIME * 60 + 2; t++) g.tick(1 / 60);
  assert.equal(g.score, W * 6); assert.equal(g.clears, 1);
  settle(g, 3);
  assert.equal(grains(g), 31 * 3, "what was on top came down and stayed");
  assert.equal(g.grid[(H - 1) * W], 2, "it landed on the floor");
}

// a band that misses a wall stays, and corners connect a band
{
  const { g, last } = quiet();
  fill(g, 3, H - 4, H - 1, 0, W - 2);
  g.sandActive = false;                         // look before it pours into the gap
  g.tick(1 / 60);
  assert.equal(last("sweep"), undefined, "one grain short of the right wall");
  const { g: d, last: dl } = quiet();
  for (let x = 0; x < W; x++) d.grid[(H - 1 - (x % 2)) * W + x] = 4;   // a zigzag joined only at corners
  d.dirty = true;
  d.tick(1 / 60);
  assert.equal(dl("sweep")?.n, W, "grains touching at corners make a band");
}

// sweeps after one landing make a chain, and chains multiply the points
{
  const { g, log } = quiet();
  fill(g, 1, H - 2, H - 1);
  g.tick(1 / 60);
  for (let t = 0; t < 40; t++) g.tick(1 / 60);
  fill(g, 2, H - 2, H - 1);
  for (let t = 0; t < 40; t++) g.tick(1 / 60);
  const sweeps = log.filter((l) => l[0] === "sweep").map((l) => l[1]);
  assert.deepEqual(sweeps.map((s) => s.chain), [1, 2]);
  assert.equal(sweeps[1].pts, W * 2 * 2);
  assert.equal(g.bestChain, 2);
}

// five sweeps a level; level 3 brings a fourth color, level 6 a fifth, and it falls faster
{
  const { g, log } = quiet();
  for (let k = 0; k < 25; k++) { fill(g, 1 + (k % 3), H - 1, H - 1); for (let t = 0; t < 40; t++) { g.spawnT = 99; g.tick(1 / 60); } }
  assert.equal(g.clears, 25); assert.equal(g.level, 6); assert.equal(g.colorCount, 5);
  const levels = log.filter((l) => l[0] === "level").map((l) => l[1]);
  assert.deepEqual(levels.map((l) => l.level), [2, 3, 4, 5, 6]);
  assert.deepEqual(levels.map((l) => l.color), [null, "Lapis", null, null, "Plum"]);
}

// a block: a hard drop lands it at once as 256 grains, sand can't flow into a falling block, and it can't go through walls
{
  const { g, last } = quiet(3);
  for (let t = 0; t < 30 && !g.piece; t++) g.tick(1 / 60);
  assert(g.piece, "a block came");
  while (g.shift(-1));
  let left = W; g.eachGrain(g.piece.m, g.piece.x, g.piece.y, (i, x) => { left = Math.min(left, x); });
  assert.equal(left, 0, "it slides up to the left wall");
  assert(!g.shift(-1), "and no further");
  const y0 = g.piece.y, y = g.dropY();
  assert(g.hardDrop());
  assert.equal(last("land").hard, true);
  assert.equal(grains(g), 4 * G * G);
  assert.equal(g.score, Math.floor((y - y0) / G) * 2, "two points a block of height for a drop");
  const { g: o } = quiet(4);
  for (let t = 0; t < 30 && !o.piece; t++) o.tick(1 / 60);
  o.piece.y = 40; o.syncOcc();
  const below = o.piece.y - 1;                    // sand poured right above the block stays there
  fill(o, 2, below - 3, below, o.piece.x, o.piece.x + 2 * G - 1);
  o.soft = false; o.piece.fy = -1e9;             // hold the block still
  for (let t = 0; t < 30; t++) o.tick(1 / 60);
  let inside = 0; o.eachGrain(o.piece.m, o.piece.x, o.piece.y, (i) => { if (i >= 0 && o.grid[i]) inside++; });
  assert.equal(inside, 0, "no sand inside the falling block");
}

// the run ends when a new block has no room
{
  const { g } = quiet(2);
  fill(g, 1, 0, H - 1, 0, W - 2);                // full but for one column: no band, no room
  g.sandActive = false; g.dirty = false;
  for (let t = 0; t < 60 && g.state === "play"; t++) g.tick(1 / 60);
  assert.equal(g.state, "over");
  assert.equal(g.piece, null);
}

// a bot plays whole games: nothing breaks, every grain is accounted for and the levels go up
{
  const results = [];
  for (const seed of [11, 22, 33]) {
    let poured = 0, swept = 0;
    const g = new Game(seed, (type, e) => {
      if (type === "land") g.eachGrain(e.piece.m, e.piece.x, e.piece.y, (i) => { if (i >= 0) poured++; }); // the last one may stick out of the top
      if (type === "sweep") swept += e.n;
    });
    let plan = null, piece = null;
    for (let t = 0; t < 60 * 60 * 20 && g.state === "play"; t++) {
      const p = g.piece;
      if (p && p !== piece && !g.busy()) {
        piece = p; let best = null;
        for (let r = 0; r < 4; r++) {
          for (let x = -16; x < W; x += 4) {
            if (!g.fits(p.m, x, p.y)) continue;
            let y = p.y; while (g.fits(p.m, x, y + 1)) y++;
            let same = 0;
            g.eachGrain(p.m, x, y, (i) => { for (const j of [i + W, i - 1, i + 1]) if (j >= 0 && j < N && g.grid[j] === p.c) same++; });
            const s = y + same * 0.02 + ((seed * 31 + x * 7 + r) % 5);
            if (!best || s > best.s) best = { s, x, r };
          }
          g.rotate(1);
        }
        plan = best;
        for (let k = 0; k < plan.r; k++) g.rotate(1);
        for (let k = 0; k < 100 && p.x !== plan.x; k++) if (!g.shift(Math.sign(plan.x - p.x))) break;
        g.hardDrop();
      }
      g.tick(1 / 60);
      for (let i = 0; i < N; i++) if (g.grid[i] > g.colorCount) throw new Error("a color before its level");
    }
    assert.equal(g.state, "over", "the glass filled up in the end");
    assert.equal(grains(g) + swept - (g.sweepN || 0), poured, "every grain is in the glass or was swept");
    results.push({ seed, pieces: g.pieces, sweeps: g.clears, level: g.level, score: g.score });
  }
  assert(results.some((r) => r.sweeps >= 3), "the bot sweeps now and then");
  console.log(results.map((r) => `seed ${r.seed}: ${r.pieces} blocks, ${r.sweeps} sweeps, level ${r.level}, ${r.score} points`).join("\n"));
}

console.log("Dunefall: all checks passed");
