/* Sizzle Sort engine: grill-sorting rules, boosters and a solver. No DOM, runs in the browser and in Node. */
(function (root) {
  // A cell is an int: -1 = empty. Bits 0-4 = food id (31 = charcoal), bits 5-6 = ice hits left, bit 7 = foil wrap.
  const COAL = 31;
  const food = (c) => c & 31;
  const ice = (c) => (c >> 5) & 3;
  const foil = (c) => (c >> 7) & 1;
  const mk = (f, i = 0, fo = 0) => f | (i << 5) | (fo << 7);

  // ---------- state ----------
  // level: { cols, rows, time, grills: [{ c, r, lid, layers: [[cell, cell, cell], ...] }] }
  function init(level) {
    const st = { g: [], adj: [], matches: 0, nextId: 1, total: 0 };
    for (const d of level.grills) {
      const layers = d.layers.filter((l) => l.some((c) => c !== -1));
      st.g.push({ c: d.c, r: d.r, lid: d.lid == null ? -1 : d.lid, front: [-1, -1, -1], ids: [0, 0, 0], q: layers, qi: 0, extra: false });
      for (const l of layers) for (const c of l) if (c !== -1 && food(c) !== COAL) st.total++;
    }
    st.total /= 3;
    computeAdj(st);
    for (let i = 0; i < st.g.length; i++) refill(st, i, []);
    return st;
  }

  function computeAdj(st) {
    st.adj = st.g.map((a, i) => st.g.map((b, j) => j).filter((j) => j !== i && !st.g[j].extra && !a.extra && Math.abs(st.g[j].c - a.c) + Math.abs(st.g[j].r - a.r) === 1));
  }

  function clone(st) {
    return {
      g: st.g.map((G) => ({ c: G.c, r: G.r, lid: G.lid, front: G.front.slice(), ids: G.ids.slice(), q: G.q, qi: G.qi, extra: G.extra })),
      adj: st.adj, matches: st.matches, nextId: st.nextId, total: st.total,
    };
  }

  const isEmpty = (G) => G.front[0] === -1 && G.front[1] === -1 && G.front[2] === -1;

  function refill(st, gi, ev) {
    const G = st.g[gi];
    while (isEmpty(G) && G.qi < G.q.length) {
      G.front = G.q[G.qi].slice();
      G.ids = G.front.map((c) => (c === -1 ? 0 : st.nextId++));
      G.qi++;
      ev.push({ t: 'refill', g: gi, ids: G.ids.slice(), left: G.q.length - G.qi });
      resolve(st, gi, ev);
    }
  }

  function matchFood(G) {
    const a = G.front[0];
    if (a === -1 || G.lid !== -1) return -1;
    const f = food(a);
    if (f === COAL) return -1;
    for (const c of G.front) if (c === -1 || food(c) !== f || ice(c)) return -1;
    return f;
  }

  // Side effects of a match: thaw, unwrap and break coal on this grill and its neighbours, lift matching lids.
  function sideEffects(st, gi, f, ev) {
    const touched = [];
    for (const n of [gi, ...st.adj[gi]]) {
      const G = st.g[n];
      if (G.lid !== -1) continue;
      let hit = false;
      for (let s = 0; s < 3; s++) {
        const c = G.front[s];
        if (c === -1) continue;
        if (food(c) === COAL) { ev.push({ t: 'coal', g: n, s, id: G.ids[s] }); G.front[s] = -1; G.ids[s] = 0; hit = true; }
        else if (ice(c)) { G.front[s] = c - 32; ev.push({ t: 'ice', g: n, s, id: G.ids[s], left: ice(c) - 1 }); hit = true; }
        else if (foil(c)) { G.front[s] = c & ~128; ev.push({ t: 'foil', g: n, s, id: G.ids[s] }); hit = true; }
      }
      if (hit) touched.push(n);
    }
    for (let i = 0; i < st.g.length; i++) {
      if (st.g[i].lid === f) { st.g[i].lid = -1; ev.push({ t: 'lid', g: i, f }); touched.push(i); }
    }
    for (const n of touched) { refill(st, n, ev); resolve(st, n, ev); }
  }

  function resolve(st, gi, ev) {
    const G = st.g[gi];
    const f = matchFood(G);
    if (f < 0) return;
    const ids = G.ids.slice();
    G.front = [-1, -1, -1]; G.ids = [0, 0, 0];
    st.matches++;
    ev.push({ t: 'match', g: gi, f, ids });
    sideEffects(st, gi, f, ev);
    refill(st, gi, ev);
  }

  const canPick = (st, gi, s) => { const G = st.g[gi]; const c = G && G.front[s]; return G.lid === -1 && c !== -1 && food(c) !== COAL && !ice(c); };
  const canDrop = (st, gi, s) => { const G = st.g[gi]; return G && G.lid === -1 && G.front[s] === -1; };

  // Move the item at (a, s) to the empty slot (b, t). Mutates st, returns the event list.
  function move(st, a, s, b, t) {
    const ev = [];
    const A = st.g[a], B = st.g[b];
    const id = A.ids[s];
    B.front[t] = A.front[s]; B.ids[t] = id;
    A.front[s] = -1; A.ids[s] = 0;
    ev.push({ t: 'move', a, s, b, s2: t, id });
    if (a !== b) { resolve(st, b, ev); refill(st, a, ev); }
    return ev;
  }

  const won = (st) => st.g.every((G) => isEmpty(G) && G.qi >= G.q.length && G.lid === -1);

  // True when no move can change anything (no free slot next to a movable item).
  function stuck(st) {
    if (won(st)) return false;
    const free = [];
    for (let i = 0; i < st.g.length; i++) for (let s = 0; s < 3; s++) if (canDrop(st, i, s)) free.push(i);
    if (!free.length) return true;
    for (let i = 0; i < st.g.length; i++) for (let s = 0; s < 3; s++) if (canPick(st, i, s) && free.some((j) => j !== i)) return false;
    return true;
  }

  // ---------- boosters ----------
  // Serve: pull three of one food straight off the grills (and plates if needed). Returns events or null.
  function serve(st) {
    const count = {};
    const front = {};
    for (let i = 0; i < st.g.length; i++) {
      const G = st.g[i];
      if (G.lid !== -1) continue;
      for (let s = 0; s < 3; s++) if (canPick(st, i, s)) { const f = food(G.front[s]); (front[f] = front[f] || []).push([i, s]); }
      for (let k = G.qi; k < G.q.length; k++) for (const c of G.q[k]) if (c !== -1 && food(c) !== COAL && !ice(c)) count[food(c)] = (count[food(c)] || 0) + 1;
    }
    let best = -1, bs = -1;
    for (const f in front) {
      const n = front[f].length;
      if (n + (count[f] || 0) < 3) continue;
      const sc = n * 10 + (count[f] || 0) * 0.1;
      if (sc > bs) { bs = sc; best = +f; }
    }
    if (best < 0) return null;
    const ev = [];
    const ids = [];
    const from = [];
    let need = 3;
    const emptied = new Set();
    for (const [i, s] of front[best]) {
      if (!need) break;
      ids.push(st.g[i].ids[s]); from.push({ g: i, s, plate: false });
      st.g[i].front[s] = -1; st.g[i].ids[s] = 0; emptied.add(i); need--;
    }
    // Then take from the plates (next layers), copying layers so level data is untouched.
    for (let i = 0; i < st.g.length && need; i++) {
      const G = st.g[i];
      if (G.lid !== -1) continue;
      for (let k = G.qi; k < G.q.length && need; k++) {
        for (let s = 0; s < 3 && need; s++) {
          const c = G.q[k][s];
          if (c !== -1 && food(c) === best && !ice(c)) {
            if (G.q === st.g[i].q && !G.qcopied) { G.q = G.q.map((l) => l.slice()); G.qcopied = true; }
            G.q[k][s] = -1;
            ids.push(0); from.push({ g: i, s, plate: k === G.qi, depth: k - G.qi });
            need--;
          }
        }
      }
      // Drop layers that became empty.
      if (G.qcopied) { const keep = G.q.slice(G.qi).filter((l) => l.some((c) => c !== -1)); G.q = G.q.slice(0, G.qi).concat(keep); }
    }
    st.matches++;
    ev.push({ t: 'serve', f: best, ids, from });
    for (let i = 0; i < st.g.length; i++) if (st.g[i].lid === best) { st.g[i].lid = -1; ev.push({ t: 'lid', g: i, f: best }); }
    for (const i of emptied) refill(st, i, ev);
    for (let i = 0; i < st.g.length; i++) resolve(st, i, ev);
    return ev;
  }

  // Shuffle every movable item on open grills, trying to spread pairs so play opens up.
  function shuffle(st, rnd = Math.random) {
    const pos = [];
    for (let i = 0; i < st.g.length; i++) for (let s = 0; s < 3; s++) if (canPick(st, i, s)) pos.push([i, s]);
    const vals = pos.map(([i, s]) => [st.g[i].front[s], st.g[i].ids[s]]);
    // Sort by food so equal items land together, then deal groups into grills.
    vals.sort((x, y) => food(x[0]) - food(y[0]) || rnd() - 0.5);
    const order = pos.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    // Rotate the start a little so it is not always the same.
    const off = Math.floor(rnd() * 3);
    const ev = [];
    for (let k = 0; k < order.length; k++) {
      const [i, s] = order[(k + off) % order.length];
      st.g[i].front[s] = vals[k][0]; st.g[i].ids[s] = vals[k][1];
    }
    ev.push({ t: 'shuffle' });
    for (let i = 0; i < st.g.length; i++) resolve(st, i, ev);
    return ev;
  }

  function addGrill(st, c, r) {
    st.g.push({ c, r, lid: -1, front: [-1, -1, -1], ids: [0, 0, 0], q: [], qi: 0, extra: true });
    computeAdj(st);
    return st.g.length - 1;
  }

  // ---------- move search (hints and solver) ----------
  function moves(st) {
    const out = [];
    const targets = [];
    let emptySeen = false;
    for (let b = 0; b < st.g.length; b++) {
      const B = st.g[b];
      if (B.lid !== -1) continue;
      const t = B.front.indexOf(-1);
      if (t < 0) continue;
      if (isEmpty(B) && B.qi >= B.q.length) { if (emptySeen) continue; emptySeen = true; }
      targets.push([b, t]);
    }
    for (let a = 0; a < st.g.length; a++) {
      const A = st.g[a];
      if (A.lid !== -1) continue;
      const done = new Set();
      for (let s = 0; s < 3; s++) {
        if (!canPick(st, a, s)) continue;
        const c = A.front[s];
        if (done.has(c)) continue;
        done.add(c);
        const f = food(c);
        let same = 0, others = 0;
        for (let k = 0; k < 3; k++) if (k !== s && A.front[k] !== -1) { if (food(A.front[k]) === f) same++; else others++; }
        for (const [b, t] of targets) {
          if (b === a) continue;
          const B = st.g[b];
          let bs = 0, bo = 0;
          for (const x of B.front) { if (x === -1) continue; if (food(x) === f && !ice(x)) bs++; else bo++; }
          let sc = 0;
          if (bs === 2) sc += 1000;
          else if (bs === 1 && bo === 0) sc += 120;
          else if (bs === 1) sc += 20;
          else if (bo === 0) sc += (B.qi < B.q.length ? -10 : 8);
          else sc -= 30 * bo;
          if (same === 2) sc -= 200; else if (same === 1) sc -= 40;
          if (same === 0 && others === 0 && A.qi < A.q.length) sc += 60;
          if (others > 0 && same === 0) sc += 10;
          out.push({ a, s, b, t, sc });
        }
      }
    }
    out.sort((x, y) => y.sc - x.sc);
    return out;
  }

  function key(st) {
    let k = '';
    for (const G of st.g) k += G.lid + ':' + G.qi + ':' + G.front.slice().sort((x, y) => x - y).join(',') + '|';
    return k;
  }

  function solve(level, budget = 60000, beam = 14) {
    const start = typeof level.g === 'object' && level.g ? level : init(level);
    const seen = new Set();
    let nodes = 0;
    const path = [];
    let items = 0;
    for (const G of start.g) { for (const c of G.front) if (c !== -1) items++; for (let k = G.qi; k < G.q.length; k++) for (const c of G.q[k]) if (c !== -1) items++; }
    const maxDepth = Math.ceil(items * 1.4) + 12;
    function dfs(st) {
      if (won(st)) return true;
      if (++nodes > budget || path.length > maxDepth) return false;
      const k = key(st);
      if (seen.has(k)) return false;
      seen.add(k);
      const ms = moves(st);
      const lim = ms.length && ms[0].sc >= 1000 ? 1 : beam;
      for (let i = 0; i < Math.min(lim, ms.length); i++) {
        const m = ms[i];
        const s2 = clone(st);
        move(s2, m.a, m.s, m.b, m.t);
        path.push(m);
        if (dfs(s2)) return true;
        path.pop();
        if (nodes > budget) return false;
      }
      return false;
    }
    const ok = dfs(clone(start));
    return { ok, nodes, path: ok ? path.slice() : null };
  }

  const api = { COAL, food, ice, foil, mk, init, clone, move, canPick, canDrop, won, stuck, serve, shuffle, addGrill, moves, solve, isEmpty };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SizzleEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
