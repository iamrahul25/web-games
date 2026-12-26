// Playing with friends: lost connections, slow players, and a server that is replaced during a game.
import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { ludoMoves, mine, mongo, playOut, serve, sleep, startAll, table, until, visitor } from "./helpers/rooms.js";

const { Rooms } = await import("../src/rooms/rooms.js");
const { ONLINE_GAMES } = await import("../src/rooms/games/index.js");
const { OnlineRoom } = await import("../src/models/OnlineRoom.js");

// ---------- gone and back ----------
test("a page that is loaded again gets its seat and the whole game back", async () => {
  const at = await serve(), [a, b] = await startAll(await table(at, 2)), code = a.room.code;
  const first = [a, b].find(mine);
  await first.call("act", { n: 0, move: { roll: true } });
  await until("the step", () => a.match.n === 1 && b.match.n === 1);
  b.socket.disconnect();
  await until("the friend is shown as gone", () => a.room.chairs[1].online === false);
  assert.equal(a.room.chairs[1].away, false, "and still plays for themselves");
  const again = await visitor(at);
  assert.equal((await again.call("join", { code, secret: "wrong" })).error, "no-seat");
  const r = again.take(await again.call("join", { code, secret: b.secret }));
  assert.equal(r.seat, b.seat);
  assert.deepEqual([r.match.n, r.match.me, r.match.fresh], [1, 1, false]);
  assert.deepEqual(r.match.state, at.live.rooms.rooms.get(code).match.g);
  await until("the friend is back", () => a.room.chairs[1].online);
  // the same seat from another window: the newest one has it
  const window2 = await visitor(at);
  assert.equal(window2.take(await window2.call("join", { code, secret: b.secret })).seat, b.seat);
  await until("the older window is told", () => again.events.includes("replaced") && again.events.includes("disconnect"));
  assert.ok(a.room.chairs[1].online, "its end doesn't count as leaving");
});

test("a second tab of the same browser is a second player, not the same one", async () => {
  const at = await serve(), a = await visitor(at), b = await visitor(at);
  a.take(await a.call("create", { game: "ludo", name: "Asha" }));
  const r = b.take(await b.call("join", { code: a.room.code, secret: a.secret, soft: true, name: "Ben" }));
  assert.notEqual(r.seat, a.seat);
  a.socket.disconnect();
  const c = await visitor(at);
  await until("the seat is free", () => b.room.players.some((p) => !p.online));
  assert.equal(c.take(await c.call("join", { code: a.room.code, secret: a.secret, soft: true, name: "Asha" })).seat, a.seat);
});

test("whoever is slow, gone or leaves is played by a bot, and can come back", async () => {
  const at = await serve({ times: { turn: 60, grace: 150, think: 12 } }), [a, b] = await startAll(await table(at, 2, { options: { length: "classic" } }));
  await until("both too slow: bots play for them", () => a.room.chairs?.every((c) => c.away), 8000);
  const n = a.match.n;
  await until("the bots play on", () => a.match.n > n + 3);
  assert.ok((await a.call("here")).ok);
  await until("one is back", () => a.room.chairs[0].away === false);
  b.socket.disconnect();
  await until("one is gone", () => a.room.chairs[1].online === false);
  const again = await visitor(at);
  again.take(await again.call("join", { code: a.room.code, secret: b.secret }));
  await until("and back", () => a.room.chairs[1].online);
  await again.call("leave");
  await until("a bot has the seat for good", () => a.room.chairs[1].left && a.room.chairs[1].bot && a.room.chairs[1].name === "Friend 1");
  assert.equal(a.room.players.length, 1);
  await until("the game ends without them", () => a.match.over, 30_000);
  assert.equal(a.match.over.length, 2);
});

test("with nobody there the game waits, and empty and forgotten rooms are closed", async () => {
  const at = await serve({ times: { turn: 40, grace: 60, empty: 400 } }), [a, b] = await startAll(await table(at, 2));
  const { rooms } = at.live, code = a.room.code;
  a.socket.disconnect(); b.socket.disconnect();
  await until("both gone", () => rooms.rooms.get(code).players.every((p) => !p.online));
  const { n } = rooms.rooms.get(code).match;
  await sleep(250);
  assert.equal(rooms.rooms.get(code).match.n, n);
  rooms.sweep();
  assert.ok(rooms.rooms.has(code), "not at once");
  await sleep(300);
  rooms.sweep();
  assert.ok(!rooms.rooms.has(code));
  await until("also in the database", async () => !(await OnlineRoom.exists({ _id: code })));
});

test("a closed room doesn't come back while the database still has it", async (t) => {
  const at = await serve(), [a, b] = await table(at, 2), code = a.room.code;
  await until("the room is kept", () => OnlineRoom.exists({ _id: code }), 30_000);
  const remove = OnlineRoom.deleteOne.bind(OnlineRoom);
  let go;
  const held = new Promise((resolve) => { go = resolve; });
  t.mock.method(OnlineRoom, "deleteOne", async (which) => { await held; return remove(which); });
  await a.call("leave");
  await b.call("leave");
  assert.ok(await OnlineRoom.exists({ _id: code }), "it is still in the database");
  assert.equal((await a.call("peek", { code })).error, "gone");
  assert.equal((await b.call("join", { code, name: "Ben" })).error, "gone");
  go();
  await until("also gone from the database", async () => !(await OnlineRoom.exists({ _id: code })), 30_000);
  assert.equal((await a.call("peek", { code })).error, "gone");
});

test("in a waiting room, someone who is gone loses the place after a while", () => {
  let now = 1000;
  const rooms = new Rooms({ games: ONLINE_GAMES, now: () => now });
  const { room, player } = rooms.create({ game: "ludo", name: "Asha" });
  return rooms.join({ code: room.code, name: "Ben" }).then(({ player: ben }) => {
    rooms.offline(room.code, player.id);
    now += 60_000; rooms.sweep();
    assert.equal(room.players.length, 2);
    now += 60_000; rooms.sweep();
    assert.deepEqual([room.players.length, room.host], [1, ben.id]);
    now += 3 * 60 * 60_000; rooms.sweep();
    assert.equal(rooms.rooms.size, 0, "a forgotten room closes");
  });
});

// ---------- a deploy ----------
test("a game goes on after the server is replaced", async () => {
  const old = await serve(), [a, b] = await startAll(await table(old, 2)), code = a.room.code;
  const first = [a, b].find(mine);
  await first.call("act", { n: 0, move: { roll: true } });
  await until("the step", () => a.match.n === 1);
  const before = structuredClone(old.live.rooms.rooms.get(code).match.g);
  await old.stop();
  await until("the connections end", () => a.events.includes("disconnect") && b.events.includes("disconnect"));
  const next = await serve(), a2 = await visitor(next), b2 = await visitor(next);
  // both at the same moment
  const [ra, rb] = await Promise.all([a2.call("join", { code, secret: a.secret }), b2.call("join", { code, secret: b.secret })]);
  a2.take(ra); b2.take(rb);
  assert.deepEqual(a2.match.state, before);
  assert.deepEqual([a2.match.n, a2.match.me, b2.match.me], [1, 0, 1]);
  await playOut([a2, b2], ludoMoves);
});

test("while two servers run side by side, only the newer one keeps a room", async () => {
  const old = await serve(), next = await serve(), [a, b] = await startAll(await table(old, 2)), code = a.room.code;
  await until("the room is kept", async () => (await OnlineRoom.findById(code).lean())?.room.state === "playing");
  b.socket.disconnect();
  const b2 = await visitor(next);
  b2.take(await b2.call("join", { code, secret: b.secret }));
  await old.live.store.check();
  await until("the old server lets go", () => !old.live.rooms.rooms.has(code) && a.events.includes("disconnect"));
  const a2 = await visitor(next);
  a2.take(await a2.call("join", { code, secret: a.secret }));
  await until("both on the new one", () => b2.room.chairs.every((c) => c.online));
  assert.equal((await OnlineRoom.findById(code).lean()).owner, next.live.store.owner);
});

test("the games go on while the database is away", async () => {
  const at = await serve();
  await mongoose.disconnect();
  try {
    const [a, b] = await startAll(await table(at, 2)), v = [a, b].find(mine);
    assert.ok((await v.call("act", { n: 0, move: { roll: true } })).ok);
  } finally {
    await mongoose.connect(mongo.getUri());
  }
});
