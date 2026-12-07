/* Sprout Splash engine: a cell-based water simulation shared by the game and the level generator. */
(function (root) {
  'use strict';
  const COLS = 24, ROWS = 36, K = 4, W = COLS * K, H = ROWS * K;
  const T = { EMPTY: 0, DIRT: 1, ROCK: 2, MOSS: 3, GATE: 4, STONE: 5, TARGET: 6 };
  const F = { NONE: 0, WATER: 1, POISON: 2, LAVA: 3 };

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  function create(level, seed) {
    const N = W * H;
    const ter = new Uint8Array(N), flu = new Uint8Array(N), gid = new Int16Array(N).fill(-1), mark = new Uint32Array(N);
    let moss = 0;
    for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
      const ch = level.map[cy][cx];
      let t = T.EMPTY, f = F.NONE;
      if (ch === '#') t = T.DIRT; else if (ch === 'R') t = T.ROCK; else if (ch === 'M') t = T.MOSS;
      else if (ch === 'G') t = T.GATE; else if (ch === 'T') t = T.TARGET;
      else if (ch === 'W') f = F.WATER; else if (ch === 'P') f = F.POISON; else if (ch === 'L') f = F.LAVA;
      if (t === T.MOSS) moss += K * K;
      for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) {
        const i = (cy * K + dy) * W + cx * K + dx;
        ter[i] = t; flu[i] = f;
      }
    }
    // gates: 4-connected groups of G characters
    const gates = [];
    const seen = new Set();
    for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
      if (level.map[cy][cx] !== 'G' || seen.has(cy * COLS + cx)) continue;
      const g = { id: gates.length, open: false, x0: 1e9, y0: 1e9, x1: -1, y1: -1, chars: [] };
      const st = [[cx, cy]]; seen.add(cy * COLS + cx);
      while (st.length) {
        const [x, y] = st.pop();
        g.chars.push([x, y]);
        g.x0 = Math.min(g.x0, x * K); g.y0 = Math.min(g.y0, y * K); g.x1 = Math.max(g.x1, x * K + K); g.y1 = Math.max(g.y1, y * K + K);
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || seen.has(ny * COLS + nx) || level.map[ny][nx] !== 'G') continue;
          seen.add(ny * COLS + nx); st.push([nx, ny]);
        }
      }
      for (const [x, y] of g.chars) for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) gid[(y * K + dy) * W + x * K + dx] = g.id;
      gates.push(g);
    }
    let tx0 = 1e9, tx1 = -1, ty0 = 1e9, ty1 = -1;
    for (let i = 0; i < N; i++) if (ter[i] === T.TARGET) {
      const x = i % W, y = (i / W) | 0;
      tx0 = Math.min(tx0, x); tx1 = Math.max(tx1, x + 1); ty0 = Math.min(ty0, y); ty1 = Math.max(ty1, y + 1);
    }
    const w = {
      W, H, K, ter, flu, gid, mark, gates,
      stars: (level.stars || []).map(([cx, cy]) => ({ x: cx * K + K / 2, y: cy * K + K / 2, got: false })),
      target: { x0: tx0, x1: tx1, y0: ty0, y1: ty1 },
      need: level.need || Infinity, fill: 0, poisoned: false, n: 0,
      rand: rng(seed || 7), mossBudget: Math.round(moss * 0.6),
      water: 0, poison: 0, events: [], dirty: null,
    };
    count(w);
    w.water0 = w.water;
    return w;
  }

  function count(w) {
    let a = 0, b = 0;
    const f = w.flu;
    for (let i = 0; i < f.length; i++) { if (f[i] === 1) a++; else if (f[i] === 2) b++; }
    w.water = a; w.poison = b;
  }

  function markDirty(w, x, y) {
    const d = w.dirty;
    if (!d) w.dirty = { x0: x, y0: y, x1: x, y1: y };
    else { if (x < d.x0) d.x0 = x; if (x > d.x1) d.x1 = x; if (y < d.y0) d.y0 = y; if (y > d.y1) d.y1 = y; }
  }

  function passable(w, j) {
    const t = w.ter[j];
    return t === 0 || (t === 4 && w.gates[w.gid[j]].open);
  }

  function consume(w, i, f, x, y) {
    w.flu[i] = 0;
    if (f === 1) { w.fill++; if (w.fill % 6 === 0) w.events.push({ type: 'drink', x, y }); }
    else if (f === 2) { w.poisoned = true; w.events.push({ type: 'poison', x, y }); }
  }

  function step(w) {
    const st = ++w.n;
    const { ter, flu, mark } = w;
    const rand = w.rand;
    for (let y = H - 1; y >= 0; y--) {
      const ltr = ((y + st) & 1) === 0;
      const row = y * W;
      for (let k = 0; k < W; k++) {
        const x = ltr ? k : W - 1 - k;
        const i = row + x;
        const f = flu[i];
        if (!f || mark[i] === st) continue;
        if (f === 3 && st % 3) continue;
        if (y + 1 < H) {
          const j = i + W;
          if (ter[j] === 6 && f !== 3) { if (rand() < 0.22) consume(w, i, f, x, y); continue; }
          if (!flu[j] && passable(w, j)) { flu[j] = f; flu[i] = 0; mark[j] = st; continue; }
          const d0 = rand() < 0.5 ? -1 : 1;
          let done = false;
          for (let s = 0; s < 2 && !done; s++) {
            const d = s ? -d0 : d0, nx = x + d;
            if (nx < 0 || nx >= W) continue;
            const jj = j + d;
            if (ter[jj] === 6 && f !== 3) { if (rand() < 0.22) consume(w, i, f, x, y); done = true; }
            else if (!flu[jj] && passable(w, jj) && passable(w, i + d)) { flu[jj] = f; flu[i] = 0; mark[jj] = st; done = true; }
          }
          if (done) continue;
        }
        const spread = f === 1 ? 4 : f === 2 ? 3 : 1;
        const d0 = rand() < 0.5 ? -1 : 1;
        for (let s = 0; s < 2; s++) {
          const d = s ? -d0 : d0;
          let p = i, px = x;
          for (let m = 0; m < spread; m++) {
            const nx = px + d;
            if (nx < 0 || nx >= W) break;
            const q = p + d;
            if (flu[q] || !passable(w, q)) break;
            p = q; px = nx;
            if (y + 1 < H && !flu[q + W] && passable(w, q + W)) break;
          }
          if (p !== i) { flu[p] = f; flu[i] = 0; mark[p] = st; break; }
        }
      }
    }
    react(w);
    if (st % 4 === 0) stars(w);
  }

  function react(w) {
    const { ter, flu } = w;
    const rand = w.rand;
    let a = 0, b = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, f = flu[i];
      if (!f) continue;
      if (f === 1) a++; else if (f === 2) b++;
      for (let n = 0; n < 4; n++) {
        const nx = x + (n === 0 ? 1 : n === 1 ? -1 : 0), ny = y + (n === 2 ? 1 : n === 3 ? -1 : 0);
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx, g = flu[j], t = ter[j];
        if (f === 1) {
          if (g === 2 && rand() < 0.25) { flu[i] = 2; a--; b++; break; }
          if (g === 3) { flu[i] = 0; flu[j] = 0; ter[j] = 5; a--; markDirty(w, nx, ny); if (rand() < 0.3) w.events.push({ type: 'steam', x, y }); break; }
          if (t === 3 && w.mossBudget > 0 && rand() < 0.3) { flu[i] = 0; ter[i] = 3; w.mossBudget--; a--; markDirty(w, x, y); break; }
        } else if (f === 2) {
          if (g === 3) { flu[i] = 0; flu[j] = 0; ter[j] = 5; b--; markDirty(w, nx, ny); if (rand() < 0.3) w.events.push({ type: 'steam', x, y }); break; }
          if (t === 3 && rand() < 0.2) { ter[j] = 0; markDirty(w, nx, ny); }
        } else if (f === 3) {
          if (t === 3 && rand() < 0.2) { ter[j] = 0; markDirty(w, nx, ny); if (rand() < 0.2) w.events.push({ type: 'steam', x: nx, y: ny }); }
        }
      }
    }
    w.water = a; w.poison = b;
  }

  function stars(w) {
    for (const s of w.stars) {
      if (s.got) continue;
      const r = 5;
      search: for (let y = Math.max(0, s.y - r); y <= Math.min(H - 1, s.y + r); y++)
        for (let x = Math.max(0, s.x - r); x <= Math.min(W - 1, s.x + r); x++)
          if (w.flu[y * W + x] === 1) { s.got = true; w.events.push({ type: 'star', x: s.x, y: s.y }); break search; }
    }
  }

  /** Dig a disc of dirt; returns the number of cells removed. */
  function dig(w, cx, cy, r) {
    let n = 0;
    const r2 = r * r;
    for (let y = Math.max(1, Math.floor(cy - r)); y <= Math.min(H - 2, Math.ceil(cy + r)); y++)
      for (let x = Math.max(1, Math.floor(cx - r)); x <= Math.min(W - 2, Math.ceil(cx + r)); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy > r2) continue;
        const i = y * W + x;
        if (w.ter[i] === 1) { w.ter[i] = 0; n++; markDirty(w, x, y); }
      }
    return n;
  }

  /** Clear whole map characters of dirt (used by the level checker). */
  function digChar(w, cx, cy) {
    for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) {
      const i = (cy * K + dy) * W + cx * K + dx;
      if (w.ter[i] === 1) w.ter[i] = 0;
    }
  }

  function gateAt(w, x, y, pad) {
    for (const g of w.gates) if (x >= g.x0 - pad && x <= g.x1 + pad && y >= g.y0 - pad && y <= g.y1 + pad) return g;
    return null;
  }

  function status(w) {
    if (w.poisoned) return 'poison';
    if (w.fill >= w.need) return 'won';
    if (w.water + w.fill < w.need) return 'dry';
    return 'play';
  }

  const api = { COLS, ROWS, K, W, H, T, F, rng, create, step, dig, digChar, gateAt, status, markDirty };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SproutEngine = api;
})(this);
