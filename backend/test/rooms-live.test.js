// Playing with friends in real time (Patchlands): frames, steering, coming in during a match, and a server that is replaced.
import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { serve, sleep, startAll, table, until, visitor } from "./helpers/rooms.js";

const { patchlands } = await import("../src/rooms/games/patchlands.js");
const { Clockwork } = await import("../src/rooms/clockwork.js");
const { World, MODES, OUT } = await import("../src/rooms/rules/patchlands/world.js");

/** The game with matches of a few seconds, and a clock that runs faster. */
const brief = (seconds, tick = 5) => ({ patchlands: { ...patchlands, live: { tick, every: 2 }, start(o) { const g = patchlands.start(o); g.ends = Math.round(seconds * 30); return g; } } });
/** Keeps a copy of the mat like the page does, and all frames. */
function follow(v) {
  v.live = [];
  v.lost = false;
  v.begin = (m) => {
    const copy = new World();
    copy.mode = MODES[m.state.level];
    for (const p of m.state.world.players) copy.add({ name: p.name, person: p.person });
    copy.unpack(m.state.world);
    Object.assign(v, { copy, at: m.n });
    for (const s of v.live.filter((x) => x.n > m.n)) v.hear(s);
  };
  v.hear = (s) => {
    if (s.n !== v.at + 1) v.lost = true;
    v.at = s.n;
    v.copy.T = s.f.k / 30;
    for (const e of s.f.e) if (e[0] !== "n") v.copy.apply(e);
  };
  v.socket.on("match", (m) => v.begin(m));
  v.socket.on("live", (s) => { v.live.push(s); if (v.copy && s.n > v.at) v.hear(s); if (v.match) Object.assign(v.match, { n: s.n, over: s.over }); });
  return v;
}
const steering = (v, angle = () => 0) => { let seq = 0; const t = setInterval(() => v.socket.emit("steer", ++seq, angle(seq)), 40); t.unref(); return () => clearInterval(t); };
const world = (at, v) => at.live.rooms.rooms.get(v.room.code).match.g.world;

test("a match in real time: everyone gets every frame, and the copies stay the same to the end", async () => {
  const at = await serve({ games: brief(60, 4) }), all = await table(at, 3, { game: "patchlands", options: { level: "hard", minutes: 2, x: 1 } });
  assert.deepEqual(all[0].room.options, { level: "hard", minutes: 2 });
  all.forEach(follow);
  await startAll(all);
  const stop = all.map((v, i) => steering(v, (n) => n / (6 + i)));
  const late = follow(await visitor(at));
  await until("some of it is over", () => all[0].live.length > 200, 20_000);
  assert.deepEqual((({ state, open }) => ({ state, open }))((await late.call("peek", { code: all[0].room.code })).room), { state: "playing", open: true });
  const r = late.take(await late.call("join", { code: all[0].room.code, name: "Late" }));
  assert.equal(r.match.me, 3);
  late.begin(r.match);
  await until("everyone sees who came", () => all.every((v) => v.room.chairs?.length === 4 && v.room.chairs[3].name === "Late"));
  assert.ok(all[0].live.some((s) => s.f.e.some((e) => e[0] === "n" && e[2] === 3)));
  const w = world(at, all[0]);
  await until("the time is up", () => [...all, late].every((v) => v.match.over), 40_000);
  stop.forEach((s) => s());
  for (const v of [...all, late]) {
    assert.equal(v.lost, false, "a frame is missing");
    assert.ok(Buffer.from(v.copy.owner).equals(Buffer.from(w.owner)), "another mat");
    assert.equal(v.match.over.length, 4);
    assert.equal(v.room.state, "over");
  }
  assert.ok(w.owner.some((o) => o !== OUT && o));
  const [{ players, game }] = await until("the result is written", async () => { const l = await mongoose.connection.collection("onlinematches").find({ game: "patchlands" }).toArray(); return l.length && l; }).catch(async () => { throw new Error((await mongoose.connection.listCollections()).map((c) => c.name).join()); });
  assert.deepEqual([game, players.length], ["patchlands", 4]);
  assert.equal(at.live.rooms.clockwork.size, 0);
  assert.ok((await all[0].call("start")).ok, "and again");
});

test("steering: the own spool only, sensible numbers only, and a bot for whoever says nothing", async () => {
  const at = await serve({ games: brief(300, 10), times: { silent: 300 } }), [a, b] = (await table(at, 2, { game: "patchlands" })).map(follow);
  a.socket.emit("steer", 1, 1); // nothing runs yet
  await startAll([a, b]);
  const stop = steering(a, () => 1.25), rules = world(at, a);
  await until("one is steered by a bot, the other is not", () => a.room.chairs[1].away && !a.room.chairs[0].away, 6000);
  assert.ok(rules.players[1].brain && !rules.players[0].brain);
  assert.ok(Math.abs(rules.players[0].ta - 1.25) < 1e-9);
  for (const bad of [[1, "x"], ["1", 1], [1, null], [{}, []], [], [1, 1e999]]) b.socket.emit("steer", ...bad);
  await sleep(120);
  assert.ok(a.room.chairs[1].away, "nonsense is not steering");
  b.socket.emit("steer", 5, 2);
  await until("back at once", () => !a.room.chairs[1].away, 1000);
  assert.ok(a.live.at(-1).f.a.length === 2);
  // There are no moves here. "late" when the next frame was already out.
  assert.ok(["illegal", "late"].includes((await a.call("act", { n: a.match.n, move: {} })).error));
  stop();
});

test("too much steering is dropped, and nothing else suffers", async () => {
  const at = await serve({ games: brief(300, 30), limits: { steers: 20 } }), [a] = (await table(at, 1, { game: "patchlands" })).map(follow);
  await startAll([a]);
  for (let i = 1; i <= 2000; i++) a.socket.emit("steer", i, 1);
  assert.ok((await a.call("sync")).ok);
  await until("the frame with it", () => a.live.at(-1)?.f.a[0][0] > 0);
  assert.ok(a.live.at(-1).f.a[0][0] < 60, `${a.live.at(-1).f.a[0][0]}`);
});

test("someone leaves: a bot plays on, a new friend gets the place; nobody there: the match waits", async () => {
  const at = await serve({ games: brief(600, 10) }), [a, b] = (await table(at, 2, { game: "patchlands" })).map(follow);
  await startAll([a, b]);
  await b.call("leave");
  await until("a bot has it", () => a.room.chairs[1].left && world(at, a).players[1].brain);
  const c = await visitor(at), r = c.take(await c.call("join", { code: a.room.code, name: "Cleo" }));
  assert.equal(r.match.me, 1);
  await until("everyone knows", () => a.room.chairs[1].name === "Cleo" && !a.room.chairs[1].left);
  for (const v of [a, c]) v.socket.disconnect();
  const room = at.live.rooms.rooms.get(a.room.code);
  await until("it waits", () => at.live.rooms.clockwork.size === 0);
  const k = room.match.g.k;
  await sleep(150);
  assert.equal(room.match.g.k, k);
  const again = follow(await visitor(at)), back = again.take(await again.call("join", { code: a.room.code, secret: a.secret }));
  assert.equal(back.match.me, 0);
  await until("it goes on", () => room.match.g.k > k + 5);
});

test("eight people at most", async () => {
  const at = await serve({ games: brief(600, 10) }), all = await table(at, 7, { game: "patchlands" });
  await startAll(all);
  const more = await visitor(at), one = await visitor(at);
  more.take(await more.call("join", { code: all[0].room.code, name: "Eight" }));
  assert.equal((await one.call("peek", { code: all[0].room.code })).room.open, false);
  assert.equal((await one.call("join", { code: all[0].room.code, name: "Nine" })).error, "playing");
});

test("a match goes on at the next server from where it was", async () => {
  const first = await serve({ games: brief(600, 10) }), [a, b] = (await table(first, 2, { game: "patchlands" })).map(follow);
  await startAll([a, b]);
  const stop = steering(a, (n) => n / 7);
  await until("some of it is over", () => a.live.length > 60);
  stop();
  const g = first.live.rooms.rooms.get(a.room.code).match.g;
  await first.stop();
  const land = Buffer.from(g.world.owner), second = await serve({ games: brief(600, 10) }), c = follow(await visitor(second));
  const r = c.take(await c.call("join", { code: a.room.code, secret: a.secret }));
  assert.equal(r.match.state.k, g.k);
  c.begin(r.match);
  assert.ok(Buffer.from(c.copy.owner).equals(land));
  await until("it runs", () => c.live.length > 20);
  assert.equal(c.lost, false);
});

test("the clock catches up a little after a pause, and goes on from now after a long one", () => {
  let t = 0, n = 0;
  const clock = new Clockwork(() => n++, () => t), room = {};
  clock.add(room, 10);
  clearInterval(clock.timer);
  for (const [now, beats] of [[9, 0], [10, 1], [30, 3], [80, 8], [1080, 13], [1089, 13], [1090, 14]]) { t = now; clock.run(); assert.equal(n, beats, `at ${now}`); }
  clock.remove(room);
  t = 5000;
  clock.run();
  assert.equal(n, 14);
});
