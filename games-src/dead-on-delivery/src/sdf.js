// Organic shapes: describe a body part as blended ellipsoids/capsules, then mesh it with surface nets.
// Each blob has one colour; a part is several blobs added into a Kit.
import * as THREE from 'three';

const rotInv = (r) => {
  if (!r) return null;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0], r[1], r[2])).invert().elements;
  return [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
};
export const ell = (x, y, z, a, b = a, c = a, rot) => ({ t: 0, x, y, z, a, b, c, m: rotInv(rot), R: Math.max(a, b, c) });
export const cap = (x, y, z, x2, y2, z2, r1, r2 = r1) => ({ t: 1, x, y, z, dx: x2 - x, dy: y2 - y, dz: z2 - z, r1, r2 });
export const rbx = (x, y, z, a, b, c, r = 0.03, rot) => ({ t: 2, x, y, z, a: a - r, b: b - r, c: c - r, r, m: rotInv(rot), R: Math.hypot(a, b, c) });
export const cut = (p) => ({ ...p, cut: true });

function dist(p, x, y, z) {
  x -= p.x; y -= p.y; z -= p.z;
  if (p.m) { const m = p.m, a = x, b = y, c = z; x = m[0] * a + m[1] * b + m[2] * c; y = m[3] * a + m[4] * b + m[5] * c; z = m[6] * a + m[7] * b + m[8] * c; }
  if (p.t === 0) {
    const a = x / p.a, b = y / p.b, c = z / p.c, k0 = Math.sqrt(a * a + b * b + c * c);
    if (k0 < 1e-5) return -Math.min(p.a, p.b, p.c);
    const d = a / p.a, e = b / p.b, f = c / p.c;
    return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
  }
  if (p.t === 1) {
    const l = p.dx * p.dx + p.dy * p.dy + p.dz * p.dz;
    let h = l ? (x * p.dx + y * p.dy + z * p.dz) / l : 0; h = h < 0 ? 0 : h > 1 ? 1 : h;
    x -= p.dx * h; y -= p.dy * h; z -= p.dz * h;
    return Math.sqrt(x * x + y * y + z * z) - (p.r1 + (p.r2 - p.r1) * h);
  }
  x = Math.abs(x) - p.a; y = Math.abs(y) - p.b; z = Math.abs(z) - p.c;
  const ox = Math.max(x, 0), oy = Math.max(y, 0), oz = Math.max(z, 0);
  return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(x, y, z), 0) - p.r;
}

function field(prims, k, x, y, z) {
  let d = 1e3;
  for (const p of prims) {
    if (p.cut) continue;
    const e = dist(p, x, y, z);
    const h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - h * h * k * 0.25;
  }
  for (const p of prims) if (p.cut) {
    const e = -dist(p, x, y, z), kk = 0.012;
    const h = Math.max(kk - Math.abs(d - e), 0) / kk;
    d = Math.max(d, e) + h * h * kk * 0.25;
  }
  return d;
}

export function blob(prims, { k = 0.06, h = 0.036 } = {}) {
  const lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3];
  const grow = (x, y, z, r) => { const q = [x, y, z]; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - r); hi[i] = Math.max(hi[i], q[i] + r); } };
  for (const p of prims) {
    if (p.cut) continue;
    if (p.t === 1) { grow(p.x, p.y, p.z, p.r1); grow(p.x + p.dx, p.y + p.dy, p.z + p.dz, p.r2); }
    else if (p.t === 0 && !p.m) { grow(p.x - p.a + p.R, p.y, p.z, 0); for (const s of [-1, 1]) grow(p.x + s * p.a, p.y + s * p.b, p.z + s * p.c, 0); }
    else grow(p.x, p.y, p.z, p.R);
  }
  const pad = h * 1.6 + k * 0.25;
  const nx = Math.ceil((hi[0] - lo[0] + pad * 2) / h) + 1, ny = Math.ceil((hi[1] - lo[1] + pad * 2) / h) + 1, nz = Math.ceil((hi[2] - lo[2] + pad * 2) / h) + 1;
  const ox = lo[0] - pad, oy = lo[1] - pad, oz = lo[2] - pad;
  const F = new Float32Array(nx * ny * nz), id = (i, j, l) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, l)] = field(prims, k, ox + i * h, oy + j * h, oz + l * h);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [];
  const e = 0.002;
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0, sx = 0, sy = 0, sz = 0, c = 0;
    const g = [];
    for (let q = 0; q < 8; q++) { const v = F[id(i + (q & 1), j + ((q >> 1) & 1), l + (q >> 2))]; g.push(v); if (v < 0) mask |= 1 << q; }
    if (mask === 0 || mask === 255) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) {
      if (a & b) continue;
      const ga = g[a], gb = g[a | b];
      if ((ga < 0) === (gb < 0)) continue;
      const t = ga / (ga - gb);
      sx += (a & 1) + (b === 1 ? t : 0); sy += ((a >> 1) & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); c++;
    }
    let x = ox + (i + sx / c) * h, y = oy + (j + sy / c) * h, z = oz + (l + sz / c) * h, gx, gy, gz;
    for (let s = 0; s < 2; s++) {
      const d = field(prims, k, x, y, z);
      gx = field(prims, k, x + e, y, z) - field(prims, k, x - e, y, z);
      gy = field(prims, k, x, y + e, z) - field(prims, k, x, y - e, z);
      gz = field(prims, k, x, y, z + e) - field(prims, k, x, y, z - e);
      const L = Math.hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L;
      if (s === 0) { const m = Math.max(-h * 0.5, Math.min(h * 0.5, d)); x -= gx * m; y -= gy * m; z -= gz * m; }
    }
    V[id(i, j, l)] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, l)] < 0;
    if (s !== F[id(i + 1, j, l)] < 0) quad(V[id(i, j - 1, l - 1)], V[id(i, j, l - 1)], V[id(i, j, l)], V[id(i, j - 1, l)], !s);
    if (s !== F[id(i, j + 1, l)] < 0) quad(V[id(i - 1, j, l - 1)], V[id(i - 1, j, l)], V[id(i, j, l)], V[id(i, j, l - 1)], !s);
    if (s !== F[id(i, j, l + 1)] < 0) quad(V[id(i - 1, j - 1, l)], V[id(i, j - 1, l)], V[id(i, j, l)], V[id(i - 1, j, l)], !s);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setIndex(I);
  return geo;
}
