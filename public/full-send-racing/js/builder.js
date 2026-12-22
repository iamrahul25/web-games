// Collects triangles for static scenery. Lighting is baked into vertex colours, so the
// GPU only transforms and fogs: that is what keeps cheap phones fast.
// Vertex = 3 floats + RGBA bytes (16 bytes). Alpha = self-lit amount.
import { clamp } from './util.js';

const TILE = 120;
export class Builder {
  constructor(env) { this.e = env; const d = env.dir, l = Math.hypot(...d); this.L = d.map((v) => v / l); this.tiles = new Map(); this.at(0, 0); }
  at(x, z, detail) {
    const k = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let t = this.tiles.get(k);
    if (!t) this.tiles.set(k, (t = { m: { p: [], c: [] }, d: { p: [], c: [] } }));
    this.cur = detail ? t.d : t.m; return this;
  }
  shade(col, nx, ny, nz, em) {
    if (em >= 1) return this.pack(col[0], col[1], col[2], 1);
    const e = this.e, d = Math.max(0, nx * this.L[0] + ny * this.L[1] + nz * this.L[2]), a = 0.62 + 0.38 * ny, k = d * 0.72;
    return this.pack(col[0] * (e.amb[0] * a + e.key[0] * k), col[1] * (e.amb[1] * a + e.key[1] * k), col[2] * (e.amb[2] * a + e.key[2] * k), em);
  }
  pack(r, g, b, a) { return ((clamp(r, 0, 1) * 255) | ((clamp(g, 0, 1) * 255) << 8) | ((clamp(b, 0, 1) * 255) << 16) | ((clamp(a, 0, 1) * 255) << 24)) >>> 0; }
  /** ka, kb, kc brighten or darken single corners. */
  tri(a, b, c, col, em = 0, ref, ka = 1, kb = 1, kc = 1) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const flip = ref ? nx * (a[0] + b[0] + c[0] - 3 * ref[0]) + ny * (a[1] + b[1] + c[1] - 3 * ref[1]) + nz * (a[2] + b[2] + c[2] - 3 * ref[2]) < 0 : ny < 0;
    if (flip) { nx = -nx; ny = -ny; nz = -nz; }
    const o = this.cur, sh = (k) => this.shade(k === 1 ? col : [col[0] * k, col[1] * k, col[2] * k], nx, ny, nz, em), q = sh(ka);
    o.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); o.c.push(q, kb === ka ? q : sh(kb), kc === ka ? q : sh(kc));
  }
  /** Triangle whose corners are already lit and packed. */
  put(a, b, c, ka, kb, kc) { const o = this.cur; o.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); o.c.push(ka, kb, kc); }
  /** Upward facing quad with a lit colour at every corner. */
  quadL(a, b, c, d, ca, cb, cc, cd, em = 0) { const L = (k) => this.shade(k, 0, 1, 0, em), x = L(ca), y = L(cc); this.put(a, b, c, x, L(cb), y); this.put(a, c, d, x, y, L(cd)); }
  /** Unlit quad with a colour at every corner. */
  quadG(a, b, c, d, ca, cb, cc, cd) { const o = this.cur, k = [ca, cb, cc, cd].map((v) => this.pack(v[0], v[1], v[2], 1)); o.p.push(...a, ...b, ...c, ...a, ...c, ...d); o.c.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
  quad(a, b, c, d, col, em, ref, ka = 1, kb = 1, kc = 1, kd = 1) { this.tri(a, b, c, col, em, ref, ka, kb, kc); this.tri(a, c, d, col, em, ref, ka, kc, kd); }
  /** Rounded, smoothly lit clump: leaves, bushes, balloons. pick(i) can colour each slice. */
  blob(x, y, z, rx, ry, col, n = 6, m = 3, rot = 0, pick) {
    const o = this.cur, G = []; for (let j = 0; j <= m; j++) { const v = (j / m) * Math.PI, sy = -Math.cos(v), sr = Math.sin(v); G.push(Array.from({ length: n + 1 }, (_, i) => { const a = rot + ((i + (j & 1) * 0.5 * (pick ? 0 : 1)) / n) * 6.28318, c = Math.cos(a), s = Math.sin(a), k = 0.64 + 0.52 * (j / m), K = pick ? pick(i % n) : col; return [x + c * sr * rx, y + sy * ry, z + s * sr * rx, this.shade([K[0] * k, K[1] * k, K[2] * k], c * sr, sy, s * sr, 0), pick && i ? this.shade([pick(i - 1)[0] * k, pick(i - 1)[1] * k, pick(i - 1)[2] * k], c * sr, sy, s * sr, 0) : 0]; })); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], put = (p, r) => { o.p.push(p[0], p[1], p[2]); o.c.push(r && pick ? p[4] : p[3]); }; if (j < m - 1) { put(a); put(c, 1); put(d); } if (j) { put(a); put(b, 1); put(c, 1); }}
  }
  /** Tapered prism standing on y. */
  cyl(x, y, z, r0, r1, h, n, col, em = 0, rot = 0, top = true, dx = 0, dz = 0) {
    const ref = [x + dx / 2, y + h / 2, z + dz / 2];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * 6.28318, b = rot + ((i + 1) / n) * 6.28318, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const p = [x + ca * r0, y, z + sa * r0], q = [x + cb * r0, y, z + sb * r0], r = [x + dx + cb * r1, y + h, z + dz + sb * r1], s = [x + dx + ca * r1, y + h, z + dz + sa * r1];
      if (r1 < 0.02) this.tri(p, q, s, col, em, ref, 0.76, 0.76, 1.1); else this.quad(p, q, r, s, col, em, ref, 0.8, 0.8, 1.06, 1.06);
      if (top && r1 > 0.02) this.tri(s, r, [x + dx, y + h, z + dz], col, em, ref);
    }
  }
  box(x, y, z, sx, sy, sz, rot, col, em = 0, topCol) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (a, b, d) => [x + (a * c - d * s) * sx, y + b * sy, z + (a * s + d * c) * sz + (0)];
    const Q = (a, b, d) => { const u = a * sx, w = d * sz; return [x + u * c - w * s, y + b * sy, z + u * s + w * c]; }; void P;
    const h = 0.5, v = [Q(-h, 0, -h), Q(h, 0, -h), Q(h, 0, h), Q(-h, 0, h), Q(-h, 1, -h), Q(h, 1, -h), Q(h, 1, h), Q(-h, 1, h)], ref = [x, y + sy / 2, z];
    for (const [a, b, c, d] of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) this.quad(v[a], v[b], v[c], v[d], col, em, ref, 0.8, 0.8, 1.05, 1.05);
    this.quad(v[4], v[5], v[6], v[7], topCol || col, em, ref);
  }
  build() {
    let n = 0; for (const t of this.tiles.values()) n += t.m.c.length + t.d.c.length;
    const buf = new ArrayBuffer(n * 16), f = new Float32Array(buf), u = new Uint32Array(buf), tiles = []; let i = 0;
    for (const t of this.tiles.values()) {
      if (!t.m.c.length && !t.d.c.length) continue;
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], o = { start: i, n: t.m.c.length, dn: t.d.c.length };
      for (const g of [t.m, t.d]) for (let j = 0; j < g.c.length; j++, i++) {
        for (let q = 0; q < 3; q++) { const v = g.p[j * 3 + q]; f[i * 4 + q] = v; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
        u[i * 4 + 3] = g.c[j];
      }
      o.x = (lo[0] + hi[0]) / 2; o.y = (lo[1] + hi[1]) / 2; o.z = (lo[2] + hi[2]) / 2; o.r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2; tiles.push(o);
    }
    return { buf, count: n, tiles };
  }
}
