// Checks the Carrom physics and rules, then lets the bot levels play each other: every board has to end, the stronger
// levels have to win more, and the Adaptive bot has to keep boards close against players of any strength.
//   node scripts/check-carrom.mjs          (add a number to play that many boards per match, 24 by default, 0 for none)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/carrom/engine.js");
const BOARDS = process.argv[2] === undefined ? 24 : Number(process.argv[2]);

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const near = (a, b, eps, what) => assert.ok(Math.abs(a - b) < eps, `${what}: ${a} should be ${b}`);
const energy = (w) => { let e = 0; for (let i = 0; i < w.n; i++) if (w.on[i]) e += (i ? 1 : 15 / 5.3) * (w.vx[i] ** 2 + w.vy[i] ** 2); return e; };

// ---------- physics ----------
{
  // friction: a lone coin stops after v² / 2a
  const w = E.world();
  w.on[1] = 1; w.x[1] = 20; w.y[1] = 37; w.vx[1] = 80;
  E.run(w);
  near(w.x[1], 20 + 80 * 80 / (2 * E.SLOW), 0.05, "sliding distance");
}
{
  // head on, a coin takes nearly all of another coin's speed; at an angle the two part at almost 90 degrees
  const w = E.world();
  w.on[1] = w.on[2] = 1; w.x[1] = 20; w.y[1] = 37; w.x[2] = 30; w.y[2] = 37; w.vx[1] = 150;
  while (w.vx[2] === 0) E.step(w);
  assert.ok(w.vx[1] < w.vx[2] * 0.06, "the first coin stops");
  const o = E.world();
  o.on[1] = o.on[2] = 1; o.x[1] = 20; o.y[1] = 37; o.x[2] = 30; o.y[2] = 37 + E.COIN; o.vx[1] = 150;
  while (o.vx[2] === 0) E.step(o);
  const ang = Math.abs(Math.atan2(o.vy[1], o.vx[1]) - Math.atan2(o.vy[2], o.vx[2])) * 180 / Math.PI;
  assert.ok(ang > 78 && ang < 96, `coins part at ${ang.toFixed(1)} degrees`);
  near(Math.atan2(o.vy[2], o.vx[2]) * 180 / Math.PI, 30, 4.5, "the coin leaves along the line of centres");
}
{
  // a break: energy never grows, nothing overlaps or leaves the board, and the same stroke ends the same way
  for (let k = 0; k < 40; k++) {
    const rnd = seeded(k), g = E.fresh({}, rnd), shot = { x: E.X0 + rnd() * (E.X1 - E.X0), a: 0, p: 0.4 + rnd() * 0.6 };
    shot.a = Math.atan2(E.SIZE / 2 - shot.x, E.SIZE / 2 - E.BASE) + (rnd() - 0.5) * 0.1;
    const w = E.ready(g, shot), twin = E.copyWorld(w);
    let e = energy(w);
    while (E.step(w)) {
      const now = energy(w);
      assert.ok(now <= e * 1.0001 + 1e-6, "energy never grows");
      e = now;
      for (let i = 0; i < w.n; i++) if (w.on[i]) assert.ok(w.x[i] > 1 && w.x[i] < E.SIZE - 1 && w.y[i] > 1 && w.y[i] < E.SIZE - 1, "stays on the board");
    }
    for (let i = 0; i < w.n; i++) for (let j = i + 1; j < w.n; j++) if (w.on[i] && w.on[j]) assert.ok(Math.hypot(w.x[i] - w.x[j], w.y[i] - w.y[j]) > (i ? E.COIN : E.STRIKER) + E.COIN - 0.12, "no two discs overlap");
    E.run(twin);
    assert.deepEqual([...twin.x, ...twin.y, ...twin.fell], [...w.x, ...w.y, ...w.fell], "the same stroke ends the same way");
    assert.ok(w.t < 12, `a stroke ends in time (${w.t.toFixed(1)} s)`);
  }
}
for (let s = 0; s < 4; s++) {
  const [x, y] = E.toBoard(s, 20, 60), [bx, by] = E.toSeat(s, x, y);
  near(bx, 20, 1e-9, "there and back"); near(by, 60, 1e-9, "there and back");
}
assert.deepEqual(E.toBoard(1, 37, 74), [74, 37], "seat 1 is on the right");

// ---------- rules ----------
/** A board with only these coins on it: { coin: [x, y] }. Coins not named have been pocketed by their own side. */
function setup(coins, opts = {}) {
  const g = E.fresh({ mode: "classic", ...opts }, () => 0.5);
  for (let c = 0; c < E.COINS; c++) {
    if (coins[c]) [g.cx[c], g.cy[c]] = coins[c];
    else g.in[c] = g.mode === "classic" && c ? (E.kind(c) === E.kindOf(g, 0) ? 0 : 1) : 0;
  }
  if (!coins[0]) g.queen = opts.queen ?? 0;
  return g;
}
const fall = (g, ...discs) => { for (const i of discs) if (i) { g.cx[i - 1] = 0; } return E.settle(g, discs); };
{
  const g = E.fresh({}, () => 0.5);
  assert.deepEqual([E.left(g, 0), E.left(g, 1), E.left(g, 2)], [1, 9, 9]);
  for (let i = 0; i < 19; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(g.cx[i] - g.cx[j], g.cy[i] - g.cy[j]) >= 2 * E.COIN, "the opening coins don't overlap");
  assert.equal(E.kindOf(g, E.sideOf(g, g.turn)), 1, "white breaks");
  assert.ok(E.valid(g) && E.valid(JSON.parse(JSON.stringify(g))));
  assert.ok(!E.valid({ ...g, cx: [1] }) && !E.valid(null) && !E.valid({ ...g, turn: 1 }));

  let o = fall(g, 2); // white pockets a white
  assert.ok(o.again && o.gain === 1 && g.turn === 0);
  o = fall(g, 12); // a black one: it counts for black and the turn is over
  assert.ok(!o.again && o.gain === 0 && g.turn === 2 && E.left(g, 2) === 8 && g.in[11] === 1);
  o = fall(g); // nothing
  assert.ok(!o.again && g.turn === 0);
  o = fall(g, 1); // the queen alone has to be covered
  assert.ok(o.again && o.queen === "taken" && g.pend && g.queen < 0);
  o = fall(g);
  assert.ok(o.queen === "back" && !g.pend && g.in[0] < 0 && g.turn === 2, "not covered: she goes back");
  o = fall(g, 1, 13);
  assert.ok(o.queen === "covered" && g.queen === 1, "taken and covered in one stroke");
  o = fall(g, 0, 14); // the striker falls: that coin and one more come back
  assert.ok(o.foul && !o.again && o.back.length === 2 && E.left(g, 2) === 8 && g.turn === 0);
}
{
  const g = setup({ 0: [37, 37], 3: [20, 20], 12: [50, 50], 13: [55, 50] });
  const o = fall(g, 4);
  assert.ok(o.early && !g.over && !o.again && g.in[3] < 0 && g.turn === 2, "the last coin comes back while the queen is out");
}
{
  const g = setup({ 0: [37, 37], 3: [20, 20], 12: [50, 50], 13: [55, 50] });
  assert.equal(fall(g, 1).queen, "taken");
  const o = fall(g, 4);
  assert.ok(o.over && o.queen === "covered" && g.win.join() === "0" && g.points === 5, "queen, then the last coin: wins two coins plus three");
}
{
  const g = setup({ 3: [20, 20], 4: [30, 20], 12: [50, 50] }, { queen: 0 });
  const o = fall(g, 13);
  assert.ok(o.over && g.win.join() === "2", "pocketing the rival's last coin loses the board");
}
{
  const g = setup({ 0: [37, 37], 3: [20, 20], 4: [30, 20], 12: [50, 50] });
  const o = fall(g, 13);
  assert.ok(!o.over && g.in[12] < 0, "but not while the queen is out");
}
{
  const g = E.fresh({ seats: [0, 1, 2, 3], start: 1 }, () => 0.5);
  assert.equal(E.kindOf(g, E.sideOf(g, 1)), 1);
  assert.equal(E.sideOf(g, 1), E.sideOf(g, 3), "partners sit opposite each other");
  fall(g); assert.equal(g.turn, 2);
}
{
  const g = E.fresh({ mode: "points", seats: [0, 1, 2] }, () => 0.5);
  let o = fall(g, 2, 12);
  assert.ok(o.again && g.score[0] === 30);
  fall(g, 1);
  o = fall(g, 13);
  assert.ok(g.score[0] === 90 && o.queen === "covered", "queen and cover: 50 and 10");
  o = fall(g, 0, 3);
  assert.ok(o.foul && g.score[0] === 80 && g.in[2] < 0 && g.turn === 1);
  assert.equal(E.fresh({ mode: "classic", seats: [0, 1, 2] }).mode, "points", "three players always play for points");
}
{
  // the striker never stands on a coin, and the aim line leads to the coin in front
  const g = setup({ 0: [37, 37], 3: [37, 74 - E.BASE], 12: [50, 30] });
  assert.ok(!E.free(g, 0, 37) && E.free(g, 0, E.seatX(g, 0, 37)));
  const a = E.aim(g, { x: 50, a: 0, p: 0.5 });
  assert.ok(a.hit && a.hit.coin === 12 && Math.abs(a.hit.to[0]) < 0.05 && a.hit.to[1] < -0.99);
}
console.log("physics and rules: fine");

// ---------- the bots ----------
/** Plays a board. who[seat] gives a skill from the board and the seat. */
function play(seed, who, opts) {
  const rnd = seeded(seed), g = E.fresh(opts, rnd);
  let shots = 0, made = 0, slow = 0;
  const trace = [];
  while (!g.over) {
    const seat = g.turn, t = performance.now(), shot = E.think(g, who[seat](g, seat), rnd);
    slow = Math.max(slow, performance.now() - t);
    assert.ok(shot.x >= E.X0 - 1e-9 && shot.x <= E.X1 + 1e-9 && E.free(g, seat, shot.x), "a bot puts the striker where it may stand");
    const { out } = E.shoot(g, shot, true);
    trace.push([seat, out.gain, out.foul]);
    shots++;
    if (out.gain) made++;
    assert.ok(shots < 900, "a board ends");
    assert.ok(g.over || E.valid(g), "the board stays valid");
  }
  return { g, shots, made, slow, trace };
}
const fixed = (s) => () => s;
if (BOARDS) {
  const names = E.LEVELS.slice(0, 4);
  for (const mode of E.MODES) {
    for (const [a, b] of [[1, 0], [2, 1], [3, 2], [0, 0], [3, 3]]) {
      let win = 0, shots = 0, slow = 0, hit = [0, 0], n = [0, 0], foul = [0, 0];
      for (let i = 0; i < BOARDS; i++) {
        const r = play(i * 7 + a * 100 + b, { 0: fixed(a), 2: fixed(b) }, { mode, seats: [0, 2], start: i });
        if (r.g.win.includes(0)) win += 1 / r.g.win.length;
        shots += r.shots; slow = Math.max(slow, r.slow);
        for (const [s, gain, f] of r.trace) { n[s / 2]++; if (gain) hit[s / 2]++; if (f) foul[s / 2]++; }
      }
      console.log(`${mode.padEnd(7)} ${names[a]} v ${names[b]}: wins ${Math.round(win / BOARDS * 100)}%, ${(shots / BOARDS).toFixed(0)} strokes, pockets ${Math.round(hit[0] / n[0] * 100)}% v ${Math.round(hit[1] / n[1] * 100)}%, fouls ${Math.round(foul[0] / n[0] * 100)}% v ${Math.round(foul[1] / n[1] * 100)}%, slowest thought ${slow.toFixed(0)} ms`);
      if (a > b && BOARDS >= 20) assert.ok(win / BOARDS > 0.55, `${names[a]} beats ${names[b]}`);
    }
  }
  for (const seats of [[0, 1, 2], [0, 1, 2, 3]]) for (const mode of E.MODES) play(5, { 0: fixed(1), 1: fixed(1), 2: fixed(1), 3: fixed(1) }, { mode, seats });

  // the adaptive bot against players who stay as good as they are, after it got to know them
  for (const s of [-0.6, 0, 0.6, 1.2, 2, 2.6]) {
    let base = 1, win = 0, close = 0, n = 0;
    for (let i = 0; i < BOARDS + 8; i++) {
      const human = [true, false, false, false], r = play(900 + i * 13 + s * 1000, { 0: fixed(s), 2: (g, seat) => E.adapt(g, seat, human, base) }, { seats: [0, 2], start: i });
      const won = r.g.win.includes(0), margin = E.progress(r.g, 0) - E.progress(r.g, 2);
      base = E.learn(base, won, margin);
      if (i >= 8) { n++; if (won) win++; if (Math.abs(margin) <= 0.35) close++; }
    }
    console.log(`adaptive v a player of ${s}: the player wins ${Math.round(win / n * 100)}%, within three coins ${Math.round(close / n * 100)}%, settles at ${base.toFixed(1)}`);
    if (BOARDS >= 20) assert.ok(win / n > 0.25 && win / n < 0.8, "boards against the adaptive bot stay open");
  }
}
