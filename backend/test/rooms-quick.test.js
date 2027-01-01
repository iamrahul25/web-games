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
  // Short games hand out cities at random: one that the other player doesn't have.
  const notTheirs = E.DEEDS.find((t) => on.match.state.own[t] !== 1 - on.match.me);
  const wrong = [null, 1, "roll", {}, { do: "buy" }, { do: "end" }, { do: "bid", amount: 100 }, { do: "build", at: 3 }, { do: "build", at: "3" }, { do: "build", at: 99 }, { do: "mortgage", at: -1 }, { do: "redeem" }, { do: "quit" }, { do: "auto" }, { do: "yes" }, { do: "constructor" },
    { do: "offer" }, { do: "offer", deal: { b: 5, give: [], get: [], cash: 0 } }, { do: "offer", deal: { b: 1 - on.match.me, give: [], get: [notTheirs], cash: 100 } }, { do: "offer", deal: { b: 1 - on.match.me, give: "33", get: [], cash: 0 } }, { do: "offer", deal: { b: 1 - on.match.me, give: [1], get: [], cash: 1e99 } }];
  for (const move of wrong) assert.equal((await on.call("act", { n, move })).error, "illegal", JSON.stringify(move));
  assert.equal((await off.call("act", { n, move: { do: "roll" } })).error, "illegal", "not out of turn");
  assert.ok((await on.call("act", { n, move: { do: "roll", dice: [6, 6] } })).ok);
  await until("the roll", () => all.every((v) => v.steps.length));
  for (const v of all) assert.doesNotMatch(JSON.stringify(v.steps), /"(kismat|khazana)":\[\d|"skill"/);
});

test("the rules: a turn passes on when nothing is left to do, offers have a limit, and time running out is no trap", () => {
  const random = seeded(7), more = { person: () => true, random };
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

// ---------- trading: time, prices and offers in return ----------
const seeded = (a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
/** A game of two where player 0 is about to roll and each has a city of the first region. */
const duel = (people = [true, true]) => {
  const random = seeded(7), g = rules.start({ chairs: 2, people, options: rules.options({ length: "normal" }), random });
  g.turn = g.first = 0;
  g.own[1] = 0; g.own[3] = 1;
  return { g, more: { person: (i) => people[i], random }, random };
};

test("a quick game deals three cities each, two of them in one region, and everybody pays for them", () => {
  for (let k = 1; k < 200; k++) {
    const chairs = 2 + (k % 3), g = rules.start({ chairs, people: new Array(chairs).fill(true), options: rules.options({ length: "quick" }), random: seeded(k * 31) });
    g.players.forEach((p, i) => {
      const own = E.DEEDS.filter((t) => g.own[t] === i), most = Math.max(...own.map((t) => E.inSet(g, i, t)));
      assert.deepEqual([own.length, most], [3, 2]);
      assert.equal(E.worth(g, i), E.START_CASH, "nobody starts richer");
      assert.ok(p.cash >= 1500, `enough left to play with: ${p.cash}`);
    });
    // the third city of everybody's region can still be bought
    for (let i = 0; i < chairs; i++) assert.ok(E.GROUPS.some(({ tiles }) => tiles.filter((t) => g.own[t] === i).length === 2 && tiles.some((t) => g.own[t] < 0)));
  }
  const long = rules.start({ chairs: 4, people: new Array(4).fill(true), options: rules.options({ length: "normal" }), random: Math.random });
  assert.ok(long.own.every((o) => o < 0), "longer games start on an empty board");
});

test("an offer can be answered with another one, back and forth, but not for ever", () => {
  const { g, more } = duel(), offer = { do: "offer", deal: { b: 1, give: [1], get: [3], cash: 0 } };
  assert.equal(rules.act(g, 0, { do: "counter", deal: offer.deal }, more), null, "nothing to answer yet");
  assert.ok(rules.act(g, 0, offer, more));
  const before = JSON.stringify(g);
  for (const deal of [{ give: [1], get: [3], cash: 0 }, { give: [3], get: [], cash: 1e9 }, { give: [], get: [], cash: 5 }, { give: [3], get: [1], cash: 0.5 }, null]) assert.equal(rules.act(g, 1, { do: "counter", deal }, more), null, JSON.stringify(deal));
  assert.equal(JSON.stringify(g), before);
  const step = rules.act(g, 1, { do: "counter", deal: { a: 0, b: 1, give: [3], get: [1], cash: -700 } }, more);
  assert.deepEqual(step.ev.map((e) => e.t), ["counter"]);
  assert.ok(rules.pause(step) > 0);
  assert.deepEqual([g.deal.a, g.deal.b, rules.turn(g)[0]], [1, 0, 0], "whoever answers, it goes to the one who asked");
  assert.ok(rules.act(g, 0, { do: "counter", deal: { give: [1], get: [3], cash: 300 } }, more));
  assert.ok(rules.act(g, 1, { do: "counter", deal: { give: [3], get: [1], cash: -500 } }, more));
  assert.equal(rules.act(g, 0, { do: "counter", deal: { give: [1], get: [3], cash: 400 } }, more), null, "three times are enough");
  assert.ok(rules.act(g, 0, { do: "yes" }, more));
  assert.deepEqual([g.own[1], g.own[3], g.players[0].cash, g.players[1].cash, g.phase, rules.turn(g)[0]], [1, 0, E.START_CASH - 500, E.START_CASH + 500, "roll", 0]);
  assert.equal(g.asks, 1, "answers are not offers of one's own");
});

test("a computer player names its price to a person, and keeps to it", () => {
  let named = 0;
  for (let k = 1; k < 40; k++) {
    const { g, more, random } = duel([true, false]);
    g.skill[1] = [0, 1, 1.5, 2][k % 4];
    g.own[6] = 1; g.own[10] = 0;
    assert.ok(rules.act(g, 0, { do: "offer", deal: { b: 1, give: k % 2 ? [] : [10], get: [3], cash: k % 2 ? 200 : 0 } }, more));
    const a = rules.auto(g, 1, random, false);
    if (a.do !== "counter") continue;
    named++;
    const asked = -a.deal.cash;
    assert.ok(rules.act(g, 1, a, more));
    assert.deepEqual([g.deal.give, g.deal.b], [[3], 0]);
    assert.ok(asked > 0 && asked <= g.players[0].cash, "a price that can be paid");
    assert.ok(rules.act(g, 0, { do: "yes" }, more));
    assert.deepEqual([g.own[3], g.players[0].cash], [0, E.START_CASH - asked]);
  }
  assert.ok(named > 10, `${named} prices`);
  // between two bots there is no haggling
  const { g, more, random } = duel([false, false]);
  assert.ok(rules.act(g, 0, { do: "offer", deal: { b: 1, give: [], get: [3], cash: 100 } }, more));
  assert.equal(rules.auto(g, 1, random, false).do, "no");
});

test("whoever opens the trade window gets a minute, but can't hold up the table for ever", async () => {
  let now = 0;
  const rooms = new Rooms({ games: { [game]: rules }, now: () => now }), { room, player: a } = rooms.create({ game, name: "A", options: { length: "normal" } }), b = rooms.addPlayer(room, { name: "B" });
  rooms.start(room, a.id);
  const m = room.match, g = m.g;
  g.turn = g.first = 0;
  rooms.clock(room, 0);
  assert.equal(m.deadline, 20_000);
  now = 15_000;
  rooms.more(room, b.id);
  assert.equal(m.deadline, 20_000, "only whose turn it is");
  rooms.more(room, a.id);
  assert.equal(m.deadline, 75_000);
  assert.ok(rooms.roomFor(room, b.id).clock.busy, "the others see why it takes longer");
  now = 40_000;
  rooms.more(room, a.id);
  assert.equal(m.deadline, 75_000, "once for one offer");
  now = 75_000;
  rooms.wake(room);
  assert.notEqual(m.n, 0, "then the game goes on");
  assert.ok(!m.busy && !rooms.auto(room, m.chairs[0]), "and they still play for themselves");
  rooms.stop();
});

// ---------- the room ----------
test("everybody has an avatar of their own, can choose another, and bots get the rest", async () => {
  const at = await serve(), all = await table(at, 2, { game, options: { bots: 2 } }), [a, b] = all;
  assert.deepEqual(a.room.players.map((p) => p.look), [0, 1]);
  assert.equal((await a.call("look", { look: 1 })).error, "taken");
  for (const look of [4, -1, 1.5, "2", null, undefined]) assert.equal((await a.call("look", { look })).error, "taken", String(look));
  assert.ok((await a.call("look", { look: 3 })).ok);
  await until("the friend sees it", () => b.room.players[0].look === 3);
  const c = await visitor(at);
  c.take(await c.call("join", { code: a.room.code, name: "Chloe", look: 3 }));
  assert.equal(c.room.players[2].look, 0, "taken: the first free one");
  await c.call("leave");
  await startAll(all);
  assert.deepEqual(a.match.chairs.map((x) => x.look), [3, 1, 0, 2]);
  assert.equal((await a.call("look", { look: 0 })).error, "playing");
  const late = await visitor(at);
  late.take(await late.call("join", { code: a.room.code, name: "Late", look: 2 }));
  assert.equal(late.match.chairs[late.match.me].look, 0, "whoever takes over a bot's chair gets its colour");
  const ludo = await table(at, 2);
  assert.equal((await ludo[0].call("look", { look: 1 })).error, "taken", "other games have none");
});

test("at an open table the names fit the avatars", async () => {
  const at = await serve({ times: { gather: 0 } }), she = /^(Aditi|Ananya|Anjali|Ayesha|Diya|Isha|Kavya|Megha|Nandini|Neha|Nisha|Pooja|Priya|Ritika|Riya|Sakshi|Shreya|Simran|Sneha|Sonal|Tanvi|Zoya|Chloe|Emma|Maya|Nina|Sara|Sofia)(?!\p{L})/iu;
  for (let i = 0; i < 8; i++) {
    const v = await visitor(at);
    v.take(await v.call("quick", { game, name: "Someone", look: i % 4 }));
    await until("the game", () => v.match);
    assert.equal(v.match.chairs[v.match.me].look, i % 4);
    assert.equal(new Set(v.match.chairs.map((c) => c.look)).size, 4);
    for (const c of v.match.chairs) if (c.bot) assert.equal(she.test(c.name), c.look % 2 === 0, `${c.name}, avatar ${c.look}`);
    await v.call("leave");
  }
});

test("lines and emoji reach everyone in the room, but nobody can flood it", async () => {
  const at = await serve(), all = await startAll(await table(at, 2, { game })), heard = [];
  all[1].socket.on("said", (s) => heard.push(s));
  const room = at.live.rooms.rooms.get(all[0].room.code);
  for (const what of [-1, 16, 1.5, "1", null, "<b>"]) assert.throws(() => at.live.rooms.say(room, all[1].seat, what), /illegal/);
  for (const what of [3, 0, 15]) assert.ok((await all[0].call("say", { what })).ok);
  assert.equal((await all[0].call("say", { what: 1 })).error, "too-many");
  await until("they arrive", () => heard.length === 3);
  assert.deepEqual(heard[0], { id: all[0].seat, chair: all[0].match.me, what: 3 });
  const stranger = await visitor(at);
  assert.equal((await stranger.call("say", { what: 1 })).error, "no-seat");
});

test("the host can send somebody away, and they don't come back", async () => {
  const at = await serve({ times: { turn: 60_000 } }), a = await visitor(at), far = { "x-vercel-forwarded-for": "203.0.113.7" };
  a.take(await a.call("create", { game, name: "Asha" }));
  const [b, c] = [await visitor(at), await visitor(at, { headers: far })], { code } = a.room;
  for (const v of [b, c]) v.take(await v.call("join", { code, name: "Friend" }));
  let told = 0;
  c.socket.on("removed", () => told++);
  assert.equal((await b.call("kick", { id: c.seat })).error, "not-host");
  assert.equal((await a.call("kick", { id: a.seat })).error, "no-seat");
  assert.equal((await a.call("kick", { id: { $ne: 1 } })).error, "no-seat");
  assert.ok((await a.call("kick", { id: c.seat })).ok);
  await until("they are told", () => told);
  await until("the place is free", () => b.room.players.length === 2);
  assert.equal((await c.call("say", { what: 1 })).error, "no-seat");
  for (const more of [{ name: "Friend" }, { secret: c.secret, name: "Me again" }]) assert.equal((await c.call("join", { code, ...more })).error, "removed");
  // somebody at the host's own address, such as a brother on the same Wi-Fi, isn't shut out with them
  assert.ok((await a.call("kick", { id: b.seat })).ok);
  const d = await visitor(at);
  d.take(await d.call("join", { code, name: "Brother" }));
  // in the middle of a game a bot takes over
  await startAll([a, d]);
  assert.ok((await a.call("kick", { id: d.seat })).ok);
  await until("a bot plays on", () => a.room.chairs[1].left);
});

test("after a game everybody can ask for the next one, and the room counts the wins", async () => {
  const at = await serve({ times: { again: 300 } }), all = await startAll(await table(at, 3, { game }));
  await playOut(all, moves);
  const [a, b, c] = all;
  await until("the room waits", () => all.every((v) => v.room.state === "over"));
  const first = a.match.over.indexOf(0);
  assert.deepEqual(a.room.players.map((p) => p.wins), a.match.chairs.map((_, i) => Number(i === first)));
  for (const v of all) v.match = null;
  // friends start it without the host: all of them say yes
  assert.ok((await b.call("again")).ok);
  await until("the others see who is ready", () => a.room.players[1].again && !a.room.players[0].again);
  assert.equal(a.room.again, null, "one is not enough");
  assert.ok((await c.call("again")).ok && (await a.call("again")).ok);
  await until("the next game", () => all.every((v) => v.match?.fresh));
  assert.equal((await a.call("again")).error, "playing");
  // two are enough, a little later
  await playOut(all, moves);
  await until("the room waits again", () => all.every((v) => v.room.state === "over"));
  assert.equal(a.room.players.reduce((n, p) => n + p.wins, 0), 2);
  assert.equal(a.room.rounds, 2);
  for (const v of all) v.match = null;
  assert.ok((await b.call("again")).ok && (await c.call("again")).ok);
  await until("the countdown", () => a.room.again > 0);
  await until("the game starts without a yes from the host", () => all.every((v) => v.match?.fresh), 2000);
  assert.equal(a.match.chairs.length, 3);
});

test("someone who leaves or is gone doesn't hold up the next game", async () => {
  const at = await serve({ times: { again: 60_000 } }), all = await startAll(await table(at, 3, { game }));
  await playOut(all, moves);
  const [a, b, c] = all;
  await until("the room waits", () => a.room.state === "over");
  a.match = b.match = null;
  await a.call("again"); await b.call("again");
  assert.equal(a.match, null);
  c.socket.disconnect();
  await until("it starts without them", () => a.match?.fresh && b.match?.fresh);
});
