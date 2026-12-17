// The /feedback page's API against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

const { createApp } = await import("../src/app.js");
const { Feedback } = await import("../src/models/Feedback.js");
const { User } = await import("../src/models/User.js");
const { DAILY_LIMIT } = await import("../src/routes/feedback.js");

let mongo;
let server;
let base;
let ann;
let boss;

const cookieFor = (id) => `oolo_session=${jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  await Feedback.syncIndexes();
  ann = cookieFor((await User.create({ googleId: "g-ann", email: "ann@example.com", name: "Ann Lee Walker" })).id);
  boss = cookieFor((await User.create({ googleId: "g-boss", email: "boss@example.com", name: "Boss" })).id);
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

/** Each test sends from its own made-up address, so the daily limit of one test doesn't reach the next. */
const send = (body, { cookie, ip = "203.0.113.1" } = {}) =>
  fetch(`${base}/api/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-vercel-forwarded-for": ip, ...(cookie && { Cookie: cookie }) },
    body: JSON.stringify(body),
  });
const list = (query = "", cookie) => fetch(`${base}/api/feedback${query}`, { headers: cookie ? { Cookie: cookie } : {} }).then((r) => r.json());
const adminCall = (path, { method = "GET", body, cookie = boss } = {}) =>
  fetch(`${base}/api/feedback/admin${path}`, {
    method,
    headers: { Cookie: cookie, ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });

test("a guest's message is anonymous and waits for approval", async () => {
  const res = await send({ kind: "suggestion", message: "  Please add a dark mode to Trail.  " }, { ip: "203.0.113.10" });
  assert.equal(res.status, 201);
  const { item, left } = await res.json();
  assert.equal(item.name, null);
  assert.equal(item.message, "Please add a dark mode to Trail.");
  assert.equal(item.approved, false);
  assert.equal(left, DAILY_LIMIT - 1);
  assert.deepEqual((await list()).items, [], "nobody sees it before approval");
  const stored = await Feedback.findById(item.id).lean();
  assert.equal(stored.userId, null);
  assert.doesNotMatch(stored.ipHash, /203/, "the address is not kept as it is");
});

test("a signed-in sender is named with their leaderboard name and sees their own message", async () => {
  const res = await send({ kind: "bug", message: "The level 4 timer froze for me.", game: "trail" }, { cookie: ann, ip: "203.0.113.11" });
  const { item } = await res.json();
  assert.equal(item.name, "Ann W.");
  assert.equal(item.game, "trail");
  const seen = await list("", ann);
  assert.deepEqual(seen.items, []);
  assert.deepEqual(seen.mine.map((m) => [m.id, m.approved]), [[item.id, false]]);
  assert.deepEqual((await list()).mine, [], "a guest has no list of their own");
});

test("bad messages are refused and nothing is saved", async () => {
  const before = await Feedback.countDocuments();
  const ip = "203.0.113.12";
  for (const body of [
    { kind: "rant", message: "This is long enough." },
    { message: "This is long enough." },
    { kind: "bug", message: "too short" },
    { kind: "bug", message: "x".repeat(2001) },
    { kind: "bug", message: { $gt: "" } },
    { kind: "bug", message: "This is long enough.", game: "no-such-game" },
    { kind: "bug", message: "This is long enough.", game: { $ne: "" } },
  ]) {
    assert.equal((await send(body, { ip })).status, 400, JSON.stringify(body));
  }
  assert.equal(await Feedback.countDocuments(), before);
});

test(`an address can send ${DAILY_LIMIT} messages a day`, async () => {
  const ip = "198.51.100.7";
  for (let i = 0; i < DAILY_LIMIT; i++) assert.equal((await send({ kind: "feedback", message: `Message number ${i} here.` }, { ip })).status, 201);
  const refused = await send({ kind: "feedback", message: "One too many for today." }, { ip });
  assert.equal(refused.status, 429);
  assert.match((await refused.json()).error, /tomorrow/);
  // Signing in doesn't get around it.
  assert.equal((await send({ kind: "feedback", message: "One too many for today." }, { ip, cookie: ann })).status, 429);
  // Another address still can.
  const other = await send({ kind: "feedback", message: "From somewhere else." }, { ip: "198.51.100.8" });
  assert.equal(other.status, 201, await other.text());
  // A day later the count starts over.
  // createdAt is read-only through Mongoose, so this goes to the collection itself.
  await Feedback.collection.updateMany({}, { $set: { createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000) } });
  assert.equal((await send({ kind: "feedback", message: "Back again the next day." }, { ip })).status, 201);
});

test("only admins reach the admin routes", async () => {
  assert.equal((await fetch(`${base}/api/feedback/admin`)).status, 401);
  assert.equal((await adminCall("", { cookie: ann })).status, 403);
  const some = await Feedback.findOne().lean();
  assert.equal((await adminCall(`/${some._id}`, { method: "PATCH", body: { approved: true }, cookie: ann })).status, 403);
  assert.equal((await adminCall(`/${some._id}`, { method: "DELETE", cookie: ann })).status, 403);
  assert.equal((await Feedback.findById(some._id).lean()).approved, false);
});

test("an admin approves, replies, hides and deletes", async () => {
  await Feedback.deleteMany({});
  const { item: bug } = await (await send({ kind: "bug", message: "Sound stays on when muted.", game: "glaze" }, { cookie: ann, ip: "192.0.2.1" })).json();
  const { item: idea } = await (await send({ kind: "game-idea", message: "A cozy fishing game please!" }, { ip: "192.0.2.2" })).json();

  const pending = await (await adminCall("?status=pending")).json();
  assert.deepEqual(pending.items.map((i) => i.id), [idea.id, bug.id], "newest first");
  assert.deepEqual(pending.counts, { pending: 2, approved: 0 });
  assert.equal(pending.items[1].email, "ann@example.com");
  assert.equal(pending.items[0].email, null);

  const approved = await (await adminCall(`/${bug.id}`, { method: "PATCH", body: { approved: true } })).json();
  assert.equal(approved.item.approved, true);
  const replied = await (await adminCall(`/${bug.id}`, { method: "PATCH", body: { reply: "  Fixed, thanks!  " } })).json();
  assert.equal(replied.item.reply.text, "Fixed, thanks!");

  const shown = await list();
  assert.deepEqual(shown.items.map((i) => [i.id, i.name, i.reply?.text]), [[bug.id, "Ann W.", "Fixed, thanks!"]]);
  assert.equal("email" in shown.items[0], false, "the public list has no emails");
  assert.equal((await list("?kind=game-idea")).items.length, 0);
  assert.equal((await list("?kind=bug")).items.length, 1);

  await adminCall(`/${bug.id}`, { method: "PATCH", body: { reply: "" } });
  assert.equal((await list()).items[0].reply, null, "an empty reply removes it");

  await adminCall(`/${bug.id}`, { method: "PATCH", body: { approved: false } });
  assert.deepEqual((await list()).items, [], "hidden again");

  for (const body of [{}, { approved: "yes" }, { reply: 5 }, { reply: "x".repeat(2001) }]) {
    assert.equal((await adminCall(`/${bug.id}`, { method: "PATCH", body })).status, 400, JSON.stringify(body));
  }
  assert.equal((await adminCall("/nope", { method: "PATCH", body: { approved: true } })).status, 404);

  assert.equal((await adminCall(`/${idea.id}`, { method: "DELETE" })).status, 204);
  assert.equal((await adminCall(`/${idea.id}`, { method: "DELETE" })).status, 404);
  assert.equal(await Feedback.countDocuments(), 1);
});

test("the public list comes in pages", async () => {
  await Feedback.deleteMany({});
  await Feedback.insertMany(Array.from({ length: 25 }, (_, i) => ({ kind: "feedback", message: `Approved message ${i}`, ipHash: "x", approved: true })));
  const first = await list();
  assert.equal(first.items.length, 20);
  assert.equal(first.more, true);
  const second = await list(`?before=${first.items.at(-1).id}`);
  assert.equal(second.items.length, 5);
  assert.equal(second.more, false);
  assert.equal(new Set([...first.items, ...second.items].map((i) => i.id)).size, 25);
});
