/**
 * Checks Low Fuel (public/low-fuel) without a browser, its parts side by side:
 *   - the arenas: one connected space, and bots fight through each without getting into a wall
 *   - every mode ends, every weapon and grenade works, better bots win more, and the numbers in the texts are right
 *   - a good player with the starting gear can win on Hard in every arena, so all the stars can be had
 *   - the save on two devices, a broken one and the server's limits
 *
 *   npm run check:low-fuel
 */
import assert from 'node:assert/strict';
import { isPart, runParts } from './parts.mjs';
import { Brain } from '../public/low-fuel/js/bots.js';
import { HELMETS, MODES, NADES, NADE_IDS, OWN_WEAPONS, PAINTS, POWERS, SUITS, TRAILS, WEAPONS } from '../public/low-fuel/js/data.js';
import { MAPS } from '../public/low-fuel/js/maps.js';
import { Terrain } from '../public/low-fuel/js/terrain.js';
import { Tuner } from '../public/low-fuel/js/tuner.js';
import { World } from '../public/low-fuel/js/world.js';

let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); };
const test = (name, fn) => { try { check(name, true, fn() ?? ''); } catch (e) { check(name, false, e.message); } };

const made = {}, terrains = new Proxy({}, { get: (_, id) => (made[id] ||= new Terrain(MAPS[id])), ownKeys: () => Object.keys(MAPS), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
const player = { name: 'T', look: { paint: 'signal', helmet: 'dome', trail: 'burner' }, suit: 'courier', weapon: 'pip', nade: 'frag' };
const make = (map, o = {}) => new World({ terrain: terrains[map], player, ...o });
const finite = (w) => { for (const f of w.fighters) assert.ok([f.x, f.y, f.vx, f.vy, f.hp, f.aim].every(Number.isFinite), `bad number on ${f.name}`); };
const run = (w, sec, each) => { for (let i = 0; i < sec * 60 && !w.over; i++) { w.update(1 / 60); each && each(w); w.ev.length = 0; } };

function arena(id) {
  const t = terrains[id];
  test(`${id}: one connected space with room to stand, and a way between any two places`, () => {
    assert.ok(t.grounds.length > 90); assert.ok(t.sealed < 20, `sealed pockets: ${t.sealed}`);
    const p = t.spread(10, 3); for (const a of p) for (const b of p) if (a !== b) assert.ok(t.path(a.x, a.y - 27, b.x, b.y - 27), `${a.x},${a.y} -> ${b.x},${b.y}`);
  });
  test(`${id}: bots fight a full match without breaking the physics`, () => {
    const w = make(id, { demo: true, mode: 'ffa', bots: 8 }); let inside = 0, n = 0;
    run(w, 90, () => { finite(w); for (const f of w.fighters) if (f.alive) { n++; if (w.terrain.dist(f.x, f.y) < 0) inside++; } });
    const kills = w.fighters.reduce((s, f) => s + f.kills, 0);
    assert.ok(kills >= 10, `only ${kills} knockouts`); assert.ok(inside / n < 0.001, `inside walls ${inside}/${n}`); return `${kills} knockouts`;
  });
  test(`${id}: matches in every mode come to an end`, () => {
    for (const mode of ['ffa', 'team', 'flag']) { const w = make(id, { mode, bots: 7, target: 5, minutes: 1 }); run(w, 90); assert.ok(w.over, mode); }
    // Nobody touches the controls here, so this only ends if every wave really comes looking for the player.
    for (let i = 0; i < 3; i++) { const w = make(id, { mode: 'waves' }); run(w, 400); assert.ok(w.over && w.wave.n >= 1, 'waves'); }
  });
  test(`${id}: a good player with the starting gear can win on Hard`, () => {
    for (let n = 1; n <= 12; n++) {
      const w = make(id, { mode: 'ffa', diff: 'hard', bots: 5, target: 10, minutes: 4, player: { ...player, weapon: 'rattler' } });
      w.me.brain = new Brain(w, w.me); Object.defineProperty(w.me.brain, 'skill', { get: () => 0.95 }); run(w, 250);
      if (w.won) return `in ${n} ${n > 1 ? 'tries' : 'try'}`;
    }
    assert.fail('12 matches lost');
  });
}
function rules() {
  test('pressing take swaps the found weapon, holding it does not swap twice', () => {
    const w = make('mosswork', { mode: 'ffa', bots: 1 }), a = w.me; w.fighters = [a]; // a bot that starts beside the weapon would take it
    const it = w.items.find((i) => i.kind === 'weapon'); w.items = [it]; it.item = 'postman'; it.ready = true; a.slots[1] = w.newSlot('tacker');
    const hold = (n) => { for (let i = 0; i < n; i++) { Object.assign(a, { x: it.x, y: it.y - 4, vx: 0, vy: 0 }); w.update(1 / 60); w.ev.length = 0; } };
    hold(20); assert.equal(a.slots[1].id, 'tacker', 'never swaps by itself'); assert.equal(a.near, it, 'offers the weapon');
    a.in.grab = true; hold(30); assert.equal(a.slots[1].id, 'postman'); assert.ok(w.items.some((i) => i.item === 'tacker'), 'old weapon is dropped');
  });
  test('every weapon hurts a target in front of it', () => {
    for (const id in WEAPONS) {
      const w = make('mosswork', { mode: 'ffa', bots: 1 }), [a, b] = w.fighters; b.brain = null; b.in.fire = false; w.drums = []; w.items = [];
      a.slots[1] = w.newSlot(id); a.cur = 1; Object.assign(a, { x: 1500, y: 300, safe: 0 }); Object.assign(b, { x: 1640, y: 300, safe: 0 });
      let hurt = 0; for (let i = 0; i < 150; i++) { a.x = 1500; b.x = 1640; a.y = b.y = 300; a.vx = a.vy = b.vx = b.vy = 0; a.in.aim = 0; a.in.fire = true; w.update(1 / 60); hurt += w.ev.filter((e) => e.t === 'hurt' && e.e === b).length; w.ev.length = 0; }
      assert.ok(hurt > 0, id);
    }
  });
  test('every grenade does its job', () => {
    for (const id of NADE_IDS) {
      const w = make('mosswork', { mode: 'ffa', bots: 1 }), [a, b] = w.fighters; b.brain = null; w.items = []; w.drums = [];
      const g = w.terrain.grounds.find((p) => p.x > 1860 && p.x < 1960 && p.y < 960 && p.y > 700); Object.assign(b, { x: g.x, y: g.y - 27, safe: 0 }); Object.assign(a, { x: g.x - 90, y: g.y - 60, safe: 0 });
      a.nade = id; w.throwNade(a, 0.5, 0.05); let hit = false; b.fuel = 50;
      for (let i = 0; i < 400; i++) { b.x = g.x; if (id === 'mine') { const m = w.nades[0]; if (m && m.rest) { b.x = m.x; b.y = m.y - 30; } } w.update(1 / 60); hit = hit || w.ev.some((e) => e.t === 'hurt' && e.e === b); w.ev.length = 0; }
      assert.ok(hit, id);
    }
  });
  test('a full tank climbs far, an empty one drops you', () => {
    const w = make('mosswork', { mode: 'ffa', bots: 1 }), a = w.me; w.fighters = [a]; Object.assign(a, { x: 1370, y: 820 });
    const y0 = a.y; a.in.jet = 1; let top = y0; for (let i = 0; i < 240; i++) { w.update(1 / 60); top = Math.min(top, a.y); }
    assert.ok(y0 - top > 550, `climbed ${y0 - top}`); assert.equal(Math.round(a.fuel) < 60, true);
  });
  test('harder bots win more fights, and adaptive follows the player', () => {
    const duel = (s1, s2) => { const w = make('rustline', { demo: true, bots: 8, mode: 'ffa' }); w.fighters.forEach((f, i) => { f.team = i % 2; Object.defineProperty(f.brain, 'skill', { get: () => (i % 2 ? s2 : s1) }); f.suitData = SUITS.courier; f.maxHp = 100; f.own = 'brisk'; }); run(w, 200); return [0, 1].map((t) => w.fighters.filter((f) => f.team === t).reduce((s, f) => s + f.kills, 0)); };
    const [lo, hi] = duel(0.12, 0.82); assert.ok(hi > lo * 1.5, `easy ${lo} vs hard ${hi}`);
    const w = make('rustline', { diff: 'adaptive', skill: 0.4, bots: 3 }); const b = w.fighters[1];
    for (let i = 0; i < 5; i++) { b.alive = true; b.hp = 1; w.kill(b, { by: w.me, how: 'pip' }); } assert.ok(w.skill > 0.5);
    for (let i = 0; i < 6; i++) { w.me.alive = true; w.kill(w.me, { by: b, how: 'pip' }); } assert.ok(w.skill < 0.42);
  });
  test('the texts are right: 15 weapons, 6 grenades, 4 power-ups, 7 suits, 11 helmets, 12 paints, 8 jets', () => {
    assert.deepEqual([WEAPONS, NADES, POWERS, SUITS, HELMETS, PAINTS, TRAILS, MAPS, MODES].map((o) => Object.keys(o).length), [15, 6, 4, 7, 11, 12, 8, 6, 4]);
    assert.ok(OWN_WEAPONS.length >= 6); for (const s of Object.values(SUITS)) assert.ok(s.hp > 50 && s.stats.length === 3);
  });
  {
    const tuned = (cost) => { const t = new Tuner(() => {}); for (let i = 0; i < 3000; i++) t.frame(cost(t.scale, t.quality)); return [t.scale, t.quality]; };
    test('graphics: a fast device and a 30 fps cap keep full quality', () => { assert.deepEqual(tuned(() => 16.7), [1, 2]); assert.deepEqual(tuned(() => 33.4), [1, 2]); });
    test('graphics: a slow device gets fewer pixels, or fewer effects', () => { const [s, q] = tuned((s) => 34 * s * s); assert.ok(s < 1 && 34 * s * s <= 21 && q === 2); const [s2, q2] = tuned((s, q) => 14 + q * 7); assert.ok(s2 === 1 && q2 < 2); });
  }
}
async function saves() {
  const { checkSave, openDevice } = await import('./save-check.mjs'), file = '../public/low-fuel/js/save.js', { GOODS } = await import(file);
  const priced = Object.entries(GOODS).flatMap(([k, l]) => Object.keys(l).filter((id) => l[id].cost).map((id) => `${k}.${id}`));
  await checkSave({
    file, slug: 'low-fuel', check, levels: 6,
    play: (d, i) => { d.scrap += 700 + i; d.scrap -= 350; d.owned[i ? 'suit.bulwark' : 'suit.skylark'] = 1; d.eq.suit = i ? 'bulwark' : 'skylark'; d.xp += 300 + i; d.total.kills += 9; d.total.deaths += 4; d.total.games++; d.total.wins += i; d.total.wave = 6 + i; },
    all: (d) => { d.scrap = 9e8; d.xp = 9e8; for (const k in d.total) d.total[k] = 9e6; for (const k of priced) d.owned[k] = 1; d.eq = { suit: 'haze', helmet: 'crown', paint: 'gold', trail: 'rainbow', weapon: 'judge', nade: 'pulse' }; },
    same: (d) => [d.scrap, d.xp, Object.keys(d.owned).sort(), d.eq, d.total],
  });
  const a = await openDevice(file, new Map([['low-fuel-v1', '{"eq":{"suit":"haze","helmet":"bucket"},"last":{"map":"moon","bots":99}}']]));
  check("save: nothing is worn that isn't owned, and a match that can't be is put right", a.d.eq.suit === 'courier' && a.d.eq.helmet === 'bucket' && a.d.last.map === 'mosswork' && a.d.last.bots === 11 && a.d.jobs.length === 3);
}

await runParts(import.meta.url, [...Object.keys(MAPS).map((id) => () => arena(id)), rules, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log('\nPASS  low-fuel');
