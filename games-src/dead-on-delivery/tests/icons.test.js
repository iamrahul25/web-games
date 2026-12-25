import test from 'node:test';
import assert from 'node:assert/strict';
import { icon, barcode } from '../src/icons.js';
import { PERKS, UPGRADES, GOALS, ROUTES, BOSS_INFO, WEAPONS } from '../src/data.js';

test('every perk, upgrade and goal has its own drawn icon', () => {
  const fallback = icon('box');
  for (const x of [...PERKS, ...UPGRADES, ...GOALS]) if (x.icon !== 'box') assert.notEqual(icon(x.icon), fallback, `${x.id} uses missing icon ${x.icon}`);
  assert.ok(barcode('a') !== barcode('b'));
});
test('every route has a named boss and unlocks at least one weapon', () => {
  ROUTES.forEach((r, i) => { assert.ok(BOSS_INFO[r.boss]?.name, r.id); assert.ok(WEAPONS.some((w) => w.tier === i), `tier ${i}`); });
});
