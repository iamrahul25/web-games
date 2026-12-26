// Loose sand: every scoop sheds grains that fall, bounce, slide down slopes and settle. Looks only, no effect on the marbles.
import { SAND_H, H, W } from './engine.js';
const MAX = 3200, F = 10; // x y vx vy life size kind r g b
export class Grains {
  constructor() { this.d = new Float32Array(MAX * F); this.n = 0; this.out = new Float32Array(MAX * 8); this.max = MAX; this.rate = 1; }
  clear() { this.n = 0; }
  add(x, y, vx, vy, life, size, kind, c) { if (this.n >= this.max) { if (kind === 0 && Math.random() < .5) return; this.kill(Math.random() * this.n | 0); } const d = this.d, k = this.n++ * F; d[k] = x; d[k + 1] = y; d[k + 2] = vx; d[k + 3] = vy; d[k + 4] = life; d[k + 5] = size; d[k + 6] = kind; d[k + 7] = c[0]; d[k + 8] = c[1]; d[k + 9] = c[2]; }
  kill(i) { this.n--; if (i !== this.n) this.d.copyWithin(i * F, this.n * F, this.n * F + F); }
  spill(pts, bands, vx = 0, vy = 0, rate = 1) {
    for (let i = 0; i < pts.length; i += 2) if (Math.random() < rate * this.rate) {
      const b = bands[Math.random() * 4 | 0], k = .78 + Math.random() * .34, a = Math.random() * 6.28, s = Math.random() * 46;
      this.add(pts[i] + Math.random() * 3 - 1.5, pts[i + 1] + Math.random() * 3 - 1.5, vx * .16 + Math.cos(a) * s, vy * .16 + Math.sin(a) * s - 10, 1.5 + Math.random() * 1.6, 1.1 + Math.random() * 1.5, 0, [b[0] * k, b[1] * k, b[2] * k]);
    }
  }
  puff(x, y, c, n = 5, s = 40, size = 14) { n = Math.ceil(n * this.rate); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * s; this.add(x, y, Math.cos(a) * v, Math.sin(a) * v - 8, .5 + Math.random() * .5, size * (.6 + Math.random() * .8), 1, c); } }
  burst(x, y, c, n = 14, s = 160, up = 60) { n = Math.ceil(n * (.4 + .6 * this.rate)); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = s * (.3 + Math.random() * .7), k = .8 + Math.random() * .5; this.add(x, y, Math.cos(a) * v, Math.sin(a) * v - up, .7 + Math.random() * .7, 1.4 + Math.random() * 2, 2, c.map(q => Math.min(1, q * k))); } }
  step(dt, sim) {
    const d = this.d;
    for (let i = this.n - 1; i >= 0; i--) {
      const k = i * F, kind = d[k + 6]; d[k + 4] -= dt; if (d[k + 4] <= 0) { this.kill(i); continue; }
      if (kind === 1) { d[k] += d[k + 2] * dt; d[k + 1] += d[k + 3] * dt; d[k + 2] *= .93; d[k + 3] *= .93; d[k + 5] += dt * 14; continue; }
      d[k + 3] += 820 * dt; d[k + 2] *= .996; let x = d[k] + d[k + 2] * dt, y = d[k + 1] + d[k + 3] * dt;
      if (x < 1 || x > W - 1) { x = x < 1 ? 1 : W - 1; d[k + 2] *= -.3; }
      if (y < SAND_H - 1) {
        const s = sim.at(x, y);
        if (s > 0) {
          let gx = sim.at(x + 1.6, y) - sim.at(x - 1.6, y), gy = sim.at(x, y + 1.6) - sim.at(x, y - 1.6); const g = Math.sqrt(gx * gx + gy * gy);
          if (g < .3) { x = d[k]; y = d[k + 1]; d[k + 2] *= .5; d[k + 3] = 0; if (s > 3.5) d[k + 4] -= dt * 3; }
          else { gx /= g; gy /= g; x -= gx * s; y -= gy * s; const vn = d[k + 2] * gx + d[k + 3] * gy; if (vn > 0) { d[k + 2] -= gx * vn * 1.18; d[k + 3] -= gy * vn * 1.18; } const f = 1 - Math.min(1, dt * (gy > .82 ? 9 : 2)); d[k + 2] *= f; d[k + 3] *= f; }
        }
      } else if (y > H - 9) { y = H - 9; d[k + 3] *= -.12; d[k + 2] *= .8; }
      d[k] = x; d[k + 1] = y;
    }
  }
  pack() {
    const { d, out } = this;
    for (let i = 0; i < this.n; i++) { const k = i * F, o = i * 8, soft = d[k + 6] === 1; out[o] = d[k]; out[o + 1] = d[k + 1]; out[o + 2] = d[k + 5] * (soft ? 2 : 1); out[o + 3] = soft ? 1 : 0; out[o + 4] = d[k + 7]; out[o + 5] = d[k + 8]; out[o + 6] = d[k + 9]; out[o + 7] = soft ? Math.min(.3, d[k + 4] * .4) : Math.min(1, d[k + 4] * 2.4); }
    return out.subarray(0, this.n * 8);
  }
}
