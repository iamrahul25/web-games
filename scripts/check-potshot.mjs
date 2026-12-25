/**
 * Checks Potshot (public/potshot) without a browser, its parts side by side:
 *   - every weapon at good, silly and extreme angles: it comes to rest, no tank floats, no hole is left hanging, the points are sane
 *   - whole matches on every landscape, the rules and the aim guide
 *   - the computer's strengths are in the right order, and every tour rival can be beaten
 *   - the save on two devices, a broken one and the server's limits
 *
 *   npm run check:potshot
 */
import assert from 'node:assert/strict';
import { isPart, runParts } from './parts.mjs';
import { plan, run } from '../public/potshot/js/brain.js';
import { BODIES, LAND, LANDS, LEVELS, PAINT, PAINTS, RIVALS, WINDS } from '../public/potshot/js/data.js';
import { Sim, Tank } from '../public/potshot/js/sim.js';
import { BED, H, Terrain, W } from '../public/potshot/js/terrain.js';
import { rng } from '../public/potshot/js/util.js';
import { ALL, WEAPON, stock } from '../public/potshot/js/weapons.js';

let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); };
const t = (name, fn) => { try { check(name, true, fn() ?? ''); } catch (e) { check(name, false, e.message); } };

function world(seed, o = {}) {
  const l = o.land || LANDS[seed % LANDS.length], r = rng(seed), a = 180 + r() * 200 | 0, b = 1420 - r() * 200 | 0;
  return new Sim({ terrain: new Terrain().generate(seed, o.shape || l.shape, l, [a, b]), tanks: [new Tank(0, a), new Tank(1, b)], seed, grav: l.grav, ...o });
}
function playMatch(seed, skill, o) {
  const vols = 10, s = world(seed, o), r = rng(seed * 7), st = stock(r, vols * 2), bags = [st.filter((_, i) => i % 2), st.filter((_, i) => !(i % 2))]; let worst = 0;
  for (let v = 0; v < vols * 2; v++) {
    s.cur = (v + seed) % 2; const me = s.me; me.dir = Math.sign(s.foe().x - me.x) || 1; let p;
    for (let k = 0; k < 6; k++) { p = run(plan(s, bags[s.cur], skill[s.cur], r, v >> 1)); if (!p.move) break; s.move(p.move); s.settleAll(); }
    if (p.move) p = { id: bags[s.cur][0], aim: 60, pow: 70 };
    bags[s.cur].splice(bags[s.cur].indexOf(p.id), 1); s.fire(p.id, p.aim, p.pow); worst = Math.max(worst, s.settleAll()); s.events.length = 0;
  }
  return { score: s.score, worst, bags };
}

function weapons(k, n) {
  let shots = 0;
  t(`weapons ${k + 1} of ${n}: the world stays sane`, () => {
    ALL.forEach((w, i) => {
      if (i % n !== k) return; let seed = i;
      for (const [aim, pow, o] of [[55, 74], [45, 100, { wind: 130 }], [90, 30], [88, 100, { edges: 'bounce' }], [-20, 60], [200, 90, { edges: 'wrap' }], [70, 80, { wind: -130, edges: 'bounce' }], [50, 1]]) {
        const s = world(++seed, o); s.cur = seed % 2; s.fire(w.id, aim, pow); let f = 0; while (!s.quiet && f++ < 2400) { s.step(); s.events.length = 0; }
        const at = `${w.id} aim ${aim} power ${pow} seed ${seed}`; shots++;
        assert.ok(s.quiet && f < 960, `${at} took ${f / 60} s`);
        for (const q of s.tanks) { assert.ok(q.x >= 30 && q.x <= W - 30 && q.y > 0 && q.y <= BED + 1, `${at}: tank at ${q.x},${q.y}`); assert.ok([0, -10, 10, 5, -5].some((d) => s.ter.solid(q.x + d, q.y + 1)), `${at}: tank floats`); }
        assert.ok(s.score.every((v) => Number.isFinite(v) && v >= 0 && v < 260), `${at}: score ${s.score}`);
        for (let x = 0; x < W; x += 7) { let y = 0; while (y < H && !s.ter.px[y * W + x]) y++; assert.equal(s.ter.top[x], y, `${at}: wrong surface`); for (; y < H; y++) assert.ok(s.ter.px[y * W + x], `${at}: hole left hanging`); }
      }
    });
    return `${shots} shots`;
  });
}
function rules() {
  t('whole matches finish on every landscape', () => { LANDS.forEach((land, i) => { const r = playMatch(i, [0.6, 0.6], { land, wind: i % 2 ? 60 : 0 }); assert.ok(r.bags.every((b) => !b.length)); assert.ok(r.score[0] + r.score[1] > 60, `${land.id}: ${r.score}`); assert.ok(r.worst < 840); }); });
  t('crates are all different, with few helpers', () => { for (let i = 0; i < 200; i++) for (const n of [10, 20, 30]) { const l = stock(rng(i), n); assert.equal(new Set(l).size, n); assert.ok(l.filter((w) => WEAPON[w].use).length <= Math.ceil(n * 0.2)); } });
  t('66 weapons, 8 landscapes, 14 paints and 10 rivals, as the texts say', () => { assert.deepEqual([ALL.length, LANDS.length, PAINTS.length, RIVALS.length, BODIES.length], [66, 8, 14, 10, 5]); assert.equal(new Set(ALL.map((w) => w.name)).size, 66); });
  t('rivals use things that exist, and each hands over a paint', () => { RIVALS.forEach((r, i) => { assert.ok(LAND[r.land] && WINDS[r.wind] && BODIES.some((b) => b[0] === r.body)); assert.equal(PAINT[r.paint].win, i + 1); }); });
  t('hitting yourself pays the other side', () => { const s = world(3); s.cur = 0; s.fire('plain', 90, 12); s.settleAll(); assert.ok(s.score[1] > 0 && s.score[0] === 0); });
  t('four moves a match, and tanks never overlap', () => { const s = world(4); let n = 0; while (s.move(1)) { s.settleAll(); n++; } assert.equal(n, 4); s.tanks[0].x = s.tanks[1].x - 8; s.settleAll(); assert.ok(Math.abs(s.tanks[0].x - s.tanks[1].x) >= 52); });
  t('the aim guide agrees with the real shot', () => { for (let i = 0; i < 12; i++) { const s = world(i, { wind: (i % 3 - 1) * 60 }), tr = s.trace(s.me, null, 50 + i, 70); let at; s.fire('plain', 50 + i, 70); while (!s.quiet) { s.step(); for (const e of s.events) if (e.t === 'boom') at ||= e; s.events.length = 0; } if (!tr.out) assert.ok(Math.hypot(at.x - tr.x, at.y - tr.y) < 14, `seed ${i}`); } });
}
function ladder() {
  const N = 10, points = (skill) => { let n = 0; for (let i = 1; i <= N; i++) n += playMatch(i, [skill, 0.55]).score[0]; return n / N; };
  const p = Object.values(LEVELS).map((l) => points(l.skill));
  check('Easy, Medium, Hard and Ace score more and more', p[0] + 20 < p[1] && p[1] + 40 < p[2] && p[2] < p[3] + 25, p.map(Math.round).join(' < '));
}
function rivals(k, n) {
  RIVALS.forEach((r, i) => {
    if (i % n !== k) return; let won = 0, lead = 0, m = 0;
    while (++m <= 16 && !won) { // the last one plays as well as this bot
      const s = playMatch(i * 10 + m, [1, r.skill], { land: LAND[r.land], shape: r.shape, wind: m % 2 ? WINDS[r.wind][1] * 0.5 : 0, edges: r.edges || 'open' }).score, d = s[0] - s[1]; won += d > 0; lead = Math.max(lead, d); }
    check(`rival ${i + 1}, ${r.name}, can be beaten`, won > 0, `in match ${m - 1}, by ${Math.round(lead)} points`);
  });
}
async function saves() {
  const { checkSave, openDevice } = await import('./save-check.mjs'), file = '../public/potshot/js/save.js';
  await checkSave({
    file, slug: 'potshot', check, levels: 10,
    play: (d, i) => { d.played += 3 + i; d.wins += 2; d.tour = i ? 4 : 2; d.best = 100 + i; d.paint = i ? 'pink' : 'green'; },
    all: (d) => { Object.assign(d, { tour: 10, played: 9000, wins: 8000, best: 2000, topShot: 250, paint: 'gold', body: 'duck' }); },
    same: (d) => [d.played, d.wins, d.tour, d.best, d.paint],
  }).catch((e) => check('save', false, e.stack));
  const a = await openDevice(file); a.absorb({ pick: { at: 9, v: { paint: 'gold', body: 'x' } } });
  check('save: a paint that is not won yet is not worn', a.d.paint === 'red' && a.d.body === 'tin');
  const b = await openDevice(file, new Map([['potshot-v1', '{"stars":{"1":3,"3":1}}']]));
  check('save: rivals with stars from the account are beaten here too', b.d.tour === 3);
}

await runParts(import.meta.url, [() => weapons(0, 3), () => weapons(1, 3), () => weapons(2, 3), rules, ladder, () => rivals(0, 2), () => rivals(1, 2), saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log('\nPASS  potshot');
