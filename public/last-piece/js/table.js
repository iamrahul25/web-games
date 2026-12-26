// The table: pieces, groups and what counts as a fit. No drawing and no timing, so it runs in Node.
//
// A group is one or more joined pieces. Its position is an offset and a quarter-turn, and a piece in it
// sits at turn(home) + offset. Two neighbours fit exactly when their groups share the same turn and offset.
import { cut, rng, STEP, SHAPES } from './cut.js';

// lock: which pieces the frame accepts on their own. Everything else has to be joined to laid pieces first.
export const LEVELS = {
  easy:   { key: 'easy',   name: 'Easy',   grid: { wide: [6, 4],   classic: [6, 4] },   turn: false, lock: 'any',    guide: 0.3, snap: 0.27, hints: Infinity },
  medium: { key: 'medium', name: 'Medium', grid: { wide: [10, 6],  classic: [9, 7] },   turn: false, lock: 'edge',   guide: 0,   snap: 0.22, hints: 5 },
  hard:   { key: 'hard',   name: 'Hard',   grid: { wide: [16, 9],  classic: [14, 10] }, turn: true,  lock: 'corner', guide: 0,   snap: 0.2,  hints: 3 },
};
export const count = (level, shape) => { const [a, b] = LEVELS[level].grid[shape]; return a * b; };

export const spin = (x, y, q) => (q === 0 ? [x, y] : q === 1 ? [-y, x] : q === 2 ? [-x, -y] : [y, -x]);

export class Table {
  constructor(level, seed, shape = 'wide', size = { w: 2970, h: 1414 }) {
    const [cols, rows] = level.grid[shape];
    this.level = { ...level, cols, rows }; this.seed = seed; this.shape = shape; this.size = size; this.B = SHAPES[shape];
    this.die = cut(cols, rows, seed, this.B);
    this.unit = this.die.unit;
    this.snap = level.snap * this.unit;
    this.left = -(size.w - this.B.w) / 2; this.top = -(size.h - this.B.h) / 2;
    this.board = { id: 0, pieces: [], x: 0, y: 0, q: 0, locked: true, z: 0, held: null, last: null, lastAt: 0 };
    this.groups = new Set();
    this.pieces = this.die.pieces.map((d) => {
      const p = { ...d, g: null };
      p.flats = p.sides.filter((s) => s === 0).length;
      const g = { id: p.id + 1, pieces: [p], x: 0, y: 0, q: 0, locked: false, z: p.id, held: null, last: null, lastAt: 0, pocket: null };
      p.g = g; this.groups.add(g);
      return p;
    });
    this.total = this.pieces.length;
    this.z = this.total; this.clock = 0; this.credit = {}; this.version = 0;
    this.scatter(rng(seed ^ 0x5bd1e995));
  }

  get joins() { return this.total - this.groups.size; }
  get done() { return this.groups.size === 0; }
  at(c, r) { return c < 0 || r < 0 || c >= this.level.cols || r >= this.level.rows ? null : this.pieces[r * this.level.cols + c]; }
  beside(p, side) { return this.at(p.c + STEP[side][0], p.r + STEP[side][1]); }
  pos(p, g = p.g) { const [x, y] = spin(p.hx, p.hy, g.q); return [x + g.x, y + g.y]; }
  loose() { return [...this.groups]; }

  // Puts a group so that piece p has its centre at (x, y).
  put(g, p, x, y, q = g.q) { const [hx, hy] = spin(p.hx, p.hy, q); g.q = q; g.x = x - hx; g.y = y - hy; }

  // Places around the board for n pieces: thrown down at random, then nudged apart until they have room.
  // avoid: spots already taken by joined lumps.
  places(n, r, avoid = []) {
    const u = this.unit, { cw, ch } = this.die, B = this.B, mx = cw * 0.62, my = ch * 0.62, k = u * 0.1;
    const L = this.left + mx, T = this.top + my, R = this.left + this.size.w - mx, D = this.top + this.size.h - my;
    const x0 = -mx - k, y0 = -my - k, x1 = B.w + mx + k, y1 = B.h + my + k; // keep off the mat
    const sideways = x0 - L > 0, updown = y0 - T > 0;
    const out = (p) => {
      p[0] = Math.max(L, Math.min(R, p[0])); p[1] = Math.max(T, Math.min(D, p[1]));
      if (p[0] <= x0 || p[0] >= x1 || p[1] <= y0 || p[1] >= y1) return;
      const d = [sideways ? p[0] - x0 : Infinity, sideways ? x1 - p[0] : Infinity, updown ? p[1] - y0 : Infinity, updown ? y1 - p[1] : Infinity], m = d.indexOf(Math.min(...d));
      if (m === 0) p[0] = x0; else if (m === 1) p[0] = x1; else if (m === 2) p[1] = y0; else p[1] = y1;
    };
    const pts = [];
    const bare = () => { for (let i = 0; ; i++) { const p = [L + r() * (R - L), T + r() * (D - T)]; if (i > 400 || p[0] <= x0 || p[0] >= x1 || p[1] <= y0 || p[1] >= y1) return p; } };
    while (pts.length < n) { // of a handful of random places take the emptiest, so no side gets crowded
      let best = null, bd = -1;
      for (let i = 0; i < 14; i++) { const p = bare(); let d = Infinity; for (const q of pts) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); if (d > bd) { bd = d; best = p; } }
      pts.push(best);
    }
    const want = Math.min(u * 1.75, Math.sqrt((this.size.w * this.size.h - (x1 - x0) * (y1 - y0)) / Math.max(1, n)) * 1.12);
    for (let it = 0; it < 110; it++) {
      const push = 0.5 * (1 - it / 160);
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        for (let j = i + 1; j < n; j++) {
          const b = pts[j], dx = a[0] - b[0], dy = a[1] - b[1]; if (Math.abs(dx) >= want || Math.abs(dy) >= want) continue;
          const d = Math.hypot(dx, dy) || 1; if (d >= want) continue;
          const f = ((want - d) / d) * push; a[0] += dx * f; a[1] += dy * f; b[0] -= dx * f; b[1] -= dy * f;
        }
        for (const o of avoid) { const dx = a[0] - o[0], dy = a[1] - o[1], d = Math.hypot(dx, dy) || 1, w = u * 1.25; if (d < w) { a[0] += (dx / d) * (w - d); a[1] += (dy / d) * (w - d); } }
        out(a);
      }
    }
    return pts;
  }

  scatter(r) {
    const spots = this.places(this.total, r);
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    this.pieces.forEach((p, i) => this.put(p.g, p, spots[i][0], spots[i][1], this.level.turn ? Math.floor(r() * 4) : 0));
  }

  // Spreads the loose single pieces out again. Returns the groups that moved.
  tidy(r = Math.random) {
    const singles = this.loose().filter((g) => g.pieces.length === 1 && !g.held && g.pocket == null);
    const lumps = this.loose().filter((g) => g.pieces.length > 1).flatMap((g) => g.pieces.map((p) => this.pos(p)));
    const spots = this.places(singles.length, r, lumps);
    // Nearest spot first, so pieces mostly stay in the part of the table you remember.
    const order = singles.map((g) => { const [x, y] = this.pos(g.pieces[0]); return { g, x, y, d: Math.min(...spots.map((s) => Math.hypot(s[0] - x, s[1] - y))) }; }).sort((a, b) => a.d - b.d);
    for (const o of order) {
      let best = 0, bd = Infinity;
      left.forEach((s, i) => { const d = Math.hypot(s[0] - o.x, s[1] - o.y); if (d < bd) { bd = d; best = i; } });
      const [s] = left.splice(best, 1);
      if (s) this.put(o.g, o.g.pieces[0], s[0], s[1]);
    }
    this.version++;
    return singles;
  }

  raise(g) { if (!g.locked) g.z = ++this.z; }

  turn(g, x, y, dir = 1) {
    const [rx, ry] = spin(g.x - x, g.y - y, (dir + 4) % 4);
    g.q = (g.q + dir + 4) % 4; g.x = x + rx; g.y = y + ry;
  }

  clamp(g) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const p of g.pieces) { const [x, y] = this.pos(p); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
    const m = this.unit * 0.4, L = this.left + m, T = this.top + m, R = L + this.size.w - 2 * m, B = T + this.size.h - 2 * m;
    // Keep at least one piece's worth of the group on the table.
    if (c < L) g.x += L - c; else if (a > R) g.x += R - a;
    if (d < T) g.y += T - d; else if (b > B) g.y += B - b;
  }

  canLock(g) {
    if (g.q !== 0 || Math.hypot(g.x, g.y) > this.snap) return false;
    const need = { any: 0, edge: 1, corner: 2 }[this.level.lock];
    return g.pieces.some((p) => p.flats >= need);
  }

  // Lets go of a group. Joins it to everything it now fits. Returns the joins, oldest first.
  settle(g, by) {
    const out = [];
    g.last = by; g.lastAt = this.clock; g.held = null;
    for (let again = true; again;) {
      again = false;
      if (!g.locked && this.canLock(g)) { g = this.merge(g, this.board, by, out); again = true; continue; }
      scan: for (const p of g.pieces) for (let s = 0; s < 4; s++) {
        const n = this.beside(p, s), h = n && n.g;
        if (!h || h === g || (h.held && h.held !== by) || h.pocket != null || h.q !== g.q) continue;
        if (Math.hypot(h.x - g.x, h.y - g.y) > this.snap) continue;
        g = this.merge(g, h, by, out, p); again = true;
        break scan;
      }
    }
    if (out.length) this.version++;
    return out;
  }

  merge(g, h, by, out, at = g.pieces[0]) {
    // The smaller group moves to the bigger one, and nothing moves the board.
    const [keep, move] = g.locked || (!h.locked && g.pieces.length > h.pieces.length) ? [g, h] : [h, g];
    const moved = [...move.pieces], dx = move.x - keep.x, dy = move.y - keep.y;
    for (const p of moved) { p.g = keep; keep.pieces.push(p); }
    this.groups.delete(move);
    keep.last = by; keep.lastAt = this.clock;
    this.credit[by] = (this.credit[by] || 0) + 1;
    out.push({ keep, moved, dx, dy, at, by, locked: keep.locked });
    return keep;
  }

  // Straight-edged pieces that are not yet joined to the frame.
  get edgesLeft() { return this.pieces.reduce((n, p) => n + (p.flats && !p.g.locked ? 1 : 0), 0); }

  // Gaps next to laid pieces: { p, side } is the known piece and the open side.
  gaps(g) {
    const out = [];
    for (const p of g.pieces) for (let s = 0; s < 4; s++) { const n = this.beside(p, s); if (n && n.g !== g) out.push({ p, side: s, c: n.c, r: n.r }); }
    return out;
  }

  // A true pair for a hint, preferring something that joins to the frame.
  hint(near) {
    const free = (g) => !g.held && g.pocket == null;
    const pairs = [];
    for (const p of this.pieces) {
      if (p.g.locked || !free(p.g)) continue;
      for (let s = 0; s < 4; s++) {
        const n = this.beside(p, s);
        if (!n || n.g === p.g || !free(n.g)) continue;
        const [x, y] = this.pos(n);
        pairs.push({ a: p, b: n, w: (n.g.locked ? 0 : 400) + (p.flats && n.flats ? 0 : 300) + p.g.pieces.length * 5 + (near ? Math.hypot(x - near[0], y - near[1]) * 0.4 : 0) });
      }
      if (p.flats === 2 && !this.board.pieces.length) pairs.push({ a: p, b: null, w: 0 });
    }
    return pairs.sort((a, b) => a.w - b.w)[0] || null;
  }

  save() {
    const n = (v) => Math.round(v * 10) / 10;
    return { level: this.level.key, shape: this.shape, seed: this.seed, size: this.size, credit: this.credit, locked: this.board.pieces.map((p) => p.id), groups: this.loose().map((g) => ({ i: g.pieces.map((p) => p.id), x: n(g.x), y: n(g.y), q: g.q, z: g.z, l: g.last })) };
  }

  static load(d) {
    const t = new Table(LEVELS[d.level], d.seed, d.shape, d.size);
    t.groups.clear(); t.credit = { ...d.credit };
    t.board.pieces = d.locked.map((i) => t.pieces[i]);
    for (const p of t.board.pieces) p.g = t.board;
    d.groups.forEach((s, i) => {
      const g = { id: i + 1, pieces: s.i.map((k) => t.pieces[k]), x: s.x, y: s.y, q: s.q, locked: false, z: s.z, held: null, last: s.l, lastAt: 0, pocket: null };
      for (const p of g.pieces) p.g = g;
      t.groups.add(g); t.z = Math.max(t.z, s.z);
    });
    if (t.pieces.some((p) => !p.g || (p.g !== t.board && !t.groups.has(p.g)))) throw new Error('bad save');
    return t;
  }
}
