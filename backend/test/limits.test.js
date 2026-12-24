// Rate limits count each visitor, and a made-up address does not get around them (lib/client-key.js, lib/limiter.js).
import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";

const { config } = await import("../src/config.js");
const { createApp } = await import("../src/app.js");
const { limiter } = await import("../src/lib/limiter.js");
const express = (await import("express")).default;
const SECRET = "the-site-and-the-backend-both-know-this-1";

let server;
let base;
before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

/** A small app with a limit of 3 a minute, new for each test. */
let small;
beforeEach(async (t) => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(limiter(60_000, 3), (req, res) => res.json({ ok: true }));
  small = app.listen(0);
  await new Promise((resolve) => small.once("listening", resolve));
  t.after?.(() => small.close());
});
const ask = async (headers) => (await fetch(`http://localhost:${small.address().port}`, { headers })).status;
const refused = async (n, headersOf) => {
  let count = 0;
  for (let i = 0; i < n; i++) if ((await ask(headersOf(i))) === 429) count++;
  return count;
};
const visitor = (i) => ({ "x-vercel-forwarded-for": `203.0.113.${i}` });

test("with the secret set, only the site can say who the visitor is", async () => {
  config.proxySecret = SECRET;
  try {
    assert.equal(await refused(10, visitor), 7, "made-up visitors all count as the one address they come from");
    assert.equal(await refused(10, (i) => ({ ...visitor(i), "x-oolo-proxy": "wrong" })), 10);
    assert.equal(await refused(10, (i) => ({ ...visitor(i), "x-oolo-proxy": SECRET })), 0, "visitors of the site each have their own limit");
    assert.equal(await refused(4, () => ({ ...visitor(99), "x-oolo-proxy": SECRET })), 1, "and that one still holds");
  } finally {
    config.proxySecret = "";
    small.close();
  }
});

test("without the secret, one address has a ceiling for all its visitors", async () => {
  assert.equal(await refused(5, () => visitor(1)), 2, "one visitor");
  assert.equal(await refused(100, (i) => visitor(i + 2)), 100 - 55, "20 visitors' worth from one address");
  small.close();
});

test("the real app refuses made-up visitors too", async () => {
  config.proxySecret = SECRET;
  try {
    const answers = [];
    for (let i = 0; i < 40; i++) answers.push((await fetch(`${base}/api/me/profile`, { headers: visitor(i) })).status);
    assert.equal(answers.filter((s) => s === 429).length, 10, "30 a minute");
  } finally {
    config.proxySecret = "";
  }
});
