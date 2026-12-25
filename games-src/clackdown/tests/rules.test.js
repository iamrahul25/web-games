import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, starsFor } from '../src/game.js';
import { LEVELS, deck, zenDeck, drillPool, mulberry, HOME, TOP, EVERYTHING, ZEN, CHAPTERS } from '../src/content.js';
import * as S from '../src/save.js';
import { ITEMS, CATEGORIES, SETS } from '../src/catalog.js';
import { fracture } from '../src/fracture.js';

const feed = (words) => { let i = 0; return () => words[i++ % words.length]; };
const typeAll = (run, dt = 0.1) => { while (!run.over) { run.type(run.word.text[run.i]); run.tick(dt); } return run.summary(); };

test('typing a level clears it, scores it and never drops the combo', () => {
  const r = new Run({ next: feed(['cat', 'horse']), total: 4, gold: 0 });
  const s = typeAll(r);
  assert.equal(s.over, 'clear'); assert.equal(s.words, 4); assert.equal(s.clean, 4);
  assert.equal(s.combo, 16); assert.equal(s.acc, 1); assert.ok(s.score > 0 && s.coins >= 4);
});
test('a slip halves the combo, blames the wanted key and does not advance', () => {
  const r = new Run({ next: feed(['aaaaaaaaaa']), gold: 0 });
  for (let i = 0; i < 10; i++) r.type('a');
  const e = r.type('q');
  assert.equal(e.type, 'miss'); assert.equal(r.combo, 5); assert.equal(r.i, 0); assert.deepEqual(r.keys.A, [10, 1]);
});
test('the clock waits for the first key and Rush ends on time', () => {
  const r = new Run({ next: feed(['go']), time: 60 });
  r.tick(100); assert.equal(r.time, 0);
  r.type('g'); assert.equal(r.tick(59), null); assert.equal(r.tick(2), 'time'); assert.equal(r.time, 60); assert.equal(r.type('o'), null);
});
test('the press crushes an idle typist and holds for one above its speed', () => {
  const idle = new Run({ next: feed(['go']), press: { wpm: 20 } }); idle.type('g');
  let end = null; for (let i = 0; i < 6000 && !end; i++) end = idle.tick(1 / 60);
  assert.equal(end, 'crushed');
  const ok = new Run({ next: feed(['hello']), total: 40, press: { wpm: 20 } });
  assert.equal(typeAll(ok, 0.4).over, 'clear'); // 30 WPM
});
test('stars need speed and accuracy, and pace scales the goal', () => {
  const l = { wpm: 40 };
  assert.equal(starsFor(l, { over: 'clear', acc: 0.97, wpm: 40 }), 3);
  assert.equal(starsFor(l, { over: 'clear', acc: 0.97, wpm: 26 }), 1);
  assert.equal(starsFor(l, { over: 'clear', acc: 0.97, wpm: 26 }, 0.6), 3);
  assert.equal(starsFor(l, { over: 'crushed', acc: 1, wpm: 99 }), 0);
});
test('all content can be typed on the board', () => {
  assert.equal(LEVELS.length, 30);
  for (const l of LEVELS) { assert.ok(new Set(l.pool).size >= 10, l.name); for (const x of l.pool) assert.match(x, /^[a-z]{2,12}$/, `${l.name}: ${x}`); }
  for (const x of HOME) assert.match(x, /^[asdfghjkl]+$/); for (const x of TOP) assert.match(x, /^[qwertyuiop]+$/);
  for (const z of ZEN) assert.match(z, /^[a-z ]+$/);
  for (const c of CHAPTERS) assert.ok(c.levels.at(-1).boss);
  assert.ok(EVERYTHING.length > 350);
});
test('decks do not repeat back to back and seeds agree', () => {
  const d = deck(['a', 'b', 'c'], mulberry(3)); let last = '';
  for (let i = 0; i < 200; i++) { const x = d(); assert.notEqual(x, last); last = x; }
  const a = deck(EVERYTHING, mulberry(9)), b = deck(EVERYTHING, mulberry(9));
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
  assert.match(zenDeck()(), /^[a-z]+$/);
  assert.ok(drillPool(['Q', 'Z']).every(x => /[qz]/.test(x)));
});
test('buying needs coins, happens once and equips', () => {
  const s = S.fresh();
  assert.equal(S.buy(s, 'board', 'soda'), false);
  s.coins = 200; assert.equal(S.buy(s, 'board', 'soda'), true);
  assert.equal(s.coins, 50); assert.equal(s.equip.board, 'soda'); assert.equal(S.buy(s, 'board', 'soda'), false);
  assert.equal(S.equip(s, 'board', 'bullion'), false); assert.equal(S.equip(s, 'board', 'slab'), true);
});
test('a set sells only its missing pieces, cheaper than one by one', () => {
  for (const x of SETS) { assert.deepEqual(Object.keys(x.look), CATEGORIES.map(c => c.id)); for (const c in x.look) assert.ok(ITEMS[c].some(i => i.id === x.look[c]), `${x.id} ${c}`); for (const w of x.words) assert.match(w, /^[A-Z]+$/); }
  const s = S.fresh(); assert.ok(S.isOn(s, 'set', 'stock')); assert.equal(S.priceOf(s, 'set', 'stock'), 0);
  const full = S.priceOf(s, 'set', 'volt'), one = Object.entries(SETS.find(x => x.id === 'volt').look).reduce((a, [c, id]) => a + ITEMS[c].find(i => i.id === id).price, 0); assert.equal(full, Math.round(one * 0.08) * 10);
  assert.equal(S.buy(s, 'set', 'volt'), false); assert.equal(S.equip(s, 'set', 'volt'), false); assert.equal(s.equip.board, 'slab');
  s.coins = 500; S.buy(s, 'strike', 'bolt'); const rest = S.priceOf(s, 'set', 'volt'); assert.ok(rest < full); assert.equal(S.missing(s, 'set', 'volt').length, 5);
  s.coins = rest + 7; assert.equal(S.buy(s, 'set', 'volt'), true); assert.equal(s.coins, 7); assert.ok(S.isOn(s, 'set', 'volt')); assert.equal(S.buy(s, 'set', 'volt'), false);
  assert.ok(S.equip(s, 'set', 'stock')); assert.equal(s.equip.world, 'hotplate'); assert.ok(S.isOwned(s, 'set', 'volt')); assert.equal(S.buy(s, 'set', 'nope'), false);
  assert.deepEqual(S.sanitize(JSON.parse(JSON.stringify(s))).equip, s.equip);
});
test('a first clear pays more than a replay', () => {
  const s = S.fresh(); S.fillMissions(s);
  const run = () => typeAll(new Run({ next: feed(['hello']), total: 10, gold: 0 }), 0.05);
  const a = S.applyRun(s, run(), { mode: 'level', level: LEVELS[0] }), first = s.coins;
  assert.equal(a.stars, 3); assert.ok(first >= 150, `first ${first}`); assert.ok(S.unlockedLevel(s, 2)); assert.equal(S.nextLevel(s), 2); assert.equal(s.stars[1], 3);
  s.missions = []; S.fillMissions(s); const b = S.applyRun(s, run(), { mode: 'level', level: LEVELS[0] });
  assert.ok(!b.lines.some(l => /star/.test(l.label))); assert.equal(s.missions.length, 3);
});
test('the daily pays once a day and streaks reset after a gap', () => {
  const s = S.fresh(), sum = () => typeAll(new Run({ next: feed(['hello']), total: 8, gold: 0 }));
  const day = (d) => new Date(2026, 0, d, 12), go = (d) => S.applyRun(s, sum(), { mode: 'daily' }, day(d)).lines.some(l => l.label.startsWith('Daily'));
  assert.ok(go(1)); assert.ok(!go(1)); assert.ok(go(2)); assert.equal(s.daily.streak, 2); assert.equal(S.liveStreak(s, day(3)), 2); assert.equal(S.liveStreak(s, day(4)), 0);
  go(5); assert.equal(s.daily.streak, 1);
});
test('broken saves become playable saves', () => {
  for (const bad of [null, 5, {}, { coins: 'x', owned: { board: ['nope'] }, equip: { board: 'bullion' }, missions: [{ kind: 'zz' }], settings: { sfx: 9 } }]) {
    const s = S.sanitize(bad); S.fillMissions(s);
    assert.equal(s.coins, 0); assert.equal(s.equip.board, 'slab'); assert.equal(s.missions.length, 3); assert.ok(s.settings.sfx <= 1);
  }
  const s = S.fresh(); s.coins = 70; S.fillMissions(s); assert.deepEqual(S.sanitize(JSON.parse(JSON.stringify(s))), s);
});
test('the catalog is well formed', () => {
  for (const c of CATEGORIES) { const l = ITEMS[c.id]; assert.equal(l[0].price, 0); assert.equal(new Set(l.map(i => i.id)).size, l.length); l.reduce((p, i) => { assert.ok(i.price >= p); return i.price; }, 0); }
  for (const x of ITEMS.world) assert.equal(x.stages.length, 5);
});
test('shards of a letter with a hole add up to the letter and are closed solids', () => {
  const outer = [[0, 0], [3, 0], [3, 3], [0, 3]], hole = [[1, 1], [1, 2], [2, 2], [2, 1]];
  const q = (a, b, c, d) => [[a, b, c], [a, c, d]];
  const tris = [...q([0, 0], [3, 0], [3, 1], [0, 1]), ...q([0, 2], [3, 2], [3, 3], [0, 3]), ...q([0, 1], [1, 1], [1, 2], [0, 2]), ...q([2, 1], [3, 1], [3, 2], [2, 2])];
  for (let seed = 1; seed < 30; seed++) {
    const sh = fracture([outer, hole], tris, 1, mulberry(seed));
    assert.ok(Math.abs(sh.reduce((a, s) => a + s.area, 0) - 8) < 1e-4);
    for (const s of sh) { // divergence theorem: a closed mesh encloses area x depth
      let vol = 0; const p = s.position;
      for (let i = 0; i < p.length; i += 9) vol += (p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6])) / 6;
      assert.ok(Math.abs(vol - s.area) < 1e-3, `seed ${seed}: ${vol} vs ${s.area}`);
    }
  }
});
