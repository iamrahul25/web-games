// Test fixture only: a real server with rooms, players with real connections to it, and a database of its own.
import assert from "node:assert/strict";
import { after, before } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { io as connect } from "socket.io-client";

export const SITE = "http://localhost:3000";
process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123";
process.env.GOOGLE_CLIENT_ID = "test.apps.googleusercontent.com";
process.env.CORS_ORIGINS = SITE;
delete process.env.PROXY_SECRET;

const { createApp } = await import("../../src/app.js");
const { attachLive } = await import("../../src/rooms/live.js");
const { ONLINE_GAMES } = await import("../../src/rooms/games/index.js");

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function until(what, ok, ms = 5000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(10)) { const v = await ok(); if (v) return v; }
  assert.fail(`waited in vain: ${what}`);
}

// ---------- a server, and more of them ----------
/** The games with their steps taking no time on the screens, so that whole matches run in a moment. */
const quick = Object.fromEntries(Object.entries(ONLINE_GAMES).map(([slug, g]) => [slug, { ...g, pause: () => 0, intro: 0 }]));
export let mongo;
const running = [], sockets = [];
export async function serve({ times = {}, limits = {}, ...more } = {}) {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const live = attachLive(server, { games: quick, storeDelay: 5, times: { think: 0, ...times }, limits: { messages: 1e6, ...limits }, ...more });
  const one = { server, live, base: `http://localhost:${server.address().port}`, async stop() { await live.stop().catch(() => {}); server.closeAllConnections(); } };
  running.push(one);
  return one;
}
before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: "8.0.4" } });
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  for (const s of sockets) s.disconnect();
  for (const one of running) await one.stop();
  await mongoose.disconnect();
  await mongo?.stop();
});

export const getTicket = async (base, headers = {}) => (await fetch(`${base}/api/rooms/ticket`, { method: "POST", headers })).json();
/** A player's browser: keeps what the server sends, like the page does. */
export async function visitor(at, { auth, origin = SITE, headers, wait = true } = {}) {
  const v = { room: null, match: null, steps: [], events: [] };
  v.socket = connect(at.base, { path: "/api/live", transports: ["websocket"], reconnection: false, forceNew: true, extraHeaders: { Origin: origin }, auth: auth ?? { ticket: (await getTicket(at.base, headers)).ticket, v: 1 } });
  sockets.push(v.socket);
  v.socket.on("room", (r) => { v.room = r; });
  v.socket.on("match", (m) => { v.match = m; v.steps = []; });
  v.socket.on("step", (s) => { v.steps.push(s); Object.assign(v.match ?? {}, { n: s.n, turn: s.turn, over: s.over }); });
  for (const name of ["replaced", "gone", "disconnect"]) v.socket.on(name, () => v.events.push(name));
  v.call = (name, data = {}) => v.socket.timeout(5000).emitWithAck(name, data);
  v.take = (r) => { assert.ok(r.ok, JSON.stringify(r)); v.seat = r.seat; v.secret = r.secret; v.room = r.room; if (r.match) v.match = r.match; return r; };
  if (wait) await new Promise((resolve, reject) => { v.socket.once("connect", resolve); v.socket.once("connect_error", reject); });
  return v;
}
/** A room with this many players in it, not started. */
export async function table(at, n, { game = "ludo", options } = {}) {
  const all = [await visitor(at)];
  const { room } = all[0].take(await all[0].call("create", { game, name: "Asha", options }));
  for (let i = 1; i < n; i++) { const v = await visitor(at); v.take(await v.call("join", { code: room.code, name: `Friend ${i}` })); all.push(v); }
  await until("everyone sees everyone", () => all.every((v) => v.room.players.length === n));
  return all;
}
export async function startAll(all) {
  assert.ok((await all[0].call("start")).ok);
  await until("the game starts", () => all.every((v) => v.match));
  return all;
}
export const mine = (v) => !v.match.over && v.match.turn.includes(v.match.me);
/** What a Ludo player may do next. The server refuses what doesn't fit, so all of it is tried. */
export const ludoMoves = () => [{ token: 0 }, { token: 1 }, { token: 2 }, { token: 3 }, { roll: true }];
/** A free line, a different one each time. The server says which are taken. */
export const dotsMoves = (v) => { const all = v.match.state.line.map((_, edge) => ({ edge })), k = (v.match.n * 7) % all.length; return [...all.slice(k), ...all.slice(0, k)]; };
/** Everyone plays, one of their `moves(v)` at a time, until the game is over. */
export async function playOut(all, moves, guard = 6000) {
  for (let i = 0; i < guard; i++) {
    if (all.every((v) => v.match.over)) return;
    const v = all.find(mine);
    if (!v) { await sleep(1); continue; }
    const n = v.match.n;
    let went = false;
    for (const move of moves(v)) { const r = await v.call("act", { n, move }); if (r.ok) { went = true; break; } if (r.error === "late") { went = true; break; } }
    assert.ok(went, "no move was accepted");
    await until("the step arrives", () => v.match.n > n || v.match.over || !mine(v), 3000).catch(() => {});
  }
  assert.fail("the game never ended");
}
