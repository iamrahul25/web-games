// The events pipeline against a real (in-memory) MongoDB: batch → attempts, activity, histograms → roll-up.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";

const { createApp } = await import("../src/app.js");
const { parseBatch } = await import("../src/lib/events.js");
const { bucketFor, percentile } = await import("../src/lib/histogram.js");
const { rollupDay } = await import("../src/jobs/rollup.js");
const { dayOf } = await import("../src/lib/day.js");
const T = await import("../src/models/telemetry.js");

let mongo;
let server;
let base;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(T).filter((m) => m?.syncIndexes).map((m) => m.syncIndexes()));
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const now = Date.now();
const batch = (events, extra = {}) => ({ anonId: "anon-aaaa-1111", sessionId: "sess-aaaa-1111", since: now, events, ...extra });
const send = (body, type = "text/plain") =>
  fetch(`${base}/api/events`, { method: "POST", headers: { "Content-Type": type }, body: JSON.stringify(body) });

test("parseBatch drops junk and keeps good rows", () => {
  assert.equal(parseBatch({ anonId: "x", sessionId: "sess-aaaa-1111", events: [{ type: "heartbeat" }] }), null);
  const parsed = parseBatch(
    batch([
      { type: "level_win", game: "water-sort", level: 3, stars: 9, ms: 5000, ts: now },
      { type: "level_win", game: "not-a-game", level: 3 },
      { type: "level_win", game: "water-sort", level: 0 },
      { type: "nope", game: "water-sort" },
      { type: "score_end", game: "stardrop", level: 7, score: 1234 },
      { type: "level_quit", game: "trail", level: 2, reason: "DROP TABLE" },
    ]),
  );
  assert.equal(parsed.events.length, 3);
  assert.equal(parsed.events[0].stars, undefined, "out-of-range stars are dropped");
  assert.equal(parsed.events[1].level, 0, "endless games are level 0");
  assert.equal(parsed.events[2].reason, undefined);
});

test("histogram buckets and percentiles", () => {
  assert.equal(bucketFor("time", 500), 0);
  assert.ok(bucketFor("time", 10_000) > bucketFor("time", 9_000));
  const hist = { n: 40, b: { [bucketFor("time", 5_000)]: 10, [bucketFor("time", 20_000)]: 30 } };
  assert.equal(percentile(hist, "time", 5_000), 88); // beats 30, ties 10 → (30 + 5) / 40
  assert.equal(percentile({ n: 3, b: {} }, "time", 5_000), null);
});

test("a batch is stored and rolled up", async () => {
  const res = await send(
    batch([
      { type: "game_open", game: "water-sort", ts: now },
      { type: "heartbeat", activeMs: 30_000, ts: now },
      { type: "level_restart", game: "water-sort", level: 1, activeMs: 4_000, ts: now },
      { type: "level_win", game: "water-sort", level: 1, stars: 3, ms: 12_000, moves: 9, retries: 1, ts: now },
      { type: "level_win", game: "water-sort", level: 1, stars: 3, ms: 8_000, moves: 9, replay: true, ts: now },
      { type: "level_quit", game: "water-sort", level: 2, reason: "exit", activeMs: 60_000, ts: now },
      { type: "score_end", game: "stardrop", score: 4200, activeMs: 90_000, ts: now },
    ]),
  );
  assert.equal(res.status, 204);
  const day = dayOf(now);
  assert.equal(await T.Attempt.countDocuments({ day }), 5);
  const activity = await T.DailyActivity.findOne({ day, anonId: "anon-aaaa-1111" }).lean();
  assert.equal(activity.activeMs, 30_000);
  assert.equal(activity.opens["water-sort"], 1);
  assert.equal(activity.isNew, true);
  const time = await T.LevelHistogram.findOne({ game: "water-sort", level: 1, metric: "time" }).lean();
  assert.equal(time.n, 1, "replays do not count toward percentiles");
  assert.ok(await T.LevelHistogram.exists({ game: "stardrop", level: 0, metric: "score" }));

  await rollupDay(day);
  const game = await T.DailyGameStat.findOne({ day, game: "water-sort" }).lean();
  assert.equal(game.players, 1);
  assert.equal(game.opens, 1);
  assert.equal(game.wins, 2);
  assert.equal(game.firstClears, 1);
  assert.equal(game.restarts, 1);
  assert.equal(game.quits, 1);
  const level = await T.DailyLevelStat.findOne({ day, game: "water-sort", level: 1 }).lean();
  assert.equal(level.stars3, 2);
  assert.equal(level.ms.p50, 12_000);
  assert.equal(level.moves.p50, 9);
  const site = await T.DailySiteStat.findById(day).lean();
  assert.equal(site.players, 1);
  assert.equal(site.newPlayers, 1);
  assert.equal(site.final, false, "today is not final yet");
  const stardrop = await T.DailyGameStat.findOne({ day, game: "stardrop" }).lean();
  assert.equal(stardrop.bestScore, 4200);
});

test("testing is never stored: developer mode and local pages", async () => {
  const before = await T.Attempt.countDocuments();
  const win = batch([{ type: "level_win", game: "trail", level: 1, stars: 1 }]);
  assert.equal((await send({ ...win, dev: true })).status, 204);
  for (const page of ["http://localhost:3000", "http://127.0.0.1:3000", "http://192.168.1.20:3000", "http://oolo.local"]) {
    const res = await fetch(`${base}/api/events`, { method: "POST", headers: { "Content-Type": "text/plain", Origin: page }, body: JSON.stringify(win) });
    assert.equal(res.status, 204, page);
  }
  const viaReferer = await fetch(`${base}/api/events`, { method: "POST", headers: { "Content-Type": "text/plain", Referer: "http://localhost:3000/games/trail" }, body: JSON.stringify(win) });
  assert.equal(viaReferer.status, 204);
  assert.equal(await T.Attempt.countDocuments(), before, "nothing from testing was stored");

  const real = await fetch(`${base}/api/events`, { method: "POST", headers: { "Content-Type": "text/plain", Origin: "https://oolo.live" }, body: JSON.stringify(win) });
  assert.equal(real.status, 204);
  assert.equal(await T.Attempt.countDocuments(), before + 1, "the live site is stored");
});

test("bad batches are rejected", async () => {
  assert.equal((await send({ anonId: "anon-aaaa-1111" })).status, 400);
  const broken = await fetch(`${base}/api/events`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{" });
  assert.equal(broken.status, 400);
  assert.equal((await send(batch([{ type: "heartbeat", activeMs: 1 }]), "application/json")).status, 204);
});

test("admin routes need an admin", async () => {
  assert.equal((await fetch(`${base}/api/admin/live`)).status, 401);
});
