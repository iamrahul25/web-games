// Checks the rules of Moon Market, then lets the bot levels play each other: no card may get lost or appear twice, every
// game has to end, the stronger levels have to win more, and the Adaptive bot has to keep games open.
//   node scripts/check-moon-market.mjs        (add a number to play that many games per match, 100 by default, 0 for none;
//                                             Elite bots think ahead, so all matches together take some minutes)
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { isPart, runParts } from "./parts.mjs";

const E = createRequire(import.meta.url)("../public/moon-market/engine.js");
const GAMES = process.argv[2] === undefined ? 100 : Number(process.argv[2]);

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const all = (g) => [...g.deck, ...g.discard, ...g.players.flatMap((p) => [...p.hand, ...E.assets(p)])];
const whole = (g) => assert.deepEqual(all(g).sort((a, b) => a - b), E.CARDS.map((_, i) => i), "all cards are there, each once");
const find = (kind, n = 0, more = () => true) => E.CARDS.map((c, i) => [c, i]).filter(([c]) => c.kind === kind && more(c))[n][1];
const stall = (lane, k = 0) => find("stall", k, (c) => c.lane === lane);
const coin = (v, n = 0) => find("coin", n, (c) => c.value === v);

/** A game in which each player has exactly the cards given: { hand, till, lanes: { 0: [cards] }, guard: { 0: card }, lamps }. */
function set(list, more = {}) {
  E.setRandom(seeded(3));
  const g = E.fresh({ humans: list.map(() => false), ...more }), used = new Set();
  g.players.forEach((p, s) => {
    const x = list[s];
    p.hand = x.hand || [];
    p.till = x.till || [];
    for (const [l, cards] of Object.entries(x.lanes || {})) p.lanes[l] = cards;
    for (const k of ["guard", "lamps"]) for (const [l, c] of Object.entries(x[k] || {})) p[k][l] = c;
    for (const c of [...p.hand, ...E.assets(p)]) { assert.ok(!used.has(c), `card ${c} twice`); used.add(c); }
  });
  g.deck = E.CARDS.map((_, i) => i).filter((c) => !used.has(c));
  g.phase = "play";
  g.left = 3;
  return g;
}
const kinds = (ev) => ev.map((e) => e.t);

// ---------- the deck ----------
{
  assert.equal(E.N, 102);
  for (const l of E.LANES) { assert.equal(l.fee.length, l.size); l.fee.forEach((f, i) => assert.ok(!i || f > l.fee[i - 1], `${l.name}: fees grow`)); }
  E.CARDS.forEach((c, i) => { assert.ok(c.value >= 1); assert.equal(E.isStall(i), ["stall", "shared", "wagon"].includes(c.kind)); });
  const g = E.fresh({ humans: [true, false, false] });
  whole(g);
  assert.ok(g.players.every((p) => p.hand.length === E.DEAL));
}
// ---------- the turn ----------
{
  const g = set([{ hand: [coin(1), coin(2), coin(3), coin(5), stall(0)] }, { hand: [] }]);
  g.phase = "start";
  E.act(g, { do: "start" });
  assert.equal(g.players[0].hand.length, 7);
  E.act(g, { do: "bank", card: coin(5) });
  E.act(g, { do: "open", card: stall(0), lane: 0 });
  assert.throws(() => E.act(g, { do: "open", card: coin(1), lane: 0 }), /can.t be played/);
  E.act(g, { do: "bank", card: coin(3) });
  assert.throws(() => E.act(g, { do: "bank", card: coin(1) }), "three plays, no more");
  assert.equal(E.tillOf(g.players[0]), 8);
  E.act(g, { do: "end" });
  assert.equal(g.turn, 1);
  E.act(g, { do: "start" });
  assert.equal(g.players[1].hand.length, 5, "an empty hand draws five");
  E.act(g, { do: "end" });
  assert.equal(g.round, 2);
  g.round = 4;
  E.act(g, { do: "start" });
  assert.equal(g.players[0].hand.length, 7, "under the full moon you draw one more");
  g.players[0].hand.push(...g.deck.splice(0, 2));
  E.act(g, { do: "end" });
  assert.equal(g.phase, "discard");
  assert.throws(() => E.act(g, { do: "discard", cards: [g.players[0].hand[0]] }));
  E.act(g, { do: "discard", cards: g.players[0].hand.slice(0, 2) });
  assert.equal(g.players[0].hand.length, 7);
  assert.equal(g.turn, 1);
  whole(g);
}
// ---------- fees and paying ----------
{
  const rush = find("rush", 0, (c) => c.lanes.includes(7)), lamps = find("lamps"), shared = find("shared", 0, (c) => c.lanes.includes(7));
  const g = set([{ hand: [rush, lamps], lanes: { 7: [stall(7), shared] } }, { till: [coin(5), coin(8)], lanes: { 0: [stall(0)] } }, { till: [coin(1)], lanes: { 0: [stall(0, 1)] } }]);
  assert.ok(E.isFull(g.players[0], 7));
  assert.equal(E.feeOf(g, g.players[0], 7), 7);
  g.round = 4;
  assert.equal(E.feeOf(g, g.players[0], 7), 9, "the full moon adds two");
  g.round = 1;
  E.act(g, { do: "lamps", card: lamps, lane: 7 });
  assert.equal(E.feeOf(g, g.players[0], 7), 10);
  E.act(g, { do: "rush", card: rush, lane: 7 });
  assert.equal(E.actor(g), 1);
  assert.throws(() => E.act(g, { do: "pay", cards: [coin(8)] }), "ten is ten");
  const ev = E.act(g, { do: "pay", cards: [coin(5), coin(8)] });
  assert.deepEqual(kinds(ev).filter((k) => k === "pay"), ["pay", "pay"], "the third player has no choice and pays everything");
  assert.equal(g.ask, null);
  assert.equal(g.players[2].till.length + g.players[2].lanes.flat().length, 0);
  assert.equal(g.players[0].lanes[0].length, 1, "a stall that was paid stands in its lane");
  whole(g);
  // a player with nothing pays nothing
  const h = set([{ hand: [find("toll"), find("fair")], lanes: {} }, { hand: [coin(1)] }]);
  assert.deepEqual([...new Set(E.uses(h, find("toll")).map((u) => u.do))], ["bank"]);
}
// ---------- Shoo! ----------
{
  const [a, b, c] = [0, 1, 2].map((i) => find("shoo", i)), toll = find("toll");
  const g = set([{ hand: [toll, b] }, { hand: [a, c], till: [coin(5)] }]);
  E.act(g, { do: "toll", card: toll, who: 1 });
  assert.equal(E.actor(g), 1);
  E.act(g, { do: "shoo" });
  assert.equal(E.actor(g), 0, "the other side may chase the Shoo! off");
  E.act(g, { do: "shoo" });
  assert.equal(E.actor(g), 1);
  const ev = E.act(g, { do: "shoo" });
  assert.ok(kinds(ev).includes("chased") && !g.ask, "nobody has another one: the toll is off");
  assert.equal(g.left, 2, "Shoo! costs no play");
  assert.equal(E.tillOf(g.players[1]), 5);
  // with Rush Hour, one Shoo! only helps the one who plays it
  const rush = find("rush", 0, (x) => x.lanes.includes(7)), h = set([{ hand: [rush], lanes: { 7: [stall(7)] } }, { hand: [a], till: [coin(5)] }, { till: [coin(3)] }]);
  E.act(h, { do: "rush", card: rush, lane: 7 });
  E.act(h, { do: "shoo" });
  assert.equal(E.tillOf(h.players[0]), 3);
  whole(h);
}
// ---------- thieves and guards ----------
{
  const sneak = find("sneak"), sneak2 = find("sneak", 1), swap = find("swap"), flit = find("flit"), guard = find("guard"), lamps = find("lamps"), wagon = find("wagon");
  const g = set([{ hand: [sneak, sneak2, swap], lanes: { 1: [stall(1)] } }, { lanes: { 0: [stall(0), stall(0, 1)], 4: [stall(4), stall(4, 1)] }, guard: { 4: guard }, lamps: { 4: lamps } }]);
  assert.ok(!E.uses(g, sneak).some((u) => u.take === stall(0)), "full lanes are safe from Sneak");
  let ev = E.act(g, { do: "sneak", card: sneak, who: 1, take: stall(4) });
  assert.ok(kinds(ev).includes("guarded") && g.players[1].lanes[4].length === 2, "the guard sends the thief home");
  ev = E.act(g, { do: "sneak", card: sneak2, who: 1, take: stall(4) });
  assert.ok(kinds(ev).includes("sneak") && kinds(ev).includes("fall"), "lights need two stalls");
  ev = E.act(g, { do: "swap", card: swap, who: 1, take: stall(4, 1), give: stall(1) });
  assert.equal(g.players[0].lanes[4].length, 2);
  assert.equal(g.players[1].lanes[1].length, 1);
  whole(g);
  const h = set([{ hand: [flit], lanes: {} }, { lanes: { 7: [stall(7), wagon] }, lamps: { 7: lamps } }]);
  E.act(h, { do: "flit", card: flit, who: 1, lane: 7 });
  assert.ok(E.isFull(h.players[0], 7) && h.players[0].lamps[7] === lamps);
  const w = set([{ lanes: { 7: [wagon, find("wagon", 1)] } }, {}]);
  assert.ok(!E.isFull(w.players[0], 7) && !E.feeOf(w, w.players[0], 7), "wagons alone are no lane");
  const m = set([{ hand: [find("magpie")] }, { till: [coin(1), coin(8), coin(5)] }]);
  E.act(m, { do: "magpie", card: find("magpie"), who: 1 });
  assert.deepEqual(m.players[0].till, [coin(8)]);
  const r = set([{ hand: [find("rummage")] }, {}]);
  r.discard = r.deck.splice(0, 8);
  const old = r.discard[1], pick = r.discard[4];
  assert.ok(!E.uses(r, find("rummage")).some((u) => u.pick === old), "only the last five");
  E.act(r, { do: "rummage", card: find("rummage"), pick });
  assert.deepEqual(r.players[0].hand, [pick]);
  whole(r);
}
// ---------- winning ----------
{
  const wagon = find("wagon"), g = set([{ hand: [stall(7, 1)], lanes: { 0: [stall(0), stall(0, 1)], 7: [stall(7)], 1: [stall(1), stall(1, 1), stall(1, 2)] } }, { lanes: { 4: [stall(4), stall(4, 1), wagon] } }]);
  const ev = E.act(g, { do: "open", card: stall(7, 1), lane: 7 });
  assert.ok(kinds(ev).includes("over") && g.over === 0 && g.phase === "over");
  // a free move can win as well
  const h = set([{ lanes: { 0: [stall(0), stall(0, 1), wagon], 7: [stall(7)] } }, {}], { goal: 2 });
  E.act(h, { do: "move", card: wagon, to: 7 });
  assert.equal(h.over, 0);
}
// ---------- what the bots make of it ----------
{
  const flit = find("flit"), g = set([{ hand: [flit, coin(1), coin(2)], lanes: { 0: [stall(0), stall(0, 1)], 7: [stall(7), stall(7, 1)] } }, { lanes: { 1: [stall(1), stall(1, 1), stall(1, 2)] } }]);
  for (const s of [1, 2, 3]) assert.equal(E.bot(g, s).do, "flit", "a bot takes the lane that wins the game");
  const h = set([{ till: [coin(1), coin(5), coin(2)], lanes: { 7: [stall(7), stall(7, 1)] } }, {}]);
  assert.deepEqual(E.cheapest(h, 0, 2), [coin(2)]);
  assert.deepEqual(E.cheapest(h, 0, 3).sort(), [coin(1), coin(2)].sort());
  assert.equal(E.sum(E.cheapest(h, 0, 8)), 8, "the lane stays as long as the till can pay");
}

// ---------- whole games ----------
/** Plays a game between bots of these skills (a number, or a function of the game) and returns it. */
function play(skills, seed, goal = 3, humans) {
  E.setRandom(seeded(seed));
  const g = E.fresh({ humans: humans || skills.map(() => false), first: seed % skills.length, goal });
  let steps = 0;
  while (g.phase !== "over") {
    const s = skills[E.actor(g)];
    E.act(g, E.bot(g, typeof s === "function" ? s(g) : s));
    if (steps % 5 === 0) whole(g);
    assert.ok(++steps < 6000, "the game ends");
  }
  whole(g);
  return g;
}
const NAMES = E.LEVELS;
function match(skills, label, goal) {
  const games = skills.includes(3) ? Math.ceil(GAMES / 2) : GAMES * 3, wins = skills.map(() => 0), t0 = Date.now();
  let rounds = 0, longest = 0, late = 0;
  for (let i = 0; i < games; i++) {
    const g = play(skills, i * 7919 + 13, goal);
    wins[g.over]++; rounds += g.round; longest = Math.max(longest, g.round); late += g.why === "late";
  }
  console.log(`${label.padEnd(44)} ${wins.map((w) => `${((w / games) * 100).toFixed(0)}%`.padStart(4)).join(" ")}   ${(rounds / games).toFixed(1)} rounds (max ${longest})${late ? `, ${late} timed out` : ""}, ${((Date.now() - t0) / games).toFixed(0)} ms each`);
  return wins.map((w) => w / games);
}
if (!isPart) console.log("Rules: ok");
if (GAMES) {
  // Every match starts from its own seed, so they can run side by side.
  const parts = [];
  for (const [a, b] of [[1, 0], [2, 1], [3, 2], [3, 0]]) {
    parts.push(() => {
      const w = match([a, b], `${NAMES[a]} against ${NAMES[b]}`);
      if (GAMES >= 100) assert.ok(w[0] > (a - b > 1 ? 0.65 : 0.5), "the stronger level wins more");
    });
  }
  parts.push(() => match([0, 1, 2, 3], "easy, medium, hard, elite at one table"));
  for (const n of [2, 3, 4]) parts.push(() => match(new Array(n).fill(2), `${n} hard bots`));
  parts.push(() => match([2, 2, 2], "3 hard bots, two lanes to win", 2));
  // a person of any strength against the adaptive bot: it learns from game to game
  for (const person of [0, 1, 2, 3]) {
    parts.push(() => {
      let base = 1, won = 0;
      const last = GAMES < 10 ? 4 : Math.max(20, GAMES);
      for (let i = 0; i < last; i++) {
        const g = play([person, (x) => E.adapt(x, base)], i * 104729 + 7, 3, [true, false]), w = g.over === 0;
        base = E.learn(base, w, 2);
        won += w;
      }
      console.log(`adaptive against a person who plays ${NAMES[person].padEnd(8)} the person wins ${((won / last) * 100).toFixed(0)}%, the bot ends at ${base.toFixed(1)}`);
      if (GAMES >= 100) assert.ok(won / last > 0.25 && won / last < 0.75, "games stay open");
    });
  }
  if (!(await runParts(import.meta.url, parts)) && !isPart) console.log("Bots: ok");
}
