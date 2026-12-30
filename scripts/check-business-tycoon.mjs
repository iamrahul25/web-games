// Checks the rules of Business Tycoon, then lets the bot levels play each other: every game has to end, no money may
// appear from nowhere, the stronger levels have to win more, and the Adaptive bot has to keep games close.
//   node scripts/check-business-tycoon.mjs          (add a number to play that many games per match, 100 by default, 0 for none;
//                                                   Elite bots think ahead, so all matches together take some minutes)
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { isPart, runParts } from "./parts.mjs";

const E = createRequire(import.meta.url)("../public/business-tycoon/engine.js");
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
/** The next rolls; after them the dice are random again. */
function rolls(...list) {
  const rest = seeded(5), queue = list.flat();
  E.setRandom(() => (queue.length ? (queue.shift() - 0.5) / 6 : rest()));
}
const game = (n = 2, more = {}) => E.fresh({ humans: new Array(n).fill(false), ...more });
const at = (name) => E.TILES.findIndex((t) => t.name === name);
const give = (g, p, ...names) => names.forEach((x) => { g.own[at(x)] = p; });
const kinds = (ev) => ev.map((e) => e.t);

// ---------- the board ----------
{
  assert.equal(E.N, 36);
  assert.equal(E.DEEDS.length, 26);
  assert.deepEqual([0, 9, 18, 27].map((i) => E.TILES[i].kind), ["start", "jail", "club", "rest"]);
  for (const t of E.TILES) if (t.kind === "city") t.rent.forEach((r, i) => assert.ok(!i || r > t.rent[i - 1] * 1.3, `${t.name}: rent grows with every house`));
  for (const s of E.SETS) assert.equal(new Set(s.map((i) => E.SET_OF[i])).size, 1);
  assert.ok(Math.abs(E.ODDS.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  for (const c of [...E.CARDS.kismat, ...E.CARDS.khazana]) if (c.to !== undefined) assert.ok(c.text.includes(E.TILES[c.to].name), c.text);
}
// ---------- buying, rent and regions ----------
{
  const g = game();
  rolls(1, 2, 1, 2);
  E.act(g, { do: "roll" });
  assert.equal(g.phase, "buy");
  E.act(g, { do: "buy" });
  assert.equal(g.own[3], 0);
  assert.equal(g.players[0].cash, E.START_CASH - E.TILES[3].price);
  assert.throws(() => E.act(g, { do: "roll" }));
  E.act(g, { do: "end" });
  const ev = E.act(g, { do: "roll" });
  assert.ok(kinds(ev).includes("pay"));
  assert.equal(g.players[1].cash, E.START_CASH - E.TILES[3].rent[0]);
  give(g, 0, "Patna", "Varanasi");
  assert.equal(E.rent(g, 3), E.TILES[3].rent[0] * 2, "a whole region doubles the rent");
}
{
  const g = game();
  give(g, 0, "Delhi", "Mumbai");
  const d = at("Delhi"), m = at("Mumbai");
  assert.ok(E.canBuild(g, 0, d));
  E.act(g, { do: "build", at: d });
  assert.ok(!E.canBuild(g, 0, d), "houses are spread evenly");
  assert.ok(E.canBuild(g, 0, m));
  assert.ok(!E.canMortgage(g, 0, m), "no loan on a region with houses");
  E.act(g, { do: "sell", at: d });
  assert.equal(g.players[0].cash, E.START_CASH - E.houseCost(d) / 2);
  E.act(g, { do: "mortgage", at: d });
  assert.equal(E.rent(g, d), 0);
  assert.ok(!E.canBuild(g, 0, m));
  E.act(g, { do: "redeem", at: d });
  assert.equal(E.rent(g, d), E.TILES[d].rent[0] * 2);
  give(g, 1, "Railways", "Airways");
  assert.equal(E.rent(g, at("Railways")), 500);
}
// ---------- doubles, jail, rest house ----------
{
  const g = game();
  rolls(3, 3, 1, 1, 2, 2);
  E.act(g, { do: "roll" });
  if (g.phase === "buy") E.act(g, { do: "buy" });
  assert.equal(g.phase, "roll", "a double rolls again");
  E.act(g, { do: "roll" });
  if (g.phase === "buy") E.act(g, { do: "buy" });
  E.act(g, { do: "roll" });
  assert.equal(g.players[0].pos, E.JAIL);
  assert.equal(g.players[0].jail, 1, "the third double means jail");
  assert.equal(g.phase, "end");
}
{
  const g = game();
  rolls(1, 2, 1, 2, 1, 3);
  g.players[0].jail = 1; g.players[0].pos = E.JAIL;
  for (let i = 0; i < 2; i++) { E.act(g, { do: "roll" }); assert.equal(g.phase, "end"); assert.equal(g.players[0].pos, E.JAIL); g.phase = "roll"; }
  E.act(g, { do: "roll" });
  assert.equal(g.players[0].pos, E.JAIL + 4, "after the third try the fine is paid and the player moves");
  assert.equal(g.players[0].cash, E.START_CASH - E.FINE);
}
{
  const g = game();
  rolls(1, 2);
  g.players[0].pos = at("Rest House") - 3;
  E.act(g, { do: "roll" });
  E.act(g, { do: "end" });
  assert.equal(g.turn, 1);
  g.phase = "end";
  E.act(g, { do: "end" });
  assert.equal(g.turn, 1, "a guest of the rest house sits out one turn");
}
// ---------- auctions ----------
{
  const g = game(3);
  rolls(1, 2);
  E.act(g, { do: "roll" });
  E.act(g, { do: "decline" });
  assert.equal(E.actor(g), 1);
  E.act(g, { do: "bid", amount: 300 });
  E.act(g, { do: "drop" });
  assert.equal(E.actor(g), 0, "whoever declined may still bid");
  E.act(g, { do: "bid", amount: 400 });
  assert.throws(() => E.act(g, { do: "bid", amount: 450 }));
  E.act(g, { do: "drop" });
  assert.equal(g.own[3], 0);
  assert.equal(g.players[0].cash, E.START_CASH - 400);
}
// ---------- debts, bankruptcy and the end ----------
{
  const g = game(2);
  rolls(1, 2);
  give(g, 1, "Patna", "Lucknow", "Varanasi"); g.lv[1] = g.lv[3] = g.lv[4] = 4;
  g.players[0].cash = 100; give(g, 0, "Goa");
  E.act(g, { do: "roll" });
  assert.equal(g.phase, "debt");
  assert.throws(() => E.act(g, { do: "build", at: 1 }));
  E.act(g, { do: "mortgage", at: at("Goa") });
  E.act(g, { do: "quit" });
  assert.equal(g.phase, "over");
  assert.deepEqual(g.rank, [1, 0]);
  assert.equal(g.own[at("Goa")], 1, "the creditor takes over the cities");
  assert.equal(g.players[1].cash, E.START_CASH + 100 + 1500);
}
// ---------- deals ----------
{
  const g = game(2);
  give(g, 0, "Patna", "Kochi", "Vizag"); give(g, 1, "Lucknow", "Varanasi", "Goa");
  const d = { a: 0, b: 1, give: [at("Patna")], get: [at("Goa")], cash: 2500 };
  E.act(g, { do: "offer", deal: d });
  assert.equal(E.actor(g), 1);
  E.act(g, { do: "yes" });
  assert.equal(E.setOwner(g, 3), 0);
  assert.equal(E.setOwner(g, 0), 1);
  assert.equal(g.players[1].cash, E.START_CASH + 2500);
  g.lv[1] = 1;
  assert.ok(!E.canDeal(g, { a: 1, b: 0, give: [at("Lucknow")], get: [], cash: 0 }), "no deals with built regions");
  // good bots don't give a region away
  const h = game(2);
  give(h, 0, "Delhi"); give(h, 1, "Mumbai");
  const cheap = { a: 0, b: 1, give: [], get: [at("Mumbai")], cash: 6500 };
  assert.ok(E.answer(h, cheap, 0).yes, "an easy bot sells for a little over the price");
  assert.ok(!E.answer(h, cheap, 3).yes, "an elite bot knows what the region is worth");
}
// ---------- changing an offer ----------
{
  const g = game(2), tiles = [at("Patna"), at("Goa")];
  give(g, 0, "Patna"); give(g, 1, "Goa");
  const from = (a, cash) => ({ a, b: 1 - a, give: [tiles[a]], get: [tiles[1 - a]], cash });
  assert.ok(!E.canCounter(g), "nothing to change yet");
  E.act(g, { do: "offer", deal: from(0, 0) });
  for (const wrong of [from(0, 100), { ...from(1, -900), a: 0 }, { ...from(1, 0), cash: 1e6 }]) {
    const before = JSON.stringify(g);
    assert.throws(() => E.act(g, { do: "counter", deal: wrong }));
    assert.equal(JSON.stringify(g), before, "a wrong change leaves everything as it was");
  }
  for (let i = 0; i < E.HAGGLE; i++) {
    const me = E.actor(g);
    assert.deepEqual(kinds(E.act(g, { do: "counter", deal: from(me, me ? -900 : 500) })), ["counter"]);
    assert.equal(E.actor(g), 1 - me, "the other one is asked");
  }
  assert.ok(!E.canCounter(g), "not for ever");
  assert.throws(() => E.act(g, { do: "counter", deal: from(E.actor(g), 0) }));
  E.act(g, { do: "yes" }); // the last change came from Goa's owner, who wants 900
  assert.equal(g.own[tiles[1]], 0);
  assert.equal(g.players[1].cash, E.START_CASH + 900);
  assert.equal(E.actor(g), 0, "back to the player whose turn it is");
  assert.equal(g.phase, "roll");
  // a bot that says no names its price, and takes it
  const h = game(2);
  give(h, 1, "Goa");
  E.act(h, { do: "offer", deal: { a: 0, b: 1, give: [], get: [at("Goa")], cash: 100 } });
  const back = E.haggle(h, 2);
  assert.ok(back.deal.cash < -100 && back.deal.a === 1);
  assert.ok(E.answer(h, { a: 0, b: 1, give: [], get: [at("Goa")], cash: -back.deal.cash }, 2).yes, "it means it");
}
// ---------- three cities to begin with ----------
for (let seed = 1; seed <= 200; seed++) for (const n of [2, 3, 4]) {
  E.setRandom(seeded(seed));
  const g = game(n, { limit: 15, cities: true });
  g.players.forEach((p, i) => {
    const mine = E.DEEDS.filter((t) => g.own[t] === i), paid = mine.reduce((sum, t) => sum + E.TILES[t].price, 0);
    assert.equal(mine.length, 3);
    assert.equal(p.cash, E.START_CASH - paid, "everybody pays for theirs");
    const pair = E.GROUPS.filter((x) => x.tiles.filter((t) => mine.includes(t)).length === 2);
    assert.equal(pair.length, 1, "two of one region");
    assert.equal(pair[0].tiles.filter((t) => g.own[t] < 0).length, 1, "and the third is for sale");
  });
  assert.deepEqual(E.DEEDS.filter((t) => game(n).own[t] >= 0), [], "only when asked for");
}

// ---------- whole games ----------
/** Plays a game between bots of these skills (a number, or a function of the game) and returns it. */
function play(skills, limit, seed, humans) {
  E.setRandom(seeded(seed));
  const g = E.fresh({ humans: humans || skills.map(() => false), limit, first: seed % skills.length });
  let steps = 0, bank = g.players.reduce((s, p) => s + p.cash, 0);
  while (g.phase !== "over") {
    const s = skills[E.actor(g)], a = E.bot(g, typeof s === "function" ? s(g) : s);
    for (const e of E.act(g, a)) {
      // the bank's side of the books: what players hold may only change by what the bank pays or takes
      const sum = e.cash.reduce((x, y) => x + y, 0), diff = sum - bank;
      const ok = { gain: e.amount, pay: e.to < 0 ? -e.amount : 0, buy: -e.amount, build: -e.amount, redeem: -e.amount, sell: e.amount, mortgage: e.amount, sold: -e.amount }[e.t] || 0;
      if (e.t !== "bankrupt") assert.equal(diff, ok, `${e.t} moved ${diff}`);
      bank = sum;
    }
    for (const p of g.players) assert.ok(p.cash >= 0 && Number.isInteger(p.cash), "money stays whole and never below zero");
    for (const t of E.DEEDS) if (g.lv[t]) assert.ok(E.setOwner(g, E.SET_OF[t]) >= 0);
    assert.ok(++steps < 60000, "the game ends");
  }
  g.steps = steps;
  return g;
}
const NAMES = E.LEVELS;
/** Elite bots look ahead, which takes time, so their matches are shorter. */
const gamesFor = (skills) => (skills.includes(3) ? Math.ceil(GAMES / 5) : GAMES);
function match(skills, limit, label, humans) {
  const games = gamesFor(skills);
  const wins = skills.map(() => 0);
  let rounds = 0, longest = 0, broke = 0;
  for (let i = 0; i < games; i++) {
    const g = play(skills, limit, i * 7919 + 13, humans);
    wins[g.rank[0]]++; rounds += g.round; longest = Math.max(longest, g.round); broke += g.players.filter((p) => p.out).length;
  }
  console.log(`${label.padEnd(44)} ${wins.map((w) => `${((w / games) * 100).toFixed(0)}%`.padStart(4)).join(" ")}   ${(rounds / games).toFixed(0)} rounds (max ${longest}), ${(broke / games).toFixed(1)} bankrupt`);
  return wins.map((w) => w / games);
}
if (!isPart) console.log("Rules: ok");
if (GAMES) {
  // Every match starts from its own seed, so they can run side by side.
  const parts = [];
  for (const limit of [0, 25]) for (const [a, b] of [[1, 0], [2, 1], [3, 2], [3, 0]]) {
    parts.push(() => {
      const w = match([a, b], limit, `${NAMES[a]} against ${NAMES[b]}, ${limit ? limit + " rounds" : "to the end"}`);
      if (GAMES >= 100) assert.ok(w[0] > (a - b > 1 ? 0.65 : 0.5), "the stronger level wins more");
    });
  }
  parts.push(() => match([0, 1, 2, 3], 0, "easy, medium, hard, elite at one board"));
  parts.push(() => match([0, 1, 2, 3], 25, "the same, 25 rounds"));
  for (const n of [2, 3, 4]) parts.push(() => match(new Array(n).fill(2), 0, `${n} hard bots`));
  // a person of any strength against the adaptive bot: it learns from game to game
  for (const person of [0, 1, 2, 3]) {
    parts.push(() => {
      let base = 1, won = 0;
      const last = GAMES < 10 ? 4 : Math.max(20, Math.ceil(GAMES / 2));
      for (let i = 0; i < last; i++) {
        const g = play([person, (x) => E.adapt(x, base)], 0, i * 104729 + 7, [true, false]), w = g.rank[0] === 0;
        base = E.learn(base, w, 2);
        won += w;
      }
      console.log(`adaptive against a person who plays ${NAMES[person].padEnd(8)} the person wins ${((won / last) * 100).toFixed(0)}%, the bot ends at ${base.toFixed(1)}`);
      if (GAMES >= 100) assert.ok(won / last > 0.25 && won / last < 0.72, "games stay open");
    });
  }
  if (!(await runParts(import.meta.url, parts)) && !isPart) console.log("Bots: ok");
}
