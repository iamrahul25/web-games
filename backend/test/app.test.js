// Route checks that need no database and no real Google account.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.CORS_ORIGINS = "http://localhost:3000";

const { createApp } = await import("../src/app.js");
let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const post = (path, body) =>
  fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body });

test("health is an error without a database", async () => {
  const response = await fetch(`${base}/api/health`);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { ok: false, database: "disconnected" });
});

test("me needs a session", async () => {
  assert.equal((await fetch(`${base}/api/auth/me`)).status, 401);
  const forged = await fetch(`${base}/api/auth/me`, { headers: { Cookie: "oolo_session=forged" } });
  assert.equal(forged.status, 401);
});

test("google sign-in rejects missing, fake and malformed input", async () => {
  assert.equal((await post("/api/auth/google", "{}")).status, 400);
  assert.equal((await post("/api/auth/google", '{"credential":"not-a-token"}')).status, 401);
  assert.equal((await post("/api/auth/google", "{broken")).status, 400);
});

test("logout clears the cookie", async () => {
  const response = await post("/api/auth/logout");
  assert.equal(response.status, 204);
  assert.match(response.headers.get("set-cookie"), /oolo_session=;/);
});

test("only listed sites get CORS access", async () => {
  const allowed = await fetch(`${base}/api/health`, { headers: { Origin: "http://localhost:3000" } });
  assert.equal(allowed.headers.get("access-control-allow-origin"), "http://localhost:3000");
  const other = await fetch(`${base}/api/health`, { headers: { Origin: "https://example.com" } });
  assert.equal(other.headers.get("access-control-allow-origin"), null);
});

test("mind meter scores say so when the database is away", async () => {
  assert.equal((await fetch(`${base}/api/bench`)).status, 503);
});

test("ratings say so when the database is away", async () => {
  assert.equal((await fetch(`${base}/api/ratings`)).status, 503);
});

test("every answer carries the security headers, also errors", async () => {
  for (const path of ["/api/health", "/api/auth/me", "/api/nope"]) {
    const { headers } = await fetch(base + path);
    assert.equal(headers.get("x-content-type-options"), "nosniff", path);
    assert.equal(headers.get("x-frame-options"), "DENY", path);
    assert.match(headers.get("content-security-policy"), /default-src 'none'; frame-ancestors 'none'/, path);
    assert.ok(headers.get("referrer-policy"), path);
  }
  assert.equal((await fetch(`${base}/`)).headers.get("content-security-policy"), null, "the local sign-in page needs its scripts");
});
