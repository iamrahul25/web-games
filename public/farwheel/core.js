/* Farwheel: maths, noise, colours and names. No DOM, so it also runs in Node. FW */
(() => {
  'use strict';
  const FW = globalThis.FW = globalThis.FW || {};
  const { imul, floor, sqrt, sin, cos, PI, min, max, abs } = Math;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const mod = (a, n) => ((a % n) + n) % n;
  const wrapPi = (a) => mod(a + PI, 2 * PI) - PI;

  // ---------- random ----------
  const hash = (x, z, s) => { let h = imul(x | 0, 0x27d4eb2d) ^ imul(z | 0, 0x165667b1) ^ imul(s | 0, 0x9e3779b1); h = imul(h ^ h >>> 15, 0x85ebca6b); h = imul(h ^ h >>> 13, 0xc2b2ae35); return (h ^ h >>> 16) >>> 0; };
  const rng = (seed) => { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = imul(a ^ a >>> 15, 1 | a); t = t + imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  // ---------- gradient noise, about -1..1, endless in both directions ----------
  const GX = new Float64Array(32), GZ = new Float64Array(32);
  for (let i = 0; i < 32; i++) { GX[i] = cos(i / 32 * 2 * PI) * 1.5; GZ[i] = sin(i / 32 * 2 * PI) * 1.5; }
  const grad = (x, z, s) => { let h = imul(x, 0x27d4eb2d) ^ imul(z, 0x165667b1) ^ s; h = imul(h ^ h >>> 15, 0x85ebca6b); return (h ^ h >>> 13) >>> 3 & 31; };
  const noise = (x, z, s) => {
    const xf = floor(x), zf = floor(z), xi = xf | 0, zi = zf | 0, fx = x - xf, fz = z - zf;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
    const a = grad(xi, zi, s), b = grad(xi + 1, zi, s), c = grad(xi, zi + 1, s), d = grad(xi + 1, zi + 1, s);
    const n0 = GX[a] * fx + GZ[a] * fz, n1 = GX[b] * (fx - 1) + GZ[b] * fz, n2 = GX[c] * fx + GZ[c] * (fz - 1), n3 = GX[d] * (fx - 1) + GZ[d] * (fz - 1);
    const p = n0 + (n1 - n0) * u; return p + (n2 + (n3 - n2) * u - p) * v;
  };
  /** Noise with its slope: writes [value, d/dx, d/dz] into o. */
  const noiseD = (x, z, s, o) => {
    const xf = floor(x), zf = floor(z), xi = xf | 0, zi = zf | 0, fx = x - xf, fz = z - zf;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
    const du = 30 * fx * fx * (fx * (fx - 2) + 1), dv = 30 * fz * fz * (fz * (fz - 2) + 1);
    const a = grad(xi, zi, s), b = grad(xi + 1, zi, s), c = grad(xi, zi + 1, s), d = grad(xi + 1, zi + 1, s);
    const n0 = GX[a] * fx + GZ[a] * fz, n1 = GX[b] * (fx - 1) + GZ[b] * fz, n2 = GX[c] * fx + GZ[c] * (fz - 1), n3 = GX[d] * (fx - 1) + GZ[d] * (fz - 1);
    const k1 = n1 - n0, k2 = n2 - n0, k4 = n0 - n1 - n2 + n3, uv = u * v;
    o[0] = n0 + u * k1 + v * k2 + uv * k4;
    o[1] = GX[a] + u * (GX[b] - GX[a]) + v * (GX[c] - GX[a]) + uv * (GX[a] - GX[b] - GX[c] + GX[d]) + du * (k1 + v * k4);
    o[2] = GZ[a] + u * (GZ[b] - GZ[a]) + v * (GZ[c] - GZ[a]) + uv * (GZ[a] - GZ[b] - GZ[c] + GZ[d]) + dv * (k2 + u * k4);
  };

  // ---------- vectors, quaternions [x,y,z,w], column-major matrices ----------
  const V = {
    add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), norm: (a) => { const l = sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
  };
  const Q = {
    axis: (a, t) => { const s = sin(t / 2); return [a[0] * s, a[1] * s, a[2] * s, cos(t / 2)]; },
    mul: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
    norm: (q) => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; },
    rot: (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; },
    inv: (q) => [-q[0], -q[1], -q[2], q[3]],
    slerp: (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } const r = [0, 1, 2, 3].map((i) => lerp(a[i], b[i] * s, t)); return Q.norm(r); },
    /** Facing yaw (0 looks along +z) with the given up direction. */
    look: (yaw, up) => { const r = V.norm(V.cross(up, [sin(yaw), 0, cos(yaw)])), f = V.cross(r, up); return Q.basis(r, up, f); },
    basis: (x, y, z) => {
      const t = x[0] + y[1] + z[2]; let q;
      if (t > 0) { const s = sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
      else if (x[0] > y[1] && x[0] > z[2]) { const s = sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
      else if (y[1] > z[2]) { const s = sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
      else { const s = sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
      return Q.norm(q);
    },
  };
  const M = {
    mul: (a, b, o = new Float32Array(16)) => { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    persp: (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), k = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * k, -1, 0, 0, 2 * f * n * k, 0]); },
    ortho: (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]),
    /** View matrix from right, up, forward and eye. */
    view: (r, u, f, e) => new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -V.dot(r, e), -V.dot(u, e), V.dot(f, e), 1]),
    /** Placement from position, rotation and scale. */
    trs: (p, q, s = 1) => { const x = Q.rot(q, [1, 0, 0]), y = Q.rot(q, [0, 1, 0]), z = Q.rot(q, [0, 0, 1]), [a, b, c] = Array.isArray(s) ? s : [s, s, s]; return new Float32Array([x[0] * a, x[1] * a, x[2] * a, 0, y[0] * b, y[1] * b, y[2] * b, 0, z[0] * c, z[1] * c, z[2] * c, 0, p[0], p[1], p[2], 1]); },
    inv: (m) => {
      const o = new Float32Array(16), [a, b, c, d, e, f, g, h, i, j, k, l, n, p, q, r] = m;
      const A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G = i * p - j * n, H = i * q - k * n, I = i * r - l * n, J = j * q - k * p, K = j * r - l * p, L = k * r - l * q;
      const t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
      o[0] = (f * L - g * K + h * J) * t; o[1] = (c * K - b * L - d * J) * t; o[2] = (p * F - q * E + r * D) * t; o[3] = (k * E - j * F - l * D) * t;
      o[4] = (g * I - e * L - h * H) * t; o[5] = (a * L - c * I + d * H) * t; o[6] = (q * C - n * F - r * B) * t; o[7] = (i * F - k * C + l * B) * t;
      o[8] = (e * K - f * I + h * G) * t; o[9] = (b * I - a * K - d * G) * t; o[10] = (n * E - p * C + r * A) * t; o[11] = (j * C - i * E - l * A) * t;
      o[12] = (f * H - e * J - g * G) * t; o[13] = (a * J - b * H + c * G) * t; o[14] = (p * B - n * D - q * A) * t; o[15] = (i * D - j * B + k * A) * t; return o;
    },
  };

  // ---------- colours: [r,g,b] 0..1 as seen on screen ----------
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const lin = (c) => c.map((v) => Math.pow(v, 2.2));
  const toHsl = ([r, g, b]) => { const hi = max(r, g, b), lo = min(r, g, b), l = (hi + lo) / 2, d = hi - lo; if (!d) return [0, 0, l]; const s = d / (1 - abs(2 * l - 1)), h = hi === r ? mod((g - b) / d, 6) : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, s, l]; };
  const hsl = (h, s, l) => { const c = (1 - abs(2 * l - 1)) * s, f = (n) => { const k = mod(n + h * 12, 12); return l - c / 2 * max(-1, min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
  const shift = (c, dh, ds = 1, dl = 1) => { const [h, s, l] = toHsl(c); return hsl(mod(h + dh, 1), clamp(s * ds, 0, 1), clamp(l * dl, 0, 1)); };
  const css = (c, a = 1) => `rgba(${c.slice(0, 3).map((v) => Math.round(clamp(v, 0, 1) * 255)).join(',')},${a})`;

  // ---------- names ----------
  const A1 = ['Ash', 'Bel', 'Cor', 'Dun', 'El', 'Fenn', 'Gal', 'Hol', 'Is', 'Jor', 'Kel', 'Lum', 'Mar', 'Nov', 'Or', 'Pel', 'Quil', 'Ro', 'Sol', 'Tam', 'Ul', 'Ven', 'Wyn', 'Yar', 'Zeph', 'Thal', 'Ost', 'Bri'], A2 = ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'or', 'an', 'el', 'is', 'un'], A3 = ['dra', 'lis', 'mere', 'nox', 'ra', 'ris', 'run', 'sei', 'ta', 'thea', 'vane', 'vos', 'wick', 'x', 'zar', 'lune', 'gard', 'por'];
  const pick = (r, a) => a[floor(r() * a.length)];
  const placeName = (seed) => { const r = rng(seed); return pick(r, A1) + pick(r, A2) + (r() < .85 ? pick(r, A3) : ''); };
  const worldName = (seed) => { const r = rng(seed ^ 0x5f3a); const n = pick(r, A1) + pick(r, A2) + pick(r, A3); return r() < .4 ? `${n} ${pick(r, ['Minor', 'Prime', 'II', 'III', 'IV', 'VII', 'IX', 'Deep', 'Reach'])}` : n; };
  const speciesName = (seed) => { const r = rng(seed ^ 0x77e1); const a = pick(r, A1) + pick(r, ['o', 'i', 'a', 'u']), b = pick(r, ['vora', 'ptera', 'saura', 'flora', 'derma', 'phylla', 'spora', 'gnatha', 'cera', 'lopha', 'mimus', 'nyx']); return `${a}${b} ${pick(r, ['minor', 'vagans', 'alta', 'lenta', 'solis', 'errans', 'gracilis', 'nocturna', 'rustica', 'mira', 'velox', 'magna'])}`; };

  Object.assign(FW, { clamp, lerp, sstep, damp, mod, wrapPi, hash, rng, noise, noiseD, V, Q, M, hex, lin, hsl, toHsl, shift, css, pick, placeName, worldName, speciesName });
})();
