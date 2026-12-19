/* Knuckle Riot: shared maths. Runs in the page and in Node (scripts/check-knuckle-riot.mjs). KR */
(() => {
  'use strict';
  const KR = globalThis.KR = globalThis.KR || {};
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, D = Math.PI / 180;
  const damp = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt);
  const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // vectors are plain arrays; 3x3 matrices are column-major arrays of nine
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const m3 = {
    id: () => [1, 0, 0, 0, 1, 0, 0, 0, 1],
    mul: (a, b) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; },
    v: (m, a) => [m[0] * a[0] + m[3] * a[1] + m[6] * a[2], m[1] * a[0] + m[4] * a[1] + m[7] * a[2], m[2] * a[0] + m[5] * a[1] + m[8] * a[2]],
    tv: (m, a) => [m[0] * a[0] + m[1] * a[1] + m[2] * a[2], m[3] * a[0] + m[4] * a[1] + m[5] * a[2], m[6] * a[0] + m[7] * a[1] + m[8] * a[2]],
    t: (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]],
    rx: (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; },
    ry: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; },
    rz: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; },
    /** Pitch leans forward, yaw turns to the body's right, roll tips to its right (degrees; forward is +x, right is +z). */
    euler: (p, y, r) => m3.mul(m3.ry(-y * D), m3.mul(m3.rz(-p * D), m3.rx(r * D))),
    /** A frame whose y runs along `dir` and whose x points as near `pole` as it can. */
    frame: (dir, pole) => { const y = norm(dir); let x = mad(pole, y, -dot(pole, y)); if (len(x) < 1e-4) x = Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = mad(x, y, -dot(x, y)); x = norm(x); const z = cross(x, y); return [...x, ...y, ...z]; },
    /** Halfway between two turns. */
    half: (a, b) => { const y = norm([a[3] + b[3], a[4] + b[4], a[5] + b[5]]), x0 = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], x = norm(mad(x0, y, -dot(x0, y))); return [...x, ...y, ...cross(x, y)]; },
  };
  const m4 = {
    mul: (a, b, o = new Float32Array(16)) => { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    persp: (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    ortho: (l, r, b, t, n, f) => new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]),
    look: (e, c, up = [0, 1, 0]) => { const z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); },
    inv: (a) => {
      const b0 = a[0] * a[5] - a[1] * a[4], b1 = a[0] * a[6] - a[2] * a[4], b2 = a[0] * a[7] - a[3] * a[4], b3 = a[1] * a[6] - a[2] * a[5], b4 = a[1] * a[7] - a[3] * a[5], b5 = a[2] * a[7] - a[3] * a[6];
      const c0 = a[8] * a[13] - a[9] * a[12], c1 = a[8] * a[14] - a[10] * a[12], c2 = a[8] * a[15] - a[11] * a[12], c3 = a[9] * a[14] - a[10] * a[13], c4 = a[9] * a[15] - a[11] * a[13], c5 = a[10] * a[15] - a[11] * a[14];
      const d = 1 / (b0 * c5 - b1 * c4 + b2 * c3 + b3 * c2 - b4 * c1 + b5 * c0);
      return new Float32Array([a[5] * c5 - a[6] * c4 + a[7] * c3, a[2] * c4 - a[1] * c5 - a[3] * c3, a[13] * b5 - a[14] * b4 + a[15] * b3, a[10] * b4 - a[9] * b5 - a[11] * b3, a[6] * c2 - a[4] * c5 - a[7] * c1, a[0] * c5 - a[2] * c2 + a[3] * c1, a[14] * b2 - a[12] * b5 - a[15] * b1, a[8] * b5 - a[10] * b2 + a[11] * b1,
        a[4] * c4 - a[5] * c2 + a[7] * c0, a[1] * c2 - a[0] * c4 - a[3] * c0, a[12] * b4 - a[13] * b2 + a[15] * b0, a[9] * b2 - a[8] * b4 - a[11] * b0, a[5] * c1 - a[4] * c3 - a[6] * c0, a[0] * c3 - a[1] * c1 + a[2] * c0, a[13] * b1 - a[12] * b3 - a[14] * b0, a[8] * b3 - a[9] * b1 + a[10] * b0].map((v) => v * d));
    },
    tf: (m, p) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w, w]; },
  };
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  Object.assign(KR, { clamp, lerp, smooth, damp, rng, D, add, sub, mul, mad, dot, cross, len, norm, mix3, m3, m4, hex });
})();
