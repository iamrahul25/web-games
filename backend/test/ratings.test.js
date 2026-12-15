// Game ratings against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";

const { createApp } = await import("../src/app.js");
const { Rating } = await import("../src/models/Rating.js");
const { User } = await import("../src/models/User.js");

let mongo;
let server;
let base;
let ann;
let bob;

const cookieFor = (id) => `oolo_session=${jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  await Rating.syncIndexes();
  ann = cookieFor((await User.create({ googleId: "g-ann", email: "ann@example.com", name: "Ann" })).id);
  bob = cookieFor((await User.create({ googleId: "g-bob", email: "bob@example.com", name: "Bob" })).id);
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const rate = (game, stars, cookie) =>
  fetch(`${base}/api/ratings/${game}`, { method: "PUT", headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) }, body: JSON.stringify({ stars }) });
const read = (cookie) => fetch(`${base}/api/ratings`, { headers: cookie ? { Cookie: cookie } : {} }).then((r) => r.json());

test("nothing is rated at first", async () => {
  assert.deepEqual(await read(), { games: {}, mine: {} });
});

test("only signed-in players can rate", async () => {
  assert.equal((await rate("trail", 5)).status, 401);
  assert.equal((await rate("trail", 5, "oolo_session=forged")).status, 401);
  assert.equal((await rate("trail", 5, cookieFor(new mongoose.Types.ObjectId()))).status, 401, "an account that no longer exists");
  assert.equal(await Rating.countDocuments(), 0);
});

test("a rating is a whole number from 1 to 5, for a game on the site", async () => {
  for (const bad of [0, 6, 4.5, "5", null, { $gt: 0 }]) assert.equal((await rate("trail", bad, ann)).status, 400, JSON.stringify(bad));
  assert.equal((await rate("nope", 5, ann)).status, 404);
  assert.equal(await Rating.countDocuments(), 0);
});

test("ratings average, and everyone sees the new average straight away", async () => {
  assert.deepEqual(await (await rate("trail", 5, ann)).json(), { game: "trail", stars: 5, avg: 5, count: 1 });
  assert.deepEqual(await (await rate("trail", 4, bob)).json(), { game: "trail", stars: 4, avg: 4.5, count: 2 });
  await rate("2048", 3, bob);
  assert.deepEqual(await read(), { games: { trail: { avg: 4.5, count: 2 }, 2048: { avg: 3, count: 1 } }, mine: {} });
  assert.deepEqual((await read(ann)).mine, { trail: 5 });
  assert.deepEqual((await read(bob)).mine, { trail: 4, 2048: 3 });
});

test("rating again replaces the first rating", async () => {
  assert.deepEqual(await (await rate("trail", 2, ann)).json(), { game: "trail", stars: 2, avg: 3, count: 2 });
  assert.deepEqual((await read(ann)).mine, { trail: 2 });
});

test("two taps at once still count as one rating", async () => {
  const both = await Promise.all([rate("glaze", 5, ann), rate("glaze", 5, ann)]);
  assert.deepEqual(both.map((r) => r.status), [200, 200]);
  assert.equal(await Rating.countDocuments({ game: "glaze" }), 1);
});
