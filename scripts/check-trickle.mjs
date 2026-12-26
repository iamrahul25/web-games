/**
 * Checks Trickle (public/trickle) without a browser: every level is won with three stars by its own moves in the real engine and is
 * quiet until the player digs, every tool and trap does what its text says, and the save, broken ones too.
 *
 *   npm run check:trickle
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isPart, runParts } from "./parts.mjs";
import { COAL, PEARL, replay, SAND_H, Sim, W } from "../public/trickle/engine.js";
import { LEVELS } from "../public/trickle/levels.js";
import { Pacer } from "../public/trickle/pacer.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message); } };
const make = o => new Sim({ jars: [{ c: 0, need: 3 }], pockets: [{ x: 200, y: 200, r: 30, c: 0, n: 6 }], rocks: [], props: [], ...o });
const run = (s, sec) => { for (let i = 0; i < sec * 240; i++) s.step(); return s; };
const down = s => { s.dig(200, 200, 200, 545); return s; };

function rules() {

test('250 levels, no two alike', () => { assert.equal(LEVELS.length, 250); assert.ok(LEVELS.every(Boolean)); assert.equal(new Set(LEVELS.map(l => JSON.stringify([l.pockets, l.jars, l.props]))).size, 250); });
test('sealed marbles stay put, freed ones reach the jar and win', () => { assert.equal(run(make(), 3).home, 0); const s = run(down(make()), 6); assert.equal(s.home, 6); assert.equal(s.status, 'won'); });
test('stone cannot be dug', () => { const s = run(down(make({ rocks: [{ s: [[150, 320, 250, 320, 10]] }] })), 5); assert.equal(s.home, 0); });
test('one marble in the wrong jar ends the level, stays there and marks the jar', () => {
  const s = run(down(make({ jars: [{ c: 1, need: 3 }] })), 5); assert.equal(s.status, 'lost'); assert.equal(s.reason, 'wrong'); assert.ok(s.jars[0].cross); assert.equal(s.jars[0].got, 0);
  assert.equal(s.balls.filter(b => b.state === 'gone').length, 0, 'nothing disappears'); assert.ok(s.balls.some(b => b.state === 'wrong' && b.y > 560));
});
test('the level is only won when every marble is home', () => {
  const s = make({ pockets: [{ x: 200, y: 200, r: 30, c: 0, n: 6 }, { x: 70, y: 200, r: 30, c: 0, n: 4 }] }); assert.equal(s.total, 10); run(down(s), 8); assert.equal(s.home, 6); assert.equal(s.status, 'play');
  s.dig(70, 200, 200, 400); run(s, 8); assert.equal(s.home, 10); assert.equal(s.status, 'won');
});
test('coal spoils a jar, but may stay buried', () => {
  const o = { pockets: [{ x: 200, y: 200, r: 30, c: COAL, n: 3 }, { x: 60, y: 200, r: 30, c: 0, n: 6 }] }; assert.equal(run(down(make(o)), 5).reason, 'coal');
  const s = make(o); s.dig(60, 200, 60, 430); s.dig(60, 430, 200, 545); run(s, 9); assert.equal(s.status, 'won');
});
test('undo after a wrong jar puts the marble and the jar right again', () => { const s = make({ jars: [{ c: 1, need: 3 }] }), b = s.snapshot(); run(down(s), 5); s.restore(b); assert.equal(s.status, 'play'); assert.ok(!s.jars[0].cross); assert.equal(run(s, 2).status, 'play'); });
test('resting marbles sleep, and wake when the sand under them goes', () => { const s = run(make(), 3); assert.ok(s.balls.every(b => b.sleep)); s.dig(200, 240, 200, 545); assert.equal(run(s, 6).home, 6); });
test('pearls take the color they touch', () => { const s = make({ pockets: [{ x: 200, y: 120, r: 30, c: PEARL, n: 5 }, { x: 200, y: 260, r: 30, c: 0, n: 5 }] }); s.dig(200, 120, 200, 260); run(s, 3); assert.ok(s.balls.every(b => b.c === 0)); });
test('dye, twin and portal', () => {
  assert.equal(run(down(make({ pockets: [{ x: 200, y: 200, r: 30, c: 3, n: 6 }], props: [{ t: 'dye', x: 200, y: 350, c: 0 }] })), 6).home, 6);
  assert.equal(run(down(make({ total: 12, props: [{ t: 'twin', x: 200, y: 350 }] })), 8).home, 12); { const s = make({ total: 12, props: [{ t: 'twin', x: 60, y: 350 }] }); run(down(s), 8); assert.equal(s.reason, 'twin'); }
  const s = make({ jars: [{ c: 1, need: 1 }, { c: 0, need: 3 }], pockets: [{ x: 100, y: 150, r: 30, c: 0, n: 6 }, { x: 40, y: 400, r: 30, c: 1, n: 3 }], props: [{ t: 'portal', x: 100, y: 280, x2: 300, y2: 400 }] }); s.dig(300, 400, 300, 545); s.dig(100, 150, 100, 280); assert.ok(run(s, 6).jars[1].got >= 5);
});
test('a key opens its gate, a latch opens on a tap', () => {
  const walls = [{ flat: 1, s: [[0, 400, 175, 400, 7], [225, 400, 400, 400, 7]] }], gate = { t: 'gate', x1: 172, y1: 400, x2: 228, y2: 400, k: 0 };
  assert.equal(run(down(make({ rocks: walls, props: [gate] })), 5).home, 0);
  assert.equal(run(down(make({ rocks: walls, props: [gate, { t: 'key', x: 200, y: 300, k: 0 }] })), 7).home, 6);
  const s = run(down(make({ rocks: walls, props: [{ t: 'pin', x1: 172, y1: 400, x2: 228, y2: 400 }] })), 4); assert.equal(s.home, 0); assert.ok(!s.tap(200, 408), 'digging under a latch does not pull it'); assert.ok(s.tap(249, 400)); assert.equal(run(s, 5).home, 6);
});
test('dynamite clears cracked stone but not plain stone', () => {
  for (const cracked of [1, 0]) { const s = make({ rocks: [{ flat: 1, cracked, s: [[100, 420, 300, 420, 7]] }], props: [{ t: 'tnt', x: 200, y: 394 }] }); s.dig(200, 200, 200, 394); run(s, 4); s.dig(200, 400, 200, 545); run(s, 6); assert.equal(s.home >= 3, !!cracked); }
});
test('urchins pop marbles, boulders squash urchins', () => {
  assert.equal(run(down(make({ props: [{ t: 'urchin', x: 200, y: 350, r: 13 }] })), 4).status, 'lost');
  const s = make({ props: [{ t: 'urchin', x: 200, y: 400, r: 13 }, { t: 'boulder', x: 200, y: 300, r: 16 }], pockets: [{ x: 60, y: 100, r: 30, c: 0, n: 6 }] }); s.dig(200, 300, 200, 400); run(s, 3); assert.equal(s.props[0].on, false);
});
test('a fan moves marbles along a flat floor, unless sand blocks it', () => {
  const o = open => make({ jars: [{ c: 0, need: 3 }, { c: 1, need: 1 }], rocks: [{ flat: 1, s: [[120, 330, 330, 330, 7]] }], pockets: [{ x: 280, y: 200, r: 30, c: 0, n: 6 }, { x: 370, y: 480, r: 28, c: 1, n: 3 }], hollow: [[70, 306, 310, 306, 17], [70, 306, 70, 545, 17]], props: [{ t: 'fan', x: open ? 318 : 380, y: 306, a: Math.PI, len: open ? 260 : 320, w: 32, pow: 460 }] });
  for (const open of [true, false]) { const s = o(open); s.dig(280, 200, 280, 300); run(s, 8); assert.equal(s.jars[0].got >= 3, open); }
});
test('digging runs out, and undo puts everything back', () => {
  const s = make({ limit: 300 }), before = s.snapshot(); s.dig(100, 300, 100, 500); assert.ok(s.dugOut); assert.equal(s.dig(300, 300, 300, 400), 0);
  run(s, 2); s.restore(before); assert.equal(s.dug, 0); assert.ok(s.at(100, 400) > 0); assert.deepEqual(s.balls.map(b => [b.x, b.y]), before.balls.map(b => [b.x, b.y]));
});
test('the same moves give the same result every time', () => { const a = run(down(make()), 3), b = run(down(make()), 3); assert.deepEqual(a.balls.map(q => [q.x, q.y]), b.balls.map(q => [q.x, q.y])); });
test('marbles never leave the box or go bad, even under wild digging', () => {
  for (const L of [LEVELS[199], LEVELS[203], LEVELS[130]].filter(Boolean)) { const s = new Sim(L); s.judge = () => {}; let r = 5; const q = m => (r = r * 16807 % 2147483647) / 2147483647 * m; let x = 200, y = 60; for (let k = 0; k < 160; k++) { const a = q(W), b = 30 + q(SAND_H); s.dig(x, y, a, b); s.crumble(); x = a; y = b; run(s, .05); } run(s, 4); for (const b of s.balls) { assert.ok(Number.isFinite(b.x + b.y)); assert.ok(b.x >= 0 && b.x <= 400 && b.y >= 0 && b.y <= 640); } }
});
test('the frame-rate cap holds on every common screen', () => {
  for (const hz of [59.94, 60, 90, 120, 144, 165]) for (const cap of [45, 60, 0]) { let r = 7; const p = new Pacer(); let n = 0; for (let i = 0; i < hz * 20; i++) { r = r * 16807 % 2147483647; if (p.due(5000 + i * 1000 / hz + r % 100 / 100, cap)) n++; } const want = Math.min(cap || hz, hz); assert.ok(Math.abs(n / 20 - want) < 1.2, `${hz} Hz capped at ${cap || 'none'} gave ${n / 20}`); }
  const p = new Pacer(); p.due(0, 45); assert.ok(p.due(60000, 45)); let n = 0; for (let t = 60007; t < 61000; t += 7) if (p.due(t, 45)) n++; assert.ok(n < 47, 'no burst after a pause');
});
}
const levels = (from) => test(`levels ${from + 1} to ${from + 25}: nothing moves before the first dig, and the known way wins with three stars`, () => {
  for (let i = from; i < from + 25; i++) {
    const L = LEVELS[i], name = `level ${i + 1}`; assert.ok(L, `${name} is missing`);
    const fresh = new Sim(L); assert.equal(fresh.status, 'play', name); assert.equal(fresh.home, 0, name);
    fresh.stirred = true; for (let k = 0; k < 360; k++) fresh.step();
    assert.equal(fresh.status, 'play', `${name} moves by itself`); assert.equal(fresh.home, 0, name); assert.ok(fresh.balls.every(b => b.state === 'live'), name);
    const s = replay(L, L.moves); assert.equal(s.status, 'won', `${name}: ${s.reason} ${s.home}/${L.total}`); assert.equal(s.home, L.total, name); assert.equal(s.stars(), 3, name);
    assert.ok(s.balls.every(b => b.state === 'home' || b.boulder || b.c === COAL), `${name}: a marble is left behind`);
    assert.equal(L.jars.reduce((q, j) => q + j.need, 0), L.total, name); for (const j of L.jars) assert.ok(j.need >= 3, name); assert.ok(L.par[0] < L.par[1], name);
    if (L.limit) assert.ok(s.dug < L.limit * .8, `${name}: no room to spare in the digging limit`);
  }
});
async function rest() {
  // the tools and traps the texts count: what the game explains, without the rule itself
  const tools = new Set(LEVELS.flatMap(L => [...L.props.map(p => p.t === 'key' ? 'gate' : p.t), ...(L.rocks.length ? ['rock'] : []), ...(L.limit ? ['limit'] : []), ...L.pockets.flatMap(p => [].concat(p.c).flatMap(c => c === PEARL ? ['pearl'] : c === COAL ? ['coal'] : []))]));
  const app = readFileSync("public/trickle/app.js", "utf8"), told = /const MEET = \{([\s\S]*?)\n\};/.exec(app)[1].match(/(?<=[ ,{])[a-z]+(?=: \[)/g).filter(k => k !== 'rule');
  check("18 tools and traps, each of them explained", tools.size === 18 && [...tools].sort().join() === told.sort().join(), `${tools.size} used, ${told.length} explained`);

  const { openDevice } = await import("./save-check.mjs"), file = "../public/trickle/save.js", { idOf, isOpen } = await import(file), KEY = "trickle-v1";
  check("a level's number: 1 to 250, set after set", idOf(0, 1) === 1 && idOf(0, 50) === 50 && idOf(1, 1) === 51 && idOf(4, 50) === 250);
  const c = await openDevice(file); c.star(1, 3); c.store();
  c.b.set(KEY, JSON.stringify({ ...JSON.parse(c.b.get(KEY)), stars: { 1: 1, 5: 2 } })); c.star(51, 1); c.store();
  check("save: keeps the stars the site put in", JSON.stringify(JSON.parse(c.b.get(KEY)).stars) === '{"1":3,"5":2,"51":1}', c.b.get(KEY));
  for (const bad of ["{", "null", "7", "[]", '{"stars":null,"at":"x","set":4}', '{"at":[9,99],"set":{"gfx":"ultra","cap":7,"sound":"x"}}', '{"at":[],"copies":{"a":3}}']) {
    const d = await openDevice(file, new Map([[KEY, bad]])); d.star(2, 2); d.store();
    check(`save: starts again from ${bad}`, d.d.at.join() === "0,1" && d.d.set.gfx === "low" && d.d.set.cap === 45 && d.d.set.sound === true && JSON.parse(d.b.get(KEY)).stars[2] === 2);
  }
  const a = await openDevice(file), open = () => [0, 1, 2, 3, 4].map(t => Array.from({ length: 50 }, (_, i) => isOpen(a.d, t, i + 1)).filter(Boolean).length).join();
  check("the first level of every set is open", open() === "1,1,1,1,1", open());
  a.star(idOf(0, 50), 2); a.star(idOf(1, 1), 1);
  check("a finished level opens the next one of its set only", open() === "2,2,1,1,1", open());
}

await runParts(import.meta.url, [rules, ...Array.from({ length: 10 }, (_, i) => () => levels(i * 25)), rest]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  trickle");
