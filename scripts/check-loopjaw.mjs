/**
 * Checks Loopjaw (public/loopjaw) without a browser: the rules of every board, the autopilot of the title screen plays all ten boards with
 * the state checked on every frame, the numbers in the texts, and the save on two devices, a broken one and the server's limits.
 *
 *   npm run check:loopjaw
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { Game } from "../public/loopjaw/js/game.js";
import { BOARDS, H, MISSIONS, POWERS, REVIVE_COST, SNAKES, THEMES, W } from "../public/loopjaw/js/data.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message); } };
const seeded = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function play(...names) {
  for (const id of names) {
    const b = BOARDS.find((x) => x.id === id);
    let best = 0, food = 0;
    test(`${id}: the autopilot plays, and no frame has a snake or food inside a wall`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const g = new Game(b, { rng: seeded(seed) });
        for (let i = 0; i < 120 * 60 && !g.dead; i++) {
          g.autopilot();
          const seen = new Set();
          for (const c of g.s) { const k = c.y * W + c.x; assert.ok(!seen.has(k), "overlaps itself"); seen.add(k); assert.ok(!g.walls.has(k), "body in wall"); }
          for (const it of g.items) assert.ok(!g.walls.has(it.y * W + it.x), "item in wall");
          g.update(1 / 60);
        }
        best = Math.max(best, g.score); food += g.stats.food;
      }
      assert.ok(best >= 100, `best ${best}`);
    });
    console.log(`      ${id}: best ${best}, food ${(food / 12).toFixed(1)}`);
  }
}
const play1 = () => play("meadow", "bricks"), play2 = () => play("rooms", "portals"), play3 = () => play("ice", "gates"), play4 = () => play("saws", "squeeze"), play5 = () => play("dark", "rival");

function rules() {
  const board = (id) => BOARDS.find((b) => b.id === id);
  const clear = (g) => { g.items = []; g.fillFood = () => {}; };
  const run = (g, secs, each) => { for (let i = 0; i < secs * 60 && !g.dead; i++) { each?.(g); g.update(1 / 60); } };
  test('ten boards, all with a legal start', () => {
    assert.equal(BOARDS.length, 10);
    assert.equal(new Set([...BOARDS, ...SNAKES, ...THEMES].map((b) => b.id)).size, BOARDS.length + SNAKES.length + THEMES.length);
    for (const b of BOARDS) {
      const g = new Game(b, { rng: seeded(1) });
      for (const c of g.s) assert.ok(c.x >= 0 && c.x < W && c.y < H && !g.walls.has(c.y * W + c.x), b.id);
      for (let i = 1; i <= 2; i++) assert.ok(!g.walls.has((g.head.y - i) * W + g.head.x), b.id + ' start is blocked');
      assert.equal(g.items.filter((i) => i.kind === 'food').length, b.foods, b.id);
    }
  });

  test('open field wraps; solid boards kill at the edge', () => {
    const g = new Game(board('meadow'), { rng: seeded(2) }); clear(g);
    run(g, 5); assert.ok(!g.dead);
    const h = new Game(board('squeeze'), { rng: seeded(2) }); clear(h);
    run(h, 5); assert.equal(h.why, 'edge');
  });

  test('a late turn inside the grace window survives', () => {
    const g = new Game(board('squeeze'), { rng: seeded(2) }); clear(g);
    while (!g.grace) g.update(1 / 60);
    assert.equal(g.head.y, 0);
    g.turn('right'); g.update(1 / 60);
    assert.ok(!g.dead && g.head.y === 0 && g.head.x === 7);
  });

  test('turn queue ignores reversals and repeats', () => {
    const g = new Game(board('meadow'), { rng: seeded(2) });
    assert.equal(g.turn('down'), false); assert.equal(g.turn('up'), false);
    assert.ok(g.turn('left')); assert.equal(g.turn('right'), false); assert.ok(g.turn('down'));
  });

  test('portals carry the snake across the divider', () => {
    const g = new Game(board('portals'), { rng: seeded(2) }); clear(g);
    g.s = [{ x: 3, y: 17, via: null }, { x: 3, y: 18, via: null }, { x: 3, y: 19, via: null }];
    g.step(); assert.deepEqual([g.head.x, g.head.y], [9, 4]);
    g.step(); assert.deepEqual([g.head.x, g.head.y], [9, 3]);
  });

  test('ice locks steering until the head leaves it', () => {
    const g = new Game(board('ice'), { rng: seeded(2) }); clear(g);
    while (g.head.y > 11) g.step();
    g.turn('left'); g.step(); assert.equal(g.head.x, 6);
    while (g.head.y > 7) g.step();
    g.step(); assert.equal(g.head.x, 5);
  });

  test('gates kill only while on', () => {
    const g = new Game(board('gates'), { rng: seeded(2) });
    const on = [...g.gates].find(([, s]) => g.gateOn(s)), off = [...g.gates].find(([, s]) => !g.gateOn(s));
    const from = (k) => ({ x: k % W, y: Math.floor(k / W) + 1 });
    assert.equal(g.look(from(on[0]), 'up').hit, 'gate');
    assert.ok(!g.look(from(off[0]), 'up').hit);
  });

  test('shield saves one crash on every kind of hit', () => {
    const g = new Game(board('squeeze'), { rng: seeded(2) }); clear(g); g.shield = true;
    run(g, 2.7); assert.ok(!g.dead && !g.shield);
    const b = new Game(board('bricks'), { rng: seeded(2) }); clear(b); b.shield = true;
    b.walls.set(12 * W + 6, { x: 6, y: 12 }); run(b, 1); assert.ok(!b.dead && !b.walls.has(12 * W + 6));
  });

  test('squeeze closes in and a level opens it again', () => {
    const g = new Game(board('squeeze'), { rng: seeded(2) }); clear(g);
    const loop = () => { const { x, y } = g.head; if (g.dir === 'up' && y <= 8) g.turn('right'); else if (g.dir === 'right' && x >= 8) g.turn('down'); else if (g.dir === 'down' && y >= 12) g.turn('left'); else if (g.dir === 'left' && x <= 5) g.turn('up'); };
    run(g, 17, loop); assert.equal(g.squeeze.ring, 1); assert.equal(g.walls.size, 2 * W + 2 * H - 4);
    g.eaten = 4; g.ate(); assert.equal(g.walls.size, 0);
  });

  test('revive gives a playable snake', () => {
    for (const b of BOARDS) {
      const g = new Game(b, { rng: seeded(5) }); run(g, 60); g.die('edge'); g.revive();
      run(g, 0.4); assert.ok(!g.dead, b.id);
    }
  });

  test('a bite at level 5 is worth 50 points', () => {
    let pts = 0;
    const g = new Game(board('bricks'), { rng: seeded(2), emit: (e, d) => { if (e === 'eat') pts = d.pts; } });
    g.level = 5; g.collect(g.items[0]); assert.equal(pts, 50);
  });
  const got = [BOARDS, SNAKES, THEMES, MISSIONS, Object.keys(POWERS)].map((l) => l.length).join();
  check("the numbers in the texts are right", got === "10,13,10,10,5" && REVIVE_COST === 30, got);
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = "../public/loopjaw/js/save.js", { ITEMS, openFree } = await import(file);
  await checkSave({
    file, slug: "loopjaw", check,
    play: (d, i) => { d.coins += 200 + i; d.coins -= 80; d.points += 700; d.runs++; d.best[i ? "ice" : "bricks"] = 700; d.best.meadow = 100 + i; d.own.push(i ? "snow" : "rudy"); d[i ? "theme" : "snake"] = i ? "snow" : "rudy"; d.next += i; },
    all: (d) => { d.own = ITEMS.map((x) => x.id); for (const b of BOARDS) d.best[b.id] = 1e6; Object.assign(d, { coins: 1e6, points: 1e8, runs: 1e5, next: 5000, snake: "midas", theme: "arcade" }); },
    same: (d) => [d.coins, d.points, d.runs, d.best, [...d.own].sort(), d.snake, d.theme, d.next],
  });
  const a = await openDevice(file);
  a.d.points = 3000; const free = openFree(a.d).map((x) => x.id).sort().join();
  check("save: 3,000 points open two items, once", free === "rudy,snow" && !openFree(a.d).length, free);
  const c = await openDevice(file, new Map([["loopjaw-v1", '{"snake":"midas","theme":"candy","board":"x","own":["nope","candy"],"best":{"ice":-4,"rival":"x"},"missions":[{"i":99},{"i":1,"n":4,"r":50,"p":2}]}']]));
  check("save: an unowned snake, a wrong board or mission is put right", c.d.snake === "candy" && c.d.theme === "eve" && c.d.board === "bricks" && c.d.own.length === 4 && !c.d.best.ice && !c.d.best.rival && c.d.missions.length === 3 && c.d.missions[0].p === 2);
}

await runParts(import.meta.url, [rules, play1, play2, play3, play4, play5, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  loopjaw");
