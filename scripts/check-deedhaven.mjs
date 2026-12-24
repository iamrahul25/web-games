// Checks the rules of Deedhaven, then lets the bot levels play each other: every game has to end, no money may appear from
// nowhere, the stronger levels have to win more, and the Adaptive bot has to keep games open.
//   node scripts/check-deedhaven.mjs          (add a number to play that many games per match, 100 by default, 0 for none;
//                                             Elite bots think ahead, so all matches together take some minutes)
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { isPart, runParts } from "./parts.mjs";

const E = createRequire(import.meta.url)("../public/deedhaven/engine.js");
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
  const rest = seeded(5), queue = [...list];
  E.setRandom(() => (queue.length ? (queue.shift() - 0.5) / 6 : rest()));
}
const game = (n = 2, more = {}) => E.fresh({ humans: new Array(n).fill(false), ...more });
const at = (name) => E.TILES.findIndex((t) => t.name === name);
const give = (g, p, ...names) => names.forEach((x) => { assert.ok(at(x) >= 0, x); g.own[at(x)] = p; });
const kinds = (ev) => ev.map((e) => e.t);
const EEL = 1, CORK = 2, STEPS = 4;

// ---------- the board ----------
{
  assert.equal(E.N, 28);
  assert.equal(E.DEEDS.length, 21);
  assert.deepEqual([0, 7, 14, 21].map((i) => E.TILES[i].kind), ["gate", "break", "lantern", "fog"]);
  assert.ok(E.DISTRICTS.every((d) => d.tiles.length === 3));
  for (const t of E.TILES) if (t.kind === "plot") t.rent.forEach((r, i) => assert.ok(!i || r > t.rent[i - 1] * 1.3, `${t.name}: rent grows with every floor`));
  assert.ok(Math.abs(E.ODDS.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  for (const c of E.CARDS) if (c.to !== undefined) assert.ok(c.text.includes(E.TILES[c.to].name), c.text);
}
// ---------- rolling, wind tokens, buying and rent ----------
{
  const g = game();
  rolls(1, 2, 1, 2);
  E.act(g, { do: "roll" });
  assert.equal(g.phase, "shift", "with a wind token there is a choice");
  assert.throws(() => E.act(g, { do: "go", by: 2 }));
  E.act(g, { do: "go", by: 1 });
  assert.equal(g.players[0].pos, STEPS);
  assert.equal(g.players[0].wind, E.WIND - 1);
  E.act(g, { do: "buy" });
  assert.equal(g.own[STEPS], 0);
  assert.equal(g.players[0].cash, E.START_CASH - E.TILES[STEPS].price);
  E.act(g, { do: "end" });
  g.players[1].wind = 0; g.players[1].pos = 1;
  const ev = E.act(g, { do: "roll" });
  assert.ok(!kinds(ev).includes("shift") && kinds(ev).includes("pay"), "without a token the piece goes straight on");
  assert.equal(g.players[1].cash, E.START_CASH - E.TILES[STEPS].rent[0]);
  give(g, 0, "Eel Alley");
  assert.equal(E.rent(g, STEPS), Math.round(E.TILES[STEPS].rent[0] * 1.5));
  give(g, 0, "Cork Lane");
  assert.equal(E.rent(g, STEPS), E.TILES[STEPS].rent[0] * 2);
  g.lantern = 0;
  assert.equal(E.rent(g, STEPS), E.TILES[STEPS].rent[0] * 3, "lanterns raise the rent by half");
}
{
  const g = game();
  rolls(2, 2);
  E.act(g, { do: "roll" });
  assert.equal(g.players[0].wind, E.WIND + 1, "a double brings a wind token");
  g.phase = "roll"; g.players[0].pos = 25; rolls(2, 2);
  E.act(g, { do: "roll" });
  assert.equal(g.players[0].wind, E.WIND_MAX, "and never more than the most");
  E.act(g, { do: "go", by: 0 });
  assert.equal(g.players[0].pos, 1);
  assert.equal(g.players[0].cash, E.START_CASH + E.SALARY);
}
// ---------- floors and loans ----------
{
  const g = game();
  give(g, 0, "Eel Alley");
  assert.ok(!E.canBuild(g, 0, EEL), "one plot is not enough");
  give(g, 0, "Cork Lane");
  E.act(g, { do: "build", at: EEL }); E.act(g, { do: "build", at: EEL });
  assert.ok(!E.canBuild(g, 0, EEL), "two plots: two floors");
  assert.ok(!E.loose(g, CORK), "no trades from a district with your floors in it");
  give(g, 0, "Barnacle Steps");
  E.act(g, { do: "build", at: EEL }); E.act(g, { do: "build", at: EEL });
  assert.equal(g.lv[EEL], E.TOP);
  assert.equal(g.players[0].tops, 1);
  assert.ok(!E.canBuild(g, 0, EEL) && !E.canPawn(g, 0, EEL));
  E.act(g, { do: "sell", at: EEL });
  assert.equal(g.players[0].cash, E.START_CASH - 4 * E.floorCost(EEL) + E.salvage(EEL));
  E.act(g, { do: "pawn", at: CORK });
  assert.equal(E.rent(g, CORK), 0);
  E.act(g, { do: "redeem", at: CORK });
  assert.ok(E.rent(g, CORK) > 0);
  give(g, 1, "Heron Ferry", "Turtle Ferry");
  assert.equal(E.rent(g, at("Heron Ferry")), 75);
}
// ---------- fog and lanterns ----------
{
  const g = game();
  g.players[0].pos = E.FOG - 3; g.players[0].wind = 0;
  rolls(1, 2, 1, 2, 1, 3);
  E.act(g, { do: "roll" });
  assert.equal(g.players[0].fog, 1);
  for (const fog of [2, 0]) { g.turn = 0; g.phase = "roll"; E.act(g, { do: "roll" }); assert.equal(g.players[0].fog, fog); assert.equal(g.players[0].pos, E.FOG); }
  g.phase = "roll"; g.players[0].fog = 1;
  E.act(g, { do: "pilot" });
  assert.equal(g.players[0].cash, E.START_CASH - E.PILOT);
  assert.equal(g.players[0].fog, 0);
  g.players[0].fog = 1; rolls(4, 4);
  E.act(g, { do: "roll" });
  assert.equal(g.players[0].pos, (E.FOG + 8) % E.N, "an eight finds the way out");
}
{
  const g = game();
  g.players[0].pos = 11; g.players[0].wind = 0; rolls(1, 2);
  E.act(g, { do: "roll" });
  assert.equal(g.phase, "lantern");
  E.act(g, { do: "hang", set: 4 });
  assert.equal(g.lantern, 4);
  assert.equal(g.phase, "end");
}
// ---------- sealed bids ----------
{
  const g = game(3);
  g.players[0].wind = 0; rolls(1, 1 + 3);
  g.players[0].pos = E.N - 1;
  E.act(g, { do: "roll" });
  assert.equal(g.offer, STEPS);
  E.act(g, { do: "decline" });
  assert.equal(E.actor(g), 1);
  E.act(g, { do: "bid", amount: 55 });
  assert.throws(() => E.act(g, { do: "bid", amount: 5 }));
  E.act(g, { do: "bid", amount: 0 });
  assert.equal(E.actor(g), 0, "whoever declined may still bid");
  const cash = g.players[0].cash, ev = E.act(g, { do: "bid", amount: 55 });
  assert.deepEqual(kinds(ev), ["sealed", "open", "sold"]);
  assert.equal(g.own[STEPS], 1, "equal bids: the first one wins");
  assert.equal(g.players[1].cash, E.START_CASH - 55);
  assert.equal(g.players[0].cash, cash);
}
// ---------- debts, bankruptcy and the end ----------
{
  const g = game(2);
  give(g, 1, "Eel Alley", "Cork Lane", "Barnacle Steps"); g.lv[STEPS] = 4;
  g.players[0].cash = 10; g.players[0].wind = 0; give(g, 0, "Opal Terrace"); rolls(1, 3);
  E.act(g, { do: "roll" });
  assert.equal(g.phase, "debt");
  assert.throws(() => E.act(g, { do: "redeem", at: at("Opal Terrace") }));
  E.act(g, { do: "quit" });
  assert.equal(g.phase, "over");
  assert.deepEqual(g.rank, [1, 0]);
  assert.equal(g.own[at("Opal Terrace")], 1, "the creditor takes over the squares");
  assert.equal(g.players[1].cash, E.START_CASH + 10);
}
// ---------- deals ----------
{
  const g = game(2);
  give(g, 0, "Eel Alley", "Fern House", "Orchid Arcade"); give(g, 1, "Cork Lane", "Barnacle Steps", "Dewdrop Court");
  E.act(g, { do: "offer", deal: { a: 0, b: 1, give: [EEL], get: [at("Dewdrop Court")], cash: 250 } });
  assert.equal(E.actor(g), 1);
  E.act(g, { do: "yes" });
  assert.equal(E.count(g, 0, 3), 3);
  assert.equal(E.count(g, 1, 0), 3);
  assert.equal(g.players[1].cash, E.START_CASH + 250);
  // good bots don't give a district away
  const h = game(2);
  give(h, 0, "Coral Crescent", "Opal Terrace"); give(h, 1, "Admiral’s Folly");
  const cheap = { a: 0, b: 1, give: [], get: [at("Admiral’s Folly")], cash: 380 };
  assert.ok(E.answer(h, cheap, 0).yes, "an easy bot sells for a little over the price");
  assert.ok(!E.answer(h, cheap, 3).yes, "an elite bot knows what the district is worth");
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
      const ok = { gain: e.amount, pay: e.to < 0 ? -e.amount : 0, buy: -e.amount, build: -e.amount, redeem: -e.amount, sell: e.amount, pawn: e.amount, sold: -e.amount }[e.t] || 0;
      if (e.t !== "bankrupt") assert.equal(diff, ok, `${e.t} moved ${diff}`);
      bank = sum;
    }
    for (const p of g.players) assert.ok(p.cash >= 0 && Number.isInteger(p.cash) && p.wind >= 0 && p.wind <= E.WIND_MAX, "money stays whole and never below zero");
    for (const t of E.DEEDS) if (g.lv[t]) assert.ok(g.lv[t] <= E.cap(g, g.own[t], t) && !g.pawn[t], "floors only where the rules allow them");
    assert.ok(++steps < 60000, "the game ends");
  }
  return g;
}
const NAMES = E.LEVELS;
/** Elite bots look ahead, which takes time, so their matches are shorter. */
const gamesFor = (skills) => (skills.includes(3) ? Math.ceil(GAMES / 2) : GAMES * 2);
function match(skills, limit, label) {
  const games = gamesFor(skills), wins = skills.map(() => 0);
  let rounds = 0, longest = 0, broke = 0;
  for (let i = 0; i < games; i++) {
    const g = play(skills, limit, i * 7919 + 13);
    wins[g.rank[0]]++; rounds += g.round; longest = Math.max(longest, g.round); broke += g.players.filter((p) => p.out).length;
  }
  console.log(`${label.padEnd(44)} ${wins.map((w) => `${((w / games) * 100).toFixed(0)}%`.padStart(4)).join(" ")}   ${(rounds / games).toFixed(0)} rounds (max ${longest}), ${(broke / games).toFixed(1)} bankrupt`);
  return wins.map((w) => w / games);
}
if (!isPart) console.log("Rules: ok");
if (GAMES) {
  // Every match starts from its own seed, so they can run side by side.
  const parts = [];
  for (const limit of [0, 24]) for (const [a, b] of [[1, 0], [2, 1], [3, 2], [3, 0]]) {
    parts.push(() => {
      const w = match([a, b], limit, `${NAMES[a]} against ${NAMES[b]}, ${limit ? limit + " rounds" : "to the end"}`);
      if (GAMES >= 100) assert.ok(w[0] > (a - b > 1 ? 0.65 : 0.5), "the stronger level wins more");
    });
  }
  parts.push(() => match([0, 1, 2, 3], 0, "easy, medium, hard, elite at one board"));
  parts.push(() => match([0, 1, 2, 3], 24, "the same, 24 rounds"));
  for (const n of [2, 3, 4]) parts.push(() => match(new Array(n).fill(2), 0, `${n} hard bots`));
  // a person of any strength against the adaptive bot: it learns from game to game
  for (const person of [0, 1, 2, 3]) {
    parts.push(() => {
      let base = 1, won = 0;
      const last = GAMES < 10 ? 4 : Math.max(20, GAMES);
      for (let i = 0; i < last; i++) {
        const g = play([person, (x) => E.adapt(x, base)], 0, i * 104729 + 7, [true, false]), w = g.rank[0] === 0;
        base = E.learn(base, w, 2);
        won += w;
      }
      console.log(`adaptive against a person who plays ${NAMES[person].padEnd(8)} the person wins ${((won / last) * 100).toFixed(0)}%, the bot ends at ${base.toFixed(1)}`);
      if (GAMES >= 100) assert.ok(won / last > 0.25 && won / last < 0.75, "games stay open");
    });
  }
  if (!(await runParts(import.meta.url, parts)) && !isPart) console.log("Bots: ok");
}
