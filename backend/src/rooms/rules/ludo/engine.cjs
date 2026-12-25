// Copied by `npm run gen:games` from public/ludo/engine.js: do not edit here.
/*
 * Ludo: the rules and the bots, with no drawing in it. Used by the page, and by scripts/check-ludo.mjs in Node.
 *
 * The four seats go clockwise: 0 bottom left, 1 top left, 2 top right, 3 bottom right. A token's place is the number
 * of steps it has made: -1 in the yard, 0 on its start square, 1 to 50 round the loop, 51 to 55 in its own home
 * column, 56 home.
 */
(function (root) {
  'use strict';
  const YARD = -1, LAST = 50, HOME = 56, LOOP = 52, SEATS = 4, TOKENS = 4;
  const LEVELS = ['easy', 'normal', 'hard'];

  // ---------- the board ----------
  /** The loop of 52 squares as [column, row] on a 15 by 15 grid, from seat 0's start square, clockwise. */
  const RING = [];
  const walk = (x, y, dx, dy, n) => { for (let i = 0; i < n; i++) RING.push([x + dx * i, y + dy * i]); };
  walk(6, 13, 0, -1, 5); walk(5, 8, -1, 0, 6); walk(0, 7, 0, -1, 1);
  walk(0, 6, 1, 0, 6); walk(6, 5, 0, -1, 6); walk(7, 0, 1, 0, 1);
  walk(8, 0, 0, 1, 6); walk(9, 6, 1, 0, 6); walk(14, 7, 0, 1, 1);
  walk(14, 8, -1, 0, 6); walk(8, 9, 0, 1, 6); walk(7, 14, -1, 0, 1); walk(6, 14, 0, -1, 1);
  const COLUMN = [[7, 14, 0, -1], [0, 7, 1, 0], [7, 0, 0, 1], [14, 7, -1, 0]];
  /** The square of the loop a token stands on, 0 to 51, or -1 when it is in the yard, its home column or home. */
  const square = (seat, p) => (p < 0 || p > LAST ? -1 : (seat * 13 + p) % LOOP);
  /** Nobody is captured on the four start squares and the four squares with a star. */
  const isSafe = (sq) => sq % 13 === 0 || sq % 13 === 8;
  /** Column and row of a place on the board. Home is the middle square. */
  function cell(seat, p) {
    if (p <= LAST) return RING[square(seat, p)];
    const [x, y, dx, dy] = COLUMN[seat], n = p - LAST;
    return [x + dx * n, y + dy * n];
  }

  // ---------- the dice ----------
  /** One to six, all equally likely. Every roll in the game, for people and bots, comes from here. */
  function dice() {
    const c = root.crypto, a = new Uint32Array(1);
    if (!c?.getRandomValues) return 1 + Math.floor(Math.random() * 6);
    do c.getRandomValues(a); while (a[0] >= 4294967292); // the largest multiple of 6: without this, 1 to 4 would come up a hair more often
    return 1 + (a[0] % 6);
  }

  // ---------- a game ----------
  /**
   * A new game. `seats` are the seats in use. quick: every player starts with one token out, and two tokens home are
   * enough to finish.
   */
  function fresh({ seats, quick = false, turn }) {
    return {
      quick, goal: quick ? 2 : TOKENS,
      tokens: Array.from({ length: SEATS }, (_, s) => (seats.includes(s) ? Array.from({ length: TOKENS }, (_, i) => (quick && i === 0 ? 0 : YARD)) : null)),
      turn: turn ?? seats[Math.floor(Math.random() * seats.length)],
      die: 0, // the roll that has to be played, 0 before rolling
      sixes: 0, // sixes in a row in this turn
      places: [], // seats in the order they finished
      over: false,
      rolls: Array.from({ length: SEATS }, () => [0, 0, 0, 0, 0, 0]),
      hits: [0, 0, 0, 0],
    };
  }
  const homeCount = (g, s) => g.tokens[s].filter((p) => p === HOME).length;
  const playing = (g) => g.tokens.map((t, s) => s).filter((s) => g.tokens[s] && !g.places.includes(s));
  const target = (p, die) => (p === YARD ? (die === 6 ? 0 : null) : p + die <= HOME ? p + die : null);

  /** The tokens that can move with this roll. */
  function options(g) {
    if (!g.die) return [];
    return g.tokens[g.turn].map((p, i) => i).filter((i) => g.tokens[g.turn][i] !== HOME && target(g.tokens[g.turn][i], g.die) !== null);
  }
  /** Options that differ from each other: two tokens on the same place make the same move. */
  function choices(g) {
    const t = g.tokens[g.turn];
    return options(g).filter((i, k, all) => all.findIndex((j) => t[j] === t[i]) === k);
  }
  /** Opponents' tokens that would be sent back if a token of `seat` stood on place `p`: [seat, token][]. */
  function hitsAt(g, seat, p) {
    const sq = square(seat, p), out = [];
    if (sq < 0 || isSafe(sq)) return out;
    g.tokens.forEach((t, s) => { if (t && s !== seat) t.forEach((q, i) => { if (square(s, q) === sq) out.push([s, i]); }); });
    return out;
  }
  function pass(g) {
    g.die = 0;
    g.sixes = 0;
    do g.turn = (g.turn + 1) % SEATS; while (!g.tokens[g.turn] || g.places.includes(g.turn));
  }
  /**
   * Rolls for the player whose turn it is. Returns { die, seat, burnt, stuck }. burnt: the third six in a row, the turn
   * is lost. stuck: no token can move, so the turn passes (or, after a six, the player rolls again).
   */
  function roll(g, throwDie = dice) {
    if (g.die || g.over) return null;
    const seat = g.turn, die = throwDie();
    g.rolls[seat][die - 1]++;
    g.die = die;
    g.sixes = die === 6 ? g.sixes + 1 : 0;
    const out = { die, seat, burnt: g.sixes === 3, stuck: false };
    if (out.burnt) pass(g);
    else if (!options(g).length) {
      out.stuck = true;
      if (die === 6) g.die = 0;
      else pass(g);
    }
    return out;
  }
  /**
   * Moves a token with the roll on the table. Returns what happened: { seat, token, from, to, hits, home, finished,
   * again }. again: the player rolls once more, after a six, a capture or a token reaching home.
   */
  function move(g, token) {
    if (!options(g).includes(token)) return null;
    const seat = g.turn, t = g.tokens[seat], from = t[token], to = target(from, g.die), hits = hitsAt(g, seat, to);
    t[token] = to;
    for (const [s, i] of hits) g.tokens[s][i] = YARD;
    g.hits[seat] += hits.length;
    const home = to === HOME, finished = home && homeCount(g, seat) >= g.goal;
    const again = !finished && (g.die === 6 || hits.length > 0 || home);
    g.die = 0;
    if (finished) {
      g.places.push(seat);
      if (playing(g).length < 2) settle(g);
    }
    if (!g.over && !again) pass(g);
    return { seat, token, from, to, hits, home, finished, again };
  }
  /** How far a player has come, for ranking those who did not finish. */
  const progress = (g, s) => g.tokens[s].reduce((sum, p) => sum + p + 1, 0);
  /** Ends the game: whoever is still playing is placed by how far they have come. */
  function settle(g) {
    g.places.push(...playing(g).sort((a, b) => homeCount(g, b) - homeCount(g, a) || progress(g, b) - progress(g, a)));
    g.die = 0;
    g.over = true;
  }
  /** Whether a saved game can be carried on with. */
  function valid(g) {
    try {
      const inUse = g.tokens.map((t, s) => s).filter((s) => g.tokens[s]);
      return !g.over && g.tokens.length === SEATS && inUse.length >= 2 && inUse.includes(g.turn) && !g.places.includes(g.turn) && [2, 4].includes(g.goal)
        && inUse.every((s) => g.tokens[s].length === TOKENS && g.tokens[s].every((p) => Number.isInteger(p) && p >= YARD && p <= HOME))
        && Number.isInteger(g.die) && g.die >= 0 && g.die <= 6 && (!g.die || options(g).length > 0)
        && g.rolls.length === SEATS && g.hits.length === SEATS && g.sixes >= 0 && g.sixes < 3;
    } catch (e) { return false; }
  }

  // ---------- the bots ----------
  // They see the board and the roll on the table, like everyone else, and never what comes next.
  /** The chance that a token `gap` squares behind lands exactly here in one turn: one roll, or a six and another. */
  const REACH = [0, 1, 1, 1, 1, 1, 1, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6].map((v) => v / 6);
  /** How likely a token of `seat` on place `p` is captured before its next move. */
  function danger(g, seat, p) {
    const sq = square(seat, p);
    if (sq < 0 || isSafe(sq)) return 0;
    let free = 1;
    for (const s of playing(g)) {
      if (s === seat) continue;
      let hit = 0, waiting = 0;
      const seen = new Set();
      for (const q of g.tokens[s]) {
        if (q === YARD) { waiting = 1; continue; }
        if (q > LAST || seen.has(q)) continue;
        seen.add(q);
        const gap = (sq - square(s, q) + LOOP) % LOOP;
        if (gap > 0 && gap < REACH.length && q + gap <= LAST) hit += REACH[gap];
      }
      // a token in the yard comes out with a six and rolls again
      const fromStart = (sq - s * 13 + LOOP) % LOOP;
      if (waiting && fromStart > 0 && fromStart <= 6) hit += 1 / 36;
      free *= 1 - Math.min(0.95, hit);
    }
    return 1 - free;
  }
  /** Squares ahead where an opponent could be captured next time, weighted by what it would cost them. */
  function hunt(g, seat, p) {
    if (p < 0 || p > LAST) return 0;
    let sum = 0;
    const sq = square(seat, p);
    for (const s of playing(g)) {
      if (s === seat) continue;
      for (const q of g.tokens[s]) {
        const there = square(s, q);
        if (there < 0 || isSafe(there)) continue;
        const gap = (there - sq + LOOP) % LOOP;
        if (gap > 0 && gap < REACH.length && p + gap <= LAST) sum += REACH[gap] * (q + 8);
      }
    }
    return sum;
  }
  /** What the board is worth to `seat`: steps made, less what may be lost, plus what may be won. */
  function worth(g, seat) {
    const t = g.tokens[seat], done = t.filter((p) => p === HOME).length;
    let v = 0, best = t.slice().sort((a, b) => b - a).slice(0, g.goal);
    for (const p of t) {
      const counts = best.includes(p);
      if (p === YARD) continue;
      if (counts) best.splice(best.indexOf(p), 1);
      const value = p + 13; // what it costs to lose it: the steps, and waiting for a six
      v += counts ? value + 4 : 6 + p * 0.1;
      if (p === HOME) { v += 9; continue; }
      if (p > LAST) { v += 5; continue; }
      const sq = square(seat, p);
      if (isSafe(sq)) v += 3;
      v -= danger(g, seat, p) * value * 1.1;
      v += hunt(g, seat, p) * 0.5;
    }
    if (done >= g.goal) v += 1000;
    return v;
  }
  /** The board after a move, for thinking only. */
  function tryMove(g, token) {
    const n = { ...g, tokens: g.tokens.map((t) => t && t.slice()), rolls: [], places: g.places.slice() };
    const seat = g.turn, to = target(n.tokens[seat][token], g.die), hits = hitsAt(g, seat, to);
    n.tokens[seat][token] = to;
    let gain = 0;
    for (const [s, i] of hits) {
      const lost = g.tokens[s][i];
      // whoever is closest to winning is worth stopping most
      gain += (lost + 13) * (0.75 + homeCount(g, s) * 0.12 + progress(g, s) / 700);
      n.tokens[s][i] = YARD;
    }
    return { n, gain, again: g.die === 6 || hits.length > 0 || to === HOME };
  }
  function think(g, level, rand = Math.random) {
    const all = choices(g);
    if (all.length < 2) return all[0];
    const pick = (list) => list[Math.floor(rand() * list.length)];
    const t = g.tokens[g.turn], seat = g.turn;
    if (level === 'easy') {
      // Plays like a child: loves bringing tokens out, otherwise moves any of them and sees a capture only now and then.
      const out = all.find((i) => t[i] === YARD), hit = all.find((i) => hitsAt(g, seat, target(t[i], g.die)).length);
      if (hit !== undefined && rand() < 0.5) return hit;
      return out !== undefined && rand() < 0.6 ? out : pick(all);
    }
    const score = level === 'normal'
      // Takes what is in front of it: captures, safe squares and tokens home. It doesn't look at who stands behind.
      ? (i) => {
        const to = target(t[i], g.die), sq = square(seat, to), was = square(seat, t[i]);
        return (hitsAt(g, seat, to).length ? 60 : 0) + (to === HOME ? 45 : 0) + (t[i] === YARD ? 40 : 0)
          + (to > LAST && t[i] <= LAST ? 18 : 0) + (sq >= 0 && isSafe(sq) ? 14 : 0) - (was >= 0 && isSafe(was) ? 9 : 0)
          + (t[i] > LAST ? -14 : to * 0.1) + rand() * 16;
      }
      : (i) => { const { n, gain, again } = tryMove(g, i); return worth(n, seat) + gain + (again ? 8 : 0) + rand() * 0.01; };
    return all.map((i) => [score(i), i]).sort((a, b) => b[0] - a[0])[0][1];
  }

  const api = { YARD, LAST, HOME, LOOP, SEATS, TOKENS, LEVELS, RING, square, isSafe, cell, dice, fresh, options, choices, hitsAt, target, roll, move, settle, progress, homeCount, playing, valid, danger, think };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LudoEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
