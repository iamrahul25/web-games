/**
 * Checks Last Bite (public/last-bite) without a browser: whole matches of 50 monsters in all four arenas and at every strength, the rules
 * of biting, eating, growing and smashing, the city, that a better player finishes higher, the numbers in the texts, and the save on two
 * devices, a broken one and the server's limits.
 *
 *   npm run check:last-bite
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { ARENAS, brainFor, DIFFICULTIES, JAWS, MAX_LEVEL, MONSTERS, MUTATIONS, noUpgrades, radiusFor, ringRadius, SIZE_AT, sizeFor, THINGS, upgradeCost, UPGRADES } from "../public/last-bite/js/data.js";
import { Match } from "../public/last-bite/js/game.js";
import { rng } from "../public/last-bite/js/util.js";
import { buildWorld, inFloor, nearest } from "../public/last-bite/js/world.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { check(name, true, fn() ?? ""); } catch (e) { check(name, false, e.message); } };

const you = (o = {}) => ({ name: "You", monster: "gnaw", jaws: "nippers", color: "#1fa2f0", upgrades: noUpgrades(), ...o });
function playOut(o) { const m = new Match({ player: you(), auto: 0.8, ...o }); while (!m.over && m.time < 300) { m.step(1 / 40); m.events.length = 0; } return m; }
const idle = (o) => new Match({ arena: "maple", skill: 0.3, seed: 3, player: you(o) });

/** What must be true of any finished match. */
function whole(arena, skill, seed, adaptive = false) {
  test(`${arena} at skill ${skill} plays to one winner`, () => {
    const m = playOut({ arena, skill, seed, adaptive });
    assert.ok(m.over, "someone won"); assert.ok(m.time < 245, `ended by ${m.time.toFixed(0)}s`);
    assert.equal(m.monsters.filter((o) => o.alive).length, 1);
    assert.deepEqual(m.monsters.map((o) => o.place).sort((a, b) => a - b), Array.from({ length: 50 }, (_, i) => i + 1));
    for (const o of m.monsters) { assert.ok(Number.isFinite(o.x + o.y + o.hp + o.mass + o.bones), "no broken numbers"); assert.ok(o.x >= 0 && o.x <= 6000 && o.y >= 0 && o.y <= 6000); }
    return `${m.time.toFixed(0)} s`;
  });
}
/** How a player of one strength does against rivals of another. */
function places(name, auto, skill, low, high) {
  const n = 6, all = Array.from({ length: n }, (_, k) => playOut({ arena: "maple", skill, seed: 700 + k, auto }).player.place), mean = all.reduce((a, b) => a + b) / n;
  check(name, mean >= low && mean <= high, `places ${all.join(", ")}`);
}

function rules() {
  // Puts one rival in front of the player and clears everyone else away.
  function duel(o) {
    const m = idle(o), [p, r] = m.monsters; for (const x of m.monsters.slice(2)) { x.x = 50; x.y = 50; x.riseT = 1e9; } m.zombies = []; m.pickups = []; m.respawn = () => {};
    m.world.grid.clear(); p.riseT = r.riseT = 0; p.x = 3000; p.y = 3000; r.x = 3090; r.y = 3000; r.ai = null; r.brain = null; r.input = { x: 0, y: 0, aim: 0, bite: false }; r.spec = MONSTERS[0]; r.jaws = JAWS[0]; r.maxHp = r.hp = 500; r.k.thorns = 0; r.k.regen = 0; p.load = 1; p.ang = 0; p.input.aim = 0; return { m, p, r };
  }
  const run = (m, s) => { const seen = []; for (let i = 0; i < s * 60; i++) { m.step(1 / 60); seen.push(...m.events.splice(0)); } return seen; };

  test('every arena has 50 clear manholes outside buildings', () => { for (const a of ARENAS) for (const seed of [1, 2, 3]) { const w = buildWorld(rng(seed), a); assert.equal(w.holes.length, 50); for (const h of w.holes) { assert.ok(!inFloor(w, h.x, h.y, 20)); for (const t of w.things) assert.ok(nearest(t, h.x, h.y).d > 30, `${a.id} ${t.kind}`); } } });
  test('every building has a door', () => { for (const a of ARENAS) { const w = buildWorld(rng(5), a), doors = w.things.filter(t => t.kind === 'door'); assert.ok(w.floors.length > 5); for (const f of w.floors) assert.ok(doors.some(d => d.x > f.x - 9 && d.x < f.x + f.w + 9 && d.y > f.y - 9 && d.y < f.y + f.h + 9)); } });
  test('a lunge bites the rival in front and empties the jaws', () => { const { m, p, r } = duel(); p.input.bite = true; m.step(1 / 60); p.input.bite = false; run(m, 0.3); assert.ok(r.hp < 500); assert.ok(p.load < 0.5); });
  test('a loaded bite is needed: holding the button does not bite faster than the jaws recharge', () => { const { m, p } = duel(); p.input.bite = true; const n = run(m, 3).filter(e => e.type === 'lunge').length; assert.ok(n >= 2 && n <= 4, String(n)); });
  test('biting from behind does half as much again', () => { const hit = ang => { const { m, p, r } = duel(); r.ang = ang; p.input.bite = true; m.step(1 / 60); p.input.bite = false; r.input.aim = ang; const e = run(m, 0.25).find(x => x.type === 'bite'); return e.dmg; }; assert.ok(Math.abs(hit(0) / hit(Math.PI) - 1.5) < 0.01); });
  test('the last bite pays out, grows the winner and drops loot', () => { const { m, p, r } = duel(); r.hp = 1; const before = m.alive; p.input.bite = true; run(m, 0.3); assert.ok(!r.alive); assert.equal(r.place, before); assert.equal(p.kills, 1); assert.ok(p.mass > 5 && p.bones > 30); assert.ok(m.pickups.length >= 2); });
  test('tongues feed you, and food makes you bigger', () => { const { m, p, r } = duel(); r.x = 5000; for (let i = 0; i < 12; i++) Object.assign(m.addZombie(3050, 2980 + i * 3, false), { kind: 'shambler', hp: 1, meat: 1, r: 11 }); run(m, 6); assert.ok(p.zombies >= 9, String(p.zombies)); assert.ok(p.size >= 2); });
  test('walls resist small monsters and break for big ones', () => { const { m, p, r } = duel(); r.x = 5000; const t = { id: 9e5, kind: 'wall', x: 3080, y: 3000, hl: 9, hw: 40, ang: 0, cos: 1, sin: 0, hp: 80, max: 80, dead: false, reach: 41 }; m.world.grid.addBox(t, 3071, 2960, 3089, 3040); p.input.bite = true; run(m, 3); assert.equal(t.hp, 80); m.feed(p, 200); assert.ok(p.canBreak(t)); run(m, 5); assert.ok(t.dead); });
  test('the dark hurts and the light does not', () => { const { m, p } = duel(); m.time = 150; p.x = 200; p.y = 200; const hp = p.hp; run(m, 1); assert.ok(p.hp < hp); const { m: n, p: q } = duel(); const h = q.hp; run(n, 1); assert.equal(q.hp, h); });
  test('growing offers a pick of three, and the pick changes you', () => { const { m, p } = duel(); m.feed(p, 10); assert.equal(p.offers.length, 1); assert.equal(new Set(p.offers[0]).size, 3); const d = p.k.dmg; m.mutate(p, 'jaw'); assert.ok(p.k.dmg > d); assert.equal(p.offers.length, 0); });
  test('teeth do what they say', () => { const bite = jaws => { const { m, p, r } = duel({ jaws }); p.hp = 50; p.calmT = 0; p.k.regen = 0; p.input.bite = true; m.step(1 / 60); p.input.bite = false; run(m, 0.25); return { p, r, m }; }; assert.ok(bite('venom').r.slowT > 1); assert.ok(bite('leech').p.hp > 55); const b = bite('saw'), h = b.r.hp; run(b.m, 2); assert.ok(b.r.hp < h - 5); });
  test('ring only ever shrinks, down to nothing', () => { let last = 1e9; for (let t = 0; t < 240; t++) { const r = ringRadius(t); assert.ok(r <= last); last = r; } assert.equal(last, 0); });
  test('upgrades cost more each level and sizes climb', () => { for (let i = 1; i < MAX_LEVEL; i++) assert.ok(upgradeCost(i) > upgradeCost(i - 1)); for (let s = 2; s < SIZE_AT.length; s++) { assert.equal(sizeFor(SIZE_AT[s]), s); assert.ok(radiusFor(s) > radiusFor(s - 1)); } });
  test('harder means sharper', () => { const l = DIFFICULTIES.filter(d => d.skill != null).map(d => brainFor(d.skill)); for (let i = 1; i < l.length; i++) { assert.ok(l[i].think < l[i - 1].think && l[i].aim < l[i - 1].aim && l[i].dmg > l[i - 1].dmg && l[i].sight > l[i - 1].sight); } });
  test('ids are unique', () => { for (const list of [MONSTERS, JAWS, MUTATIONS, UPGRADES, ARENAS]) assert.equal(new Set(list.map(x => x.id)).size, list.length); assert.ok(THINGS.wall); });
  const n = [ARENAS, DIFFICULTIES, MONSTERS, JAWS, UPGRADES, MUTATIONS].map((l) => l.length).join();
  check("the numbers in the texts are right", n === "4,5,10,7,8,11" && MAX_LEVEL === 10 && SIZE_AT.length === 13 && ARENAS.map((a) => a.crowns).join() === "0,1,3,6" && ringRadius(232) === 0, n);
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = "../public/last-bite/js/save.js", { levelOf, nextRating, payout, starsFor } = await import(file);
  await checkSave({
    file, slug: "last-bite", check, levels: DIFFICULTIES.length,
    play: (d, i) => { d.bones += 400 + i; d.bones -= 130; d.genes += 30; d.genes -= 10; d.crowns += 1 + i; d.matches += 3; d.kills += 9 + i; d.eaten += 70; d.best = i ? 1 : 7; d.upgrades.strength = 2 + i; d.upgrades.hide = 3 - i; d.monsters.push(i ? "brick" : "skitter"); d.monster = i ? "brick" : "skitter"; d.arena = "dock"; d.rating = i ? .4 : .3; },
    all: (d) => { for (const k of ["bones", "genes", "crowns", "matches", "kills", "eaten"]) d[k] = 9e8; d.best = 1; for (const u of UPGRADES) d.upgrades[u.id] = MAX_LEVEL; d.monsters = MONSTERS.map((m) => m.id); d.jaws = JAWS.map((j) => j.id); d.monster = "sovereign"; d.teeth = "king"; d.arena = "night"; d.difficulty = "elite"; d.rating = 1; },
    same: (d) => [d.bones, d.genes, d.crowns, d.matches, d.kills, d.eaten, d.best, d.upgrades, [...d.monsters].sort(), d.monster, d.arena, d.rating],
  });
  const load = async (raw) => (await openDevice(file, new Map([["last-bite-v1", JSON.stringify(raw)]]))).d;
  const s = await load({ bones: -5, genes: "x", crowns: 2, upgrades: { strength: 99, hide: "a" }, monsters: ["nope", "brick"], monster: "sovereign", jaws: null, rating: null, arena: "night", color: "red" });
  check("save: a damaged one is repaired", s.bones === 0 && s.genes === 0 && s.upgrades.strength === 10 && s.upgrades.hide === 0 && s.monsters.join() === "gnaw,brick" && s.monster === "gnaw" && s.teeth === "nippers" && s.arena === "maple" && s.rating === 0.25 && s.color.startsWith("#"));
  check("stars: three for a win, two for the last five, one for the last fifteen", [1, 2, 5, 6, 15, 16, 50].map(starsFor).join() === "3,2,2,1,1,0,0" && DIFFICULTIES.map((d) => levelOf({ difficulty: d.id })).join() === "1,2,3,4,5");
  test("winning pays best and moves Adaptive up; losing early moves it down", () => {
    const s = { arena: "maple", difficulty: "medium", rating: 0.3 }, w = payout({ place: 1, bones: 100, genes: 0 }, s), l = payout({ place: 40, bones: 100, genes: 0 }, s);
    assert.ok(w.bones > l.bones && w.crown === 1 && l.crown === 0); assert.ok(nextRating(0.5, 1) > 0.5 && nextRating(0.5, 45) < 0.5); assert.ok(nextRating(1, 1) <= 1 && nextRating(0, 50) >= 0);
  });
}

await runParts(import.meta.url, [
  rules, saves,
  () => { whole("maple", 0.05, 11); whole("maple", 0.68, 12); }, () => { whole("dock", 0.35, 13); whole("dock", 1, 14); },
  () => { whole("frost", 0.35, 21); whole("frost", 1, 22); }, () => { whole("night", 0.05, 23); whole("night", 0.68, 24, true); },
  () => places("a good player does well on Easy", 0.7, 0.05, 1, 5), () => places("a poor player goes out early on Elite", 0.2, 1, 20, 50),
]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  last-bite");
