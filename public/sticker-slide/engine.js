/* Sticker Slide engine: board parsing, moves and an A* solver. Shared by the game (hints) and the level generator. */
(function (root) {
  // Level rows use one character per grid cell:
  //   #  a piece of the picture, with its tile on the board
  //   o  a piece of the picture whose tile is missing: its slot starts (and ends) empty
  //   I  a frozen tile: already home, never moves
  //   .  a piece of the picture outside the board (shown when the picture is finished)
  //   +  a spare slot outside the picture, where tiles can park
  //   (space) nothing
  const NONE = 0, PIC = 1, PARK = 2, VOID = 3;

  function parse(L) {
    const H = L.rows.length, W = Math.max(...L.rows.map((r) => r.length));
    const type = new Uint8Array(W * H), label = new Int16Array(W * H).fill(0);
    const ice = [], homes = [];
    let r0 = H, c0 = W, r1 = -1, c1 = -1, n = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const ch = L.rows[r][c] || ' ', i = r * W + c;
      if (ch === '#' || ch === 'o' || ch === 'I') {
        type[i] = PIC; label[i] = ++n;
        if (ch === '#') homes.push(i);
        if (ch === 'I') ice.push(i);
      } else if (ch === '.') type[i] = VOID;
      else if (ch === '+') type[i] = PARK;
      if (type[i] === PIC || type[i] === VOID) { r0 = Math.min(r0, r); c0 = Math.min(c0, c); r1 = Math.max(r1, r); c1 = Math.max(c1, c); }
    }
    const iceSet = new Set(ice);
    const open = (i) => (type[i] === PIC || type[i] === PARK) && !iceSet.has(i);
    // neighbours of every open cell: [cell, axis] with axis 'h' or 'v'
    const nbr = [];
    for (let i = 0; i < W * H; i++) {
      nbr.push([]);
      if (!open(i)) continue;
      const r = (i / W) | 0, c = i % W;
      if (c > 0 && open(i - 1)) nbr[i].push(i - 1, 0);
      if (c < W - 1 && open(i + 1)) nbr[i].push(i + 1, 0);
      if (r > 0 && open(i - W)) nbr[i].push(i - W, 1);
      if (r < H - 1 && open(i + W)) nbr[i].push(i + W, 1);
    }
    const axis = new Int8Array(homes.length).fill(-1); // -1 free, 0 sideways only, 1 up/down only
    if (L.axis) for (const k in L.axis) axis[+k] = L.axis[k] === 'h' ? 0 : 1;
    const hidden = new Uint8Array(homes.length);
    if (L.hidden) for (const k of L.hidden) hidden[k] = 1;
    return { W, H, type, label, ice, iceSet, homes, nbr, axis, hidden, pic: { r0, c0, R: r1 - r0 + 1, C: c1 - c0 + 1 }, open };
  }

  /** All moves from pos: [tile, to] pairs. */
  function moves(G, pos) {
    const occ = new Int16Array(G.W * G.H).fill(-1);
    for (let t = 0; t < pos.length; t++) occ[pos[t]] = t;
    const out = [];
    for (let t = 0; t < pos.length; t++) {
      const nb = G.nbr[pos[t]], ax = G.axis[t];
      for (let k = 0; k < nb.length; k += 2) {
        if (occ[nb[k]] !== -1) continue;
        if (ax !== -1 && ax !== nb[k + 1]) continue;
        out.push([t, nb[k]]);
      }
    }
    return out;
  }

  const solved = (G, pos) => { for (let t = 0; t < pos.length; t++) if (pos[t] !== G.homes[t]) return false; return true; };

  /** Admissible estimate: Manhattan distance plus linear conflicts (each conflict forces two extra moves). */
  function heur(G, pos) {
    const W = G.W;
    let h = 0;
    const rowLines = new Map(), colLines = new Map();
    for (let t = 0; t < pos.length; t++) {
      const p = pos[t], q = G.homes[t];
      const pr = (p / W) | 0, pc = p % W, qr = (q / W) | 0, qc = q % W;
      h += Math.abs(pr - qr) + Math.abs(pc - qc);
      if (pr === qr) { if (!rowLines.has(pr)) rowLines.set(pr, []); rowLines.get(pr).push([pc, qc]); }
      if (pc === qc) { if (!colLines.has(pc)) colLines.set(pc, []); colLines.get(pc).push([pr, qr]); }
    }
    const conflicts = (line) => {
      if (line.length < 2) return 0;
      let items = line.slice(), extra = 0;
      for (;;) {
        let worst = -1, wc = 0;
        for (let a = 0; a < items.length; a++) {
          let cnt = 0;
          for (let b = 0; b < items.length; b++) if (a !== b && (items[a][0] - items[b][0]) * (items[a][1] - items[b][1]) < 0) cnt++;
          if (cnt > wc) { wc = cnt; worst = a; }
        }
        if (worst < 0) return extra;
        items.splice(worst, 1); extra += 2;
      }
    };
    for (const l of rowLines.values()) h += conflicts(l);
    for (const l of colLines.values()) h += conflicts(l);
    return h;
  }

  // a small binary heap of [f, g, id]
  function Heap() { this.a = []; }
  Heap.prototype.push = function (x) {
    const a = this.a; a.push(x); let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (less(a[i], a[p])) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break; }
  };
  Heap.prototype.pop = function () {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1; let m = i;
        if (l < a.length && less(a[l], a[m])) m = l;
        if (r < a.length && less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  };
  const less = (x, y) => x[0] < y[0] || (x[0] === y[0] && x[1] > y[1]);
  const keyOf = (pos) => String.fromCharCode.apply(null, pos);

  /**
   * A* from pos to the solved board. w > 1 trades optimality for speed. Returns the moves ([tile, to] pairs) or
   * null when `limit` states were expanded without reaching the goal.
   */
  function solve(G, start, { limit = 200000, w = 1 } = {}) {
    const n = start.length;
    const posOf = [Int16Array.from(start)], gOf = [0], par = [-1], mv = [null];
    const seen = new Map([[keyOf(start), 0]]);
    const heap = new Heap();
    heap.push([heur(G, start) * w, 0, 0]);
    let expanded = 0;
    while (heap.a.length) {
      const [, g, id] = heap.pop();
      if (g !== gOf[id]) continue;
      const pos = posOf[id];
      if (solved(G, pos)) {
        const out = [];
        for (let k = id; par[k] !== -1; k = par[k]) out.push(mv[k]);
        return out.reverse();
      }
      if (++expanded > limit) return null;
      for (const [t, to] of moves(G, pos)) {
        const np = Int16Array.from(pos); np[t] = to;
        const k = keyOf(np), ng = g + 1;
        const old = seen.get(k);
        if (old !== undefined && gOf[old] <= ng) continue;
        let nid;
        if (old !== undefined) { nid = old; gOf[nid] = ng; par[nid] = id; mv[nid] = [t, to]; }
        else { nid = posOf.length; posOf.push(np); gOf.push(ng); par.push(id); mv.push([t, to]); seen.set(k, nid); }
        heap.push([ng + heur(G, np) * w, ng, nid]);
      }
      if (n === 0) break;
    }
    return null;
  }

  /** Best effort: exact when small, then ever greedier searches. Always returns a route (or null if none). */
  function route(G, pos, budget = 60000) {
    return solve(G, pos, { limit: budget }) || solve(G, pos, { limit: budget * 2, w: 1.6 }) || solve(G, pos, { limit: budget * 4, w: 3 });
  }

  root.SlideEngine = { parse, moves, solved, heur, solve, route, NONE, PIC, PARK, VOID };
})(typeof window !== 'undefined' ? window : globalThis);
