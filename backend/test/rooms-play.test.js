// Playing with friends: whole games, seen by every player.
import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import { getTicket, ludoMoves, mine, playOut, serve, startAll, table, until, visitor } from "./helpers/rooms.js";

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
