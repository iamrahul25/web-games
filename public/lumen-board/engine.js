/* Lumen Board engine: level generation, rotation and power flow. No DOM. */
(function (root) {
  // Bits: N=1, E=2, S=4, W=8. Each entry: dx, dy, bit, opposite bit.
  const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];

  // [cols, rows, bulbs, decoy density, path windiness]
  const LEVELS = [
    [3, 3, 1, 0, 0.5], [3, 3, 2, 0, 0.5], [4, 4, 2, 0.1, 0.5], [4, 4, 3, 0.15, 0.55],
    [4, 5, 3, 0.2, 0.55], [5, 5, 3, 0.25, 0.6], [5, 5, 4, 0.3, 0.6], [5, 6, 4, 0.3, 0.65],
    [6, 6, 4, 0.35, 0.65], [6, 6, 5, 0.35, 0.7], [6, 6, 5, 0.4, 0.7], [6, 7, 5, 0.4, 0.7],
    [6, 7, 6, 0.45, 0.72], [7, 7, 6, 0.45, 0.72], [7, 7, 7, 0.5, 0.75], [7, 8, 7, 0.5, 0.75],
    [7, 8, 8, 0.55, 0.78], [8, 8, 8, 0.55, 0.78], [8, 8, 9, 0.6, 0.8], [8, 9, 10, 0.65, 0.8],
  ];

  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rotMask = (m, r) => {
    r = ((r % 4) + 4) % 4;
    for (let i = 0; i < r; i++) m = ((m << 1) | (m >> 3)) & 15;
    return m;
  };
  const bits = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
  // Fewest clockwise turns from rotation r back to the solved shape.
  const turnsToSolve = (base, r) => {
    for (let k = 0; k < 4; k++) if (rotMask(base, r + k) === base) return k;
    return 0;
  };

  function tryGen(cols, rows, K, decoy, windy, r) {
    const n = cols * rows;
    const xy = (c) => [c % cols, Math.floor(c / cols)];
    const sx = cols > 3 ? 1 + Math.floor(r() * (cols - 2)) : Math.floor(r() * cols);
    const sy = rows > 3 ? 1 + Math.floor(r() * (rows - 2)) : Math.floor(r() * rows);
    const src = sy * cols + sx;

    // Growing-tree spanning tree: newest cell (winding) or a random one (bushy).
    const parent = new Array(n).fill(-1), mask = new Array(n).fill(0), dist = new Array(n).fill(0);
    const seen = new Uint8Array(n);
    seen[src] = 1;
    const active = [src];
    while (active.length) {
      const ai = r() < windy ? active.length - 1 : Math.floor(r() * active.length);
      const c = active[ai];
      const [x, y] = xy(c);
      const opts = [];
      for (const [dx, dy, b, o] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nc = ny * cols + nx;
        if (!seen[nc]) opts.push([nc, b, o]);
      }
      if (!opts.length) { active.splice(ai, 1); continue; }
      const [nc, b, o] = opts[Math.floor(r() * opts.length)];
      mask[c] |= b; mask[nc] |= o;
      parent[nc] = c; dist[nc] = dist[c] + 1; seen[nc] = 1;
      active.push(nc);
    }

    // Bulbs sit on far-away leaves, spread apart.
    const leaves = [];
    for (let c = 0; c < n; c++) if (c !== src && bits(mask[c]) === 1 && dist[c] >= 2) leaves.push(c);
    if (leaves.length < K) return null;
    const ranked = leaves.map((c) => [c, dist[c] + r() * 3]).sort((a, b) => b[1] - a[1]).map((a) => a[0]);
    const chosen = [];
    for (const gap of [3, 2, 1]) {
      for (const c of ranked) {
        if (chosen.length >= K || chosen.includes(c)) continue;
        const [x, y] = xy(c);
        if (chosen.every((d) => { const [a, b] = xy(d); return Math.abs(a - x) + Math.abs(b - y) >= gap; })) chosen.push(c);
      }
    }
    if (chosen.length < K) return null;

    // Keep only the wires on the way from the plug to a bulb.
    const keep = new Uint8Array(n);
    for (const b of chosen) for (let c = b; c !== -1 && !keep[c]; c = parent[c]) keep[c] = 1;
    let kept = 0;
    for (let c = 0; c < n; c++) kept += keep[c];
    if (kept < Math.max(4, Math.round(n * (n <= 9 ? 0.4 : 0.45)))) return null;

    const tiles = [];
    for (let c = 0; c < n; c++) {
      const [x, y] = xy(c);
      let base = 0;
      if (keep[c]) {
        for (const [dx, dy, b] of DIRS) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          if ((mask[c] & b) && keep[ny * cols + nx]) base |= b;
        }
      }
      let kind = c === src ? 'src' : chosen.includes(c) ? 'bulb' : keep[c] ? 'wire' : 'empty';
      if (kind === 'empty' && r() < decoy) {
        const shapes = [1, 1, 5, 3, 3, 7];
        base = rotMask(shapes[Math.floor(r() * shapes.length)], Math.floor(r() * 4));
        kind = 'decoy';
      }
      tiles.push({ kind, base, rot: 0 });
    }

    // Scramble every rotatable tile.
    for (const t of tiles) if (t.base) t.rot = Math.floor(r() * 4);
    const L = { cols, rows, tiles, src };
    let par = 0;
    tiles.forEach((t) => { if (t.kind !== 'decoy' && t.base) par += turnsToSolve(t.base, t.rot); });
    if (par < Math.max(2, Math.round(kept * 0.6))) return null;
    if (power(L).won) return null;
    L.par = par;
    return L;
  }

  function build(i) {
    const [cols, rows, K, decoy, windy] = LEVELS[i];
    for (let a = 0; a < 2000; a++) {
      const L = tryGen(cols, rows, K, decoy, windy, rng(7919 * (i + 1) + a * 104729));
      if (L) { L.index = i; L.bulbs = K; return L; }
    }
    throw new Error('Could not build level ' + (i + 1));
  }

  // Flood power from the plug. Returns powered flags, BFS depth, lit count and win state.
  function power(L) {
    const { cols, rows, tiles, src } = L;
    const on = new Uint8Array(tiles.length), depth = new Array(tiles.length).fill(0);
    const q = [src];
    on[src] = 1;
    while (q.length) {
      const c = q.shift();
      const m = rotMask(tiles[c].base, tiles[c].rot);
      const x = c % cols, y = Math.floor(c / cols);
      for (const [dx, dy, b, o] of DIRS) {
        if (!(m & b)) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nc = ny * cols + nx;
        if (on[nc] || !(rotMask(tiles[nc].base, tiles[nc].rot) & o)) continue;
        on[nc] = 1; depth[nc] = depth[c] + 1;
        q.push(nc);
      }
    }
    let lit = 0, total = 0;
    tiles.forEach((t, c) => { if (t.kind === 'bulb') { total++; if (on[c]) lit++; } });
    return { on, depth, lit, total, won: total > 0 && lit === total };
  }

  const api = { LEVELS, build, power, rotMask, turnsToSolve, bits };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LumenEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
