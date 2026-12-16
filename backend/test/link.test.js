// One account is one player, however many browsers it played on (src/lib/link.js).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

const { createApp } = await import("../src/app.js");
const { rollupDay } = await import("../src/jobs/rollup.js");
const { addDays, dayOf } = await import("../src/lib/day.js");
const { linkAllBrowsers, rowsOf } = await import("../src/lib/link.js");
const { storeBatch } = await import("../src/routes/events.js");
const { User } = await import("../src/models/User.js");
const T = await import("../src/models/telemetry.js");

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const today = dayOf(now);
const LAPTOP = "laptop-browser-01";
const PHONE = "phone-browser-001";

let mongo;
let server;
let base;
let admin;
let verify;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  await Promise.all([User, ...Object.values(T)].filter((m) => m?.syncIndexes).map((m) => m.syncIndexes()));
  const boss = await User.create({ googleId: "g-admin", email: "boss@example.com" });
  admin = `oolo_session=${jwt.sign({ sub: boss.id }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;
  // Stands in for Google: the credential is the account's name.
  verify = OAuth2Client.prototype.verifyIdToken;
  OAuth2Client.prototype.verifyIdToken = async ({ idToken }) => ({
    getPayload: () => ({ sub: `g-${idToken}`, email: `${idToken}@example.com`, name: idToken, email_verified: true }),
  });
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  OAuth2Client.prototype.verifyIdToken = verify;
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const get = async (path) => (await fetch(`${base}/api/admin${path}`, { headers: { cookie: admin } })).json();
const signIn = async (credential, anonId) => {
  const res = await fetch(`${base}/api/auth/google`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential, anonId }) });
  assert.equal(res.status, 200);
  return (await res.json()).user;
};
/** One visit: a minute of play and a won level. */
const play = (anonId, { ago = 0, level = 1, stars = 1, since = now - ago * DAY, userId = null } = {}) => {
  const ts = now - ago * DAY;
  const win = { type: "level_win", outcome: "win", ts, game: "trail", level, stars, ms: 5000, activeMs: 5000, hints: 0, retries: 0, replay: false };
  return storeBatch({ anonId, since, sessionId: `sess-${anonId}-${ago}`, events: [{ type: "heartbeat", ts, activeMs: 60_000 }, win] }, userId);
};

test("signing in on a second browser gives one player with the play of both", async () => {
  await play(LAPTOP, { ago: 2, level: 1, stars: 1 });
  const user = await signIn("sam", LAPTOP);
  // The phone is played as a guest on two days before it signs in to the same account.
  await play(PHONE, { ago: 1, level: 1, stars: 3 });
  await play(PHONE, { ago: 0, level: 2, stars: 2, since: now - DAY });
  await play(LAPTOP, { ago: 0, level: 3, stars: 2, since: now - 2 * DAY, userId: user.id });
  assert.equal((await get("/players?days=7")).players.length, 2, "a guest until it signs in");

  assert.equal((await signIn("sam", PHONE)).id, user.id);
  const { players, totals } = await get("/players?days=7");
  assert.equal(players.length, 1);
  assert.equal(totals.players, 1);
  assert.equal(totals.newPlayers, 1);
  const [sam] = players;
  assert.equal(sam.id, user.id);
  assert.equal(sam.user.email, "sam@example.com");
  assert.equal(sam.days, 3, "a day played on both browsers is one day");
  assert.equal(sam.activeMinutes, 4, "play time adds up");
  assert.equal(sam.firstClears, 3, "a level cleared on both counts once");
  assert.equal(sam.stars, 3 + 2 + 2, "with the better stars");
});

test("the player page opens by account or by any of its browsers", async () => {
  const { players } = await get("/players?days=7");
  for (const id of [players[0].id, LAPTOP, PHONE]) {
    const page = await get(`/players/${id}`);
    assert.equal(page.id, players[0].id);
    assert.deepEqual(page.browsers.toSorted(), [LAPTOP, PHONE]);
    assert.equal(page.days.length, 3);
    assert.equal(page.days.at(-1).activeMinutes, 2);
    assert.equal(page.recent.length, 4);
    assert.equal(page.games[0].levelsCleared, 3);
  }
  for (const q of ["sam@", LAPTOP.slice(0, 8), players[0].id]) {
    const found = await get(`/players?days=7&q=${encodeURIComponent(q)}`);
    assert.deepEqual(found.players.map((p) => [p.id, p.activeMinutes]), [[players[0].id, 4]], q);
  }
});

test("every count sees one player", async () => {
  const overview = await get("/overview?days=7");
  assert.equal(overview.kpis.players, 1);
  assert.deepEqual(overview.trend.filter((d) => d.players).map((d) => [d.players, d.newPlayers]), [[1, 1], [1, 0], [1, 0]]);
  assert.equal(overview.stickiness.dau, 1);
  assert.equal(overview.retention.cohorts.length, 1, "the phone is not a new player");
  const game = await get("/games/trail?days=7");
  assert.equal(game.summary.players, 1);
  assert.equal(game.summary.daily.at(-1), 1);
  assert.equal(game.trend.at(-1).players, 1);
  assert.equal(game.levels[0].players, 1);
  assert.equal((await get("/live")).playersToday, 1);
  assert.equal((await get("/health")).attemptsPerDay.at(-1).players, 1);
  await rollupDay(today);
  assert.equal((await T.DailySiteStat.findById(today).lean()).players, 1);
  assert.equal((await T.DailyGameStat.findOne({ day: today, game: "trail" }).lean()).players, 1);
});

test("play while signed out stays with the last account of the browser", async () => {
  const before = await T.Attempt.countDocuments();
  await play(PHONE, { level: 4, stars: 3 });
  assert.equal(await T.Attempt.countDocuments(), before + 1);
  assert.equal(await T.Attempt.countDocuments({ userId: null }), 0);
  // Someone else signs in there: what was played before stays with Sam.
  const kim = await signIn("kim", PHONE);
  assert.equal(await T.Attempt.countDocuments({ userId: kim.id }), 0);
  await play(PHONE, { level: 5 });
  assert.equal(await T.Attempt.countDocuments({ userId: kim.id }), 1);
});

test("rows from before linking existed are repaired, once", async () => {
  const user = await User.create({ googleId: "g-old", email: "old@example.com", anonIds: ["old-browser-0001", "old-browser-0002"], createdAt: new Date(now - 5 * DAY) });
  const row = (anonId, ago, userId) => ({ day: addDays(today, -ago), anonId, userId, isNew: true, lastAt: new Date(now - ago * DAY), activeMs: 60_000 });
  await T.DailyActivity.create([row("old-browser-0001", 6, null), row("old-browser-0002", 3, user._id)]);
  await T.Attempt.create({ day: addDays(today, -6), at: new Date(now - 6 * DAY), anonId: "old-browser-0001", game: "trail", level: 1, outcome: "win" });
  await linkAllBrowsers();
  await linkAllBrowsers();
  const rows = await T.DailyActivity.find({ userId: user._id }).sort({ day: 1 }).lean();
  assert.deepEqual(rows.map((r) => r.isNew), [true, false]);
  assert.equal(await T.Attempt.countDocuments({ userId: user._id }), 1);
});

test("browsers without storage share an id, so it is never linked", async () => {
  await signIn("sam", "no-storage-anon");
  await User.updateOne({ googleId: "g-sam" }, { $addToSet: { anonIds: "no-storage-anon" } }); // an account from before this rule
  await play("no-storage-anon");
  await linkAllBrowsers();
  assert.equal((await T.DailyActivity.findOne({ anonId: "no-storage-anon" }).lean()).userId, null);
});

test("finding an account's play uses its index", async () => {
  const user = await User.findOne({ googleId: "g-sam" });
  for (const [model, index] of [[T.DailyActivity, /userId_1_day_1/], [T.Attempt, /userId_1_at_-1/]]) {
    const plan = await model.find(rowsOf(user._id)).explain("queryPlanner");
    assert.match(JSON.stringify(plan.queryPlanner.winningPlan), index);
  }
});
