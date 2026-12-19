// The dashboard API against an in-memory MongoDB filled with demo players.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { GAME_SLUGS } from "../src/games.js";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

const { createApp } = await import("../src/app.js");
const { seedDemo } = await import("./helpers/demo-players.js");
const { User } = await import("../src/models/User.js");
const T = await import("../src/models/telemetry.js");

let mongo;
let server;
let base;
let adminCookie;
let userCookie;

const cookieFor = (user) => `oolo_session=${jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(T).filter((m) => m?.syncIndexes).map((m) => m.syncIndexes()));
  await seedDemo({ days: 12, seed: 3, log: { log() {} } });
  adminCookie = cookieFor(await User.create({ googleId: "g-admin", email: "Boss@example.com" }));
  userCookie = cookieFor(await User.create({ googleId: "g-user", email: "someone@example.com" }));
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const get = async (path, cookie = adminCookie) => {
  const res = await fetch(`${base}/api/admin${path}`, { headers: { cookie } });
  return { status: res.status, body: await res.json() };
};

test("only admins get in", async () => {
  assert.equal((await get("/overview", "")).status, 401);
  assert.equal((await get("/overview", userCookie)).status, 403);
  const me = await get("/me");
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, "boss@example.com");
});

test("only an admin is told they are one", async () => {
  const me = async (cookie) => (await (await fetch(`${base}/api/auth/me`, { headers: { cookie } })).json()).user;
  assert.equal((await me(adminCookie)).admin, true);
  assert.equal("admin" in (await me(userCookie)), false);
});

test("the dashboard reads data from a localhost page (only collecting is blocked there)", async () => {
  const headers = { cookie: adminCookie, Origin: "http://localhost:3000" };
  const before = await T.Attempt.countDocuments();
  for (const path of ["/me", "/overview?days=7", "/games?days=7", "/players?days=7", "/live", "/health"]) {
    const res = await fetch(`${base}/api/admin${path}`, { headers });
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:3000", `${path} allows the local site`);
  }
  const overview = await (await fetch(`${base}/api/admin/overview?days=7`, { headers })).json();
  assert.ok(overview.kpis.players > 0, "stored data is shown");

  const sent = await fetch(`${base}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "text/plain", Origin: "http://localhost:3000" },
    body: JSON.stringify({ anonId: "anon-local-0001", sessionId: "sess-local-0001", events: [{ type: "level_win", game: "trail", level: 1, stars: 3 }] }),
  });
  assert.equal(sent.status, 204);
  assert.equal(await T.Attempt.countDocuments(), before, "play from the localhost page is not stored");
});

test("overview adds up", async () => {
  const { status, body } = await get("/overview?days=7&tz=Asia/Kolkata");
  assert.equal(status, 200);
  assert.equal(body.trend.length, 7);
  assert.ok(body.kpis.players > 0);
  assert.ok(body.kpis.players >= Math.max(...body.trend.map((d) => d.players)), "unique players >= any one day");
  assert.equal(body.kpis.newPlayers + body.kpis.returningPlayers, body.kpis.players);
  assert.ok(body.previous, "the 7 days before are still kept");
  assert.equal(body.stickiness.mau >= body.stickiness.wau && body.stickiness.wau >= body.stickiness.dau, true);
  assert.equal(body.playTimes.tz, "Asia/Kolkata");
  const cells = body.playTimes.cells.reduce((s, c) => s + c.n, 0);
  assert.equal(cells, body.kpis.attempts, "play-time heatmap counts every attempt");
  assert.equal(body.retention.curve.length, 14);
  assert.ok(body.retention.curve[0].rate > 0 && body.retention.curve[0].rate < 1);

  const today = await get("/overview?days=1&tz=Not/AZone");
  assert.equal(today.body.trend.length, 14, "today still shows two weeks of trend");
  assert.equal(today.body.playTimes.tz, "UTC");
});

test("games and game detail agree", async () => {
  const { body } = await get("/games?days=30");
  assert.equal(body.games.length, GAME_SLUGS.size);
  const played = body.games.filter((g) => g.players > 0).sort((a, b) => b.firstClears - a.firstClears)[0];
  assert.ok(played.daily.length === 30);
  assert.ok(played.clearRate > 0 && played.clearRate <= 1);

  const detail = await get(`/games/${played.game}?days=30`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.summary.firstClears, played.firstClears);
  assert.equal(
    detail.body.levels.reduce((s, l) => s + l.firstClears, 0),
    played.firstClears,
    "per-level first clears add up to the game total",
  );
  const levels = detail.body.levels.map((l) => l.level);
  assert.deepEqual(levels, levels.toSorted((a, b) => a - b));
  const one = detail.body.levels[0];
  assert.ok(one.ms.p25 <= one.ms.p50 && one.ms.p50 <= one.ms.p75);

  const hist = await get(`/games/${played.game}/levels/${one.level}`);
  assert.equal(hist.body.time.buckets.reduce((s, b) => s + b.n, 0), hist.body.time.n);
  assert.equal((await get("/games/not-a-game")).status, 404);

  const endless = await get("/games/stardrop?days=30");
  assert.equal(endless.status, 200);
});

test("players list, search and profile", async () => {
  const { body } = await get("/players?days=30");
  assert.ok(body.players.length > 0);
  assert.ok(body.totals.accounts >= 2);
  const top = body.players[0];
  assert.ok(top.activeMinutes >= body.players.at(-1).activeMinutes, "sorted by time played");

  const signed = body.players.find((p) => p.user);
  if (signed) {
    const found = await get(`/players?days=30&q=${encodeURIComponent(signed.user.email.slice(0, 12))}`);
    assert.ok(found.body.players.some((p) => p.id === signed.id));
  }
  const nothing = await get("/players?days=30&q=.*");
  assert.equal(nothing.body.players.length, 0, "search text is not a regex");

  const profile = await get(`/players/${top.id}`);
  assert.equal(profile.status, 200);
  assert.ok(profile.body.days.length > 0 && profile.body.games.length > 0);
  assert.equal((await get("/players/nobody-here-123")).status, 404);
});

test("live and health", async () => {
  const live = await get("/live");
  assert.equal(live.status, 200);
  assert.equal(live.body.perMinute.length, 30);
  assert.ok(live.body.playersToday > 0);
  assert.ok(live.body.feed.length > 0 && live.body.feed[0].anonId && !("userId" in live.body.feed[0]));
  const emails = new Set((await User.find({}, { email: 1 }).lean()).map((u) => u.email));
  assert.ok(live.body.feed.every((a) => (a.signedIn ? emails.has(a.email) : a.email === null)), "accounts show their email, guests none");
  const player = await User.findOne({ email: "someone@example.com" });
  await T.Attempt.create({ day: new Date().toISOString().slice(0, 10), at: new Date(), anonId: "anon-live-0001", userId: player._id, sessionId: "sess-live-0001", game: "trail", level: 1, outcome: "win" });
  assert.equal((await get("/live")).body.feed.find((a) => a.anonId === "anon-live-0001").email, "someone@example.com");

  const health = await get("/health");
  assert.equal(health.status, 200);
  assert.ok(health.body.storage.collections.find((c) => c.name === "attempts").count > 0);
  assert.equal(health.body.attemptsPerDay.length, 14);
  assert.ok(health.body.rollup, "past days were rolled up");
});
