// The health check follows the database: away, and back again, without a restart of the server.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";

const { createApp } = await import("../src/app.js");
const start = (port) => MongoMemoryServer.create({ binary: { version: "8.0.4" }, instance: { port } });

let mongo;
let server;
before(async () => {
  mongo = await start();
  await mongoose.connect(mongo.getUri(), { heartbeatFrequencyMS: 500, serverSelectionTimeoutMS: 1000 });
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const health = async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/health`);
  return { status: res.status, ...(await res.json()) };
};
async function until(status) {
  for (const end = Date.now() + 15_000; Date.now() < end; await new Promise((r) => setTimeout(r, 100))) {
    const now = await health();
    if (now.status === status) return now;
  }
  return health();
}

test("health turns to an error while the database is away, and back", async () => {
  assert.deepEqual(await health(), { status: 200, ok: true, database: "connected" });
  const { port } = mongo.instanceInfo;
  await mongo.stop();
  assert.deepEqual(await until(503), { status: 503, ok: false, database: "disconnected" });
  mongo = await start(port);
  assert.deepEqual(await until(200), { status: 200, ok: true, database: "connected" });
});
