// Track geometry: a closed spline sampled every ~5 m. The race runs in "track space"
// (s = metres along the road, x = metres right of centre), which keeps physics cheap and robust.
// No DOM or GL here, so it also runs in Node for tests.
import { clamp, lerp, smooth, rng } from './util.js';

const DS = 5;

function polarPts(seed, len) {
  const r = rng(seed), h = [];
  for (let k = 2; k <= 7; k++) h.push([k, (r() * 0.5 + 0.35) / (k * 1.15), r() * 6.283]);
  const n = 40, out = [], ph = r() * 6.283;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28318;
    let m = 1; for (const [k, amp, p] of h) m += amp * Math.cos(k * a + p) * 0.62;
    m = Math.max(0.35, m);
    out.push([Math.cos(a) * m, Math.sin(a) * m, 9 * Math.sin(2 * a + ph) + 6 * Math.sin(3 * a + ph * 2)]);
  }
  let L = 0; for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n]; L += Math.hypot(a[0] - b[0], a[1] - b[1]); }
  const k = len / L;
  return out.map((p) => [p[0] * k, p[1] * k, p[2]]);
}

export class Track {
  constructor(def) {
    this.def = def; this.W = def.W || 9;
    let pts = def.pts || polarPts(def.seed, def.len);
    if (!def.pts) pts = this.straightestFirst(pts);
    let d = this.spline(pts, 24);
    d = this.resample(d);
    // Relax any corner that is tighter than the road can sensibly handle.
    for (let pass = 0; pass < 60; pass++) {
      if (this.maxCurv(d) < 1 / 52) break;
      for (let q = 0; q < 8; q++) d = this.relax(d);
      d = this.resample(d);
    }
    const n = this.N = d.length; this.L = this.lenOf(d); this.ds = this.L / n;
    this.px = new Float32Array(n); this.py = new Float32Array(n); this.pz = new Float32Array(n);
    this.tx = new Float32Array(n); this.tz = new Float32Array(n); this.k = new Float32Array(n);
    this.sl = new Float32Array(n); this.bank = new Float32Array(n); this.line = new Float32Array(n);
    let y = d.map((p) => p[2]);
    for (let q = 0; q < 40; q++) y = y.map((v, i) => (y[(i + n - 1) % n] + 2 * v + y[(i + 1) % n]) / 4);
    for (const [at, h, len] of def.bumps || []) {
      const c = at * n, half = len / 2 / this.ds;
      for (let i = Math.ceil(c - half); i <= c + half; i++) y[(i + n) % n] += h * 0.5 * (1 + Math.cos(((i - c) / half) * Math.PI));
    }
    for (let i = 0; i < n; i++) {
      const a = d[(i + n - 1) % n], b = d[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      this.px[i] = d[i][0]; this.pz[i] = d[i][1]; this.py[i] = y[i];
      this.tx[i] = (b[0] - a[0]) / l; this.tz[i] = (b[1] - a[1]) / l;
      this.sl[i] = (y[(i + 1) % n] - y[(i + n - 1) % n]) / (2 * this.ds);
    }
    let k = Array.from({ length: n }, (_, i) => {
      const a = (i + n - 1) % n, b = (i + 1) % n;
      // dT/ds projected on the right vector (-tz, tx): positive = right-hand bend
      return ((this.tx[b] - this.tx[a]) * -this.tz[i] + (this.tz[b] - this.tz[a]) * this.tx[i]) / (2 * this.ds);
    });
    for (let q = 0; q < 6; q++) k = k.map((v, i) => (k[(i + n - 1) % n] + 2 * v + k[(i + 1) % n]) / 4);
    let ln = k.slice();
    for (let q = 0; q < 60; q++) ln = ln.map((v, i) => (ln[(i + n - 1) % n] + 2 * v + ln[(i + 1) % n]) / 4);
    for (let i = 0; i < n; i++) {
      this.k[i] = k[i]; this.bank[i] = clamp(k[i] * 5.5, -0.09, 0.09);
      this.line[i] = Math.tanh(ln[i] * 130) * this.W * 0.62;
    }
    this.tunnels = def.tunnel ? [def.tunnel] : [];
    this.items = this.layItems();
    this.tmp = {};
  }

  straightestFirst(pts) { // start line on the straightest stretch
    const n = pts.length; let best = 1e9, bi = 0;
    for (let i = 0; i < n; i++) {
      let t = 0;
      for (let j = -2; j <= 2; j++) {
        const a = pts[(i + j - 1 + n) % n], b = pts[(i + j + n) % n], c = pts[(i + j + 1 + n) % n];
        t += Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
      }
      if (t < best) { best = t; bi = i; }
    }
    return pts.slice(bi).concat(pts.slice(0, bi));
  }
  spline(p, sub) {
    const n = p.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let j = 0; j < sub; j++) {
        const t = j / sub, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
      }
    }
    return out;
  }
  lenOf(d) { let L = 0; for (let i = 0; i < d.length; i++) { const a = d[i], b = d[(i + 1) % d.length]; L += Math.hypot(a[0] - b[0], a[1] - b[1]); } return L; }
  resample(d) {
    const L = this.lenOf(d), n = Math.round(L / DS), step = L / n, out = [d[0]];
    let acc = 0, next = step;
    for (let i = 0; i < d.length && out.length < n; i++) {
      const a = d[i], b = d[(i + 1) % d.length], l = Math.hypot(a[0] - b[0], a[1] - b[1]);
      while (acc + l >= next && out.length < n) { const t = (next - acc) / l; out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); next += step; }
      acc += l;
    }
    return out;
  }
  relax(d) { const n = d.length; return d.map((p, i) => { const a = d[(i + n - 1) % n], b = d[(i + 1) % n]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4, p[2]]; }); }
  maxCurv(d) {
    let m = 0; const n = d.length;
    for (let i = 0; i < n; i++) {
      const a = d[(i + n - 2) % n], b = d[i], c = d[(i + 2) % n];
      const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
      m = Math.max(m, Math.abs(Math.asin(clamp((u[0] * v[1] - u[1] * v[0]) / (lu * lv), -1, 1))) / ((lu + lv) / 2));
    }
    return m;
  }

  idx(s) { const n = this.N; let i = Math.floor(s / this.ds) % n; return i < 0 ? i + n : i; }
  samp(arr, s) { const u = s / this.ds, f = u - Math.floor(u), i = this.idx(s), j = i + 1 === this.N ? 0 : i + 1; return arr[i] + (arr[j] - arr[i]) * f; }
  curv(s) { return this.samp(this.k, s); }
  height(s) { return this.samp(this.py, s); }
  /** World position and frame at (s, x), h metres above the road. */
  at(s, x, h, o) {
    const u = s / this.ds, f = u - Math.floor(u), i = this.idx(s), j = i + 1 === this.N ? 0 : i + 1, d = this.ds;
    const f2 = f * f, f3 = f2 * f, a = 2 * f3 - 3 * f2 + 1, b = f3 - 2 * f2 + f, c = 3 * f2 - 2 * f3, e = f3 - f2;
    let tx = this.tx[i] + (this.tx[j] - this.tx[i]) * f, tz = this.tz[i] + (this.tz[j] - this.tz[i]) * f;
    const l = 1 / Math.hypot(tx, tz); tx *= l; tz *= l;
    o.bank = this.bank[i] + (this.bank[j] - this.bank[i]) * f;
    o.slope = this.sl[i] + (this.sl[j] - this.sl[i]) * f;
    o.x = a * this.px[i] + b * d * this.tx[i] + c * this.px[j] + e * d * this.tx[j] - tz * x;
    o.z = a * this.pz[i] + b * d * this.tz[i] + c * this.pz[j] + e * d * this.tz[j] + tx * x;
    o.y = this.py[i] + (this.py[j] - this.py[i]) * f - o.bank * x + h;
    o.tx = tx; o.tz = tz;
    return o;
  }
  /** Signed shortest gap a - b around the loop. */
  gap(a, b) { const L = this.L; let d = (a - b) % L; if (d > L / 2) d -= L; else if (d < -L / 2) d += L; return d; }
  inTunnel(s) { const f = (((s / this.L) % 1) + 1) % 1; for (const t of this.tunnels) if (f > t[0] && f < t[1]) return true; return false; }

  layItems() {
    const r = rng((this.def.seed || 1) + 99), L = this.L, out = [], W = this.W;
    for (const p of this.def.pads || []) for (let q = 0; q < 2; q++) out.push({ k: 'pad', s: p * L + q * 24, x: (r() * 2 - 1) * (W - 4) });
    for (const p of this.def.ramps || []) out.push({ k: 'ramp', s: p * L, x: (r() < 0.5 ? -1 : 1) * (W - 4.2) });
    const n = Math.round(L / 300);
    for (let i = 0; i < n; i++) {
      const s0 = 90 + ((i + r() * 0.4) / n) * (L - 160), side = r() < 0.3 ? 0 : r() < 0.5 ? -1 : 1, x0 = side * (W - 3.2), wave = r() < 0.35 ? 2.6 : 0;
      for (let q = 0; q < 6; q++) out.push({ k: 'coin', s: s0 + q * 7, x: clamp(x0 + Math.sin(q * 1.1) * wave, -W + 1.4, W - 1.4) });
      if (i % 2 === 1) out.push({ k: 'can', s: s0 + 120, x: (r() * 2 - 1) * (W - 2) });
    }
    for (const o of out) { o.s = ((o.s % L) + L) % L; o.off = 0; }
    return out;
  }

  /** SVG path, bounds, start point, length and number of corners, for minimaps and track cards. */
  outline() {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, p = '';
    for (let i = 0; i < this.N; i += 3) {
      const x = this.px[i], y = this.pz[i]; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      p += `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`;
    }
    const turn = (i) => (Math.abs(this.k[i]) > 1 / 190 ? Math.sign(this.k[i]) : 0); let corners = 0; for (let i = 0, on = turn(this.N - 1); i < this.N; i++) { const t = turn(i); if (t && t !== on) corners++; on = t; }
    const m = 40; return { at: [this.px[0], this.pz[0]], len: this.L, corners, d: p + 'Z', box: [a - m, b - m, c - a + 2 * m, d - b + 2 * m] };
  }
}
