// Particles, skid marks, decals, light trails and speed lines. Everything is pooled.
import { hex } from './util.js';
const MAX = 700, SK = 260;
const F = () => new Float32Array(MAX), SEG = 10, CO = [], SI = [];
for (let i = 0; i <= SEG; i++) { CO.push(Math.cos((i / SEG) * 6.28318)); SI.push(Math.sin((i / SEG) * 6.28318)); }

export class Fx {
  constructor() {
    this.x = F(); this.y = F(); this.z = F(); this.vx = F(); this.vy = F(); this.vz = F(); this.t = F(); this.T = F(); this.s0 = F(); this.s1 = F(); this.r = F(); this.g = F(); this.b = F(); this.a = F(); this.add = F(); this.gr = F();
    this.i = 0; this.dens = 1; this.sk = new Float32Array(SK * 13); this.ski = 0; this.last = new Map(); this.trail = []; this.lines = Array.from({ length: 34 }, () => ({ a: 0, r: 0, l: 0, t: 0, w: 0 })); this.flock = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]); this.time = 0;
  }
  clear() { this.t.fill(0); this.sk.fill(0); this.last.clear(); this.trail.length = 0; }
  /** add=1 glows, add=0 is smoke. */
  p(x, y, z, vx, vy, vz, T, s0, s1, r, g, b, a, add, gr = 0) {
    const i = this.i = (this.i + 1) % MAX; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.t[i] = this.T[i] = T; this.s0[i] = s0; this.s1[i] = s1; this.r[i] = r; this.g[i] = g; this.b[i] = b; this.a[i] = a; this.add[i] = add; this.gr[i] = gr;
  }
  burst(x, y, z, n, sp, col, o = {}) {
    n = Math.ceil(n * this.dens); const [r, g, b] = col, rnd = Math.random;
    for (let i = 0; i < n; i++) this.p(x, y, z, (o.vx || 0) + (rnd() - 0.5) * sp, (o.up || 0) + rnd() * sp * 0.6, (o.vz || 0) + (rnd() - 0.5) * sp, (o.T || 0.5) * (0.5 + rnd() * 0.7), o.s0 || 0.35, o.s1 ?? 0.05, r, g, b, o.a ?? 1, o.add ?? 1, o.gr ?? 18);
  }
  update(dt) { this.time += dt; for (let i = 0; i < MAX; i++) if (this.t[i] > 0) { this.t[i] -= dt; this.vy[i] -= this.gr[i] * dt; this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt; } }
  /** Continue a skid mark for `key` between its last two wheel points. */
  skid(key, x, y, z, rx, rz, on) {
    const l = this.last.get(key); if (!on) { if (l) this.last.delete(key); return; }
    if (!l) { this.last.set(key, [x, y, z, rx, rz]); return; } const dx = x - l[0], dz = z - l[2]; if (dx * dx + dz * dz < 1.2) return;
    if (dx * dx + dz * dz < 60) { const o = (this.ski = (this.ski + 1) % SK) * 13, q = this.sk, w = 0.13; q[o] = l[0] - l[3] * w; q[o + 1] = l[1]; q[o + 2] = l[2] - l[4] * w; q[o + 3] = l[0] + l[3] * w; q[o + 4] = l[1]; q[o + 5] = l[2] + l[4] * w; q[o + 6] = x + rx * w; q[o + 7] = y; q[o + 8] = z + rz * w; q[o + 9] = x - rx * w; q[o + 10] = y; q[o + 11] = z - rz * w; q[o + 12] = 1; }
    l[0] = x; l[1] = y; l[2] = z; l[3] = rx; l[4] = rz;
  }
  draw(gl, dt) {
    const D = gl.batch.decal, q = this.sk, c = gl.cam.pos;
    for (let i = 0; i < SK; i++) { const o = i * 13; if (q[o + 12] <= 0) continue; q[o + 12] -= dt * 0.12; const a = 0.5 * Math.min(1, q[o + 12] * 1.6); if (a <= 0) continue; for (const k of [0, 3, 6, 0, 6, 9]) gl.v(D, q[o + k], q[o + k + 1] + 0.05, q[o + k + 2], 0.02 * a, 0.02 * a, 0.025 * a, a); }
    for (let i = 0; i < MAX; i++) { const t = this.t[i]; if (t <= 0) continue; const f = t / this.T[i], a = this.a[i] * Math.min(1, f * 1.8), z = (this.x[i] - c[0]) * gl.F[0] + (this.y[i] - c[1]) * gl.F[1] + (this.z[i] - c[2]) * gl.F[2]; if (z < 1.2) continue; gl.point(this.x[i], this.y[i], this.z[i], (this.s1[i] + (this.s0[i] - this.s1[i]) * f) * 2, this.r[i] * a, this.g[i] * a, this.b[i] * a, this.add[i] ? 0 : a); }
  }
  /** Soft ellipse under a car (shadow) or an additive glow on the road. fx/rx: forward and right unit vectors */
  blob(gl, x, y, z, f, r, len, wid, col, a, add) {
    const D = gl.batch.decal, k = add ? 0 : a, cr = col[0] * a, cg = col[1] * a, cb = col[2] * a, m = 0.62;
    for (let i = 0; i < SEG; i++) { // three triangles per slice: solid core plus a fading rim
      const u0 = CO[i] * len, w0 = SI[i] * wid, u1 = CO[i + 1] * len, w1 = SI[i + 1] * wid;
      const ax = f[0] * u0 + r[0] * w0, ay = f[1] * u0 + r[1] * w0, az = f[2] * u0 + r[2] * w0, bx = f[0] * u1 + r[0] * w1, by = f[1] * u1 + r[1] * w1, bz = f[2] * u1 + r[2] * w1;
      gl.v(D, x, y, z, cr, cg, cb, k); gl.v(D, x + ax * m, y + ay * m, z + az * m, cr, cg, cb, k); gl.v(D, x + bx * m, y + by * m, z + bz * m, cr, cg, cb, k);
      gl.v(D, x + ax * m, y + ay * m, z + az * m, cr, cg, cb, k); gl.v(D, x + bx * m, y + by * m, z + bz * m, cr, cg, cb, k); gl.v(D, x + bx, y + by, z + bz, 0, 0, 0, 0);
      gl.v(D, x + ax * m, y + ay * m, z + az * m, cr, cg, cb, k); gl.v(D, x + bx, y + by, z + bz, 0, 0, 0, 0); gl.v(D, x + ax, y + ay, z + az, 0, 0, 0, 0);
    }
  }
  /** Additive flame/beam: bright at a, gone at b, with a sideways half-width. */
  cone(gl, a, b, w0, w1, side, col, k) {
    const G = gl.batch.glow, [r, g, bl] = col, s = side; const A = [a[0] - s[0] * w0, a[1] - s[1] * w0, a[2] - s[2] * w0], B = [a[0] + s[0] * w0, a[1] + s[1] * w0, a[2] + s[2] * w0], C = [b[0] + s[0] * w1, b[1] + s[1] * w1, b[2] + s[2] * w1], D = [b[0] - s[0] * w1, b[1] - s[1] * w1, b[2] - s[2] * w1];
    for (const [p, m] of [[A, k], [B, k], [C, 0], [A, k], [C, 0], [D, 0]]) gl.v(G, p[0], p[1], p[2], r * m, g * m, bl * m, 0);
  }
  ribbon(gl, x, y, z, r, on, col) {
    const T = this.trail; if (on) { T.unshift([x, y, z, r[0], r[2]]); if (T.length > 26) T.pop(); } else if (T.length) { T.pop(); if (T.length) T.pop(); }
    const G = gl.batch.glow; for (const s of [-0.72, 0.72]) for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], k = 0.55 * (1 - i / T.length), m = 0.55 * (1 - (i + 1) / T.length), w = 0.055, P = (t, o, v) => gl.v(G, t[0] + t[3] * (s + o), t[1], t[2] + t[4] * (s + o), col[0] * v, col[1] * v, col[2] * v, 0); P(a, -w, k); P(a, w, k); P(b, w, m); P(a, -w, k); P(b, w, m); P(b, -w, m); }
  }
  speedLines(gl, amt, dt, aspect) {
    if (amt <= 0.01) return; const S = gl.batch.screen, n = Math.round(this.lines.length * Math.min(1, amt) * (this.dens < 0.6 ? 0.5 : 1));
    for (let i = 0; i < n; i++) { const l = this.lines[i]; l.t -= dt; if (l.t <= 0) { l.a = Math.random() * 6.283; l.r = 0.62 + Math.random() * 0.35; l.l = 0.25 + Math.random() * 0.5; l.t = 0.05 + Math.random() * 0.1; l.w = 0.0035 + Math.random() * 0.006; }
      const c = Math.cos(l.a), s = Math.sin(l.a), k = 0.3 * Math.min(1, amt), q = aspect > 1 ? [1, 1] : [1, 1], x = c * l.r * 1.15 * q[0], y = s * l.r * 1.15, X = c * (l.r + l.l) * 1.3, Y = s * (l.r + l.l) * 1.3, wx = -s * l.w * 2.4, wy = c * l.w * 2.4; gl.v(S, x, y, 0, 0, 0, 0, 0); gl.v(S, X - wx, Y - wy, 0, k, k, k, 0); gl.v(S, X + wx, Y + wy, 0, k, k, k, 0); }
  }
  /** A few gulls or crows that circle ahead of the car. */
  birds(g, t, col) { const c = g.cam.pos, B = g.batch.solid; for (let k = 0; k < 2; k++) { const a0 = t * (0.05 + k * 0.03) + k * 2.6, X = c[0] + Math.cos(a0) * 170 + g.F[0] * 90, Z = c[2] + Math.sin(a0) * 170 + g.F[2] * 90, Y = c[1] + 42 + k * 16; for (let i = 0; i < 6; i++) { const a = t * 0.34 + i * 1.05 + k, d = 9 + (i % 3) * 7, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d, y = Y + Math.sin(t * 0.7 + i) * 3, f = Math.sin(t * (7 + i * 0.4) + i * 2) * 0.75, hx = -Math.sin(a), hz = Math.cos(a); for (const s of [-1, 1]) { const w = 2.1; g.v(B, x + hx * 0.7, y, z + hz * 0.7, col[0], col[1], col[2], 1); g.v(B, x - hx * 0.6, y, z - hz * 0.6, col[0], col[1], col[2], 1); g.v(B, x - hz * s * w - hx * 0.4, y + f * w * 0.7 + 0.2, z + hx * s * w - hz * 0.4, col[0] * 0.8, col[1] * 0.8, col[2] * 0.8, 1); } } } }
  weather(gl, kind, v, dt) {
    if (!kind) return; const c = gl.cam.pos, F = gl.F, n = Math.round(this.flock.length * this.dens), B = 34, col = { snow: [0.95, 0.97, 1, 0.9, 0.11], dust: [0.9, 0.7, 0.45, 0.28, 0.13], embers: [1, 0.5, 0.15, 0.9, 0.09], petals: [1, 0.66, 0.78, 0.95, 0.12] }[kind], fall = { snow: -4, dust: -0.4, embers: 2.2, petals: -1.3 }[kind];
    for (let i = 0; i < n; i++) { const p = this.flock[i], w = (o, q) => (((o - q) % B) + B) % B - B / 2, y = p[1] * B + this.time * fall + Math.sin(this.time + i) * 0.4, px = p[0] * B + Math.sin(this.time * 0.8 + i) * 1.2, pz = p[2] * B, x = w(px, c[0] + F[0] * 14) + F[0] * 14, z = w(pz, c[2] + F[2] * 14) + F[2] * 14, yy = w(y, c[1]); const d = x * F[0] + yy * F[1] + z * F[2]; if (d < 1.5) continue; const a = col[3]; gl.point(c[0] + x, c[1] + yy, c[2] + z, col[4] * 2, col[0] * a, col[1] * a, col[2] * a, kind === 'embers' ? 0 : a); }
    void v; void dt;
  }
}
/** Spinning pickup drawn into the solid batch. */
export function coin(gl, x, y, z, t, kind) {
  const S = gl.batch.solid, c = Math.cos(t), s = Math.sin(t), n = 8, R = 0.62;
  if (kind === 'coin') {
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, k = 0.82 + 0.18 * Math.abs(c) + (i === 1 ? 0.15 : 0), P = (q, r, o) => gl.v(S, x + Math.cos(q) * r * c + o * s, y + Math.sin(q) * r, z + Math.cos(q) * r * s - o * c, k, k * 0.74, k * 0.12, 1), I = (q, r) => gl.v(S, x + Math.cos(q) * r * c, y + Math.sin(q) * r, z + Math.cos(q) * r * s, k * 0.8, k * 0.5, 0.05, 1); I(a, R); I(b, R); P(b, R * 0.72, 0.06); I(a, R); P(b, R * 0.72, 0.06); P(a, R * 0.72, 0.06); P(a, R * 0.72, 0.06); P(b, R * 0.72, 0.06); P(0, 0, 0.06); }
  } else {
    const h = 0.62, r = 0.3, cc = [0.16, 0.6, 1]; for (let i = 0; i < 6; i++) { const a = t + (i / 6) * 6.283, b = t + ((i + 1) / 6) * 6.283, k = 0.7 + 0.3 * Math.cos(a + 0.6); const V = (q, rr, yy, m) => gl.v(S, x + Math.cos(q) * rr, y + yy, z + Math.sin(q) * rr, cc[0] * m, cc[1] * m, cc[2] * m, 1); V(a, r, -h, k); V(b, r, -h, k); V(b, r, h * 0.6, k); V(a, r, -h, k); V(b, r, h * 0.6, k); V(a, r, h * 0.6, k); V(a, r, h * 0.6, k * 1.4); V(b, r, h * 0.6, k * 1.4); V(a, r * 0.3, h, k * 1.6); V(b, r, h * 0.6, k * 1.4); V(b, r * 0.3, h, k * 1.6); V(a, r * 0.3, h, k * 1.6); }
  }
}
export const flameColour = (h) => hex(h);
