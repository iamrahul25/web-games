/**
 * Checks Connect the Dots (public/connect-the-dots) without a browser: every level is solved by dragging, in one move per pair, and once
 * more with hints; then the rules, the numbers in the texts, and the save on two devices, a broken one and the server's limits.
 *
 *   npm run check:connect-the-dots
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isPart, runParts } from "./parts.mjs";

const read = (f) => readFileSync(new URL(`../public/connect-the-dots/${f}`, import.meta.url), "utf8");
const { Game, PACKS, THEMES } = new Function(`${read("themes.js")}${read("levels.js")}${read("engine.js")}return { Game, PACKS, THEMES };`)();
const levels = PACKS.flatMap((p) => p.levels);
let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { check(name, true, fn() ?? ""); } catch (e) { check(name, false, e.message); } };

/** Turns a piece until it faces the way the path needs. */
const face = (g, node) => { while ((g.turned[node >> 2] ?? node & 3) !== (node & 3)) g.rotate(node >> 2); };
function drag(g, pair) {
  const nodes = g.nodesFor(g.level.paths[pair]);
  nodes.forEach((n) => face(g, n));
  g.begin(nodes[0] >> 2);
  for (const n of nodes.slice(1)) assert.notEqual(g.moveTo(n >> 2)[0]?.type, "invalid", `${g.level.id} pair ${pair}`);
  return g.end();
}
const solve = (step) => (l) => { const g = new Game(l); let last; for (let p; (p = g.hintPair()) >= 0; ) last = step(g, p); assert.equal(last[0]?.type, "win", l.id); return g; };

function byDragging() {
  test("every level can be solved by dragging, in one move per pair", () => { for (const l of levels) assert.equal(solve(drag)(l).moves, l.paths.length, l.id); return `${levels.length} levels`; });
}
function byHints() {
  test("every level can be solved with hints", () => { levels.forEach(solve((g, p) => g.hint(p))); return `${levels.length} levels`; });
}
function rules() {
  test("every cell of every level is covered, by one line or two on a bridge", () => {
    for (const l of levels) {
      const seen = new Map(); for (const c of l.paths.flat()) seen.set(c, (seen.get(c) || 0) + 1);
      for (let c = 0; c < l.w * l.h; c++) assert.equal(seen.get(c) || 0, l.walls?.includes(c) ? 0 : l.bridges?.includes(c) ? 2 : 1, `${l.id} cell ${c}`);
      assert.ok(l.two >= l.paths.length, `${l.id}: two stars take no fewer moves than three`);
    }
  });
  test("crossing a path cuts it, and pulling back restores it", () => {
    const g = new Game({ w: 3, h: 3, paths: [[0, 1, 2], [4, 7]] });
    for (const c of [0, 1, 2]) if (g.drag) g.moveTo(c); else g.begin(c);
    g.end(); g.begin(4);
    assert.ok(g.moveTo(1).some((e) => e.type === "cut")); assert.equal(g.view[0].length, 1);
    g.moveTo(4); assert.equal(g.view[0].length, 3);
  });
  test("undo takes back one drag and its move", () => {
    const g = new Game(levels[0]); drag(g, 0); assert.equal(g.moves, 1);
    assert.ok(g.undo()); assert.deepEqual([g.moves, g.connected(), g.undo()], [0, 0, false]);
  });
  test("a door shuts when the path through its key is broken", () => {
    const g = new Game({ w: 3, h: 2, paths: [[0, 1, 2], [3, 4, 5]], locks: [[1, 4]] });
    g.begin(3); assert.equal(g.moveTo(4)[0].type, "invalid"); g.end();
    drag(g, 0); assert.equal(drag(g, 1)[0].type, "win");
    g.begin(0); assert.ok(g.moveTo(1).length && g.view[1].length === 1);
  });
  const single = PACKS.filter((p) => p.suite === "single").length, top = Math.max(...levels.map((l) => l.w * l.h));
  const got = [PACKS.length, single, PACKS.length - single, levels.length, new Set(levels.map((l) => l.id)).size, new Set(PACKS.flatMap((p) => p.obstacles)).size, Object.keys(THEMES).length, top].join();
  check("the numbers in the texts are right", got === `26,8,18,1300,1300,7,5,${12 * 14}` && PACKS.every((p) => p.levels.length === 50), got);
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = "../public/connect-the-dots/save.js", { hintsLeft, LEVEL_COUNT, THEME_IDS } = await import(file);
  check("save: knows every level and theme", LEVEL_COUNT === levels.length && THEME_IDS.join() === Object.keys(THEMES).join());
  await checkSave({
    file, slug: "connect-the-dots", check, levels: LEVEL_COUNT,
    play: (d, i) => { d.used += 2 + i; d.theme = i ? "night" : "winter"; },
    all: (d) => { for (let n = 1; n <= LEVEL_COUNT; n++) { d.stars[n] = 3; d.best[n] = 5; } d.used = 270; d.theme = "night"; },
    same: (d) => [d.used, d.theme],
  });
  const a = await openDevice(file); assert.equal(hintsLeft(a.d), 10);
  a.d.used = 10; for (let n = 1; n <= 9; n++) a.star(n, 1);
  check("save: a hint for every fifth level", hintsLeft(a.d) === 1);
  const b = await openDevice(file, new Map([["connect-the-dots-v1", '{"theme":"x","used":-4,"stars":{"3":2,"9999":3,"a":1},"boards":{"1":7,"2":{"paths":3},"4":{"paths":[],"turned":{}}},"best":{"3":"x"}}']]));
  check("save: a damaged one is repaired", b.d.theme === "summer" && b.d.used === 0 && hintsLeft(b.d) === 10 && Object.keys(b.d.boards).join() === "4" && !Object.keys(b.d.best).length, JSON.stringify([hintsLeft(b.d), b.d.boards, b.d.best]));
}

await runParts(import.meta.url, [byDragging, byHints, rules, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  connect-the-dots");
