/* Dunefall: the rules, no drawing. Blocks fall, land and crumble into grains of sand; a band of one color that reaches
   from the left wall to the right wall is swept away. npm run check:dunefall tests this file. */
const Engine = (() => {
  'use strict';
  const COLS = 10, ROWS = 20, G = 8;              // the glass is 10 x 20 blocks, each block 8 x 8 grains
  const W = COLS * G, H = ROWS * G, N = W * H;
  const SIM_HZ = 120, SWEEP_TIME = 0.5, LOCK_TIME = 0.32, SPAWN_TIME = 0.12, SOFT = 260;
  const COLORS = [null, 'Clay', 'Saffron', 'Jade', 'Lapis', 'Plum'];
  const SWEEPS_PER_LEVEL = 5;
  /** Sand colors in play at a level: three to start, a fourth from level 3, a fifth from level 6. */
  const colorsAt = (level) => (level >= 6 ? 5 : level >= 3 ? 4 : 3);
  /** How fast a block falls, in grains a second. */
  const gravity = (level) => Math.min(240, 16 * Math.pow(1.17, level - 1));
  const SHAPES = {
    I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
  };
  const NAMES = Object.keys(SHAPES);
  // What to try, in grains, when a turn doesn't fit where it is: sideways first, then a little up
  const KICKS = [[0, 0], [-4, 0], [4, 0], [-8, 0], [8, 0], [0, -4], [-4, -4], [4, -4], [0, -8], [-12, 0], [12, 0], [-8, -8], [8, -8]];

  function rng(seed) {                             // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function rotated(m, dir) {
    const n = m.length, o = m.map((r) => r.slice());
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) o[r][c] = dir > 0 ? m[n - 1 - c][r] : m[c][n - 1 - r];
    return o;
  }

  class Game {
    /** on(type, data): 'spawn', 'turn', 'land' {hard}, 'sweep' {n, x, y, chain, pts}, 'swept' {grains: [x, y, color]...}, 'level' {level, color}, 'over' */
    constructor(seed = (Math.random() * 2 ** 32) >>> 0, on = null) {
      this.rand = rng(seed); this.on = on || (() => {});
      this.grid = new Uint8Array(N);               // 0 empty, else color 1..5
      this.tone = new Uint8Array(N);               // shade 0..15 of each grain
      this.mark = new Uint8Array(N);               // grains being swept
      this.occ = new Uint8Array(N);                // where the falling block is: sand can't flow into it
      this.seen = new Uint32Array(N); this.stamp = 0;
      this.queue = new Int32Array(N); this.sweepList = new Int32Array(N); this.sweepN = 0;
      this.occList = new Int32Array(4 * G * G); this.occN = 0;
      this.state = 'play'; this.piece = null; this.bag = []; this.lastColors = [];
      this.score = 0; this.level = 1; this.clears = 0; this.chain = 0; this.bestChain = 0; this.pieces = 0; this.ms = 0;
      this.colorCount = colorsAt(1);
      this.sandActive = false; this.dirty = false; this.simAcc = 0; this.tick_ = 0;
      this.sweepT = 0; this.sweepPts = 0; this.spawnT = 0.35; this.lockT = 0; this.lockResets = 0;
      this.soft = false;
      this.next = this.makePiece();
    }
    rnd(n) { return (this.rand() * n) | 0; }
    drawKind() {
      if (!this.bag.length) { this.bag = NAMES.slice(); for (let i = this.bag.length - 1; i > 0; i--) { const j = this.rnd(i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } }
      return this.bag.pop();
    }
    drawColor() {                                  // random, but never the same color three times running
      const L = this.lastColors; let c;
      do { c = 1 + this.rnd(this.colorCount); } while (L.length >= 2 && L[0] === c && L[1] === c);
      L.unshift(c); L.length = Math.min(L.length, 2); return c;
    }
    makeTones() {                                  // a bevelled, speckled look per block, which the grains keep when they pour
      const a = new Uint8Array(4 * G * G);
      for (let k = 0; k < 4; k++) for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
        let t = 6 + this.rnd(4);
        if (gx === 0 || gy === 0) t = 12 + this.rnd(3);
        else if (gx === G - 1 || gy === G - 1) t = 1 + this.rnd(3);
        else if (gx === 1 || gy === 1) t += 2;
        a[k * G * G + gy * G + gx] = t;
      }
      return a;
    }
    makePiece() { const k = this.drawKind(); return { k, m: SHAPES[k].map((r) => r.slice()), c: this.drawColor(), tones: this.makeTones(), x: 0, y: 0, fy: 0 }; }

    // ---------- where blocks fit ----------
    fits(m, x, y) {
      const n = m.length, grid = this.grid;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!m[r][c]) continue;
        const x0 = x + c * G, y0 = y + r * G;
        if (x0 < 0 || x0 + G > W || y0 + G > H) return false;
        for (let gy = 0; gy < G; gy++) {
          const yy = y0 + gy; if (yy < 0) continue;
          const row = yy * W + x0;
          for (let gx = 0; gx < G; gx++) if (grid[row + gx]) return false;
        }
      }
      return true;
    }
    /** Every grain of a block: fn(index, or -1 above the glass; x; y; tone index; x and y inside its cell). */
    eachGrain(m, x, y, fn) {
      const n = m.length; let k = 0;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!m[r][c]) continue;
        for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
          const xx = x + c * G + gx, yy = y + r * G + gy;
          fn(yy < 0 ? -1 : yy * W + xx, xx, yy, k * G * G + gy * G + gx, gx, gy);
        }
        k++;
      }
    }
    syncOcc() {
      for (let i = 0; i < this.occN; i++) this.occ[this.occList[i]] = 0;
      this.occN = 0;
      const p = this.piece; if (!p) return;
      this.eachGrain(p.m, p.x, p.y, (i) => { if (i >= 0) { this.occ[i] = 1; this.occList[this.occN++] = i; } });
    }
    dropY() { const p = this.piece; let y = p.y; while (this.fits(p.m, p.x, y + 1)) y++; return y; }
    /** The highest row with sand in it (H when the glass is empty). */
    top() { const g = this.grid; for (let i = 0; i < N; i++) if (g[i]) return (i / W) | 0; return H; }

    // ---------- moves ----------
    busy() { return this.state !== 'play' || this.sweepT > 0 || !this.piece; }
    shift(d) {
      const p = this.piece;
      if (this.busy() || !this.fits(p.m, p.x + d, p.y)) return false;
      p.x += d; this.groundedReset(); this.syncOcc(); return true;
    }
    rotate(dir) {
      const p = this.piece;
      if (this.busy()) return false;
      if (p.k === 'O') { this.on('turn'); return true; }
      const m2 = rotated(p.m, dir);
      for (const [dx, dy] of KICKS) {
        if (this.fits(m2, p.x + dx, p.y + dy)) { p.m = m2; p.x += dx; p.y += dy; this.groundedReset(); this.syncOcc(); this.on('turn'); return true; }
      }
      return false;
    }
    groundedReset() { if (this.lockT > 0 && this.lockResets < 14) { this.lockT = 0; this.lockResets++; } }
    hardDrop() {
      if (this.busy()) return false;
      const p = this.piece, y = this.dropY();
      this.score += Math.floor((y - p.y) / G) * 2;
      p.y = y; this.syncOcc(); this.lock(true); return true;
    }

    spawn() {
      const p = this.piece = this.next; this.next = this.makePiece();
      const n = p.m.length;
      let top = 0; while (top < n && !p.m[top].some(Boolean)) top++;
      p.x = Math.round((W - n * G) / 2 / 4) * 4; p.y = -top * G; p.fy = 0;
      this.lockT = 0; this.lockResets = 0;
      this.syncOcc();
      if (!this.fits(p.m, p.x, p.y)) return this.end();
      this.on('spawn');
    }
    lock(hard) {
      const p = this.piece; let over = false;
      this.eachGrain(p.m, p.x, p.y, (i, x, y, ti) => { if (i < 0) { over = true; return; } this.grid[i] = p.c; this.tone[i] = p.tones[ti]; });
      this.piece = null; this.syncOcc(); this.pieces++;
      this.sandActive = true; this.dirty = true; this.chain = 0;
      this.on('land', { hard, piece: p });
      if (over) return this.end();
      this.spawnT = SPAWN_TIME;
    }
    end() { this.state = 'over'; this.piece = null; this.syncOcc(); this.on('over'); }

    // ---------- sand ----------
    step() {
      const grid = this.grid, tone = this.tone, occ = this.occ, rand = this.rand;
      let moved = false;
      this.tick_++;
      for (let y = H - 2; y >= 0; y--) {
        const ltr = ((y + this.tick_) & 1) === 0, row = y * W;
        for (let n = 0; n < W; n++) {
          const x = ltr ? n : W - 1 - n, i = row + x;
          if (!grid[i]) continue;
          let b = i + W;
          if (grid[b] || occ[b]) {
            const d = rand() < 0.5 ? -1 : 1;
            if (x + d >= 0 && x + d < W && !grid[b + d] && !occ[b + d]) b += d;
            else if (x - d >= 0 && x - d < W && !grid[b - d] && !occ[b - d]) b -= d;
            else continue;
          }
          grid[b] = grid[i]; tone[b] = tone[i]; grid[i] = 0; moved = true;
        }
      }
      return moved;
    }
    /** Marks every band of one color (grains touching, corners too) that reaches both walls. */
    findSweeps() {
      const grid = this.grid, seen = this.seen, queue = this.queue, stamp = ++this.stamp;
      this.sweepN = 0; let sx = 0, sy = 0;
      for (let y = 0; y < H; y++) {
        const s = y * W, c = grid[s];
        if (!c || seen[s] === stamp) continue;
        let qh = 0, qt = 0, right = false;
        queue[qt++] = s; seen[s] = stamp;
        while (qh < qt) {
          const i = queue[qh++], x = i % W, yy = (i - x) / W;
          if (x === W - 1) right = true;
          for (let dy = -1; dy <= 1; dy++) {
            const ny = yy + dy; if (ny < 0 || ny >= H) continue;
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx; if (nx < 0 || nx >= W || (dx === 0 && dy === 0)) continue;
              const j = ny * W + nx;
              if (seen[j] !== stamp && grid[j] === c) { seen[j] = stamp; queue[qt++] = j; }
            }
          }
        }
        if (right) for (let k = 0; k < qt; k++) { const i = queue[k]; this.mark[i] = 1; this.sweepList[this.sweepN++] = i; sx += i % W; sy += (i / W) | 0; }
      }
      return this.sweepN ? { n: this.sweepN, x: sx / this.sweepN, y: sy / this.sweepN } : null;
    }
    startSweep(s) {
      this.chain++; this.bestChain = Math.max(this.bestChain, this.chain);
      this.sweepPts = Math.round(s.n * this.chain * (1 + (this.level - 1) * 0.25));
      this.sweepT = SWEEP_TIME;
      this.on('sweep', { n: s.n, x: s.x, y: s.y, chain: this.chain, pts: this.sweepPts });
    }
    finishSweep() {
      const grains = [], every = Math.max(1, Math.floor(this.sweepN / 160));
      for (let k = 0; k < this.sweepN; k++) {
        const i = this.sweepList[k];
        if (k % every === 0) grains.push([i % W, (i / W) | 0, this.grid[i]]);
        this.grid[i] = 0; this.mark[i] = 0;
      }
      this.sweepN = 0; this.score += this.sweepPts; this.clears++;
      this.sandActive = true; this.dirty = true;
      this.on('swept', { grains });
      const level = 1 + Math.floor(this.clears / SWEEPS_PER_LEVEL);
      if (level > this.level) {
        this.level = level;
        const want = colorsAt(level), fresh = want > this.colorCount;
        this.colorCount = want;
        this.on('level', { level, color: fresh ? COLORS[want] : null });
      }
    }

    // ---------- time ----------
    /** Moves the game on by dt seconds. */
    tick(dt) {
      if (this.state !== 'play') return;
      this.ms += dt * 1000;
      if (this.sweepT > 0) { this.sweepT -= dt; if (this.sweepT <= 0) this.finishSweep(); return; }
      this.simAcc += dt;
      while (this.simAcc >= 1 / SIM_HZ) {
        this.simAcc -= 1 / SIM_HZ;
        if (this.sandActive) { this.sandActive = this.step(); if (this.sandActive) this.dirty = true; }
      }
      if (this.dirty) {
        this.dirty = false;
        const s = this.findSweeps();
        if (s) return this.startSweep(s);
      }
      if (!this.piece) { this.spawnT -= dt; if (this.spawnT <= 0) this.spawn(); return; }
      const p = this.piece;
      p.fy += (this.soft ? Math.max(SOFT, gravity(this.level)) : gravity(this.level)) * dt;
      let fell = false;
      while (p.fy >= 1) {
        p.fy -= 1;
        if (this.fits(p.m, p.x, p.y + 1)) { p.y++; fell = true; } else { p.fy = 0; break; }
      }
      if (fell) this.syncOcc();
      if (!this.fits(p.m, p.x, p.y + 1)) {
        this.lockT += dt;
        if (this.lockT >= (this.soft ? LOCK_TIME * 0.45 : LOCK_TIME)) this.lock(false);
      } else this.lockT = 0;
    }
  }
  return { Game, SHAPES, NAMES, COLORS, COLS, ROWS, G, W, H, N, SWEEP_TIME, colorsAt, gravity, rotated };
})();
if (typeof module !== 'undefined') module.exports = Engine;
