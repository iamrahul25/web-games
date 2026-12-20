// The home page's game order against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, mock, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { GAME_SLUGS } from "../src/games.js";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.ADMIN_EMAILS = "boss@example.com";

const { createApp } = await import("../src/app.js");
const { GameList } = await import("../src/models/GameList.js");
const { User } = await import("../src/models/User.js");
const { TRENDING_COUNT } = await import("../src/routes/game-order.js");

let mongo;
let server;
let base;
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
  base = `http://localhost:${server.address().port}`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const FIVE = ["trail", "chess", "2048", "ludo", "carrom"];
const EVERY = [...GAME_SLUGS].toReversed();
const UNSET = { games: null, updatedAt: null };
const HOUR = 3600 * 1000;
const read = () => fetch(`${base}/api/game-order`).then((r) => r.json());
const put = (list, games, cookie) =>
  fetch(`${base}/api/game-order/${list}`, { method: "PUT", headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) }, body: JSON.stringify({ games }) });
const reset = (list, cookie) => fetch(`${base}/api/game-order/${list}`, { method: "DELETE", headers: cookie ? { Cookie: cookie } : {} });

/** Moves the clock on until the returned mock is restored. */
const later = (ms) => {
  const real = Date.now;
  return mock.method(Date, "now", () => real() + ms);
};

test("the site's own lists fit the rules here", () => {
  const slugs = (file, name) => {
    const source = readFileSync(new URL(`../../src/games/${file}`, import.meta.url), "utf8");
    const list = source.split(`export const ${name} = [`)[1].split("]")[0];
    return [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  };
  const trending = slugs("trending.ts", "TRENDING");
  assert.equal(trending.length, TRENDING_COUNT);
  assert.ok([...trending, ...slugs("home-order.ts", "HOME_TOP")].every((slug) => GAME_SLUGS.has(slug)));
});

test("until an admin changes them, the site uses its own lists", async () => {
  assert.deepEqual(await read(), { trending: UNSET, all: UNSET });
});

test("only admins can change or reset a list", async () => {
  for (const [list, games] of [["trending", FIVE], ["all", EVERY]]) {
    assert.equal((await put(list, games)).status, 401);
    assert.equal((await put(list, games, ann)).status, 403);
    assert.equal((await reset(list)).status, 401);
    assert.equal((await reset(list, ann)).status, 403);
  }
  assert.equal(await GameList.countDocuments(), 0);
});

test("a list holds different games of the site; trending has five", async () => {
  for (const games of [undefined, null, "trail", [], ["nope", ...FIVE.slice(1)], ["chess", ...FIVE.slice(1)], [{ $ne: "" }, ...FIVE.slice(1)]]) {
    assert.equal((await put("trending", games, boss)).status, 400, JSON.stringify(games));
    assert.equal((await put("all", games, boss)).status, 400, JSON.stringify(games));
  }
  assert.equal((await put("trending", FIVE.slice(1), boss)).status, 400);
  assert.equal((await put("trending", [...FIVE, "glaze"], boss)).status, 400);
  assert.equal((await put("other", FIVE, boss)).status, 404);
  assert.equal((await reset("other", boss)).status, 404);
  assert.equal(await GameList.countDocuments(), 0);
});

test("a change is there for everyone straight away, in the admin's order", async () => {
  const res = await put("trending", FIVE, boss);
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).trending.games, FIVE);
  assert.equal((await put("all", EVERY, boss)).status, 200);
  const shown = await read();
  assert.deepEqual(shown.trending.games, FIVE);
  assert.deepEqual(shown.all.games, EVERY);
  assert.ok(shown.all.updatedAt);
  assert.equal((await put("trending", FIVE.toReversed(), boss)).status, 200);
  assert.deepEqual((await read()).trending.games, FIVE.toReversed());
  assert.deepEqual((await read()).all.games, EVERY, "the other list is left alone");
});

test("the database is read once a day, however many visitors there are", async () => {
  await reset("all", boss); // starts a new day
  const find = mock.method(GameList, "find");
  let clock;
  try {
    await Promise.all(Array.from({ length: 20 }, read));
    assert.equal(find.mock.callCount(), 0, "answered from memory");
    clock = later(23 * HOUR);
    await read();
    assert.equal(find.mock.callCount(), 0, "still from memory after 23 hours");
    clock.mock.restore();
    clock = later(25 * HOUR);
    await Promise.all(Array.from({ length: 20 }, read));
    assert.equal(find.mock.callCount(), 1, "one read for the next day, shared by everyone");
  } finally {
    clock?.mock.restore();
    find.mock.restore();
  }
});

test("a failed read is not kept", async () => {
  await reset("all", boss);
  const clock = later(60 * HOUR);
  const find = mock.method(GameList, "find", () => ({ lean: () => Promise.reject(new Error("no database")) }));
  const log = mock.method(console, "error", () => {});
  try {
    assert.equal((await fetch(`${base}/api/game-order`)).status, 500);
    find.mock.restore();
    assert.deepEqual((await read()).trending.games, FIVE.toReversed());
  } finally {
    for (const m of [clock, find, log]) m.mock.restore();
  }
});

test("a reset brings the site's own list back", async () => {
  assert.equal((await reset("trending", boss)).status, 200);
  assert.deepEqual(await read(), { trending: UNSET, all: UNSET });
  assert.equal((await reset("trending", boss)).status, 200, "resetting twice is fine");
});
