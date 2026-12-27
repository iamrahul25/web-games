/**
 * Checks Handset (public/handset) without a browser: what the phone's sensors are turned into, the rules and the physics of all ten
 * games, the bots, that every level can be won, and the save. How phones join is tested in backend/test/phones.test.js.
 *
 *   npm run check:handset
 *   npm run check:handset -- rally      only the tests with this in their name
 */
import assert from 'node:assert/strict';
import { isPart, runParts } from './parts.mjs';
import { Tracker, quat, turn } from '../public/handset/js/motion.js';
import { Hockey, T } from '../public/handset/js/games/hockey-sim.js';
import { Pong, TT, at } from '../public/handset/js/games/pong-sim.js';
import { Lane, Sheet } from '../public/handset/js/games/bowl-sim.js';
import { pose, Heading, Checklist, STEPS } from '../public/handset/js/lab-sim.js';
import { build, Marble, seeded, SIZES, M } from '../public/handset/js/games/maze-sim.js';
import { solid, slice, measure } from '../public/handset/js/games/cut.js';
import { Slicer, LEVELS, FRUIT, chop } from '../public/handset/js/games/fruit-sim.js';
import { Gully, CHASES, PITCH, starsFor as runStars } from '../public/handset/js/games/gully-sim.js';
import { Fishing, PLACES as WATERS } from '../public/handset/js/games/fish-sim.js';
import { Duel, RIVALS, RULE } from '../public/handset/js/games/duel-sim.js';
import { Race, Track, TRACKS } from '../public/handset/js/games/race-sim.js';

let failed = 0;
const only = process.argv[2], tests = [], test = (name, run) => tests.push({ name, run });
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); };
const near = (a, b, e = .02) => assert.ok(Math.abs(a - b) <= e, `${a} is not near ${b}`);

// ---- motion ----
const flat = (heading, pitch, roll = 0) => [(360 - heading) % 360, pitch, roll];
test('motion: phone axes land where they should', () => { const up = turn(quat(0, 90, 0), [0, 1, 0]); near(up[2], 1); const east = turn(quat(270, 0, 0), [0, 1, 0]); near(east[0], 1); const right = turn(quat(0, 0, 90), [1, 0, 0]); near(right[2], -1); });
test('motion: pointing right and up moves the pointer right and up', () => {
  const k = new Tracker(); let t = 0; const go = (h, p, ms = 600) => { for (let i = 0; i < ms / 16; i++) k.orient(...flat(h, p), t += 16); }; go(350, 20); k.centre(); go(350, 20); near(k.out.x, 0); go(0, 20); near(k.out.x, 10 / 21, .03); go(350, 33); near(k.out.y, 1, .03); near(k.out.x, 0, .03);
  go(50, 20); near(k.out.x, 1); go(40, 20); assert.ok(k.out.x < .6, 'coming back from past the edge responds at once, got ' + k.out.x);
});
test('motion: held upright like a camera also works', () => { const k = new Tracker(); let t = 0; const go = (h, p) => { for (let i = 0; i < 50; i++) k.orient(...flat(h, p), t += 16); }; go(0, 88); k.centre(); assert.equal(k.grip, 'back'); go(10, 88); assert.ok(k.out.x > .35 && k.out.x < .6, 'x ' + k.out.x); go(0, 96); assert.ok(k.out.y > .4, 'y ' + k.out.y); });
test('motion: a sword points where the phone points, and chops and sweeps are told apart', () => {
  const k = new Tracker(); k.style = 'sword'; const got = []; k.onSwing = s => got.push(s); let t = 0, h = 0, p = 88, g = 0; const turnTo = (h1, p1, ms, g1 = 0) => { const n = Math.ceil(ms / 16), h0 = h, p0 = p, g0 = g, v = Math.hypot(h1 - h0, p1 - p0) / ms * 1000; for (let i = 1; i <= n; i++) { h = h0 + (h1 - h0) * i / n; p = p0 + (p1 - p0) * i / n; g = g0 + (g1 - g0) * i / n; k.orient((360 - h + 360) % 360, p, g, t += 16); k.motion({ x: 0, y: 0, z: 0 }, { x: 0, y: 9, z: 2 }, { alpha: v, beta: 0, gamma: 0 }, t); } };
  turnTo(0, 88, 400); k.centre(); turnTo(0, 88, 200); assert.ok(k.out.y > .95 && Math.abs(k.out.x) < .1, 'upright ' + JSON.stringify(k.out)); assert.equal(Duel.kind(k.out), 'up'); turnTo(0, 10, 130); turnTo(0, 10, 400); assert.ok(k.out.y < .3 && k.roll > .9, 'points at the screen'); assert.equal(Duel.kind({ ...k.out }), null); assert.equal(got.length, 1); assert.ok(got[0].lift < -.3 && Math.abs(got[0].lift) > Math.abs(got[0].side), 'chop ' + JSON.stringify(got));
  turnTo(-60, 10, 500); got.length = 0; turnTo(60, 10, 200); turnTo(60, 10, 400); assert.equal(got.length, 1); assert.ok(got[0].side > .3 && got[0].side > Math.abs(got[0].lift), 'sweep to the right ' + JSON.stringify(got)); turnTo(85, 10, 500); assert.equal(Duel.kind(k.out), 'level'); assert.ok(k.out.x > .9);
});
test('duel: the right guard stops a swing, the wrong one does not, and a late guard is a parry', () => {
  const make = (guard, before) => { const d = new Duel({ fighters: [{}, {}], rand: () => .5 }), seen = []; const go = s => { for (let i = 0; i < s * 60; i++) seen.push(...d.step(1 / 60)); }; d.blade(1, .72, .69, 0); go(3); assert.equal(d.state, 'fight'); d.blade(1, ...guard); go(before); d.strike(0, { power: .6, side: 0, lift: -1 }); go(.2); return { d, seen: seen.map(e => e.k) }; };
  let r = make([1, .1, 0], 1); assert.ok(r.seen.includes('block') && !r.seen.includes('hit'), 'level stops a chop ' + r.seen); assert.ok(r.d.men[1].guard < 1); r = make([0, 1, 0], 1); assert.ok(r.seen.includes('hit'), 'upright does not'); assert.ok(Math.hypot(r.d.men[1].vx, r.d.men[1].vz) > 1, 'pushed'); r = make([1, .1, 0], .1); assert.ok(r.seen.includes('parry')); assert.equal(r.d.men[0].state, 'stun'); r = make([.1, .1, 1], 1); assert.ok(r.seen.includes('hit'), 'pointing at them does not guard');
  const d = new Duel({ fighters: [{}, {}], to: 1 }), seen = []; for (let i = 0; i < 60 * 40 && !d.over; i++) { if (i % 30 === 0) d.strike(0, { power: 1, side: 0, lift: -1 }); seen.push(...d.step(1 / 60)); } assert.equal(d.wins[0], 1); assert.equal(seen.filter(e => e.k === 'fall').length, 1); assert.ok(seen.some(e => e.k === 'over' && e.team === 0));
});
test('duel: every rival can be fought to an end, later ones are harder, teams and four at once work', () => {
  const play = (f, to = 1) => { const d = new Duel({ fighters: f, to }); let i = 0; for (; !d.over && i < 60 * 400; i++) { d.step(1 / 60); for (const m of d.men) assert.ok(Number.isFinite(m.x + m.z + m.face) && (m.out || Math.hypot(m.x, m.z) < d.base + .2)); } assert.ok(d.over, 'ends'); return d; }; const wins = i => { let w = 0; for (let n = 0; n < 16; n++) w += play([{ bot: 'medium' }, { rival: RIVALS[i] }]).wins[0]; return w; };
  assert.equal(RIVALS.length, 12); for (const r of RIVALS) play([{ bot: 'hard' }, { rival: r }]); const a = wins(0), z = wins(11); assert.ok(a >= 12 && z <= 6, `first ${a}, last ${z} of 16`); const team = play([{ team: 0, bot: 'easy' }, { team: 0, bot: 'easy' }, { team: 1, rival: RIVALS[1] }, { team: 1, rival: RIVALS[1] }]); assert.equal(Object.values(team.wins).reduce((x, y) => x + y), 1); play([0, 1, 2, 3].map(() => ({ bot: 'medium' })), 2);
  const still = new Duel({ fighters: [{}, {}] }); for (let i = 0; i < 60 * 60; i++) still.step(1 / 60); assert.ok(still.ring < still.base && still.ring >= RULE.small, 'the soup rises if nobody fights');
});
test('cricket: timing decides, chases add up, and a match is won by runs', () => {
  const bat = (off, power = .8, lift = 0) => { const g = new Gully({ sides: [{}], mode: 'sixes', balls: 1, rand: () => .5 }); let r = null; for (let i = 0; i < 60 * 30 && !r; i++) { g.step(1 / 60); if (g.state === 'ball' && !g.swung && g.t >= g.hitAt + off) r = g.swing({ power, lift, side: 0, age: 0 }) || { none: true }; if (g.over) break; } return r; };
  assert.ok(bat(0).perfect, 'on time'); const late = bat(PITCH.window * .7); assert.ok(late && !late.perfect, 'late is weaker'); assert.ok(bat(0, .9, .7).up && !bat(0, .4, 0).up);
  assert.equal(CHASES.length, 24); const play = o => { const g = new Gully(o); let over = null, runs = 0; for (let i = 0; i < 60 * 1200 && !g.over; i++) for (const e of g.step(1 / 60)) { if (e.k === 'result') runs += e.runs || 0; if (e.k === 'over') over = e; } assert.ok(g.over && over, 'ends'); return { g, over, runs }; };
  for (const i of [0, 10, 23]) { const { need, balls, wickets, place, level } = CHASES[i], { g, over, runs } = play({ sides: [{ bot: 'hard' }], mode: 'chase', need, balls, wickets, place, level }); assert.equal(over.won, runs >= need, `chase ${i + 1}: ${runs} of ${need}`); assert.ok(g.team.used <= balls && g.team.lost <= wickets); } const m = play({ sides: [{ bot: 'hard' }, { bot: 'easy' }], mode: 'match', balls: 6, wickets: 2 }); assert.ok(m.g.now.used <= 6); assert.equal(runStars({ balls: 10 }, 5, 0), 3); assert.equal(runStars({ balls: 10 }, 0, 3), 1);
});
test('fishing: cast, bite, strike, lean and wind lands a fish; hauling snaps the line', () => {
  const play = careful => { let s = 7; const f = new Fishing({ seats: [{}], place: 2, secs: 600, rand: () => (s = (s * 16807) % 2147483647) / 2147483647 }), log = []; for (let i = 0; i < 60 * 240; i++) { const m = f.men[0]; if (m.state === 'aim') { m.aim = 0; f.swing(0, { power: .5 }); } if (m.state === 'float' && m.fish?.state === 'bite') f.swing(0, {}); if (m.state === 'fight') { m.lean = careful ? -m.fish.run : m.fish.run; if (!careful || !m.fish.run && m.tension < .6) f.wind(0, .3); } for (const e of f.step(1 / 60)) log.push(e); } return { f, log, n: k => log.filter(e => e.k === k).length }; };
  const good = play(true), rough = play(false); assert.ok(good.n('hooked') > 3 && good.n('landed') >= good.n('hooked') - 2, `landed ${good.n('landed')} of ${good.n('hooked')}`); assert.equal(good.f.men[0].bag.length, good.n('landed')); assert.equal(good.f.men[0].pts, good.log.filter(e => e.k === 'landed').reduce((a, e) => a + e.pts, 0)); assert.ok(rough.log.some(e => e.k === 'lost' && e.why === 'snapped'), 'the line can snap');
  const burst = new Fishing({ seats: [{}] }), even = new Fishing({ seats: [{}] }); let sum = 0; for (let i = 0; i < 180; i++) { even.wind(0, .07); if (i % 4 === 0) burst.wind(0, .28); even.step(1 / 60); burst.step(1 / 60); if (i >= 140) sum += burst.men[0].reel / 40; } near(sum, even.men[0].reel, .05); // a phone reports winding in bursts
  const early = new Fishing({ seats: [{}] }); early.cast(0, 0, 9); for (let i = 0; i < 60 * 60; i++) { early.step(1 / 60); if (early.men[0].fish?.state === 'nibble') break; } if (early.men[0].since <= .5) early.men[0].since = .6; assert.equal(early.swing(0, {}), 'early'); for (const [i, w] of WATERS.entries()) { const f = new Fishing({ seats: [{ bot: 'easy' }, { bot: 'hard' }, { bot: 'medium' }], place: i, secs: 60 }); while (!f.over) f.step(1 / 60); assert.ok(f.men.some(m => m.pts > 0), w.name); } const five = new Fishing({ seats: [{ bot: 'hard' }], first: 5 }); while (!five.over) five.step(1 / 60); assert.equal(five.men[0].bag.filter(b => !b.junk).length, 5);
});
test('motion: tray tilt, level at any resting angle', () => { const k = new Tracker(); k.style = 'tray'; let t = 0; const go = (p, r) => { for (let i = 0; i < 60; i++) k.orient(0, p, r, t += 16); }; go(12, 0); k.centre(); go(12, 0); near(k.out.x, 0); go(12, 12); assert.ok(k.out.x > .5, 'right side down rolls right: ' + k.out.x); go(-2, 0); assert.ok(k.out.y > .5, 'top edge down rolls away: ' + k.out.y); });
test('motion: a swing fires once, fast, and stronger swings score higher', () => {
  const swing = (peak, ios) => { const k = new Tracker(), got = []; k.onSwing = s => got.push({ ...s, t }); let t = 0; const s = ios ? -1 : 1; for (let i = 0; i < 30; i++) { k.orient(0, 20, 0, t += 16); k.motion({ x: 0, y: 0, z: 0 }, { x: 0, y: 3 * s, z: 9 * s }, { alpha: 2, beta: 1, gamma: 0 }, t); } let a = 0; const t0 = t; for (let i = 0; i < 18; i++) { const r = peak * Math.sin(Math.PI * i / 18); a += r * .016; k.orient(360 - a, 20, 0, t += 16); k.motion({ x: 0, y: 0, z: 0 }, { x: 0, y: 3 * s, z: 9 * s }, { alpha: r, beta: 0, gamma: 0 }, t); } for (let i = 0; i < 20; i++) { k.orient(360 - a, 20, 0, t += 16); k.motion({ x: 0, y: 0, z: 0 }, { x: 0, y: 3 * s, z: 9 * s }, { alpha: 0, beta: 0, gamma: 0 }, t); } return { got, t0, sign: k.sign }; };
  const soft = swing(500), hard = swing(1100), idle = swing(150), ios = swing(700, true); assert.equal(soft.got.length, 1); assert.equal(hard.got.length, 1); assert.equal(idle.got.length, 0); assert.ok(hard.got[0].power > soft.got[0].power + .3); assert.ok(hard.got[0].side > .3); assert.ok(hard.got[0].age <= 96); assert.ok(ios.sign < -.5 && soft.sign > .5);
});
test('motion: bowling throw reads power, line and twist', () => {
  const toss = (peak, line, twist) => { const k = new Tracker(); let t = 0, p = 0; for (let i = 0; i < 30; i++) k.orient(0, 0, 0, t += 16); k.hold(t); for (p = 0; p > -120; p -= 5) { k.orient(0, p, 0, t += 16); k.motion(null, null, { alpha: 150, beta: 0, gamma: 0 }, t); } let r = 0; for (; p < -55; p += peak * .016) { k.orient(-line, p, r += twist, t += 16); k.motion(null, null, { alpha: peak, beta: 0, gamma: 0 }, t); } return k.letGo(); };
  const slow = toss(180, 0, 0), fast = toss(600, 0, 0), right = toss(400, 10, 0), curl = toss(400, 0, 4); assert.ok(fast.power > slow.power + .5); near(fast.aim, 0, .08); assert.ok(right.aim > .15, 'aim ' + right.aim); assert.ok(Math.abs(curl.spin) > .15, 'spin ' + curl.spin); near(fast.spin, 0); const k = new Tracker(); for (let i = 0; i < 20; i++) k.orient(0, 0, 0, i * 16); k.hold(320); assert.ok(k.letGo().weak);
});
test('motion: slide follows a short push and settles', () => { const k = new Tracker(); k.style = 'slide'; let t = 0; k.orient(0, 0, 0, 0); k.centre(); const push = (a, ms) => { for (let i = 0; i < ms / 16; i++) { t += 16; k.motion({ x: a, y: 0, z: 0 }, { x: 0, y: 0, z: 9.8 }, { alpha: 0, beta: 0, gamma: 0 }, t); k.orient(0, 0, 0, t); } }; push(5, 130); push(-5, 130); assert.ok(k.out.x > .3, 'x ' + k.out.x); push(0, 200); const x = k.out.x; push(0, 200); near(k.out.x, x, .1); });

test('motion: a knife covers wide swings and comes straight back', () => {
  const k = new Tracker(); k.style = 'blade'; let t = 0; const go = (h, p, ms = 200) => { for (let i = 0; i < ms / 16; i++) k.orient(...flat(h, p), t += 16); }; go(0, 20); k.centre(); go(0, 20); near(k.out.x, 0); go(25, 20); near(k.out.x, 1, .06); go(40, 20, 120); near(k.out.x, 1, .06); go(0, 20); assert.ok(Math.abs(k.out.x) < .15, 'overshooting does not move the middle, got ' + k.out.x); go(0, 37); near(k.out.y, 1, .08); go(-25, 20); assert.ok(k.out.x < -.85);
});
test('motion: the steering wheel, whichever way the phone is turned', () => {
  // Turning the wheel clockwise by a degrees, seen by the driver, with the top of the phone to the left (side = 1) or to the right (side = -1).
  const at = (a, side, lean = 90) => { const k = new Tracker(); k.style = 'wheel'; for (let i = 0; i < 8; i++) k.orient(0, side * a, -side * lean, i * 16); return k; }; for (const side of [1, -1]) for (const lean of [88, 70, 50]) { const mid = at(0, side, lean); near(mid.out.x, 0); assert.equal(mid.flip, side); assert.ok(at(20, side, lean).out.x > .35, 'right'); assert.ok(at(-20, side, lean).out.x < -.35, 'left'); near(at(1.5, side, lean).out.x, 0); near(at(45, side, lean).out.x, 1); }
});
test('phone test: every position is named correctly', () => {
  for (const [a, b, g, id] of [[0, 90, 0, 'up'], [123, 90, 0, 'up'], [0, -90, 0, 'down'], [0, 0, -88, 'left'], [0, 0, 88, 'right'], [77, 0, 0, 'face'], [0, 180, 0, 'back'], [0, 45, 0, null], [0, 10, 35, null]]) assert.equal(pose(quat(a, b, g)).id, id, `${a} ${b} ${g}`);
  assert.equal(pose(quat(0, 45, 0)).name, 'Leaning back'); assert.equal(pose(quat(0, 130, 0)).name, 'Leaning forward'); assert.equal(pose(quat(0, 0, 45)).name, 'Tilted right'); assert.equal(pose(quat(0, 0, -45)).name, 'Tilted left'); near(pose(quat(0, 30, 0)).top, 30, .1); near(pose(quat(0, 0, 25)).side, 25, .1);
  for (const p of [20, 88]) { const h = new Heading(); h.forward(quat(300, p, 0)); near(h.read(quat(300, p, 0)), 0, .1); near(h.read(quat(270, p, 0)), 30, 1); near(h.read(quat(340, p, 0)), -40, 1); }
  const h = new Heading(); h.forward(quat(10, 90, 0)); near(h.read(quat(10, 0, 0)), 0, .1); near(h.read(quat(280, 0, 0)), 90, .1); near(h.read(quat(70, 45, 0)), -60, 1); near(h.read(quat(10, 0, 88)), -60, 1, 'on its side it keeps the last direction'); near(h.read(quat(10, 90, 0)), 0, .1); const w = new Heading(); w.forward(quat(50, 0, 89)); near(w.read(quat(50, 90, 0)), 0, .1);
});
test('phone test: ticks need a held pose, a real swing and a real shake', () => {
  const c = new Checklist(); let t = 0; const hold = (q, ms, more) => { for (let i = 0; i < ms / 16; i++) c.see({ q, heading: 0, a: [0, 0, 0], r: [0, 0, 0], ...more?.(i) }, t += 16); }; hold(quat(0, 90, 0), 200); assert.equal(c.done.size, 0, 'passing through does not count'); hold(quat(0, 90, 0), 300); assert.deepEqual([...c.done], ['up']);
  hold(quat(0, 45, 0), 400, () => ({ heading: -60 })); hold(quat(0, 45, 0), 400, () => ({ heading: 60 })); assert.ok(c.done.has('turnL') && c.done.has('turnR')); hold(quat(0, 45, 0), 500, () => ({ a: [14, 0, 0] })); assert.ok(!c.done.has('shake'), 'one long push is not a shake'); hold(quat(0, 45, 0), 700, i => ({ a: [Math.floor(i / 6) % 2 ? 16 : -16, 0, 0] })); assert.ok(c.done.has('shake')); assert.ok(!c.done.has('swing')); hold(quat(0, 45, 0), 50, () => ({ r: [500, 0, 0] })); assert.ok(c.done.has('swing')); assert.equal(STEPS.length, 10);
});

test('bots: allowed numbers, fair sides, own names and colors', async () => {
  const B = await import('../public/handset/js/bots.js'), vs = { max: 4, versus: true }, all = { max: 4 };
  assert.deepEqual([1, 2, 3, 4].map(n => B.range(vs, n)), [[1, 2, 3], [0, 1, 2], [0, 1], [0]]); assert.deepEqual([1, 2, 3, 4].map(n => B.range(all, n)), [[0, 1, 2, 3], [0, 1, 2], [0, 1], [0]]); assert.deepEqual([1, 2, 3, 4].map(n => B.usual(vs, n)), [1, 0, 1, 0]); assert.equal(B.usual(all, 1), 0);
  const P = [...'abcdefgh'].map(color => ({ color })), one = [{ look: 1, id: 1 }], b = B.makeBots(3, 'easy', P, one); assert.equal(new Set([...b.map(q => q.look), 1]).size, 4); assert.equal(new Set(b.map(q => q.name)).size, 3); assert.ok(b.every(q => q.color));
  assert.deepEqual([1, 2, 3].map(k => B.teams(one, b.slice(0, k)).map(t => t.length)), [[1, 1], [1, 2], [2, 2]]); assert.deepEqual(B.teams([1, 2, 3], b.slice(0, 1)).map(t => t.length), [2, 2]);
});
test('bots: stronger ones bowl, shoot and tilt better, and every maze gets finished', async () => {
  const B = await import('../public/handset/js/bots.js'), bowls = {}, maze = {}, shots = {};
  for (const l of ['easy', 'medium', 'hard']) {
    let sum = 0; for (let i = 0; i < 40; i++) { const r = seeded(i + 5), a = new Lane({ rand: r }), s = new Sheet(3); while (!s.over) { const before = a.pins.filter(p => !p.gone).length; a.roll(B.bowl(l, a.pins, r)); while (a.state === 'roll') a.step(.05); const left = a.pins.filter(p => !p.gone).length, over = s.add(before - left); if (over || s.standing === 10) a.rack(); } sum += s.total; } bowls[l] = sum / 40;
    let t = 0, n = 0; for (let seed = 1; seed < 7; seed++) for (let k = 0; k < 5; k++) { const m = build(k, seed), b = new Marble(m), mind = {}; let u = 0; while (!b.done && u < 240) { u += 1 / 60; const a = B.tilt(mind, b, m, l); b.step(1 / 60, a.x, a.y); } assert.ok(b.done, `${l} stuck on ${k}/${seed}`); t += u; n++; } maze[l] = t / n;
    const r = seeded(9), p = { bot: l, input: { x: 0, y: 0 } }, mind = {}; let hits = 0, all = 0; const things = [{ o: 1, x: -.5, y: .2, r: .05, pts: 10, v: .2 }, { o: 2, x: .4, y: -.3, r: .05, pts: 10, v: -.25 }, { o: 3, x: 0, y: 0, r: .07, pts: -30, v: 0 }]; for (let i = 0; i < 3600; i++) { for (const q of things) { q.x += q.v / 60; if (Math.abs(q.x) > .8) q.v *= -1; } if (B.hunt(mind, p, things, 1 / 60, r)) { all++; if (things.some(q => q.pts > 0 && Math.hypot(q.x - p.input.x, q.y - p.input.y) < q.r * 1.2)) hits++; } } shots[l] = [all, hits];
  } console.log('     three frames', bowls, 'maze seconds', maze, 'shots and hits a minute', shots); assert.ok(bowls.easy < bowls.medium && bowls.medium < bowls.hard); assert.ok(maze.easy > maze.medium && maze.medium > maze.hard); assert.ok(shots.easy[1] < shots.medium[1] && shots.medium[1] < shots.hard[1]); assert.ok(shots.easy[1] > 8);
});
test('bots: in doubles partners take turns, and every match ends', () => {
  for (let k = 0; k < 12; k++) { const g = new Pong({ sides: k % 2 ? [['hard', 'hard'], ['easy', 'easy']] : [['medium'], ['medium', 'medium']], rand: seeded(k) }), last = [null, null]; while (!g.over && g.t < 2500) for (const e of g.step(.02)) if (e.k === 'hit' || e.k === 'served') { if (g.sides[e.side].length > 1 && last[e.side] !== null) assert.notEqual(e.i, last[e.side]); last[e.side] = e.i; } assert.ok(g.over); }
  const g = new Pong({ sides: [[null, null], [null]], rand: seeded(1) }); g.swing(0, { power: .4 }); assert.deepEqual(g.up, [1, 0]);
});

// ---- fruit slice ----
test('fruit: every cut keeps exactly the same amount of fruit, again and again', () => {
  const r = seeded(4); for (const [id, f] of Object.entries(FRUIT)) { let bits = [solid(f.k)]; const whole = measure(bits[0]).v; assert.ok(whole > 0, id); for (let n = 0; n < 4; n++) { bits = bits.flatMap(b => { const a = r() * 6.28, z = r() * 1.6 - .8, m = Math.sqrt(1 - z * z), dir = [Math.cos(a) * m, Math.sin(a) * m, z], c = measure(b).at; return slice(b, dir, dir[0] * c[0] + dir[1] * c[1] + dir[2] * c[2]).filter(Boolean); }); const sum = bits.reduce((s, b) => s + measure(b).v, 0); assert.ok(Math.abs(sum - whole) < whole * 1e-4, `${id} after ${n + 1} rounds: ${sum} of ${whole}`); } assert.equal(bits.length, 16, id); }
});
const chopping = (o, level, seed) => { const g = new Slicer({ ...o, rand: seeded(seed) }), m = {}; let end = null; for (let i = 0; i < 60 * 600 && !end; i++) { chop(m, g, 0, level, 1 / 60); for (const e of g.step(1 / 60)) if (e.k === 'over') end = e; } assert.ok(end, `never ended: ${JSON.stringify(o)}`); return { g, end }; };
test('fruit: all levels end, and each one can be cleared', () => { const left = []; for (let l = 1; l <= LEVELS.length; l++) { let won = false; for (let s = 0; s < 40 && !won; s++) { const { end } = chopping({ mode: 'levels', level: l }, 'hard', s * 31 + l); won = end.won; if (won) assert.ok(end.stars >= 1 && end.stars <= 3); } if (!won) left.push(l); } assert.deepEqual(left, [], 'never cleared'); });
test('fruit: stronger bots score more, and standing still loses', () => {
  const mean = l => { let s = 0; for (let k = 0; k < 6; k++) s += chopping({ mode: 'time' }, l, k + 5).g.blades[0].pts; return s / 6; }, [e, m, h] = ['easy', 'medium', 'hard'].map(mean); console.log('     a minute of slicing', [e, m, h].map(Math.round)); assert.ok(e < m && m < h);
  const g = new Slicer({ mode: 'endless', rand: seeded(2) }); let end; for (let i = 0; i < 60 * 300 && !end; i++) for (const q of g.step(1 / 60)) if (q.k === 'over') end = q; assert.ok(end, 'missing every fruit ends it');
});
test('fruit: a slow blade cuts nothing, a fast one cuts, a bomb costs a life', () => {
  const swipe = (kind, secs) => { const g = new Slicer({ mode: 'endless', rand: seeded(3) }); g.toss = () => {}; const o = g.throwOne(kind); o.x = 0; o.y = 0; o.vx = o.vy = 0; g.g = 0; const got = [], n = Math.round(secs * 120), lives = g.lives; for (let i = 0; i <= n; i++) { g.blade(0, -2 + 4 * i / n, 0, 1 / 120, true); got.push(...g.step(1 / 120).map(e => e.k)); } return { got, lost: lives - g.lives }; };
  assert.ok(!swipe('orange', 4).got.includes('cut')); assert.ok(swipe('orange', .15).got.includes('cut')); const b = swipe('bomb', .15); assert.ok(b.got.includes('bomb')); assert.equal(b.lost, 1);
});
test('fruit: crumbs are never cut, even by two blades in the same instant', () => {
  let crumbs = 0; for (let s = 0; s < 6; s++) { const g = new Slicer({ mode: 'time', players: 4, rand: seeded(s) }), minds = [{}, {}, {}, {}], cut = g.strike.bind(g); g.strike = (b, i, o, ...r) => { assert.ok(!o.dust, 'cut a crumb'); assert.ok(o.whole || o.age > 0, 'cut a piece that was only just made'); cut(b, i, o, ...r); }; for (let i = 0; i < 60 * 80 && !g.over; i++) { minds.forEach((m, k) => chop(m, g, k, 'hard', 1 / 60)); g.step(1 / 60); crumbs += g.items.filter(o => o.dust).length; } } assert.ok(crumbs > 20, 'there were crumbs to miss');
});

// ---- carpet rally ----
test('rally: tracks close up and never run into themselves', () => { for (const d of TRACKS) { const T = new Track(d); let gap = 1e9; T.p.forEach((p, i) => { for (let j = i + 1; j < T.n; j++) { const o = T.p[j]; if (Math.min(T.ahead(p.s, o.s), T.ahead(o.s, p.s)) > T.w * 1.9 && Math.abs(p.y - o.y) < 2.3) gap = Math.min(gap, Math.hypot(p.x - o.x, p.z - o.z) - T.w); } }); assert.ok(gap > 0, `${d.id} overlaps by ${gap}`); const a = T.p[0], z = T.p[T.n - 1]; assert.ok(Math.hypot(a.x - z.x, a.z - z.z) < T.gap * 1.5, d.id); } });
const drive = (d, o, hands) => { const g = new Race({ track: new Track(d), ...o }); g.go = true; const seen = {}; let over = null; for (let i = 0; i < 60 * 400 && !over; i++) { hands?.(g); for (const e of g.step(1 / 60)) { seen[e.k] = (seen[e.k] || 0) + 1; if (e.k === 'over') over = e; } } assert.ok(over, `${d.id} never ended`); return { g, seen, over }; };
test('rally: eight cars finish every track, and stronger bots are faster', () => { for (const d of TRACKS) { const t = ['easy', 'medium', 'hard'].map(level => { drive(d, { cars: Array.from({ length: 8 }, () => ({ level })) }); return drive(d, { cars: [{ level }], tricks: false }).g.t; }); assert.ok(t[0] > t[1] && t[1] > t[2], `${d.id} ${t}`); } });
test('rally: one car goes out each lap until one is left', () => { const { over, seen } = drive(TRACKS[0], { cars: Array.from({ length: 5 }, () => ({ level: 'medium' })), mode: 'out' }); assert.equal(seen.out, 4); assert.equal(over.order.length, 5); assert.equal(new Set(over.order).size, 5); });
test('rally: with lots of help nobody gets stuck, and steering goes the right way', () => { for (const d of TRACKS) drive(d, { cars: [{}], help: 'full' }, g => g.drive(0, { steer: 0, gas: 1, brake: 0, boost: 0 })); const side = steer => { const g = new Race({ track: new Track(TRACKS[0]), cars: [{}], help: 'none' }); g.go = true; const h0 = g.cars[0].h; for (let i = 0; i < 40; i++) { g.drive(0, { steer: i > 15 ? steer : 0, gas: 1, brake: 0, boost: 0 }); g.step(1 / 60); } return g.cars[0].h - h0; }; const l = side(-.6), m = side(0), r = side(.6); assert.ok((r - m) * (l - m) < 0, 'left and right differ'); });

// ---- hockey ----
const play = (a, b, seed, secs = 400) => { const g = new Hockey({ mallets: [{ team: 0, level: a }, { team: 1, level: b }], rand: seeded(seed) }); for (let t = 0; t < secs && !g.over; t += 1 / 60) { g.step(1 / 60); for (const p of g.pucks) { assert.ok(Math.abs(p.y) <= T.W / 2 - T.puck + .002, 'puck left the table'); assert.ok(Math.abs(p.x) < T.L / 2 + .3); assert.ok(Number.isFinite(p.vx)); } } return g; };
test('hockey: bots finish games and better bots win', () => { const run = (a, b) => { let w = 0, len = 0, done = 0; for (let s = 0; s < 14; s++) { const g = play(a, b, s); w += g.score[1] > g.score[0]; len += g.t; done += g.over; } return { w, len: len / 14, done }; }; const x = run('easy', 'hard'), y = run('easy', 'medium'), z = run('medium', 'medium'); console.log('     hard beats easy', x.w, 'of 14; medium beats easy', y.w, '; medium v medium', z.w, 'games last', Math.round(x.len), Math.round(y.len), Math.round(z.len), 's'); assert.ok(x.w >= 12 && y.w >= 9); assert.ok(z.done >= 12); });
test('hockey: mallet stays in its half and drives the puck', () => { const g = new Hockey({ mallets: [{ team: 0 }, { team: 1 }], rand: seeded(1) }); g.wait = 0; g.pucks[0].x = -.4; g.aim(0, 2, 0); let sent = 0; for (let i = 0; i < 60; i++) for (const e of g.step(1 / 60)) if (e.k === 'hit' && e.m === 0) sent = Math.max(sent, g.pucks[0].vx); assert.ok(sent > 1, 'puck sent at ' + sent); assert.ok(g.mallets[0].x < 0); });
test('hockey: extra pucks and four players hold together', () => { const g = new Hockey({ mallets: [{ team: 0, level: 'hard' }, { team: 1, level: 'hard' }, { team: 0, level: 'hard' }, { team: 1, level: 'hard' }], pucks: 3, rand: seeded(5) }); for (let i = 0; i < 60 * 240 && !g.over; i++) g.step(1 / 60); assert.ok(g.score[0] + g.score[1] >= 7, 'goals ' + g.score); });

// ---- table tennis ----
test('tennis: every legal ball clears the net and lands on the far half', () => { const r = seeded(3); for (let i = 0; i < 4000; i++) { const g = new Pong({ rand: r }), side = i % 2; g.turn = side; const wildLift = r() * 2 - 1; g.send(side, { x: r() * 1.4 - .7, y: .06 + r() * .5, z: (side ? -1 : 1) * TT.reach }, r() * 1.6 - .8, r(), wildLift, false); const h = g.path[0]; assert.ok(Math.abs(h.b.x) <= TT.wide && Math.abs(h.b.z) <= TT.half); const u = -h.a.z / (h.b.z - h.a.z); assert.ok(at(h, h.t0 + u * h.len).y > TT.net, 'net'); assert.ok(g.window >= .17); assert.ok(g.hitAt - g.t > .25, 'time to react ' + (g.hitAt - g.t)); } });
test('tennis: timing decides the side, misses lose the point, swings out of turn do nothing', () => { const g = new Pong({ rand: seeded(2) }); assert.equal(g.swing(1, { power: .5 }), null); assert.ok(g.swing(0, { power: .5 }).serve); while (g.t < g.hitAt - .15) g.step(.005); const s = g.swing(1, { power: .4, age: 0 }); assert.ok(s.at < 0); assert.ok(g.shot.land.x > 0, 'side 1 early goes to its left, which is +x'); while (g.state === 'rally') g.step(.01); assert.deepEqual(g.score, [0, 1]); });
test('tennis: stronger bots win and points last', () => { const run = (a, b) => { let w = 0, r = 0, p = 0, T = 0; for (let s = 0; s < 24; s++) { const g = new Pong({ bots: [a, b], rand: seeded(s), first: s % 2 }); while (!g.over && g.t < 2000) for (const e of g.step(.02)) if (e.k === 'point') { r += e.rally; p++; } w += g.score[1] > g.score[0]; T += g.t; assert.ok(g.over); } return [w, (r / p).toFixed(1), Math.round(T / 24)]; }; const a = run('easy', 'hard'), b = run('medium', 'hard'), c = run('hard', 'hard'); console.log('     hard beats easy', a[0], 'of 24, medium', b[0], '; shots a point', a[1], b[1], c[1], '; seconds a game', a[2], b[2], c[2]); assert.ok(a[0] >= 17); });

// ---- bowling ----
const throwOne = (o, seed) => { const l = new Lane({ rand: seeded(seed) }); l.roll(o); let i = 0; while (l.state === 'roll' && i++ < 5000) l.step(1 / 60); assert.equal(l.state, 'done'); return 10 - l.pins.filter(p => !p.gone).length; };
test('bowling: pockets strike, gutters score nothing', () => {
  const many = (f, k = 80) => { let sum = 0, x = 0; for (let i = 0; i < k; i++) { const r = throwOne(f(i), i + 1); sum += r; x += r === 10; } return [+(sum / k).toFixed(1), Math.round(x / k * 100)]; };
  const rows = { straight: many(() => ({ power: .5, aim: 0, spin: 0 })), pocket: many(() => ({ power: .55, aim: .1, spin: 0 })), hook: many(() => ({ power: .5, aim: .32, spin: -.3 })), casual: many(i => { const r = seeded(i + 900); return { power: .2 + r() * .7, aim: (r() + r() - 1) * .55, spin: (r() - .5) * .4 }; }, 200), soft: many(() => ({ power: 0, aim: 0, spin: 0 })), wide: many(() => ({ power: .5, aim: 1, spin: 0 })) };
  console.log('     average pins and strike %:', Object.entries(rows).map(([k, v]) => k + ' ' + v.join('/')).join(', ')); assert.equal(rows.wide[0], 0); assert.ok(rows.straight[0] > 7); assert.ok(rows.casual[0] > 5.5 && rows.casual[0] < 9); assert.ok(rows.pocket[1] >= 35 && rows.pocket[1] <= 85);
});
test('bowling: the score sheet', () => { const s = (rolls, n = 10) => { const x = new Sheet(n); for (const r of rolls) x.add(r); return x; }; assert.equal(s(Array(12).fill(10)).total, 300); assert.ok(s(Array(12).fill(10)).over); assert.equal(s(Array(21).fill(5)).total, 150); assert.equal(s([10, 3, 4], 3).totals().join(), '17,24'); assert.equal(s([10, 3], 3).totals()[0], null); assert.deepEqual(s([10, 10, 3, 7], 2).marks(1), ['X', '3', '/']); assert.ok(s([1, 2, 3, 4], 2).over); assert.equal(s([10, 10], 2).standing, 10); assert.equal(s([10, 6], 2).standing, 4); });

// ---- maze ----
test('maze: every board can be solved without touching a hole', () => {
  let tight = 0; for (let seed = 0; seed < 60; seed++) for (let l = 0; l < SIZES.length; l++) {
    const m = build(l, seed), G = 16, W = m.w * G, H = m.h * G, ok = (i, j) => { const x = (i + .5) / G, y = (j + .5) / G; return m.holes.every(h => Math.hypot(h.x - x, h.y - y) > M.hole * .82 + .04) && m.walls.every(w => Math.hypot(x - Math.max(w.x0, Math.min(x, w.x1)), y - Math.max(w.y0, Math.min(y, w.y1))) > M.ball * .99); };
    const seen = new Uint8Array(W * H), q = [[G / 2, G / 2]]; let won = false; seen[(G / 2) * W + G / 2] = 1; while (q.length) { const [i, j] = q.pop(); if (Math.hypot((i + .5) / G - m.cup.x, (j + .5) / G - m.cup.y) < .25) { won = true; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x] || !ok(x, y)) continue; seen[y * W + x] = 1; q.push([x, y]); } } assert.ok(won, `level ${l} seed ${seed}`); tight += m.holes.length;
  } console.log('     holes a board on average', (tight / 300).toFixed(1));
});
test('maze: a careful player can finish, walls hold', () => {
  let time = 0, falls = 0, c = 0; for (let seed = 1; seed < 9; seed++) for (let l = 0; l < 5; l++) { const m = build(l, seed), b = new Marble(m); let t = 0; const pts = m.path.map(i => ({ x: i % m.w + .5, y: Math.floor(i / m.w) + .5 })); let k = 0; while (!b.done && t < 180) { t += 1 / 60; if (b.into) k = 0; while (k < pts.length - 1 && Math.hypot(pts[k].x - b.x, pts[k].y - b.y) < .2) k++; const e = b.step(1 / 60, (pts[k].x - b.x) * 1.4 - b.vx * .5, (pts[k].y - b.y) * 1.4 - b.vy * .5); assert.ok(b.x > 0 && b.y > 0 && b.x < m.w && b.y < m.h); void e; } assert.ok(b.done, `stuck on level ${l} seed ${seed}`); time += t; falls += b.falls; c++; } console.log('     seconds a board', (time / c).toFixed(1), 'falls', falls);
});

// ---- the save ----
test('save: levels, records, the book of fish, and two devices', async () => {
  const { checkSave, openDevice } = await import('./save-check.mjs'), file = '../public/handset/js/save.js', KEY = 'handset-v1';
  const { KINDS, RECORDS, TOTAL, clean, isLow, siteLevel } = await import(file);
  await checkSave({
    file, slug: 'handset', check, counters: false,
    play: (d, i) => { d.best['pong.rally'] = i ? 31 : 12; d.best['race.rug'] = i ? 61.25 : 58.4; if (i) d.best['maze.3'] = 40.5; d.book[KINDS[i]] = 2 + i; d.book[KINDS[2]] = i ? 1.25 : 3.5; },
    all: (d) => { for (const id of RECORDS) d.best[id] = isLow(id) ? 12.34 : 9999; for (const id of KINDS) d.book[id] = 88.25; for (let n = 1; n <= TOTAL; n++) d.stars[n] = 3; },
    same: (raw) => { const d = structuredClone(raw); clean(d); const sorted = (o) => Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)); return [sorted(d.best), sorted(d.book)]; },
  });
  const { mergeSave, sanitizeSave } = await import('../backend/src/lib/game-save.js'), a = await openDevice(file), b = await openDevice(file);
  a.d.best['race.rug'] = 58.4; a.d.best['pong.rally'] = 12; b.d.best['race.rug'] = 61.25; b.d.best['pong.rally'] = 31; a.absorb(mergeSave(sanitizeSave(a.form()), sanitizeSave(b.form())));
  assert.deepEqual([a.d.best['race.rug'], a.d.best['pong.rally']], [58.4, 31], 'the faster time and the longer rally win');
  // The numbers the site counts: they never change.
  assert.deepEqual([TOTAL, LEVELS.length, CHASES.length, RIVALS.length], [66, 30, 24, 12]);
  assert.deepEqual([siteLevel('fruit', 1), siteLevel('fruit', 30), siteLevel('gully', 1), siteLevel('gully', 24), siteLevel('duel', 1), siteLevel('duel', 12), siteLevel('duel', 13), siteLevel('fruit', 0), siteLevel('race', 1)], [1, 30, 31, 54, 55, 66, 0, 0, 0]);
  // The games' own short names, over the one save the site knows.
  const own = new Map(), put = globalThis.localStorage;
  globalThis.localStorage = { getItem: (k) => own.get(k) ?? null, setItem: (k, v) => own.set(k, String(v)) };
  const { store } = await import(`${file}?short`);
  store.set('gully.stars', { 1: 2, 2: 3 }); store.set('duel.stars', { 1: 1 }); store.set('best.maze.3', 40.5); store.set('best.nonsense', 5); store.set('opts.pong', { to: 7 });
  const kept = JSON.parse(own.get(KEY)); globalThis.localStorage = put;
  assert.deepEqual([kept.stars, kept.best, kept.opts, kept.unlocked], [{ 31: 2, 32: 3, 55: 1 }, { 'maze.3': 40.5 }, { pong: { to: 7 } }, 66]);
  assert.deepEqual([store.get('gully.open'), store.get('fruit.open'), store.get('duel.open'), store.get('duel.stars'), store.get('best.maze.3')], [3, 1, 2, { 1: 1 }, 40.5]);
});
test('texts: the numbers on the site are right', () => {
  assert.deepEqual([TRACKS.length, WATERS.length, WATERS.flatMap((w) => w.kinds).filter((k) => !k.junk).length], [6, 3, 24]);
});

/** What takes long goes first, and nothing in one part needs another. */
const PARTS = [['fruit'], ['duel', 'bowling', 'save', 'texts'], ['rally', 'cricket', 'maze'], ['bots', 'tennis', 'hockey', 'fishing', 'motion', 'phone test']];
const group = (t) => t.name.split(':')[0], lost = tests.filter((t) => !PARTS.flat().includes(group(t)));
if (lost.length) throw new Error(`In no part: ${lost.map((t) => t.name)}`);
await runParts(import.meta.url, PARTS.map((names) => async () => {
  for (const t of tests.filter((t) => names.includes(group(t)) && (!only || t.name.includes(only)))) { const t0 = Date.now(); try { await t.run(); check(t.name, true, process.env.TIMES ? `${Date.now() - t0} ms` : ''); } catch (e) { check(t.name, false, e.stack || e); } }
}));
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log('\nPASS  handset');
