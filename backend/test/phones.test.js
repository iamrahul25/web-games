// Phones as controllers of a game on a big screen: joining with the code, passing on what is said, coming back, and what is refused.
import assert from "node:assert/strict";
import { test } from "node:test";
import { io as connect } from "socket.io-client";
import { getTicket, serve, SITE, sleep, until, visitor } from "./helpers/rooms.js";

const open = [];
/** One page on the "/phone" part of the live connection. Keeps everything it is sent. */
async function page(at, { origin = SITE, auth } = {}) {
  const got = [], socket = connect(`${at.base}/phone`, { path: "/api/live", transports: ["websocket"], reconnection: false, forceNew: true, extraHeaders: { Origin: origin }, auth: auth ?? { ticket: (await getTicket(at.base)).ticket, v: 1 } });
  open.push(socket);
  socket.onAny((name, ...rest) => got.push([name, ...rest]));
  await new Promise((resolve, reject) => { socket.once("connect", resolve); socket.once("connect_error", reject); });
  return { socket, got, call: (name, data = {}) => socket.timeout(5000).emitWithAck(name, data), say: (...a) => socket.emit(...a), all: (name) => got.filter((g) => g[0] === name), heard: (name) => until(name, () => got.find((g) => g[0] === name)) };
}
const screenAt = async (at, data) => { const s = await page(at), r = await s.call("screen", data); assert.ok(r.ok, JSON.stringify(r)); return { ...s, room: r }; };
const phoneAt = async (at, data) => { const p = await page(at), r = await p.call("phone", data); return { ...p, me: r }; };
test.after(() => { for (const s of open) s.disconnect(); });

test("a phone joins with the code, and what the two say reaches only the other", async () => {
  const at = await serve(), s = await screenAt(at), other = await screenAt(at);
  assert.match(s.room.code, /^[A-Z]{4}$/);
  assert.notEqual(s.room.code, other.room.code);
  const a = await phoneAt(at, { code: s.room.code.toLowerCase(), name: "<b>Asha</b>" }), b = await phoneAt(at, { code: s.room.code, name: "Ben" });
  assert.deepEqual([a.me.id, b.me.id, a.me.on], [1, 2, true]);
  await until("both are announced", () => s.all("join").length === 2);
  assert.deepEqual(s.all("join"), [["join", 1, "bAshab"], ["join", 2, "Ben"]]);
  s.say("to", 2, "for Ben"); a.say("m", "from Asha"); b.say("s", [1, 2, 0, 0.5, -0.5, 0]);
  assert.deepEqual(await b.heard("m"), ["m", "for Ben"]);
  assert.deepEqual(await s.heard("m"), ["m", 1, "from Asha"]);
  assert.deepEqual(await s.heard("s"), ["s", 2, [1, 2, 0, 0.5, -0.5, 0]]);
  await sleep(50);
  assert.equal(a.all("m").length + other.got.length, 0);
});

test("what doesn't belong is refused or dropped", async () => {
  const at = await serve({ limits: { join: 6 } }), s = await screenAt(at), a = await phoneAt(at, { code: s.room.code });
  await assert.rejects(page(at, { auth: {} }), "no ticket");
  await assert.rejects(page(at, { origin: "https://elsewhere.example" }), "another site");
  for (const m of [null, 7, { k: 1 }, "x".repeat(7001)]) a.say("m", m);
  for (const v of [null, [1, 2, 3], [1, 2, 3, 4, 5, "6"], [1, 2, 3, 4, 5, null], "123456"]) a.say("s", v);
  a.say("to", 1, "a phone isn't a screen"); s.say("m", "a screen isn't a phone"); s.say("to", 9, "nobody"); s.say("to");
  a.say("m", "x".repeat(7000));
  assert.equal((await s.heard("m"))[2].length, 7000);
  assert.deepEqual([s.all("m").length, s.all("s").length, a.all("m").length], [1, 0, 0]);
  assert.equal((await a.call("phone", { code: s.room.code })).error, "failed", "one place for each connection");
  assert.equal((await phoneAt(at, { code: "ZZZZ" })).me.error, "gone");
  for (const code of [null, 5, {}, "", "__proto__"]) assert.ok((await phoneAt(at, { code })).me.error);
  // Guessing codes ends soon, and with an invented key too.
  assert.equal((await phoneAt(at, { code: "ZZZZ", key: "a".repeat(24) })).me.error, (await phoneAt(at, { code: "ZZZZ" })).me.error);
  assert.notEqual((await phoneAt(at, { code: "ZZZZ", key: "a".repeat(24) })).me.error, "gone");
});

test("a flood is cut down, and the rest gets through", async () => {
  const at = await serve({ phones: { limits: { text: 5000, samples: 20 } } }), s = await screenAt(at), a = await phoneAt(at, { code: s.room.code });
  for (let i = 0; i < 200; i++) a.say("m", "x".repeat(800));
  await sleep(400);
  // Where a phone points is only worth something while it is new: the server drops it when the line is busy. So these come one at a time.
  for (let i = 0; i < 80; i++) { a.say("s", [i, 0, 0, 0, 0, 0]); await sleep(5); }
  assert.ok(s.all("m").length >= 4 && s.all("m").length < 60, `${s.all("m").length} messages`);
  assert.ok(s.all("s").length >= 10 && s.all("s").length < 50, `${s.all("s").length} samples`);
  await sleep(400);
  a.say("m", "still here");
  await until("the next message", () => s.all("m").some((m) => m[2] === "still here"));
});

test("eight phones fit, and a place is free again when its phone stays away", async () => {
  const at = await serve({ phones: { grace: 150 } }), s = await screenAt(at), all = [];
  for (let i = 0; i < 8; i++) all.push(await phoneAt(at, { code: s.room.code, name: `P${i}` }));
  assert.deepEqual(all.map((p) => p.me.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal((await phoneAt(at, { code: s.room.code })).me.error, "full");
  all[2].socket.disconnect();
  assert.deepEqual(await s.heard("away"), ["away", 3]);
  assert.deepEqual(await s.heard("left"), ["left", 3]);
  assert.equal((await phoneAt(at, { code: s.room.code })).me.id, 3);
});

test("a phone and a screen come back to their places, and nobody else gets them", async () => {
  const at = await serve({ phones: { grace: 400 } }), s = await screenAt(at), { code, key } = s.room, a = await phoneAt(at, { code, name: "Asha" });
  a.socket.disconnect();
  await s.heard("away");
  assert.equal((await phoneAt(at, { code, key: "f".repeat(24) })).me.id, 2, "a wrong key is a new player");
  const back = await phoneAt(at, { code, key: a.me.key });
  assert.deepEqual([back.me.id, back.me.key], [1, a.me.key]);
  const twice = await phoneAt(at, { code, key: a.me.key });
  await back.heard("moved");
  assert.equal(twice.me.id, 1);
  // The screen: with a wrong key it is another room.
  assert.notEqual((await screenAt(at, { code, key: "f".repeat(24) })).room.code, code);
  s.socket.disconnect();
  assert.deepEqual(await twice.heard("screen"), ["screen", false]);
  const again = await screenAt(at, { code, key });
  assert.equal(again.room.code, code);
  assert.deepEqual(again.room.phones.map((p) => [p.id, p.name, p.on]).slice(0, 1), [[1, "Asha", true]]);
  await until("the phone is told", () => twice.all("screen").at(-1)[1] === true);
  again.socket.disconnect();
  await twice.heard("closed");
  assert.equal(at.live.pads.rooms.has(code), false);
});

test("a room survives a server that is replaced, with the same code and the same players", async () => {
  const one = await serve(), s = await screenAt(one), { code, key } = s.room;
  await phoneAt(one, { code, name: "Asha" });
  const b = await phoneAt(one, { code, name: "Ben" }), two = await serve();
  assert.equal((await phoneAt(two, { code, key: b.me.key, id: 2 })).me.error, "gone", "the screen has to be there first");
  assert.equal((await screenAt(two, { code, key })).room.code, code);
  const back = await phoneAt(two, { code, key: b.me.key, id: 2, name: "Ben" });
  assert.deepEqual([back.me.id, back.me.key], [2, b.me.key]);
  assert.equal((await phoneAt(two, { code, key: "c".repeat(24), id: 2 })).me.id, 1, "a taken number is not given twice");
});

test("rooms for friends and rooms for phones don't mix", async () => {
  const at = await serve(), s = await screenAt(at), v = await visitor(at);
  assert.ok((await v.call("join", { code: s.room.code, name: "Asha" })).error);
  v.take(await v.call("create", { game: "ludo", name: "Asha" }));
  assert.ok((await phoneAt(at, { code: v.room.code })).me.error);
});
