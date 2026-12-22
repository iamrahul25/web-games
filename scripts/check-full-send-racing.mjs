/**
 * Checks Full Send Racing (public/full-send-racing) without a browser: tracks, bots of every level, the adaptive bots, a person's late
 * reactions, models and scenery, and the save with its account sync. All parts run side by side, a few at a time.
 *
 *   npm run check:full-send-racing                  everything
 *   npm run check:full-send-racing -- levels:0      one part: geo, levels:0..4, adaptive:0..3, rush:0..2, laps, human, models, save, speed
 */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Track } from '../public/full-send-racing/js/track.js';
import { TRACKS, CARS, carById, dailyTrack, carStats, rating } from '../public/full-send-racing/js/data.js';
import { Race, adaptSkill } from '../public/full-send-racing/js/sim.js';
if (!process.argv[2]) {
  const queue = ['adaptive:0', 'adaptive:1', 'adaptive:2', 'adaptive:3', 'levels:0', 'levels:1', 'levels:2', 'levels:3', 'levels:4', 'rush:0', 'rush:1', 'rush:2', 'geo', 'laps', 'human', 'models', 'save'];
  const run = (part) => new Promise((done) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), part]); let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (code) => { process.stdout.write(out); done(code ? 1 : 0); });
  });
  let failed = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, async () => { while (queue.length) failed += await run(queue.shift()); }));
  failed += await run('speed'); // timing only means something when nothing else is running
  console.log(failed ? `\n${failed} part(s) failed` : '\nPASS  full-send-racing'); process.exit(failed ? 1 : 0);
}
const [part, idx] = (process.argv[2] || '').split(':'); const on = (n) => part === n, slice = (l) => (idx === undefined ? l : [l[+idx]]);
let failed = 0; const check = (n, ok, i = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${i}`); };

const tracks = TRACKS.map((d) => new Track(d)), byId = (...ids) => tracks.filter((t) => ids.includes(t.def.id));
const core = byId('valley', 'coast', 'canyon', 'city', 'alpine', 'volcano'), extra = byId('eight', 'blossom', 'dunes', 'aurora'); // bot tuning was done on core, extra has its own pass
const geo = (t) => {
  let k = 0, near = 1e9, sl = 0, gap = 99;
  for (let i = 0; i < t.N; i++) { k = Math.max(k, Math.abs(t.k[i])); sl = Math.max(sl, Math.abs(t.sl[i])); }
  for (let i = 0; i < t.N; i += 2) for (let j = i + 2; j < t.N; j += 2) { const d = Math.min(j - i, t.N - j + i) * t.ds; if (d > 130) { const h = Math.hypot(t.px[i] - t.px[j], t.pz[i] - t.pz[j]), dy = Math.abs(t.py[i] - t.py[j]); if (t.def.cross && h < 40) { if (h < 26) gap = Math.min(gap, dy); } else near = Math.min(near, h); } }
  return { gap: +gap.toFixed(1), L: Math.round(t.L), r: Math.round(1 / k), near: Math.round(near), sl: sl.toFixed(2), k0: Math.max(...[0, 1, 2, 3, 4, 5, 6].map((i) => Math.abs(t.curv(i * 20 - 70)))) };
};
if (on('geo')) for (const t of tracks) { const g = geo(t); check(`track ${t.def.id}`, g.r >= 45 && (t.def.cross || g.near > 52) && g.gap > 9 && g.sl < 0.35, JSON.stringify(g)); }
if (on('geo')) { let bad = 0, info = ''; for (let i = 0; i < 40; i++) { const g = geo(new Track({ ...dailyTrack(20260101 + i * 7) })); if (g.r < 45 || g.near < 45) { bad++; info += ` seed+${i * 7} r${g.r} near${g.near}`; } } check('daily tracks valid', bad === 0, info || '40 seeds'); }

function sim(o, pilot, max = 400) {
  const r = new Race({ mode: 'race', car: CARS[0], up: {}, laps: 2, track: core[0], ...o }); r.autopilot(pilot); r.p.ai.err *= 1; r.count = 0; const dt = 1 / 60;
  r.jumps = 0;
  while (r.t < max && !r.p.done && !r.over) { r.step(dt); for (let i = 0; i < r.ev.length; i += 4) if (r.ev[i] === 'land' && r.ev[i + 1] === r.p) r.jumps++; r.ev.length = 0; }
  return r;
}
const clamp2 = (v, a, b) => Math.max(a, Math.min(b, v)), avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
// Rows: driver skill. Columns: bot level. Value: average finishing place (of 8).
if (on('levels')) for (const [car, up, tag, trs = core] of slice([['comet', {}, 'stock Comet'], ['vento', { engine: 3, turbo: 3, tyres: 3, nitro: 3 }, 'mid Vento'], ['zenith', { engine: 6, turbo: 6, tyres: 6, nitro: 6 }, 'max Zenith'], ['tachyon', { engine: 6, turbo: 6, tyres: 6, nitro: 6 }, 'max Tachyon'], ['vento', { engine: 3, turbo: 3, tyres: 3, nitro: 3 }, 'mid Vento, new tracks', extra]])) {
  const table = {};
  for (const pilot of [0.5, 1.5, 2.5, 3.5]) {
    table['driver ' + pilot] = {};
    for (const level of ['easy', 'medium', 'hard', 'elite']) {
      const res = trs.map((track, i) => sim({ track, level, car: carById(car), up, seed: 5 + i }, pilot).p.rank);
      table['driver ' + pilot][level] = +avg(res).toFixed(1);
    }
  }
  console.log(tag); console.table(table);
  for (const k in table) check(`levels get harder (${tag}, ${k})`, table[k].easy <= table[k].medium + 0.4 && table[k].medium <= table[k].hard + 0.4 && table[k].hard <= table[k].elite + 0.4);
}
if (on('adaptive')) for (const pilot of slice([0.5, 1.5, 2.5, 3.5])) {
  let skill = 0.3; const ps = [];
  for (let i = 0; i < 16; i++) { const r = sim({ level: 'adaptive', skill, track: core[i % 6], seed: 40 + i }, pilot); ps.push(r.p.rank); skill = adaptSkill(skill, i, r.finalPos || 8, 8, r.margin || 0); }
  const late = avg(ps.slice(6)); check(`adaptive settles, driver ${pilot}`, late > 1.2 && late < 4.6, `skill ${skill.toFixed(2)} avg place ${late.toFixed(1)} [${ps}]`);
}
if (on('rush')) for (const pilot of slice([0.5, 2, 3.5])) {
  const rs = [1, 2, 3].map((s) => sim({ mode: 'rush', track: core[(s * 2) % 6], seed: s }, pilot, 900));
  console.log(`rush driver ${pilot}:`, rs.map((r) => `${r.t.toFixed(0)}s ${(r.dist / 1000).toFixed(1)}km L${r.level} hits${r.stats.hit}`).join(' | '));
}
if (on('human')) for (const [digital, tag] of [[true, 'keys/buttons'], [false, 'slide/tilt']]) { // a person: late reactions, on/off steering, no racing line
  const out = []; for (const track of tracks) { const r = new Race({ mode: 'race', car: CARS[0], up: {}, laps: 2, track, level: 'easy', seed: 9 }), P = r.p; r.count = 0; let key = 0, cur = 0, t = 0, q = [], walls = 0;
    while (!P.done && r.t < 300) { if ((t -= 1 / 60) <= 0) { t = 0.1; const v = P.v, k = track.curv(P.s + v * 0.3), px = P.x + P.vx * 0.3, want = clamp2((-px * 1.3 + k * v * v * 0.3) / 17, -1, 1); q.push(digital ? (Math.abs(want) > 0.33 ? Math.sign(want) : 0) : want); if (q.length > 2) key = q.shift(); }
      const sp = digital ? (key ? 9 : 13) : 22; cur += (key - cur) * (1 - Math.exp(-sp / 60)); const I = P.inp; I.steer = cur; I.gas = 1; I.brake = Math.abs(track.curv(P.s + P.v * 0.8)) * P.v * P.v * 0.3 > 21 ? 1 : 0; if (I.brake) I.gas = 0; I.drift = false; I.nitro = P.nitro > 0.6 || (P.boosting && P.nitro > 0.05 && Math.abs(track.curv(P.s + 60)) < 0.005); if (Math.abs(track.curv(P.s + 60)) > 0.006) I.nitro = false; r.step(1 / 60); for (let i = 0; i < r.ev.length; i += 4) if (r.ev[i] === 'wall' && r.ev[i + 1] === P) walls++; r.ev.length = 0; }
    out.push({ track: track.def.id, place: P.rank, lap: P.best.toFixed(1), off: +r.stats.off.toFixed(1), walls }); }
  console.table(out); check(`a human can stay on the road, ${tag}`, avg(out.map((o) => o.off)) < 7 && avg(out.map((o) => o.walls)) < 5);
}
if (on('models')) { // every car, spoiler and livery builds cleanly at every detail level, and so does every track's scenery
  const { carMesh, coinMesh, canMesh } = await import('../public/full-send-racing/js/carmesh.js'), { buildWorld } = await import('../public/full-send-racing/js/world.js'), { SPOILERS, STRIPES } = await import('../public/full-send-racing/js/data.js');
  let bad = 0, most = [0, 0, 0], n = 0; const fine = (a) => { for (const v of a) if (!Number.isFinite(v)) return false; return a.length > 0; };
  for (const c of CARS) for (const q of [0, 1, 2]) for (let i = 0; i < 5; i++) { const m = carMesh(c.id, { stripe: STRIPES[i].id, spoiler: SPOILERS[i % 4].id }, q); n++; if (!fine(m)) bad++; most[q] = Math.max(most[q], m.length / 14); }
  check('car models are clean', bad === 0 && fine(coinMesh()) && fine(canMesh()), `${n} builds`); check('car models stay light', most[0] < 6000 && most[1] < 14500 && most[2] < 21000, `most vertices ${most}`);
  check('cars cost more as they get faster', CARS.every((c, i) => !i || (c.cost > CARS[i - 1].cost && rating(carStats(c)) > rating(carStats(CARS[i - 1])))));
  for (const t of tracks) { const w = [0, 2].map((q) => buildWorld(t, q)), ok = w.every((o) => { for (const m of [o, o.back, o.shade, o.light]) { const f = new Float32Array(m.buf); for (let i = 0; i < f.length; i += 4) if (!Number.isFinite(f[i] + f[i + 1] + f[i + 2])) return false; } return true; }); check(`scenery ${t.def.id}`, ok && w[0].count < 190000 * Math.max(1, t.L / 2600) && w[1].count < 430000 * Math.max(1, t.L / 2600), // long tracks may hold more in total, only what is near gets drawn
    w.map((o) => Math.round(o.count / 1000) + 'k').join(' to ')); }
}
if (on('speed')) { const r = sim({ level: 'hard', laps: 1 }, 2); const t0 = performance.now(); for (let i = 0; i < 6000; i++) { r.step(1 / 60); r.ev.length = 0; } const ms = (performance.now() - t0) / 6000; check('sim step under 0.2 ms', ms < 0.2, ms.toFixed(3) + ' ms'); }
if (on('laps')) { const laps = tracks.map((t) => { const r = sim({ track: t, level: 'hard', bots: 0, laps: 2 }, 3); return `${t.def.id} ${r.p.best.toFixed(1)}s jumps${r.jumps}`; }); console.log('best laps, stock car, good driver:', laps.join(', ')); }
if (on('save')) { // every device is a fresh copy of save.js with its own storage, and the server's own limits and merge rules
  const { sanitizeSave } = await import('../backend/src/lib/game-save.js'), { default: assert } = await import('node:assert/strict'), { MISSIONS, UPGRADES } = await import('../public/full-send-racing/js/data.js');
  const J = (x) => JSON.parse(JSON.stringify(x)); let n = 0, box;
  globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
  const open = async (b = new Map()) => { box = b; const m = await import('../public/full-send-racing/js/save.js?' + ++n), bound = (f) => (...a) => { box = b; return f(...a); }; return { d: m.save, b, store: bound(m.store), take: bound(m.take), buy: bound(m.buyCar), xp: bound(m.addXp), form: () => { box = b; m.store(); return J(m.form()); } }; };
  const merge = (a, b) => { const o = { max: { ...a.max }, has: [...new Set([...a.has, ...b.has])], cnt: { ...a.cnt } }; for (const [k, v] of Object.entries(b.max)) o.max[k] = Math.max(o.max[k] || 0, v); for (const [k, c] of Object.entries(b.cnt)) o.cnt[k] = { ...o.cnt[k], ...c }; o.pick = !a.pick || (b.pick && b.pick.at > a.pick.at) ? b.pick : a.pick; return J(o); };
  const t = async (name, fn) => { try { await fn(); check('save: ' + name, true); } catch (e) { check('save: ' + name, false, e.message); } };
  await t('a new device sends nothing that could undo the account', async () => { const f = (await open()).form(); assert.equal(f.pick, undefined); assert.deepEqual([f.max, f.has, f.cnt], [{}, [], {}]); });
  await t('two devices add up', async () => {
    const a = await open(), b = await open(); a.d.coins += 5000; a.xp(900); a.d.stats.races = 3; a.d.stats.km = 7.25; a.d.best.valley = { lap: 41.2, ghost: [1] }; assert.ok(a.buy('ronin')); a.d.cars.ronin.up.engine = 2; b.d.coins += 700; b.xp(500); b.d.stats.races = 2; b.d.best.valley = { lap: 40.55, ghost: [2] }; b.d.rush.best = 8000;
    const coins = a.d.coins + b.d.coins - 300, m = merge(a.form(), b.form()); a.take(J(m)); b.take(J(m)); for (const q of [a, b]) { assert.equal(q.d.coins, coins); assert.equal(q.d.stats.races, 5); assert.ok(q.d.cars.ronin); assert.equal(q.d.cars.ronin.up.engine, 2); assert.equal(q.d.best.valley.lap, 40.55); assert.equal(q.d.rush.best, 8000); }
    assert.deepEqual([a.d.level, a.d.xp], [b.d.level, b.d.xp]); assert.ok(b.d.best.valley.ghost && !a.d.best.valley.ghost); a.take(a.form()); a.take(J(m)); assert.equal(a.d.coins, coins); const again = await open(a.b); assert.equal(again.d.coins, coins);
  });
  await t('the newest looks and choices win, and nothing unowned can be driven', async () => { const a = await open(), b = await open(); a.d.cars.comet.style.paint = '#123456'; a.d.cars.comet.style.glow = '#2aa8ff'; a.d.next.laps = 5; const f = a.form(); b.take(f); assert.equal(b.d.cars.comet.style.paint, '#123456'); assert.equal(b.d.cars.comet.style.glow, '#2aa8ff'); assert.equal(b.d.cars.comet.style.stripe, 'twin'); assert.equal(b.d.next.laps, 5); const c = await open(); c.take({ pick: { at: 9, v: { car: 'tachyon', track: 'volcano', bots: 'x', laps: 4, 'look.comet': 'red;,zz,nope,gt' } } }); assert.deepEqual([c.d.car, c.d.next.track, c.d.next.level, c.d.next.laps], ['comet', 'valley', 'adaptive', 3]); assert.equal(c.d.cars.comet.style.paint, '#ff4b1f'); });
  await t('keeps the stars the site put in the save', async () => { const a = await open(); a.store(); const s = JSON.parse(a.b.get('full-send-racing-v1')); s.stars = { 1: 3, 2: 1 }; a.b.set('full-send-racing-v1', JSON.stringify(s)); a.d.stars[2] = 2; a.store(); assert.deepEqual(JSON.parse(a.b.get('full-send-racing-v1')).stars, { 1: 3, 2: 2 }); });
  await t('starts again from a broken save', async () => { for (const bad of ['{', 'null', '7', '[]', '{"cars":null,"missions":5,"stats":null,"car":"x"}']) { const a = await open(new Map([['full-send-racing-v1', bad]])); a.store(); assert.equal(a.d.car, 'comet'); assert.equal(a.d.missions.length, 3); assert.equal(a.d.coins, 300); } });
  await t("fits the server's limits with everything bought", async () => { const a = await open(); a.d.coins = 1e7; a.xp(1e6); for (const c of CARS) { a.buy(c.id); for (const u of UPGRADES) a.d.cars[c.id].up[u.id] = 6; a.d.cars[c.id].style = { paint: '#123456', accent: '#123457', stripe: 'centre', spoiler: 'none', rim: '#123458', glow: '#2aa8ff', flame: '#123459' }; } for (const q of TRACKS) { a.d.best[q.id] = { lap: 33.333 }; a.d.wins[q.id] = 1; } for (const q of MISSIONS) a.d.tiers[q.k] = 9; for (const k of Object.keys(a.d.stats)) a.d.stats[k] = 12.5; a.d.rush = { best: 99999.4, dist: 5000.2 }; a.d.daily = 20261222; const f = a.form(); assert.deepEqual(sanitizeSave(J(f)), { ...f, has: f.has.toSorted() }); assert.ok(Object.values(f.pick.v).every((v) => typeof v === 'number' || v.length <= 48)); });
}
process.exit(failed ? 1 : 0);
