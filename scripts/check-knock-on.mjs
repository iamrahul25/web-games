/**
 * Checks Knock-On (public/knock-on) without a browser: every level's answer wins, no level solves itself or has too many answers, every
 * piece does what its text says, and the save, broken ones too.
 *
 *   npm run check:knock-on
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { compile, run, solve } from "../public/knock-on/engine.js";
import { LEVELS } from "../public/knock-on/levels.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message); } };

function rules() {
  const go = (map, parts, placed = []) => run(compile({ map, parts }), placed);
  const has = (r, e, x, y, t) => r.log.some(l => l.e === e && l.x === x && l.y === y && (t === undefined || l.t === t));

  test('a line of dominoes rings the bell, one beat per square', () => {
    const r = go(['....B'], [[0, 0, 'S', 0]], [[1, 0, 'd', 0], [2, 0, 'd', 0], [3, 0, 'd', 0]]);
    assert.ok(r.win); assert.ok(has(r, 'ring', 4, 0, 4));
  });
  test('a gap in the line stops it', () => assert.ok(has(go(['....B'], [[0, 0, 'S', 0]], [[1, 0, 'd', 0]]), 'miss', 2, 0)));
  test('a domino standing side-on does not fall', () => assert.ok(has(go(['..B'], [[0, 0, 'S', 0]], [[1, 0, 'd', 1]]), 'side', 1, 0)));
  test('corners turn both ways', () => {
    assert.ok(go(['..', ' B'], [[0, 0, 'S', 0]], [[1, 0, 'c', 0]]).win);
    assert.ok(go([' B', '..'], [[0, 1, 'S', 0]], [[1, 1, 'c', 1]]).win);
  });
  test('a tall domino clears a gap and a fishbowl, but knocks a domino in between', () => {
    assert.ok(go(['.. B'], [[0, 0, 'S', 0]], [[1, 0, 't', 0]]).win);
    const bowl = go(['..oB'], [[0, 0, 'S', 0]], [[1, 0, 't', 0]]); assert.ok(bowl.win); assert.equal(bowl.broke, 0);
    assert.ok(has(go(['....B'], [[0, 0, 'S', 0]], [[1, 0, 't', 0], [2, 0, 'd', 0]]), 'fall', 2, 0, 2));
    assert.ok(has(go(['..#B'], [[0, 0, 'S', 0]], [[1, 0, 't', 0]]), 'block', 2, 0));
  });
  test('breaking a fishbowl loses even if the bell rings', () => {
    const r = go(['B', '.', '.', 'o'].map((c, i) => (i === 2 ? '..' : ' ' + c)), [[0, 2, 'S', 0]], [[1, 2, 'y', 0], [1, 1, 'd', 1]]);
    assert.equal(r.rung, 1); assert.equal(r.broke, 1); assert.equal(r.win, false);
  });
  test('a slant moves one lane over and keeps going the same way', () => assert.ok(go(['..  ', '  .B'], [[0, 0, 'S', 0]], [[1, 0, 's', 0], [2, 1, 'd', 0]]).win));
  test('a splitter feeds two bells', () => assert.ok(go([' B', '..', ' B'], [[0, 1, 'S', 0]], [[1, 1, 'y', 0]]).win));
  test('a roller knocks what it meets and falls off open edges', () => {
    assert.ok(go(['.....B'], [[0, 0, 'S', 0]], [[1, 0, 'k', 0]]).win);
    assert.ok(has(go(['.... B'], [[0, 0, 'S', 0]], [[1, 0, 'k', 0]]), 'plunge', 4, 0));
  });
  test('a hammer opens a cracked wall; an ordinary domino cannot', () => {
    assert.ok(go(['..%B'], [[0, 0, 'S', 0]], [[1, 0, 'h', 0]]).win);
    assert.ok(has(go(['..%B'], [[0, 0, 'S', 0]], [[1, 0, 'd', 0]]), 'block', 2, 0));
  });
  test('a bomb hits all sides', () => assert.ok(go([' B ', '..B', ' B '], [[0, 1, 'S', 0]], [[1, 1, 'b', 0]]).win));
  test('padlocks wait for the key', () => {
    assert.ok(go(['...B'], [[0, 0, 'S', 0], [2, 0, 'D', 0]], [[1, 0, 'K', 0]]).win);
    assert.ok(has(go(['...B'], [[0, 0, 'S', 0], [2, 0, 'D', 0]], [[1, 0, 'd', 0]]), 'locked', 2, 0));
  });
  test('tin phones fall the same way, one beat apart', () => {
    const r = go(['..  .B'], [[0, 0, 'S', 0]], [[1, 0, 'r', 0], [4, 0, 'r', 0]]);
    assert.ok(r.win); assert.ok(has(r, 'fall', 4, 0, 2));
  });
  test('a sleeper falls two beats late, which can satisfy a ticker', () => {
    const parts = [[0, 0, 'S', 0], [2, 0, 'G', 21]]; // hit on beat 2 as is; falls on odd beats
    assert.ok(has(go(['...B'], parts, [[1, 0, 'd', 0]]), 'early', 2, 0, 2));
    assert.ok(go(['...B'], [[0, 0, 'S', 0], [2, 0, 'G', 31]], [[1, 0, 'z', 0]]).win); // beat 4
  });
  test('a crate needs two hits on the same beat', () => {
    const map = ['....', '...B', '....'], parts = [[0, 1, 'S', 0], [1, 1, 'y', 0], [2, 1, 'W', 0]];
    const both = [[1, 0, 'c', 1], [2, 0, 'c', 0], [1, 2, 'c', 0], [2, 2, 'c', 1]];
    assert.ok(go(map, parts, both).win);
    assert.ok(!go(map, parts, both.slice(0, 2)).win);
    assert.ok(!go(['.....', '....B', '.....'], parts.map(p => p[2] === 'W' ? [3, 1, 'W', 0] : p), [[1, 0, 'c', 1], [2, 0, 't', 0], [1, 2, 'c', 0], [2, 2, 'd', 0], [3, 2, 'c', 1]]).win);
  });
  test('a parrot copies what hits it', () => {
    assert.ok(go(['.. . B'], [[0, 0, 'S', 0]], [[1, 0, 't', 0], [3, 0, 'm', 0]]).win);
    assert.ok(go(['..%.%B'], [[0, 0, 'S', 0]], [[1, 0, 'h', 0], [3, 0, 'm', 0]]).win);
  });
  test('a plank leaves a bridge for a roller', () => {
    const map = [' ...', '.. .', ' . .', 'B ..'], parts = [[0, 1, 'S', 0], [1, 1, 'y', 0], [1, 0, 'c', 1], [2, 0, 'd', 0], [3, 0, 'c', 0], [3, 1, 'd', 1], [3, 2, 'd', 1], [3, 3, 'c', 1], [2, 3, 'k', 0]];
    assert.ok(go(map, parts, [[1, 2, 'p', 1]]).win);
    assert.ok(has(go(map, parts, [[1, 2, 'd', 1]]), 'plunge', 1, 3));
  });
  test('the solver finds an answer, and says so when there is none', () => {
    const C = compile({ map: ['.. .B'], parts: [[0, 0, 'S', 0]] });
    assert.deepEqual(solve(C, 'td').sols, [[[1, 0, 't', 0], [3, 0, 'd', 0]]]);
    assert.equal(solve(C, 'dd').sols.length, 0);
  });
}
function answers() {
  test('there are 100 different levels, ten to a chapter', () => {
    assert.equal(LEVELS.length, 100);
    for (let c = 1; c <= 10; c++) assert.equal(LEVELS.filter(l => l.id.startsWith(c + '-')).length, 10);
    assert.equal(new Set(LEVELS.map(l => JSON.stringify([l.map, l.parts]))).size, 100);
    assert.equal(new Set(LEVELS.map(l => l.name)).size, 100, 'names repeat');
  });
  test('every saved answer works, using only pieces from the tray on free squares', () => {
    for (const L of LEVELS) {
      const C = compile(L), left = [...L.tray];
      for (const [x, y, k] of L.sol) {
        const i = left.indexOf(k); assert.ok(i >= 0, `${L.id}: ${k} is not in the tray`); left.splice(i, 1);
        assert.equal(C.kind[y * C.w + x], '.', `${L.id}: square ${x},${y} is taken`);
      }
      assert.ok(run(C, L.sol).win, `${L.id}: the answer does not win`);
    }
  });
  const pieces = new Set(LEVELS.flatMap((l) => [...l.tray]));
  check("the numbers in the texts are right", pieces.size === 13, String(pieces.size));
}
const alone = (from) => test(`no level from ${from + 1} to ${from + 25} solves itself, and none is a free-for-all`, () => {
  for (const L of LEVELS.slice(from, from + 25)) {
    const C = compile(L); assert.ok(!run(C, []).win, `${L.id} wins with no pieces`);
    const s = solve(C, L.tray, { limit: 6, maxNodes: 60000 });
    assert.ok(s.sols.length >= 1, `${L.id}: solver found nothing`); assert.ok(s.sols.length <= 5, `${L.id}: too many answers`);
  }
});
async function saves() {
  const { openDevice } = await import("./save-check.mjs"), file = "../public/knock-on/save.js", { isOpen, pipsFor } = await import(file), KEY = "knock-on-v1";
  const c = await openDevice(file); c.star(1, 3); c.store();
  c.b.set(KEY, JSON.stringify({ ...JSON.parse(c.b.get(KEY)), stars: { 1: 1, 5: 2 } })); c.star(6, 1); c.store();
  check("save: keeps the stars the site put in", JSON.stringify(JSON.parse(c.b.get(KEY)).stars) === '{"1":3,"5":2,"6":1}', c.b.get(KEY));
  for (const bad of ["{", "null", "7", "[]", '{"stars":null,"sound":"x"}', '{"stars":[7],"copies":{"a":3}}']) { const d = await openDevice(file, new Map([[KEY, bad]])); d.star(2, 2); d.store(); check(`save: starts again from ${bad}`, d.d.sound === true && JSON.parse(d.b.get(KEY)).stars[2] === 2); }
  const a = await openDevice(file);
  const open = () => LEVELS.filter((_, i) => isOpen(a.d, i)).length;
  check("three unsolved levels are open at any time", open() === 3 && (a.star(2, 1), open()) === 4 && (a.star(1, 3), a.star(3, 2), open()) === 6, String(open()));
  check("pips: three for the first push, two up to the third, one after, and a hint caps them", [pipsFor(1), pipsFor(2), pipsFor(3), pipsFor(4), pipsFor(1, true), pipsFor(9, true)].join() === "3,2,2,1,2,1");
}

await runParts(import.meta.url, [rules, answers, ...[0, 25, 50, 75].map((from) => () => alone(from)), saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  knock-on");
