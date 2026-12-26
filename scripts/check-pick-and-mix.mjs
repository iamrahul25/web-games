/**
 * Checks Pick & Mix (public/pick-and-mix) without a browser: the rules of the board, all 1,000 levels (settled at the start, a move to
 * make, sound as they are played, and won by a plain player), how the difficulty climbs, and the save, broken ones too.
 *
 *   npm run check:pick-and-mix
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { Game, K, N, parseLevel, S, W } from "../public/pick-and-mix/engine.js";
import { LEVELS, UNLOCK } from "../public/pick-and-mix/levels.js";
import { NEWS, stopOf, WORLDS } from "../public/pick-and-mix/worlds.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message.split("\n")[0]); } };

// ---------- a careful but ordinary player: looks one move ahead, never further ----------
const SPEC = [0, 2.2, 2.2, 3, 1.6, 6, 1];
function worth(g) {
  // Higher is better. What is left to do, plus what is ready to use.
  const { P, L } = g; let v = 0; const need = {};
  for (let i = 0; i < g.left.length; i++) {
    const [t, n] = L.g[i];
    if (t === 'score') v += Math.min(g.score, n) / 110; else { v -= g.left[i] * (t === 'apple' || t === 'ginger' ? 14 : t[0] === 'c' && t.length === 2 ? 1 : t === 'jam' || t === 'honey' ? 3 : 5); need[t] = g.left[i]; }
  }
  for (const c of P.cells) {
    const k = g.kind[c];
    if (k === K.CANDY) { v += SPEC[g.spec[c]]; if (g.lock[c]) v -= need.lock ? 1 : .9; if (g.timer[c]) v -= g.timer[c] < 5 ? 14 : 3; }
    else if (k === K.FROST) v -= g.hp[c] * 1.1; else if (k === K.CHOC) v -= 1.5; else if (k === K.BAG) v -= g.hp[c] * 1.4; else if (k === K.WHEEL) v -= .7;
    else if (k === K.APPLE) { let d = 0; for (let u = P.down[c]; u >= 0; u = P.down[u]) d++; v -= d * 1.6; }
    if (g.jam[c]) v -= g.jam[c] * (need.ginger ? 1.6 : 1.2);
  }
  return v;
}
const sims = new Map();
function choose(g, rand) {
  let sim = sims.get(g.P); if (!sim) { sims.clear(); sims.set(g.P, sim = new Game(g.P, 7, false)); }
  let list = g.listMoves(), best = null, bv = -1e9;
  if (list.length > 14) { // people do not see every move
    const special = list.filter(([a, b]) => g.isCombo(a, b)); for (let i = list.length - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
    list = special.concat(list.slice(0, 14));
  }
  for (const m of list) {
    sim.copy(g); sim.r = (rand() * 4e9) >>> 0; sim.swap(m[0], m[1]);
    const v = worth(sim) + rand() * 2.5; if (v > bv) { bv = v; best = m; }
  }
  return best;
}
function play(P, seed, cap = 90) {
  // Play with plenty of moves. Returns how many it took, or -1 if it never got there.
  const g = new Game(P, seed, false); g.moves = 999; let r = seed ^ 0x5bd1e995;
  const rand = () => { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((r ^ r >>> 13) >>> 0) / 4294967296; };
  let used = 0; const at = [];
  while (!g.done() && !g.over && used < cap) { const m = choose(g, rand); if (!m) return { used: -1, why: 'nomove' }; g.swap(m[0], m[1]); used++; at.push(g.score); }
  return { used: g.done() ? used : -1, why: g.dead || (g.done() ? 'won' : 'cap'), score: g.score, game: g };
}

function rules() {
  const at = (x, y) => y * W + x;
  const level = (o = {}) => ({ b: '.'.repeat(N), g: [['score', 1e9]], m: 50, c: 5, s: [1, 2, 3], f: 0, t: 0, sq: 1, ...o });
  // A full tray with no match on it, then `X` marks painted in a color nothing else uses.
  function tray(marks, o) {
    const G = new Game(level(o), 5);
    for (const c of G.P.cells) if (G.kind[c] === K.CANDY) { G.col[c] = (c % W + 2 * ((c / W) | 0)) % 5; G.spec[c] = 0; }
    for (const [x, y, col = 5] of marks) G.col[at(x, y)] = col;
    assert.equal(G.findGroups().length, 0, 'the tray must start without a match'); return G;
  }
  const made = ph => ph.find(p => p.p === 'clear').ev.filter(e => e.k === 'make').map(e => e.spec);
  const popped = p => p.ev.filter(e => e.k === 'pop').length;
  const whole = G => { for (const c of G.P.cells) assert.notEqual(G.kind[c], K.NONE, `cell ${c} is empty`); };

  test('three in a row clears and costs one move', () => {
    const G = tray([[2, 4], [3, 4], [4, 5]]), ph = G.swap(at(4, 5), at(4, 4));
    assert.equal(G.moves, 49); assert.deepEqual(made(ph), []); assert.equal(popped(ph.find(p => p.p === 'clear')), 3); assert.ok(G.score >= 60); whole(G);
  });
  test('a swap that lines nothing up is refused and free', () => {
    const G = tray([]); let c = G.P.cells.find(c => c % W < 8 && !G.legal(c, c + 1)); assert.equal(G.swap(c, c + 1), null); assert.equal(G.moves, 50);
  });
  test('four in a line makes a striped sweet', () => {
    const G = tray([[2, 4], [3, 4], [5, 4], [4, 5]]), m = made(G.swap(at(4, 5), at(4, 4))); assert.equal(m.length, 1); assert.ok(m[0] === S.H || m[0] === S.V);
  });
  test('five in a line makes a gobstopper', () => { const G = tray([[2, 4], [3, 4], [5, 4], [6, 4], [4, 5]]); assert.deepEqual(made(G.swap(at(4, 5), at(4, 4))), [S.GOB]); });
  test('an L makes a wrapped sweet', () => { const G = tray([[2, 4], [3, 4], [4, 2], [4, 3], [5, 4]].slice(0, 4).concat([[4, 5]])); assert.deepEqual(made(G.swap(at(4, 5), at(4, 4))), [S.WRAP]); });
  test('a square makes a flying saucer once they are unlocked, and nothing before', () => {
    const m = [[3, 4], [3, 5], [4, 5], [5, 4]];
    assert.deepEqual(made(tray(m).swap(at(5, 4), at(4, 4))), [S.SAUCER]); assert.equal(tray(m, { sq: 0 }).swap(at(5, 4), at(4, 4)), null);
  });

  const pair = (a, b, marks = []) => { const G = tray(marks); G.spec[at(4, 4)] = a; G.spec[at(5, 4)] = b; return G.swap(at(4, 4), at(5, 4)).find(p => p.p === 'clear'); };
  test('stripe with stripe clears a cross', () => assert.ok(popped(pair(S.H, S.V)) >= 17));
  test('stripe with wrap clears three rows and three columns', () => assert.ok(popped(pair(S.H, S.WRAP)) >= 45));
  test('wrap with wrap clears a five by five', () => assert.ok(popped(pair(S.WRAP, S.WRAP)) >= 24));
  test('gobstopper with a sweet clears its color', () => { const G = tray([]); G.spec[at(4, 4)] = S.GOB; const col = G.col[at(5, 4)], n = G.P.cells.filter(c => c !== at(4, 4) && G.col[c] === col).length; const ph = G.swap(at(4, 4), at(5, 4)).find(p => p.p === 'clear'); assert.ok(popped(ph) >= n); });
  test('two gobstoppers clear the whole tray', () => assert.ok(popped(pair(S.GOB, S.GOB)) >= 81));
  test('every pair of specials settles into a full, matchless tray', () => {
    for (const a of [1, 2, 3, 4, 5]) for (const b of [1, 2, 3, 4, 5]) { const G = tray([]); G.spec[at(4, 4)] = a; G.spec[at(5, 4)] = b; assert.ok(G.swap(at(4, 4), at(5, 4)), `${a} with ${b}`); whole(G); assert.equal(G.findGroups().length, 0); }
  });

  test('bootlaces hold a sweet in place until it is matched', () => {
    const G = tray([[2, 4], [3, 4], [4, 5]]); G.lock[at(2, 4)] = 1; assert.equal(G.canMove(at(2, 4)), false); G.swap(at(4, 5), at(4, 4)); assert.equal(G.lock[at(2, 4)], 0);
  });
  test('hammer, tongs, rolling pin and jar cost no moves', () => {
    for (const [n, a, b] of [['hammer', at(4, 4)], ['pin', at(4, 4)], ['tongs', at(4, 4), at(5, 4)], ['shake']]) { const G = tray([]); assert.ok(G.tool(n, a, b), n); assert.equal(G.moves, 50, n); whole(G); assert.ok(G.anyMove(), n); }
  });
  test('sweets fall through a portal', () => {
    const L = level({ po: [[at(0, 3), at(8, 0)]] }), P = parseLevel(L); assert.equal(P.down[at(0, 3)], at(8, 0)); assert.equal(P.up[at(8, 0)], at(0, 3)); assert.equal(P.order.length, N);
  });
  test('the finale spends every spare move and then stops', () => { const G = tray([]); G.moves = 12; const before = G.score; G.finale(); assert.equal(G.moves, 0); assert.ok(G.score >= before + 1200); assert.ok(G.over); });
}
const sound = (from) => test(`levels ${from + 1} to ${from + 250}: settled at the start, a move to make, and sound as they are played`, () => {
  for (let i = from; i < from + 250; i++) {
    const L = LEVELS[i], n = `level ${i + 1}`, P = parseLevel(L);
    assert.equal(L.b.length, N, n); if (L.u) assert.equal(L.u.length, N, n); assert.ok(L.m >= 5 && L.m <= 60, n); assert.ok(L.c >= 3 && L.c <= 6, n); assert.ok(L.t >= 0 && L.t <= 3, n);
    assert.ok(L.g.length && L.g.every(g => g[1] > 0), n); assert.ok(0 < L.s[0] && L.s[0] < L.s[1] && L.s[1] < L.s[2], n); assert.equal(new Set(P.order).size, P.cells.length, n);
    const G = new Game(L, i + 1), H = new Game(L, i + 1, false); assert.equal(G.findGroups().length, 0, n); assert.ok(G.anyMove(), n); assert.ok(!G.done(), n);
    for (let k = 0; k < 4 && !G.done() && !G.over; k++) {
      const mv = G.listMoves(); assert.ok(mv.length, `${n} has no move`); const [a, b] = mv[(i * 7 + k * 5) % mv.length]; assert.ok(G.swap(a, b), n); H.swap(a, b);
      const ids = new Set(); let live = 0; for (const c of G.P.cells) { if (G.kind[c] === K.NONE) { assert.ok(!G.feedable(c), `${n} left cell ${c} empty`); continue; } live++; ids.add(G.id[c]); } assert.equal(ids.size, live, `${n} repeats an id`);
      if (!G.over) assert.equal(G.findGroups().length, 0, n); assert.deepEqual([...G.col], [...H.col], `${n} differs when silent`); assert.equal(G.score, H.score, n);
    }
  }
});
// Every seventh level, with the moves the game really gives: a plain player who may try again wins it
const TRIES = 60;
const won = (from) => test(`levels ${from + 1}, ${from + 8} and so on: a plain player wins with the moves given`, () => {
  for (let n = from + 1; n <= 1000; n += 28) { const P = parseLevel(LEVELS[n - 1]); let ok = false; for (let s = 1; s <= TRIES && !ok; s++) { const r = play(P, s * 77 + n, LEVELS[n - 1].m); ok = r.used > 0; } assert.ok(ok, `level ${n} not won in ${TRIES} tries`); }
});
async function rest() {
  test("1,000 levels, no two the same, in ten worlds with five stops each", () => {
    assert.equal(LEVELS.length, 1000); assert.equal(new Set(LEVELS.map(L => JSON.stringify([L.b, L.u, L.g, L.m, L.c]))).size, 1000);
    assert.equal(WORLDS.length, 10); assert.equal(new Set(LEVELS.map((_, i) => stopOf(i + 1))).size, 50);
  });
  test("the difficulty climbs and comes in waves", () => {
    const tough = (a, b) => LEVELS.slice(a, b).filter(L => L.t >= 2).length / (b - a); assert.ok(tough(0, 100) < tough(100, 500)); assert.ok(tough(100, 500) <= tough(500, 1000) + .02); assert.equal(LEVELS[999].t, 3); assert.ok(LEVELS.slice(0, 12).every(L => L.t < 2));
    for (let i = 0; i + 2 < 1000; i++) assert.ok(!(LEVELS[i].t === 3 && LEVELS[i + 1].t === 3), `two jawbreakers in a row at ${i + 1}`); // the last two are meant to be
  });
  const obstacles = Object.keys(NEWS).filter(k => !["saucer", "thick", "jam2", "pot"].includes(k)).concat("pot"); // thick icing and double jam are more of the same
  check("13 obstacles, all of them explained when they arrive", obstacles.length === 13 && Object.keys(UNLOCK).every(k => NEWS[k]), obstacles.join(" "));

  const { openDevice, checkSave } = await import("./save-check.mjs"), file = "../public/pick-and-mix/save.js", { isOpen, upAfter, dayOf } = await import(file), KEY = "pick-and-mix-v1";
  const c = await openDevice(file); c.star(1, 3); c.store();
  c.b.set(KEY, JSON.stringify({ ...JSON.parse(c.b.get(KEY)), stars: { 1: 1, 5: 2 } })); c.star(101, 1); c.store();
  check("save: keeps the stars the site put in", JSON.stringify(JSON.parse(c.b.get(KEY)).stars) === '{"1":3,"5":2,"101":1}');
  for (const bad of ["{", "null", "7", "[]", '{"stars":null,"coins":"x","tools":4}', '{"coins":-5,"top":5000,"at":-1,"tools":{"hammer":-2},"sfx":9,"day":"2026-1-1"}', '{"copies":{"a":3}}']) {
    const d = await openDevice(file, new Map([[KEY, bad]])), s = d.d; d.star(2, 2); d.store();
    check(`save: starts again from ${bad}`, s.coins >= 0 && s.top === 1 && s.at === 0 && s.tools.hammer === 0 && s.sfx === 0.8 && s.day === 0 && JSON.parse(d.b.get(KEY)).stars[2] === 2);
  }
  const a = await openDevice(file), open = () => LEVELS.filter((_, i) => isOpen(a.d, i + 1)).length;
  check("the first level of every world is open, and a finished one opens the next", open() === 10 && (a.star(1, 1), a.star(101, 3), open()) === 12 && upAfter(a.d, 1) === 2 && upAfter(a.d, 1000) === 1000, String(open()));
  check("days: a number that grows", dayOf(new Date(2026, 0, 31)) === 20260131 && dayOf(new Date(2026, 1, 1)) > dayOf(new Date(2026, 0, 31)));
  await checkSave({
    file, slug: "pick-and-mix", check, levels: 1000,
    play: (d, i) => { d.coins += 50 + i; d.coins -= 20; d.tools.hammer += 3; d.tools.hammer -= 1 + i; d.tools.shake += i; d.gave[i ? "pin" : "hammer"] = 1; d.jar = 2 + i; d.top = 5 + i; d.day = 20260131 + i; },
    all: (d) => { d.coins = 9e8; for (const k in d.tools) d.tools[k] = 9e5; d.coins -= 1000; for (const k in d.tools) d.tools[k] -= 5; for (const k of ["hammer", "tongs", "pin", "shake", "bug"]) d.gave[k] = 1; d.top = 1000; d.jar = 150; d.day = 20991231; },
    same: (d) => [d.coins, d.tools, Object.keys(d.gave).sort(), d.jar, d.top, d.day],
  });
}

await runParts(import.meta.url, [rules, ...[0, 250, 500, 750].map((from) => () => sound(from)), ...[0, 7, 14, 21].map((from) => () => won(from)), rest]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  pick-and-mix");
