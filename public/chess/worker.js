/*
 * The bots think here, off the page, so the board never stutters. Every job names the game by its moves:
 *   { id, type: 'move',   moves, bot, ms }   the bot's answer. ms caps the time (its clock may be short)
 *   { id, type: 'hint',   moves }            a strong move for the player
 *   { id, type: 'review', moves, ms }        judges every position of a finished game, one message per position
 */
/* global importScripts, Chess, ChessBook, ChessBots */
importScripts('engine.js', 'openings.js', 'bots.js');

const book = ChessBook.build(Chess);
let strong = false; // the hash table holds full-strength results

function setUp(moves) {
  Chess.load();
  for (const m of moves) Chess.make(m);
}

function reply(bot, plies, ms) {
  const play = ChessBots[bot].play;
  if (plies < play.book) {
    const m = book.move(Chess.key());
    if (m) return { move: m, score: null, book: true };
  }
  if (play.human) return Chess.human(play.human);
  const o = play.think;
  if (o.jitter && strong) Chess.fresh();
  strong = !o.jitter;
  return Chess.think({ ...o, ms: Math.min(o.ms || 1500, ms || 1e9) });
}

onmessage = (e) => {
  const { id, type, moves, bot, ms } = e.data;
  if (type === 'move') {
    setUp(moves);
    const r = reply(bot, moves.length, ms);
    postMessage({ id, move: r.move, score: r.score, book: !!r.book });
  } else if (type === 'hint') {
    setUp(moves);
    strong = true;
    const r = Chess.think({ ms: 700 });
    postMessage({ id, move: r.move, score: r.score });
  } else if (type === 'review') {
    Chess.fresh();
    strong = true;
    for (let i = 0; i <= moves.length; i++) {
      setUp(moves.slice(0, i));
      const white = !Chess.turn(), end = Chess.result(), known = !!book.move(Chess.key());
      let score, best = 0;
      if (end) score = end.winner < 0 ? 0 : end.winner ? -Chess.MATE : Chess.MATE;
      else {
        const r = Chess.think({ ms });
        score = white ? r.score : -r.score;
        best = r.move;
      }
      postMessage({ id, at: i, score, best, book: known, san: best ? Chess.san(best) : '' });
    }
    postMessage({ id, done: true });
  }
};
