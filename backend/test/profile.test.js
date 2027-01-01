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
const put = (cookie, profile, address) =>
  fetch(`${base}/api/me/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: cookie, ...(address && { "x-vercel-forwarded-for": address }) },
    body: JSON.stringify({ profile }),
  });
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

test("names that every JavaScript object has are not games", async () => {
  const l = Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [i + 1, [3, 1, 1, now]]));
  // From JSON, as a request brings it: "__proto__" is an ordinary key there.
  const raw = JSON.parse(JSON.stringify({ games: { constructor: { l }, toString: { l }, hasOwnProperty: { best: 1e9 }, PROTO: { l } } }).replace("PROTO", "__proto__"));
  const clean = P.sanitize(raw, now);
  assert.deepEqual(Object.keys(clean.games), []);
  assert.equal(Object.getPrototypeOf(clean.games), Object.prototype);

  const eve = await makeUser(71, "Eve Made Up");
  const synced = await (await put(cookieFor(eve), raw)).json();
  assert.deepEqual(synced.profile.games, {});
  const saved = await Profile.findOne({ userId: eve._id }).lean();
  assert.deepEqual([saved.points, saved.weekPts, saved.monthPts, saved.clears, saved.boards.length], [0, 0, 0, 0, 0]);
  assert.equal((await board("board=week")).rows.some((r) => r.name === "Eve M."), false);

  // An account that got in before the check is put right by its next sync.
  await Profile.updateOne({ userId: eve._id }, { $set: { "data.games.constructor": { l }, points: 375_000, weekPts: 375_000, weekKey: P.weekStart(now) } });
  await put(cookieFor(eve), {});
  const fixed = await Profile.findOne({ userId: eve._id }).lean();
  assert.deepEqual([fixed.points, fixed.weekPts, Object.keys(fixed.data.games ?? {}).length], [0, 0, 0]);
  await Profile.deleteOne({ userId: eve._id });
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

test("sync refuses a profile that a page still holds for another account", async () => {
  const ann = await makeUser(51, "Ann One");
  const ben = await makeUser(52, "Ben Two");
  const send = (user) =>
    fetch(`${base}/api/me/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookieFor(ben) },
      body: JSON.stringify({ user: user.id, profile: { dev: { "dev-aaaa-1111": { wins: 1 } } } }),
    });
  assert.equal((await send(ann)).status, 409);
  assert.equal(await Profile.countDocuments({ userId: ben._id }), 0, "nothing was stored");
  assert.equal((await send(ben)).status, 200);
  await Profile.deleteOne({ userId: ben._id });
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

test("every board can be limited to today, this week or this month", async () => {
  const DAY = 86_400_000;
  const old = now - 45 * DAY; // before this month, whatever today is
  const eve = await makeUser(5, "Eve Period");
  const fay = await makeUser(6, "Fay Period");
  const run = Object.fromEntries([0, 1, 2, 3].map((n) => [addDays(today, -n), 1]));
  const past = Object.fromEntries([45, 46, 47, 48, 49, 50].map((n) => [addDays(today, -n), 1]));
  // Eve did most of her levels long ago; Fay did hers today.
  await put(cookieFor(eve), { games: { "pipe-bloom": { l: { 1: [3, 0, 0, old], 2: [3, 0, 0, old], 3: [1, 0, 0, now] }, p: now }, "snake-fill": { best: 700, p: old } }, days: { ...past, [today]: 1 } });
  await put(cookieFor(fay), { games: { "pipe-bloom": { l: { 1: [2, 0, 0, now], 2: [2, 0, 0, now] }, p: now }, "snake-fill": { best: 500, p: now } }, days: run });
  const only = (b, names = ["Eve P.", "Fay P."]) => b.rows.filter((r) => names.includes(r.name)).map((r) => [r.name, r.value]);

  const day = await board("board=day", cookieFor(eve));
  assert.deepEqual(only(day), [["Fay P.", 200], ["Eve P.", 75]]);
  assert.equal(day.you.value, 75);

  for (const period of ["day", "week", "month"]) {
    const game = await board(`board=game&game=pipe-bloom&period=${period}`, cookieFor(eve));
    assert.deepEqual(game.rows.map((r) => [r.rank, r.name, r.stars, r.clears]), [[1, "Fay P.", 4, 2], [2, "Eve P.", 1, 1]], period);
    assert.equal(game.total, 2);
    assert.equal(game.you.rank, 2);
    const endless = await board(`board=game&game=snake-fill&period=${period}`, cookieFor(eve));
    assert.deepEqual(endless.rows.map((r) => [r.name, r.value]), [["Fay P.", 500]], "only who played it in the period");
    assert.equal(endless.you, null);
    // A streak counts in full, even the days before the period began.
    assert.deepEqual(only(await board(`board=streak&period=${period}`)), [["Fay P.", 4], ["Eve P.", 1]], period);
  }
  const allGame = await board("board=game&game=pipe-bloom&period=all");
  assert.deepEqual(allGame.rows.map((r) => [r.name, r.stars]), [["Eve P.", 7], ["Fay P.", 4]]);
  assert.deepEqual(await board("board=game&game=pipe-bloom"), allGame, "no period means all time");
  assert.deepEqual(only(await board("board=streak&period=all")), [["Eve P.", 6], ["Fay P.", 4]]);
  assert.deepEqual(only(await board("board=streak")), [["Fay P.", 4], ["Eve P.", 1]], "no period: the streaks still going");

  const limited = await board("board=game&game=pipe-bloom&period=day&limit=1", cookieFor(eve));
  assert.deepEqual([limited.rows.length, limited.total, limited.you.rank], [1, 2, 2]);
  assert.deepEqual((await board("board=game&game=mowbot&period=day")).rows, []);
  for (const bad of ["nope", "toString"]) assert.equal((await fetch(`${base}/api/leaderboard?board=streak&period=${bad}`)).status, 400);
  await Profile.deleteMany({ userId: { $in: [eve._id, fay._id] } });
});

test("finished runs and repeated wins give points once a day, and endless boards show the scores of their period", async () => {
  // The day before both this month and this week: the last day of a month can still be in this week.
  const start = Math.min(P.monthStart(now), P.weekStart(now)), before = addDays(dayOf(start), -1);
  const gil = await makeUser(660, "Gil Runner");
  const hal = await makeUser(661, "Hal Runner");
  const sync = async (user, games) => (await put(cookieFor(user), { games })).json();
  await sync(gil, { skyfin: { best: 90, d: { [before]: 90, [today]: 12 }, p: now }, patchlands: { l: { 1: [2, 0, 0, start - 1] }, d: { [today]: 0 }, p: now } });
  await sync(hal, { skyfin: { best: 40, d: { [today]: 40 }, p: now } });
  const values = async (query) => (await board(query)).rows.filter((r) => /^(Gil|Hal) R/.test(r.name)).map((r) => [r.name, r.value]);

  for (const period of ["day", "week", "month"]) {
    assert.deepEqual(await values(`board=${period}`), [["Gil R.", 100], ["Hal R.", 50]], period);
    assert.deepEqual(await values(`board=game&game=skyfin&period=${period}`), [["Hal R.", 40], ["Gil R.", 12]], `${period}: not the best ever`);
  }
  assert.deepEqual(await values("board=all"), [["Gil R.", 200 + (before >= "2026-12-06" ? 50 : 0)], ["Hal R.", 50]], "no points for days before the site opened");
  assert.deepEqual(await values("board=game&game=skyfin"), [["Gil R.", 90], ["Hal R.", 40]]);

  // A second run on the same day keeps the better score and adds no points.
  const { profile } = await sync(hal, { skyfin: { d: { [today]: 25 }, p: now } });
  assert.deepEqual(profile.games.skyfin.d, { [today]: 40 });
  assert.deepEqual((await values("board=day"))[1], ["Hal R.", 50]);
  await Profile.deleteMany({ userId: { $in: [gil._id, hal._id] } });
});

test("days with a run are real days with a possible score, and take room like levels do", () => {
  const { games } = P.sanitize({ games: { skyfin: { d: { [today]: 12.4, [addDays(today, 2)]: 9, "2026-01-01": 9, junk: 9, [addDays(today, -1)]: BEST_MAX.skyfin + 1, [addDays(today, -2)]: -1 } } } }, now);
  assert.deepEqual(games, { skyfin: { d: { [today]: 12 } } });
  const days = { [addDays(today, -1)]: 5, [today]: 7 };
  const { profile, added, held } = P.admit({ games: {} }, { games: { skyfin: { d: days, p: now } } }, 1);
  assert.deepEqual([profile.games.skyfin.d, added, held], [{ [addDays(today, -1)]: 5 }, 1, 1]);
  assert.equal(P.admit({ games: { skyfin: { d: days } } }, { games: { skyfin: { d: days } } }, 0).held, 0);
});

test("Orbital Pinball ranks actual period scores and expires earlier runs", async () => {
  const pilot = await makeUser(650, "Lee Pilot");
  const cookie = cookieFor(pilot);
  const packed = (start, score) => Math.floor(start / 86_400_000) * 20_000_001 + score / 50;
  const post = (day, week) => put(cookie, { games: { "orbital-pinball": { p: now, best: 90000, s: { max: { day, week } } } } });
  const read = (period) => board(`board=game&game=orbital-pinball&period=${period}`, cookie);
  await post(packed(P.dayStart(now) - 86_400_000, 80000), packed(P.weekStart(now), 85000));
  assert.equal((await read("day")).total, 0);
  await post(packed(P.dayStart(now), 1200), packed(P.weekStart(now), 1200));
  assert.equal((await read("day")).you.value, 1200);
  assert.equal((await read("week")).you.value, 85000);
  assert.equal((await read("all")).you.value, 90000);
  await Profile.deleteOne({ userId: pilot._id });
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

// ---------- play that nobody can do ----------
const { BEST_MAX, LEVELS } = await import("../src/games.js");
/** Every level of every game, three stars, all first cleared at `at(n)`. */
const everything = (at) => {
  let n = 0;
  return { games: Object.fromEntries(Object.entries(LEVELS).filter(([, count]) => count).map(([slug, count]) => [slug, { l: Object.fromEntries(Array.from({ length: count }, (_, i) => [i + 1, [3, 0, 0, at(n++)]])) }])) };
};
const cleared = (p) => Object.values(p.games).reduce((sum, g) => sum + Object.keys(g.l ?? {}).length, 0);

test("impossible scores, days and dates are dropped", () => {
  const clean = P.sanitize({ games: { 2048: { best: BEST_MAX[2048] + 1 }, "mind-meter": { best: 1000 }, guesswork: { best: 10_001 }, trail: { l: { 1: [3, 0, 0, now + 3_600_000] } } }, days: { [addDays(today, 1)]: 1, [addDays(today, 2)]: 1 } }, now);
  assert.deepEqual(clean.games, { "mind-meter": { best: 1000 }, trail: { l: { 1: [3, 0, 0, now] } } });
  assert.deepEqual(clean.days, { [addDays(today, 1)]: 1 }, "tomorrow has begun somewhere, the day after has not");
});

test("a streak cannot be older than the site", () => {
  const days = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [addDays("2026-12-20", -i), 1]));
  const at = Date.parse("2026-12-20T12:00:00Z");
  assert.deepEqual([P.streaks(days, at).current, P.streaks(days, at).best, P.longestStreak(days, "0000", at)], [16, 16, 16]);
});

test("an account takes only so many new levels at once, and nothing a real player did is lost", () => {
  const all = P.sanitize(everything((n) => now - n * 60_000), now);
  const nothing = P.sanitize(null);
  const first = P.admit(nothing, all, 1000);
  assert.deepEqual([first.added, first.held, cleared(first.profile), cleared(all)], [1000, cleared(all) - 1000, 1000, cleared(all)]);
  const second = P.admit(P.merge(nothing, first.profile), all, 40.9);
  assert.equal(second.added, 40, "the next sync brings more");
  assert.equal(cleared(P.merge(first.profile, second.profile)), 1040);
  assert.equal(P.admit(all, all, 0).held, 0, "sending what is already there needs no room");
  assert.equal(P.roomNow(0, now - 3_600_000, now), 180, "an hour makes room for 180");
  assert.equal(P.roomNow(990, now - 3_600_000, now), P.ROOM_MAX);
});

test("levels cleared faster than anyone plays do not count for a week", () => {
  const p = P.sanitize({ games: { hangman: { l: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [i + 1, [3, 0, 0, now - (200 - i) * 1000]])) } } }, now);
  assert.equal(P.pace(p), 140);
  assert.equal(P.pointsSince(p.games, now - 86_400_000), 60 * 125);
  assert.equal(P.summarize(p, now).points, 200 * 125, "they still count for all time");
  assert.equal(P.pace(p), 0, "doing it again changes nothing");
  // Someone quick: a level every 15 seconds for an hour and a half.
  const quick = P.sanitize({ games: { hangman: { l: Object.fromEntries(Array.from({ length: 360 }, (_, i) => [i + 1, [3, 0, 0, now - (360 - i) * 15_000]])) } } }, now);
  assert.equal(P.pace(quick), 0);
});

test("a made-up profile stays behind, is marked, and an admin can hide it", async () => {
  const mal = await makeUser(81, "Mal Ory");
  const cookie = cookieFor(mal);
  const fake = { ...everything(() => now), days: { [today]: 1 } };
  fake.games[2048] = { best: 1e9 };
  for (let i = 0; i < 3; i++) assert.equal((await put(cookie, fake)).status, 200);
  const doc = await Profile.findOne({ userId: mal._id }).lean();
  assert.ok(doc.clears >= 1000 && doc.clears < 1010, `syncing again and again does not help (${doc.clears})`);
  assert.equal(doc.weekPts, 60 * 125);
  assert.deepEqual(doc.suspect.why, ["jump", "fast", "score:2048"]);

  const admin = await User.findOneAndUpdate({ email: "boss@example.com" }, { $setOnInsert: { googleId: "g-82", name: "Boss" } }, { upsert: true, returnDocument: "after" });
  const hide = (hidden, who) => fetch(`${base}/api/players/${doc._id}/hidden`, { method: "PUT", headers: { "Content-Type": "application/json", ...(who && { Cookie: cookieFor(who) }) }, body: JSON.stringify({ hidden }) });
  assert.deepEqual([(await hide(true)).status, (await hide(true, mal)).status, (await hide("yes", admin)).status], [401, 403, 400]);
  const onBoard = async () => (await board("board=all")).rows.some((r) => r.name === "Mal O.");
  const listed = async () => (await (await fetch(`${base}/api/admin/players`, { headers: { Cookie: cookieFor(admin) } })).json()).suspects.find((s) => s.name === "Mal O.");
  assert.equal(await onBoard(), true);
  assert.deepEqual((await listed()).why, ["jump", "fast", "score:2048"]);
  assert.equal((await hide(true, admin)).status, 200);
  assert.equal(await onBoard(), false);
  await put(cookie, fake);
  assert.equal(await onBoard(), false, "a sync does not bring them back");
  assert.deepEqual(await (await hide(false, admin)).json(), { hidden: false, suspect: null });
  assert.equal(await onBoard(), true);
  await Profile.deleteOne({ userId: mal._id });
});

// ---------- a game's own save (coins, what was bought): lib/game-save.js ----------
const S = await import("../src/lib/game-save.js");

test("a game save keeps only its shape and limits", () => {
  const s = S.sanitizeSave({
    max: { "best.meadow": 1902.6, "up.jeep.engine": 3, "bad key!": 5, neg: -1 },
    has: ["ride:bike", "scene:desert", "ride:bike", 7, "x".repeat(60)],
    cnt: { "copy-aaaa": { c: 500, cs: 120, junk: "a" }, "no!": { c: 9 } },
    pick: { at: now, v: { ride: "bike", "paint.jeep": 2, huge: 1e9, obj: {} } },
    extra: "dropped",
  }, now);
  assert.deepEqual(s, {
    max: { "best.meadow": 1903, "up.jeep.engine": 3 },
    has: ["ride:bike", "scene:desert"],
    cnt: { "copy-aaaa": { c: 500, cs: 120 } },
    pick: { at: now, v: { ride: "bike", "paint.jeep": 2 } },
  });
  assert.equal(S.sanitizeSave({ pick: { at: 5, v: { ride: "bike" } } }, now), null, "a choice from before 2025 is dropped");
  assert.equal(S.sanitizeSave("nope"), null);
});

test("game saves merge without losing play from either device", () => {
  const phone = { max: { "best.meadow": 900, "up.jeep.engine": 2 }, has: ["ride:bike"], cnt: { "copy-phone": { c: 1000, cs: 400 } }, pick: { at: now - 5000, v: { ride: "bike" } } };
  const laptop = { max: { "best.meadow": 1200, "up.jeep.engine": 1 }, has: ["scene:snow"], cnt: { "copy-phone": { c: 800, cs: 400 }, "copy-lapt": { c: 300 } }, pick: { at: now, v: { ride: "jeep" } } };
  const m = S.mergeSave(phone, laptop);
  assert.deepEqual(m, {
    max: { "best.meadow": 1200, "up.jeep.engine": 2 },
    has: ["ride:bike", "scene:snow"],
    cnt: { "copy-phone": { c: 1000, cs: 400 }, "copy-lapt": { c: 300 } },
    pick: { at: now, v: { ride: "jeep" } },
  });
  assert.deepEqual(S.mergeSave(laptop, phone), m, "order does not matter");
  assert.deepEqual(S.mergeSave(m, laptop), m, "merging again changes nothing");
  assert.deepEqual(S.mergeSave(null, phone), phone);
  const tie = [{ pick: { at: now, v: { ride: "a" } } }, { pick: { at: now, v: { ride: "b" } } }];
  assert.deepEqual(S.mergeSave(...tie), S.mergeSave(...tie.reverse()), "a tie picks the same either way round");
});

test("sync keeps a game's save for every device, and the player page does not show it", async () => {
  const cara = await makeUser(61, "Cara Hill");
  const cookie = cookieFor(cara);
  const phone = { games: { "hill-hopper": { best: 900, s: { max: { "best.meadow": 900 }, has: ["ride:bike"], cnt: { "copy-phone": { c: 1000, cs: 400, g: 3 } }, pick: { at: now - 1000, v: { ride: "bike" } } } } } };
  // a new laptop starts with nothing and plays a little before it syncs: its coins add to the phone's, never replace them
  const laptop = { games: { "hill-hopper": { best: 40, s: { max: { "best.meadow": 40 }, cnt: { "copy-lapt": { c: 50 } }, pick: { at: now, v: { ride: "jeep" } } } } } };
  assert.equal((await put(cookie, phone)).status, 200);
  const { profile } = await (await put(cookie, laptop)).json();
  assert.deepEqual(profile.games["hill-hopper"].s, {
    max: { "best.meadow": 900 },
    has: ["ride:bike"],
    cnt: { "copy-phone": { c: 1000, cs: 400, g: 3 }, "copy-lapt": { c: 50 } },
    pick: { at: now, v: { ride: "jeep" } },
  });
  assert.equal(profile.games["hill-hopper"].best, 900);
  const stored = await Profile.findOne({ userId: cara._id }).lean();
  assert.ok(stored.data.games["hill-hopper"].s.cnt["copy-phone"], "kept in the database");
  const page = await (await fetch(`${base}/api/players/${stored._id}`)).json();
  assert.equal(page.profile.games["hill-hopper"].best, 900);
  assert.equal(page.profile.games["hill-hopper"].s, undefined, "coins and purchases stay private");
  await Profile.deleteOne({ userId: cara._id });
});

test("devices that save at the same moment all keep their play", async () => {
  // The first save of an account creates its profile, the later ones change it: both can meet another save.
  for (const [n, saved] of [[91, false], [92, true]]) {
    const user = await makeUser(n, "Two Devices");
    const cookie = cookieFor(user);
    // An account from before profiles had a revision number.
    if (saved) await Profile.create({ userId: user._id, data: {} });
    if (saved) await put(cookie, { games: { trail: { l: { 20: [1, 9000, 0, now] } } } }, "203.0.113.1");
    for (let round = 0; round < 3; round++) {
      const save = async (device) => {
        const res = await put(cookie, { games: { trail: { l: { [round * 4 + device]: [3, 5000, 0, now] } } }, days: { [addDays(today, -round * 4 - device)]: 1 } }, `203.0.113.${n * 2 + device}`);
        const { profile } = await res.json();
        return [res.status, Boolean(profile?.games.trail.l[round * 4 + device])];
      };
      assert.deepEqual(await Promise.all([1, 2, 3, 4].map(save)), Array(4).fill([200, true]), "each device gets its own play back");
    }
    const doc = await Profile.findOne({ userId: user._id }).lean();
    assert.deepEqual(Object.keys(doc.data.games.trail.l).map(Number).filter((l) => l < 20), Array.from({ length: 12 }, (_, i) => i + 1));
    assert.equal(Object.keys(doc.data.days).length, 12);
    assert.equal(doc.clears, saved ? 13 : 12, "and the leaderboard's numbers match");
    assert.equal(await Profile.countDocuments({ userId: user._id }), 1);
  }
});
