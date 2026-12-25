// Paint thickness as a viscous thin film: dh/dt = div(D(h) grad h) + poured volume.
// D grows with h squared, so thick mounds slump quickly and thin edges creep, like real acrylic.
// Solved implicitly along rows, then columns: stable at any step and conserves volume.
export const DEPTH = .8;              // depth in tin units when 100 ml is level
export const ML = DEPTH / 100 * Math.PI; // height integral of one ml (tin radius is 1)
export const MOBILITY = 7;

export class HeightField {
  constructor(n = 112) {
    this.n = n;
    this.dx = 2 / n;
    this.h = new Float32Array(n * n);
    this.out = new Float32Array(n * n);
    this.lo = new Int16Array(n); this.hi = new Int16Array(n);
    const at = (i) => (i + .5) * this.dx - 1;
    this.edge = [];
    this.cells = 0;
    for (let j = 0; j < n; j++) {
      const half = Math.sqrt(Math.max(0, .995 - at(j) ** 2));
      this.lo[j] = n; this.hi[j] = -1;
      for (let i = 0; i < n; i++) if (Math.abs(at(i)) < half) { this.lo[j] = Math.min(this.lo[j], i); this.hi[j] = Math.max(this.hi[j], i); this.cells++; }
    }
    // Cells outside the wall copy the nearest inside cell so the surface meets the metal cleanly.
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (i >= this.lo[j] && i <= this.hi[j]) continue;
      const r = Math.hypot(at(i), at(j));
      for (let s = .985; s > .8; s -= .01) {
        const a = Math.floor((at(i) / r * s + 1) / this.dx), b = Math.floor((at(j) / r * s + 1) / this.dx);
        if (a >= this.lo[b] && a <= this.hi[b]) { this.edge.push(j * n + i, b * n + a); break; }
      }
    }
    this.a = new Float32Array(n); this.c = new Float32Array(n);
    this.flip = false; this.motion = 0;
  }

  clear() { this.h.fill(0); this.motion = 0; }
  fill(ml) {
    const level = ml * ML / (this.cells * this.dx ** 2);
    for (let j = 0; j < this.n; j++) for (let i = this.lo[j]; i <= this.hi[j]; i++) this.h[j * this.n + i] = level;
  }
  volume() { let s = 0; for (const v of this.h) s += v; return s * this.dx ** 2 / ML; }

  add(x, z, radius, ml) {
    const { n, dx, h } = this, cut = radius * 3, idx = [], w = [];
    let sum = 0;
    for (let j = Math.max(0, Math.floor((z - cut + 1) / dx)); j <= Math.min(n - 1, (z + cut + 1) / dx); j++)
      for (let i = Math.max(this.lo[j], Math.floor((x - cut + 1) / dx)); i <= Math.min(this.hi[j], (x + cut + 1) / dx); i++) {
        const g = Math.exp(-(((i + .5) * dx - 1 - x) ** 2 + ((j + .5) * dx - 1 - z) ** 2) / (radius * radius));
        idx.push(j * n + i); w.push(g); sum += g;
      }
    const k = ml * ML / (sum * dx * dx);
    idx.forEach((q, m) => { h[q] += w[m] * k; });
  }

  at(x, z) {
    const i = Math.min(this.n - 1, Math.max(0, Math.floor((x + 1) / this.dx))), j = Math.min(this.n - 1, Math.max(0, Math.floor((z + 1) / this.dx)));
    return this.h[j * this.n + i];
  }

  line(start, stride, len, k) {
    const { h, a, c } = this;
    // Tridiagonal solve with zero flux at both walls.
    let left = 0, prevC = 0, prevD = 0;
    for (let i = 0; i < len; i++) {
      const q = start + i * stride, v = h[q];
      let right = 0;
      if (i < len - 1) { const m = (v + h[q + stride]) * .5; right = k * m * m; }
      const den = 1 + left + right - left * prevC;
      c[i] = right / den; a[i] = (v + left * prevD) / den;
      prevC = c[i]; prevD = a[i]; left = right;
    }
    let next = 0;
    for (let i = len - 1; i >= 0; i--) {
      next = i === len - 1 ? a[i] : a[i] + c[i] * next;
      const q = start + i * stride, d = Math.abs(next - h[q]);
      if (d > this.motion) this.motion = d;
      h[q] = next;
    }
  }

  step(dt, mobility = MOBILITY) {
    const { n } = this, k = mobility * dt / this.dx ** 2;
    this.motion = 0;
    this.flip = !this.flip;
    for (let pass = 0; pass < 2; pass++) {
      const rows = (pass === 0) === this.flip;
      for (let j = 0; j < n; j++) {
        const len = this.hi[j] - this.lo[j] + 1;
        if (len > 1) this.line(rows ? j * n + this.lo[j] : this.lo[j] * n + j, rows ? 1 : n, len, k);
      }
    }
    this.motion /= dt;
  }

  texture() {
    this.out.set(this.h);
    for (let e = 0; e < this.edge.length; e += 2) this.out[this.edge[e]] = this.h[this.edge[e + 1]];
    return this.out;
  }
}
