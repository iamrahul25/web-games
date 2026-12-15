/**
 * The backend with its own database on this computer (npm run dev:local), for signing in and testing on localhost.
 * `npm run dev` uses the database in .env, which can be the live one: testing there changes real accounts and the
 * real leaderboard. Google sign-in is the real one in both. Delete backend/.local-db to start over.
 *
 * The /developer dashboard, the leaderboards and the player pages are the exception: they read (never write) the database in
 * .env.production, so they show real players. What you play on localhost is therefore not on the leaderboard there.
 * Start with STATS_MONGODB_URI=local to see the local database there instead.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { MongoMemoryServer } from "mongodb-memory-server";

const dbPath = fileURLToPath(new URL("../.local-db", import.meta.url));
mkdirSync(dbPath, { recursive: true });
// Kept between runs, so an account and its progress are still there after a restart.
// The same MongoDB version as the tests, so it is downloaded once.
const mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" }, instance: { dbName: "oolo", dbPath, storageEngine: "wiredTiger" } });

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    await mongo.stop({ doCleanup: false });
    process.exit(0);
  });
}

/** The live database's address, and nothing else, from .env.production. */
function liveUri() {
  try {
    return parseEnv(readFileSync(new URL("../.env.production", import.meta.url), "utf8")).MONGODB_URI ?? "";
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}
const stats = process.env.STATS_MONGODB_URI;
process.env.STATS_MONGODB_URI = stats === "local" ? "" : stats || liveUri();
// Set before config.js reads .env, which never overrides a value that is already there.
process.env.MONGODB_URI = mongo.getUri("oolo");
console.log("Using the local test database in backend/.local-db (not the live one)");
console.log(process.env.STATS_MONGODB_URI ? "The /developer dashboard and the leaderboards read the live database (read-only)" : "The /developer dashboard and the leaderboards read the local test database too");
await import("../src/server.js");
