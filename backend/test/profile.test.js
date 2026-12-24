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
