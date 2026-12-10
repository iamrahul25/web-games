/*
 * Water Sort engine: the rules and a solver. No DOM, so the game, the hint worker and the level generator
 * (scripts/gen-water-sort.mjs) all share it.
 *
 * A board is an array of tubes; a tube is an array of colour ids, bottom first. `cap` is how many units a tube holds.
 * A pour moves the whole top run of one colour (as much as fits) onto an empty tube or onto the same colour.
 */
(function () {
  const top = (t) => t[t.length - 1];

  function runLen(t) {
    if (!t.length) return 0;
    const c = t[t.length - 1];
    let n = 0;
    for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++;
    return n;
  }

  const uniform = (t) => t.length > 0 && runLen(t) === t.length;
  const complete = (t, cap) => t.length === cap && uniform(t);

  function canPour(s, a, b, cap) {
    if (a === b) return false;
    const A = s[a], B = s[b];
    if (!A || !B || !A.length || B.length >= cap) return false;
    if (complete(A, cap)) return false;
    return !B.length || top(B) === top(A);
  }

  const amount = (s, a, b, cap) => Math.min(runLen(s[a]), cap - s[b].length);

  /** A new board with the pour done. */
  function pour(s, a, b, cap) {
    const n = amount(s, a, b, cap);
    const ns = s.slice();
    ns[a] = s[a].slice(0, s[a].length - n);
    ns[b] = s[b].concat(s[a].slice(s[a].length - n));
    return ns;
  }

  const won = (s, cap) => s.every((t) => t.length === 0 || complete(t, cap));

  function anyMove(s, cap) {
    for (let a = 0; a < s.length; a++) for (let b = 0; b < s.length; b++) if (canPour(s, a, b, cap)) return true;
    return false;
  }

  // A board's key ignores tube order, so the solver does not revisit the same position in another arrangement.
  const key = (s) => s.map((t) => String.fromCharCode(...t.map((c) => 65 + c))).sort().join('|');

  /**
   * The pours worth trying, best first. Pointless ones are left out: pouring a one-colour tube into an empty one,
   * or into a second empty tube when one empty tube was already tried.
   */
  function moves(s, cap) {
    const out = [];
    let firstEmpty = -1;
    for (let b = 0; b < s.length; b++) if (!s[b].length) { firstEmpty = b; break; }
    for (let a = 0; a < s.length; a++) {
      const A = s[a];
      if (!A.length || complete(A, cap)) continue;
      const run = runLen(A);
      for (let b = 0; b < s.length; b++) {
        if (a === b) continue;
        const B = s[b];
        if (B.length >= cap) continue;
        let score;
        if (!B.length) {
          if (b !== firstEmpty || run === A.length) continue;
          score = 1 + run;
        } else {
          if (top(B) !== top(A)) continue;
          const n = Math.min(run, cap - B.length);
          score = 20 + n * 2 + (n === run ? 6 : 0) + (uniform(B) ? 8 : 0) + (B.length + n === cap && uniform(B) ? 30 : 0);
          // pouring part of a run onto a mixed tube rarely helps
          if (n < run && !uniform(B)) score -= 15;
        }
        out.push([a, b, score]);
      }
    }
    out.sort((x, y) => y[2] - x[2]);
    return out;
  }

  /**
   * Depth-first search for any solution. Returns { path: [[a, b], ...] } when solved, { path: null, done: true }
   * when the board has no solution at all, and { path: null, done: false } when it ran out of nodes.
   */
  function solve(s, cap, limit = 300000) {
    const seen = new Set();
    let nodes = 0, out = false;
    const path = [];
    // explicit stack, so deep searches never overflow
    const stack = [{ s, ms: null, i: 0 }];
    while (stack.length) {
      const f = stack[stack.length - 1];
      if (!f.ms) {
        if (won(f.s, cap)) return { path: path.slice(), nodes };
        if (++nodes > limit) { out = true; break; }
        const k = key(f.s);
        if (seen.has(k)) { stack.pop(); path.pop(); continue; }
        seen.add(k);
        f.ms = moves(f.s, cap);
      }
      if (f.i >= f.ms.length) { stack.pop(); path.pop(); continue; }
      const [a, b] = f.ms[f.i++];
      path.push([a, b]);
      stack.push({ s: pour(f.s, a, b, cap), ms: null, i: 0 });
    }
    return { path: null, done: !out, nodes };
  }

  /** How far a board is from sorted: colour breaks inside tubes plus colours split over several tubes. */
  function heur(s) {
    let h = 0;
    const where = new Map();
    for (const t of s) {
      for (let i = 0; i < t.length; i++) {
        if (i && t[i] !== t[i - 1]) h++;
        if (i === 0 || t[i] !== t[i - 1]) where.set(t[i], (where.get(t[i]) || 0) + 1);
      }
    }
    for (const n of where.values()) h += n - 1;
    return h;
  }

  /** Beam search for a short solution (used offline to set each level's par). */
  function beam(s, cap, width = 1500, maxDepth = 400) {
    let layer = [{ s, path: [] }];
    const seen = new Set([key(s)]);
    for (let d = 0; d < maxDepth && layer.length; d++) {
      const next = [];
      for (const n of layer) {
        for (const [a, b] of moves(n.s, cap)) {
          const ns = pour(n.s, a, b, cap);
          const path = n.path.concat([[a, b]]);
          if (won(ns, cap)) return path;
          const k = key(ns);
          if (seen.has(k)) continue;
          seen.add(k);
          next.push({ s: ns, path, h: heur(ns) });
        }
      }
      next.sort((x, y) => x.h - y.h);
      layer = next.slice(0, width);
    }
    return null;
  }

  const api = { top, runLen, uniform, complete, canPour, amount, pour, won, anyMove, key, moves, solve, heur, beam };
  globalThis.WaterEngine = api;
})();
