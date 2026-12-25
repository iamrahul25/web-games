/**
 * Checks Blind Salvo (public/blind-salvo) without a browser: every rule and weapon, legal fleets on 100 seas of each board, whole matches
 * between bots on all ten boards, that a better bot really is better and never sees more than a player could, the numbers in the texts,
 * and the save on two devices, a broken one and the server's limits.
 *
 *   npm run check:blind-salvo
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { allForms, BOARDS, boardById, LEVELS, WEAPONS } from "../public/blind-salvo/js/boards.js";
import { fits, fleetFits, makeTerrain, Match, randomFleet, Sea, shipCells } from "../public/blind-salvo/js/engine.js";
import { adaptAfter, adaptiveSkill, think } from "../public/blind-salvo/js/brain.js";
import { rng } from "../public/blind-salvo/js/util.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { check(name, true, fn() ?? ""); } catch (e) { check(name, false, e.message); } };

/** Two bots play one match. An illegal shot or a match without an end throws. */
function duel(board, skills, seed, first = 0, watch) {
  const r = rng(seed), t = makeTerrain(board, r);
  const m = new Match(board, t, [randomFleet(board, t, r, skills[0]), randomFleet(board, t, r, skills[1])], r, first);
  for (let guard = 0; m.winner < 0; guard++) {
    assert.ok(guard < 2000, `${board.id} never ended`);
    const p = m.turn, sea = m.seas[1 - p], ready = Object.keys(board.arms).filter((k) => k !== "cannon" && m.ready(p, k));
    const s = think(sea, sea.view(), ready, skills[p], r), out = m.shoot(s.wid, s.x, s.y, s.dir);
    assert.ok(out, `illegal shot ${JSON.stringify(s)}`);
    watch?.(m, out);
  }
  return m;
}
function matches(...boards) {
  for (const b of boards) test(`${b.name}: matches run to a proper finish`, () => {
    for (let k = 0; k < 6; k++) {
      const m = duel(b, [k / 5, 1 - k / 5], 50 + k, k % 2, (g, o) => { if (o.then.some((s) => s.t === "erupt")) assert.ok(g.winner < 0); });
      assert.ok(m.seas[1 - m.winner].dead && !m.seas[m.winner].dead);
    }
  });
}
const play1 = () => matches(...BOARDS.slice(0, 5)), play2 = () => matches(...BOARDS.slice(5, 8)), play3 = () => matches(BOARDS[8]), play4 = () => matches(BOARDS[9]);
function ladder() {
  const [easy, medium, hard, elite] = LEVELS.map((l) => l.skill), b = BOARDS[0], n = 40;
  for (const [name, up, low, least] of [["Medium beats Easy", medium, easy, 25], ["Hard beats Medium", hard, medium, 24], ["Elite beats Easy", elite, easy, 34]]) {
    let won = 0; for (let k = 0; k < n; k++) if (duel(b, [up, low], 900 + k, k % 2).winner === 0) won++;
    check(name, won >= least, `${won} of ${n} on ${b.name}`);
  }
}

function rules() {
  const blank = b => ({ w: b.w, h: b.h, void: Array(b.w * b.h).fill(false), rock: Array(b.w * b.h).fill(false), ice: Array(b.w * b.h).fill(false) });
  // A small made-up board: one two-square ship at A1-B1, one three-square ship at A3-C3.
  const mini = (rules = {}, extra = {}) => ({ ...boardById('open'), w: 6, h: 6, rules, fleet: [{ shape: 'I2', name: 'a' }, { shape: 'I3', name: 'b' }], ...extra });
  const spots = [{ x: 0, y: 0, rot: 0, flip: false }, { x: 0, y: 2, rot: 0, flip: false }];
  const all = Object.fromEntries(Object.keys(WEAPONS).map(k => [k, { ...WEAPONS[k], id: k, n: k === 'cannon' ? undefined : 9 }]));
  const start = (rules, extra) => { const b = mini(rules, { arms: all, ...extra }); return new Match(b, blank(b), [spots, spots], rng(1)); };

  test('shapes have the right number of distinct turns', () => {
    assert.deepEqual(['I4', 'V3', 'L4', 'S4', 'T4', 'P5', 'T5', 'U5', 'Z5', 'X5'].map(s => allForms(s).length), [2, 4, 8, 4, 4, 8, 4, 4, 4, 1]);
  });
  test('every board: random fleets are always legal, on 100 seas each', () => {
    for (const b of BOARDS) for (let k = 0; k < 100; k++) {
      const r = rng(k), t = makeTerrain(b, r), f = randomFleet(b, t, r, k % 2);
      assert.ok(f, b.id); assert.ok(fleetFits(b, t, f), b.id);
    }
  });
  test('overlaps, rocks and edges are refused', () => {
    const b = mini(), t = blank(b);
    assert.ok(!fits(b, t, [spots[0], { ...spots[0] }], 1));
    assert.ok(!fits(b, t, [{ ...spots[0], x: 5 }, spots[1]], 0));
    t.rock[1] = true; assert.ok(!fits(b, t, spots, 0));
  });
  test('sinking, winning and turn order', () => {
    const m = start();
    assert.equal(m.shoot('cannon', 5, 5).shot.events[0].t, 'miss'); assert.equal(m.turn, 1, 'a miss passes the turn');
    m.shoot('cannon', 5, 5); assert.equal(m.turn, 0);
    const o = m.shoot('cannon', 0, 0); assert.equal(o.shot.events[0].t, 'hit'); assert.equal(m.turn, 0, 'a hit keeps it');
    assert.deepEqual(o.then, [{ t: 'again', p: 0 }]);
    assert.equal(m.shoot('cannon', 0, 0), null, 'no firing twice at one square');
    assert.equal(m.shoot('cannon', 1, 0).shot.events[0].sunk, 0);
    for (let x = 0; x < 3; x++) assert.ok(m.shoot('cannon', x, 2));
    assert.equal(m.winner, 0); assert.equal(m.shoot('cannon', 5, 0), null);
  });
  test('torpedo stops at the first ship, and at rocks', () => {
    const m = start(), e = m.shoot('torpedo', 0, 2, 2).shot.events;
    assert.deepEqual(e.map(v => v.t), ['miss', 'miss', 'miss', 'hit']); assert.equal(e[3].i, 2 * 6 + 2);
    const b = mini(), t = blank(b); t.rock[2 * 6 + 4] = true;
    assert.equal(new Sea(b, t, spots).fire('torpedo', 0, 2, 2).events.length, 1);
  });
  test('broadside, cluster, depth charge and artillery cover their squares', () => {
    const s = () => new Sea(mini(), blank(mini()), spots);
    assert.equal(s().fire('broadside', 0, 2, 0).events.filter(e => e.t === 'hit').length, 3);
    assert.equal(s().fire('cluster', 1, 1).events.length, 5); assert.equal(s().fire('cluster', 0, 0).events.length, 3);
    assert.equal(s().fire('depth', 1, 1).events.length, 9); assert.equal(s().fire('barrage', 2, 2).events.length, 6);
  });
  test('sonar counts, and clears its patch once everything in it is found', () => {
    const s = new Sea(mini(), blank(mini()), spots);
    assert.equal(s.fire('sonar', 1, 1).scan.count, 5);
    assert.equal(s.fire('sonar', 4, 4).cleared.length, 9);
    s.fire('flare', 1, 0); assert.equal(s.scanLeft(s.scans[0]), 3);
    assert.equal(s.fire('hydro', 0, 2, 0).scan.count, 3);
  });
  test('seeker takes the nearest ship square, or clears the patch', () => {
    const s = new Sea(mini(), blank(mini()), spots);
    assert.equal(s.fire('seeker', 2, 3).events[0].i, 14);
    s.fire('seeker', 4, 5); assert.equal(s.view().cells[5 * 6 + 5], 'clear');
  });
  test('ice takes one shell, torpedoes go under it', () => {
    const b = mini(), t = blank(b); t.ice[0] = t.ice[1] = true;
    const s = new Sea(b, t, spots);
    assert.equal(s.fire('cannon', 0, 0).events[0].t, 'crack'); assert.equal(s.fire('cannon', 0, 0).events[0].t, 'hit');
    assert.equal(s.fire('torpedo', 0, 0, 2).events.at(-1).t, 'hit');
  });
  test('mines, going again after a hit, salvo, recharge', () => {
    let m = start(); m.seas[1].mine[35] = true;
    m.shoot('cannon', 5, 5); m.shoot('cannon', 5, 5);
    assert.equal(m.turn, 1, 'the player who hit the mine sits out'); m.shoot('cannon', 5, 4); assert.equal(m.turn, 0);
    // a special weapon that hits goes again too, a scan does not, and a mine ends the turn even when the same shot hits
    m = start(); m.shoot('cluster', 0, 0); assert.equal(m.turn, 0); m.shoot('sonar', 1, 2); assert.equal(m.turn, 1);
    m = start(); m.seas[1].mine[6] = true; m.shoot('cluster', 0, 0); assert.equal(m.turn, 1); m.shoot('cannon', 5, 5); assert.equal(m.turn, 1, 'and costs the next one');
    // up to five shots a turn: only a miss uses one up
    m = start({ salvo: 5 }); assert.equal(m.shotsLeft, 2); m.shoot('cannon', 0, 0); m.shoot('cannon', 1, 0); assert.equal(m.shotsLeft, 2);
    m.shoot('cannon', 5, 0); assert.deepEqual([m.turn, m.shotsLeft], [0, 1]); m.shoot('cannon', 5, 1); assert.deepEqual([m.turn, m.shotsLeft], [1, 1], 'one ship left, one shot');
    m = start({}, { arms: { cannon: all.cannon, sonar: { ...all.sonar, n: undefined, cd: 2 } } });
    m.shoot('sonar', 1, 1); let gap = 0;
    for (let i = 0; !m.ready(0, 'sonar') || m.turn; i++) { if (m.turn === 0) gap++; m.shoot('cannon', i % 6, 3 + (i / 6 | 0)); }
    assert.equal(gap, 2);
  });
  test('the decoy does not keep a fleet alive', () => {
    const b = mini({}, { fleet: [{ shape: 'I2', name: 'duck', decoy: true }, { shape: 'I3', name: 'b' }] }), s = new Sea(b, blank(b), spots);
    for (let x = 0; x < 3; x++) s.fire('cannon', x, 2);
    assert.ok(s.dead);
  });
  test('eruptions hit both seas and never finish a fleet', () => {
    const m = start({ erupt: 4 });
    for (const s of m.seas) { s.fire('cannon', 0, 0); s.fire('cannon', 1, 0); s.fire('cannon', 0, 2); s.fire('cannon', 1, 2); }
    for (let i = 0; i < 9; i++) m.erupt();
    assert.ok(!m.seas[0].dead && !m.seas[1].dead);
  });
  test('the view gives nothing away', () => {
    const b = boardById('blackout'), r = rng(4), t = makeTerrain(b, r), v = new Sea(b, t, randomFleet(b, t, r), r).view();
    assert.ok(v.cells.every(c => c === 'open' || c === 'rock')); assert.ok(!('mine' in v) && !('ship' in v));
    // Silent board: a sunk ship still looks like plain hits.
    const s = new Sea(mini({ silent: true }), blank(mini()), spots); s.fire('cannon', 0, 0); s.fire('cannon', 1, 0);
    assert.equal(s.view().cells[0], 'hit'); assert.equal(s.view().ships.length, 2);
  });
  test('adaptive drifts the right way and stays in range', () => {
    assert.ok(adaptAfter(.5, true, 1) > adaptAfter(.5, true, 0)); assert.ok(adaptAfter(.5, false, 0) < .5);
    assert.equal(adaptAfter(.99, true, 1), 1); assert.ok(adaptiveSkill(.5, 1, .2) < .5);
    assert.equal(shipCells({ shape: 'I2' }, spots[0]).length, 2);
  });
  const sizes = BOARDS.map((b) => `${b.w}x${b.h}:${b.fleet.length}`).join(" "), n = [BOARDS.length, LEVELS.length, Object.keys(WEAPONS).length].join();
  check("the numbers in the texts are right", n === "10,5,10" && sizes.startsWith("10x10:5 8x8:4 ") && sizes.endsWith(" 14x14:9") && boardById("grand").arms.flare.n === 1 && Object.keys(boardById("grand").arms).length === 10, `${n} ${sizes}`);
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = "../public/blind-salvo/js/save.js", { starsFor, WINS } = await import(file);
  await checkSave({
    file, slug: "blind-salvo", check, levels: BOARDS.length, counters: false,
    play: (d, i) => { d.beat.push(i ? "ice-hard" : "open-easy"); d.level = i ? "hard" : "easy"; d.adapt = i ? .6 : .2; },
    all: (d) => { d.beat = [...WINS]; for (let i = 1; i <= BOARDS.length; i++) d.stars[i] = 3; Object.assign(d, { level: "elite", adapt: 1 }); },
    same: (d) => [[...d.beat].sort(), d.level, d.adapt],
  });
  check("stars: one for Easy, two for Medium, three from Hard", LEVELS.slice(0, 4).map((l) => starsFor(l.skill)).join() === "1,2,3,3");
  const c = await openDevice(file, new Map([["blind-salvo-v1", '{"board":"nope","level":7,"mode":"x","adapt":9,"beat":["open-easy","zzz","open-easy"]}']]));
  check("save: a wrong board, level or win is put right", c.d.board === "open" && c.d.level === "medium" && c.d.mode === "bot" && c.d.adapt === .32 && c.d.beat.join() === "open-easy");
}

await runParts(import.meta.url, [rules, play1, play2, play3, play4, ladder, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  blind-salvo");
