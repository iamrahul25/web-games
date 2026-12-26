/**
 * Checks Stand Well Back (public/stand-well-back) without a browser: the table's physics (no ball rests, escapes or gets stuck), every
 * shell and what it pays, whole shows played by a bot, orders and ranks, tonight's show, the closing tunes, and the save.
 *
 *   npm run check:stand-well-back
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { BALLS, KITS, ORDERS, RANKS, VENUES } from "../public/stand-well-back/js/data.js";
import { rng, World } from "../public/stand-well-back/js/physics.js";
import { blank, clean, dailyShow, finish, kitsFor, orders, rank, streak } from "../public/stand-well-back/js/progress.js";
import { classify, COLOURS, decode, encode, TYPE, TYPES, worth } from "../public/stand-well-back/js/shells.js";
import { Show } from "../public/stand-well-back/js/show.js";
import { beats, TUNES } from "../public/stand-well-back/js/tunes.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message.split("\n")[0]); } };

// A stand-in player. `skill` 0..1 sets how well it aims and how often it reacts in time: about 0.2 is a first go, 0.5 a
// regular, 0.9 an expert. It aims at whatever the shell needs next.

// Where on the flipper (inches from the middle of the table) to hit for each shot, measured with a ball rolling off the inlane.
const SPOT = { mortar: 3.1, rampFar: 2.25, bankFar: 1.95, orbitFar: 1.72 };

class Bot {
  constructor(show, { skill = 0.6, seed = 7 } = {}) { this.s = show; this.k = skill; this.r = rng(seed); this.hold = { L: 0, R: 0 }; this.wait = { L: 0, R: 0 }; this.judge = new Map(); this.goal(); }
  goal() {
    const n = this.s.shell.stars.length, r = this.r();
    this.aim = this.s.barrage ? (r < 0.6 ? 'mortar' : 'bankFar') : n >= 4 || (n >= 2 && r < 0.45) ? 'mortar' : r < 0.45 ? 'bankFar' : r < 0.75 ? 'rampFar' : 'orbitFar';
    this.off = (this.r() + this.r() - 1) * (1.3 - this.k) * 0.9;
  }
  step(dt) {
    const s = this.s, w = s.world; this.t = (this.t || 0) + dt;
    if (s.phase === 'pick') { s.pick(s.offer[Math.floor(this.r() * s.offer.length)]); return; }
    if (s.phase === 'aim' && w.onPlunger()) { const t = (s.skill + 0.5) / 3; s.plunge(t + (this.r() - 0.5) * (1.2 - this.k) * 0.6); return; }
    for (const id of ['L', 'R']) {
      if (this.hold[id] > 0) { this.hold[id] -= dt; if (this.hold[id] <= 0) { s.flip(id, false); this.wait[id] = 0.05 + this.r() * 0.05; } continue; }
      if (this.wait[id] > 0) { this.wait[id] -= dt; continue; }
      for (const b of w.balls) {
        if (b.held || b.rail || b.y > 8.2 || b.y < 3.6) continue;
        // Each time a ball comes down, decide once whether this player is ready for it.
        const j = this.judge.get(b.id); if (!j || this.t - j.at > 0.7) this.judge.set(b.id, { at: this.t, ok: this.r() > (1 - this.k) * (b.vy < -30 ? 0.42 : 0.2) }); else j.at = this.t;
        if (!this.judge.get(b.id).ok) continue;
        const d = id === 'L' ? 10 - b.x : b.x - 10;
        if (d < -0.2 || d > 3.9) continue;
        const fast = b.vy < -28, out = id === 'L' ? b.vx : -b.vx;
        const want = SPOT[this.aim] + this.off;
        if ((fast && b.y < 7.2) || (d <= want && out > -4) || d < 1.1) { s.flip(id, true); this.hold[id] = 0.12 + this.r() * 0.1; this.goal(); break; }
      }
    }
  }
}

function rules() {
  test('each third of the plunger pull reaches its own top lane', () => {
    for (const [p, lane] of [[0.2, 'top0'], [0.55, 'top1'], [0.85, 'top2']]) {
      const w = new World(3); w.addBall(); for (let i = 0; i < 300; i++) w.step(); w.plunge(p);
      let hit = null; for (let i = 0; i < 4000 && !hit; i++) { w.step(); hit = w.take().find((e) => e.t === 'roll' && e.id.startsWith('top'))?.id; }
      assert.equal(hit, lane, `pull ${p}`);
    }
  });
  test('every possible shell has a name, and every type can be made', () => {
    const seen = new Set(), go = (s) => { const t = classify(s); assert.ok(t, s.join()); seen.add(t.id); if (s.length < 5) for (const c of COLOURS) go([...s, c]); };
    go([]); seen.add(classify(COLOURS, ['willow', 'ring', 'crackle', 'split']).id);
    assert.equal(seen.size, TYPES.length);
  });
  test('a bigger shell is worth more, and shows survive being turned into text', () => {
    assert.ok(worth({ stars: ['red'], fx: [], powder: 30 }) > worth({ stars: ['red'], fx: [], powder: 0 }));
    const a = [{ stars: ['red', 'blue'], fx: ['ring'], cal: 7 }]; assert.deepEqual(decode(encode(a)), a); assert.deepEqual(decode('%%.zz.x'), []);
  });
  test('the same seed plays the same show, and no ball escapes', () => {
    const run = () => { const s = new Show({ seed: 11 }), b = new Bot(s, { skill: 0.5 }); let lost = 0; for (let i = 0; i < 90000 && s.phase !== 'over'; i++) { if (i % 4 === 0) b.step(0.004); s.step(); lost += s.take().filter((e) => e.t === 'lost').length; } return [s.score, lost]; };
    const [a, lost] = run(); assert.deepEqual(run(), [a, lost]); assert.equal(lost, 0); assert.ok(a > 0);
  });
  test('the plunger still reaches every lane on a flat table', () => {
    for (const [p, lane] of [[0.2, 'top0'], [0.55, 'top1'], [0.85, 'top2']]) {
      const s = new Show({ seed: 2, mods: { flat: true }, first: true }), w = s.world; for (let i = 0; i < 300; i++) w.step(); w.plunge(p);
      let hit = null; for (let i = 0; i < 5000 && !hit; i++) { w.step(); hit = w.take().find((e) => e.t === 'roll' && e.id.startsWith('top'))?.id; }
      assert.equal(hit, lane, `pull ${p}`);
    }
  });
  test('no ball can rest anywhere on the table', () => {
    const stuck = [];
    for (let k = 0; k < 200; k++) {
      const x = 0.8 + (k * 7.31) % 18.4, y = 9 + (k * 3.77) % 24; if (y > 21 && y < 29 && Math.abs(x - 10) > 2.4) continue;   // not inside the solid blocks
      const w = new World(k); w.addBall(x, y, (k % 5) - 2, 0);
      for (let i = 0; i < 12000 && !w.balls[0].held; i++) { w.step(); for (const e of w.take()) if (e.t === 'unstick') stuck.push(`${e.x.toFixed(1)},${e.y.toFixed(1)}`); } }
    assert.deepEqual(stuck, []);
  });
  test('a target never rises into a ball, and rises once the ball has gone', () => {
    const w = new World(5), t = w.targets.find((x) => x.id === 'sr1'), x = (t.ax + t.bx) / 2, y = (t.ay + t.by) / 2; for (const q of w.targets) if (q.drop) q.up = false;
    const b = w.addBall(x, y); w.resetTargets(); w.step(); assert.equal(t.up, false); for (let i = 0; i < 4000 && !t.up; i++) w.step(); assert.equal(t.up, true); assert.ok(b.y < 22.8 || b.rail || b.held, `ball ended at ${b.x.toFixed(1)}, ${b.y.toFixed(1)}`);
  });
  test('a ball shut in a corner is lifted out', () => { const w = new World(5), b = w.addBall(2.9, 24.6); let out = false; for (let i = 0; i < 15000 && !out; i++) { w.step(); out = b.y < 21; } assert.ok(out, `still at ${b.x.toFixed(1)}, ${b.y.toFixed(1)}`); });
  test('a ball shoved into a ramp mouth by another cannot slip under the ramp', () => {
    for (const [x, vx, vy] of [[6.2, -8, 6], [6.6, 0, 12], [5.9, -14, -2], [6.5, 3, 2]]) for (const side of [0, 1]) { const w = new World(9), b = w.addBall(side ? 20 - x : x, 21.9); b.vx = side ? -vx : vx; b.vy = vy; const c = w.addBall(b.x + 0.2, 20.7); c.vy = 30; for (let i = 0; i < 6000; i++) { w.step(); for (const q of w.balls) if (!q.rail && !q.fly && !q.held) { const X = Math.min(q.x, 20 - q.x); assert.ok(!(X > 2.5 && X < 7.6 && q.y > 24.9 && q.y < 26.5), `ball at ${q.x.toFixed(1)}, ${q.y.toFixed(1)}`); } } }
  });
}
function progress() {
  const fake = (stats = {}, score = 0, shells = []) => ({ stats: { score, ...stats }, score, shells });

  test('any rubbish in storage becomes a playable save', () => {
    for (const x of [null, 3, 'x', [], {}, { stamps: 'lots', open: 'a1', album: [1], photos: [{ img: 'javascript:1' }], opts: { sfx: 99, gfx: 'ultra' }, venue: 'moonbase', daily: 7 }, { done: ORDERS.map((o) => o.id), open: ['zz'], stamps: -4 }]) {
      const s = clean(x); assert.ok(s.open.length <= 3); assert.equal(s.venue, 'harbour'); assert.ok(s.opts.sfx >= 0 && s.opts.sfx <= 1); assert.equal(s.photos.length, 0); assert.ok(rank(s)); assert.deepEqual(clean(JSON.parse(JSON.stringify(s))), s);
    }
  });
  test('a venue or ball that is not unlocked cannot be kept', () => { const s = clean({ venue: 'palace', ball: 'mirror', stamps: 3 }); assert.equal(s.venue, 'harbour'); assert.equal(s.ball, 'steel'); });
  test('orders pay once, and a new one opens', () => {
    const s = blank(), out = finish(s, fake({ launches: 2, mostStars: 1, bumpers: 10 }), {}); assert.equal(out.stamps, 1); assert.equal(s.stamps, 1); assert.ok(s.done.includes('a1')); assert.equal(s.open.length, 3); assert.equal(s.prog.a3, 10);
    finish(s, fake({ launches: 2, bumpers: 55 }), {}); assert.ok(s.done.includes('a3'), 'running totals add up across shows'); assert.equal(s.stamps, 2);
  });
  test('one-show orders do not add up across shows', () => { const s = blank(); s.open = ['c7']; finish(s, fake({ launches: 5 }), {}); finish(s, fake({ launches: 5 }), {}); assert.ok(!s.done.includes('c7')); assert.equal(orders(s, { launches: 3 }).find((o) => o.id === 'c7').at, 5); });
  test('every order can be filled, and together they pay for the top rank', () => {
    const stats = new Set(Object.keys(new Show({ seed: 1 }).stats)); let pay = 0;
    for (const o of ORDERS) { pay += o.pay; const [k, v] = o.stat.split(':'); assert.ok(stats.has(o.stat) || (k === 'type' && TYPE[v]) || k === 'star' || k === 'fx', o.id); }
    assert.equal(new Set(ORDERS.map((o) => o.id)).size, ORDERS.length); const s = blank(); let shows = 0;
    while (s.open.length && shows++ < 200) finish(s, fake(Object.fromEntries(ORDERS.map((o) => [o.stat, o.n])), 1e9), {});
    assert.equal(s.done.length, ORDERS.length); assert.ok(pay >= RANKS.at(-1).need, `${pay} stamps for a rank that needs ${RANKS.at(-1).need}`); assert.equal(rank(s).n, RANKS.length); assert.equal(kitsFor(s).length, KITS.length);
    for (const x of [...VENUES, ...BALLS, ...KITS]) assert.ok(x.rank <= RANKS.length);
  });
  test("tonight's show is the same for everyone on a date, and streaks count nights in a row", () => {
    assert.deepEqual(dailyShow('2026-12-26'), dailyShow('2026-12-26')); assert.notEqual(dailyShow('2026-12-26').seed, dailyShow('2026-12-27').seed);
    const s = blank(), play = (day) => finish(s, fake({}, 100), { daily: true, day }); assert.equal(play('2026-12-30').streak, 1); assert.equal(play('2026-12-31').streak, 2); assert.equal(play('2026-12-31').streak, 2); assert.equal(play('2027-01-01').streak, 3); assert.equal(streak(s, '2027-01-02'), 3); assert.equal(streak(s, '2027-01-03'), 0); assert.equal(play('2027-01-05').streak, 1);
  });
  test('each closing tune fills its bars exactly', () => { for (const [k, t] of Object.entries(TUNES)) { const bars = (c) => c.split(' ').length * 4; assert.ok(beats(t.lead) - t.pick <= bars(t.chords) && beats(t.lead) - t.pick > bars(t.chords) - 4, k); assert.ok(beats(t.more) <= bars(t.moreChords) && beats(t.more) > bars(t.moreChords) - 4, k); } });
}
/** Whole shows with every kit on offer, at every venue. */
const shows = (part) => () => {
  let done = 0, lost = 0, stuck = 0, top = 0, ends = 0, long = 0;
  for (let i = 0; i < 16; i++) {
    const s = new Show({ seed: 100 * part + i, kits: KITS.map((k) => k.id), mods: VENUES[i % 4].mods }), bot = new Bot(s, { skill: i < 8 ? 0.4 : 0.9, seed: i + 1 }); let run = 0;
    for (let n = 0; n < 2_400_000 && s.phase !== "over"; n++) {
      if (n % 4 === 0) bot.step(0.004);
      s.step();
      if (s.out.length) for (const e of s.take()) { if (e.t === "lost") lost++; if (e.t === "unstick") { run++; stuck = Math.max(stuck, run); } if (e.t === "star") run = 0; if (e.t === "over") ends++; }
    }
    if (s.phase === "over") done++;
    top = Math.max(top, s.score); long = Math.max(long, s.time);
  }
  check(`16 whole shows end, and no ball gets away (${part + 1})`, done === 16 && ends === 16 && lost === 0 && top > 1e6 && top < 1e9, `${done} done, ${ends} ends, ${lost} lost, best ${Math.round(top).toLocaleString("en-US")}, longest ${Math.round(long)} s`);
};
async function saves() {
  test("the numbers in the texts are right", () => assert.deepEqual([TYPES.length, KITS.length, VENUES.length, BALLS.length, RANKS.length, ORDERS.length], [24, 18, 4, 8, 15, 48]));
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = "../public/stand-well-back/js/save.js", KEY = "stand-well-back-v1", PHOTO = { img: "data:image/jpeg;base64,AA", score: 5, venue: "harbour", day: "2026-12-26", code: "rr..5", n: 1 };
  const show = (score, stats, shells = []) => ({ score, stats: { score, ...stats }, shells });
  await checkSave({
    file, slug: "stand-well-back", check, levels: 0,
    play: (d, i) => finish(d, show(4000 + i, i ? { mostStars: 3 } : { launches: 2 }, [{ type: i ? "peony" : "posy", cal: 5, value: 900 }]), { venue: "harbour", daily: true, day: "2026-12-20" }),
    all: (d) => { d.shows = 9e6; d.best = 9e8; d.done = ORDERS.map((o) => o.id); for (const v of VENUES) d.bests[v.id] = 9e8; for (const t of TYPES) d.album[t.id] = { n: 9e6, cal: 12, best: 9e8 }; d.venue = "palace"; d.ball = "mirror"; d.daily = { day: "2026-12-25", best: 1, streak: 99999, last: "2026-12-25" }; },
    same: (raw) => { const d = clean(raw); return [d.shows, d.best, d.stamps, [...d.done].sort(), [...d.open].sort(), Object.keys(d.album).sort(), d.bests]; }, // the game cleans up after every sync
  });
  const own = new Map([[KEY, JSON.stringify({ done: ["a1", "a8", "nope"], stamps: 999, venue: "palace", best: -3, album: { cat: 1, posy: { n: 4 } } })], ["stand-well-back-photos", JSON.stringify([PHOTO, { img: "javascript:1" }])]]);
  const { d } = await openDevice(file, own);
  check("save: stamps follow from the orders, and values that can't be are put right", d.stamps === 3 && d.venue === "harbour" && d.best === 0 && Object.keys(d.album).join() === "posy" && !d.open.includes("a1"));
  check("save: photos stay in this browser, on their own", d.photos.length === 1 && !JSON.stringify(d).includes("data:image"));
}

await runParts(import.meta.url, [rules, progress, shows(0), shows(1), saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  stand-well-back");
