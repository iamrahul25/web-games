// Playing with friends: who gets in, and the waiting room.
import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import { getTicket, mine, serve, sleep, startAll, table, until, visitor } from "./helpers/rooms.js";

const { cleanName } = await import("../src/rooms/rooms.js");

// ---------- the way in ----------
test("the live connection needs our site, a ticket and a page that isn't too old", async () => {
  const at = await serve();
  const { ticket } = await getTicket(at.base);
  await assert.rejects(visitor(at, { origin: "https://example.com" }));
  await assert.rejects(visitor(at, { auth: { v: 1 } }), /ticket/);
  await assert.rejects(visitor(at, { auth: { ticket: "made.up.one", v: 1 } }), /ticket/);
  await assert.rejects(visitor(at, { auth: { ticket, v: 0 } }), /old-page/);
  const session = jwt.sign({ sub: "x" }, process.env.JWT_SECRET, { algorithm: "HS256" });
  await assert.rejects(visitor(at, { auth: { ticket: session, v: 1 } }), /ticket/, "a sign-in cookie is no ticket");
  assert.equal((await fetch(`${at.base}/api/auth/me`, { headers: { Cookie: `oolo_session=${ticket}` } })).status, 401, "and a ticket is no sign-in cookie");
  (await visitor(at, { auth: { ticket, v: 1 } })).socket.disconnect();
});

test("names can't carry markup, and are never empty", () => {
  assert.equal(cleanName('<img src=x onerror="alert(1)">'), "img src=x oner");
  assert.equal(cleanName("  Zoë   O'Neil\u0000\u202e "), "Zoë O'Neil");
  for (const bad of ["", "   ", "<>", null, 7, {}]) assert.equal(cleanName(bad), "Guest");
  assert.equal([...cleanName("😀".repeat(40))].length, 14);
});

test("one visitor can't fill the server with rooms, try codes without end or open connections without end", async () => {
  const at = await serve({ limits: { create: 3, join: 4, connections: 2 } });
  const v = await visitor(at), other = await visitor(at);
  for (let i = 0; i < 3; i++) assert.ok((await v.call("create", { game: "ludo", name: "A" })).ok);
  assert.equal((await v.call("create", { game: "ludo", name: "A" })).error, "too-many");
  for (let i = 0; i < 4; i++) assert.equal((await other.call("peek", { code: "AAAAA" })).error, "gone");
  assert.equal((await other.call("peek", { code: "AAAAA" })).error, "too-many");
  await assert.rejects(visitor(at), /too-many/);
  assert.ok((await visitor(at, { headers: { "x-vercel-forwarded-for": "203.0.113.9" } })).socket.connected, "someone else still gets in");
});

// ---------- the waiting room ----------
test("a room: create, look, join by code, change the options, start", async () => {
  const at = await serve(), host = await visitor(at), friend = await visitor(at), third = await visitor(at);
  const { room } = host.take(await host.call("create", { game: "ludo", name: "Asha", options: { length: "quick", bots: 99, evil: 1 } }));
  assert.match(room.code, /^[A-HJKMNP-Z2-9]{5}$/);
  assert.deepEqual(room.options, { length: "quick", bots: 0 }, "options are only what the game knows");
  assert.equal((await host.call("start")).error, "alone");
  assert.deepEqual((await friend.call("peek", { code: ` ${room.code.toLowerCase()} ` })).room, { code: room.code, game: "ludo", state: "lobby", host: "Asha", players: 1, max: 4, open: false });
  friend.take(await friend.call("join", { code: room.code, name: "Asha" }));
  await until("both in", () => host.room.players.length === 2);
  assert.deepEqual(host.room.players.map((p) => p.name), ["Asha", "Asha 2"], "two with the same name can be told apart");
  assert.ok(!JSON.stringify(friend.room).includes(host.secret), "nobody learns another player's secret");
  assert.equal((await friend.call("options", { options: { bots: 1 } })).error, "not-host");
  assert.equal((await friend.call("start")).error, "not-host");
  assert.ok((await host.call("options", { options: { bots: 1 } })).ok);
  await until("the friend sees the options", () => friend.room.options.bots === 1 && friend.room.options.length === "quick");
  await startAll([host, friend]);
  assert.deepEqual(host.match.chairs.map((c) => c.bot), [false, false, true]);
  assert.deepEqual([host.match.me, friend.match.me, host.match.fresh], [0, 1, true]);
  assert.equal((await third.call("join", { code: room.code, name: "Late" })).error, "playing");
  assert.equal((await third.call("act", { n: 0, move: { roll: true } })).error, "no-seat");
  assert.equal((await third.call("create", { game: "chess", name: "x" })).error, "no-game");
  assert.equal((await third.call("create", { game: "constructor", name: "x" })).error, "no-game");
});

test("a full room takes nobody else, and a new host follows when the host leaves", async () => {
  const at = await serve(), all = await table(at, 4), fifth = await visitor(at), code = all[0].room.code;
  assert.equal((await fifth.call("join", { code, name: "Fifth" })).error, "full");
  await all[0].call("leave");
  await until("the next one is host", () => all[1].room.host === all[1].seat && all[1].room.players.length === 3);
  for (const v of all.slice(1)) await v.call("leave");
  assert.equal((await fifth.call("peek", { code })).error, "gone", "an empty room is closed");
});

test("nonsense from a connection neither gets through nor stops the server", async () => {
  const at = await serve(), [a, b] = await startAll(await table(at, 2));
  for (const data of [null, 5, "x", [], { n: "0" }, { n: 0 }, { n: 0, move: null }, { n: 0, move: { token: "1" } }, { n: 0, move: { token: 99 } }, { n: 0, move: { roll: 1 } }]) {
    for (const v of [a, b]) assert.ok((await v.socket.timeout(5000).emitWithAck("act", data)).error, JSON.stringify(data));
    await sleep(60);
  }
  a.socket.emit("act"); a.socket.emit("join", { code: { $ne: 1 } }); a.socket.emit("nope", 1);
  assert.equal((await b.call("join", { code: { $gt: "" }, name: "x" })).error, "gone");
  assert.equal(a.match.n, 0);
  const active = [a, b].find(mine);
  assert.ok((await active.call("act", { n: 0, move: { roll: true } })).ok, "the game goes on");
});
