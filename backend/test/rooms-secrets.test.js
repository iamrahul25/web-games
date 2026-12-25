// Playing with friends: Blind Salvo, where a player must never be sent what the other one hides.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mine, playOut, serve, startAll, table, until } from "./helpers/rooms.js";

const { blindSalvo } = await import("../src/rooms/games/blind-salvo.js");
const { BOARDS, boardById } = await import("../src/rooms/rules/blind-salvo/boards.js");
const { fleetFits, randomFleet, shipCells } = await import("../src/rooms/rules/blind-salvo/engine.js");
const { rng } = await import("../src/rooms/rules/blind-salvo/util.js");

/** Fails when what a player got shows more of the other sea than the shots have. */
function noSecrets(board, g, who, seen, sent) {
  const other = 1 - who, sea = seen?.seas[other], real = g.match?.seas[other];
  if (sent.fleets) assert.equal(sent.fleets[other], null, "the other fleet, while it is placed");
  if (!sea || g.match.winner >= 0) return;
  assert.deepEqual(seen.seas.map((s) => s.mines), [[], []], "mines");
  assert.deepEqual(seen.arms[other], {}, "what the other one has left");
  real.left.forEach((left, k) => {
    const known = left === 0 && !board.rules.silent;
    assert.deepEqual(sea.places[k], known ? real.places[k] : null, "where a ship lies");
    assert.equal(sea.left[k], known ? 0 : null, "how badly a ship is hit");
  });
  if (board.rules.silent) assert.equal(seen.stats[who].sunk, 0, "how many went down in silence");
  // Whatever else is in the message: nowhere the place of a ship that nobody has found. The player's own ships are left
  // out of the search, because one of them may lie at the same place in the player's own sea.
  const rest = structuredClone(sent);
  delete rest.match.seas[who].places;
  delete rest.fleets;
  const text = JSON.stringify(rest);
  real.places.forEach((p, k) => { if (real.left[k]) assert.ok(!text.includes(JSON.stringify(p)), `ship ${k} is somewhere in the message`); });
}

test("on every board, bots play whole games and no message gives a secret away", () => {
  for (const board of BOARDS) for (let round = 0; round < 3; round++) {
    const random = rng(round * 100 + board.w), g = blindSalvo.start({ options: { board: board.id }, round, random });
    let steps = 0;
    for (let turn; (turn = blindSalvo.turn(g)).length; steps++) {
      assert.ok(steps < 2500, `${board.id} never ended`);
      const who = turn[Math.floor(random() * turn.length)], before = structuredClone(g);
      const step = blindSalvo.act(g, who, blindSalvo.auto(g, who, random), { random });
      assert.ok(step, `${board.id}: the bot's move was refused`);
      assert.deepEqual(JSON.parse(JSON.stringify(g)), g, "the game survives being saved");
      for (const p of [0, 1]) {
        const view = blindSalvo.view(g, p), seen = blindSalvo.seen(g, step, p);
        noSecrets(board, g, p, view.match, view);
        noSecrets(board, g, p, seen.match, seen);
        if (!step.shot) continue;
        // the shooter learns that it was a hit, not which ship; a sinking only where the board tells
        const events = [...(step.p === p ? seen.shot.events : []), ...seen.then.flatMap((t) => (t.hits ?? []).filter((e) => e.sea !== p))];
        for (const e of events) { assert.ok(!("ship" in e), "which ship was hit"); if (board.rules.silent) assert.ok(!("sunk" in e), "a silent sinking"); }
        assert.ok(blindSalvo.pause(step) < 9000);
      }
      if (step.shot && before.match) assert.equal(step.p, before.match.turn);
    }
    const places = blindSalvo.over(g);
    assert.deepEqual([...places].sort(), [0, 1]);
    assert.ok(blindSalvo.view(g, 0).match.seas[1].places.every(Boolean), "after the game everything is shown");
  }
});

/** A shot at any square; the server says which are allowed. */
const shots = (v) => {
  const board = boardById(v.match.state.board);
  if (!v.fired) v.fired = 0;
  const n = board.w * board.h, all = Array.from({ length: n }, (_, k) => { const i = ((k + v.fired) * 7) % n; return { wid: "cannon", x: i % board.w, y: Math.floor(i / board.w), dir: 0 }; });
  v.fired++;
  return all;
};

test("two people place their fleets at the same time and play to the end", async () => {
  const at = await serve();
  const [a, b] = await startAll(await table(at, 2, { game: "blind-salvo", options: { board: "page" } }));
  const board = boardById("page"), { terrain } = a.match.state;
  assert.deepEqual(terrain, b.match.state.terrain, "the same sea for both");
  assert.deepEqual(a.match.turn, [0, 1]);
  const fleet = randomFleet(board, terrain), act = (v, move) => v.call("act", { n: v.match.n, move });
  // fleets that break the rules
  const on = (k, p) => fleet.map((x, i) => (i === k ? { ...x, ...p } : x));
  for (const bad of [null, [], fleet.slice(1), [...fleet, fleet[0]], on(0, { x: -1 }), on(0, { x: 7.5 }), on(0, { rot: 9 }), on(0, { x: "1" }), on(1, fleet[0]), on(2, { x: 7, y: 7 }), on(0, null)]) {
    if (Array.isArray(bad) && bad.length === fleet.length && bad.every((p) => p && Number.isInteger(p.x) && p.rot < 4) && fleetFits(board, terrain, bad)) continue;
    assert.equal((await act(a, { fleet: bad })).error, "illegal", JSON.stringify(bad));
  }
  assert.equal((await act(a, { wid: "cannon", x: 1, y: 1, dir: 0 })).error, "illegal", "no shot before both are ready");
  assert.ok((await act(a, { fleet })).ok);
  await until("both know that one is ready", () => a.match.n === 1 && b.match.n === 1);
  assert.deepEqual(b.steps[0].step, { placed: 0, match: null }, "and nothing about where the ships are");
  assert.equal((await act(a, { fleet })).error, "illegal", "a fleet is placed once");
  // sent before the other one's step arrived: refused as late, and then sent again
  assert.equal((await b.call("act", { n: 0, move: { fleet } })).error, "late");
  assert.ok((await act(b, { fleet })).ok);
  await until("the battle", () => a.match.n === 2 && b.match.n === 2);
  const [first, second] = mine(a) ? [a, b] : [b, a];
  for (const move of [{ wid: "nuke", x: 1, y: 1 }, { wid: "constructor", x: 1, y: 1 }, { wid: "cannon", x: 8, y: 0 }, { wid: "cannon", x: 0.5, y: 0 }, { wid: "torpedo", x: 0, y: 0, dir: 4 }, { wid: "torpedo", x: 0, y: 0 }, { fleet }, {}]) {
    assert.equal((await act(first, move)).error, "illegal", JSON.stringify(move));
  }
  assert.equal((await act(second, { wid: "cannon", x: 1, y: 1, dir: 0 })).error, "illegal", "not out of turn");
  await playOut([a, b], shots);
  const last = a.steps.at(-1).step;
  assert.equal(last.then.at(-1).t, "win");
  assert.deepEqual(a.match.over, last.then.at(-1).p === 0 ? [0, 1] : [1, 0]);
  const squares = last.match.seas.map((s) => board.fleet.flatMap((def, k) => shipCells(def, s.places[k])).length);
  assert.deepEqual(squares, [12, 12], "both fleets are shown at the end");
  // someone who comes back in the middle of the next game gets their own fleet and nothing of the other
  a.match = b.match = null;
  await startAll([a, b]);
  assert.ok((await act(a, { fleet: randomFleet(board, a.match.state.terrain) })).ok);
  await until("one is ready", () => b.match.n === 1);
  const again = await b.call("sync"), own = await a.call("sync");
  assert.deepEqual([again.match.state.fleets, again.match.state.placed, again.match.turn], [[null, null], [true, false], [1]]);
  assert.ok(own.match.state.fleets[0]);
});

test("a bot places the fleet and plays on for someone who has left", async () => {
  const at = await serve();
  const [a, b] = await startAll(await table(at, 2, { game: "blind-salvo", options: { board: "page" } }));
  assert.ok((await b.call("leave")).ok);
  await until("the bot has placed", () => a.match.n === 1);
  assert.ok((await a.call("act", { n: 1, move: { fleet: randomFleet(boardById("page"), a.match.state.terrain) } })).ok);
  await until("the battle", () => a.match.n >= 2);
  await playOut([a], shots);
  assert.equal(a.match.over.length, 2);
});
