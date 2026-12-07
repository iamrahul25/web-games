/* Glaze engine: loop-closing rotation puzzle. Generation, rotation, solve check. No DOM. */
(function (root) {
  // Bits: N=1, E=2, S=4, W=8.
  const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];

  // [cols, rows, density, pinned, double-turn, twin pairs]
  const LEVELS = [
    [3, 4, 0.55, 0, 0, 0], [4, 4, 0.55, 0, 0, 0], [4, 5, 0.6, 0, 0, 0], [5, 5, 0.6, 0, 0, 0],
    [5, 6, 0.62, 0, 0, 0], [5, 6, 0.62, 3, 0, 0], [6, 6, 0.65, 3, 0, 0], [6, 7, 0.65, 0, 3, 0],
    [6, 7, 0.68, 0, 5, 0], [6, 8, 0.68, 2, 4, 0], [6, 8, 0.7, 0, 0, 2], [7, 8, 0.7, 0, 0, 3],
    [7, 9, 0.7, 3, 0, 2], [7, 9, 0.72, 0, 5, 2], [7, 10, 0.72, 3, 4, 3], [8, 10, 0.72, 0, 0, 0],
    [8, 10, 0.74, 0, 6, 0], [8, 11, 0.74, 0, 0, 4], [8, 11, 0.75, 4, 5, 3], [8, 12, 0.75, 4, 6, 4],
    [8, 12, 0.76, 2, 8, 2], [8, 12, 0.78, 0, 4, 5], [8, 12, 0.78, 5, 6, 4], [8, 12, 0.8, 3, 8, 5],
    [8, 12, 0.82, 4, 9, 6],
  ];

  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rotMask = (m, r) => { r = ((r % 4) + 4) % 4; for (let i = 0; i < r; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
  const bits = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
  const symmetric = (m) => rotMask(m, 2) === m; // straights, crosses, empty
  // Clockwise turns of `step` quarter-turns each needed to get back to the solved shape (Infinity if impossible).
  function turnsToSolve(base, rot, step = 1) {
    for (let k = 0; k < 4; k++) if (rotMask(base, rot + k * step) === base) return k;
    return Infinity;
  }

  function tryGen(cols, rows, dens, nPin, nDbl, nTwin, r) {
    const n = cols * rows, mask = new Array(n).fill(0);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = y * cols + x;
      if (x + 1 < cols && r() < dens) { mask[c] |= 2; mask[c + 1] |= 8; }
      if (y + 1 < rows && r() < dens) { mask[c] |= 4; mask[c + cols] |= 1; }
    }
    const filled = mask.filter(Boolean).length;
    if (filled < n * 0.8) return null;
    const ends = mask.filter((m) => bits(m) === 1).length;
    if (ends > n * 0.2) return null;

    const tiles = mask.map((base) => ({ base, rot: 0, kind: base ? 'free' : 'empty', twin: -1 }));
    const pool = () => tiles.map((t, i) => i).filter((i) => tiles[i].kind === 'free' && !symmetric(tiles[i].base) && bits(tiles[i].base) < 4);
    const pick = (arr) => arr.splice(Math.floor(r() * arr.length), 1)[0];
    let p = pool();
    for (let k = 0; k < nPin; k++) { if (!p.length) return null; tiles[pick(p)].kind = 'pin'; }
    p = pool();
    for (let k = 0; k < nDbl; k++) { if (!p.length) return null; tiles[pick(p)].kind = 'dbl'; }
    p = pool();
    for (let k = 0; k < nTwin; k++) {
      if (p.length < 2) return null;
      const a = pick(p), b = pick(p);
      tiles[a].kind = tiles[b].kind = 'twin';
      tiles[a].twin = b; tiles[b].twin = a; tiles[a].pair = tiles[b].pair = k;
    }
    // Scramble within what each tile can reach.
    for (let i = 0; i < n; i++) {
      const t = tiles[i];
      if (t.kind === 'free') t.rot = Math.floor(r() * 4);
      if (t.kind === 'dbl') t.rot = 2;
      if (t.kind === 'twin' && t.twin > i) { const k = 1 + Math.floor(r() * 3); t.rot = k; tiles[t.twin].rot = k; }
    }
    const L = { cols, rows, tiles };
    if (solved(L)) return null;
    L.par = par(L);
    if (L.par < Math.max(3, filled * 0.45)) return null;
    return L;
  }

  function par(L) {
    let s = 0;
    L.tiles.forEach((t, i) => {
      if (t.kind === 'free') s += turnsToSolve(t.base, t.rot);
      if (t.kind === 'dbl') s += turnsToSolve(t.base, t.rot, 2);
      if (t.kind === 'twin' && t.twin > i) {
        const o = L.tiles[t.twin];
        for (let k = 0; k < 4; k++) if (rotMask(t.base, t.rot + k) === t.base && rotMask(o.base, o.rot + k) === o.base) { s += k; break; }
      }
    });
    return s;
  }

  const cur = (t) => rotMask(t.base, t.rot);

  // Every open end must meet a matching end. Returns { done, open: per-tile has-loose-end }.
  function check(L) {
    const { cols, rows, tiles } = L;
    const open = new Uint8Array(tiles.length);
    let done = true;
    for (let c = 0; c < tiles.length; c++) {
      const m = cur(tiles[c]);
      if (!m) continue;
      const x = c % cols, y = Math.floor(c / cols);
      for (const [dx, dy, b, o] of DIRS) {
        if (!(m & b)) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || !(cur(tiles[ny * cols + nx]) & o)) { open[c] = 1; done = false; }
      }
    }
    return { done, open };
  }
  const solved = (L) => check(L).done;

  function build(i) {
    const [c, r0, d, pin, dbl, twin] = LEVELS[i];
    for (let a = 0; a < 5000; a++) {
      const L = tryGen(c, r0, d, pin, dbl, twin, rng(15485863 * (i + 1) + a * 7919));
      if (L) { L.index = i; return L; }
    }
    throw new Error('Could not build level ' + (i + 1));
  }

  const api = { LEVELS, build, check, rotMask, bits, turnsToSolve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GlazeEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
