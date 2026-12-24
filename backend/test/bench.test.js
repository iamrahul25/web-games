// Mind Meter scores: input checks, and who the board says each row is (in-memory MongoDB).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { BENCH_TESTS, binOf, guestName, parseScore } from "../src/lib/bench.js";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";

const ID = "3f2b8c1e-5a6d-4e7f-8a9b-0c1d2e3f4a5b";
const ok = { anonId: ID, test: "reaction", score: 231.4 };

test("a fair score is kept, rounded; a name sent by the game is ignored", () => {
  assert.deepEqual(parseScore(ok), { ...ok, score: 231 });
  assert.deepEqual(parseScore({ ...ok, name: "<script>" }), { ...ok, score: 231 });
});

test("unknown tests, impossible scores and bad ids are dropped", () => {
  assert.equal(parseScore({ ...ok, test: "iq" }), null);
  assert.equal(parseScore({ ...ok, test: "constructor" }), null); // a name every object has
  assert.equal(parseScore({ ...ok, test: ["reaction"] }), null);
  assert.equal(parseScore({ ...ok, score: 40 }), null); // faster than a nerve can carry the signal
  assert.equal(parseScore({ ...ok, test: "tap10", score: 400 }), null); // 40 taps a second: an auto-clicker
  assert.equal(parseScore({ ...ok, score: "fast" }), null);
  assert.equal(parseScore({ ...ok, anonId: "me" }), null);
  assert.equal(parseScore(null), null);
});

test("guests are named from their browser id", () => {
  assert.equal(guestName(ID), "Guest 3f2b8c");
});

test("scores past the chart's ends land in its end bins", () => {
  const spec = BENCH_TESTS.reaction;
  const bins = (spec.hi - spec.lo) / spec.step;
  assert.equal(binOf(spec, 100), 0);
  assert.equal(binOf(spec, 5000), bins - 1);
  assert.equal(binOf(spec, 250), 7);
});

/* ---------- the route ---------- */
let mongo;
let server;
let base;
let BenchScore;
let User;
let Profile;
const cookieFor = (user) => `oolo_session=${jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;
const A = "aaaaaaaa-1111-4111-8111-111111111111";
const B = "bbbbbbbb-2222-4222-8222-222222222222";
const C = "cccccccc-3333-4333-8333-333333333333";

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  const { createApp } = await import("../src/app.js");
  ({ BenchScore } = await import("../src/models/BenchScore.js"));
  ({ User } = await import("../src/models/User.js"));
  ({ Profile } = await import("../src/models/Profile.js"));
  await BenchScore.syncIndexes();
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const post = async (body, cookie) => {
  const res = await fetch(`${base}/api/bench`, { method: "POST", headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) });
  return res.json();
};
const board = async (anonId, cookie) => {
  const res = await fetch(`${base}/api/bench?anonId=${anonId}`, { headers: cookie ? { cookie } : {} });
  return res.json();
};

test("the board shows account names and guest names, never a name the game made up or an email", async () => {
  const rahul = await User.create({ googleId: "g-rahul", email: "rahul@example.com", name: "Rahul Kumar" });
  const hiddenUser = await User.create({ googleId: "g-hid", email: "hid@example.com", name: "Hidden Person" });
  await Profile.create({ userId: hiddenUser._id, display: "Hidden P.", hidden: true });
  // An older row, stored with a made-up nickname before names came from the server.
  await BenchScore.create({ test: "chimp", anonId: C, name: "Lunar Squid 40", best: 9 });

  assert.equal((await post({ anonId: A, test: "chimp", score: 12, name: "Swift Otter 7" }, cookieFor(rahul))).stored, true);
  assert.equal((await post({ anonId: B, test: "chimp", score: 11, name: "Turbo Axolotl 42" })).stored, true);
  await post({ anonId: "dddddddd-4444-4444-8444-444444444444", test: "chimp", score: 10 }, cookieFor(hiddenUser));

  const { tests, me } = await board(A, cookieFor(rahul));
  assert.deepEqual(tests.chimp.top.map((r) => r.name), ["Rahul K.", "Guest bbbbbb", "Guest dddddd", "Guest cccccc"]);
  assert.ok(tests.chimp.top.every((r) => Object.keys(r).sort().join() === "best,name"), "only name and score are public");
  assert.ok(!JSON.stringify(tests).includes("@"), "no email on the board");
  assert.deepEqual(me, { name: "Rahul K.", signedIn: true });
  assert.deepEqual(tests.chimp.you, { best: 12, rank: 1 });

  const guest = await board(B);
  assert.deepEqual(guest.me, { name: "Guest bbbbbb", signedIn: false });
  assert.deepEqual(guest.tests.chimp.you, { best: 11, rank: 2 });
});

test("a signed-in player has one row per test across browsers, and a guest never adds to it", async () => {
  const sam = await User.create({ googleId: "g-sam", email: "sam@example.com", name: "Sam" });
  const phone = "eeeeeeee-5555-4555-8555-555555555555";
  const laptop = "ffffffff-6666-4666-8666-666666666666";
  await post({ anonId: phone, test: "reaction", score: 300 }, cookieFor(sam));
  await post({ anonId: laptop, test: "reaction", score: 250 }, cookieFor(sam));
  const rows = await BenchScore.find({ test: "reaction", userId: sam._id }).lean();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].best, 250);

  // Signed out on the phone: guest play there is not added to Sam's row.
  assert.equal((await post({ anonId: phone, test: "reaction", score: 150 })).stored, false);
  assert.equal((await BenchScore.findOne({ test: "reaction", userId: sam._id }).lean()).best, 250);
  const fromPhone = await board(phone);
  assert.equal(fromPhone.tests.reaction.you, null);
  assert.deepEqual(fromPhone.me, { name: "Guest eeeeee", signedIn: false });
});
