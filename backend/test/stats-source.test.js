// The dashboard reading another database than the server's own, as `npm run dev:local` does with the live one.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

let own;
let live;
let server;
let get;
let config;

before(async () => {
  [own, live] = await Promise.all([1, 2].map(() => MongoMemoryServer.create({ binary: { version: "8.0.4" } })));
  process.env.STATS_MONGODB_URI = live.getUri("oolo");
  ({ config } = await import("../src/config.js"));
  const { createApp } = await import("../src/app.js");
  const { User } = await import("../src/models/User.js");
  await mongoose.connect(own.getUri("oolo"));
  const admin = await User.create({ googleId: "g-admin", email: "boss@example.com" });
  const cookie = `oolo_session=${jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  get = async (path, headers = { cookie }) => {
    const res = await fetch(`http://localhost:${server.address().port}/api/admin${path}`, { headers });
    return { status: res.status, body: await res.json() };
  };
  const day = new Date().toISOString().slice(0, 10);
  const conn = await mongoose.createConnection(live.getUri("oolo")).asPromise();
  await conn.db.collection("daily_activity").insertOne({ day, anonId: "live-player-1", isNew: true, lastAt: new Date(), activeMs: 60000, games: ["trail"], opens: { trail: 1 }, sessions: ["s"] });
  await conn.close();
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await Promise.all([own?.stop(), live?.stop()]);
});

test("says so when the other database can't be reached, and recovers", async () => {
  const uri = config.statsMongoUri;
  config.statsMongoUri = "mongodb://127.0.0.1:1/oolo";
  assert.equal((await get("/me")).status, 200, "signing in doesn't need it");
  const { status, body } = await get("/overview?days=7");
  assert.equal(status, 503);
  assert.match(body.error, /live database/);
  config.statsMongoUri = uri;
  assert.equal((await get("/overview?days=7")).status, 200);
});

test("numbers come from the other database, admins from this one", async () => {
  assert.equal((await get("/overview", {})).status, 401);
  assert.equal((await get("/overview?days=7")).body.kpis.players, 1);
  assert.equal((await get("/players?days=7")).body.totals.accounts, 0);
  assert.equal((await get("/players/live-player-1")).body.profileSite, "https://oolo.live");
  for (const path of ["/live", "/health", "/games?days=7", "/games/trail?days=7"]) assert.equal((await get(path)).status, 200, path);
});

test("the other database is never changed", async () => {
  const source = await import("../src/lib/stats-source.js");
  await assert.rejects(source.User.create({ googleId: "x", email: "x@example.com" }), /read-only/);
  await assert.rejects(source.Attempt.deleteMany({}), /read-only/);
  await assert.rejects(source.DailyActivity.updateOne({}, { activeMs: 0 }), /read-only/);
  const names = (await source.connection.db.listCollections().toArray()).map((c) => c.name);
  assert.deepEqual(names, ["daily_activity"], "no collections were created");
  assert.equal((await source.connection.db.collection("daily_activity").indexes()).length, 1, "no indexes were created");
});

test("leaderboards and player pages show the other database's players, and which one is you", async () => {
  const { summarize } = await import("../src/lib/profile.js");
  const now = Date.now();
  const conn = await mongoose.createConnection(live.getUri("oolo")).asPromise();
  const person = async (googleId, display, stars) => {
    const { insertedId: userId } = await conn.db.collection("users").insertOne({ googleId, email: `${googleId}@example.com`, name: display });
    const data = { games: { trail: { l: { 1: [stars, 0, 0, now] }, p: now } }, days: {} };
    const doc = { userId, display, data, hidden: false, updatedAt: new Date(now), ...summarize(data, now) };
    return String((await conn.db.collection("profiles").insertOne(doc)).insertedId);
  };
  const other = await person("g-other", "Other P.", 3);
  const mine = await person("g-admin", "Boss", 1); // the same Google account as the local admin, under another id
  await conn.close();

  const cookie = `oolo_session=${jwt.sign({ sub: String((await mongoose.connection.db.collection("users").findOne())._id) }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;
  const api = async (path) => (await fetch(`http://localhost:${server.address().port}/api${path}`, { headers: { cookie } })).json();
  for (const query of ["board=day", "board=week", "board=all", "board=game&game=trail&period=day"]) {
    const { rows, you } = await api(`/leaderboard?${query}`);
    assert.deepEqual(rows.map((r) => [r.id, r.you]), [[other, false], [mine, true]], query);
    assert.equal(you.rank, 2);
  }
  assert.equal((await api(`/players/${mine}`)).player.you, true);
  assert.equal((await api(`/players/${other}`)).player.you, false);
});
