/* Dockfall: the rules, no drawing. npm run check:dockfall tests this file. */
const Engine = (() => {
  'use strict';
  const W = 10, TOP = 4, H = TOP + 20;            // four hidden rows above the twenty you see
  const NAMES = 'IOTSZJL';
  const BASE = {
    I: [4, [0, 1], [1, 1], [2, 1], [3, 1]], O: [2, [0, 0], [1, 0], [0, 1], [1, 1]], T: [3, [1, 0], [0, 1], [1, 1], [2, 1]],
    S: [3, [1, 0], [2, 0], [0, 1], [1, 1]], Z: [3, [0, 0], [1, 0], [1, 1], [2, 1]], J: [3, [0, 0], [0, 1], [1, 1], [2, 1]], L: [3, [2, 0], [0, 1], [1, 1], [2, 1]],
  };
  // SHAPES[type][rotation] = [{x, y, m}]: m says which neighbours belong to the same piece (1 up, 2 right, 4 down, 8 left)
  const SHAPES = {};
  for (const k of NAMES) {
    const [n, ...cells] = BASE[k]; let c = cells; SHAPES[k] = [];
    for (let r = 0; r < 4; r++) {
      const has = (x, y) => c.some((p) => p[0] === x && p[1] === y);
      SHAPES[k].push(c.map(([x, y]) => ({ x, y, m: (has(x, y - 1) ? 1 : 0) | (has(x + 1, y) ? 2 : 0) | (has(x, y + 1) ? 4 : 0) | (has(x - 1, y) ? 8 : 0) })));
      c = c.map(([x, y]) => [n - 1 - y, x]);
    }
  }
  // Wall kicks, as [dx, dy] with y up: what to try when a turn doesn't fit where it is
  const K = { '01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]] };
  const KI = { '01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]] };
  for (const t of [K, KI]) for (const k of Object.keys(t)) t[k[1] + k[0]] = t[k].map(([x, y]) => [-x || 0, -y || 0]);
  const K180 = [[0, 0], [0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0]];

  const MODES = {
    endless: { speedUp: true }, rush: { goal: 40, level: 1 }, tide: { time: 120000, level: 3 }, calm: { level: 1, endless: true, lock: 1000 },
  };
  const fallMs = (level) => 1000 * Math.pow(0.8 - (Math.min(level, 20) - 1) * 0.007, Math.min(level, 20) - 1);

  class Game {
    constructor(mode, start, on, seed) {
      this.mode = mode; this.rule = MODES[mode]; this.on = on || (() => {});
      this.rng = (seed === undefined ? Math.random() * 2 ** 32 : seed) >>> 0;
      this.b = Array.from({ length: H }, () => Array(W).fill(null));
      this.start = this.rule.level || start || 1;
      this.lines = 0; this.score = 0; this.ms = 0; this.pieces = 0; this.combo = -1; this.b2b = false; this.maxCombo = 0; this.fours = 0;
      this.bag = []; this.q = []; this.held = null; this.canHold = true; this.p = null;
      this.state = 'play'; this.soft = false; this.buffer = null; this.clearing = null;
      this.refill();
    }
    begin() { this.spawn(); }
    get level() { return this.start + Math.floor(this.lines / 10); }          // ships sent, plus one
    get pace() { return this.rule.speedUp ? this.level : this.start; }        // how fast cargo falls
    rand() { let t = (this.rng = (this.rng + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    refill() {
      while (this.q.length < 6) {
        if (!this.bag.length) { this.bag = [...NAMES]; for (let i = 6; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } }
        this.q.push(this.bag.pop());
      }
    }
    cells(p = this.p, y = p.y) { return SHAPES[p.t][p.r].map((c) => ({ x: p.x + c.x, y: y + c.y, m: c.m })); }
    full(x, y) { return x < 0 || x >= W || y >= H || (y >= 0 && this.b[y][x] !== null); }
    fits(t, r, x, y) { return SHAPES[t][r].every((c) => !this.full(x + c.x, y + c.y)); }
    spawn(type) {
      if (!type) { type = this.q.shift(); this.refill(); }
      const p = { t: type, r: 0, x: type === 'O' ? 4 : 3, y: TOP - 2 };
      const buf = this.buffer; this.buffer = null;
      this.fall = 0; this.lockT = 0; this.resets = 0; this.turned = -1;
      if (!this.fits(p.t, p.r, p.x, p.y)) {
        if (!this.rule.endless) { this.p = null; this.end('top'); return; }
        this.relief();
      }
      this.p = p; this.low = p.y;
      if (this.fits(p.t, p.r, p.x, p.y + 1)) p.y++;
      if (this.fits(p.t, p.r, p.x, p.y + 1) && this.fits(p.t, p.r, p.x, p.y + 2)) p.y++;      // with room to spare, start where the whole piece shows
      this.low = p.y; this.on('spawn', p);
      if (buf === 'hold') this.hold(); else if (buf !== null) this.rotate(buf);
    }
    relief() {                                                                // calm water: make room instead of losing
      this.b.splice(H - 10, 10); while (this.b.length < H) this.b.unshift(Array(W).fill(null));
      for (const c of this.b[H - 1]) if (c) c.m &= ~4;
      this.on('relief');
    }
    grounded() { return !this.fits(this.p.t, this.p.r, this.p.x, this.p.y + 1); }
    touch() { if (this.resets < 15) { this.resets++; this.lockT = 0; } }
    sink() { if (this.p.y > this.low) { this.low = this.p.y; this.resets = 0; this.lockT = 0; } }
    move(d) {
      if (this.state !== 'play' || !this.p) return false;
      const p = this.p; if (!this.fits(p.t, p.r, p.x + d, p.y)) return false;
      p.x += d; this.turned = -1; this.touch(); this.on('move'); return true;
    }
    rotate(d) {                                                               // 1 right, -1 left, 2 half turn
      if (this.state === 'clear') { this.buffer = d; return false; }
      if (this.state !== 'play' || !this.p) return false;
      const p = this.p; if (p.t === 'O') { this.on('rotate'); return true; }
      const to = (p.r + d + 4) % 4, kicks = d === 2 ? K180 : (p.t === 'I' ? KI : K)['' + p.r + to];
      for (let i = 0; i < kicks.length; i++) {
        const x = p.x + kicks[i][0], y = p.y - kicks[i][1];
        if (this.fits(p.t, to, x, y)) { p.r = to; p.x = x; p.y = y; this.turned = i; this.touch(); this.sink(); this.on('rotate'); return true; }
      }
      return false;
    }
    down() {
      const p = this.p; if (!this.fits(p.t, p.r, p.x, p.y + 1)) return false;
      p.y++; this.turned = -1; this.sink(); return true;
    }
    softStep() { if (this.state !== 'play' || !this.p || !this.down()) return false; this.score++; this.fall = 0; this.on('soft'); return true; }
    ghostY() { let y = this.p.y; while (this.fits(this.p.t, this.p.r, this.p.x, y + 1)) y++; return y; }
    hardDrop() {
      if (this.state !== 'play' || !this.p) return false;
      const from = this.p.y, to = this.ghostY(); if (to > from) { this.p.y = to; this.turned = -1; this.score += (to - from) * 2; }
      this.on('drop', { from, to, cells: this.cells() }); this.lock(true); return true;
    }
    hold() {
      if (this.state === 'clear') { this.buffer = 'hold'; return false; }
      if (this.state !== 'play' || !this.p || !this.canHold) return false;
      const was = this.held; this.held = this.p.t; this.canHold = false;
      this.on('hold'); this.spawn(was || undefined); return true;
    }
    spin() {                                                                  // a T turned into a tight corner: 0 no, 1 small, 2 full
      const p = this.p; if (p.t !== 'T' || this.turned < 0) return 0;
      const c = [[0, 0], [2, 0], [2, 2], [0, 2]].map(([x, y]) => this.full(p.x + x, p.y + y));
      if (c.filter(Boolean).length < 3) return 0;
      return (c[p.r] && c[(p.r + 1) % 4]) || this.turned === 4 ? 2 : 1;
    }
    lock(hard) {
      const spin = this.spin(), cells = this.cells(), t = this.p.t;
      cells.forEach((c, i) => { if (c.y >= 0) this.b[c.y][c.x] = { t, m: c.m, g: i === 2 ? 1 : 0 }; });
      this.p = null; this.canHold = true; this.pieces++;
      const rows = []; for (let y = 0; y < H; y++) if (this.b[y].every(Boolean)) rows.push(y);
      this.on('lock', { cells, hard, t });
      const n = rows.length, L = this.rule.speedUp ? this.level : 1;
      if (!n && cells.every((c) => c.y < TOP) && !this.rule.endless) { this.end('top'); return; }
      let pts = spin === 2 ? [400, 800, 1200, 1600][n] : spin === 1 ? [100, 200, 400][n] : [0, 100, 300, 500, 800][n];
      if (n) {
        const big = n === 4 || spin > 0, b2b = big && this.b2b; if (b2b) pts *= 1.5; this.b2b = big;
        this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); pts += 50 * this.combo;
        const empty = this.b.every((r, y) => rows.includes(y) || r.every((c) => !c)); if (empty) pts += [0, 800, 1200, 1800, 2000][n];
        if (n === 4) this.fours++;
        const before = this.level; pts *= L; this.score += pts; this.lines += n;
        const colors = rows.map((y) => this.b[y][4].t);
        this.clearing = rows; this.state = 'clear'; this.clearT = this.clearMs = n === 4 ? 380 : 250;
        this.on('clear', { rows, n, spin, b2b, combo: this.combo, empty, pts, colors, up: this.level > before });
      } else {
        this.combo = -1; if (spin) { pts *= L; this.score += pts; this.on('spin', { spin, pts }); }
        this.spawn();
      }
    }
    finishClear() {
      const rows = this.clearing; this.clearing = null; this.state = 'play';
      for (const y of rows) { if (y > 0) for (const c of this.b[y - 1]) if (c) c.m &= ~4; if (y < H - 1) for (const c of this.b[y + 1]) if (c) c.m &= ~1; }
      for (const y of rows) { this.b.splice(y, 1); this.b.unshift(Array(W).fill(null)); }
      this.on('collapse', rows);
      if (this.rule.goal && this.lines >= this.rule.goal) { this.end('done'); return; }
      this.spawn();
    }
    end(why) { if (this.state === 'over') return; this.state = 'over'; this.on('over', why); }
    tick(dt) { while (dt > 0 && this.state !== 'over') { const s = Math.min(dt, 8); dt -= s; this.step(s); } }
    step(dt) {
      if (!(this.state === 'clear' && this.rule.goal && this.lines >= this.rule.goal)) this.ms += dt;   // the clock stops on the last row
      if (this.rule.time && this.ms >= this.rule.time) { this.ms = this.rule.time; this.end('time'); return; }
      if (this.state === 'clear') { this.clearT -= dt; if (this.clearT <= 0) this.finishClear(); return; }
      if (!this.p) return;
      if (this.grounded()) { this.fall = 0; this.lockT += dt; if (this.lockT >= (this.rule.lock || 500)) this.lock(false); return; }
      const every = this.soft ? Math.min(fallMs(this.pace), 42) : fallMs(this.pace);
      this.fall += dt;
      while (this.fall >= every && this.p && this.down()) { this.fall -= every; if (this.soft) { this.score++; this.on('soft'); } }
    }
    save() {
      if (this.state === 'over') return null;
      const s = {}; for (const k of ['mode', 'start', 'rng', 'lines', 'score', 'ms', 'pieces', 'combo', 'b2b', 'maxCombo', 'fours', 'bag', 'q', 'held', 'canHold']) s[k] = this[k];
      // a save taken while rows are being lifted keeps the piece that comes next, so nothing is lost
      const copy = new Game(this.mode, this.start); copy.b = this.b.map((r) => r.map((c) => c && { ...c }));
      if (this.clearing) { copy.clearing = this.clearing; copy.spawn = () => {}; copy.rule = {}; copy.finishClear(); }
      s.b = copy.b.map((r) => r.map((c) => c ? c.t + c.m.toString(16) + c.g : '...').join('')).join('');
      s.p = this.p && this.p.t; return s;
    }
    static load(s, on) {
      if (!s || !MODES[s.mode] || typeof s.b !== 'string' || s.b.length !== W * H * 3 || !Array.isArray(s.q)) return null;
      const g = new Game(s.mode, s.start, on);
      for (const k of Object.keys(s)) if (k !== 'b' && k !== 'p' && k !== 'mode') g[k] = s[k];
      g.b = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => { const v = s.b.substr((y * W + x) * 3, 3); return v[0] === '.' ? null : { t: v[0], m: parseInt(v[1], 16), g: +v[2] }; }));
      if (s.p) g.q.unshift(s.p);
      return g;
    }
  }
  return { Game, SHAPES, W, H, TOP, NAMES, fallMs };
})();
if (typeof module !== 'undefined') module.exports = Engine;
