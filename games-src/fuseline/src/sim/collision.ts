import { Box, GameMap } from './map';
import { V3 } from './math';

export interface Hit { t: number; nx: number; ny: number; nz: number; box: Box | null }
export interface Body { p: V3; h: number; r: number; ground: boolean }
export const STEP = 0.45;
const G = 2;

/** Static collision: axis-aligned boxes bucketed into a flat 2 m grid. */
export class World {
  solids: Box[]; private f: Float32Array; private start: Int32Array; private items: Int32Array; private stamp: Uint32Array; private tick = 1;
  readonly W: number; readonly D: number;
  readonly hit: Hit = { t: 0, nx: 0, ny: 0, nz: 0, box: null };
  constructor(public map: GameMap) {
    this.solids = map.boxes.filter((b) => b.solid);
    this.W = Math.ceil(map.w / G); this.D = Math.ceil(map.d / G);
    const n = this.solids.length, f = (this.f = new Float32Array(n * 6)), cells: number[][] = Array.from({ length: this.W * this.D }, () => []);
    this.solids.forEach((b, i) => {
      f.set([b.x0, b.y0, b.z0, b.x1, b.y1, b.z1], i * 6);
      const c0 = Math.max(0, Math.floor(b.x0 / G)), c1 = Math.min(this.W - 1, Math.floor((b.x1 - 1e-4) / G)), r0 = Math.max(0, Math.floor(b.z0 / G)), r1 = Math.min(this.D - 1, Math.floor((b.z1 - 1e-4) / G));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) cells[r * this.W + c].push(i);
    });
    this.start = new Int32Array(cells.length + 1); const flat: number[] = [];
    cells.forEach((l, i) => { this.start[i] = flat.length; flat.push(...l); }); this.start[cells.length] = flat.length;
    this.items = Int32Array.from(flat); this.stamp = new Uint32Array(n);
  }

  /** Nearest hit within max, or null. The returned object is reused between calls. */
  raycast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, ignore: Box | null = null): Hit | null {
    const f = this.f, W = this.W, D = this.D, tick = ++this.tick;
    let c = Math.floor(ox / G), r = Math.floor(oz / G);
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    let tx = ((c + (sx > 0 ? 1 : 0)) * G - ox) * ix, tz = ((r + (sz > 0 ? 1 : 0)) * G - oz) * iz;
    const ax = Math.abs(G * ix), az = Math.abs(G * iz);
    let best = max, bi = -1, axis = 0, enter = 0;
    while (enter <= best) {
      if (c >= 0 && r >= 0 && c < W && r < D) {
        const cell = r * W + c;
        for (let k = this.start[cell], e = this.start[cell + 1]; k < e; k++) {
          const i = this.items[k]; if (this.stamp[i] === tick) continue; this.stamp[i] = tick;
          const o = i * 6;
          let a = (f[o] - ox) * ix, b = (f[o + 3] - ox) * ix; if (a > b) { const s = a; a = b; b = s; }
          let t0 = a, t1 = b, A = 0;
          a = (f[o + 1] - oy) * iy; b = (f[o + 4] - oy) * iy; if (a > b) { const s = a; a = b; b = s; }
          if (a > t0) { t0 = a; A = 1; } if (b < t1) t1 = b;
          a = (f[o + 2] - oz) * iz; b = (f[o + 5] - oz) * iz; if (a > b) { const s = a; a = b; b = s; }
          if (a > t0) { t0 = a; A = 2; } if (b < t1) t1 = b;
          if (t0 <= t1 && t0 >= 0 && t0 < best && this.solids[i] !== ignore) { best = t0; bi = i; axis = A; }
        }
      } else if ((c < 0 && sx < 0) || (r < 0 && sz < 0) || (c >= W && sx > 0) || (r >= D && sz > 0)) break;
      if (tx < tz) { enter = tx; tx += ax; c += sx; } else { enter = tz; tz += az; r += sz; }
    }
    if (bi < 0) return null;
    const h = this.hit; h.t = best; h.box = this.solids[bi];
    h.nx = axis === 0 ? -sx : 0; h.ny = axis === 1 ? (dy > 0 ? -1 : 1) : 0; h.nz = axis === 2 ? -sz : 0;
    return h;
  }

  clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz);
    return l < 0.01 || !this.raycast(ax, ay, az, dx / l, dy / l, dz / l, l - 0.02);
  }

  /** Does a character-sized box overlap anything solid? */
  overlaps(x: number, y: number, z: number, r: number, h: number): boolean { return this.firstOverlap(x, y, z, r, h) >= 0; }
  private firstOverlap(x: number, y: number, z: number, r: number, h: number): number {
    const f = this.f, c0 = Math.max(0, Math.floor((x - r) / G)), c1 = Math.min(this.W - 1, Math.floor((x + r) / G)), r0 = Math.max(0, Math.floor((z - r) / G)), r1 = Math.min(this.D - 1, Math.floor((z + r) / G));
    for (let q = r0; q <= r1; q++) for (let c = c0; c <= c1; c++) for (let k = this.start[q * this.W + c], e = this.start[q * this.W + c + 1]; k < e; k++) {
      const i = this.items[k], o = i * 6;
      if (x + r > f[o] && x - r < f[o + 3] && y + h > f[o + 1] && y < f[o + 4] && z + r > f[o + 2] && z - r < f[o + 5]) return i;
    }
    return -1;
  }
  /** Highest surface at or below `top` under the footprint. */
  ground(x: number, z: number, r: number, top: number): number {
    const f = this.f; let y = -Infinity;
    const c0 = Math.max(0, Math.floor((x - r) / G)), c1 = Math.min(this.W - 1, Math.floor((x + r) / G)), r0 = Math.max(0, Math.floor((z - r) / G)), r1 = Math.min(this.D - 1, Math.floor((z + r) / G));
    for (let q = r0; q <= r1; q++) for (let c = c0; c <= c1; c++) for (let k = this.start[q * this.W + c], e = this.start[q * this.W + c + 1]; k < e; k++) {
      const o = this.items[k] * 6;
      if (x + r > f[o] && x - r < f[o + 3] && z + r > f[o + 2] && z - r < f[o + 5] && f[o + 4] <= top && f[o + 4] > y) y = f[o + 4];
    }
    return y;
  }

  private slide(b: Body, axis: 'x' | 'z', d: number): boolean {
    if (!d) return true;
    const p = b.p, old = p[axis]; p[axis] = old + d;
    let i = this.firstOverlap(p.x, p.y + 0.001, p.z, b.r, b.h - 0.002);
    if (i < 0) return true;
    if (b.ground) { // climb small ledges
      const y = this.ground(p.x, p.z, b.r, p.y + STEP);
      if (y > p.y && !this.overlaps(p.x, y + 0.001, p.z, b.r, b.h - 0.002)) { p.y = y; return true; }
    }
    const o = i * 6 + (axis === 'x' ? 0 : 2);
    const edge = d > 0 ? this.f[o] - b.r - 0.001 : this.f[o + 3] + b.r + 0.001;
    p[axis] = d > 0 ? Math.max(old, Math.min(edge, old + d)) : Math.min(old, Math.max(edge, old + d));
    if (this.overlaps(p.x, p.y + 0.001, p.z, b.r, b.h - 0.002)) p[axis] = old;
    return false;
  }
  /** Moves a character, returns true if it hit its head or landed (vertical speed should reset). */
  move(b: Body, dx: number, dy: number, dz: number): boolean {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.25));
    for (let i = 0; i < n; i++) { this.slide(b, 'x', dx / n); this.slide(b, 'z', dz / n); }
    const p = b.p, was = b.ground;
    if (dy <= 0) {
      const y = this.ground(p.x, p.z, b.r - 0.02, p.y + 0.02);
      if (p.y + dy <= y || (was && p.y - y <= STEP)) { p.y = y; b.ground = true; return true; }
      p.y += dy; b.ground = false; return false;
    }
    b.ground = false; p.y += dy;
    if (this.overlaps(p.x, p.y + 0.001, p.z, b.r - 0.01, b.h)) { p.y -= dy; return true; }
    return false;
  }
}
