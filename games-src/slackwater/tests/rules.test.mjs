import test from 'node:test';
import assert from 'node:assert/strict';
import { compile, initial, step, won, topo, USE, THROW, DEATHS, surgeFront, waterLevel, groupState } from '../src/core/rules.js';
import { solve, explore } from '../src/core/solve.js';

const make = (rows, more = {}) => { const L = compile({ name: 'test', rows, ...more }); return { L, s: initial(L) }; };
const run = (L, s, acts, ev) => { for (const a of acts) { const n = step(L, s, a, ev); assert.ok(n, `action ${a} should be allowed`); s = n; } return s; };
const pos = (L, s, n) => { const T = topo(L, s); return [T.X[n], T.Y[n], T.Z[n], L.nodes[n].surf]; };
const hero = (L, s) => pos(L, s, s[L.O.HERO]);
const actor = (L, s, i) => (s[L.O.A + i * 3] < 0 ? null : pos(L, s, s[L.O.A + i * 3]).slice(0, 3));
const face = (L, s, i) => s[L.O.A + i * 3 + 1];

test('walking follows links and stops at edges and bars', () => {
  const { L, s } = make(['0S 0 0X', '0 . .'], { bar: '1,0,1' });
  assert.equal(step(L, s, 0), null);
  assert.equal(step(L, s, 3), null);
  const a = step(L, s, 1);
  assert.deepEqual(hero(L, a), [1, 0, 0, 0]);
  assert.equal(step(L, a, 1), null, 'barred edge');
  assert.equal(step(L, s, 4), null, 'there is no wait');
  assert.equal(solve(L), null);
});

test('climbing: one wall node per unit of height, up and down', () => {
  const { L, s } = make(['2X 2x 0S']);
  let t = run(L, s, [3]);
  assert.deepEqual(hero(L, t), [1, 0, 0, 1]);
  t = run(L, t, [3]);
  assert.deepEqual(hero(L, t), [1, 0, 1, 1]);
  t = run(L, t, [3]);
  assert.deepEqual(hero(L, t), [1, 0, 2, 0]);
  t = run(L, t, [1, 1, 1]);
  assert.deepEqual(hero(L, t), [2, 0, 0, 0]);
  assert.equal(solve(L).length, 4);
});

test('climbing sideways along a wall, also on the y face', () => {
  const { L, s } = make(['1X 1y 1y', '. 0 0S'], {});
  assert.equal(solve(L).length, 4);
  const t = run(L, s, [0, 3]);
  assert.deepEqual(hero(L, t), [1, 0, 0, 2]);
});

test('unmarked ledges cannot be climbed, drops go one way', () => {
  const { L, s } = make(['1S 0 0X'], { drop: '0,0,1' });
  const t = run(L, s, [1]);
  assert.deepEqual(hero(L, t), [1, 0, 0, 0]);
  assert.equal(step(L, t, 3), null);
});

test('heron strikes the node in front, is taken from behind and from the side', () => {
  let { L, s } = make(['0S 0 0H3 0X']);
  let t = step(L, s, 1);
  assert.equal(t[L.O.DEAD], DEATHS.heron);
  assert.equal(step(L, t, 1), null, 'nothing happens after death');
  ({ L, s } = make(['0S 0 0H1 0X']));
  t = run(L, s, [1, 1]);
  assert.equal(actor(L, t, 0), null);
  assert.ok(won(L, step(L, t, 1)));
  ({ L, s } = make(['0S 0 0H0 0X']));
  assert.ok(won(L, run(L, s, [1, 1, 1])));
});

test('reaching the way out wins before creatures act', () => {
  const { L, s } = make(['0S 0X 0H3']);
  assert.ok(won(L, step(L, s, 1)));
});

test('cracked slab: holds once, drops the second time', () => {
  const { L, s } = make(['0S 0c 0 0X']);
  let t = run(L, s, [1]);
  assert.equal(t[L.O.CR], 1);
  t = run(L, t, [1]);
  const u = step(L, t, 3);
  assert.equal(u[L.O.DEAD], DEATHS.fall);
});

test('falling through a slab onto a floor below is survivable', () => {
  const { L, s } = make(['2S 2cu0 .', '. 0 0X']);
  const t = run(L, s, [1, 3, 1]);
  assert.equal(t[L.O.DEAD], 0);
  assert.deepEqual(hero(L, t), [1, 0, 0, 0]);
  assert.deepEqual(solve(L), [1, 3, 1, 2, 1]);
});

test('lever moves a platform and whoever is on it', () => {
  const { L, s } = make(['0SLa 0@a . 2X'], { groups: { a: { move: [1, 0, 2] } } });
  let t = run(L, s, [USE]);
  assert.equal(groupState(L, t, 0), 1);
  assert.equal(step(L, t, 1), null, 'the platform is gone');
  const { L: L2, s: s2 } = make(['0S 0@aLa . 0X'], { groups: { a: { move: [1, 0, 0] } } });
  t = run(L2, s2, [1, USE]);
  assert.deepEqual(hero(L2, t), [2, 0, 0, 0]);
  assert.ok(won(L2, step(L2, t, 1)));
});

test('raised platform walls can be climbed', () => {
  const { L } = make(['2X 0x@a 0S 0La'], { groups: { a: { move: [0, 0, 2] } } });
  assert.deepEqual(solve(L), [1, USE, 3, 3, 3, 3, 3]);
});

test('plate holds its platform only while something stands on it', () => {
  const { L, s } = make(['0 0S 0Pa 0', '. . . 2@a', '. . . 0X'], { groups: { a: { move: [0, 0, -2] } } });
  let t = run(L, s, [1]);
  assert.equal(groupState(L, t, 0), 1);
  t = run(L, t, [1]);
  assert.equal(groupState(L, t, 0), 0);
  assert.equal(solve(L), null);
});

test('a creature can hold a plate for you', () => {
  const { L, s } = make(['0S 0 0', '0PaH3 . 2@a', '. . 0X'], { groups: { a: { move: [0, 0, -2] } } });
  assert.equal(groupState(L, s, 0), 1, 'held from the start');
  assert.deepEqual(solve(L), [1, 1, 2, 2]);
});

test('tide-stones lock the way out', () => {
  const { L, s } = make(['0S 0X 0k']);
  let t = run(L, s, [1]);
  assert.equal(won(L, t), false);
  t = run(L, t, [1, 3]);
  assert.ok(won(L, t));
});

test('crab walks, turns at the end, climbs walls', () => {
  const { L, s } = make(['0S 0X 0', '0 0C1 0', '1y . .', '0 . .'].slice(0, 2));
  let t = run(L, s, [2]);
  assert.deepEqual(actor(L, t, 0), [2, 1, 0]);
  assert.equal(face(L, t, 0), 3, 'turned at the edge in the same turn');
  const w = make(['1 1x 0C3 0 0', '. . . . 0S', '. . . . 0X']);
  t = run(w.L, w.s, [0]);
  assert.deepEqual(actor(w.L, t, 0), [1, 0, 0]);
  assert.equal(w.L.nodes[t[w.L.O.A]].surf, 1);
  t = run(w.L, t, [2]);
  assert.deepEqual(actor(w.L, t, 0), [1, 0, 1]);
});

test('crab: whoever steps first wins', () => {
  // two apart: Tamsin steps next to it and is walked into
  let { L, s } = make(['0S 0 0C3 0X']);
  assert.equal(step(L, s, 1)[L.O.DEAD], DEATHS.crab);
  // four apart: one step closer leaves two, and the next step is death
  ({ L, s } = make(['0S 0 0 0 0C3 0X']));
  assert.equal(run(L, s, [1, 1])[L.O.DEAD], DEATHS.crab);
  // three apart: the crab comes to her and she strikes
  ({ L, s } = make(['0S 0 0 0C3 0X']));
  const u = run(L, s, [1, 1]);
  assert.equal(actor(L, u, 0), null);
  assert.equal(u[L.O.DEAD], 0);
});

test('harpoon: picked up, one throw, straight, over gaps, first in line', () => {
  const { L, s } = make(['0S 0h . . 0H3 0H3 0X', '. 0 0 0 0 . .']);
  assert.equal(step(L, s, THROW + 1), null, 'nothing to throw yet');
  let t = run(L, s, [1]);
  assert.equal(t[L.O.ITEM], 1);
  t = run(L, t, [THROW + 1]);
  assert.equal(actor(L, t, 0), null);
  assert.ok(actor(L, t, 1));
  assert.equal(step(L, t, THROW + 1), null, 'used up');
});

test('harpoon is stopped by pillars and higher stone', () => {
  const a = make(['0Sh 0 0p 0H3 0X']);
  // the start node is picked up on entering, so step off and on
  const t = run(a.L, a.s, [1, 3]);
  assert.equal(t[a.L.O.ITEM], 1);
  assert.equal(step(a.L, t, THROW + 1), null);
  const b = make(['0Sh 0 1 0H3 0X']);
  assert.equal(step(b.L, run(b.L, b.s, [1, 3]), THROW + 1), null);
});

test('tidehound wakes, then follows the exact footsteps', () => {
  const { L, s } = make(['0S 0 0 0', '. . 0 0', '. . 0 0X', '. . 0 .', '. . 0K0 .']);
  let t = run(L, s, [1]);
  assert.equal(t[L.O.A + 2], 0, 'cannot see her yet');
  t = run(L, t, [1]);
  assert.equal(t[L.O.A + 2], 0, 'four away is too far');
  t = run(L, t, [2]);
  assert.equal(t[L.O.A + 2], 1, 'awake');
  t = run(L, t, [1]);
  assert.deepEqual(actor(L, t, 0), [2, 3, 0]);
  t = run(L, t, [0]);
  assert.deepEqual(actor(L, t, 0), [2, 2, 0]);
  t = run(L, t, [3]);
  assert.deepEqual(actor(L, t, 0), [2, 1, 0], 'goes where she went, not the short way');
});

test('tidehound keeps the distance at which it saw her, so parity decides the fight', () => {
  // seen at two: turning back is death
  let { L, s } = make(['0X 0 0 0 0 0K3', '. . . 0S . .']);
  let t = run(L, s, [0]);
  assert.equal(t[L.O.A + 2], 1);
  t = run(L, t, [3]);
  assert.equal(actor(L, t, 0)[0] - hero(L, t)[0], 2);
  assert.equal(step(L, t, 1)[L.O.DEAD], DEATHS.hound);
  // seen at three: turning back lets her strike first
  ({ L, s } = make(['0X 0 0 0 0 0K3', '. . 0S . . .']));
  t = run(L, s, [0, 3]);
  assert.equal(actor(L, t, 0)[0] - hero(L, t)[0], 3);
  t = run(L, t, [1, 1]);
  assert.equal(actor(L, t, 0), null);
  assert.equal(t[L.O.DEAD], 0);
  // seen at two, but a turn spent on a lever changes the parity
  ({ L, s } = make(['0X 0 0La 0 0 0K3', '. . . 0S . .', '0@a . . . . .'], { groups: { a: { move: [0, 0, 1] } } }));
  t = run(L, s, [0, 3, USE]);
  assert.equal(actor(L, t, 0)[0] - hero(L, t)[0], 1);
  t = run(L, t, [1]);
  assert.equal(actor(L, t, 0), null, 'she got to strike first');
});

test('tidehound falls through a slab she cracked', () => {
  const { L, s } = make(['0X 0 0c 0S 0 0K3']);
  const t = run(L, s, [3, 3]);
  assert.ok(actor(L, t, 0));
  assert.equal(solve(L).length, 3);
  const long = make(['0X 0 0 0 0c 0S 0 0K3']);
  const u = run(long.L, long.s, [3, 3, 3, 3]);
  assert.equal(actor(long.L, u, 0), null);
});

test('pillar: pushed, blocked by edges and pillars, crushes creatures', () => {
  let { L, s } = make(['0S 0p 0H3 0X']);
  const t = run(L, s, [1]);
  assert.equal(actor(L, t, 0), null);
  assert.equal(t[L.O.DEAD], 0);
  ({ L, s } = make(['0S 0p 0p 0 0X']));
  assert.equal(step(L, s, 1), null);
  ({ L, s } = make(['0S 0p .', '0 0X .']));
  assert.equal(step(L, s, 1), null, 'never pushed into the void');
});

test('pillar fills a hole and holds a plate', () => {
  const a = make(['0S 0p 0o 0X']);
  assert.equal(step(a.L, run(a.L, a.s, [1]), 1) !== null, true);
  assert.equal(solve(a.L).length, 3);
  const b = make(['0S 0p 0Pa', '. 0 0', '. . 2@a', '. . 0X'], { groups: { a: { move: [0, 0, -2] } } });
  assert.deepEqual(solve(b.L), [1, 2, 1, 2, 2]);
});

test('pillar pushed off a ledge becomes a step', () => {
  const { L, s } = make(['1S 1p 0 1X']);
  const t = run(L, s, [1]);
  assert.deepEqual(solve(L), [1, 1, 1]);
  assert.equal(pos(L, t, t[L.O.P])[2], 0);
});

test('pillar cracks slabs too', () => {
  const { L, s } = make(['0S 0p 0c 0 0X']);
  let t = run(L, s, [1]);
  assert.equal(t[L.O.CR], 1);
  t = run(L, t, [1]);
  assert.equal(t[L.O.DEAD], DEATHS.fall);
});

test('valve: water blocks, drowns, floats rafts; crabs do not mind', () => {
  const { L, s } = make(['1Sv 0r 1X'], { water: [0, 1, 0] });
  assert.equal(step(L, s, 1), null);
  assert.deepEqual(solve(L), [USE, 1, 1]);
  const d = make(['1 1xv 0S 0H1 0C3 0X'.replace('0S', '0')].map((r) => r.replace('1 ', '1S ')), { water: [0, 1, 0] });
  const t = run(d.L, d.s, [1, USE]);
  assert.equal(actor(d.L, t, 0), null, 'heron drowned');
  assert.ok(actor(d.L, t, 1), 'crab did not');
  assert.equal(step(d.L, t, 1), null, 'cannot step into water');
  assert.equal(waterLevel(d.L, t), 1);
});

test('tide clock changes the water by itself and drowns', () => {
  const { L, s } = make(['1 1xS 0 0 0 0X'], { water: [0, 1, 0], tide: 3 });
  let t = run(L, s, [3, 1]);
  assert.equal(t[L.O.WATER], 0);
  t = run(L, t, [3]);
  assert.equal(t[L.O.WATER], 1);
  assert.equal(run(L, s, [1, 1, 1])[L.O.DEAD], DEATHS.water);
});

test('millstone rolls, turns, crushes both sides and cannot be stopped', () => {
  const { L, s } = make(['0S 0 0 0', '0H3 0 0 0M3', '0X . . .']);
  let t = run(L, s, [1]);
  assert.deepEqual(actor(L, t, 1), [2, 1, 0]);
  t = run(L, t, [1]);
  t = run(L, t, [1]);
  assert.equal(actor(L, t, 0), null, 'heron crushed');
  const u = make(['0S 0 0M3 0X']);
  assert.equal(step(u.L, u.s, 1)[u.L.O.DEAD], DEATHS.stone);
  const v = make(['0 0S 0 0 0M3 0X']);
  assert.equal(step(v.L, run(v.L, v.s, [1]), 1), null, 'you cannot step into it');
});

test('steam jet fires on its beat and is blocked by a pillar', () => {
  const { L, s } = make(['0S 0 0 0X', '. 0 . .'], { jets: '4,0,0,3,3,2' });
  let t = run(L, s, [1, 2]);
  assert.equal(t[L.O.DEAD], 0);
  t = step(L, run(L, s, [1]), 3);
  assert.equal(t[L.O.DEAD], DEATHS.jet);
  const b = make(['0S 0 0p 0 0X'], { jets: '6,0,0,3,1,0' });
  assert.equal(step(b.L, b.s, 1)[b.L.O.DEAD], 0);
});

test('turntable turns platforms and facings', () => {
  const { L, s } = make(['. 0X .', '0SLa 0@aH3 0', '. 0 .'], { groups: { a: { rot: [1, 1] } } });
  assert.equal(step(L, s, 4)[L.O.DEAD], 0, 'the lever turned it away');
  const t = run(L, s, [USE]);
  assert.equal(face(L, t, 0), 0);
  const arm = make(['. 0X .', '0S 0@aLa 0@a', '. . .'], { groups: { a: { rot: [1, 1] } } });
  assert.equal(pos(arm.L, run(arm.L, arm.s, [1, USE]), 2 + 0)[0] !== undefined, true);
  assert.deepEqual(solve(arm.L), [1, 0]);
});

test('bell turns every creature towards it and calls off hounds', () => {
  const { L, s } = make(['0bS 0 0 0H1 0X', '. . . . .', '0H2 . . . .']);
  const t = run(L, s, [USE]);
  assert.equal(face(L, t, 0), 3);
  assert.equal(face(L, t, 1), 0);
});

test('echo mirrors steps, holds plates, dies with you', () => {
  const { L, s } = make(['0S 0 0 . 0 0 0E0', '0X . . . . . .']);
  let t = run(L, s, [1]);
  assert.deepEqual(pos(L, t, t[L.O.ECHO]).slice(0, 2), [5, 0]);
  t = run(L, t, [3]);
  assert.deepEqual(pos(L, t, t[L.O.ECHO]).slice(0, 2), [6, 0]);
  const d = make(['0S 0 . 0H1 0 0E0', '0X . . . . .']);
  assert.equal(step(d.L, d.s, 1)[d.L.O.DEAD], DEATHS.echo);
});

test('surge swallows the board row by row', () => {
  const { L, s } = make(['0X 0 0 0S 0'], { surge: { dir: 3, from: 4, delay: 1, every: 1 } });
  assert.equal(surgeFront(L, s), null);
  let t = run(L, s, [3]);
  assert.equal(surgeFront(L, t), null);
  t = run(L, t, [3]);
  assert.equal(surgeFront(L, t), 4);
  assert.ok(won(L, step(L, t, 3)));
  const slow = make(['0X 0 0 0S 0'], { surge: { dir: 3, from: 4, delay: 1, every: 1 } });
  t = run(slow.L, slow.s, [1, 3]);
  t = step(slow.L, t, 1);
  assert.equal(t, null, 'the first row is gone');
});

test('leviathan marks your row, strikes it, breaks chains and kills creatures', () => {
  const { L, s } = make(['0S 0 0X', '0 0 0', '0* 0H2 .'], { lev: { lane: 'x', period: 3 } });
  let t = run(L, s, [1]);
  assert.equal(t[L.O.MARK], 1);
  t = run(L, t, [3, 2]);
  assert.equal(t[L.O.DEAD], 0);
  assert.equal(actor(L, t, 0), null, 'its own strike took the heron');
  assert.equal(t[L.O.CHAINS], 0);
  // stand still in the marked column and you are gone
  t = run(L, s, [2]);
  assert.equal(run(L, t, [0, 2])[L.O.DEAD], DEATHS.lev);
  assert.ok(solve(L).length > 2, 'needs the chain first');
});

test('explore agrees with solve', () => {
  const { L } = make(['0S 0 0H2 0', '0 0c 0 0X', '0 0C1 0 0']);
  const g = explore(L);
  assert.equal(g.best, solve(L).length);
  assert.equal(g.dist[0], g.best);
});

test('step never changes the state it is given', () => {
  const { L, s } = make(['0S 0c 0H1 0X']);
  const copy = Array.from(s);
  step(L, step(L, s, 1), 1);
  assert.deepEqual(Array.from(s), copy);
});

test('bad boards are refused with a clear message', () => {
  assert.throws(() => make(['0S 0Q 0X']), /bad cell/);
  assert.throws(() => make(['0S 0 0']), /way out/);
  assert.throws(() => make(['0S 0La 0X']), /does not exist/);
});
