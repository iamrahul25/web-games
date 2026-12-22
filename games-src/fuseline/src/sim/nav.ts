import { World, STEP } from './collision';
import { V3, v3, clamp } from './math';

export const NS = 0.5;
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1], DC = [1, 1, 1, 1, 1.4142, 1.4142, 1.4142, 1.4142];

/** Half-metre walking grid with A* search, built from the collision map. */
export class Nav {
  readonly W: number; readonly D: number; readonly h: Float32Array; readonly ok: Uint8Array; readonly wall: Uint8Array;
  readonly heat: Float32Array; // temporary cost where team-mates recently died
  readonly cells: number[] = [];
  private g: Float32Array; private from: Int32Array; private seen: Uint32Array; private done: Uint32Array; private run = 0;
  private heap: Int32Array; private key: Float32Array; private size = 0;
  constructor(public world: World, origin: V3) {
    const W = (this.W = Math.ceil(world.map.w / NS)), D = (this.D = Math.ceil(world.map.d / NS)), n = W * D;
    this.h = new Float32Array(n).fill(-99); this.ok = new Uint8Array(n); this.wall = new Uint8Array(n); this.heat = new Float32Array(n);
    this.g = new Float32Array(n); this.from = new Int32Array(n); this.seen = new Uint32Array(n); this.done = new Uint32Array(n); this.heap = new Int32Array(n * 4); this.key = new Float32Array(n * 4);
    const cand = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i % W + 0.5) * NS, z = (Math.floor(i / W) + 0.5) * NS, y = world.ground(x, z, 0.3, 1.9);
      if (y > -1 && !world.overlaps(x, y + 0.01, z, 0.36, 1.78)) { cand[i] = 1; this.h[i] = y; }
    }
    const s = this.idx(origin.x, origin.z), stack = [s]; this.ok[s] = 1;
    while (stack.length) {
      const i = stack.pop()!; this.cells.push(i);
      for (let k = 0; k < 4; k++) { const j = this.nb(i, k); if (j >= 0 && cand[j] && !this.ok[j] && Math.abs(this.h[j] - this.h[i]) <= STEP) { this.ok[j] = 1; stack.push(j); } }
    }
    for (const i of this.cells) for (let k = 0; k < 8; k++) { const j = this.nb(i, k); if (j < 0 || !this.ok[j]) this.wall[i] = 1; }
  }
  idx(x: number, z: number) { return clamp(Math.floor(z / NS), 0, this.D - 1) * this.W + clamp(Math.floor(x / NS), 0, this.W - 1); }
  pos(i: number, o = v3()): V3 { o.x = (i % this.W + 0.5) * NS; o.z = (Math.floor(i / this.W) + 0.5) * NS; o.y = this.h[i]; return o; }
  private nb(i: number, k: number) { const x = i % this.W + DX[k], z = Math.floor(i / this.W) + DZ[k]; return x < 0 || z < 0 || x >= this.W || z >= this.D ? -1 : z * this.W + x; }
  /** Closest walkable cell to a point. */
  near(x: number, z: number): number {
    const c = this.idx(x, z); if (this.ok[c]) return c;
    const cx = c % this.W, cz = Math.floor(c / this.W);
    for (let r = 1; r < 14; r++) {
      let best = -1, bd = 1e9;
      for (let a = -r; a <= r; a++) for (const [i, j] of [[a, -r], [a, r], [-r, a], [r, a]]) {
        const X = cx + i, Z = cz + j; if (X < 0 || Z < 0 || X >= this.W || Z >= this.D) continue;
        const q = Z * this.W + X, d = i * i + j * j; if (this.ok[q] && d < bd) { bd = d; best = q; }
      }
      if (best >= 0) return best;
    }
    return -1;
  }
  private push(i: number, k: number) { let n = this.size++; const H = this.heap, K = this.key; while (n) { const p = (n - 1) >> 1; if (K[p] <= k) break; H[n] = H[p]; K[n] = K[p]; n = p; } H[n] = i; K[n] = k; }
  private pop() { const H = this.heap, K = this.key, top = H[0], i = H[--this.size], k = K[this.size]; let n = 0; for (;;) { let c = n * 2 + 1; if (c >= this.size) break; if (c + 1 < this.size && K[c + 1] < K[c]) c++; if (K[c] >= k) break; H[n] = H[c]; K[n] = K[c]; n = c; } H[n] = i; K[n] = k; return top; }

  path(a: V3, b: V3): V3[] | null {
    const s = this.near(a.x, a.z), e = this.near(b.x, b.z); if (s < 0 || e < 0) return null;
    const run = ++this.run, W = this.W, ex = e % W, ez = Math.floor(e / W); this.size = 0;
    this.g[s] = 0; this.from[s] = -1; this.seen[s] = run; this.push(s, 0);
    while (this.size) {
      const i = this.pop(); if (this.done[i] === run) continue; this.done[i] = run; if (i === e) break;
      for (let k = 0; k < 8; k++) {
        const j = this.nb(i, k); if (j < 0 || !this.ok[j] || this.done[j] === run || Math.abs(this.h[j] - this.h[i]) > STEP) continue;
        if (k > 3 && (!this.ok[i + DX[k]] || !this.ok[i + DZ[k] * W])) continue;
        const g = this.g[i] + DC[k] * (1 + this.wall[j] * 1.2 + this.heat[j]);
        if (this.seen[j] !== run || g < this.g[j]) {
          this.seen[j] = run; this.g[j] = g; this.from[j] = i;
          const dx = Math.abs(j % W - ex), dz = Math.abs(Math.floor(j / W) - ez);
          this.push(j, g + Math.max(dx, dz) + 0.4142 * Math.min(dx, dz));
        }
      }
    }
    if (this.done[e] !== run) return null;
    const raw: number[] = []; for (let i = e; i >= 0; i = this.from[i]) raw.push(i); raw.reverse();
    const out: V3[] = []; let k = 0; // pull the string tight
    while (k < raw.length - 1) { let n = Math.min(raw.length - 1, k + 24); while (n > k + 1 && !this.walk(raw[k], raw[n])) n--; out.push(this.pos(raw[n])); k = n; }
    if (!out.length) out.push(this.pos(e));
    return out;
  }
  /** Straight walk between two cells without leaving the grid? */
  walk(a: number, b: number): boolean {
    const W = this.W, ax = a % W, az = Math.floor(a / W), bx = b % W, bz = Math.floor(b / W), n = Math.max(Math.abs(bx - ax), Math.abs(bz - az)) * 2; let h = this.h[a];
    for (let i = 1; i <= n; i++) { const c = Math.round(az + (bz - az) * i / n) * W + Math.round(ax + (bx - ax) * i / n); if (!this.ok[c] || Math.abs(this.h[c] - h) > STEP) return false; h = this.h[c]; }
    return true;
  }
  addHeat(p: V3, amount: number, r = 5) { for (let z = -r * 2; z <= r * 2; z++) for (let x = -r * 2; x <= r * 2; x++) { const i = this.idx(p.x + x * NS, p.z + z * NS); this.heat[i] = Math.min(6, this.heat[i] + amount * Math.max(0, 1 - Math.hypot(x, z) / (r * 2))); } }
  length(p: V3[], a: V3) { let l = 0, q = a; for (const b of p) { l += Math.hypot(b.x - q.x, b.z - q.z); q = b; } return l; }
}
