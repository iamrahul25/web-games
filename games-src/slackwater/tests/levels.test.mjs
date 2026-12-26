// Every board that ships, checked every time the tests run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compile, initial, step, won } from '../src/core/rules.js';
import { solve } from '../src/core/solve.js';
import { hidden } from '../tools/rate.mjs';
import { TIPS, STORY, DEATH } from '../src/ui/story.js';
import { LOG } from '../src/ui/log.js';
import { DEATHS } from '../src/core/rules.js';

const W = JSON.parse(readFileSync(new URL('../src/levels/levels.json', import.meta.url)));
const all = W.flatMap((w) => w.boards.map((b) => ({ ...b, key: w.key })));

test('six worlds of twenty boards, each with its own name', () => {
  assert.equal(W.length, 6);
  for (const w of W) assert.equal(w.boards.length, 20, w.title);
  assert.equal(new Set(all.map((b) => b.name)).size, 120);
  assert.equal(new Set(all.map((b) => b.id)).size, 120);
  assert.equal(new Set(all.map((b) => JSON.stringify(b.src))).size, 120);
});

for (const w of W) test(`${w.title}: every board can be finished in the moves it claims, with nothing hidden`, () => {
  for (const b of w.boards) {
    const L = compile(b.src), way = solve(L);
    assert.ok(way, `${b.id} ${b.name} has no answer`);
    assert.equal(way.length, b.par, `${b.id} shortest answer`);
    assert.equal(hidden(L), null, `${b.id} hides a node`);
    let s = initial(L);
    for (const a of way) { s = step(L, s, a); assert.ok(s && !s[L.O.DEAD], `${b.id} dies on its own answer`); }
    assert.ok(won(L, s), b.id);
  }
});

test('each mechanic is taught on the first board that has it', () => {
  const need = { heron: /H\d/, crack: /c/, stone: /k/, crab: /C\d/, harpoon: /h/, hound: /K\d/, pillar: /p/, hole: /o/, valve: /v/, millstone: /M\d/, bell: /b/, echo: /E\d/, chain: /\*/ };
  const seen = new Set();
  for (const b of all) {
    if (b.tip) { assert.ok(TIPS[b.tip], b.tip); assert.ok(!seen.has(b.tip), `${b.tip} taught twice`); seen.add(b.tip); }
    const t = b.src.rows.join(' ');
    const own = t.replace(/[LP@][a-f]/g, ''); // without the letters that name platforms
    for (const [k, re] of Object.entries(need)) if (re.test(own)) assert.ok(seen.has(k), `${b.id} ${b.name} uses ${k} before it is taught`);
    if (b.src.tide) assert.ok(seen.has('tide'), b.id);
    if (b.src.jets) assert.ok(seen.has('jet'), b.id);
    if (b.src.surge) assert.ok(seen.has('surge'), b.id);
    if (b.src.lev) assert.ok(seen.has('lev'), b.id);
    if (b.src.drop) assert.ok(seen.has('drop'), b.id);
    const g = Object.values(b.src.groups || {});
    if (/L[a-f]/.test(t)) assert.ok(seen.has('lever'), b.id);
    if (/P[a-f]/.test(t)) assert.ok(seen.has('plate'), b.id);
    if (g.some((q) => q.rot)) assert.ok(seen.has('turntable'), b.id);
  }
  assert.deepEqual([...seen].sort(), Object.keys(TIPS).sort());
});

test('there are words for every world, every way to die, and every bottle', () => {
  for (const w of W) {
    assert.ok(STORY[w.key]?.length);
    assert.equal(LOG[w.key].lines.length, 10);
    assert.deepEqual(w.boards.map((b) => b.find).filter((f) => f !== undefined).sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  }
  for (const k of Object.keys(DEATHS)) assert.ok(DEATH[k], k);
});

test('every bottle has a hiding place that fits its board as it is now', () => {
  const places = JSON.parse(readFileSync(new URL('../src/levels/bottles.json', import.meta.url)));
  const stamp = (b) => { let h = b.seed; for (const c of JSON.stringify(b.src)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
  for (const b of all) if (b.find !== undefined) assert.equal(places[b.id]?.[0], stamp(b), `${b.id}: the board changed, so its hiding place must be found again`);
});
