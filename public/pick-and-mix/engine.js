// The rules of Pick & Mix. No drawing, no DOM: the game, the tests and the
// level tool all run this same file. A turn is worked out at once and returned
// as a list of phases (swap, clear, fall, ...) that the view plays back.

export const W = 9, H = 9, N = 81;
export const K = { NONE: 0, CANDY: 1, APPLE: 2, WHEEL: 3, FROST: 4, CHOC: 5, BAG: 6, POT: 7 };
export const S = { NONE: 0, H: 1, V: 2, WRAP: 3, SAUCER: 4, GOB: 5, PRIMED: 6 };
export const BAG_HP = 3;
export const HUMBUG_NEED = 26;

const xOf = c => c % W, yOf = c => (c / W) | 0;
const NB = Array.from({ length: N }, (_, c) => {
  const r = []; const x = xOf(c), y = yOf(c);
  if (x > 0) r.push(c - 1); if (x < W - 1) r.push(c + 1);
  if (y > 0) r.push(c - W); if (y < H - 1) r.push(c + W);
  return r;
});
const LAYERS = ['kind', 'col', 'spec', 'hp', 'timer', 'lock', 'jam', 'honey'];
const PIECE = ['kind', 'col', 'spec', 'hp', 'timer', 'lock', 'id'];

export function parseLevel(L) {
  // Work out everything about a level that never changes while it is played.
  const hole = new Uint8Array(N), up = new Int16Array(N).fill(-1), down = new Int16Array(N).fill(-1);
  for (let c = 0; c < N; c++) hole[c] = L.b[c] === '-' ? 1 : 0;
  const spawner = new Uint8Array(N);
  for (let x = 0; x < W; x++) {
    let prev = -1;
    for (let y = 0; y < H; y++) {
      const c = y * W + x; if (hole[c]) continue;
      if (prev < 0) spawner[c] = 1; else { up[c] = prev; down[prev] = c; }
      prev = c;
    }
  }
  for (const [a, b] of L.po || []) {
    if (down[a] >= 0 && up[down[a]] === a) up[down[a]] = -1;
    if (up[b] >= 0 && down[up[b]] === b) down[up[b]] = -1;
    down[a] = b; up[b] = a;
  }
  // Order so that every cell comes before the one that feeds it.
  const order = [], seen = new Uint8Array(N);
  for (let c = 0; c < N; c++) if (!hole[c] && down[c] < 0) for (let k = c; k >= 0 && !seen[k]; k = up[k]) { seen[k] = 1; order.push(k); }
  const exits = new Uint8Array(N);
  if (L.g.some(g => g[0] === 'apple')) for (let c = 0; c < N; c++) if (!hole[c] && down[c] < 0) exits[c] = 1;
  const cells = []; for (let c = 0; c < N; c++) if (!hole[c]) cells.push(c);
  return { L, hole, up, down, spawner, order: Int16Array.from(order), exits, cells };
}

export class Game {
  constructor(level, seed = 1, rec = true) {
    this.P = level.cells ? level : parseLevel(level);
    const L = this.L = this.P.L;
    this.rec = rec;
    this.r = seed >>> 0 || 1;
    for (const k of LAYERS) this[k] = new Uint8Array(N);
    this.id = new Int32Array(N);
    this.nid = 1;
    this.moves = L.m || 0; this.score = 0; this.turn = 0;
    this.left = L.g.map(g => g[1]);
    this.gf = new Uint8Array((L.gi || []).length);
    this.appleOut = 0; this.appleWait = 0; this.charge = 0;
    this.fav = L.f ?? 0;
    this.chocHit = false; this.hadChoc = false; this.dead = null; this.over = false; this.finaleOn = false;
    this.sJam = new Int32Array(N); this.sBlk = new Int32Array(N); this.stamp = 0;
    this.moved = new Int32Array(N); this.mc = new Int8Array(N);
    this.q = []; this.phases = []; this.ev = null; this.cascade = 0;
    this.apples = L.g.reduce((s, g) => s + (g[0] === 'apple' ? g[1] : 0), 0);
    this.hasHoney = L.g.some(g => g[0] === 'honey');
    this.setup();
  }
  copy(o) {
    for (const k of LAYERS) this[k].set(o[k]);
    this.id.set(o.id); this.nid = o.nid; this.moves = o.moves; this.score = o.score; this.turn = o.turn;
    for (let i = 0; i < o.left.length; i++) this.left[i] = o.left[i];
    this.gf.set(o.gf); this.appleOut = o.appleOut; this.appleWait = o.appleWait; this.charge = o.charge;
    this.chocHit = o.chocHit; this.hadChoc = o.hadChoc; this.dead = o.dead; this.over = o.over; this.finaleOn = o.finaleOn; this.cascade = 0; this.q.length = 0;
    return this;
  }
  rnd() { let t = this.r = (this.r + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  int(n) { return (this.rnd() * n) | 0; }

  setup() {
    const { L, hole, cells } = this.P;
    for (const c of cells) {
      const ch = L.b[c], u = L.u ? L.u[c] : '0';
      if (u === 'h') this.honey[c] = 1; else this.jam[c] = +u || 0;
      this.id[c] = this.nid++;
      let k = K.CANDY;
      if (ch >= '1' && ch <= '5') { k = K.FROST; this.hp[c] = +ch; }
      else if (ch === 'c') k = K.CHOC;
      else if (ch === 'b') { k = K.BAG; this.hp[c] = BAG_HP; }
      else if (ch === 'w') k = K.WHEEL;
      else if (ch === 'p') k = K.POT;
      else if (ch === 'a') { k = K.APPLE; this.appleOut++; }
      this.kind[c] = k;
      if (ch === 'l') this.lock[c] = 1;
      if (ch === 't') this.timer[c] = L.bt || 12;
    }
    this.recolour();
  }
  recolour() {
    // Colour the loose candies so nothing matches yet and at least one move does.
    const { cells, L } = this.P;
    for (let tries = 0; tries < 200; tries++) {
      for (const c of cells) if (this.kind[c] === K.CANDY && this.spec[c] === 0) this.col[c] = 9;
      for (const c of cells) if (this.kind[c] === K.CANDY && this.col[c] === 9) {
        for (let k = 0; k < 14; k++) { this.col[c] = this.int(L.c); if (!this.matchAt(c)) break; }
      }
      if (this.findGroups().length === 0 && this.anyMove()) return true;
    }
    return false;
  }

  // ---- looking ----
  mcol(c) { return this.kind[c] === K.CANDY && this.spec[c] < S.GOB ? this.col[c] : -1; }
  canMove(c) { const k = this.kind[c]; return (k === K.CANDY && !this.lock[c] && this.spec[c] !== S.PRIMED) || k === K.APPLE || k === K.WHEEL; }
  falls(c) { const k = this.kind[c]; return (k === K.CANDY && !this.lock[c]) || k === K.APPLE || k === K.WHEEL; }
  matchAt(c) {
    const m = this.mcol(c); if (m < 0) return false;
    const x = xOf(c), y = yOf(c); let a, n;
    n = 1; for (a = x - 1; a >= 0 && this.mcol(c - x + a) === m; a--) n++; for (a = x + 1; a < W && this.mcol(c - x + a) === m; a++) n++;
    if (n >= 3) return true;
    n = 1; for (a = c - W; a >= 0 && this.mcol(a) === m; a -= W) n++; for (a = c + W; a < N && this.mcol(a) === m; a += W) n++;
    if (n >= 3) return true;
    if (this.L.sq) for (let dx = -1; dx <= 0; dx++) for (let dy = -1; dy <= 0; dy++) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W - 1 || Y >= H - 1) continue;
      const o = Y * W + X;
      if (this.mcol(o) === m && this.mcol(o + 1) === m && this.mcol(o + W) === m && this.mcol(o + W + 1) === m) return true;
    }
    return false;
  }
  isCombo(a, b) {
    if (this.kind[a] !== K.CANDY || this.kind[b] !== K.CANDY) return false;
    const s = this.spec[a], t = this.spec[b];
    return s === S.GOB || t === S.GOB || (s > 0 && t > 0);
  }
  legal(a, b) {
    if (!this.canMove(a) || !this.canMove(b)) return false;
    if (this.isCombo(a, b)) return true;
    const { kind, col, spec } = this;
    if (kind[a] === kind[b] && col[a] === col[b]) return false; // same sweet, nothing changes
    let t = kind[a]; kind[a] = kind[b]; kind[b] = t; t = col[a]; col[a] = col[b]; col[b] = t; t = spec[a]; spec[a] = spec[b]; spec[b] = t;
    const ok = this.matchAt(a) || this.matchAt(b);
    t = kind[a]; kind[a] = kind[b]; kind[b] = t; t = col[a]; col[a] = col[b]; col[b] = t; t = spec[a]; spec[a] = spec[b]; spec[b] = t;
    return ok;
  }
  sw(a, b) { for (const k of PIECE) { const A = this[k], t = A[a]; A[a] = A[b]; A[b] = t; } }
  listMoves() {
    const r = [];
    for (const c of this.P.cells) {
      if (xOf(c) < W - 1 && !this.P.hole[c + 1] && this.legal(c, c + 1)) r.push([c, c + 1]);
      if (c + W < N && !this.P.hole[c + W] && this.legal(c, c + W)) r.push([c, c + W]);
    }
    return r;
  }
  anyMove() {
    for (const c of this.P.cells) {
      if (xOf(c) < W - 1 && !this.P.hole[c + 1] && this.legal(c, c + 1)) return true;
      if (c + W < N && !this.P.hole[c + W] && this.legal(c, c + W)) return true;
    }
    return false;
  }
  findGroups() {
    const mc = this.mc; for (let c = 0; c < N; c++) mc[c] = this.P.hole[c] ? -1 : this.mcol(c);
    const runs = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W;) {
      const c = y * W + x, m = mc[c]; let e = x + 1; if (m >= 0) while (e < W && mc[y * W + e] === m) e++;
      if (m >= 0 && e - x >= 3) { const a = []; for (let i = x; i < e; i++) a.push(y * W + i); runs.push({ d: 'H', a }); }
      x = e;
    }
    for (let x = 0; x < W; x++) for (let y = 0; y < H;) {
      const c = y * W + x, m = mc[c]; let e = y + 1; if (m >= 0) while (e < H && mc[e * W + x] === m) e++;
      if (m >= 0 && e - y >= 3) { const a = []; for (let i = y; i < e; i++) a.push(i * W + x); runs.push({ d: 'V', a }); }
      y = e;
    }
    if (this.L.sq) for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const c = y * W + x, m = mc[c];
      if (m >= 0 && mc[c + 1] === m && mc[c + W] === m && mc[c + W + 1] === m) runs.push({ d: 'Q', a: [c, c + 1, c + W, c + W + 1] });
    }
    if (!runs.length) return runs;
    const own = new Map(), groups = [];
    for (const r of runs) {
      let g = null;
      for (const c of r.a) { const o = own.get(c); if (o && o !== g) { if (!g) g = o; else { for (const q of o.runs) g.runs.push(q); for (const k of o.cells) { g.cells.add(k); own.set(k, g); } o.dead = true; } } }
      if (!g) { g = { runs: [], cells: new Set(), col: mc[r.a[0]] }; groups.push(g); }
      g.runs.push(r); for (const c of r.a) { g.cells.add(c); own.set(c, g); }
    }
    return groups.filter(g => !g.dead);
  }
  shapeOf(g, prefer) {
    // Which special sweet a group earns, and where it appears.
    let lh = null, lv = null, q = null;
    for (const r of g.runs) { if (r.d === 'H') { if (!lh || r.a.length > lh.a.length) lh = r; } else if (r.d === 'V') { if (!lv || r.a.length > lv.a.length) lv = r; } else q = q || r; }
    const max = lh && (!lv || lh.a.length >= lv.a.length) ? lh : lv;
    let spec = 0, pool = null;
    if (max && max.a.length >= 5) { spec = S.GOB; pool = [max.a[max.a.length >> 1]]; }
    else if (lh && lv) { const x = lh.a.find(c => lv.a.includes(c)); if (x !== undefined) { spec = S.WRAP; pool = [x]; } }
    if (!spec && max && max.a.length === 4) { spec = max.d === 'H' ? S.V : S.H; pool = [max.a[1], max.a[2]]; }
    if (!spec && q) { spec = S.SAUCER; pool = q.a; }
    if (!spec) return null;
    const free = c => !this.lock[c];
    let at = prefer.find(c => g.cells.has(c) && free(c));
    if (at === undefined) { const p = pool.filter(free); at = p.length ? p[this.int(p.length)] : [...g.cells].find(free); }
    return at === undefined ? null : { at, spec, col: spec === S.GOB ? 0 : g.col };
  }

  // ---- clearing ----
  add(t, c, by, o) { const q = this.q, e = { t, c, by, o }; let i = q.length; while (i > 0 && q[i - 1].t > t) i--; q.splice(i, 0, e); }
  goal(type, c, t, n = 1) {
    const g = this.L.g;
    for (let i = 0; i < g.length; i++) if (g[i][0] === type && this.left[i] > 0) {
      this.left[i] = Math.max(0, this.left[i] - n);
      if (this.rec) this.ev.push({ t, k: 'goal', i, type, c, left: this.left[i] });
    }
  }
  pts(n, c, t, show) { this.score += n; if (this.rec) this.ev.push({ t, k: 'score', n, c, show, total: this.score }); }
  done() { for (let i = 0; i < this.left.length; i++) { if (this.L.g[i][0] === 'score') { if (this.score < this.L.g[i][1]) return false; } else if (this.left[i] > 0) return false; } return true; }
  begin() { this.stamp++; if (this.rec) this.ev = []; }
  end(p = 'clear') { if (this.rec) { this.ev.sort((a, b) => a.t - b.t); this.phases.push({ p, ev: this.ev, cascade: this.cascade }); this.ev = null; } }

  under(c, t, sticky) {
    if (this.jam[c] && this.sJam[c] !== this.stamp) {
      this.sJam[c] = this.stamp; this.jam[c]--;
      if (this.rec) this.ev.push({ t, k: 'jam', c, v: this.jam[c] });
      this.pts(60, c, t, false);
      if (!this.jam[c]) this.goal('jam', c, t);
    }
    if (sticky) this.smear(c, t);
  }
  smear(c, t) {
    if (this.honey[c]) return; const k = this.kind[c]; if (k >= K.FROST) return;
    this.honey[c] = 1; if (this.rec) this.ev.push({ t, k: 'honey', c }); this.goal('honey', c, t);
  }
  wipe(c) { this.kind[c] = 0; this.spec[c] = 0; this.hp[c] = 0; this.timer[c] = 0; this.lock[c] = 0; this.id[c] = 0; }

  hit(c, t, by, o = {}) {
    if (this.P.hole[c]) return;
    const k = this.kind[c], rec = this.rec, st = this.stamp;
    if (k === K.NONE) { if (by !== 'adj') this.under(c, t, o.sticky); return; }
    if (k === K.APPLE) return;
    if (k === K.CANDY) {
      if (by === 'adj') return;
      if (this.lock[c]) {
        if (this.sBlk[c] === st) return; this.sBlk[c] = st; this.lock[c]--;
        if (rec) this.ev.push({ t, k: 'lock', c, id: this.id[c] }); this.goal('lock', c, t); this.pts(40, c, t, false);
        return;
      }
      const s = this.spec[c];
      if (s === S.PRIMED && by !== 'prime') return;
      const col = this.col[c], id = this.id[c], sticky = o.sticky || (this.hasHoney && this.honey[c] === 1);
      if (s === S.WRAP && by !== 'spent') {
        // First bang now; it stays put, primed for a second one after the fall.
        this.spec[c] = S.PRIMED; this.hp[c] = 1; this.goal('wrap', c, t);
        this.blast(c, t, 1, sticky); this.under(c, t, sticky); return;
      }
      const big = this.hp[c];
      this.wipe(c); this.count(c, t, col, s);
      if (rec) this.ev.push({ t, k: 'pop', c, id, col, spec: s, by });
      this.under(c, t, sticky);
      if (by !== 'match' && by !== 'spent') this.pts(20 + (s ? 40 : 0), c, t, false);
      if (by === 'match' || by === 'gob') for (const n of NB[c]) if (this.kind[n] >= K.WHEEL) this.add(t + 40, n, 'adj');
      if (by === 'spent') return;
      if (s === S.PRIMED) this.blast(c, t, big, sticky);
      else if (s === S.H || s === S.V) this.beam(c, t, (o.dir === s) ? 3 - s : s, sticky);
      else if (s === S.SAUCER) this.launch(c, t, 0, col);
      else if (s === S.GOB) this.gob(c, t, this.common());
      return;
    }
    if (this.sBlk[c] === st) return; this.sBlk[c] = st;
    if (k === K.WHEEL) { const id = this.id[c]; this.wipe(c); if (rec) this.ev.push({ t, k: 'wheel', c, id }); this.goal('wheel', c, t); this.pts(40, c, t, false); if (by !== 'adj') this.under(c, t, o.sticky); return; }
    if (k === K.CHOC) { const id = this.id[c]; this.chocHit = true; this.wipe(c); if (rec) this.ev.push({ t, k: 'choc', c, id }); this.goal('choc', c, t); this.pts(40, c, t, false); return; }
    if (k === K.FROST) {
      const id = this.id[c]; this.hp[c]--; const v = this.hp[c]; if (!v) this.wipe(c);
      if (rec) this.ev.push({ t, k: 'frost', c, id, v }); if (!v) this.goal('frost', c, t); this.pts(30, c, t, false); return;
    }
    if (k === K.BAG) {
      const id = this.id[c]; this.hp[c]--; const v = this.hp[c]; if (!v) this.wipe(c);
      if (rec) this.ev.push({ t, k: 'bag', c, id, v }); this.pts(50, c, t, false);
      if (!v) { this.goal('bag', c, t); this.gifts(3, c, t + 60); }
      return;
    }
    if (k === K.POT) { this.chocHit = true; if (rec) this.ev.push({ t, k: 'pot', c }); }
  }
  count(c, t, col, s) {
    if (s !== S.GOB) { this.goal('c' + col, c, t); if (col === this.fav && !this.finaleOn) this.charge++; }
    if (s === S.H || s === S.V) this.goal('stripe', c, t);
    else if (s === S.SAUCER) this.goal('saucer', c, t);
    else if (s === S.GOB) this.goal('gob', c, t);
  }
  plain(ex) { return this.P.cells.filter(c => this.kind[c] === K.CANDY && this.spec[c] === 0 && !this.lock[c] && !this.timer[c] && c !== ex); }
  gifts(n, from, t, kinds = [S.H, S.V, S.WRAP]) {
    // Turn n ordinary candies into special ones.
    const pool = this.plain(from);
    for (let i = 0; i < n && pool.length; i++) {
      const c = pool.splice(this.int(pool.length), 1)[0], s = kinds[this.int(kinds.length)];
      this.spec[c] = s; if (this.rec) this.ev.push({ t: t + i * 110, k: 'gift', c, id: this.id[c], from, spec: s, col: this.col[c] });
    }
  }
  common() {
    const n = [0, 0, 0, 0, 0, 0]; for (const c of this.P.cells) { const m = this.mcol(c); if (m >= 0) n[m]++; }
    let b = 0; for (let i = 1; i < 6; i++) if (n[i] > n[b]) b = i; return b;
  }
  beam(c, t, dir, sticky, silent) {
    if (this.rec && !silent) this.ev.push({ t, k: 'beam', c, dir });
    const x = xOf(c), y = yOf(c);
    for (const s of [-1, 1]) for (let d = 1; d < 9; d++) {
      const X = dir === S.H ? x + s * d : x, Y = dir === S.V ? y + s * d : y;
      if (X < 0 || Y < 0 || X >= W || Y >= H) break;
      const n = Y * W + X; if (this.P.hole[n]) continue;
      this.add(t + d * 34, n, 'blast', { dir, sticky });
      if (this.kind[n] === K.WHEEL) break;
    }
  }
  blast(c, t, r, sticky) {
    if (this.rec) this.ev.push({ t, k: 'blast', c, r });
    const x = xOf(c), y = yOf(c);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (!i && !j) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const n = Y * W + X; if (!this.P.hole[n]) this.add(t + 40 + 34 * Math.hypot(i, j), n, 'blast', { sticky });
    }
  }
  gob(c, t, col, turn = 0) {
    // Reach out to every candy of one colour; with a partner, turn them all first.
    const T = this.P.cells.filter(n => this.mcol(n) === col && n !== c);
    T.sort((a, b) => Math.hypot(xOf(a) - xOf(c), yOf(a) - yOf(c)) - Math.hypot(xOf(b) - xOf(c), yOf(b) - yOf(c)));
    if (this.rec) this.ev.push({ t, k: 'gob', c, col, to: T.slice(), step: 42, turn });
    const hold = 260 + T.length * 42, sticky = this.hasHoney && this.honey[c] === 1;
    T.forEach((n, i) => {
      if (turn && !this.lock[n] && this.spec[n] === 0) {
        const s = turn === S.H || turn === S.V ? 1 + this.int(2) : turn;
        this.spec[n] = s; if (this.rec) this.ev.push({ t: t + 200 + i * 42, k: 'turn', c: n, id: this.id[n], spec: s, col });
      }
      this.add(t + hold + (turn ? 200 + i * 90 : i * 14), n, 'gob', { sticky });
    });
  }
  target() {
    const g = this.L.g, need = {}; for (let i = 0; i < g.length; i++) if (this.left[i] > 0) need[g[i][0]] = 1;
    let best = -1, bs = -1;
    for (const c of this.P.cells) {
      const k = this.kind[c]; if (k === K.NONE || k === K.APPLE || k === K.POT || this.aimed.has(c)) continue;
      if (this.spec[c] === S.PRIMED) continue;
      let s = this.rnd();
      if ((need.jam || need.ginger) && this.jam[c]) s += 6;
      if (need.honey && !this.honey[c]) s += 6;
      if (k === K.FROST) s += need.frost ? 7 : 3; else if (k === K.CHOC) s += need.choc ? 7 : 3; else if (k === K.BAG) s += need.bag ? 7 : 2.5; else if (k === K.WHEEL) s += need.wheel ? 7 : 1.5;
      if (this.lock[c]) s += need.lock ? 7 : 2.5;
      if (k === K.CANDY && need['c' + this.col[c]]) s += 4;
      if (this.timer[c]) s += this.timer[c] < 6 ? 9 : 3;
      if (need.apple) for (let u = this.P.up[c], d = 0; u >= 0 && d < 9; u = this.P.up[u], d++) if (this.kind[u] === K.APPLE) { s += 5 - d * .3; break; }
      if (s > bs) { bs = s; best = c; }
    }
    return best;
  }
  launch(c, t, carry, col) {
    const to = this.target(); if (to < 0) return; this.aimed.add(to);
    const fly = 420 + 26 * Math.hypot(xOf(to) - xOf(c), yOf(to) - yOf(c));
    if (this.rec) this.ev.push({ t, k: 'fly', c, to, dur: fly, col, carry });
    this.add(t + fly, to, 'land', { carry, sticky: this.hasHoney });
  }
  landing(e) {
    const { carry, sticky } = e.o; this.hit(e.c, e.t, 'blast', { sticky });
    if (carry === S.H || carry === S.V) this.beam(e.c, e.t, carry, sticky);
    else if (carry === S.WRAP) this.blast(e.c, e.t, 1, sticky);
  }
  clear(start) {
    // One clear phase: `start` queues the first hits, everything else follows.
    this.begin(); this.aimed = new Set(); start();
    while (this.q.length) { const e = this.q.shift(); if (e.by === 'land') this.landing(e); else this.hit(e.c, e.t, e.by, e.o); }
  }
  freeGinger(t) {
    const gi = this.L.gi; if (!gi) return;
    for (let i = 0; i < gi.length; i++) if (!this.gf[i]) {
      const [x, y, w, h] = gi[i]; let ok = true;
      for (let b = y; b < y + h && ok; b++) for (let a = x; a < x + w; a++) if (this.jam[b * W + a]) { ok = false; break; }
      if (ok) { this.gf[i] = 1; if (this.rec) this.ev.push({ t, k: 'ginger', i, c: (y + (h >> 1)) * W + x }); this.goal('ginger', y * W + x, t); this.pts(500, y * W + x, t, true); }
    }
  }
  closeClear() { let t = 0; if (this.rec) for (const e of this.ev) if (e.t > t) t = e.t; this.freeGinger(t + 60); this.end(); }

  matchPhase(prefer = []) {
    // Clear every match on the board, plus any wrapped sweet waiting for its second bang.
    const G = this.findGroups(); const primed = this.P.cells.filter(c => this.spec[c] === S.PRIMED);
    if (!G.length && !primed.length) return false;
    this.cascade++;
    const makes = [];
    this.clear(() => {
      for (const c of primed) this.add(60, c, 'prime');
      G.forEach((g, i) => {
        const t = i * 30, cells = [...g.cells], m = this.shapeOf(g, prefer), n = cells.length;
        const sticky = this.hasHoney && cells.some(c => this.honey[c]);
        if (m) { makes.push(m); if (this.rec) this.ev.push({ t, k: 'make', c: m.at, spec: m.spec, col: m.col, from: cells.filter(c => !this.lock[c]).map(c => this.id[c]) }); }
        if (this.rec) this.ev.push({ t, k: 'match', cells, col: g.col, n, make: m ? m.spec : 0 });
        this.pts((n === 3 ? 60 : n === 4 ? 120 : n === 5 ? 200 : 300) * Math.min(this.cascade, 12), m ? m.at : cells[cells.length >> 1], t, true);
        for (const c of cells) this.add(t, c, 'match', { sticky });
      });
    });
    for (const m of makes) if (this.kind[m.at] === K.NONE) {
      const c = m.at; this.kind[c] = K.CANDY; this.spec[c] = m.spec; this.col[c] = m.col; this.id[c] = this.nid++;
      if (this.rec) { const e = this.ev.find(e => e.k === 'make' && e.c === c && !e.id); if (e) e.id = this.id[c]; }
    }
    this.closeClear();
    return true;
  }

  // ---- falling ----
  feedable(c) { // will something reach this empty cell from above?
    const { up, spawner } = this.P;
    for (let u = c; ;) { if (spawner[u]) return true; u = up[u]; if (u < 0) return false; if (this.kind[u] !== K.NONE) return this.falls(u); }
  }
  drop(c) {
    // A new sweet arrives in spawner cell c.
    const L = this.L; this.id[c] = this.nid++; this.spec[c] = 0; this.hp[c] = 0; this.timer[c] = 0; this.lock[c] = 0;
    if (this.apples) {
      const left = this.leftOf('apple') - this.appleOut;
      if (left > 0 && this.appleOut < (L.ao || 1) && this.appleWait <= this.turn && this.rnd() < .3) { this.kind[c] = K.APPLE; this.appleOut++; return; }
    }
    if (L.sw && !this.finaleOn && this.rnd() < L.sw) { let n = 0; for (const k of this.P.cells) if (this.kind[k] === K.WHEEL) n++; if (n < (L.mw || 8)) { this.kind[c] = K.WHEEL; return; } }
    this.kind[c] = K.CANDY; this.col[c] = this.int(L.c);
    if (L.st && !this.finaleOn && this.rnd() < L.st) { let n = 0; for (const k of this.P.cells) if (this.timer[k]) n++; if (n < (L.mt || 3)) this.timer[c] = (L.bt || 12) + 1; }
  }
  leftOf(type) { const g = this.L.g; let n = 0; for (let i = 0; i < g.length; i++) if (g[i][0] === type) n += this.left[i]; return n; }
  shift(a, b, tick, paths) {
    this.kind[b] = this.kind[a]; this.col[b] = this.col[a]; this.spec[b] = this.spec[a]; this.hp[b] = this.hp[a]; this.timer[b] = this.timer[a]; this.lock[b] = 0; this.id[b] = this.id[a];
    this.wipe(a);
    if (paths) { const id = this.id[b]; let p = paths.get(id); if (!p) paths.set(id, p = { id, from: a, s: [] }); p.s.push(tick, b); }
    this.moved[b] = this.tk;
  }
  fallAll() {
    const { order, up, down, spawner, hole } = this.P, paths = this.rec ? new Map() : null;
    let tick = 0, any = false; this.tk = this.tk || 1;
    for (; tick < 200; tick++) {
      let mv = false; this.tk++;
      for (let i = 0; i < order.length; i++) {
        const c = order[i]; if (this.kind[c] !== K.NONE) continue;
        const u = up[c];
        if (u >= 0) { if (this.kind[u] !== K.NONE && this.falls(u) && this.moved[u] !== this.tk) { this.shift(u, c, tick, paths); mv = true; } }
        else if (spawner[c]) {
          this.drop(c); mv = true; this.moved[c] = this.tk;
          if (paths) paths.set(this.id[c], { id: this.id[c], from: -1, s: [tick, c], k: this.kind[c], col: this.col[c], timer: this.timer[c] });
        }
      }
      for (let i = order.length - 1; i >= 0; i--) {
        const c = order[i]; if (this.kind[c] !== K.NONE || this.feedable(c)) continue;
        const x = xOf(c), flip = (tick + x) & 1;
        for (let s = 0; s < 2; s++) {
          const dx = (s ^ flip) ? 1 : -1; if (x + dx < 0 || x + dx >= W) continue;
          const d = c - W + dx; if (d < 0 || hole[d] || this.kind[d] === K.NONE || !this.falls(d) || this.moved[d] === this.tk) continue;
          if (down[d] >= 0 && this.kind[down[d]] === K.NONE) continue;
          this.shift(d, c, tick, paths); mv = true; break;
        }
      }
      if (!mv) break; any = true;
    }
    if (any && this.rec) this.phases.push({ p: 'fall', paths: [...paths.values()], ticks: tick });
    return any;
  }
  collectApples() {
    const got = this.P.cells.filter(c => this.kind[c] === K.APPLE && this.P.exits[c]); if (!got.length) return false;
    this.begin();
    got.forEach((c, i) => { const id = this.id[c], t = i * 90; this.wipe(c); this.appleOut--; this.appleWait = this.turn + 1; if (this.rec) this.ev.push({ t, k: 'apple', c, id }); this.goal('apple', c, t); this.pts(500, c, t, true); });
    this.end(); return true;
  }
  settle() {
    for (let i = 0; i < 60; i++) {
      this.fallAll();
      while (this.collectApples()) this.fallAll();
      if (!this.matchPhase()) break;
    }
  }

  // ---- turns ----
  out() { const p = this.phases; this.phases = []; return p; }
  swap(a, b, free = false) {
    if (this.over || !this.canMove(a) || !this.canMove(b)) return null;
    const combo = this.isCombo(a, b);
    if (!combo && !this.legal(a, b) && !free) return null;
    if (!free) this.moves--;
    this.chocHit = false; this.cascade = 0;
    if (this.rec) this.phases.push({ p: 'swap', a, b, ids: [this.id[a], this.id[b]], combo });
    this.sw(a, b);
    if (combo) this.combo(b, a); else this.matchPhase([b, a]);
    this.settle();
    if (!free) this.endTurn(); else this.after();
    return this.out();
  }
  combo(at, other) {
    // `at` is where the player let go. After the swap it holds the dragged sweet.
    const s = this.spec[at], t = this.spec[other], cols = [this.col[at], this.col[other]], ids = [this.id[at], this.id[other]];
    const sticky = this.hasHoney && (this.honey[at] || this.honey[other]) ? true : false;
    const isL = v => v === S.H || v === S.V, has = v => s === v || t === v;
    this.cascade = 1;
    this.clear(() => {
      const name = s === S.GOB && t === S.GOB ? 'gobgob' : has(S.GOB) ? 'gob' : isL(s) && isL(t) ? 'cross' : has(S.WRAP) && (isL(s) || isL(t)) ? 'bigcross' : s === S.WRAP && t === S.WRAP ? 'bigwrap' : 'saucers';
      if (this.rec) this.ev.push({ t: 0, k: 'combo', name, c: at, o: other });
      if (name === 'gobgob') {
        this.add(0, at, 'spent'); this.add(0, other, 'spent');
        if (this.rec) this.ev.push({ t: 0, k: 'nova', c: at });
        this.goal('gob', at, 0, 2);
        for (const c of this.P.cells) if (c !== at && c !== other) this.add(500 + 75 * Math.hypot(xOf(c) - xOf(at), yOf(c) - yOf(at)), c, 'gob', { sticky });
      } else if (name === 'gob') {
        const g = s === S.GOB ? at : other, o = g === at ? other : at, os = this.spec[o], col = this.col[o], tm = this.timer[o];
        const id = this.id[g]; this.wipe(g); this.goal('gob', g, 0); if (this.rec) this.ev.push({ t: 260, k: 'pop', c: g, id, col: 0, spec: S.GOB, by: 'gob' }); this.under(g, 60, sticky);
        this.gob(g, 0, col, os && os < S.GOB ? os : 0);
      } else if (name === 'cross' || name === 'bigcross') {
        this.add(0, at, 'spent'); this.add(0, other, 'spent'); this.goal('stripe', at, 0, 0);
        const x = xOf(at), y = yOf(at), r = name === 'cross' ? 0 : 1, t0 = r ? 260 : 40;
        if (this.rec) this.ev.push({ t: t0, k: 'cross', c: at, r });
        for (let d = -r; d <= r; d++) {
          if (y + d >= 0 && y + d < H) { const c = (y + d) * W + x; if (d) this.add(t0, c, 'blast', { sticky }); this.beam(c, t0, S.H, sticky); }
          if (x + d >= 0 && x + d < W) { const c = y * W + x + d; if (d) this.add(t0, c, 'blast', { sticky }); this.beam(c, t0, S.V, sticky); }
        }
        if (r) this.goal('wrap', at, 0);
      } else if (name === 'bigwrap') {
        this.add(0, other, 'spent'); this.goal('wrap', at, 0, 2);
        this.spec[at] = S.PRIMED; this.hp[at] = 2; this.under(at, 0, sticky); this.blast(at, 120, 2, sticky);
      } else {
        const carry = s === S.SAUCER && t === S.SAUCER ? 0 : s === S.SAUCER ? t : s;
        this.add(0, at, 'spent'); this.add(0, other, 'spent'); if (carry === S.WRAP) this.goal('wrap', at, 0);
        const n = carry ? 1 : 3; for (let i = 0; i < n; i++) this.launch(i & 1 ? other : at, 60 + i * 90, carry, cols[i & 1]);
        if (carry) this.launch(other, 150, 0, cols[1]);
      }
    });
    this.closeClear();
  }
  after() { if (!this.done() && !this.anyMove()) this.reshuffle(); }
  belts() {
    const B = this.L.be; if (!B) return false;
    const mv = [];
    for (const belt of B) {
      const n = belt.length, keep = belt.map(c => PIECE.map(k => this[k][c]));
      for (let i = 0; i < n; i++) { const to = belt[(i + 1) % n]; PIECE.forEach((k, j) => { this[k][to] = keep[i][j]; }); if (this.rec && keep[i][6]) mv.push([keep[i][6], belt[i], to]); }
    }
    if (this.rec) this.phases.push({ p: 'belt', mv }); return true;
  }
  endTurn() {
    this.turn++;
    if (this.done()) return;
    if (this.belts()) { this.cascade = 0; this.settle(); if (this.done()) return; }
    // chocolate creeps if it was left alone
    let near = null, chocs = false;
    for (const c of this.P.cells) { const k = this.kind[c]; if (k === K.CHOC || k === K.POT) { chocs = true; if (!this.chocHit) for (const n of NB[c]) if (this.kind[n] === K.CANDY && !this.lock[n] && this.spec[n] === 0) (near = near || []).push([c, n]); } }
    if (chocs && near) {
      const [from, c] = near[this.int(near.length)], old = this.id[c]; this.wipe(c); this.kind[c] = K.CHOC; this.id[c] = this.nid++;
      if (this.rec) this.phases.push({ p: 'creep', from, c, old, id: this.id[c] });
    }
    let boom = -1, any = false;
    for (const c of this.P.cells) if (this.timer[c]) { any = true; this.timer[c]--; if (!this.timer[c]) boom = c; }
    if (any && this.rec) this.phases.push({ p: 'tick', list: this.P.cells.filter(c => this.timer[c] || c === boom).map(c => [this.id[c], this.timer[c], c]) });
    if (boom >= 0) { this.dead = 'fizz'; this.over = true; if (this.rec) this.phases.push({ p: 'boom', c: boom }); return; }
    if (!this.anyMove()) this.reshuffle();
  }
  reshuffle() {
    const C = this.P.cells.filter(c => this.kind[c] === K.CANDY && !this.lock[c] && this.spec[c] !== S.PRIMED);
    const old = C.map(c => this.id[c]);
    let ok = false;
    for (let tr = 0; tr < 60 && !ok; tr++) {
      for (let i = C.length - 1; i > 0; i--) { const j = this.int(i + 1); if (i !== j) this.sw(C[i], C[j]); }
      ok = !this.findGroups().length && this.anyMove();
    }
    let rc = false; if (!ok) { ok = this.recolour(); rc = true; }
    if (!ok) { this.dead = 'stuck'; this.over = true; }
    if (this.rec) { const at = new Map(C.map(c => [this.id[c], c])); this.phases.push({ p: 'shuffle', mv: old.map((id, i) => [id, C[i], at.get(id)]), cols: rc ? C.map(c => [this.id[c], this.col[c]]) : null }); }
    return ok;
  }

  // ---- helpers the player can call ----
  tool(name, a, b) {
    if (this.over) return null; this.cascade = 0; this.chocHit = false;
    if (name === 'hammer') {
      if (this.kind[a] === K.NONE || this.kind[a] === K.APPLE || this.kind[a] === K.POT) return null;
      if (this.rec) this.phases.push({ p: 'tool', name, a });
      this.clear(() => this.add(0, a, 'tool')); this.closeClear();
    } else if (name === 'pin') {
      const y = yOf(a); if (this.rec) this.phases.push({ p: 'tool', name, a });
      this.clear(() => { for (let x = 0; x < W; x++) this.add(x * 62, y * W + x, 'tool'); }); this.closeClear();
    } else if (name === 'tongs') return this.swap(a, b, true);
    else if (name === 'shake') { this.reshuffle(); return this.out(); }
    else if (name === 'humbug') { this.charge = 0; this.begin(); this.gifts(3, -1, 0, [S.H, S.V, S.WRAP, S.H, S.V, S.SAUCER]); this.end('gifts'); return this.out(); }
    else if (name === 'start') { this.begin(); for (const s of a) this.gifts(1, -1, 0, [s]); this.ev?.forEach((e, i) => { e.t = i * 160; }); this.end('gifts'); return this.out(); }
    this.settle(); this.after();
    return this.out();
  }
  finale() {
    // Every move left becomes a special sweet, then the whole lot goes off.
    this.finaleOn = true; this.cascade = 0; this.hasHoney = false;
    const n = Math.min(this.moves, 24); this.score += this.moves * 100;
    for (const c of this.P.cells) this.timer[c] = 0;
    if (n) { this.begin(); this.gifts(n, -2, 0, [S.H, S.V, S.H, S.V, S.WRAP, S.SAUCER].slice(0, this.L.sq ? 6 : 5)); this.ev?.forEach((e, i) => { e.t = i * 85; e.left = this.moves - i - 1; }); this.moves = 0; this.end('bonus'); }
    for (let i = 0; i < 8; i++) {
      const sp = this.P.cells.filter(c => this.kind[c] === K.CANDY && this.spec[c] > 0 && !this.lock[c]); if (!sp.length) break;
      this.cascade = Math.min(this.cascade + 1, 6);
      this.clear(() => sp.forEach((c, j) => this.add(j * 70, c, 'finale'))); this.closeClear(); this.settle();
    }
    this.over = true; return this.out();
  }
}
