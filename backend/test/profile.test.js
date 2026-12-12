// Profile sync and leaderboards against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";

const { createApp } = await import("../src/app.js");
const P = await import("../src/lib/profile.js");
const { displayName } = await import("../src/routes/me.js");
const { User } = await import("../src/models/User.js");
const { Profile } = await import("../src/models/Profile.js");
const { dayOf, addDays } = await import("../src/lib/day.js");

let mongo;
let server;
let base;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  await Profile.syncIndexes();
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
const today = dayOf(now);
const cookieFor = (user) => `oolo_session=${jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;
const makeUser = (n, name) => User.create({ googleId: `g-${n}`, email: `p${n}@example.com`, name });
const put = (cookie, profile) =>
  fetch(`${base}/api/me/profile`, { method: "PUT", headers: { "Content-Type": "application/json", Cookie: cookie }, body: JSON.stringify({ profile }) });
const board = (query, cookie) => fetch(`${base}/api/leaderboard?${query}`, { headers: cookie ? { Cookie: cookie } : {} }).then((r) => r.json());

test("sanitize drops anything a game could not produce", () => {
  const clean = P.sanitize({
    since: now,
    games: {
      trail: { l: { 1: [3, 5000, 12, now], 2: [9, 1, 1, now], 0: [3, 1, 1, now], 21: [3, 1, 1, now], x: [1] }, p: now },
      nope: { l: { 1: [3, 1, 1, now] } },
      stardrop: { best: 4200, l: { 1: [3, 1, 1, now] } },
    },
    days: { [today]: 4, "not-a-day": 3, "2026-01-01": -1 },
    dev: { "dev-aaaa-1111": { wins: 5, ms: 1000, junk: 7 }, bad: { wins: 1 } },
    badges: { "first-clear": now, "BAD ID": now },
  }, now);
  assert.deepEqual(Object.keys(clean.games).sort(), ["stardrop", "trail"]);
  assert.deepEqual(clean.games.trail.l, { 1: [3, 5000, 12, now], 2: [0, 1, 1, now] });
  assert.equal(clean.games.stardrop.l, undefined, "endless games have no levels");
  assert.deepEqual(clean.days, { [today]: 4 });
  assert.deepEqual(Object.keys(clean.dev), ["dev-aaaa-1111"]);
  assert.equal(clean.dev["dev-aaaa-1111"].junk, undefined);
  assert.deepEqual(Object.keys(clean.badges), ["first-clear"]);
});

test("merge keeps the best of both and is idempotent", () => {
  const a = P.sanitize({ games: { trail: { l: { 1: [2, 9000, 20, now - 5000] } } }, days: { [today]: 2 }, dev: { "dev-aaaa-1111": { wins: 3 } } }, now);
  const b = P.sanitize({ games: { trail: { l: { 1: [3, 12000, 15, now], 2: [1, 0, 0, now] } } }, days: { [today]: 1 }, dev: { "dev-bbbb-2222": { wins: 4 } } }, now);
  const m = P.merge(a, b);
  assert.deepEqual(m.games.trail.l[1], [3, 9000, 15, now - 5000]);
  assert.deepEqual(m.games.trail.l[2], [1, 0, 0, now]);
  assert.equal(m.days[today], 2);
  assert.deepEqual(P.merge(m, b), m);
  assert.deepEqual(P.merge(m, a), m);
  assert.equal(m.dev["dev-aaaa-1111"].wins + m.dev["dev-bbbb-2222"].wins, 7);
});

test("streaks count consecutive days", () => {
  const days = { [addDays(today, -6)]: 1, [addDays(today, -2)]: 1, [addDays(today, -1)]: 2, [today]: 1 };
  assert.deepEqual(P.streaks(days, now), { current: 3, best: 3, lastDay: today });
  assert.equal(P.streaks({ [addDays(today, -5)]: 1 }, now).current, 0, "a lapsed streak is 0");
});

test("display names keep the first name and last initial", () => {
  assert.equal(displayName("Rahul Kumar"), "Rahul K.");
  assert.equal(displayName("Ada"), "Ada");
  assert.equal(displayName(""), "Player");
});

test("sync needs a session", async () => {
  assert.equal((await put("", {})).status, 401);
});

test("sync merges devices and feeds the leaderboards", async () => {
  const ada = await makeUser(1, "Ada Lovelace");
  const bob = await makeUser(2, "Bob Stone");
  const adaCookie = cookieFor(ada);

  // Ada plays on two devices.
  const phone = { games: { trail: { l: { 1: [3, 4000, 10, now], 2: [2, 6000, 14, now] } } }, days: { [today]: 2 }, dev: { "dev-phone-0001": { wins: 2 } } };
  const laptop = { games: { trail: { l: { 2: [3, 5000, 12, now] } }, stardrop: { best: 900 } }, days: { [addDays(today, -1)]: 1 }, dev: { "dev-lapt-0002": { wins: 1 } } };
  assert.equal((await put(adaCookie, phone)).status, 200);
  const synced = await (await put(adaCookie, laptop)).json();
  assert.deepEqual(synced.profile.games.trail.l[2], [3, 5000, 12, now]);
  assert.equal(synced.profile.games.stardrop.best, 900);

  await put(cookieFor(bob), { games: { trail: { l: { 1: [1, 0, 0, now] } } }, days: { [today]: 1 } });

  const week = await board("board=week", adaCookie);
  assert.deepEqual(week.rows.map((r) => [r.rank, r.name, r.value, r.you]), [
    [1, "Ada L.", 250, true],
    [2, "Bob S.", 75, false],
  ]);
  assert.equal(week.you.rank, 1);

  const streak = await board("board=streak");
  assert.equal(streak.rows[0].name, "Ada L.");
  assert.equal(streak.rows[0].value, 2);
  assert.equal(streak.you, null, "signed out: no own row");

  const trail = await board("board=game&game=trail", cookieFor(bob));
  assert.deepEqual(trail.rows.map((r) => [r.name, r.stars, r.clears]), [["Ada L.", 6, 2], ["Bob S.", 1, 1]]);
  assert.equal(trail.you.rank, 2);

  const stardrop = await board("board=game&game=stardrop");
  assert.equal(stardrop.rows[0].value, 900);

  assert.equal((await fetch(`${base}/api/leaderboard?board=nope`)).status, 400);
  assert.equal((await fetch(`${base}/api/leaderboard?board=game&game=nope`)).status, 400);
});
