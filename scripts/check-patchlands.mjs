/**
 * Checks Patchlands: the rules of the mat, bots of every level, that a copy of a world which only hears what happened stays
 * the same to the last cell, and whole matches with friends over a slow, uneven connection: where you see yourself is
 * where the server will have you, and everything moves evenly.
 *
 *   npm run check:patchlands
 */
import assert from "node:assert/strict";
import { patchlands } from "../backend/src/rooms/games/patchlands.js";
import { Follower, STEP } from "../public/patchlands/follow.js";
import { brainOf, C, CELLS, levelOf, MODES, NAMES, OUT, R, SPEED, STYLES, World, WORN } from "../public/patchlands/world.js";
import { isPart, runParts } from "./parts.mjs";

let failed = 0;
const check = (name, ok, more = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${more}`); if (!ok) failed++; };
function test(name, fn) { try { check(name, true, fn() ?? ""); } catch (e) { check(name, false, e.stack.split("\n").slice(0, 6).join("\n")); } }
const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const same = (a, b, what) => assert.ok(Buffer.from(a).equals(Buffer.from(b)), what);

/** A world without rivals that think: spools are steered by hand. */
function table(n, { self = true } = {}) {
  const w = new World({ random: rng(3), log: [] }); w.mode = { ...MODES[1], self };
  for (let i = 0; i < n; i++) { const p = w.add({ name: `P${i}`, person: true, again: false }); w.settle(p, i * 20 - 20, 0); p.safe = 0; p.a = p.ta = 0; }
  return w;
}
const go = (w, p, a, seconds) => { p.ta = p.a = a; for (let k = 0; k < seconds * 60; k++) w.tick(1 / 60); };
const others = (w, ...ps) => { for (const p of w.players) p.hold = !ps.includes(p); };

function rules() {
  test("a loop claims what it closes in, and a trip along the rim the sliver beside it", () => {
    const w = table(1), p = w.players[0], before = w.count[1]; others(w, p);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) go(w, p, a, 1);
    assert.ok(!p.out && w.count[1] - before > 9 * 9 / C / C * .8, `${w.count[1] - before} cells`);
    assert.equal(w.count[1], w.owner.reduce((n, o) => n + (o === 1), 0)); assert.equal(w.owner.reduce((n, o) => n + (o !== OUT), 0), CELLS);
    assert.ok(w.log.some((e) => e[0] === "c"));
  });
  test("snipping, waxed thread, and three safe seconds", () => {
    for (const [wax, safe, dies] of [[0, 0, true], [99, 0, false], [0, 99, false]]) {
      const w = table(2), [p, q] = w.players; q.x = -10; others(w, p); go(w, p, 0, 1); p.wax = wax; p.safe = safe;
      w.settle(q, -13, 9); q.safe = 0; others(w, q); p.hold = false; p.go = 1e9; go(w, q, -Math.PI / 2, 1.5);
      assert.ok(p.th.x.length > 0 || !p.alive); assert.equal(p.alive, !dies, `wax ${wax}, safe ${safe}`); assert.equal(q.kills, dies ? 1 : 0); if (dies) assert.equal(w.count[1], 0);
    }
  });
  test("your own thread: tangled, but not on Easy", () => {
    for (const self of [true, false]) {
      const w = table(1, { self }), p = w.players[0]; others(w, p); go(w, p, 0, 1.2);
      for (let k = 0; k < 90; k++) { p.ta = p.a + 1; w.tick(1 / 60); }
      assert.equal(p.alive, !self);
    }
  });
  test("a bump: whoever is home wins", () => {
    const w = table(2), [p, q] = w.players; q.hold = true; p.x = -6; p.z = 0; p.a = p.ta = 0; w.tick(1 / 60); assert.ok(p.out); q.hold = false; q.go = 1e9;
    go(w, p, 0, .6); assert.ok(!p.alive && q.alive); assert.ok(w.log.some((e) => e[0] === "d" && e[3] === "bump"));
  });
  test("power-ups: speed, wax, and a swatch that also closes the loop", () => {
    const w = table(1), p = w.players[0]; others(w, p); go(w, p, 0, .5); assert.ok(p.out); const n = w.count[1];
    w.power(p, "swatch"); assert.ok(!p.out && w.count[1] > n + 700); w.power(p, "zip"); const x = p.x; go(w, p, 0, .5); assert.ok(p.x - x > SPEED * .5 * 1.3);
    w.power(p, "wax"); assert.ok(p.wax > w.T + 6);
  });
  test("losing nearly everything to a loop takes a spool off the mat", () => {
    const w = table(2), [p, q] = w.players, ring = [-20, 0, -20, -7, 7, -7, 7, 7, -20, 7, -20, 2];
    // a thread around the other's patch, with a point every half step
    const X = [], Z = []; for (let i = 0; i < ring.length - 2; i += 2) for (let k = 0; k < 60; k++) { X.push((ring[i] + (ring[i + 2] - ring[i]) * k / 60)); Z.push((ring[i + 1] + (ring[i + 3] - ring[i + 1]) * k / 60)); }
    X.forEach((x, i) => p.th.add(x, Z[i])); p.x = -20; p.z = 2; p.out = true; w.closeLoop(p); assert.ok(!q.alive && w.count[2] === 0); assert.equal(p.kills, 1);
  });
}

/** Bots of a difficulty for some minutes, a copy with other numbers for the spools, and one that comes in later. */
function copies(mode) {
  const { name, mix } = MODES[mode];
  test(`${name}: a copy stays the same, also one that starts in the middle`, () => {
    const random = rng(5 + mode), w = new World({ random, log: [] }), copy = new World(); w.mode = MODES[mode]; let late = null;
    for (let i = 0; i < 12; i++) { const person = i < 4, is = { name: NAMES[i], person, brain: brainOf(person ? 4 : levelOf(mix, random), STYLES[i % 4]) }; w.add(is); copy.add({ ...is }); w.spawn(w.players[i]); }
    const swap = (id) => (id === 3 ? 1 : id === 1 ? 3 : id), kinds = {}; let bytes = 0, best = 0;
    for (let k = 0; k < 30 * 180; k++) {
      w.tick(STEP); if (k % 2 === 0) continue;
      const news = JSON.parse(JSON.stringify(w.log)); bytes += JSON.stringify(news).length; w.log.length = 0; copy.T = w.T; if (late) late.T = w.T;
      for (const e of news) { kinds[e[0]] = (kinds[e[0]] ?? 0) + 1; copy.apply(e, swap); late?.apply(e); }
      best = Math.max(best, ...w.players.map((p) => w.pctOf(p.id)));
      if (k === 30 * 80 + 1) { late = new World(); for (const p of w.players) late.add({ name: p.name, person: p.person }); late.T = w.T; const data = JSON.stringify(w.pack()); assert.ok(data.length < 60_000, `${data.length} bytes`); late.unpack(JSON.parse(data)); same(late.owner, w.owner, "just packed"); }
    }
    same(copy.owner.map((o) => (o === OUT ? o : swap(o))), w.owner, "the copy"); same(late.owner, w.owner, "the one that came later");
    for (const c of [copy, late]) w.players.forEach((p, i) => { const q = c.players[c === copy ? swap(i + 1) - 1 : i]; assert.deepEqual([q.alive, q.kills], [p.alive, p.kills]); });
    assert.deepEqual(late.drops, w.drops); assert.ok(w.leader === late.leader || !late.lead(), "the leader"); assert.ok(best > 8 && kinds.c > 200 && kinds.d > 3, JSON.stringify(kinds));
    return `${kinds.c} loops, ${kinds.d} came apart, ${Math.round(bytes / 180)} bytes a second`;
  });
}

/** A whole match over the network. Everyone is steered by what they see on their own screen. */
function friends({ title, delay, wobble, level, people }) {
  test(title, () => {
    const random = rng(people * 7 + delay * 100), options = patchlands.options({ level, minutes: 2 }), g = patchlands.start({ chairs: people, options, random }), wire = [];
    // one way through the network: some take longer, and nobody overtakes
    const lines = new Map(); const post = (now, line, fn) => { const at = Math.max(now + delay + random() ** 3 * wobble, lines.get(line) ?? 0); lines.set(line, at); wire.push({ at, fn }); };
    const pages = [], truth = Array.from({ length: 8 }, () => []); let ahead = [], jumps = [], behind = [];
    const come = (chair, now) => {
      const view = JSON.parse(JSON.stringify(patchlands.view(g))), mine = view.seats[chair], map = (id) => (id === mine ? 1 : id === 1 ? mine : id), world = new World({ random }); world.mode = MODES[view.level];
      view.world.players.forEach((_, i) => { const d = view.world.players[map(i + 1) - 1]; world.add({ name: d.name, person: d.person }); }); world.unpack(view.world, map);
      const me = world.players[0], f = new Follower(world, { me, chair, map, now }); me.brain = brainOf(3 + (chair % 3)); pages.push({ chair, world, me, f, told: 0, was: null });
      f.onNew = () => {};
    };
    for (let i = 0; i < people; i++) come(i, 0);
    let now = 0, ticks = 0, joined = false, left = null; const auto = (i) => i === left;
    for (let frame = 0; !patchlands.over(g); frame++) {
      now += frame % 5 ? 1 / 60 : 1 / 40; // a screen that isn't quite even
      while ((ticks + 1) * STEP <= now) {
        ticks++; if (patchlands.over(g)) break; patchlands.tick(g, auto); g.seats.forEach((_, i) => { const p = g.spool(i); truth[i].push([ticks * STEP, p.x, p.z, p.alive && p.go < g.world.T]); });
        if (ticks === 900) { patchlands.join(g, people); joined = true; come(people, ticks * STEP); } // someone comes in
        if (ticks === 1800) left = 1; // and someone is away for a while
        if (ticks === 2300) left = null;
        if (ticks % 2 === 0) { const news = JSON.stringify(patchlands.frame(g)); assert.ok(news.length < 9000); for (const page of pages) post(ticks * STEP, `to ${page.chair}`, () => page.f.frame(JSON.parse(news), Math.max(now, page.last ?? 0))); }
      }
      wire.sort((a, b) => a.at - b.at); while (wire.length && wire[0].at <= now) wire.shift().fn();
      for (const page of pages) {
        const { world, me, f, chair } = page, dt = now - (page.last ?? now - 1 / 60); page.last = now; world.T += dt; f.step(now, dt); world.lead();
        if (me.alive && chair !== left) {
          if (world.T > me.think) world.think(me); if (world.T > me.look) world.reflex(me);
          if (now - page.told > .05 && (Math.abs(me.ta - page.sent) > .02 || now - page.told > .5)) { page.told = now; page.sent = me.ta; const a = me.ta, seq = f.steer(a, now); post(now, `from ${chair}`, () => patchlands.steer(g, chair, seq, a)); }
        }
        const here = me.alive && f.base ? [me.x, me.z] : null;
        if (here && page.was && now > 4 && chair !== left) { const v = Math.hypot(here[0] - page.was[0], here[1] - page.was[1]) / dt; page.moved = (page.moved ?? 0) + 1; if (f.base.wait <= 0 && page.moved > 60) jumps.push(v / (f.base.bits & 2 ? SPEED * 1.42 : SPEED)); } else page.moved = 0;
        page.was = here;
        if (here && page.moved > 90 && frame % 7 === 0) (page.asks ??= []).push([f.base.t + now - f.base.at, ...here]);
        for (const q of world.players) if (q !== me && q.alive && page.moved > 90 && frame % 11 === 0) { const s = g.world.players[f.map(q.id) - 1]; if (s.alive) behind.push(Math.hypot(s.x - q.x, s.z - q.z)); }
      }
    }
    for (const { fn } of wire.sort((a, b) => a.at - b.at)) fn();
    // where the page showed you, against where the server had you when it knew what you knew
    for (const { chair, asks } of pages) for (const [t, x, z] of asks ?? []) { const s = truth[chair][Math.round(t / STEP) - (truth[chair].length < ticks ? ticks - truth[chair].length : 0) - 1]; if (s?.[3]) ahead.push(Math.hypot(s[1] - x, s[2] - z)); }
    const at = (list, q) => list.sort((a, b) => a - b)[Math.floor(list.length * q)];
    for (const { world, f } of pages) same(world.owner.map((o) => (o === OUT ? o : f.map(o))), g.world.owner, "a page's mat");
    assert.ok(joined && jumps.length > 3000); const places = patchlands.over(g); assert.equal(places.length, people + 1); assert.ok(places.includes(0));
    const text = `you: ${at(ahead, .5).toFixed(2)} off, 95% under ${at(ahead, .95).toFixed(2)}; speed 1%–99%: ${at(jumps, .01).toFixed(2)}–${at(jumps, .99).toFixed(2)}; others ${at(behind, .5).toFixed(2)} behind`;
    assert.ok(at(ahead, .5) < .5 && at(ahead, .95) < 2 && at(jumps, .01) > .4 && at(jumps, .99) < 1.7, text);
    return text;
  });
}
const near = () => { friends({ title: "two friends nearby", delay: .02, wobble: .02, level: "medium", people: 2 }); friends({ title: "seven over a normal connection", delay: .05, wobble: .06, level: "hard", people: 7 }); };
const far = () => friends({ title: "three, far apart on phones", delay: .13, wobble: .15, level: "elite", people: 3 });

function server() {
  test("what a page sends is checked", () => {
    const g = patchlands.start({ chairs: 2, options: patchlands.options({ level: "x", minutes: 99 }), random: rng(1) });
    assert.deepEqual(patchlands.options({ level: "x", minutes: 99 }), { level: "medium", minutes: 3 });
    for (const [seq, a] of [["1", 0], [1, "0"], [1, NaN], [1, Infinity], [1.5, 0], [1, null], [undefined, undefined], [1, {}]]) assert.equal(patchlands.steer(g, 0, seq, a), false);
    assert.ok(patchlands.steer(g, 0, 1, 1e6)); assert.ok(Math.abs(g.spool(0).ta) <= Math.PI);
  });
  test("everyone wears something else, also when people come and go", () => {
    for (let people = 1; people <= WORN.length; people++) {
      const g = patchlands.start({ chairs: people, options: patchlands.options({}), random: rng(people) });
      for (let i = people; i < WORN.length; i++) patchlands.join(g, i);
      patchlands.join(g, 0); assert.equal(new Set(g.worn).size, 12); assert.equal(new Set(g.seats).size, WORN.length); g.seats.forEach((id, i) => assert.equal(g.worn[id - 1], WORN[i]));
      for (let k = 0; k < 60; k++) patchlands.tick(g, () => false); assert.ok(g.world.players.filter((p) => p.alive).length > 3);
    }
  });
  test("a match goes on after the server was replaced", () => {
    const random = rng(8), g = patchlands.start({ chairs: 3, options: patchlands.options({ level: "hard" }), random }); for (let k = 0; k < 2400; k++) patchlands.tick(g, () => true);
    const h = patchlands.revive(JSON.parse(JSON.stringify(g)), random); same(h.world.owner, g.world.owner, "the mat"); assert.deepEqual([h.k, h.ends, h.seats, h.worn], [g.k, g.ends, g.seats, g.worn]);
    for (let k = 0; k < 2400; k++) patchlands.tick(h, () => true); assert.ok(h.world.players.some((p) => h.world.pctOf(p.id) > 4)); assert.ok(h.world.players.every((p) => Math.hypot(p.x, p.z) <= R));
  });
}

await runParts(import.meta.url, [rules, server, () => { copies(0); copies(2); }, () => { copies(1); copies(3); }, near, far]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  patchlands");
