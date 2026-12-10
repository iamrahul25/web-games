/*
 * Pipe Bloom engine: rules, water flood and the fewest-taps solver. No DOM, so the game and the level generator
 * (scripts/gen-pipe-bloom.mjs) share it.
 *
 * Water leaves the tap (level.in) and floods every pipe it can reach. Reach the flower bed (level.out) to win.
 * A tap turns a pipe a quarter turn clockwise. Not every pipe has to be used, and many boards have several routes:
 * the par is the fewest taps of any route.
 *
 * Sides: 0 up, 1 right, 2 down, 3 left. A pipe's openings are a 4-bit mask (bit k = side k).
 * Board rows are space-separated cell tokens:
 *   #  rock (nothing passes)        .  empty soil
 *   I L T X  straight, elbow, tee, cross pipe, followed by its rotation 0..3     O  one-way pipe (arrow = rotation)
 *   suffixes:  b bolted (cannot turn)   c cracked (bursts if water reaches it)   f frozen (first tap breaks the ice;
 *              ice blocks water)        g<digit> gear group (turning one turns every pipe of its group)
 * level.in / level.out = [row, col, side]: the side of that border cell the water comes in by / leaves by.
 */
(function () {
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  const BASE = { I: 0b0101, L: 0b0011, T: 0b1110, X: 0b1111, O: 0b0101 };
  const rotMask = (m, r) => { r &= 3; return ((m << r) | (m >> (4 - r))) & 15; };
  const opp = (s) => (s + 2) & 3;

  function parse(level) {
    const H = level.board.length;
    const rows = level.board.map((r) => r.trim().split(/\s+/));
    const W = rows[0].length;
    const cells = [];
    const groups = {};
    rows.forEach((row, r) => row.forEach((tok, c) => {
      const i = r * W + c;
      const cell = { i, r, c, t: tok[0], rot: 0, bolt: false, crack: false, frozen: false, gear: -1 };
      if (BASE[cell.t] !== undefined) {
        cell.rot = +tok[1] || 0;
        const rest = tok.slice(2);
        cell.bolt = rest.includes('b');
        cell.crack = rest.includes('c');
        cell.frozen = rest.includes('f');
        const g = rest.match(/g(\d)/);
        if (g) { cell.gear = +g[1]; (groups[cell.gear] = groups[cell.gear] || []).push(i); }
      }
      cells.push(cell);
    }));
    const gears = Object.keys(groups).sort().map((k) => groups[k]);
    // re-number gear groups 0..n-1
    gears.forEach((list, k) => list.forEach((i) => { cells[i].gear = k; }));
    return { W, H, cells, gears, inn: level.in, out: level.out };
  }

  const isPipe = (cell) => BASE[cell.t] !== undefined;
  function init(G) {
    return { rot: G.cells.map((c) => c.rot), ice: G.cells.map((c) => c.frozen) };
  }
  function maskOf(G, st, i) {
    const c = G.cells[i];
    return isPipe(c) ? rotMask(BASE[c.t], st.rot[i]) : 0;
  }
  const canTap = (G, i) => isPipe(G.cells[i]) && !G.cells[i].bolt;

  /** One tap on cell i. Returns the new state and the cells that turned (null if nothing happened). */
  function tap(G, st, i) {
    const c = G.cells[i];
    if (!canTap(G, i)) return null;
    const rot = st.rot.slice(), ice = st.ice.slice();
    if (ice[i]) { ice[i] = false; return { st: { rot, ice }, turned: [], thawed: i }; }
    const turned = c.gear >= 0 ? G.gears[c.gear].filter((j) => !ice[j]) : [i];
    for (const j of turned) rot[j] = (rot[j] + 1) & 3;
    return { st: { rot, ice }, turned, thawed: -1 };
  }

  /** Does cell i (in state st) take in water arriving through its side s? */
  function accepts(G, st, i, s) {
    const c = G.cells[i];
    if (!isPipe(c) || st.ice[i]) return false;
    if (!((maskOf(G, st, i) >> s) & 1)) return false;
    if (c.t === 'O' && s !== opp(st.rot[i])) return false;
    return true;
  }
  function exitsOf(G, st, i, s) {
    const c = G.cells[i];
    if (c.t === 'O') return [st.rot[i]];
    const m = maskOf(G, st, i), out = [];
    for (let e = 0; e < 4; e++) if (e !== s && ((m >> e) & 1)) out.push(e);
    return out;
  }

  /**
   * Flood the board from the tap.
   * Returns { fill: Map(cell -> { from: side, parent: cell|-1, d: depth }), win, winCell, burst: [cells],
   *           spills: [{ i, side }], blocked: [{ i, side }] (water pressed against something: ice, wall, wrong way) }
   */
  function flood(G, st) {
    const [r0, c0, s0] = G.inn;
    const start = r0 * G.W + c0;
    const fill = new Map(), burst = [], spills = [], blocked = [];
    let win = false, winCell = -1;
    const q = [];
    const enter = (i, s, parent, d, fromI) => {
      const c = G.cells[i];
      if (fill.has(i)) return true;
      if (!accepts(G, st, i, s)) {
        if (fromI >= 0) spills.push({ i: fromI, side: opp(s) });
        blocked.push({ i, side: s });
        return false;
      }
      if (c.crack) { if (!burst.includes(i)) burst.push(i); fill.set(i, { from: s, parent, d, burst: true }); return true; }
      fill.set(i, { from: s, parent, d });
      q.push(i);
      return true;
    };
    enter(start, s0, -1, 0, -1);
    while (q.length) {
      const i = q.shift();
      const f = fill.get(i);
      const r = (i / G.W) | 0, c = i % G.W;
      for (const e of exitsOf(G, st, i, f.from)) {
        const nr = r + DR[e], nc = c + DC[e];
        if (nr < 0 || nc < 0 || nr >= G.H || nc >= G.W) {
          if (r === G.out[0] && c === G.out[1] && e === G.out[2]) { win = true; winCell = i; }
          else spills.push({ i, side: e });
          continue;
        }
        const j = nr * G.W + nc;
        if (fill.has(j)) {
          // water meets water: fine if that pipe opens toward us, a spill otherwise
          if (!((maskOf(G, st, j) >> opp(e)) & 1) || st.ice[j]) spills.push({ i, side: e });
          continue;
        }
        enter(j, opp(e), i, f.d + 1, i);
      }
    }
    return { fill, win, winCell, burst, spills, blocked };
  }

  // ---------------------------------------------------------------- solver
  // For each cell, the orientations worth trying with their tap cost from the current state.
  function options(G, st, fixed) {
    return G.cells.map((c, i) => {
      if (!isPipe(c) || c.crack) return [];
      const cur = st.rot[i];
      const thaw = st.ice[i] ? 1 : 0;
      const seen = new Set(), list = [];
      for (let d = 0; d < 4; d++) {
        const rot = (cur + d) & 3;
        if ((c.bolt || c.gear >= 0) && d > 0) break; // bolted, or gear turned as a group (see solve)
        const m = rotMask(BASE[c.t], rot);
        const key = c.t === 'O' ? rot : m;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ rot, m, cost: (c.gear >= 0 ? 0 : d) + thaw, oneWay: c.t === 'O' });
      }
      return list;
    });
  }

  function bestPath(G, st, budget) {
    const N = G.W * G.H;
    const opt = options(G, st);
    const [ir, ic, is] = G.inn, [or, oc, os] = G.out;
    const startI = ir * G.W + ic, outI = or * G.W + oc;
    // h[i*4+s]: cheapest finish from entering i by side s, ignoring that a route may not cross itself
    const h = new Float64Array(N * 4).fill(Infinity);
    for (let it = 0, changed = true; changed && it < N * 4 + 5; it++) {
      changed = false;
      for (let i = 0; i < N; i++) {
        const r = (i / G.W) | 0, c = i % G.W;
        for (let s = 0; s < 4; s++) {
          let best = h[i * 4 + s];
          for (const o of opt[i]) {
            if (!((o.m >> s) & 1)) continue;
            if (o.oneWay && s !== opp(o.rot)) continue;
            for (let e = 0; e < 4; e++) {
              if (e === s || !((o.m >> e) & 1)) continue;
              if (o.oneWay && e !== o.rot) continue;
              let v;
              if (i === outI && e === os) v = o.cost;
              else {
                const nr = r + DR[e], nc = c + DC[e];
                if (nr < 0 || nc < 0 || nr >= G.H || nc >= G.W) continue;
                v = o.cost + h[(nr * G.W + nc) * 4 + opp(e)];
              }
              if (v < best) best = v;
            }
          }
          if (best < h[i * 4 + s]) { h[i * 4 + s] = best; changed = true; }
        }
      }
    }
    const lb = h[startI * 4 + is];
    if (!isFinite(lb)) return { cost: Infinity, plan: null, nodes: 0, lb };
    let best = Infinity, bestPlan = null, nodes = 0;
    const used = new Uint8Array(N), plan = [];
    const dfs = (i, s, g) => {
      if (++nodes > budget) return;
      if (g + h[i * 4 + s] >= best) return;
      const r = (i / G.W) | 0, c = i % G.W;
      used[i] = 1;
      const moves = [];
      for (const o of opt[i]) {
        if (!((o.m >> s) & 1)) continue;
        if (o.oneWay && s !== opp(o.rot)) continue;
        for (let e = 0; e < 4; e++) {
          if (e === s || !((o.m >> e) & 1)) continue;
          if (o.oneWay && e !== o.rot) continue;
          if (i === outI && e === os) { moves.push({ o, e, goal: true, f: g + o.cost }); continue; }
          const nr = r + DR[e], nc = c + DC[e];
          if (nr < 0 || nc < 0 || nr >= G.H || nc >= G.W) continue;
          const j = nr * G.W + nc;
          if (used[j]) continue;
          moves.push({ o, e, j, f: g + o.cost + h[j * 4 + opp(e)] });
        }
      }
      moves.sort((a, b) => a.f - b.f);
      for (const mv of moves) {
        if (mv.f >= best) break;
        plan.push({ i, rot: mv.o.rot, cost: mv.o.cost });
        if (mv.goal) { best = mv.f; bestPlan = plan.slice(); }
        else dfs(mv.j, opp(mv.e), g + mv.o.cost);
        plan.pop();
      }
      used[i] = 0;
    };
    dfs(startI, is, 0);
    return { cost: best, plan: bestPlan, nodes, lb, exhausted: nodes <= budget };
  }

  /**
   * Fewest taps to water the flower bed from state st. Gear groups are tried at every turn (each turn of a group
   * costs one tap). Returns { cost, plan: [{ i, rot }] (target rotation of each pipe on the route), gearTurns }.
   */
  function solve(G, st, budget = 400000) {
    const n = G.gears.length;
    let best = { cost: Infinity, plan: null, gearTurns: null, exhausted: true };
    const combos = Math.pow(4, n);
    for (let k = 0; k < combos; k++) {
      const turns = [];
      let x = k, extra = 0;
      const rot = st.rot.slice();
      for (let g = 0; g < n; g++) {
        const d = x & 3; x >>= 2; turns.push(d); extra += d;
        for (const i of G.gears[g]) if (!st.ice[i]) rot[i] = (rot[i] + d) & 3;
      }
      if (extra >= best.cost) continue;
      const r = bestPath(G, { rot, ice: st.ice }, budget);
      if (!r.exhausted) best.exhausted = false;
      if (r.cost + extra < best.cost) best = { cost: r.cost + extra, plan: r.plan, gearTurns: turns, exhausted: best.exhausted };
    }
    return best;
  }

  /** The next cell to tap to follow the best route from st (or -1). */
  function hint(G, st, budget) {
    const r = solve(G, st, budget);
    if (!r.plan) return { i: -1, cost: Infinity };
    // turn gear groups first, then fix the route's pipes
    for (let g = 0; g < G.gears.length; g++) {
      if (r.gearTurns[g] > 0) {
        const i = G.gears[g].find((j) => !st.ice[j]);
        if (i !== undefined) return { i, cost: r.cost };
      }
    }
    for (const p of r.plan) if (st.ice[p.i] || st.rot[p.i] !== p.rot) {
      // a gear pipe that is frozen: thaw it (a tap)
      return { i: p.i, cost: r.cost };
    }
    return { i: -1, cost: r.cost };
  }

  globalThis.PipeEngine = { DR, DC, BASE, rotMask, opp, parse, init, tap, maskOf, accepts, flood, solve, hint, canTap, isPipe };
})();
