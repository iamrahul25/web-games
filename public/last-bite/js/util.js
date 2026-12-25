export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const wrap = a => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
export const turn = (from, to, max) => from + clamp(wrap(to - from), -max, max);
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// Seeded random, so a match can be replayed in a test.
export function rng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + next() * (b - a);
  next.int = (a, b) => Math.floor(next.range(a, b + 1));
  next.pick = list => list[Math.floor(next() * list.length)];
  next.chance = p => next() < p;
  next.shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  };
  return next;
}

// Uniform grid for "what is near here" lookups.
export class Grid {
  constructor(size, cell) {
    this.cell = cell; this.n = Math.ceil(size / cell) + 1;
    this.cells = Array.from({ length: this.n * this.n }, () => []);
  }
  at(v) { return clamp(Math.floor(v / this.cell), 0, this.n - 1); }
  clear() { for (const c of this.cells) c.length = 0; }
  add(o, x = o.x, y = o.y) { this.cells[this.at(y) * this.n + this.at(x)].push(o); }
  addBox(o, x0, y0, x1, y1) {
    for (let j = this.at(y0); j <= this.at(y1); j++) for (let i = this.at(x0); i <= this.at(x1); i++) this.cells[j * this.n + i].push(o);
  }
  // Calls fn for everything in the cells touching the box. Boxes spanning cells can come up twice.
  each(x0, y0, x1, y1, fn) {
    const i0 = this.at(x0), i1 = this.at(x1), j1 = this.at(y1);
    for (let j = this.at(y0); j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = this.cells[j * this.n + i];
      for (let k = 0; k < c.length; k++) if (fn(c[k]) === true) return true;
    }
    return false;
  }
}
