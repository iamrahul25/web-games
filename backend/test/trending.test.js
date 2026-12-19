// The home page's trending list against a real (in-memory) MongoDB.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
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
const { TRENDING_COUNT } = await import("../src/routes/trending.js");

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
const read = () => fetch(`${base}/api/trending`).then((r) => r.json());
const put = (games, cookie) =>
  fetch(`${base}/api/trending`, { method: "PUT", headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) }, body: JSON.stringify({ games }) });
const reset = (cookie) => fetch(`${base}/api/trending`, { method: "DELETE", headers: cookie ? { Cookie: cookie } : {} });

test("the site's own list fits the rules here", () => {
  const source = readFileSync(new URL("../../src/games/trending.ts", import.meta.url), "utf8");
  const own = [...source.match(/export const TRENDING = \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(own.length, TRENDING_COUNT);
  assert.ok(own.every((slug) => GAME_SLUGS.has(slug)));
});

test("until an admin changes it, the site uses its own list", async () => {
  assert.deepEqual(await read(), { games: null, updatedAt: null });
});

test("only admins can change or reset it", async () => {
  assert.equal((await put(FIVE)).status, 401);
  assert.equal((await put(FIVE, ann)).status, 403);
  assert.equal((await reset()).status, 401);
  assert.equal((await reset(ann)).status, 403);
  assert.equal(await GameList.countDocuments(), 0);
});

test("a list is five different games of the site", async () => {
  for (const bad of [undefined, null, "trail", [], FIVE.slice(1), [...FIVE, "glaze"], ["nope", ...FIVE.slice(1)], ["chess", ...FIVE.slice(1)], [{ $ne: "" }, ...FIVE.slice(1)]]) {
    assert.equal((await put(bad, boss)).status, 400, JSON.stringify(bad));
  }
  assert.equal(await GameList.countDocuments(), 0);
});

test("a change is there for everyone straight away, in the admin's order", async () => {
  const res = await put(FIVE, boss);
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).games, FIVE);
  const shown = await read();
  assert.deepEqual(shown.games, FIVE);
  assert.ok(shown.updatedAt);
  const turned = FIVE.toReversed();
  assert.equal((await put(turned, boss)).status, 200);
  assert.deepEqual((await read()).games, turned);
  assert.equal(await GameList.countDocuments(), 1);
});

test("a reset brings the site's own list back", async () => {
  assert.equal((await reset(boss)).status, 200);
  assert.deepEqual(await read(), { games: null, updatedAt: null });
  assert.equal((await reset(boss)).status, 200, "resetting twice is fine");
});
