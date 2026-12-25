/**
 * What every game that keeps its save with public/shared/account.js has to get right, on devices that are only pretended: each is a fresh
 * copy of the game's save module with a storage of its own. Used by the games' own checks.
 *
 *   await checkSave({ file: '../public/my-game/js/save.js', slug: 'my-game', check, play: (d) => { d.coins += 5; }, all: (d) => { ... } })
 *
 * The module has to export `box`, what openSave() returned. play(d, i): what a player does on device i, 0 or 1. all(d): everything won
 * and bought, to test the server's limits. counters: false for a save without coins or totals.
 * same(d): what two devices have to agree on after they synced.
 */
import assert from 'node:assert/strict';
import { mergeSave, sanitizeSave } from '../backend/src/lib/game-save.js';

const J = (x) => JSON.parse(JSON.stringify(x));
let n = 0, storage;
globalThis.localStorage = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) };

export async function openDevice(file, b = new Map()) {
  storage = b;
  const { box } = await import(`${new URL(file, import.meta.url).href}?${++n}`), on = (f) => (...a) => { storage = b; return f(...a); };
  return { d: box.save, b, store: on(box.store), absorb: on(box.absorb), star: on(box.star), form: () => { storage = b; box.store(); return J(box.form()); } };
}

export async function checkSave({ file, slug, check, play, all, same, levels = 0, counters = true }) {
  const KEY = `${slug}-v1`, open = (b) => openDevice(file, b);
  const t = async (name, fn) => { try { await fn(); check(`save: ${name}`, true); } catch (e) { check(`save: ${name}`, false, e.message); } };
  await t('a new device sends nothing that could undo the account', async () => {
    const f = (await open()).form();
    assert.deepEqual([f.max, f.has, f.cnt, f.pick], [{}, [], {}, undefined]);
  });
  await t('two devices add up, however often they sync', async () => {
    const a = await open(), b = await open();
    play(a.d, 0); play(b.d, 1);
    const first = a.form(); await new Promise((r) => setTimeout(r, 5)); // choices made in the same millisecond have no newest one
    const m = mergeSave(sanitizeSave(first), sanitizeSave(b.form()));
    for (let i = 0; i < 3; i++) { a.absorb(J(m)); b.absorb(J(m)); a.form(); b.form(); }
    assert.deepEqual(J(same(a.d)), J(same(b.d)));
    const again = await open(a.b);
    assert.deepEqual(J(same(again.d)), J(same(a.d)));
    assert.deepEqual(sanitizeSave(again.form()).cnt, sanitizeSave(a.form()).cnt);
  });
  await t('starts again from a broken save', async () => {
    const f = Object.keys(J((await open()).d));
    for (const bad of ['{', 'null', '7', '[]', '"x"', `{${f.map((k) => `"${k}":null`)}}`, `{${f.map((k) => `"${k}":"x"`)}}`, `{${f.map((k) => `"${k}":[7]`)}}`, `{${f.map((k) => `"${k}":-3`)}}`]) {
      const a = await open(new Map([[KEY, bad]]));
      a.store(); play(a.d, 0); a.store();
      assert.ok(sanitizeSave(a.form()), bad);
    }
  });
  await t("fits the server's limits with everything won", async () => {
    const a = await open(); all(a.d);
    const f = a.form(), kept = sanitizeSave(J(f));
    f.has.sort();
    assert.deepEqual(kept, J(Object.fromEntries(Object.entries(f).filter(([, part]) => Object.keys(part).length))));
    if (counters) assert.ok(Object.keys(f.cnt).length);
  });
  if (levels) await t('keeps the stars the site put in the save', async () => {
    const a = await open(); a.store();
    const s = JSON.parse(a.b.get(KEY)); s.stars = { 1: 3, 2: 1 }; a.b.set(KEY, JSON.stringify(s));
    a.star(2, 2); a.star(1, 1); a.store();
    const now = JSON.parse(a.b.get(KEY));
    assert.deepEqual([now.stars, now.unlocked], [{ 1: 3, 2: 2 }, 3]);
    a.star(levels, 3); a.store(); assert.equal(JSON.parse(a.b.get(KEY)).unlocked, levels);
  });
}
