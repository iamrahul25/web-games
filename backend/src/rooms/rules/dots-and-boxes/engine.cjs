// Copied by `npm run gen:games` from public/dots-and-boxes/engine.js: do not edit here.
/*
 * Dots and Boxes: the rules and the bots, with no drawing in it. Used by the page, and by scripts/check-dots-and-boxes.mjs in Node.
 *
 * A board is w by h boxes, so (w + 1) by (h + 1) dots. Every line between two dots is an edge with a number: first the
 * horizontal ones row by row, (h + 1) rows of w, then the vertical ones row by row, h rows of w + 1.
 *   line[e]  0 while the edge is free, otherwise the seat of the player who drew it plus one
 *   box[b]   -1 while the box is free, otherwise the seat of the player who closed it
 *   sides[b] how many of a box's four edges are drawn
 * Whoever closes a box (or two at once) keeps the turn. The player with the most boxes at the end wins.
 *
 * The bots come in four strengths. Easy plays like a child. Medium takes every box and never gives one away without
 * need. Hard also knows chains: it opens the smallest one first and keeps control with the double cross. Elite counts
 * what the end of the game will be like, solves it exactly when it is short, and plays the opening for control.
 */
(function (root) {
  'use strict';
  const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
  const SIZES = { small: 3, medium: 5, large: 7 };
  const STRENGTH = { easy: 0, medium: 1, hard: 2, elite: 3 };

  // ---------- the board ----------
  const shapes = new Map();
  /** The fixed shape of a w by h board: which edges close which boxes, and where each edge lies. */
  function shape(w, h) {
    const key = w + 'x' + h;
    if (shapes.has(key)) return shapes.get(key);
    const hs = (h + 1) * w, edges = hs + h * (w + 1);
    const boxEdges = [], edgeBoxes = Array.from({ length: edges }, () => []), at = [];
    const H = (r, c) => r * w + c, V = (r, c) => hs + r * (w + 1) + c;
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const b = r * w + c, es = [H(r, c), H(r + 1, c), V(r, c), V(r, c + 1)];
      boxEdges.push(es);
      for (const e of es) edgeBoxes[e].push(b);
    }
    // [column, row, horizontal?]: the dot at the start of the edge, and which way the edge runs
    for (let r = 0; r <= h; r++) for (let c = 0; c < w; c++) at[H(r, c)] = [c, r, true];
    for (let r = 0; r < h; r++) for (let c = 0; c <= w; c++) at[V(r, c)] = [c, r, false];
    const s = { w, h, edges, boxes: w * h, boxEdges, edgeBoxes, at };
    shapes.set(key, s);
    return s;
  }

  /** A new game. `seats` are the seats that play, in the order they take turns; `start` is the index of who goes first. */
  function fresh({ w = 5, h = w, seats = [0, 1], start = 0 } = {}) {
    const s = shape(w, h);
    return {
      w, h, seats: seats.slice(), turn: seats[((start % seats.length) + seats.length) % seats.length],
      line: new Array(s.edges).fill(0), box: new Array(s.boxes).fill(-1), sides: new Array(s.boxes).fill(0),
      score: [0, 0, 0, 0], best: [0, 0, 0, 0], run: 0, moves: 0, last: -1, over: false,
    };
  }
  const left = (g) => { let n = 0; for (const b of g.box) if (b < 0) n++; return n; };
  const free = (g) => { const out = []; for (let e = 0; e < g.line.length; e++) if (!g.line[e]) out.push(e); return out; };
  const nextSeat = (g, s) => g.seats[(g.seats.indexOf(s) + 1) % g.seats.length];
  const copy = (g) => Object.assign({}, g, { line: g.line.slice(), box: g.box.slice(), sides: g.sides.slice(), score: g.score.slice(), best: g.best.slice() });

  /** Draws an edge for the player whose turn it is. Returns the boxes it closed and whether the player goes again. */
  function play(g, e) {
    if (g.over || g.line[e]) throw new Error('that line is taken');
    const s = shape(g.w, g.h), seat = g.turn, got = [];
    g.line[e] = seat + 1;
    g.last = e;
    g.moves++;
    for (const b of s.edgeBoxes[e]) if (++g.sides[b] === 4) { g.box[b] = seat; got.push(b); }
    if (got.length) {
      g.score[seat] += got.length;
      g.run += got.length;
      g.best[seat] = Math.max(g.best[seat], g.run);
    } else {
      g.run = 0;
      g.turn = nextSeat(g, seat);
    }
    if (!left(g)) g.over = true;
    return { seat, got, again: got.length > 0 && !g.over, over: g.over };
  }
  /** After the game: the seats with the most boxes. More than one means a tie. */
  function winners(g) {
    const top = Math.max(...g.seats.map((s) => g.score[s]));
    return g.seats.filter((s) => g.score[s] === top);
  }
  /** Seats from first to last; equal scores keep their order. */
  const standings = (g) => g.seats.slice().sort((a, b) => g.score[b] - g.score[a]);
  /** Checks a saved game before it is trusted. */
  function valid(g) {
    try {
      if (!g || ![3, 4, 5, 6, 7].includes(g.w) || g.h !== g.w) return false;
      const s = shape(g.w, g.h);
      if (!Array.isArray(g.seats) || g.seats.length < 2 || g.seats.length > 4) return false;
      if (g.seats.some((x, i) => ![0, 1, 2, 3].includes(x) || g.seats.indexOf(x) !== i) || !g.seats.includes(g.turn)) return false;
      if (g.line.length !== s.edges || g.box.length !== s.boxes || g.sides.length !== s.boxes) return false;
      if (g.line.some((x) => !Number.isInteger(x) || x < 0 || x > 4)) return false;
      if (s.boxEdges.some((es, b) => es.filter((e) => g.line[e]).length !== g.sides[b])) return false;
      if (g.box.some((x, b) => (g.sides[b] === 4) !== (x >= 0) || (x >= 0 && !g.seats.includes(x)))) return false;
      const score = [0, 0, 0, 0];
      for (const x of g.box) if (x >= 0) score[x]++;
      return score.every((n, i) => n === g.score[i]) && g.over === !left(g);
    } catch (e) { return false; }
  }

  // ---------- reading the position ----------
  /** Edges that close a box. */
  function takers(g) {
    const s = shape(g.w, g.h), out = [];
    for (let e = 0; e < g.line.length; e++) if (!g.line[e] && s.edgeBoxes[e].some((b) => g.sides[b] === 3)) out.push(e);
    return out;
  }
  /** True when drawing this edge hands the next player a box: some box would then have three sides. */
  const gives = (g, e) => shape(g.w, g.h).edgeBoxes[e].some((b) => g.sides[b] === 2);
  const safeEdges = (g) => free(g).filter((e) => !gives(g, e));
  /** Takes every box there is to take, as the player to move. Returns how many. */
  function eatAll(g) {
    let n = 0;
    for (;;) {
      const t = takers(g);
      if (!t.length || g.over) return n;
      n += play(g, t[0]).got.length;
    }
  }
  /**
   * The chains and loops of boxes that have two sides drawn, joined by their free edges. `pure` means that nothing
   * else is left: every box is one of these. A chain ends at the edge of the board, a loop has no ends.
   */
  function parts(g) {
    const s = shape(g.w, g.h), seen = new Uint8Array(s.boxes), chains = [], loops = [];
    let pure = true;
    for (let b = 0; b < s.boxes; b++) if (g.box[b] < 0 && g.sides[b] !== 2) pure = false;
    for (let b = 0; b < s.boxes; b++) {
      if (seen[b] || g.box[b] >= 0 || g.sides[b] !== 2) continue;
      const boxes = [b];
      let ends = 0;
      seen[b] = 1;
      for (let i = 0; i < boxes.length; i++) {
        for (const e of s.boxEdges[boxes[i]]) {
          if (g.line[e]) continue;
          const n = s.edgeBoxes[e].find((x) => x !== boxes[i]);
          if (n === undefined) ends++;
          else if (!seen[n] && g.box[n] < 0 && g.sides[n] === 2) { seen[n] = 1; boxes.push(n); }
        }
      }
      (ends ? chains : loops).push({ n: boxes.length, boxes });
    }
    return { chains, loops, pure };
  }
  const sorted = (list) => list.map((x) => x.n).sort((a, b) => a - b);

  // ---------- the end of the game, worked out exactly ----------
  /**
   * When nothing but chains and loops are left and the player to move has to open one, this is the best margin (his
   * boxes minus the other player's) he can still reach. Whoever gets a chain may take all of it and move on, or take
   * all but two boxes, give those two back and keep control. A loop can be given back as four. A chain of one or two
   * boxes is handed out so that it can't be refused (a two in the middle). Memoised on the sorted lists.
   */
  const memo = new Map();
  function endgame(chains, loops) {
    const key = chains.join(',') + '|' + loops.join(',');
    if (memo.has(key)) return memo.get(key);
    let best = chains.length || loops.length ? -Infinity : 0;
    const without = (list, i) => list.filter((_, k) => k !== i);
    chains.forEach((n, i) => {
      if (i && chains[i - 1] === n) return;
      const rest = endgame(without(chains, i), loops);
      best = Math.max(best, -(n < 3 ? n + rest : Math.max(n + rest, n - 4 - rest)));
    });
    loops.forEach((n, i) => {
      if (i && loops[i - 1] === n) return;
      const rest = endgame(chains, without(loops, i));
      best = Math.max(best, -Math.max(n + rest, n - 8 - rest));
    });
    memo.set(key, best);
    return best;
  }
  const worth = (p) => endgame(sorted(p.chains), sorted(p.loops));
  /** How far `me` is ahead of the best of the others. */
  const lead = (g, me) => g.score[me] - Math.max(...g.seats.filter((s) => s !== me).map((s) => g.score[s]));

  // ---------- the bots ----------
  /** How many boxes the next player could eat if this edge were drawn. */
  function cost(g, e) {
    const c = copy(g);
    if (play(c, e).got.length) return 0;
    return eatAll(c);
  }
  /** Among edges that all give something away, one that gives the least. */
  function cheapest(g, list, rand) {
    let best = [], low = Infinity;
    for (const e of list) {
      const n = cost(g, e);
      if (n < low) { low = n; best = [e]; } else if (n === low) best.push(e);
    }
    return best[Math.floor(rand() * best.length)];
  }
  const pick = (list, rand) => list[Math.floor(rand() * list.length)];

  /** How many boxes an edge starts to eat in a row, following the chain from box to box. */
  function runLength(g, e) {
    const s = shape(g.w, g.h), c = copy(g);
    let n = 0, cur = e;
    while (cur !== undefined) {
      n += play(c, cur).got.length;
      const near = new Set(s.edgeBoxes[cur].flatMap((b) => s.boxEdges[b]));
      cur = takers(c).find((x) => near.has(x));
    }
    return n;
  }
  /**
   * At the end of a chain, two boxes are left (or four at the end of a loop). If it is worth more to keep control than
   * to take them, there is an edge that hands them back as a pair (as two pairs): returns it, or -1.
   */
  function decline(g, t) {
    const s = shape(g.w, g.h);
    const sees = (e) => s.edgeBoxes[e].filter((b) => g.sides[b] === 3);
    let edge = -1, size = 0;
    if (t.length === 1 && sees(t[0]).length === 1) {
      // X has three sides and its free edge leads to Y; the far edge of Y leaves a pair
      const x = sees(t[0])[0], y = s.edgeBoxes[t[0]].find((b) => b !== x);
      if (y !== undefined && g.sides[y] === 2) { edge = s.boxEdges[y].find((e) => !g.line[e] && e !== t[0]); size = 2; }
    } else if (t.length === 2 && sees(t[0]).length === 1 && sees(t[1]).length === 1) {
      // X1 - Y1 - Y2 - X2: the edge between Y1 and Y2 leaves two pairs
      const y1 = s.edgeBoxes[t[0]].find((b) => g.sides[b] === 2), y2 = s.edgeBoxes[t[1]].find((b) => g.sides[b] === 2);
      if (y1 !== undefined && y2 !== undefined && y1 !== y2) {
        const m = s.boxEdges[y1].find((e) => !g.line[e] && e !== t[0] && s.edgeBoxes[e].includes(y2));
        if (m !== undefined) { edge = m; size = 4; }
      }
    }
    if (edge < 0) return -1;
    const c = copy(g);
    if (eatAll(c) !== size || c.over) return -1;
    const rest = parts(c);
    if (!rest.pure || !(rest.chains.length || rest.loops.length)) return -1;
    // taking them is worth size + v, handing them back is worth -size - v
    return worth(rest) < -size ? edge : -1;
  }
  /** Boxes to take. Take them, the shortest run first so that a pair is left for last, unless control is worth more. */
  function harvest(g, level) {
    const t = takers(g);
    // keeping control by handing boxes back is a trick of two players: with more, the boxes go to whoever sits next
    if ((level === 'hard' || level === 'elite') && g.seats.length === 2) {
      const d = decline(g, t);
      if (d >= 0) return d;
    }
    let best = t[0], low = Infinity;
    for (const e of t) {
      const n = runLength(g, e);
      if (n < low) { low = n; best = e; }
    }
    return best;
  }
  /**
   * Nothing is safe any more: open the chain or loop that the exact count says is best, a pair of boxes in the middle.
   * Where the rest of the board isn't only chains and loops, give away as little as possible.
   */
  function open(g, rand) {
    const p = parts(g);
    if (!p.pure || g.seats.length > 2) return cheapest(g, free(g), rand);
    const s = shape(g.w, g.h);
    let best = null, high = -Infinity;
    const tryPart = (key, k, part) => {
      const r = worth({ chains: p.chains.filter((_, i) => key !== 'c' || i !== k), loops: p.loops.filter((_, i) => key !== 'l' || i !== k) }), n = part.n;
      const v = -(key === 'l' ? Math.max(n + r, n - 8 - r) : n < 3 ? n + r : Math.max(n + r, n - 4 - r)) + rand() * 0.01;
      if (v > high) { high = v; best = { part, key }; }
    };
    p.chains.forEach((c, k) => tryPart('c', k, c));
    p.loops.forEach((l, k) => tryPart('l', k, l));
    const { part, key } = best;
    const edges = part.boxes.flatMap((b) => s.boxEdges[b]).filter((e, i, a) => !g.line[e] && a.indexOf(e) === i);
    if (key === 'c' && part.n === 2) return edges.find((e) => s.edgeBoxes[e].length === 2) ?? edges[0]; // the edge between the two
    if (key === 'c' && part.n >= 3) return edges.find((e) => s.edgeBoxes[e].length === 1) ?? edges[0]; // an end
    return edges[0];
  }

  // ---------- Elite ----------
  const GIVE_UP = {};
  /**
   * When few edges are left the game can be solved exactly, for two players: the best edge, or null if it takes too long.
   * The free edges are numbered in a bit mask, which is the key of the positions already worked out.
   */
  function solve(g, rand, cap = 60000) {
    const s = shape(g.w, g.h), L = Uint8Array.from(g.line, (x) => (x ? 1 : 0)), S = Uint8Array.from(g.sides), seen = new Map();
    const bit = new Map();
    free(g).forEach((e, i) => bit.set(e, 1 << i));
    let nodes = 0, mask = (1 << bit.size) - 1;
    const order = () => {
      const a = [], b = [], c = [];
      for (let e = 0; e < L.length; e++) {
        if (L[e]) continue;
        let close = false, hand = false;
        for (const x of s.edgeBoxes[e]) { if (S[x] === 3) close = true; else if (S[x] === 2) hand = true; }
        (close ? a : hand ? c : b).push(e);
      }
      return a.concat(b, c);
    };
    const put = (e) => { let n = 0; L[e] = 1; mask ^= bit.get(e); for (const b of s.edgeBoxes[e]) if (++S[b] === 4) n++; return n; };
    const take = (e) => { L[e] = 0; mask ^= bit.get(e); for (const b of s.edgeBoxes[e]) S[b]--; };
    /** The margin of the player who is to move. */
    const value = (rem) => {
      if (!rem) return 0;
      if (seen.has(mask)) return seen.get(mask);
      if (++nodes > cap) throw GIVE_UP;
      let best = -Infinity;
      for (const e of order()) {
        const n = put(e), v = n ? n + value(rem - n) : -value(rem);
        take(e);
        if (v > best) best = v;
      }
      seen.set(mask, best);
      return best;
    };
    try {
      const rem = left(g);
      let best = [], high = -Infinity;
      for (const e of order()) {
        const n = put(e), v = n ? n + value(rem - n) : -value(rem);
        take(e);
        if (v > high) { high = v; best = [e]; } else if (v === high) best.push(e);
      }
      return pick(best, rand);
    } catch (err) {
      if (err === GIVE_UP) return null;
      throw err;
    }
  }
  /**
   * One imagined game: from this position both sides draw safe edges at random until none is left, and then the chains
   * and loops that are left decide it. Returns how far `me` ends up ahead. `at` is the index of the player to move.
   */
  function rollout(g, me, at, rand) {
    const s = shape(g.w, g.h), L = Uint8Array.from(g.line, (x) => (x ? 1 : 0)), S = Uint8Array.from(g.sides), safe = [];
    let k = at;
    for (;;) {
      safe.length = 0;
      for (let e = 0; e < L.length; e++) if (!L[e] && s.edgeBoxes[e].every((b) => S[b] < 2)) safe.push(e);
      if (!safe.length) break;
      const e = safe[Math.floor(rand() * safe.length)];
      L[e] = 1;
      for (const b of s.edgeBoxes[e]) S[b]++;
      k++;
    }
    const p = parts({ w: g.w, h: g.h, line: L, box: g.box, sides: S });
    return lead(g, me) + (g.seats[k % g.seats.length] === me ? 1 : -1) * worth(p);
  }
  /** Chooses among safe edges by how the game tends to turn out: who will have to open the first chain. */
  function control(g, safe, rand) {
    const me = g.turn, many = safe.length > 24 ? 10 : 24;
    const list = safe.length > 14 ? safe.slice().sort(() => rand() - 0.5).slice(0, 14) : safe;
    const at = g.seats.indexOf(me) + 1;
    let best = [], high = -Infinity;
    for (const e of list) {
      const c = copy(g);
      play(c, e);
      let sum = 0;
      for (let i = 0; i < many; i++) sum += rollout(c, me, at, rand);
      const v = sum / many;
      if (v > high + 1e-9) { high = v; best = [e]; } else if (Math.abs(v - high) <= 1e-9) best.push(e);
    }
    return pick(best, rand);
  }

  /** The next move of a bot at this level: the number of an edge, or -1 if none is left. */
  function think(g, level, rand = Math.random) {
    const all = free(g);
    if (!all.length) return -1;
    if (level === 'easy') {
      // Plays like a child: sees a box about half of the time and doesn't mind giving boxes away
      const take = takers(g), safe = all.filter((e) => !gives(g, e));
      if (take.length && rand() < 0.55) return pick(take, rand);
      if (safe.length && rand() < 0.65) return pick(safe, rand);
      return pick(all, rand);
    }
    if (takers(g).length) return harvest(g, level);
    const safe = all.filter((e) => !gives(g, e));
    if (level === 'medium') return safe.length ? pick(safe, rand) : cheapest(g, all, rand);
    if (level === 'elite') {
      if (g.seats.length === 2 && all.length <= 15) {
        const e = solve(g, rand);
        if (e !== null) return e;
      }
      if (safe.length > 1) return control(g, safe, rand);
    }
    return safe.length ? pick(safe, rand) : open(g, rand);
  }

  const api = { LEVELS, SIZES, STRENGTH, shape, fresh, left, free, play, winners, standings, valid, gives, safeEdges, takers, parts, endgame, copy, think, nextSeat, solve, lead };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DotsEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
