// The ground: one 32-bit color per pixel, 0 means air. Dirt with nothing under it falls, column by column.
import { rng, noise1, hex, clamp } from './util.js';

export const W = 1600, H = 800, BED = 768; // nothing digs below BED
const JELLY = 254, BURNT = 250;
const pack = (r, g, b, a = 255) => (a << 24 | b << 16 | g << 8 | r) >>> 0;
const shade = (r, g, b, k) => pack(clamp(r * k, 0, 255), clamp(g * k, 0, 255), clamp(b * k, 0, 255));

export class Terrain {
  constructor() {
    this.px = new Uint32Array(W * H); this.top = new Int16Array(W).fill(H);
    this.active = new Uint8Array(W); this.vel = new Float32Array(W);
    this.busy = false; this.frozen = false; this.rand = rng(1); this.clean();
  }
  clean() { this.x0 = W; this.y0 = H; this.x1 = -1; this.y1 = -1; }
  mark(x0, y0, x1, y1) { if (x0 < this.x0) this.x0 = x0; if (y0 < this.y0) this.y0 = y0; if (x1 > this.x1) this.x1 = x1; if (y1 > this.y1) this.y1 = y1; }
  copy(o) { this.px.set(o.px); this.top.set(o.top); this.active.fill(0); this.vel.fill(0); this.busy = false; this.frozen = o.frozen; return this; }

  solid(x, y) { x |= 0; y |= 0; if (y >= H) return true; if (x < 0 || x >= W || y < 0) return false; return this.px[y * W + x] !== 0; }
  jelly(x, y) { x |= 0; y |= 0; return x >= 0 && x < W && y >= 0 && y < H && this.px[y * W + x] >>> 24 === JELLY; }
  surface(x) { return this.top[clamp(x | 0, 0, W - 1)]; }
  // First ground from `up` above y to `dn` below it, or null.
  near(x, y, up, dn) { for (let k = Math.floor(y - up), e = y + dn; k <= e; k++) if (this.solid(x, k)) return k; return null; }
  // Which way is out of the ground here.
  normal(x, y, r = 6) {
    let nx = 0, ny = 0;
    for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) if (i * i + j * j <= r * r && this.solid(x + i, y + j)) { nx -= i; ny -= j; }
    const l = Math.hypot(nx, ny); return l < 1 ? [0, -1] : [nx / l, ny / l];
  }
  color(x, y) { for (let k = 0; k < 40; k += 4) if (this.solid(x, y + k) && x >= 0 && x < W && y + k < H) { const c = this.px[(y + k | 0) * W + (x | 0)]; return [c & 255, c >> 8 & 255, c >> 16 & 255]; } return null; }

  wake(x0, x1) { x0 = Math.max(0, x0 | 0); x1 = Math.min(W - 1, x1 | 0); for (let x = x0; x <= x1; x++) { this.active[x] = 1; let t = this.top[x]; while (t < H && !this.px[t * W + x]) t++; this.top[x] = t; } this.busy = true; }

  carve(cx, cy, r, burn = 0.6) {
    const e = burn ? 5 : 0, R = r + e, x0 = Math.max(0, Math.ceil(cx - R)), x1 = Math.min(W - 1, Math.floor(cx + R)), y0 = Math.max(0, Math.ceil(cy - R)), y1 = Math.min(H - 1, Math.floor(cy + R));
    if (x1 < x0 || y1 < y0) return; const rr = r * r, RR = R * R;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = (x - cx) ** 2 + (y - cy) ** 2, i = y * W + x; if (d > RR || !this.px[i]) continue;
      if (d <= rr) { if (y < BED) this.px[i] = 0; }
      else { const c = this.px[i]; if (c >>> 24 === 255) { const k = burn + (1 - burn) * (Math.sqrt(d) - r) / e * 0.8; this.px[i] = pack((c & 255) * k, (c >> 8 & 255) * k, (c >> 16 & 255) * k, BURNT); } }
    }
    this.mark(x0, y0, x1, y1); this.wake(x0, x1);
  }
  add(cx, cy, r, color, jelly) {
    const [R, G, B] = color, x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(W - 1, Math.floor(cx + r)), y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(BED, Math.floor(cy + r)); if (x1 < x0) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) { const i = y * W + x; if (!this.px[i]) { const k = 0.86 + this.rand() * 0.26; this.px[i] = shade(R, G, B, k); if (y < this.top[x]) this.top[x] = y; } }
    this.mark(x0, y0, x1, y1); this.wake(x0, x1);
  }
  // Pile `h` pixels on top of a column.
  pile(x, h, color) {
    x |= 0; if (x < 0 || x >= W) return; const t = this.top[x], n = Math.max(4, t - Math.ceil(h)), [R, G, B] = color;
    for (let y = n; y < t; y++) this.px[y * W + x] = shade(R, G, B, 0.86 + this.rand() * 0.26);
    this.top[x] = n; this.mark(x, n, x, t);
  }
  // Turn the skin of the ground to jelly.
  gel(cx, cy, r) {
    const x0 = Math.max(0, cx - r | 0), x1 = Math.min(W - 1, cx + r | 0), y0 = Math.max(0, cy - r | 0), y1 = Math.min(BED - 1, cy + r | 0);
    for (let x = x0; x <= x1; x++) { let depth = 0; for (let y = Math.max(y0, this.top[x]); y <= y1 && depth < 22; y++) { const i = y * W + x; if (!this.px[i] || (x - cx) ** 2 + (y - cy) ** 2 > r * r) continue; const k = 1 - depth / 60 + (((x >> 3) + (y >> 3)) % 2) * 0.05; this.px[i] = pack(255 * k, clamp(96 + depth * 2, 0, 255) * k, 150 * k, JELLY); depth++; } }
    this.mark(x0, y0, x1, y1);
  }
  // Loose ground slides from high columns to low neighbors.
  slump(x0, x1, dir) {
    x0 = Math.max(1, x0 | 0); x1 = Math.min(W - 2, x1 | 0);
    for (let x = dir > 0 ? x0 : x1; dir > 0 ? x <= x1 : x >= x0; x += dir) {
      const n = x + dir, a = this.top[x], b = this.top[n]; if (a + 1 >= b || a >= BED) continue;
      const m = Math.min(5, (b - a) >> 1); for (let k = 0; k < m; k++) { this.px[(b - 1 - k) * W + n] = this.px[(a + m - 1 - k) * W + x] || this.px[a * W + x]; this.px[(a + m - 1 - k) * W + x] = 0; }
      this.top[x] = a + m; this.top[n] = b - m; this.mark(Math.min(x, n), a, Math.max(x, n), b);
    }
    this.wake(x0, x1);
  }
  settle() {
    if (!this.busy) return; if (this.frozen) { this.active.fill(0); this.busy = false; return; }
    const px = this.px; let any = false, x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let x = 0; x < W; x++) {
      if (!this.active[x]) continue; const top = this.top[x];
      let y = BED; while (y >= top && px[y * W + x]) y--;
      const air = y; while (y >= top && !px[y * W + x]) y--;
      if (y < top) { this.active[x] = 0; this.vel[x] = 0; this.top[x] = air + 1; continue; }
      any = true; const v = this.vel[x] = Math.min(11, this.vel[x] + 0.45), s = Math.min(air - y, Math.max(1, v | 0));
      for (let k = y; k >= top; k--) px[(k + s) * W + x] = px[k * W + x];
      for (let k = top; k < top + s; k++) px[k * W + x] = 0;
      this.top[x] = top + s; if (x < x0) x0 = x; if (x > x1) x1 = x; if (top < y0) y0 = top; if (air > y1) y1 = air;
    }
    if (any) this.mark(x0, y0, x1, y1); this.busy = any;
  }

  // Builds a landscape. `pads` are the two places the tanks stand.
  generate(seed, shape, pal, pads = []) {
    const r = rng(seed), n = noise1(r), n2 = noise1(r), hs = new Float32Array(W), T = Math.PI * 2, ph = r() * 9; this.rand = rng(seed + 7);
    const f = { // 0 is low ground, 1 is a peak
      hills: u => 0.42 + n(u * 4 + ph) * 0.34 + n2(u * 11) * 0.1,
      valley: u => 0.2 + 0.62 * Math.pow(Math.abs(u - 0.5) * 2, 1.7) + n2(u * 9) * 0.09,
      peak: u => 0.2 + 0.82 * Math.exp(-(((u - 0.5) / 0.13) ** 2)) + n2(u * 9) * 0.09,
      twin: u => 0.2 + 0.6 * Math.exp(-(((u - 0.34) / 0.07) ** 2)) + 0.6 * Math.exp(-(((u - 0.66) / 0.07) ** 2)) + n2(u * 8) * 0.07,
      steps: u => { const k = u * 6 + n(u * 3) * 0.6, i = Math.floor(k), t = clamp((k - i) * 5 - 2, 0, 1), a = 0.45 + n(i * 1.7 + ph) * 0.42, b = 0.45 + n(i * 1.7 + 1.7 + ph) * 0.42; return a + (b - a) * t * t * (3 - 2 * t) + n2(u * 14) * 0.03; },
      canyon: u => 0.72 - 0.66 / (1 + Math.exp(-(0.17 - Math.abs(u - 0.5)) * 48)) + n2(u * 9) * 0.07,
      dunes: u => 0.34 + 0.24 * Math.abs(Math.sin(u * T * 1.7 + ph)) + n2(u * 5) * 0.12,
      flat: u => 0.3 + n2(u * 5) * 0.07,
      title: u => 0.86 + n2(u * 7) * 0.025,
    }[shape];
    for (let x = 0; x < W; x++) hs[x] = 690 - clamp(f(x / W), 0, 1) * 300;
    for (const p of pads) { const y = hs[p | 0]; for (let x = Math.max(0, p - 90 | 0); x < Math.min(W, p + 90); x++) { const k = clamp((90 - Math.abs(x - p)) / 55, 0, 1); hs[x] += (y - hs[x]) * k * k * (3 - 2 * k); } }
    const bands = pal.ground.map(hex), g = hex(pal.turf), gl = hex(pal.turfLight), w1 = noise1(r), w2 = noise1(r), px = this.px; px.fill(0);
    const edges = [26, 74, 140, 230]; const bed = hex(pal.bed);
    for (let x = 0; x < W; x++) {
      const s = Math.round(hs[x]); this.top[x] = s; const turf = 8 + w1(x / 7) * 3 + w2(x / 2.3) * 2, wob = w1(x / 60) * 11 + w2(x / 23) * 4;
      for (let y = s; y < H; y++) {
        const d = y - s, i = y * W + x; let c, k = 0.96 + r() * 0.08;
        if (y >= BED) { c = bed; k *= (y - BED < 3 ? 1.3 : 0.9) + (((x + (y >> 3) * 13) / 26 | 0) % 2) * 0.06; }
        else if (d < 3) { c = gl; } else if (d < turf) { c = g; }
        else { let b = 0; while (b < 4 && d > edges[b] + wob * (1 + b * 0.5) + w2(x / 110 + b * 40) * 12) b++; c = bands[b]; k *= 1 + w2((x + y * 0.6) / 19 + b * 31) * 0.035; if (d < turf + 5) k *= 0.8; }
        px[i] = shade(c[0], c[1], c[2], k);
      }
    }
    // Pebbles, bones and coins of color, so craters have something to show.
    for (let i = 0; i < 230; i++) {
      const x = r() * W | 0, y = hs[x] + 24 + r() * 330 | 0, a = 3 + r() * r() * 11, b = a * (0.55 + r() * 0.3), c = r() < 0.12 ? hex(pal.gem) : hex(pal.stone), k0 = 0.85 + r() * 0.3; if (y + b >= BED - 2) continue;
      for (let j = -b | 0; j <= b; j++) for (let q = -a | 0; q <= a; q++) { const e = (q / a) ** 2 + (j / b) ** 2, X = x + q, Y = y + j; if (e <= 1 && X >= 0 && X < W && px[Y * W + X] && Y > hs[X] + 14) px[Y * W + X] = shade(c[0], c[1], c[2], k0 * (e > 0.62 ? 0.78 : j < -b * 0.25 ? 1.16 : 1)); }
    }
    this.active.fill(0); this.vel.fill(0); this.busy = false; this.mark(0, 0, W - 1, H - 1); return this;
  }
}
