// The home page's rows against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

const { createApp } = await import("../src/app.js");
const { HomeLayout } = await import("../src/models/HomeLayout.js");
const { User } = await import("../src/models/User.js");
const { problemWith } = await import("../src/routes/home-layout.js");

let mongo;
let server;
let url;
let ann;
let boss;

const cookieFor = (id) => `oolo_session=${jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
  ann = cookieFor((await User.create({ googleId: "g-ann", email: "ann@example.com", name: "Ann" })).id);
  boss = cookieFor((await User.create({ googleId: "g-boss", email: "boss@example.com", name: "Boss" })).id);
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://localhost:${server.address().port}/api/home-layout`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(() => HomeLayout.deleteMany({}));

const trending = { id: "trending", title: "Trending", icon: "flame", color: "#EA580C", games: ["trail", "chess"] };
const puzzle = { id: "puzzle", title: "Puzzle games", label: "Puzzle", icon: "jigsaw", color: "#4F46E5", games: ["chess", "2048"] };
const layout = { categories: [puzzle, trending], unplaced: ["ludo"], hidden: ["chess"] };
const UNSET = { layout: null, updatedAt: null };

const read = () => fetch(url).then((r) => r.json());
const put = (body, cookie) => fetch(url, { method: "PUT", headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) }, body: JSON.stringify(body) });
const reset = (cookie) => fetch(url, { method: "DELETE", headers: cookie ? { Cookie: cookie } : {} });

test("the site's own categories fit the rules here", () => {
  assert.equal(problemWith(JSON.parse(readFileSync(new URL("../../src/games/categories.json", import.meta.url), "utf8"))), null);
});

test("only admins can change or reset the layout", async () => {
  assert.equal((await put(layout)).status, 401);
  assert.equal((await put(layout, ann)).status, 403);
  assert.equal((await reset()).status, 401);
  assert.equal((await reset(ann)).status, 403);
  assert.deepEqual(await read(), UNSET);
});

test("a saved layout is there for everyone straight away, in the admin's order", async () => {
  const res = await put(layout, boss);
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).layout, layout);
  const shown = await read();
  assert.deepEqual(shown.layout, layout);
  assert.ok(shown.updatedAt);

  const next = { categories: [trending, { ...puzzle, games: [] }], unplaced: [], hidden: [] };
  assert.equal((await put(next, boss)).status, 200);
  assert.deepEqual((await read()).layout, next, "it replaces the one before, and a category can be empty");
  assert.equal(await HomeLayout.countDocuments(), 1);
});

test("fields that don't belong are dropped, and names are trimmed", async () => {
  await put({ categories: [{ ...trending, title: " Hot ", extra: 1 }], evil: true }, boss);
  assert.deepEqual((await read()).layout, { categories: [{ ...trending, title: "Hot" }], unplaced: [], hidden: [] });
});

test("a layout with a mistake is refused and changes nothing", async () => {
  const bad = (change) => ({ categories: [trending, { ...puzzle, ...change }] });
  const wrong = [
    null, {}, { categories: [] }, { categories: "x" }, { categories: [null] }, { categories: [puzzle] }, { categories: [trending, trending] },
    { categories: Array.from({ length: 41 }, (_, i) => ({ ...trending, id: i ? `c${i}` : "trending" })) },
    bad({ title: " " }), bad({ title: "x".repeat(41) }), bad({ id: "Puzzle!" }), bad({ id: "games" }), bad({ label: "" }), bad({ icon: "" }), bad({ icon: "<svg>" }),
    bad({ color: "red" }), bad({ games: ["nope"] }), bad({ games: ["chess", "chess"] }), bad({ games: [{ $ne: "" }] }), bad({ games: undefined }),
    { ...layout, unplaced: ["nope"] }, { ...layout, unplaced: "ludo" },
    { ...layout, hidden: ["nope"] }, { ...layout, hidden: ["chess", "chess"] }, { ...layout, hidden: "chess" },
  ];
  for (const body of wrong) assert.equal((await put(body, boss)).status, 400, JSON.stringify(body)?.slice(0, 200));
  assert.deepEqual(await read(), UNSET);
});

test("a layout saved before games could be hidden hides none", async () => {
  await HomeLayout.collection.insertOne({ _id: "home", categories: [trending], unplaced: [] });
  assert.deepEqual((await read()).layout, { categories: [trending], unplaced: [], hidden: [] });
});

test("a reset brings the site's own layout back", async () => {
  await put(layout, boss);
  const res = await reset(boss);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), UNSET);
  assert.equal((await reset(boss)).status, 200, "resetting twice is fine");
});
