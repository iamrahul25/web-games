import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/data.js';
import { addRank } from '../src/save.js';
import { fmt, seeded } from '../src/util.js';

test('weapon, perk and route ids are unique and complete', () => {
  for (const l of [D.WEAPONS, D.PERKS, D.ROUTES, D.GOALS]) assert.equal(new Set(l.map((x) => x.id)).size, l.length);
  assert.equal(D.WEAPONS.length, 20); assert.equal(D.ROUTES.length, 10);
  for (const r of D.ROUTES) { assert.ok(D.BOSS_INFO[r.boss]); for (const [e] of r.pool) assert.ok(D.ENEMIES[e], e); }
  for (const p of D.PERKS) for (const k in p.m) assert.ok(k in D.BASE_STATS, k);
});
test('weapon damage per second keeps pace with zombie health', () => {
  for (const w of D.WEAPONS) {
    const shots = w.mag, time = shots / (w.rate * (w.burst || 1)) + w.reload, dps = w.dmg * w.pellets * shots / time / D.HP_STEP ** w.tier;
    assert.ok(dps > 30 && dps < 260, `${w.id} ${dps.toFixed(0)}`);
  }
});
test('waves grow, introduce their new enemy, and stay a sane size', () => {
  for (let r = 0; r < 10; r++) for (let w = 1; w <= D.ROUTES[r].waves; w++) {
    const p = D.planWave(r, w, seeded(r * 50 + w));
    assert.ok(p.length >= 8 && p.length < 170, `${r}/${w} ${p.length}`);
    for (const [e, at] of D.ROUTES[r].pool) if (at === w) assert.ok(p.includes(e));
  }
});
test('stats stack and stay capped', () => {
  const s = D.computeStats({ upgrades: { hp: 2 }, perks: { dmg: 2, armor: 9, glass: 1 }, rank: 3 });
  assert.ok(Math.abs(s.dmg - 2.44) < 1e-9); assert.equal(s.armor, 0.65); assert.equal(s.hp, Math.round(128 * 0.65));
});
test('rank ups and number formatting', () => {
  const d = { rank: 1, rxp: 0 }; assert.equal(addRank(d, 200), 2); assert.equal(d.rank, 3);
  assert.equal(fmt(999), '999'); assert.equal(fmt(1540), '1.54K'); assert.equal(fmt(23000000), '23M');
});
test('the texts count right', () => {
  assert.deepEqual([D.PERKS.length, D.UPGRADES.length, D.OUTFIT_IDS.length, Object.keys(D.ENEMIES).length, Object.keys(D.BOSS_INFO).length, D.GOALS.length], [31, 8, 12, 13, 10, 14]);
});
test('stars come from the lowest health', () => { assert.deepEqual([0, 0.24, 0.25, 0.49, 0.5, 1].map(D.starsFor), [1, 1, 2, 2, 3, 3]); });
