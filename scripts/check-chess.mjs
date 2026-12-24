// Checks the Chess game: the rules (move counts of known positions, special moves, draws), the opening book, the
// engine's tactics and the bot list.
//   node scripts/check-chess.mjs
//   node scripts/check-chess.mjs --ladder [games]   also lets neighbouring bots play each other (several minutes)
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const require = createRequire(import.meta.url);
const E = require("../public/chess/engine.js");
const BOTS = require("../public/chess/bots.js");
const book = require("../public/chess/openings.js").build(E);
const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

// ---------- the ladder ----------
/** One game between two ways of playing, from a random book position. Returns White's points. */
function game(white, black) {
  E.load();
  E.fresh();
  for (let i = 0; i < 6; i++) { const m = book.move(E.key()); if (!m) break; E.make(m); }
  for (let i = 0; i < 300; i++) {
    const end = E.result();
    if (end) return end.winner < 0 ? 0.5 : 1 - end.winner;
    const play = E.turn() ? black : white;
    E.make((play.human ? E.human(play.human) : E.think(play.think)).move);
  }
  return 0.5;
}
if (!isMainThread) {
  const { a, b, games, first } = workerData;
  for (let i = 0; i < games; i++) parentPort.postMessage((i + first) % 2 ? 1 - game(b, a) : game(a, b));
} else {
  check();
  const at = process.argv.indexOf("--ladder");
  if (at > 0) await ladder(Number(process.argv[at + 1]) || 120);
}

async function ladder(games) {
  const threads = Math.max(1, availableParallelism() - 1);
  for (let i = 1; i < BOTS.length; i++) {
    const plays = [BOTS[i].play, BOTS[i - 1].play];
    const points = [];
    await Promise.all(Array.from({ length: threads }, (_, t) => new Promise((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { a: plays[0], b: plays[1], games: Math.ceil(games / threads), first: t } });
      w.on("message", (p) => points.push(p));
      w.on("error", fail);
      w.on("exit", done);
    })));
    const share = points.reduce((s, p) => s + p, 0) / points.length;
    const gap = Math.round(-400 * Math.log10(1 / Math.min(0.998, Math.max(0.002, share)) - 1));
    console.log(`${BOTS[i].name} (${BOTS[i].rating}) scores ${(share * 100).toFixed(0)}% against ${BOTS[i - 1].name} (${BOTS[i - 1].rating}) in ${points.length} games: +${gap}, listed +${BOTS[i].rating - BOTS[i - 1].rating}`);
  }
}

// ---------- the checks ----------
function check() {
  // how many positions can be reached, from chessprogramming.org/Perft_Results
  const COUNTS = [
    [E.START, 4, 197281],
    ["r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", 3, 97862],
    ["8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", 5, 674624],
    ["r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", 4, 422333],
    ["rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", 3, 62379],
  ];
  for (const [fen, depth, n] of COUNTS) {
    E.load(fen);
    const before = E.sums();
    assert.equal(E.perft(depth), n, fen);
    assert.deepEqual(E.sums(), before, "taking moves back restores the position");
    assert.equal(E.fen(), fen);
  }

  // the running sums always match a position loaded from scratch, over random games
  for (let g = 0; g < 60; g++) {
    E.load();
    const played = [];
    while (!E.result() && played.length < 200) {
      const all = E.legal(), m = all[(Math.random() * all.length) | 0], text = E.san(m);
      assert.equal(E.fromSan(text), m, `${text} reads back`);
      assert.equal(E.fromUci(E.uci(m)), m);
      E.make(m);
      played.push(m);
      const sums = E.sums(), fen = E.fen();
      if (played.length % 20 === 0) {
        E.load(fen);
        assert.deepEqual(E.sums(), sums, fen);
        E.load();
        for (const x of played) E.make(x);
        assert.deepEqual(E.sums(), sums, "replayed");
      }
    }
  }

  // names of moves and ends of games
  const says = (fen, uci, san) => { E.load(fen); assert.equal(E.san(E.fromUci(uci)), san); };
  says("6k1/8/8/8/8/8/8/R3K2R w KQ - 0 1", "e1g1", "O-O");
  says("k7/8/8/8/3N3N/8/8/4K3 w - - 0 1", "d4f5", "Ndf5");
  says("7k/8/8/R7/8/8/8/R3K3 w - - 0 1", "a1a3", "R1a3");
  says("7k/P7/8/8/8/8/8/K7 w - - 0 1", "a7a8q", "a8=Q+");
  says("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "e5d6", "exd6");
  const ends = (fen, why, winner = -1) => { E.load(fen); assert.deepEqual(E.result(), why && { why, winner }, fen); };
  ends("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3", "mate", 1);
  ends("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", "stalemate");
  ends("7k/8/6K1/8/8/8/8/5N2 b - - 0 1", "material");
  ends("7k/8/6K1/8/8/8/8/5R2 b - - 100 90", "fifty");
  ends("7k/8/6K1/8/8/8/7P/8 b - - 0 1", null);
  E.load();
  for (const u of ["g1f3", "g8f6", "f3g1", "f6g8", "g1f3", "g8f6", "f3g1"]) E.make(E.fromUci(u));
  assert.equal(E.result(), null);
  E.make(E.fromUci("f6g8"));
  assert.equal(E.result().why, "threefold");

  // the engine finds the point
  const FIND = [
    ["2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB4P/R4RK1 w - - 0 1", "Qg6"],
    ["5rk1/1ppb3p/p1pb4/6q1/3P1p1r/2P1R2P/PP1BQ1P1/5RKN w - - 0 1", "Rg3"],
    ["r1bq2rk/pp3pbp/2p1p1pQ/7P/3P4/2PB1N2/PP3PPR/2KR4 w - - 0 1", "Qxh7+"],
    ["rnbqkb1r/pppp1ppp/8/4P3/6n1/7P/PPPNPPP1/R1BQKBNR b KQkq - 0 1", "Ne3"],
    ["2br2k1/2q3rn/p2NppQ1/2p1P3/Pp5R/4P3/1P3PPP/3R2K1 w - - 0 1", "Rxh7"],
    ["1R6/1brk2p1/4p2p/p1P1Pp2/P7/6P1/1P4P1/2R3K1 w - - 0 1", "Rxb7"],
  ];
  for (const [fen, san] of FIND) {
    E.load(fen);
    E.fresh();
    assert.equal(E.san(E.think({ nodes: 600000 }).move), san, fen);
    assert.equal(E.fen(), fen, "thinking leaves the board as it was");
  }
  E.load("8/8/8/4k3/8/8/8/K6R w - - 0 1");
  let n = 0;
  while (!E.result()) { E.make(E.think({ nodes: 40000 }).move); n++; }
  assert.equal(E.result().why, "mate", `king and rook give mate (${n} half moves)`);

  // the bots
  assert.ok(BOTS.every((b, i) => !i || b.rating > BOTS[i - 1].rating), "weakest first");
  assert.ok(BOTS.at(-1).rating >= 2400);
  for (const b of BOTS) {
    assert.ok(existsSync(path(`public/chess/art/${b.id}.svg`)), `art/${b.id}.svg is missing`);
    E.load();
    assert.ok(b.play.human ? E.human(b.play.human) : E.think({ ...b.play.think, ms: 100 }), `${b.name} moves`);
  }
  const listed = (file, find) => Number(readFileSync(path(file), "utf8").match(find)?.[1]);
  assert.equal(listed("src/games/entries/chess.ts", /slug: "chess"[\s\S]*?levels: (\d+)/), BOTS.length, "levels in src/games/entries/chess.ts");
  assert.equal(listed("backend/src/games.js", /\bchess: (\d+)/), BOTS.length, "levels in backend/src/games.js");
  console.log(`Chess: ${BOTS.length} bots from ${BOTS[0].rating} to ${BOTS.at(-1).rating}, ${book.lines} openings. All checks passed.`);
}
