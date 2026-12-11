/*
 * Ringlet engine: rules, the release cascade and a beam-search solver. No DOM, so the game and the level generator
 * (scripts/gen-ringlet.mjs) share it.
 *
 * Pieces sit on a square lattice. Each piece has a ring body (`arc`: which of its four sides the ring covers) and
 * clasps (`clasp`: short arms that stick out of some sides toward the neighbouring cell). Sides: 0 up, 1 right,
 * 2 down, 3 left, as 4-bit masks. A tap turns a piece a quarter turn (clockwise, or anticlockwise for a "rev" piece)
 * and its clasps turn with it.
 *
 * Lock: piece A has a clasp on side d, the neighbour B on that side is still on the board and B's ring covers the
 * side facing A. Then A and B are locked together. A piece with no lock in or out floats free and leaves the board;
 * that can free more pieces, so releases cascade in waves. Clear the board within the move limit.
 *
 * Piece flags: b bolted (cannot turn), f frozen (the first tap breaks the ice), r turns anticlockwise,
 *              t<digit> twin group (tapping one turns every twin of the group still on the board).
 * Level piece: [row, col, arc, clasp, rot, flags, item]  (item: index into the level's items, or -1)
 */
(function () {
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  const rotMask = (m, r) => { r &= 3; return ((m << r) | (m >> (4 - r))) & 15; };
  const opp = (s) => (s + 2) & 3;

  function parse(level) {
    const P = level.pieces.map((p, i) => {
      const f = p[5] || '';
      const t = /t(\d)/.exec(f);
      return { i, r: p[0], c: p[1], arc: p[2], clasp: p[3], rot0: p[4] & 3, bolt: f.includes('b'), ice0: f.includes('f'),
        rev: f.includes('r'), twin: t ? +t[1] : -1, item: p[6] ?? -1 };
    });
    let W = 0, H = 0;
    for (const p of P) { W = Math.max(W, p.c + 1); H = Math.max(H, p.r + 1); }
    const at = new Map(P.map((p) => [p.r * 64 + p.c, p.i]));
    const nb = P.map((p) => [0, 1, 2, 3].map((d) => { const j = at.get((p.r + DR[d]) * 64 + p.c + DC[d]); return j === undefined ? -1 : j; }));
    const twins = {};
    for (const p of P) if (p.twin >= 0) (twins[p.twin] ||= []).push(p.i);
    return { P, W, H, n: P.length, nb, twins, items: level.items || [], par: level.par, limit: level.limit };
  }

  function init(G) {
    return { rot: G.P.map((p) => p.rot0), alive: G.P.map(() => 1), ice: G.P.map((p) => (p.ice0 ? 1 : 0)), moves: 0 };
  }
  const clone = (s) => ({ rot: s.rot.slice(), alive: s.alive.slice(), ice: s.ice.slice(), moves: s.moves });
  const arcOf = (G, s, i) => rotMask(G.P[i].arc, s.rot[i]);
  const claspOf = (G, s, i) => rotMask(G.P[i].clasp, s.rot[i]);

  /** Every lock on the board: [from, to, side] (from's clasp on `side` hooks to's ring). */
  function locks(G, s) {
    const out = [];
    for (let i = 0; i < G.n; i++) {
      if (!s.alive[i]) continue;
      const cm = claspOf(G, s, i);
      if (!cm) continue;
      for (let d = 0; d < 4; d++) {
        if (!(cm & (1 << d))) continue;
        const j = G.nb[i][d];
        if (j < 0 || !s.alive[j]) continue;
        if (arcOf(G, s, j) & (1 << opp(d))) out.push([i, j, d]);
      }
    }
    return out;
  }

  /** Remove free pieces until none is left. Mutates s. Returns the waves: arrays of piece indices. */
  function settle(G, s) {
    const waves = [];
    for (;;) {
      const held = new Uint8Array(G.n);
      for (const [a, b] of locks(G, s)) { held[a] = 1; held[b] = 1; }
      const wave = [];
      for (let i = 0; i < G.n; i++) if (s.alive[i] && !held[i]) wave.push(i);
      if (!wave.length) break;
      for (const i of wave) s.alive[i] = 0;
      waves.push(wave);
    }
    return waves;
  }

  const canTap = (G, s, i) => i >= 0 && i < G.n && !!s.alive[i] && !G.P[i].bolt;

  /** Tap piece i. Returns null if it cannot be tapped, else { st, turned: [[i, dir]], thawed, waves }. */
  function tap(G, s0, i) {
    if (!canTap(G, s0, i)) return null;
    const s = clone(s0);
    s.moves++;
    if (s.ice[i]) { s.ice[i] = 0; return { st: s, turned: [], thawed: i, waves: [] }; }
    const who = G.P[i].twin >= 0 ? G.twins[G.P[i].twin].filter((j) => s.alive[j] && !s.ice[j]) : [i];
    const turned = [];
    for (const j of who) { const dir = G.P[j].rev ? -1 : 1; s.rot[j] = (s.rot[j] + dir + 4) & 3; turned.push([j, dir]); }
    const waves = settle(G, s);
    return { st: s, turned, thawed: -1, waves };
  }

  const left = (s) => s.alive.reduce((a, b) => a + b, 0);
  const key = (G, s) => {
    let k = '';
    for (let i = 0; i < G.n; i++) k += s.alive[i] ? (s.ice[i] ? 'i' : s.rot[i]) : '-';
    return k;
  };

  /**
   * Beam search for a short sequence of taps that clears the board. Not always the fewest, but every sequence it
   * returns is real, so a par taken from it is always reachable.
   * opts: { width, maxDepth, rnd (tie-break noise 0..1), seed }
   */
  function solve(G, s0, opts = {}) {
    const width = opts.width || 600, maxDepth = opts.maxDepth || 80, noise = opts.rnd || 0;
    let seed = opts.seed || 1;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const score = (s) => {
      // remaining pieces dominate; then locks; frozen pieces still need a tap
      let h = left(s) * 10 + locks(G, s).length * 2;
      for (let i = 0; i < G.n; i++) if (s.alive[i] && s.ice[i]) h += 4;
      return h + (noise ? rand() * noise * 6 : 0);
    };
    const start = clone(s0);
    settle(G, start);
    if (!left(start)) return { path: [], moves: 0 };
    let beam = [{ s: start, path: [] }];
    const seen = new Set([key(G, start)]);
    for (let depth = 0; depth < maxDepth; depth++) {
      const next = [];
      for (const node of beam) {
        for (let i = 0; i < G.n; i++) {
          if (!canTap(G, node.s, i)) continue;
          // twins: tapping any member is the same move, use the first one still on the board
          const tw = G.P[i].twin;
          if (tw >= 0 && !node.s.ice[i] && G.twins[tw].find((j) => node.s.alive[j] && !node.s.ice[j]) !== i) continue;
          const r = tap(G, node.s, i);
          const k = key(G, r.st);
          if (seen.has(k)) continue;
          seen.add(k);
          const path = node.path.concat(i);
          if (!left(r.st)) return { path, moves: path.length };
          next.push({ s: r.st, path, h: score(r.st) });
        }
      }
      if (!next.length) return null;
      next.sort((a, b) => a.h - b.h);
      beam = next.slice(0, width);
    }
    return null;
  }

  globalThis.RingEngine = { DR, DC, rotMask, opp, parse, init, clone, locks, settle, tap, canTap, solve, left, key, arcOf, claspOf };
})();
