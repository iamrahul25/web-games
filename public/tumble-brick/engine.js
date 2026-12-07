/* Tumble Brick engine: rules, moves and a breadth-first solver. No DOM. */
(function (root) {
  // Tiles: '.' void, '#' floor, 'S' start, 'G' goal, 'f' fragile (no standing), 'L' lava,
  // 'c' crumbles after you leave it, '>' '<' '^' 'v' one-way arrows, 'o' light switch,
  // 'x' heavy switch (stand on it), 'b' bridge that starts hidden, 'B' bridge that starts shown,
  // 't' teleporter pad (pairs).
  const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const ARROW = { '>': 'E', '<': 'W', '^': 'N', 'v': 'S' };

  function parse(rows) {
    const h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const g = rows.map((r) => r.padEnd(w, '.').split(''));
    let start = null, goal = null;
    const crumbles = [], teles = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = g[y][x];
      if (c === 'S') { start = { x, y, o: 'U' }; g[y][x] = '#'; }
      if (c === 'G') goal = { x, y };
      if (c === 'c') crumbles.push(y * w + x);
      if (c === 't') teles.push([x, y]);
    }
    return { w, h, g, start, goal, crumbles, teles };
  }

  const cells = (b) => b.o === 'U' ? [[b.x, b.y]] : b.o === 'X' ? [[b.x, b.y], [b.x + 1, b.y]] : [[b.x, b.y], [b.x, b.y + 1]];

  function roll(b, d) {
    const { x, y, o } = b;
    if (o === 'U') return { E: { x: x + 1, y, o: 'X' }, W: { x: x - 2, y, o: 'X' }, S: { x, y: y + 1, o: 'Y' }, N: { x, y: y - 2, o: 'Y' } }[d];
    if (o === 'X') return { E: { x: x + 2, y, o: 'U' }, W: { x: x - 1, y, o: 'U' }, S: { x, y: y + 1, o: 'X' }, N: { x, y: y - 1, o: 'X' } }[d];
    return { S: { x, y: y + 2, o: 'U' }, N: { x, y: y - 1, o: 'U' }, E: { x: x + 1, y, o: 'Y' }, W: { x: x - 1, y, o: 'Y' } }[d];
  }

  const tileAt = (M, x, y) => (x < 0 || y < 0 || x >= M.w || y >= M.h ? '.' : M.g[y][x]);

  // Is the tile at (x,y) solid in state st?
  function solid(M, st, x, y) {
    const t = tileAt(M, x, y);
    if (t === '.' || t === ' ') return false;
    if (t === 'b') return st.br === 1;
    if (t === 'B') return st.br === 0;
    if (t === 'c') return !(st.cr & (1 << M.crumbles.indexOf(y * M.w + x)));
    return true;
  }

  // Apply one move. Returns { st, res, ev } where res is ok | blocked | fall | lava | break | win.
  function step(M, st, d) {
    const nb = roll(st.b, d);
    const nc = cells(nb);
    for (const [x, y] of nc) {
      const a = ARROW[tileAt(M, x, y)];
      if (a && a !== d) return { st, res: 'blocked', ev: [] };
    }
    const ev = [];
    let cr = st.cr, br = st.br;
    for (const [x, y] of cells(st.b)) {
      if (tileAt(M, x, y) === 'c' && !nc.some(([a, b]) => a === x && b === y)) {
        cr |= 1 << M.crumbles.indexOf(y * M.w + x);
        ev.push(['crumble', x, y]);
      }
    }
    let s = { b: nb, br, cr };
    for (const [x, y] of nc) {
      if (!solid(M, s, x, y)) return { st: s, res: 'fall', ev };
    }
    if (nc.some(([x, y]) => tileAt(M, x, y) === 'L')) return { st: s, res: 'lava', ev };
    if (nb.o === 'U' && tileAt(M, nb.x, nb.y) === 'f') return { st: s, res: 'break', ev };
    for (const [x, y] of nc) {
      const t = tileAt(M, x, y);
      if (t === 'o' || (t === 'x' && nb.o === 'U')) { br ^= 1; ev.push(['switch', x, y]); }
    }
    s = { b: nb, br, cr };
    // A bridge can vanish from under the block when it flips.
    for (const [x, y] of nc) if (!solid(M, s, x, y)) return { st: s, res: 'fall', ev };
    if (nb.o === 'U' && tileAt(M, nb.x, nb.y) === 't' && M.teles.length === 2) {
      const [o] = M.teles.filter(([x, y]) => x !== nb.x || y !== nb.y);
      s = { b: { x: o[0], y: o[1], o: 'U' }, br, cr };
      ev.push(['teleport', nb.x, nb.y, o[0], o[1]]);
    }
    if (s.b.o === 'U' && M.goal && s.b.x === M.goal.x && s.b.y === M.goal.y) return { st: s, res: 'win', ev };
    return { st: s, res: 'ok', ev };
  }

  const initial = (M) => ({ b: { ...M.start }, br: 0, cr: 0 });
  const key = (s) => `${s.b.x},${s.b.y},${s.b.o},${s.br},${s.cr}`;

  // Shortest solution as a list of directions, or null. Also returns states explored.
  function solve(M, limit = 200000) {
    const s0 = initial(M);
    const prev = new Map([[key(s0), null]]);
    const q = [s0];
    for (let qi = 0; qi < q.length && prev.size < limit; qi++) {
      const s = q[qi];
      for (const d of 'NESW') {
        const r = step(M, s, d);
        if (r.res === 'blocked' || r.res === 'fall' || r.res === 'lava' || r.res === 'break') continue;
        const k = key(r.st);
        if (prev.has(k)) continue;
        prev.set(k, [key(s), d, s]);
        if (r.res === 'win') {
          const path = [];
          for (let kk = k; prev.get(kk); kk = prev.get(kk)[0]) path.unshift(prev.get(kk)[1]);
          return { path, explored: prev.size };
        }
        q.push(r.st);
      }
    }
    return { path: null, explored: prev.size };
  }

  const api = { DIRS, ARROW, parse, cells, roll, step, solve, initial, tileAt, solid };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TumbleEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
