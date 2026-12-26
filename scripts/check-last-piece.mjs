/**
 * Checks Last Piece (public/last-piece) without a browser: how the puzzles are cut and fit, that every loose piece starts on the table,
 * the people at the table and how good they are, the pictures, and the save.
 *
 *   npm run check:last-piece
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { isPart, runParts } from "./parts.mjs";
import { BRAINS, Player, study } from "../public/last-piece/js/brain.js";
import { cut, rng, SHAPES } from "../public/last-piece/js/cut.js";
import { PEOPLE, person } from "../public/last-piece/js/people.js";
import { PICTURES } from "../public/last-piece/js/pictures.js";
import { count, LEVELS, spin, Table } from "../public/last-piece/js/table.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message.split("\n")[0]); } };

/** Plays a whole puzzle without a screen. */
function simulate({ level, brains, img, seed = 1, limit = 7200, shape = 'wide', dt = 1 / 20, people = PEOPLE }) {
  const table = new Table(LEVELS[level], seed, shape), seen = study(table, img), claims = new Map(), said = {};
  const players = brains.map((b, i) => new Player({ id: i, who: people[(i + seed) % people.length], brain: b, table, seen, rand: rng(seed * 31 + i), claims, seat: { x: 800, y: -400 }, on: { say: (p, k) => (said[k] = (said[k] || 0) + 1) } }));
  let t = 0;
  while (!table.done && t < limit) { t += dt; table.clock = t; for (const p of players) p.update(dt); }
  return { t, table, players, said };
}

function rules() {
  const levels = Object.values(LEVELS), shapes = Object.keys(SHAPES);

  test('every pair of neighbours shares one line, knob against socket', () => {
    for (const L of levels) for (const s of shapes) {
      const [c, r] = L.grid[s], d = cut(c, r, 5, SHAPES[s]);
      for (const p of d.pieces) for (const [side, dx, dy] of [[1, 1, 0], [2, 0, 1]]) {
        const n = d.pieces[(p.r + dy) * c + p.c + dx]; if (p.c + dx >= c || p.r + dy >= r) { assert.equal(p.sides[side], 0); continue; }
        assert.equal(p.sides[side] + n.sides[side + 2 & 3], 0); assert.notEqual(p.sides[side], 0);
        assert.deepEqual([...n.outline[side + 2 & 3]].reverse(), p.outline[side]);
      }
    }
  });
  test('pieces start off the mat, on the table and apart', () => {
    for (const L of levels) for (const s of shapes) for (const a of [0.55, 1.4, 1.75, 2.2]) {
      const B = SHAPES[s]; let W = Math.max(B.w * 1.1, Math.sqrt(4.9e6 * a)), H = W / a; if (H < B.h * 1.12) { H = B.h * 1.12; W = H * a; }
      const t = new Table(L, 11, s, { w: W, h: H });
      for (const p of t.pieces) {
        const [x, y] = t.pos(p);
        assert.ok(x < 0 || y < 0 || x > B.w || y > B.h, `${L.key} ${s} ${a}: piece on the mat`);
        assert.ok(x > t.left && x < t.left + W && y > t.top && y < t.top + H, 'piece off the table');
        for (const q of t.pieces) if (q !== p) { const [i, j] = t.pos(q); assert.ok(Math.hypot(i - x, j - y) > t.unit * 0.9, `${L.key} ${s} ${a}: pieces on top of each other`); }
      }
    }
  });
  test('joins add up to the number of pieces, in any order and any turn', () => {
    for (const L of levels) {
      const t = new Table(L, 3); const order = [...t.pieces].sort((a, b) => ((a.id * 7919) % 101) - ((b.id * 7919) % 101)); let n = 0;
      for (const p of order) { if (p.g.locked) continue; t.put(p.g, p, p.hx + 3, p.hy - 2, 0); n += t.settle(p.g, p.id % 2 ? 'me' : 1).length; }
      for (const g of t.loose()) { g.x = g.y = 0; g.q = 0; n += t.settle(g, 'me').length; }
      assert.ok(t.done); assert.equal(n, t.total); assert.equal(t.credit.me + t.credit[1], t.total);
    }
  });
  test('two pieces join anywhere on the table, but only the right way round', () => {
    const t = new Table(LEVELS.hard, 9), a = t.at(4, 4), b = t.at(5, 4);
    t.put(a.g, a, -300, 200, 1); const [dx, dy] = spin(t.die.cw, 0, 1);
    t.put(b.g, b, -300 + dx, 200 + dy, 3); assert.equal(t.settle(b.g, 'me').length, 0);
    t.put(b.g, b, -300 + dx, 200 + dy, 1); assert.equal(t.settle(b.g, 'me').length, 1); assert.equal(a.g, b.g);
    const before = t.pos(a); for (let i = 0; i < 4; i++) t.turn(a.g, 10, 20, 1); const after = t.pos(a);
    assert.ok(Math.hypot(before[0] - after[0], before[1] - after[1]) < 1e-6);
  });
  test('the frame accepts only what the level allows', () => {
    const drop = (L, c, r) => { const t = new Table(L, 2), p = t.at(c, r); t.put(p.g, p, p.hx, p.hy, 0); return t.settle(p.g, 'me').length; };
    assert.equal(drop(LEVELS.easy, 2, 2), 1); assert.equal(drop(LEVELS.medium, 2, 2), 0); assert.equal(drop(LEVELS.medium, 2, 0), 1);
    assert.equal(drop(LEVELS.hard, 2, 0), 0); assert.equal(drop(LEVELS.hard, 0, 0), 1);
  });
  test('a saved table comes back the same', () => {
    const t = new Table(LEVELS.medium, 21, 'classic'); for (const p of t.pieces.slice(0, 25)) { t.put(p.g, p, p.hx, p.hy, 0); t.settle(p.g, 'me'); }
    const u = Table.load(JSON.parse(JSON.stringify(t.save()))); assert.equal(u.joins, t.joins); assert.deepEqual(u.credit, t.credit); assert.equal(u.total, count('medium', 'classic'));
  });
  test('hints are always true', () => {
    const t = new Table(LEVELS.medium, 4); let n = 0;
    while (!t.done && n++ < 200) { const h = t.hint(); assert.ok(h); if (h.b) assert.equal(Math.abs(h.a.c - h.b.c) + Math.abs(h.a.r - h.b.r), 1); t.put(h.a.g, h.a, h.a.hx, h.a.hy, 0); t.settle(h.a.g, 'me'); for (const g of t.loose()) if (Math.hypot(g.x, g.y) < 1) t.settle(g, 'me'); }
    assert.ok(t.done);
  });
  test("the pictures are there, and the numbers in the texts are right", () => {
    const file = (f) => existsSync(new URL(`../public/last-piece/${f}`, import.meta.url));
    for (const p of PICTURES) assert.ok(SHAPES[p.shape] && file(`pictures/${p.id}.webp`) && file(`pictures/${p.id}-small.webp`), p.id);
    for (const p of PEOPLE) assert.ok(file(`people/${p.id}.webp`), p.id);
    assert.deepEqual([PICTURES.length, PEOPLE.length, Object.keys(BRAINS).length, count("easy", "wide"), count("easy", "classic"), count("medium", "wide"), count("medium", "classic"), count("hard", "wide"), count("hard", "classic")], [20, 6, 5, 24, 24, 60, 63, 144, 140]);
  });
}
// A made-up scene, so the tests need no picture and no ffmpeg.
const W = 640, H = 360, data = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; data[i] = 128 + 110 * Math.sin(x / 31 + y / 57); data[i + 1] = 128 + 110 * Math.sin(x / 73 - y / 23 + 1); data[i + 2] = 128 + 110 * Math.cos(x / 19 + y / 41); data[i + 3] = 255; }
const img = { data, w: W, h: H };

function table(who, brain = 'sharp', level = 'medium') {
  const t = new Table(LEVELS[level], 8), said = [], gifts = [];
  const b = new Player({ id: 1, who: person(who), brain, table: t, seen: study(t, img), rand: rng(5), seat: { x: 800, y: -400 }, on: { say: (p, k) => said.push(k), gift: (p, q) => gifts.push(q) } });
  const user = { idle: 0, lastPiece: null };
  return { t, b, said, gifts, user, run: (s, stop) => { for (let i = 0; i < s * 20 && !stop?.(); i++) { t.clock += 0.05; b.update(0.05, user); } } };
}
function brains() {
  test('every brain finishes easy and medium', () => {
    for (const level of ['easy', 'medium']) for (const b of ['learner', 'handy', 'sharp', 'genius', 'match']) for (const seed of [1, 2]) { const r = simulate({ level, brains: [b], img, seed }); assert.ok(r.table.done, `${level} ${b} ${seed} stuck at ${r.table.joins}`); }
  });
  test('better brains are faster', () => {
    const t = (b) => [1, 2, 3, 4].reduce((n, seed) => n + simulate({ level: 'medium', brains: [b], img, seed, people: [person('rosa')] }).t, 0);
    const [a, b, c, d] = ['learner', 'handy', 'sharp', 'genius'].map(t); assert.ok(a > b && b > c && c > d, [a, b, c, d].join(' '));
  });
  test('four people share a hard table and finish it', () => {
    const r = simulate({ level: 'hard', brains: ['sharp', 'genius', 'sharp', 'handy'], img, seed: 3 }); assert.ok(r.table.done, 'stuck at ' + r.table.joins);
    assert.equal(Object.values(r.table.credit).reduce((a, b) => a + b), r.table.total);
  });
}
function manners() {
  test('a piece can be taken out of their hand', () => {
    const x = table('juno'); x.run(200, () => x.b.g); const g = x.b.g; assert.ok(g); g.held = 'me'; const at = [g.x, g.y]; x.run(4);
    assert.deepEqual([g.x, g.y], at); assert.equal(g.held, 'me'); assert.ok(x.said.includes('taken')); g.held = null; x.run(3000, () => x.t.done); assert.ok(x.t.done);
  });
  test('Mika pockets a piece, gives it back when asked, or puts it in last', () => {
    for (const ask of [true, false]) {
      const x = table('mika'); x.run(3000, () => x.b.pocketed); assert.ok(x.b.pocketed, 'never took one'); const p = x.b.pocketed.pieces[0]; assert.ok(!x.t.hint() || ![x.t.hint().a, x.t.hint().b].includes(p));
      if (ask) { x.b.want = { kind: 'confess' }; x.run(60, () => p.g.pocket == null && !p.g.held); assert.equal(p.g.pocket, null); assert.ok(x.said.includes('caught')); }
      x.run(3000, () => x.t.done); assert.ok(x.t.done); if (!ask) assert.ok(x.said.includes('reveal'));
    }
  });
  test('asking for help brings a piece that fits your last one', () => {
    const x = table('rosa'), p = x.t.at(0, 0); x.t.put(p.g, p, p.hx, p.hy, 0); x.t.settle(p.g, 'me'); x.user.lastPiece = p; x.b.want = { kind: 'help', at: p }; x.run(60, () => x.gifts.length);
    assert.equal(x.gifts.length, 1); const q = x.gifts[0]; assert.equal(Math.abs(q.c - p.c) + Math.abs(q.r - p.r), 1);
  });
  test('everyone has something to say for every occasion', () => {
    for (const p of PEOPLE) for (const k of ['hello', 'streak', 'edge', 'beaten', 'wrong', 'you', 'half', 'near', 'win', 'thanks', 'taken', 'gift', 'slow', 'race', 'deny', 'idle']) assert.ok(p.lines[k]?.length, p.id + ' ' + k);
  });
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = "../public/last-piece/js/save.js", KEY = "last-piece-v1";
  const { clean, finish, IDS } = await import(file);
  await checkSave({
    file, slug: "last-piece", check, levels: 0, counters: false,
    play: (d, i) => { finish(d, "sky-isles", i ? "medium" : "easy", i ? 700 : 90); finish(d, "viaduct", "easy", i ? 80 : 95); },
    all: (d) => { for (const id of IDS) { d.best[id] = 1; d.done[id] = 9; } for (let i = 1; i <= 20; i++) d.stars[i] = 3; Object.assign(d, { pic: "sunset-harbour", level: "medium", mode: "table", top: "walnut" }); },
    same: (raw) => { const d = structuredClone(raw); clean(d); return [d.best, Object.keys(d.done).sort()]; },
  });
  const t = new Table(LEVELS.medium, 21, "wide"); for (const p of t.pieces.slice(0, 25)) { t.put(p.g, p, p.hx, p.hy, 0); t.settle(p.g, "me"); }
  const kept = { pic: "sky-isles", mode: "solo", seats: [], table: t.save(), total: t.total, clock: 80, hints: 2, flags: {}, bestRun: 3 }, open = async (s) => (await openDevice(file, new Map([[KEY, JSON.stringify(s)]]))).d;
  check("save: a puzzle left half done comes back", (await open({ save: kept })).save?.table.level === "medium");
  const d = await open({ save: { ...kept, pic: "bakery-steps" }, pic: "nope", seats: [{ who: "rosa" }, { who: "rosa" }, 7], best: { "viaduct.easy": -4, x: 3 }, done: { "viaduct.easy": 2 } });
  check("save: values that can't be are put right", d.save === null && d.pic === "sky-isles" && d.seats.length === 1 && d.seats[0].brain === "any" && !Object.keys(d.best).length && d.done["viaduct.easy"] === 2 && d.unlocked === 20);
  const own = new Map(), one = await openDevice(file, own); one.store();
  own.set(KEY, JSON.stringify({ ...JSON.parse(own.get(KEY)), stars: { 1: 3, 4: 1 } })); finish(one.d, "sky-isles", "easy", 60); one.store();
  const now = JSON.parse(own.get(KEY)); check("save: keeps the stars the site put in the save, with every picture open", now.stars[1] === 3 && now.stars[4] === 1 && now.unlocked === 20 && now.last === 1);
  const a = { best: {}, done: {}, stars: {} };
  check("save: the hardest difficulty finished gives the stars, and only a faster time is a best time", finish(a, "viaduct", "hard", 900) && !finish(a, "viaduct", "hard", 950) && finish(a, "viaduct", "easy", 50) && !finish(a, "viaduct", "easy", 0) && a.stars[2] === 3 && a.best["viaduct.hard"] === 900 && a.done["viaduct.easy"] === 2);
}

await runParts(import.meta.url, [rules, brains, manners, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  last-piece");
