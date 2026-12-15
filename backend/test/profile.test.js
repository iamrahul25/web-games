// Profile sync and leaderboards against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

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

test("leaderboard rows open a player's profile; admins see who it is", async () => {
  const cyd = await makeUser(3, "Cyd Charisse");
  await put(cookieFor(cyd), {
    games: { trail: { l: { 1: [3, 4000, 10, now] } } },
    days: { [today]: 1 },
    dev: { "dev-cyd-phone-01": { wins: 1, ms: 60_000 }, "dev-cyd-lapt-002": { wins: 2, ms: 30_000 } },
  });
  const row = (await board("board=all")).rows.find((r) => r.name === "Cyd C.");
  assert.match(row.id, /^[0-9a-f]{24}$/);

  const get = (id, cookie) => fetch(`${base}/api/players/${id}`, { headers: cookie ? { Cookie: cookie } : {} });
  const pub = await (await get(row.id)).json();
  assert.equal(pub.player.name, "Cyd C.");
  assert.equal(pub.player.you, false);
  assert.equal(pub.player.admin, undefined, "no full name or email for the public");
  assert.deepEqual(Object.keys(pub.profile.dev), ["all"], "browser ids stay on the server");
  assert.equal(pub.profile.dev.all.ms, 90_000);
  assert.deepEqual(pub.profile.games.trail.l[1], [3, 4000, 10, now]);
  assert.equal(pub.ranks.all.rank, row.rank);
  assert.equal(pub.ranks.all.value, 125);

  assert.equal((await (await get(row.id, cookieFor(cyd))).json()).player.you, true);

  const boss = await makeUser(4, "Boss");
  await User.updateOne({ _id: boss._id }, { email: "boss@example.com" });
  const asAdmin = await (await get(row.id, cookieFor(boss))).json();
  assert.equal(asAdmin.player.admin.name, "Cyd Charisse");
  assert.equal(asAdmin.player.admin.email, "p3@example.com");

  await Profile.updateOne({ _id: row.id }, { hidden: true });
  assert.equal((await get(row.id)).status, 404, "hidden profiles are not public");
  assert.equal((await get(row.id, cookieFor(boss))).status, 200, "admins still see them");
  assert.equal((await get("not-an-id")).status, 404);
  assert.equal((await get("0123456789ab")).status, 404);
});

test("only games without levels rank by best score", async () => {
  const { summarize: rank } = await import("../src/lib/profile.js");
  const { boards } = rank({ games: { "knife-toss": { best: 39000 }, "snake-fill": { best: 1500 } }, days: {} });
  assert.deepEqual(boards, [{ g: "snake-fill", v: 1500, c: 0, s: 0 }]);
});

const DAY = 86_400_000;

test("every period has a board for all games and for each game", async () => {
  await Profile.deleteMany({});
  const eve = await makeUser(10, "Eve Moss");
  const fay = await makeUser(11, "Fay Reed");
  const old = now - 70 * DAY;
  // Eve has more stars overall, Fay more today.
  await put(cookieFor(eve), { games: { trail: { l: { 1: [3, 0, 0, old], 2: [3, 0, 0, old + DAY], 3: [1, 0, 0, now] } }, mowbot: { l: { 1: [2, 0, 0, old] } } }, days: { [today]: 1 } });
  await put(cookieFor(fay), { games: { trail: { l: { 1: [3, 0, 0, now] } }, stardrop: { best: 700 } }, days: { [today]: 1 } });

  const names = (b) => b.rows.map((r) => [r.name, r.value, r.clears, r.stars]);
  assert.deepEqual(names(await board("board=today")), [["Fay R.", 125, 1, 3], ["Eve M.", 75, 1, 1]]);
  assert.deepEqual(names(await board("board=all")), [["Eve M.", 425, 4, 9], ["Fay R.", 125, 1, 3]]);

  const day = await board("board=today&game=trail", cookieFor(eve));
  assert.deepEqual(day.rows.map((r) => [r.rank, r.name, r.stars, r.clears, r.best]), [[1, "Fay R.", 3, 1, "trail"], [2, "Eve M.", 1, 1, "trail"]]);
  assert.equal(day.game, "trail");
  assert.equal(day.you.rank, 2);
  assert.equal(day.next.name, "Fay R.");
  assert.deepEqual([day.ranks.today.rank, day.ranks.today.stars, day.ranks.all.rank, day.ranks.all.stars], [2, 1, 1, 7]);

  const all = await board("board=all&game=trail");
  assert.deepEqual(all.rows.map((r) => [r.name, r.stars, r.clears]), [["Eve M.", 7, 3], ["Fay R.", 3, 1]]);
  assert.deepEqual(all.rows, (await board("board=game&game=trail")).rows, "the old address still works");

  const streak = await board("board=streak&game=trail", cookieFor(eve));
  assert.equal(streak.rows.length, 2);
  assert.deepEqual([streak.you.value, streak.you.bestStreak, streak.you.stars], [1, 2, 1], "a lapsed run is the best, not the current one");

  const endless = await board("board=today&game=stardrop");
  assert.deepEqual([endless.period, endless.rows[0].value], ["all", 700], "a game without levels has one board");
  assert.equal((await board("board=month&game=mowbot")).total, 0);
  assert.equal((await fetch(`${base}/api/leaderboard?board=nope&game=trail`)).status, 400);
});

test("the overview has the top three of every game and the player's own place", async () => {
  for (let i = 0; i < 3; i++) await put(cookieFor(await makeUser(20 + i, `Player${i} Z`)), { games: { trail: { l: { 1: [2, 0, 0, now], 2: [2, 0, 0, now - 70 * DAY] } } } });
  const eve = await User.findOne({ googleId: "g-10" });
  const get = (b, cookie) => fetch(`${base}/api/leaderboard/overview?board=${b}`, { headers: cookie ? { Cookie: cookie } : {} }).then((r) => r.json());

  const day = await get("today", cookieFor(eve));
  assert.equal(day.games.trail.total, 5);
  assert.deepEqual(day.games.trail.top.map((r) => [r.rank, r.name, r.stars]), [[1, "Fay R.", 3], [2, "Player0 Z.", 2], [2, "Player1 Z.", 2]]);
  assert.deepEqual([day.games.trail.you.rank, day.games.trail.you.stars], [5, 1]);
  assert.equal(day.games.mowbot, undefined, "nobody cleared a new level there today");
  assert.equal(day.games.stardrop.top[0].value, 700);

  const all = await get("all", cookieFor(eve));
  assert.equal(all.games.trail.you.rank, 1);
  assert.equal(all.games.mowbot.top[0].you, true);
  assert.equal((await get("streak")).games.trail.top[0].value, 1);
  assert.equal((await get("all")).games.trail.you, null);
  assert.equal((await fetch(`${base}/api/leaderboard/overview?board=game`)).status, 400);

  await Profile.updateMany({ display: /^Player/ }, { hidden: true });
  assert.equal((await get("today")).games.trail.total, 2, "hidden players are on no board");
});

test("profiles saved by an older version get the new numbers at start-up", async () => {
  const { resummarize } = await import("../src/jobs/resummarize.js");
  assert.equal(await resummarize(), 0);
  const before = await Profile.findOne({ display: "Fay R." }).lean();
  await Profile.collection.updateOne({ _id: before._id }, { $unset: { sv: 1, dayKey: 1, dayPts: 1 }, $set: { boards: [{ g: "trail", v: 3001, c: 1, s: 3 }] } });
  assert.equal((await board("board=today&game=trail")).total, 1);
  assert.equal(await resummarize(), 1);
  assert.equal((await board("board=today&game=trail")).total, 2);
  const after = await Profile.findOne({ _id: before._id }).lean();
  assert.deepEqual(after, before, "nothing else changes, not even when it was last synced");
});
