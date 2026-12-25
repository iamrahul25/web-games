// Playing with friends: whole games, seen by every player.
import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import { dotsMoves, getTicket, ludoMoves, mine, playOut, serve, startAll, table, until, visitor } from "./helpers/rooms.js";

const { OnlineMatch } = await import("../src/models/OnlineMatch.js");
const { User } = await import("../src/models/User.js");

// ---------- playing ----------
test("two people play Ludo to the end, see the same game, and the server keeps the result", async () => {
  const at = await serve();
  const user = await User.create({ googleId: "g1", email: "a@example.com", name: "Asha Rao" });
  const cookie = `oolo_session=${jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { algorithm: "HS256" })}`;
  const signed = await getTicket(at.base, { Cookie: cookie });
  assert.equal(signed.name, "Asha");
  const a = await visitor(at, { auth: { ticket: signed.ticket, v: 1 } }), b = await visitor(at);
  a.take(await a.call("create", { game: "ludo", name: "Asha", options: { length: "quick" } }));
  b.take(await b.call("join", { code: a.room.code, name: "Ben" }));
  await startAll([a, b]);
  const { default: E } = await import("../src/rooms/rules/ludo/engine.cjs");
  const boards = [a, b].map((v) => structuredClone(v.match.state));
  const off = [a, b].find((v) => !mine(v));
  assert.equal((await off.call("act", { n: 0, move: { roll: true } })).error, "illegal", "not out of turn");
  const active = [a, b].find(mine);
  assert.equal((await active.call("act", { n: 3, move: { roll: true } })).error, "late");
  assert.ok((await active.call("act", { n: 0, move: { roll: true, die: 6 } })).ok);
  await until("the roll arrives", () => a.steps.length && b.steps.length);
  await playOut([a, b], ludoMoves);
  // each page works the game out from the steps, with the server's dice
  [a, b].forEach((v, i) => {
    v.steps.forEach((s, k) => {
      assert.equal(s.n, k + 1, "no step is missing");
      if (s.step.die) E.roll(boards[i], () => s.step.die);
      if (s.step.token !== undefined) assert.ok(E.move(boards[i], s.step.token));
    });
    assert.ok(boards[i].over);
  });
  assert.deepEqual(boards[0], boards[1]);
  const places = a.match.over;
  assert.deepEqual([...places].sort(), [0, 1]);
  const kept = await until("the result is kept", () => OnlineMatch.findOne({ game: "ludo", "players.user": user._id }).lean());
  assert.deepEqual(kept.players.map((p) => p.place), places);
  assert.deepEqual([String(kept.players[0].user), kept.players[1].user, kept.players[1].bot], [user.id, null, false]);
  await until("the room waits again", () => a.room.state === "over");
  a.match = b.match = null;
  await startAll([a, b]);
  assert.ok(a.match.fresh && a.match.n === 0, "and another game can start");
});

test("four people, and two with two bots, play to the end", async () => {
  const at = await serve();
  const four = await startAll(await table(at, 4, { options: { length: "quick" } }));
  await playOut(four, ludoMoves);
  assert.deepEqual([...four[2].match.over].sort(), [0, 1, 2, 3]);
  const two = await startAll(await table(at, 2, { options: { length: "quick", bots: 2 } }));
  assert.equal(two[0].match.chairs.length, 4);
  await playOut(two, ludoMoves);
  assert.deepEqual([...two[1].match.over].sort(), [0, 1, 2, 3]);
});

test("Dots and Boxes: every page works out the same board, and wrong lines are refused", async () => {
  const at = await serve();
  const { default: E } = await import("../src/rooms/rules/dots-and-boxes/engine.cjs");
  const all = await startAll(await table(at, 3, { game: "dots-and-boxes", options: { size: "small", bots: 7 } }));
  assert.deepEqual(all[0].match.options, { size: "small", bots: 0 }, "a setting that doesn't exist is ignored");
  const board = structuredClone(all[2].match.state), active = all.find(mine), off = all.find((v) => !mine(v));
  assert.equal(board.w, 3);
  for (const move of [{ edge: -1 }, { edge: 24 }, { edge: "1" }, { edge: 1.5 }, {}, null, "1"]) assert.equal((await active.call("act", { n: 0, move })).error, "illegal", JSON.stringify(move));
  assert.equal((await off.call("act", { n: 0, move: { edge: 0 } })).error, "illegal", "not out of turn");
  assert.ok((await active.call("act", { n: 0, move: { edge: 5 } })).ok);
  const next = await until("the next player", () => all.find((v) => v !== active && v.match.n === 1 && mine(v)));
  assert.equal((await next.call("act", { n: 1, move: { edge: 5 } })).error, "illegal", "a line is drawn once");
  await playOut(all, dotsMoves);
  for (const { step } of all[2].steps) assert.equal(E.play(board, step.edge).got.length, step.got);
  assert.ok(board.over && E.valid(board));
  assert.deepEqual(all[0].match.over, [0, 1, 2].map((s) => [0, 1, 2].filter((o) => board.score[o] > board.score[s]).length));
  // the next game starts with the next player, and bots can join
  const first = all[0].steps.length;
  assert.ok((await all[0].call("options", { options: { bots: 1 } })).ok);
  for (const v of all) v.match = null;
  await startAll(all);
  assert.ok(first === 24 && all[0].match.chairs.length === 4 && all[0].match.chairs[3].bot);
  assert.notEqual(all[0].match.turn[0], active.match.me, "the start moves on");
  await playOut(all, dotsMoves);
});
