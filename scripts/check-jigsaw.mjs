// Checks the Jigsaw game: every picture is there in both sizes, the pieces of every size fit together, and whole
// puzzles can be solved, saved and loaded again.
//   node scripts/check-jigsaw.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const E = require("../public/jigsaw/engine.js");
const PICTURES = require("../public/jigsaw/pictures.js");
const read = (path) => readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), "utf8");

// ---------- pictures ----------
assert.equal(new Set(PICTURES.map((p) => p.id)).size, PICTURES.length, "no picture twice");
for (const p of PICTURES) {
  assert.ok(p.name && p.by && p.src.startsWith("https://"), `${p.id} has a name and its source`);
  for (const file of [`${p.id}.webp`, `${p.id}-s.webp`]) {
    assert.ok(existsSync(fileURLToPath(new URL(`../public/jigsaw/art/${file}`, import.meta.url))), `art/${file} is missing`);
  }
}
// the site and the backend count the same levels
const listed = (text, find) => Number(text.match(find)?.[1]);
assert.equal(listed(read("src/games/entries/jigsaw.ts"), /slug: "jigsaw"[\s\S]*?levels: (\d+)/), PICTURES.length, "levels in src/games/entries/jigsaw.ts");
assert.equal(listed(read("backend/src/games.js"), /jigsaw: (\d+)/), PICTURES.length, "levels in backend/src/games.js");

// ---------- cuts ----------
/** Records an outline as a list of points. */
function trace(g, i) {
  const pts = [];
  E.outline(g, i, {
    moveTo: (x, y) => pts.push([x, y]),
    lineTo: (x, y) => pts.push([x, y]),
    bezierCurveTo: (...a) => pts.push([a[0], a[1]], [a[2], a[3]], [a[4], a[5]]),
    closePath() {},
  });
  return pts;
}
for (const s of E.SIZES) {
  assert.equal(s.cols * s.rows, s.n);
  for (const [w, h] of [[1600, 1200], [1200, 1600]]) {
    const g = E.create(s.n, w, h, 7);
    assert.equal(g.n, s.n);
    assert.equal(new Set(g.tray).size, s.n, "every piece is in the tray once");
    const round = (x, y) => `${Math.round(x * 1000) + 0},${Math.round(y * 1000) + 0}`;
    const outlines = g.at.map((_, i) => trace(g, i).map(([x, y]) => [x + E.col(g, i) * g.cw, y + E.row(g, i) * g.ch]));
    const sets = outlines.map((o) => new Set(o.map(([x, y]) => round(x, y))));
    const reach = Math.min(g.cw, g.ch) * E.PAD;
    for (let i = 0; i < g.n; i++) {
      for (const [x, y] of outlines[i]) {
        assert.ok(x > -0.01 && y > -0.01 && x < w + 0.01 && y < h + 0.01, "pieces stay inside the picture");
        assert.ok(x > E.col(g, i) * g.cw - reach * 1.1 && x < (E.col(g, i) + 1) * g.cw + reach * 1.1, "tabs fit the padding");
      }
      // neighbours share the whole cut: its 2 ends and 7 different points between them
      for (const k of E.neighbours(g, i)) assert.ok([...sets[i]].filter((p) => sets[k].has(p)).length >= 9, `pieces ${i} and ${k} share a cut`);
    }
  }
}

// ---------- snapping ----------
{
  const g = E.create(12, 1600, 1200, 1), reach = 60;
  const lone = E.take(g, 0, 500, 40);
  assert.deepEqual(E.drop(g, lone, reach), { home: [], joined: 0, group: lone });
  // 1 is next to 0, 5 is under it, 11 is neither
  const far = E.take(g, 11, 510, 40);
  assert.equal(E.drop(g, far, reach).joined, 0, "only neighbours join");
  const a = E.take(g, 1, 530, 20);
  assert.equal(E.drop(g, a, reach).joined, 1);
  assert.deepEqual([a.dx, a.dy, a.ids.length, g.groups.length], [500, 40, 2, 2], "it moves to the piece already there");
  assert.equal(E.stow(g, a), false, "joined pieces don't go back in the tray");
  assert.equal(E.stow(g, far, 0), true);
  assert.equal(g.tray[0], 11);
  a.dx = 59; a.dy = -59;
  assert.deepEqual(E.drop(g, a, reach).home.sort(), [0, 1]);
  assert.equal(g.home, 2);
  assert.equal(E.take(g, 0, 0, 0), null, "a placed piece stays");
  const saved = JSON.parse(JSON.stringify(E.pack(g)));
  assert.equal(E.unpack({ ...saved, tray: [...saved.tray, 3] }, 1600, 1200), null, "a broken save is refused");
  assert.equal(E.unpack({ ...saved, n: 13 }, 1600, 1200), null);
}

// ---------- whole puzzles ----------
for (const s of E.SIZES) {
  const rnd = E.seeded(s.n);
  let g = E.create(s.n, 1600, 1200, s.n), moves = 0;
  const reach = Math.min(g.cw, g.ch) * 0.24;
  while (!E.solved(g)) {
    assert.ok(++moves < s.n * 20, `${s.n} pieces can be finished`);
    if (rnd() < 0.5) {
      // follow the hint
      const i = E.suggest(g), group = g.group[i] ?? E.take(g, i, 0, 0);
      group.dx = (rnd() - 0.5) * reach;
      group.dy = (rnd() - 0.5) * reach;
      assert.ok(E.drop(g, group, reach).home.includes(i));
    } else if (g.tray.length) {
      // or leave a piece somewhere on the table
      E.drop(g, E.take(g, g.tray[0], (rnd() - 0.5) * 900, (rnd() - 0.5) * 900), reach);
    }
    if (moves % 10 === 0) g = E.unpack(JSON.parse(JSON.stringify(E.pack(g))), 1600, 1200);
    const loose = g.groups.reduce((n, o) => n + o.ids.length, 0);
    assert.equal(g.home + loose + g.tray.length, g.n, "no piece is lost");
  }
  assert.ok(E.framed(g) && E.suggest(g) === null);
}

console.log(`Jigsaw: ${PICTURES.length} pictures, ${E.SIZES.map((s) => s.n).join(", ")} pieces. All checks passed.`);
