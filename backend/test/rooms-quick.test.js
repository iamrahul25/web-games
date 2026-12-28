// Business Tycoon with friends, and open tables: people who don't know each other, with computer players in the free seats.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mine, playOut, serve, sleep, startAll, table, until, visitor } from "./helpers/rooms.js";

const { default: E } = await import("../src/rooms/rules/business-tycoon/engine.cjs");
const { OnlineMatch } = await import("../src/models/OnlineMatch.js");
const { randomName } = await import("../src/rooms/names.js");
const { businessTycoon: rules } = await import("../src/rooms/games/business-tycoon.js");
const { Rooms } = await import("../src/rooms/rooms.js");

const game = "business-tycoon";
/** What a page has: the game from the last step. */
const board = (v) => v.steps.at(-1)?.step.g ?? v.match.state;
/** What a person might do: mostly what a bot would, told by the board they see. */
const moves = (v) => {
  const g = board(v), me = v.match.me, a = [];
  if (g.phase === "auction") a.push(...(v.match.n % 3 ? [{ do: "bid", amount: g.auction.bid + 100 }] : []), { do: "drop" });
  if (g.phase === "buy") a.push({ do: "buy" }, { do: "decline" });
  if (g.phase === "debt") a.push({ do: "auto" }, { do: "quit" });
  if (g.phase === "deal") a.push({ do: "no" });
  if (g.phase === "roll" || g.phase === "end") a.push(...E.DEEDS.filter((t) => E.canBuild(g, me, t) && g.players[me].cash > 6000).slice(0, 1).map((at) => ({ do: "build", at })), { do: g.phase });
  return a;
};
const sound = (g) => {
  assert.ok(g.players.every((p) => Number.isInteger(p.cash) && p.cash >= 0), "money stays whole and nobody has less than nothing");
  assert.ok(g.own.every((o, t) => o < 0 || (E.TILES[t].price && !g.players[o].out)));
};

test("friends play Business Tycoon to the end and see the same game", async () => {
  const at = await serve();
  const all = await startAll(await table(at, 2, { game, options: { length: "quick", bots: 1, level: "easy" } }));
  assert.equal(all[0].match.chairs.length, 3);
  assert.deepEqual(all[0].match.chairs.map((c) => c.bot), [false, false, true]);
  await playOut(all, moves);
  const [a, b] = all.map(board);
  assert.deepEqual(a, b);
  sound(a);
  assert.equal(a.phase, "over");
  assert.deepEqual(all[0].match.over, a.players.map((_, i) => a.rank.indexOf(i)));
  all[0].steps.forEach((s, k) => { assert.equal(s.n, k + 1); assert.ok(s.step.ev.length); });
});

test("nothing that isn't allowed gets through, and the cards to come stay secret", async () => {
  const at = await serve({ times: { turn: 60_000 } });
  const all = await startAll(await table(at, 2, { game }));
  for (const v of all) assert.doesNotMatch(JSON.stringify([v.match, v.room]), /"(kismat|khazana)":\[\d|"skill"/);
  const on = all.find(mine), off = all.find((v) => !mine(v)), n = 0;
  const wrong = [null, 1, "roll", {}, { do: "buy" }, { do: "end" }, { do: "bid", amount: 100 }, { do: "build", at: 3 }, { do: "build", at: "3" }, { do: "build", at: 99 }, { do: "mortgage", at: -1 }, { do: "redeem" }, { do: "quit" }, { do: "auto" }, { do: "yes" }, { do: "constructor" },
    { do: "offer" }, { do: "offer", deal: { b: 5, give: [], get: [], cash: 0 } }, { do: "offer", deal: { b: 1 - on.match.me, give: [], get: [3], cash: 100 } }, { do: "offer", deal: { b: 1 - on.match.me, give: "33", get: [], cash: 0 } }, { do: "offer", deal: { b: 1 - on.match.me, give: [1], get: [], cash: 1e99 } }];
  for (const move of wrong) assert.equal((await on.call("act", { n, move })).error, "illegal", JSON.stringify(move));
  assert.equal((await off.call("act", { n, move: { do: "roll" } })).error, "illegal", "not out of turn");
  assert.ok((await on.call("act", { n, move: { do: "roll", dice: [6, 6] } })).ok);
  await until("the roll", () => all.every((v) => v.steps.length));
  for (const v of all) assert.doesNotMatch(JSON.stringify(v.steps), /"(kismat|khazana)":\[\d|"skill"/);
});

test("the rules: a turn passes on when nothing is left to do, offers have a limit, and time running out is no trap", () => {
  const seeded = (a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; }, random = seeded(7), more = { person: () => true, random };
  const g = rules.start({ chairs: 2, people: [true, true], options: rules.options({}), random });
  g.turn = g.first = 0;
  const [patna, lucknow] = [1, 3];
  g.own[patna] = 0; g.own[lucknow] = 1;
  const deal = { b: 1, give: [patna], get: [lucknow], cash: 0 };
  for (let i = 0; i < 3; i++) {
    assert.ok(rules.act(g, 0, { do: "offer", deal }, more));
    assert.deepEqual(rules.turn(g), [1]);
    assert.ok(rules.act(g, 1, { do: "no" }, more));
  }
  const before = JSON.stringify(g);
  assert.equal(rules.act(g, 0, { do: "offer", deal }, more), null, "three offers a turn");
  assert.equal(JSON.stringify(g), before, "a refused move changes nothing");
  assert.deepEqual(rules.auto(g, 0, random, true), { do: "roll" });
  g.phase = "buy"; g.offer = 6; g.dbl = 0;
  const { ev } = rules.act(g, 0, { do: "buy" }, more);
  assert.deepEqual(ev.map((e) => e.t), ["buy", "turn"]);
  assert.equal(g.turn, 1);
  assert.equal(g.asks, 0);
});

test("whole games between bots end, every move is allowed, and a move costs the server little", () => {
  let steps = 0, slowest = 0;
  const from = performance.now();
  for (let k = 0; k < 12; k++) {
    const g = rules.start({ chairs: 4, people: [true, false, false, false], options: rules.quick(), open: true, random: Math.random });
    const mates = { person: (i) => i === 0, random: Math.random };
    for (let i = 0; i < 4000 && !rules.over(g); i++) {
      const [who] = rules.turn(g), t = performance.now(), step = rules.act(g, who, rules.auto(g, who, Math.random, k % 2 === 0 && who === 0), mates);
      assert.ok(step, `refused in ${g.phase}`);
      assert.ok(rules.pause(step) >= 0 && rules.think(g, Math.random) >= 0 && rules.time(g) > 0);
      slowest = Math.max(slowest, performance.now() - t);
      steps++;
      sound(g);
    }
    assert.ok(rules.over(g), "the game ends");
  }
  console.log(`${steps} steps, ${((performance.now() - from) / steps).toFixed(2)} ms each, the slowest ${slowest.toFixed(1)} ms`);
});

test("an open table fills up by itself, starts, and plays to the end", async () => {
  const at = await serve({ times: { gather: 0 } });
  const v = await visitor(at);
  v.take(await v.call("quick", { game, name: "Asha" }));
  assert.ok(v.room.quick);
  await until("the game", () => v.match);
  const { chairs } = v.match;
  assert.equal(chairs.length, 4);
  assert.equal(chairs.filter((c) => !c.bot).length, 1);
  assert.equal(new Set(chairs.map((c) => c.name)).size, 4);
  assert.ok(chairs.every((c) => c.name && [...c.name].length <= 14));
  assert.equal(chairs[v.match.me].name, "Asha");
  assert.equal((await v.call("options", { options: { bots: 0 } })).error, "not-host");
  await playOut([v], moves);
  sound(board(v));
  const kept = await until("the result", () => OnlineMatch.findOne({ game, "players.3": { $exists: true } }).sort({ at: -1 }).lean());
  assert.equal(kept.players.filter((p) => p.bot).length, 3, "the results say who was a computer player");
});

test("people who come at the same time meet, and later ones take over from bots", async () => {
  const at = await serve({ times: { gather: 400, think: 700, turn: 60_000 } });
  const [a, b, c] = [await visitor(at), await visitor(at), await visitor(at)];
  a.take(await a.call("quick", { game, name: "Asha" }));
  b.take(await b.call("quick", { game, name: "Asha" }));
  assert.equal(a.room.code, b.room.code);
  assert.equal(b.room.table.find((p) => p.id === b.room.you).name, "Asha 2");
  await until("the game", () => a.match && b.match);
  assert.equal(a.match.chairs.filter((x) => !x.bot).length, 2);
  const was = a.match.chairs.map((x) => x.name);
  c.take(await c.call("quick", { game, name: "Chloe" }));
  assert.equal(c.room.code, a.room.code);
  assert.equal(c.match.chairs[c.match.me].name, "Chloe");
  assert.ok(a.match.chairs[c.match.me].bot, "it was a bot's chair");
  await until("the others see it", () => a.room.chairs?.[c.match.me].name === "Chloe" && !a.room.chairs[c.match.me].bot);
  assert.notEqual(was[c.match.me], "Chloe");
  assert.deepEqual(a.match.chairs.map((x) => x.name).sort(), was.sort());
  // whoever leaves makes room again
  await c.call("leave");
  await until("a bot plays on", () => a.room.chairs[c.match.me].left);
  const d = await visitor(at);
  d.take(await d.call("quick", { game, name: "Dev" }));
  assert.equal(d.match.me, c.match.me);
});

test("a friend with the link can take a bot's chair in a running game, but no other", async () => {
  const at = await serve({ times: { turn: 60_000 } });
  const all = await startAll(await table(at, 2, { game, options: { bots: 1 } }));
  const late = await visitor(at);
  late.take(await late.call("join", { code: all[0].room.code, name: "Late" }));
  assert.equal(late.match.me, 2);
  const later = await visitor(at);
  assert.equal((await later.call("join", { code: all[0].room.code, name: "Later" })).error, "playing");
});

test("a table without anyone doesn't start, a lost connection may come back, and other games have none", async () => {
  const at = await serve({ times: { gather: 60 } });
  const v = await visitor(at);
  assert.equal((await v.call("quick", { game: "ludo", name: "Asha" })).error, "no-game");
  assert.equal((await v.call("quick", { game: "constructor", name: "Asha" })).error, "no-game");
  v.take(await v.call("quick", { game, name: "Asha" }));
  v.socket.disconnect();
  await sleep(400);
  const room = at.live.rooms.rooms.get(v.room.code);
  assert.equal(room.state, "lobby");
  const again = await visitor(at);
  again.take(await again.call("join", { code: v.room.code, secret: v.secret }));
  await until("the game", () => again.match);
  assert.equal(again.match.me, room.match.chairs.findIndex((c) => !c.bot));
});

test("an open table's players act at different speeds", async () => {
  const sent = [], rooms = new Rooms({ games: { [game]: rules }, send: (id, name, data) => sent.push([name, data]), times: { gather: 0 } });
  const { room } = rooms.quick({ game, name: "Asha" });
  await until("the game", () => room.state === "playing");
  const seen = new Set();
  for (let i = 0; i < 20; i++) { rooms.clock(room, 0); seen.add(Math.round(room.match.think)); assert.ok(room.match.think >= 600 && room.match.think < 7600); }
  assert.ok(seen.size > 10);
  rooms.stop();
});

test("names: short, and no first name twice at a table", () => {
  for (let i = 0; i < 3000; i++) {
    const taken = ["Priya", "rahul_22"], name = randomName(taken);
    assert.match(name, /^[\p{L}][\p{L}\d_ ]{1,13}$/u);
    assert.doesNotMatch(name, /^(priya|rahul)/i);
  }
});
