// Collision, ray casts and a flow field that guides the horde around obstacles.
import { clamp } from './util.js';

export class World {
  constructor(stage) {
    this.cols = stage.cols; this.hx = stage.hx; this.hz = stage.hz; this.belts = stage.belts; this.ice = stage.ice; this.water = stage.water || [];
    this.W = Math.ceil(this.hx * 2) + 2; this.H = Math.ceil(this.hz * 2) + 2; this.block = new Uint8Array(this.W * this.H); this.dist = new Float32Array(this.W * this.H).fill(999); this.q = new Int32Array(this.W * this.H);
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { const x = i - this.hx - 0.5, z = j - this.hz - 0.5; for (const c of this.cols) if (c.y0 < 1.5 && c.y1 > 0.55 && this.inside(c, x, z, 0.3)) { this.block[j * this.W + i] = 1; break; } }
  }
  inside(c, x, z, m) { const dx = x - c.x, dz = z - c.z; if (c.r !== undefined) return dx * dx + dz * dz < (c.r + m) ** 2; const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c; return Math.abs(lx) < c.hw + m && Math.abs(lz) < c.hd + m; }
  /** Height of the surface under a foot at height y. */
  floor(x, z, y, m = 0.12) { let f = 0; for (const c of this.cols) if (c.y1 <= y + 0.4 && c.y1 > f && this.inside(c, x, z, m)) f = c.y1; return f; }
  /** Pushes a body out of walls. Returns the collider touched last. */
  resolve(p, r, h = 1.7, clampIn = true) {
    let hit = null;
    for (const c of this.cols) {
      if (p.y >= c.y1 - 0.38 || p.y + h <= c.y0) continue;
      const dx = p.x - c.x, dz = p.z - c.z, R = c.R + r; if (dx * dx + dz * dz > R * R) continue;
      if (c.r !== undefined) { const d = Math.hypot(dx, dz) || 0.001; if (d < R) { p.x = c.x + dx / d * R; p.z = c.z + dz / d * R; hit = c; } continue; }
      const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, qx = clamp(lx, -c.hw, c.hw), qz = clamp(lz, -c.hd, c.hd); let nx = lx - qx, nz = lz - qz, d = Math.hypot(nx, nz);
      let ox, oz; if (d > 1e-4) { if (d >= r) continue; ox = qx + nx / d * r; oz = qz + nz / d * r; } else { const px = c.hw - Math.abs(lx), pz = c.hd - Math.abs(lz); if (px < pz) { ox = Math.sign(lx || 1) * (c.hw + r); oz = lz; } else { ox = lx; oz = Math.sign(lz || 1) * (c.hd + r); } }
      p.x = c.x + ox * c.c + oz * c.s; p.z = c.z - ox * c.s + oz * c.c; hit = c;
    }
    if (clampIn) { p.x = clamp(p.x, -this.hx + r, this.hx - r); p.z = clamp(p.z, -this.hz + r, this.hz - r); }
    return hit;
  }
  /** Nearest wall or floor along a ray. Fills this.n with the surface normal. */
  ray(o, d, max, floor = true) {
    let best = max; this.n = null;
    if (floor && d.y < -1e-5) { const t = -o.y / d.y; if (t < best && t > 0) { best = t; this.n = [0, 1, 0]; } }
    for (const c of this.cols) {
      const dx = o.x - c.x, dz = o.z - c.z;
      // cheap reject
      const b = dx * d.x + dz * d.z, dd = d.x * d.x + d.z * d.z; if (dd > 1e-6) { const t = Math.max(0, -b / dd), ex = dx + d.x * t, ez = dz + d.z * t; if (ex * ex + ez * ez > (c.R + 0.01) ** 2) continue; }
      let t0 = 0, t1 = best, nx = 0, ny = 0, nz = 0;
      const slab = (p, v, lo, hi, ax) => { if (Math.abs(v) < 1e-7) return p >= lo && p <= hi; let a = (lo - p) / v, e = (hi - p) / v, s = -1; if (a > e) { const q = a; a = e; e = q; s = 1; } if (a > t0) { t0 = a; nx = ax === 0 ? s : 0; ny = ax === 1 ? s : 0; nz = ax === 2 ? s : 0; } if (e < t1) t1 = e; return t0 <= t1; };
      if (!slab(o.y, d.y, c.y0, c.y1, 1)) continue;
      if (c.r !== undefined) { const B = 2 * b, Cc = dx * dx + dz * dz - c.r * c.r; if (dd < 1e-7) { if (Cc > 0) continue; } else { const D = B * B - 4 * dd * Cc; if (D < 0) continue; const s = Math.sqrt(D), a = (-B - s) / (2 * dd), e = (-B + s) / (2 * dd); if (a > t0) { t0 = a; nx = (dx + d.x * a) / c.r; nz = (dz + d.z * a) / c.r; ny = 0; } if (e < t1) t1 = e; if (t0 > t1) continue; } if (t0 > 0.001 && t0 < best) { best = t0; this.n = [nx, ny, nz]; } continue; }
      const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, vx = d.x * c.c - d.z * c.s, vz = d.x * c.s + d.z * c.c;
      if (!slab(lx, vx, -c.hw, c.hw, 0) || !slab(lz, vz, -c.hd, c.hd, 2)) continue;
      if (t0 > 0.001 && t0 < best) { best = t0; this.n = [nx * c.c + nz * c.s, ny, -nx * c.s + nz * c.c]; }
    }
    return best;
  }
  cell(x, z) { return clamp(Math.round(z + this.hz + 0.5), 0, this.H - 1) * this.W + clamp(Math.round(x + this.hx + 0.5), 0, this.W - 1); }
  /** Rebuilds distances to the player. Cheap enough to run a few times a second. */
  flow(px, pz) {
    const { W, H, dist, block, q } = this; dist.fill(999); let a = 0, b = 0; const s = this.cell(px, pz); dist[s] = 0; q[b++] = s;
    while (a < b) { const c = q[a++], x = c % W, z = (c / W) | 0, d = dist[c] + 1; for (let k = 0; k < 4; k++) { const nx = x + (k === 0) - (k === 1), nz = z + (k === 2) - (k === 3); if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue; const n = nz * W + nx; if (dist[n] <= d || (block[n] && !block[c])) continue; if (dist[n] < 999) continue; dist[n] = d; q[b++] = n; } }
  }
  /** Direction downhill in the flow field. */
  steer(x, z, out) {
    const { W, H, dist } = this, i = clamp(Math.round(x + this.hx + 0.5), 0, W - 1), j = clamp(Math.round(z + this.hz + 0.5), 0, H - 1), here = dist[j * W + i]; let ax = 0, az = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const d = dist[jj * W + ii]; if (d >= 999) { ax -= di * 0.3; az -= dj * 0.3; continue; } const g = here - d; if (g > 0) { ax += di * g; az += dj * g; } }
    const l = Math.hypot(ax, az); if (l < 0.01) return false; out.x = ax / l; out.z = az / l; return true;
  }
  /** Straight walk possible? Samples the blocked grid. */
  clear(x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d * 1.4); for (let i = 1; i < n; i++) if (this.block[this.cell(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)]) return false; return true; }
  freeSpot(rnd, px, pz, min, max, tries = 40) { for (let i = 0; i < tries; i++) { const x = (rnd() * 2 - 1) * (this.hx - 2), z = (rnd() * 2 - 1) * (this.hz - 2), d = Math.hypot(x - px, z - pz); if (d < min || d > max || this.block[this.cell(x, z)] || this.dist[this.cell(x, z)] >= 999) continue; let ok = true; for (const c of this.cols) if (c.y0 < 1.5 && this.inside(c, x, z, 0.7)) { ok = false; break; } if (ok) return [x, z]; } return [clamp(-px, -this.hx + 3, this.hx - 3), clamp(-pz, -this.hz + 3, this.hz - 3)]; }
  drift(p) { for (const b of this.belts) if (p.y < 0.3 && Math.abs(p.x - b.x) < b.hw && Math.abs(p.z - b.z) < b.hd) return [b.vx, b.vz]; return null; }
  onIce(x, z) { return this.ice.some(([a, b, rx, rz]) => ((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 < 1); }
  inWater(x, z) { return this.water.some(([a, b, rx, rz]) => ((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 < 0.92); }
}
