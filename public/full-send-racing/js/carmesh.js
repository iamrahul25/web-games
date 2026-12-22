// Car bodies, lofted from a few profile curves so every car has smooth panels, real wheel arches,
// a glass canopy, lamps, vents and spoked wheels. Front faces -z, right is +x, metres.
// Vertex: pos3 normal3 rgb3 mat1 wheel4 (centre xyz, 0 body / 1 rear / 2 front / 3 steers but does not spin).
// mat: 0..0.5 gloss, 0.55 bare metal, 0.8 brake light, 1 self-lit
import { hex, mulc, mixc, clamp, smooth } from './util.js';

const DARK = [0.045, 0.047, 0.055], TRIM = [0.09, 0.093, 0.105], GLASS = [0.035, 0.05, 0.068], STEEL = [0.62, 0.64, 0.68], LAMP = [1, 0.97, 0.88], TAIL = [0.95, 0.06, 0.05];
const GL = 0.5, METAL = 0.55;

/* top: centre height along the car, fen: fender crest, wid: half width, cab: [screen base z, roof front z, roof rear z, rear base z, base half width, roof half width, roof height]
   f / r: which face the car wears, wh: spokes, twin spokes, front and rear wheel radius */
const SHAPES = {
  comet: { z: [-1.95, 1.93], top: [[-1.95, .62], [-1.2, .8], [-.5, .87], [.9, .92], [1.93, .9]], fen: [[-1.95, .62], [-1.2, .83], [-.3, .84], [1.2, .88], [1.93, .86]], wid: [[-1.95, .84], [-1.2, .92], [0, .9], [1.25, .94], [1.93, .88]],
    cab: [-.82, -.08, 1.35, 1.86, .8, .63, 1.43], fz: -1.22, rz: 1.24, f: 'hatch', r: 'pair', wh: [7, 0, .345, .345], sweep: .16, glassTo: .3 },
  ronin: { z: [-2.12, 2.1], top: [[-2.12, .55], [-1.3, .74], [-.5, .82], [.9, .85], [1.7, .88], [2.1, .87]], fen: [[-2.12, .56], [-1.35, .83], [-.3, .8], [1.3, .88], [2.1, .84]], wid: [[-2.12, .82], [-1.3, .94], [0, .9], [1.3, .97], [2.1, .88]],
    cab: [-.62, .18, .9, 1.72, .77, .57, 1.27], fz: -1.32, rz: 1.32, f: 'slim', r: 'rings', wh: [6, 1, .355, .36], sweep: .24, glassTo: .45 },
  brawler: { z: [-2.28, 2.22], top: [[-2.28, .72], [-1.4, .86], [-.4, .92], [1, .94], [1.9, .97], [2.22, .94]], fen: [[-2.28, .72], [-1.42, .88], [-.2, .87], [1.38, .96], [2.22, .9]], wid: [[-2.28, .92], [-1.4, .98], [0, .95], [1.38, 1.02], [2.22, .94]],
    cab: [-.4, .32, 1.0, 1.9, .8, .6, 1.35], fz: -1.42, rz: 1.38, f: 'muscle', r: 'tri', wh: [5, 0, .385, .395], sweep: .08, scoop: 1, glassTo: .35 },
  vento: { z: [-2.24, 2.16], top: [[-2.24, .5], [-1.4, .72], [-.6, .82], [.9, .86], [1.8, .86], [2.16, .82]], fen: [[-2.24, .52], [-1.4, .85], [-.3, .8], [1.35, .89], [2.16, .8]], wid: [[-2.24, .8], [-1.4, .95], [0, .92], [1.35, .99], [2.16, .88]],
    cab: [-.62, .22, .82, 1.82, .77, .55, 1.23], fz: -1.4, rz: 1.35, f: 'oval', r: 'thin', wh: [5, 1, .375, .385], sweep: .26, glassTo: .55 },
  kestrel: { z: [-2.02, 1.98], top: [[-2.02, .44], [-1.3, .64], [-.8, .76], [.7, .84], [1.5, .86], [1.98, .82]], fen: [[-2.02, .47], [-1.28, .8], [-.3, .74], [1.22, .88], [1.98, .8]], wid: [[-2.02, .8], [-1.28, .94], [-.1, .89], [1.22, .98], [1.98, .88]],
    cab: [-.98, -.16, .42, 1.5, .76, .54, 1.16], fz: -1.28, rz: 1.24, f: 'claw', r: 'rings', wh: [5, 1, .355, .37], sweep: .26, mid: 1, black: 1, side: 'scoop', glassTo: .12 },
  falcon: { z: [-2.18, 2.12], top: [[-2.18, .4], [-1.4, .62], [-.9, .74], [.7, .84], [1.6, .86], [2.12, .81]], fen: [[-2.18, .43], [-1.38, .82], [-.4, .74], [1.32, .9], [2.12, .8]], wid: [[-2.18, .84], [-1.38, .97], [-.1, .91], [1.32, 1.02], [2.12, .92]],
    cab: [-1.08, -.2, .42, 1.62, .75, .53, 1.13], fz: -1.38, rz: 1.32, f: 'claw', r: 'bar', wh: [10, 0, .375, .39], sweep: .25, mid: 1, side: 'blade', glassTo: .12 },
  stiletto: { z: [-2.36, 2.2], top: [[-2.36, .36], [-1.5, .55], [-1.05, .68], [.6, .82], [1.6, .88], [2.2, .86]], fen: [[-2.36, .37], [-1.46, .82], [-.4, .7], [1.36, .9], [2.2, .87]], wid: [[-2.36, .86], [-1.46, .98], [-.1, .93], [1.36, 1.04], [2.2, .98]],
    cab: [-1.24, -.2, .28, 1.72, .76, .5, 1.08], fz: -1.46, rz: 1.36, f: 'wedge', r: 'hex', wh: [6, 1, .375, .4], sweep: .12, mid: 1, black: 1, side: 'gill', louvre: 1, glassTo: .08 },
  zenith: { z: [-2.36, 2.3], top: [[-2.36, .34], [-1.45, .56], [-1, .68], [.5, .8], [1.6, .84], [2.3, .76]], fen: [[-2.36, .38], [-1.42, .83], [-.5, .68], [1.38, .91], [2.3, .76]], wid: [[-2.36, .88], [-1.42, 1.0], [-.2, .88], [1.38, 1.05], [2.3, .98]],
    cab: [-1.2, -.3, .28, 1.75, .7, .46, 1.07], fz: -1.42, rz: 1.38, f: 'blade', r: 'loop', wh: [5, 1, .385, .4], sweep: .28, mid: 1, side: 'blade', fin: .3, glassTo: .1 },
  nightjar: { z: [-2.3, 2.24], top: [[-2.3, .34], [-1.4, .56], [-1, .68], [.6, .8], [1.6, .84], [2.24, .79]], fen: [[-2.3, .42], [-1.4, .86], [-.4, .68], [1.34, .93], [2.24, .8]], wid: [[-2.3, .9], [-1.4, 1.02], [-.2, .88], [1.34, 1.06], [2.24, 1.0]],
    cab: [-1.12, -.32, .3, 1.55, .7, .48, 1.09], fz: -1.4, rz: 1.34, f: 'track', r: 'thin', wh: [9, 0, .38, .395], sweep: .2, mid: 1, black: 1, side: 'gill', scoopR: 1, canard: 1, fin: .34, glassTo: .1 },
  monsoon: { z: [-2.26, 2.2], top: [[-2.26, .42], [-1.45, .62], [-1, .73], [.7, .84], [1.6, .87], [2.2, .82]], fen: [[-2.26, .45], [-1.42, .86], [-.4, .75], [1.36, .92], [2.2, .84]], wid: [[-2.26, .86], [-1.42, 1.0], [-.1, .93], [1.36, 1.05], [2.2, .96]],
    cab: [-1.14, -.22, .5, 1.75, .76, .54, 1.13], fz: -1.42, rz: 1.36, f: 'beam', r: 'beam', wh: [8, 0, .385, .395], sweep: .3, mid: 1, side: 'scoop', glassTo: .2 },
  sovereign: { z: [-2.3, 2.3], top: [[-2.3, .54], [-1.5, .74], [-.9, .84], [.8, .92], [1.7, .92], [2.3, .82]], fen: [[-2.3, .56], [-1.44, .89], [-.3, .84], [1.42, .97], [2.3, .84]], wid: [[-2.3, .88], [-1.44, 1.02], [-.1, .97], [1.42, 1.07], [2.3, .96]],
    cab: [-1.0, -.12, .5, 1.95, .8, .57, 1.2], fz: -1.44, rz: 1.42, f: 'crest', r: 'bar', wh: [10, 1, .395, .41], sweep: .3, mid: 1, side: 'arc', two: 1, glassTo: .15 },
  tachyon: { z: [-2.42, 2.46], top: [[-2.42, .3], [-1.5, .5], [-1.05, .64], [.4, .78], [1.5, .8], [2.46, .68]], fen: [[-2.42, .34], [-1.46, .85], [-.5, .6], [1.46, .92], [2.46, .7]], wid: [[-2.42, .92], [-1.46, 1.03], [-.3, .82], [1.46, 1.07], [2.46, 1.0]],
    cab: [-1.2, -.42, .1, 1.95, .64, .42, 1.05], fz: -1.46, rz: 1.46, f: 'blade', r: 'loop', wh: [7, 1, .39, .41], sweep: .3, mid: 1, black: 1, side: 'blade', fin: .5, canard: 1, glassTo: .06 },
};
export const wheelbase = (id) => { const s = SHAPES[id] || SHAPES.comet; return [s.fz, s.rz]; };

/** Smooth curve through [x, y] points that never overshoots them. */
function curve(p) {
  const n = p.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => { if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * p[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * p[i + 1][1] + (b - a) * h * m[i + 1]; };
}

class MB {
  constructor() { this.a = []; this.w = [0, 0, 0, 0]; }
  vert(p, n, c, m) { this.a.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m, this.w[0], this.w[1], this.w[2], this.w[3]); }
  tri(p, q, r, c, m, ref) {
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-8) return; x /= l; y /= l; z /= l;
    if (x * (p[0] + q[0] + r[0] - 3 * ref[0]) + y * (p[1] + q[1] + r[1] - 3 * ref[1]) + z * (p[2] + q[2] + r[2] - 3 * ref[2]) < 0) { x = -x; y = -y; z = -z; }
    const n = [x, y, z]; this.vert(p, n, c, m); this.vert(q, n, c, m); this.vert(r, n, c, m);
  }
  quad(a, b, c, d, col, m, ref) { this.tri(a, b, c, col, m, ref); this.tri(a, c, d, col, m, ref); }
  /** Smooth-shaded grid of points. paint(i, j) gives [colour, mat] for a cell, or null to leave a hole. */
  surf(P, paint, flip) {
    const n = P.length, k = P[0].length, N = P.map((r) => r.map(() => [0, 0, 0])), s = flip ? -1 : 1;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < k - 1; j++) {
      const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1], ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
      const x = (uy * vz - uz * vy) * s, y = (uz * vx - ux * vz) * s, z = (ux * vy - uy * vx) * s, l = Math.hypot(x, y, z); if (l < 1e-9) continue; const w = 1 / Math.sqrt(l);
      for (const v of [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]) { v[0] += x * w; v[1] += y * w; v[2] += z * w; }
    }
    for (const r of N) for (const v of r) { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < k - 1; j++) {
      const q = paint(i, j); if (!q) continue; const [c, m] = q;
      for (const [e, f] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) this.vert(P[e][f], N[e][f], c, m);
    }
  }
  box(x, y, z, sx, sy, sz, col, m = 0.2) {
    const a = x - sx / 2, b = x + sx / 2, c = y - sy / 2, d = y + sy / 2, e = z - sz / 2, f = z + sz / 2, r = [x, y, z];
    this.quad([a, c, e], [b, c, e], [b, d, e], [a, d, e], col, m, r); this.quad([a, c, f], [b, c, f], [b, d, f], [a, d, f], col, m, r);
    this.quad([a, c, e], [a, c, f], [a, d, f], [a, d, e], col, m, r); this.quad([b, c, e], [b, c, f], [b, d, f], [b, d, e], col, m, r);
    this.quad([a, d, e], [b, d, e], [b, d, f], [a, d, f], col, m, r); this.quad([a, c, e], [b, c, e], [b, c, f], [a, c, f], col, m, r);
  }
  /** Solid of revolution around the x axis. prof: [x offset, radius] pairs, inside to outside. */
  lathe(x, y, z, s, prof, n, col, m) {
    const P = prof.map(([o, r]) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.28318; return [x + s * o, y + Math.cos(a) * r, z + Math.sin(a) * r]; }));
    this.surf(P, () => [col, m], s < 0);
  }
  wheel(x, y, z, r, w, rim, type, q, style, cal) {
    const s = Math.sign(x), n = [8, 16, 26][q], hw = w / 2, rr = r * 0.74, o = [x, y, z]; this.w = [x, y, z, type];
    this.lathe(x, y, z, s, [[-hw, r * 0.9], [-hw + 0.025, r], [hw - 0.025, r], [hw, r * 0.93], [hw, rr]], n, [0.05, 0.05, 0.055], 0.06);
    if (!q) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28318, b = ((i + 1) / n) * 6.28318; this.tri([x + s * (hw - 0.02), y + Math.cos(a) * rr, z + Math.sin(a) * rr], [x + s * (hw - 0.02), y + Math.cos(b) * rr, z + Math.sin(b) * rr], [x + s * (hw - 0.04), y, z], i & 1 ? rim : mulc(rim, 0.22), 0.4, [x - s, y, z]); } this.w = [0, 0, 0, 0]; return; }
    this.lathe(x, y, z, s, [[hw, rr], [hw + 0.006, rr * 0.985], [hw - 0.004, rr * 0.92]], n, rim, METAL); this.lathe(x, y, z, s, [[hw - 0.004, rr * 0.92], [hw - 0.1, rr * 0.86]], n, mulc(rim, 0.3), 0.3);
    this.lathe(x, y, z, s, [[hw - 0.11, rr * 0.9], [hw - 0.112, 0.001]], n, [0.02, 0.02, 0.024], 0.05); this.lathe(x, y, z, s, [[hw - 0.095, rr * 0.78], [hw - 0.094, rr * 0.36]], n, [0.34, 0.35, 0.37], METAL);
    const [cnt, twin] = style, P = (a, rad, t, d) => [x + s * d, y + Math.cos(a) * rad - Math.sin(a) * t, z + Math.sin(a) * rad + Math.cos(a) * t], k = Math.min(1, 6 / cnt);
    for (let i = 0; i < cnt; i++) for (const e of twin ? [-1, 1] : [0]) {
      const a = (i / cnt) * 6.28318, c = e * 0.035, g = e * 0.075 * k, t0 = (twin ? 0.014 : 0.032) * (twin ? 1 : k + 0.2), t1 = (twin ? 0.018 : 0.026) * (twin ? 1 : k + 0.15), d0 = hw - 0.03, d1 = hw - 0.008, r0 = rr * 0.16, r1 = rr * 0.95;
      const A = P(a, r0, c - t0, d0), B = P(a, r0, c + t0, d0), C = P(a, r1, g + t1, d1), D = P(a, r1, g - t1, d1), back = (v) => [v[0] - s * 0.045, v[1], v[2]]; this.quad(A, B, C, D, rim, METAL, [x - s, y, z]); if (q > 1) { const mid = P(a, rr * 0.5, (c + g) / 2, hw - 0.04), dk = mulc(rim, 0.5); this.quad(A, D, back(D), back(A), dk, 0.3, mid); this.quad(B, C, back(C), back(B), dk, 0.3, mid); }
    }
    this.lathe(x, y, z, s, [[hw - 0.03, rr * 0.24], [hw - 0.016, rr * 0.19], [hw - 0.014, 0.001]], Math.min(n, 14), mulc(rim, 0.8), METAL); void o;
    this.w = [x, y, z, type === 2 ? 3 : 0]; const f = type === 2 ? 1 : -1; // caliper: turns with the steering, never spins
    for (let i = 0; i < 4; i++) { const a0 = 1.57 - 0.42 + i * 0.21, a1 = a0 + 0.21, V = (a, rad, d) => [x + s * d, y + Math.cos(a) * rad, z + f * Math.sin(a) * rad]; this.quad(V(a0, rr * 0.5, hw - 0.078), V(a1, rr * 0.5, hw - 0.078), V(a1, rr * 0.84, hw - 0.078), V(a0, rr * 0.84, hw - 0.078), cal, 0.4, [x - s, y, z]); }
    this.w = [0, 0, 0, 0];
  }
  done() { return new Float32Array(this.a); }
}

const TINTS = {}; // caliper colour that reads against the paint
export function carMesh(id, st = {}, q = 1) {
  const S = SHAPES[id] || SHAPES.comet, b = new MB(), paint = hex(st.paint || '#ff4b1f'), acc = hex(st.accent || '#f3efe4'), rim = hex(st.rim || '#d9dde2'), pat = st.stripe || 'none', Q = [0.34, 0.8, 1.35][q];
  const T = curve(S.top), F0 = curve(S.fen), Wd = curve(S.wid), [z0, z1] = S.z, L = z1 - z0, [rf, rr] = [S.wh[2], S.wh[3]], cal = TINTS[id] ||= hex(S.mid ? '#ffc21a' : '#e0301c');
  const F = (z) => { let f = F0(z); for (const [wz, wr] of [[S.fz, rf], [S.rz, rr]]) { const R = wr + 0.1, d = R * R - (z - wz) ** 2; if (d > 0) { const a = wr + Math.sqrt(d) + 0.005, k = 0.05; f = a > f + k ? a : a > f - k ? f + (a - f + k) ** 2 / (4 * k) : f; } } return f; }; // fenders always clear the tyres
  const LOW = 0.17, lo = (z) => LOW + 0.05 * smooth(S.fz - 0.35, z0, z) + 0.15 * smooth(S.rz + 0.4, z1, z), arches = [[S.fz, rf, rf + 0.055], [S.rz, rr, rr + 0.06]];
  // the nose and tail curve backwards towards the corners
  const bend = (p) => { const x = Math.min(1, Math.abs(p[0]) / 0.95), f = smooth(S.fz - 0.2, z0, p[2]), r = smooth(S.rz + 0.2, z1, p[2]); return [p[0], p[1], p[2] + S.sweep * f * x * x - 0.12 * r * x * x * x]; };
  const section = (z, clip) => {
    const w = Wd(z), t = T(z), f = Math.max(F(z), 0), y0 = lo(z), h = f - y0, P = [[0, t + 0.012], [0.13, t + 0.01], [0.34, t + (f - t) * 0.12], [w * 0.63, t + (f - t) * (0.66 + 0.24 * Math.max(...arches.map(([wz, , ar]) => smooth(ar + 0.15, ar - 0.2, Math.abs(z - wz)))))], [w * 0.8, f], [w * 0.945, f - h * 0.1], [w, y0 + h * 0.6], [w * 0.975, y0 + h * 0.3], [w * 0.93, y0]];
    if (clip) for (const [wz, r, ar] of arches) { const d = ar * ar - (z - wz) ** 2; if (d >= -1e-6) { const ya = Math.min(r + Math.sqrt(Math.max(0, d)), f - 0.025); for (let j = 4; j < 9; j++) if (P[j][1] < ya) { P[j][1] = ya; } } }
    return P;
  };
  const at = (z, u, s, up = 0) => { // point on the body skin: u runs 0 (centre line) to 8 (sill)
    const P = section(z, false), i = Math.min(7, Math.floor(u)), k = u - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * k, y = P[i][1] + (P[i + 1][1] - P[i][1]) * k; const a = clamp((u - 3.5) / 2.5, 0, 1); return bend([s * (x + up * a), y + up * (1 - a), z]);
  };
  // ---- body shell
  const zs = [], N = Math.round(16 * Q) + 4; for (let i = 0; i <= N; i++) { const t = i / N, z = z0 + L * t; if (!arches.some(([wz, , ar]) => Math.abs(z - wz) < ar + 0.03)) zs.push([z, true]); }
  const na = [5, 10, 16][q]; for (const [wz, , ar] of arches) { zs.push([wz - ar - 0.0005, false], [wz + ar + 0.0005, false]); for (let i = 0; i <= na; i++) zs.push([wz - ar * Math.cos((i / na) * Math.PI), true]); }
  zs.sort((a, c) => a[0] - c[0]); const secs = zs.map(([z, c]) => ({ z, P: section(z, c) }));
  const low = S.two ? mulc(paint, 0.16) : paint, skin = (s) => (i, j) => {
    let c = paint; if (S.two && secs[i].z > 0.45 && j >= 2) c = low; if (pat === 'centre' && j < 2) c = acc; if (pat === 'twin' && j === 1) c = acc; if (pat === 'tone' && j >= 6) c = acc; if (pat === 'split' && s > 0) c = acc; return [c, GL];
  };
  for (const s of [-1, 1]) {
    b.surf(secs.map(({ z, P }) => P.map(([x, y]) => bend([x * s, y, z]))), skin(s), s < 0);
    for (const [wz, r, ar] of arches) { // wheel well
      const W = Wd(wz), xo = W * 0.95 * s, xi = (W - 0.36) * s, A = []; for (let i = 0; i <= na; i++) { const a = (i / na) * Math.PI, z = wz - ar * Math.cos(a), y = Math.min(r + ar * Math.sin(a), F(z) - 0.025); const K = section(z, false), k = Math.abs(xi), t = K[2][0] < k ? K[2][1] + ((K[3][1] - K[2][1]) * (k - K[2][0])) / (K[3][0] - K[2][0]) : K[2][1]; A.push([bend([xo, y, z]), bend([xi, Math.min(y, t - 0.05), z])]); }
      for (const e of [0, na]) A.splice(e ? A.length : 0, 0, A[e ? A.length - 1 : 0].map((p) => [p[0], 0.16, p[2]])); for (let i = 0; i < A.length - 1; i++) { b.quad(A[i][0], A[i + 1][0], A[i + 1][1], A[i][1], DARK, 0, [xi, r, wz]); b.tri(A[i][1], A[i + 1][1], [xi, 0.16, wz], DARK, 0, [0, r, wz]); }
      if (q) { const lip = A.slice(1, -1).map(([p]) => { const c = bend([W * s, r, wz]), dy = p[1] - c[1], dz = p[2] - c[2], k = 1 + 0.035 / Math.max(0.1, Math.hypot(dy, dz)); return [[p[0] + s * 0.045, p[1], p[2]], [p[0] + s * 0.052, c[1] + dy * k, c[2] + dz * k]]; }); if (S.canard || S.f === 'muscle') b.surf(lip, () => [DARK, 0.25], s < 0); }
      b.wheel((W - 0.155) * s, r, wz, r, wz > 0 ? 0.32 : 0.27, rim, wz > 0 ? 1 : 2, q, S.wh, cal);
    }
  }
  b.quad([-0.86, 0.17, z0 + 0.35], [0.86, 0.17, z0 + 0.35], [0.86, 0.17, z1 - 0.25], [-0.86, 0.17, z1 - 0.25], DARK, 0, [0, 1, 0]);
  // ---- nose and tail panels. u -1..1 across, v 0 (floor) to 1 (top edge)
  const cap = (z, bulge) => { const P = section(z, false), w = P[5][0], y0 = P[8][1], topAt = (x) => { x = Math.abs(x); for (let i = 0; i < 5; i++) if (x <= P[i + 1][0]) return P[i][1] + ((P[i + 1][1] - P[i][1]) * (x - P[i][0])) / (P[i + 1][0] - P[i][0]); return P[5][1]; }; return { P, f: (u, v, up = 0) => { const x = u * w, t = topAt(x); return bend([x * (0.985 + 0.015 * v), y0 + (t - y0) * v, z + Math.sign(z) * (bulge * Math.sin(v * Math.PI) + up)]); } }; };
  const nose = cap(z0, S.mid ? 0.05 : 0.035), tail = cap(z1, 0.03), cu = q ? [-1, -0.83, -0.62, -0.36, -0.14, 0, 0.14, 0.36, 0.62, 0.83, 1] : [-1, -0.8, -0.45, -0.14, 0.14, 0.45, 0.8, 1], cv = q ? [0, 0.16, 0.4, 0.62, 0.82, 1] : [0, 0.45, 1];
  for (const [C, sg] of [[nose, 1], [tail, -1]]) {
    b.surf(cu.map((u) => cv.map((v) => C.f(u, v))), (i) => [pat === 'split' && cu[i] >= 0 ? acc : pat === 'centre' && Math.abs(cu[i] + cu[i + 1]) < 0.2 ? acc : S.two && sg < 0 ? low : paint, GL], sg > 0);
    for (const s of [-1, 1]) { const z = sg > 0 ? z0 : z1, E = [5, 6, 7, 8].map((j) => bend([C.P[j][0] * s, C.P[j][1], z])), m = C.f(s, 0.5), r = [0, 0.4, 0]; for (let j = 0; j < 3; j++) b.tri(m, E[j], E[j + 1], S.two && sg < 0 ? low : paint, GL, r); }
  }
  /** Lay a four-cornered patch over a panel. */
  const patch = (fn, c, col, m, nu = 3, nv = 1, up = 0.012) => { if (!q) { nu = Math.ceil(nu / 2.5); nv = Math.ceil(nv / 2.5); } const R = []; for (let i = 0; i <= nu; i++) { const r = [], a = i / nu; for (let j = 0; j <= nv; j++) { const d = j / nv, u = (c[0][0] * (1 - a) + c[1][0] * a) * (1 - d) + (c[3][0] * (1 - a) + c[2][0] * a) * d, v = (c[0][1] * (1 - a) + c[1][1] * a) * (1 - d) + (c[3][1] * (1 - a) + c[2][1] * a) * d; r.push(fn(u, v, up)); } R.push(r); } const p = R[0][0], e = R[nu][0], g = R[nu][nv], x = (e[1] - p[1]) * (g[2] - p[2]) - (e[2] - p[2]) * (g[1] - p[1]), y = (e[2] - p[2]) * (g[0] - p[0]) - (e[0] - p[0]) * (g[2] - p[2]), z = (e[0] - p[0]) * (g[1] - p[1]) - (e[1] - p[1]) * (g[0] - p[0]), o = [p[0] * 1.4, p[1] - 0.45, p[2]]; b.surf(R, () => [col, m], x * o[0] + y * o[1] + z * o[2] < 0); };
  const both = (fn, c, ...r) => { patch(fn, c, ...r); patch(fn, c.map(([u, v]) => [-u, v]), ...r); }, skinP = (s) => (z, u, up) => at(z, u, s, up), side = (c, ...r) => { for (const s of [-1, 1]) patch(skinP(s), c, ...r); };
  const box4 = (a, c, d, e) => [[a, d], [c, d], [c, e], [a, e]], N0 = nose.f, R0 = tail.f, Z = (d) => z0 + d;
  // ---- faces
  const f = S.f;
  if (f === 'hatch') { patch(N0, box4(-0.56, 0.56, 0.62, 0.8), DARK, 0.3, 6); patch(N0, box4(-0.62, 0.62, 0.08, 0.4), DARK, 0.2, 6); both(N0, [[0.58, 0.56], [0.95, 0.6], [0.95, 0.88], [0.6, 0.84]], DARK, GL, 3); both(N0, box4(0.64, 0.74, 0.62, 0.8), LAMP, 1, 1, 1, 0.02); both(N0, box4(0.79, 0.88, 0.64, 0.82), LAMP, 1, 1, 1, 0.02); both(N0, box4(0.72, 0.92, 0.16, 0.34), DARK, 0.2, 2); }
  if (f === 'slim') { patch(N0, [[-0.6, 0.1], [0.6, 0.1], [0.46, 0.5], [-0.46, 0.5]], DARK, 0.2, 6); both(N0, [[0.5, 0.66], [0.96, 0.7], [0.96, 0.9], [0.56, 0.84]], DARK, GL, 4); both(N0, [[0.56, 0.7], [0.94, 0.75], [0.94, 0.83], [0.6, 0.78]], LAMP, 1, 3, 1, 0.02); both(N0, box4(0.72, 0.94, 0.14, 0.4), DARK, 0.2, 2); }
  if (f === 'muscle') { patch(N0, box4(-0.93, 0.93, 0.5, 0.86), DARK, 0.25, 10); both(N0, box4(0.56, 0.68, 0.56, 0.8), LAMP, 1, 1, 1, 0.025); both(N0, box4(0.76, 0.88, 0.56, 0.8), LAMP, 1, 1, 1, 0.025); patch(N0, box4(-0.6, 0.6, 0.1, 0.34), DARK, 0.2, 6); patch(N0, box4(-0.93, 0.93, 0.43, 0.47), STEEL, METAL, 10, 1, 0.02); }
  if (f === 'oval') { patch(N0, [[-0.42, 0.14], [0.42, 0.14], [0.54, 0.6], [-0.54, 0.6]], DARK, 0.2, 6); for (let i = -2; i <= 2; i++) patch(N0, box4(i * 0.16 - 0.012, i * 0.16 + 0.012, 0.16, 0.58), STEEL, METAL, 1, 1, 0.02); side([[Z(0.12), 3.7], [Z(0.5), 4.3], [Z(0.52), 4.95], [Z(0.14), 5.2]], DARK, GL, 3, 2, 0.01); side([[Z(0.13), 4.7], [Z(0.52), 4.7], [Z(0.52), 4.85], [Z(0.13), 5.05]], LAMP, 1, 3, 1, 0.016); both(N0, box4(0.72, 0.94, 0.14, 0.42), DARK, 0.2, 2); }
  if (f === 'claw' || f === 'wedge') { both(N0, [[0.3, 0.1], [0.94, 0.1], [0.9, 0.62], [0.4, 0.44]], DARK, 0.2, 4); patch(N0, box4(-0.26, 0.26, 0.08, 0.3), DARK, 0.2, 3); side([[Z(0.12), 3.5], [Z(0.62), 3.9], [Z(0.66), 4.7], [Z(0.12), 5.2]], DARK, GL, 4, 2, 0.01); side(f === 'claw' ? [[Z(0.13), 4.75], [Z(0.62), 4.4], [Z(0.64), 4.6], [Z(0.13), 5.1]] : [[Z(0.13), 3.7], [Z(0.36), 4.5], [Z(0.36), 4.75], [Z(0.13), 4.05]], LAMP, 1, 4, 1, 0.018); if (f === 'wedge') side([[Z(0.13), 4.8], [Z(0.36), 4.5], [Z(0.36), 4.75], [Z(0.13), 5.15]], LAMP, 1, 3, 1, 0.018); }
  if (f === 'blade') { both(N0, [[0.36, 0.08], [0.96, 0.08], [0.96, 0.8], [0.6, 0.6]], DARK, 0.2, 4); patch(N0, box4(-0.3, 0.3, 0.1, 0.34), DARK, 0.2, 3); side([[Z(0.06), 4.2], [Z(0.8), 4.0], [Z(0.8), 4.22], [Z(0.06), 4.6]], LAMP, 1, 5, 1, 0.014); both(N0, [[0.9, 0.2], [0.96, 0.2], [0.96, 0.84], [0.9, 0.84]], LAMP, 1, 1, 3, 0.022); }
  if (f === 'track') { patch(N0, box4(-0.94, 0.94, 0.08, 0.5), DARK, 0.2, 9); both(N0, box4(0.3, 0.33, 0.08, 0.5), paint, GL, 1, 1, 0.025); side([[Z(0.14), 3.6], [Z(0.55), 3.9], [Z(0.58), 4.8], [Z(0.14), 5.1]], DARK, GL, 4, 2, 0.01); for (const k of [0, 1, 2]) side([[Z(0.18 + k * 0.13), 4.1], [Z(0.25 + k * 0.13), 4.1], [Z(0.25 + k * 0.13), 4.75], [Z(0.18 + k * 0.13), 4.75]], LAMP, 1, 1, 1, 0.018); side([[z0 + 0.3, 1.1], [z0 + 0.72, 1.2], [z0 + 0.72, 2.7], [z0 + 0.3, 2.5]], DARK, 0.15, 3, 2, 0.01); }
  if (f === 'beam') { patch(N0, box4(-0.97, 0.97, 0.72, 0.8), LAMP, 1, 10, 1, 0.02); both(N0, [[0.34, 0.08], [0.96, 0.08], [0.96, 0.56], [0.5, 0.5]], DARK, 0.2, 4); patch(N0, box4(-0.28, 0.28, 0.08, 0.28), DARK, 0.2, 3); side([[Z(0.08), 4.9], [Z(0.55), 4.3], [Z(0.55), 4.5], [Z(0.08), 5.2]], LAMP, 1, 4, 1, 0.014); }
  if (f === 'crest') { patch(N0, [[-0.13, 0.12], [0.13, 0.12], [0.24, 0.62], [-0.24, 0.62]], DARK, 0.2, 3); patch(N0, [[-0.24, 0.62], [0.24, 0.62], [0.13, 0.84], [-0.13, 0.84]], DARK, 0.2, 3); both(N0, box4(0.4, 0.94, 0.12, 0.46), DARK, 0.2, 4); both(N0, [[0.42, 0.68], [0.96, 0.74], [0.96, 0.92], [0.46, 0.8]], DARK, GL, 4); for (const k of [0, 1, 2, 3]) both(N0, [[0.48 + k * 0.12, 0.71 + k * 0.012], [0.56 + k * 0.12, 0.72 + k * 0.012], [0.56 + k * 0.12, 0.79 + k * 0.022], [0.48 + k * 0.12, 0.775 + k * 0.022]], LAMP, 1, 1, 1, 0.022); }
  const r = S.r, tl = (c, n = 3) => both(R0, c, TAIL, 0.8, n, 1, 0.022);
  patch(R0, [[-0.92, 0.02], [0.92, 0.02], [0.84, 0.34], [-0.84, 0.34]], DARK, 0.2, 8); if (q) for (const x of [-0.42, -0.14, 0.14, 0.42]) { const p = R0(x, 0.12); b.box(p[0], p[1], p[2] - 0.05, 0.018, 0.15, 0.26, TRIM, 0.2); }
  if (r !== 'thin' && r !== 'bar' && r !== 'beam') patch(R0, box4(-0.94, 0.94, 0.56, 0.88), DARK, GL, 8);
  if (r === 'pair') tl([[0.6, 0.6], [0.92, 0.6], [0.92, 0.84], [0.66, 0.84]], 2);
  if (r === 'rings') for (const x of [0.52, 0.78]) { const n = q ? 14 : 8, ring = (r0, r1, col, m, up) => { for (const s of [-1, 1]) { const c = R0(x * s, 0.72, up); for (let i = 0; i < n; i++) { const a = (i / n) * 6.28318, d = ((i + 1) / n) * 6.28318, P = (t, R) => [c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R, c[2]]; b.quad(P(a, r0), P(d, r0), P(d, r1), P(a, r1), col, m, [0, 0.5, 0]); } } }; ring(0.045, 0.075, TAIL, 0.8, 0.03); ring(0, 0.02, TAIL, 0.8, 0.03); }
  if (r === 'tri') for (const k of [0, 1, 2]) tl(box4(0.38 + k * 0.19, 0.52 + k * 0.19, 0.62, 0.82), 1);
  if (r === 'thin') { patch(R0, box4(-0.95, 0.95, 0.64, 0.84), DARK, GL, 8); tl(box4(0.34, 0.95, 0.72, 0.78), 5); }
  if (r === 'bar') { patch(R0, box4(-0.95, 0.95, 0.62, 0.86), DARK, GL, 8); patch(R0, box4(-0.94, 0.94, 0.72, 0.79), TAIL, 0.8, 10, 1, 0.022); }
  if (r === 'beam') { patch(R0, box4(-0.96, 0.96, 0.6, 0.9), DARK, GL, 8); patch(R0, box4(-0.95, 0.95, 0.8, 0.86), TAIL, 0.8, 10, 1, 0.022); tl([[0.88, 0.48], [0.94, 0.48], [0.94, 0.8], [0.88, 0.8]], 1); }
  if (r === 'hex') for (const k of [0, 1]) tl([[0.4 + k * 0.26, 0.64], [0.5 + k * 0.26, 0.6], [0.62 + k * 0.26, 0.82], [0.52 + k * 0.26, 0.84]], 1);
  if (r === 'loop') { tl(box4(0.42, 0.94, 0.8, 0.85), 4); tl(box4(0.42, 0.94, 0.6, 0.65), 4); tl(box4(0.9, 0.94, 0.65, 0.8), 1); }
  for (const x of S.mid ? [-0.1, 0.1] : [-0.6, 0.6]) { const p = R0(x, S.mid ? 0.42 : 0.17), z = p[2] + 0.03, n = q ? 12 : 5, R = S.mid ? 0.062 : 0.055; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28318, c = ((i + 1) / n) * 6.28318, V = (t, k, d) => [p[0] + Math.cos(t) * k, p[1] + Math.sin(t) * k, z + d]; b.quad(V(a, R, -0.12), V(c, R, -0.12), V(c, R, 0), V(a, R, 0), STEEL, METAL, [p[0], p[1], z - 0.06]); b.quad(V(a, R, 0), V(c, R, 0), V(c, R * 0.8, 0), V(a, R * 0.8, 0), STEEL, METAL, [0, 0.4, 0]); b.tri(V(a, R * 0.8, -0.01), V(c, R * 0.8, -0.01), [p[0], p[1], z - 0.01], [0.015, 0.015, 0.02], 0, [0, 0.4, 0]); } }
  // ---- canopy
  const [c0, c1, c2, c3, cw, rw, ry] = S.cab, belt = (z) => T(z) + (F(z) - T(z)) * 0.35, H = curve([[c0, T(c0)], [c0 + (c1 - c0) * 0.5, T(c0) + (ry - T(c0)) * 0.6], [c1, ry - 0.025], [(c1 + c2) / 2, ry], [c2, ry - 0.02], [c2 + (c3 - c2) * 0.55, T(c3) + (ry - T(c3)) * (S.mid ? 0.5 : 0.48)], [c3, T(c3) - 0.01]]);
  const glassEnd = c2 + (c3 - c2) * S.glassTo, pil = c1 + (c2 - c1) * (S.mid ? 0.92 : 0.62), cz = [c0, c1, c2, c3, glassEnd, pil, pil + 0.05, c0 + (c1 - c0) * 0.3]; for (let i = 1; i < 16 * Q; i++) { const z = c0 + ((c3 - c0) * i) / (16 * Q); if (cz.every((v) => Math.abs(v - z) > 0.045)) cz.push(z); } cz.sort((a, c) => a - c);
  const canopy = (s) => cz.map((z) => { const h = clamp((H(z) - T(z)) / (ry - T(z)), 0, 1), wb = cw * (1 - 0.1 * smooth(c1, c0, z) - 0.17 * smooth(c2, c3, z)), wt = wb + (rw - wb) * Math.sqrt(h), y = H(z), g = (x) => 1 - (x / wb) ** 2, sh = (x) => -0.17 * g(x) * smooth(c1 + 0.1, c0, z) + 0.06 * g(x) * smooth(c2, c3, z);
    const P = [[0, y], [0.13, y], [0.34, y - 0.006 * h], [wt * 0.87, y - 0.018 * h], [wt, y - 0.06 * h], [(wt + wb) / 2 + 0.025 * h, belt(z) + (y - belt(z)) * 0.45], [wb, belt(z) - 0.03]]; return P.map(([x, yy]) => { const zz = z + sh(x); return [x * s, z === c0 || z === c3 ? Math.min(yy, T(zz) + 0.004) : yy, zz]; }); });
  const roof = S.black ? TRIM : paint, slat = mulc(paint, 0.55);
  for (const s of [-1, 1]) b.surf(canopy(s), (i, j) => { const z = (cz[i] + cz[i + 1]) / 2, sp = pat === 'split' && s > 0 ? acc : paint, st2 = (pat === 'centre' && j < 2) || (pat === 'twin' && j === 1); if (z < c1) return j < 3 ? [GLASS, GL] : j === 3 ? [S.black ? DARK : sp, GL] : z < c0 + (c1 - c0) * 0.3 ? [DARK, 0.4] : [GLASS, GL]; if (z < c2 && j < 4) return [st2 ? acc : S.black ? roof : sp, GL]; if (j < 3) return S.mid && z > glassEnd + (c3 - c2) * 0.1 ? (S.louvre || i & 1 ? [i & 1 ? DARK : slat, i & 1 ? 0.15 : GL] : [st2 ? acc : sp, GL]) : [GLASS, GL]; if (j === 3) return [sp, GL]; if (z > pil && z < pil + 0.05) return [DARK, 0.3]; return z < glassEnd ? [GLASS, GL] : [S.two ? low : sp, GL]; }, s < 0);
  // ---- trim
  for (const s of [-1, 1]) {
    const mz = c0 + 0.42, my = belt(mz) + 0.13, mx = cw + 0.16; b.box(s * (cw + 0.04), my - 0.05, mz + 0.03, 0.2, 0.025, 0.05, DARK, 0.2); b.surf([[-0.1, 0.03, 0.02], [-0.06, 0.055, 0.045], [0.02, 0.062, 0.05], [0.05, 0.055, 0.046]].map(([d, hy, hx]) => Array.from({ length: q ? 9 : 5 }, (_, k) => { const a = (k / (q ? 8 : 4)) * 6.28318; return [s * mx + Math.cos(a) * hx * 1.9, my + Math.sin(a) * hy, mz + d]; })), () => [S.black ? DARK : paint, GL], true); b.box(s * mx, my, mz + 0.05, 0.15, 0.085, 0.004, STEEL, METAL);
    const g0 = S.fz + rf + 0.12, g1 = S.rz - rr - 0.12, sx = Wd(0) * 0.95; b.box(s * sx, LOW + 0.015, (g0 + g1) / 2, 0.09, 0.05, g1 - g0, pat === 'tone' ? acc : DARK, 0.25);
  }
  if (q) { // door gaps and side intakes
    const d0 = Math.max(S.fz + rf + 0.2, c0 + 0.24), d1 = S.mid ? Math.min(S.rz - rr - 0.34, c2 + 0.35) : c2 + 0.12, gap = [0.02, 0.02, 0.024]; for (const [z, k] of [[d0, 0.05], [d1, -0.07]]) side([[z, 4.9], [z + 0.012, 4.9], [z + 0.012 + k, 7.6], [z + k, 7.6]], gap, 0, 1, 4, 0.004); side([[d0 + 0.05, 7.56], [d1 - 0.06, 7.56], [d1 - 0.06, 7.66], [d0 + 0.05, 7.66]], gap, 0, 4, 1, 0.004); side([[d1 - 0.26, 5.12], [d1 - 0.1, 5.12], [d1 - 0.1, 5.24], [d1 - 0.26, 5.24]], mulc(paint, 0.5), 0.4, 1, 1, 0.008);
    side([[c0 - 0.08, 0], [c0 - 0.068, 0], [c0 + 0.01, 3.3], [c0 - 0.002, 3.3]], gap, 0, 1, 5, 0.004);
  }
  const vz = S.rz - rr - 0.08; if (S.side === 'scoop') side([[vz - 0.24, 5.2], [vz - 0.03, 5.05], [vz - 0.05, 7.2], [vz - 0.38, 6.4]], DARK, 0.1, 2, 4, 0.008); if (S.side === 'blade') { side([[vz - 0.3, 5.1], [vz - 0.02, 5.0], [vz - 0.02, 7.5], [vz - 0.58, 7.5]], DARK, 0.1, 3, 5, 0.008); side([[vz - 0.4, 5.0], [vz - 0.29, 4.95], [vz - 0.54, 7.6], [vz - 0.72, 7.6]], pat === 'none' ? TRIM : acc, 0.4, 1, 5, 0.03); } if (S.side === 'gill') for (const k of [0, 1, 2]) side([[vz - 0.42 + k * 0.14, 5.4 + k * 0.05], [vz - 0.33 + k * 0.14, 5.3 + k * 0.05], [vz - 0.4 + k * 0.14, 6.9], [vz - 0.49 + k * 0.14, 6.9]], DARK, 0.1, 1, 3, 0.008);
  if (S.side === 'arc') { const cxz = -0.02, n = q ? 14 : 8; for (const s of [-1, 1]) { const R = []; for (let i = 0; i <= n; i++) { const a = -1.2 + (i / n) * 2.4, z = cxz + 0.55 + Math.cos(a) * -0.62, u = 6.1 - Math.sin(a) * 1.75; R.push([at(z, u, s, 0.02), at(z - 0.05, u, s, 0.024)]); } b.surf(R, () => [STEEL, METAL], s > 0); b.surf(R.map((_, i) => { const a = -1.2 + (i / n) * 2.4, u = 6.1 - Math.sin(a) * 1.75, z = cxz + 0.55 + Math.cos(a) * -0.62; return [at(z, u, s, 0.008), at((z + 0.56) / 2, u, s, 0.008), at(0.56, u, s, 0.008)]; }), () => [low, GL], s < 0); } }
  if (S.scoop) b.surf([[-1.55, 0, .2], [-1.5, .09, .24], [-1.1, .1, .27], [-.62, .02, .3]].map(([z, h, w]) => [-1, -0.8, -0.3, 0.3, 0.8, 1].map((x, k) => [x * w, T(z) + (k === 0 || k === 5 ? -0.02 : h), z])), (i) => (i === 0 ? [DARK, 0.1] : [pat === 'none' ? TRIM : acc, 0.35]), true);
  if (S.scoopR) b.surf([[c1 + 0.1, 0.0], [c1 + 0.12, 0.12], [c2 + 0.2, 0.13], [c3 - 0.35, 0.05]].map(([z, h]) => [-1, -0.75, 0.75, 1].map((x, k) => [x * 0.17, H(z) + (k === 0 || k === 3 ? -0.02 : h), z])), (i) => (i === 0 ? [DARK, 0] : [paint, GL]), true);
  const lip = [z0 - 0.05, z0 + 0.42], ly = lo(z0) - 0.03, nw = Wd(z0) * 0.98; b.surf([-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((u) => [bend([u * nw, ly + 0.03, lip[0]]), bend([u * nw, ly, lip[0] + 0.01]), bend([u * nw, ly, lip[1]])]), () => [DARK, 0.3], false); b.surf([-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((u) => [bend([u * nw, ly + 0.034, lip[0]]), bend([u * nw, ly + 0.034, z0 + 0.1])]), () => [TRIM, 0.3], true);
  if (S.canard) for (const s of [-1, 1]) for (const k of [0, 1]) { const p = at(z0 + 0.12, 5.6 + k * 0.7, s, 0), e = at(z0 + 0.46, 5.3 + k * 0.7, s, 0); b.quad(p, e, [e[0] + s * 0.1, e[1] + 0.05, e[2]], [p[0] + s * 0.05, p[1] + 0.01, p[2] + 0.03], DARK, 0.3, [p[0], p[1] - 1, p[2]]); }
  if (S.fin) { const a = c2 + 0.2, y = (z) => H(z) - 0.02, top = ry - 0.02; for (const s of [-1, 1]) b.surf([a, a + 0.4, (a + z1) / 2 + 0.2, z1 - 0.12].map((z, i) => [[s * 0.012, y(Math.min(z, c3)) - 0.03 - (z > c3 ? T(c3) - T(z) : 0), z], [s * 0.012, [y(a), top - 0.03, top - 0.01, top - 0.16 + S.fin * 0.3][i], z + (i === 3 ? 0.05 : 0)]]), () => [pat === 'none' ? paint : acc, GL], s > 0); }
  // ---- spoiler
  const sp = st.spoiler || 'none', dz = z1 - 0.16, dy = T(dz), rwid = Wd(z1);
  const foil = (y, z, w, c, th, col, m) => { const pr = [[-0.5, 0], [-0.4, 0.5], [-0.05, 0.9], [0.5, 1.5], [0.47, 1.25], [0, 0.1], [-0.4, -0.35], [-0.5, 0]]; b.surf([-1, -0.5, 0, 0.5, 1].map((u) => pr.map(([a, h]) => [(u * w) / 2, y + h * th - 0.02 * u * u, z + a * c])), () => [col, m], true); for (const s of [-1, 1]) for (let i = 1; i < pr.length - 2; i++) b.tri([(s * w) / 2, y, z - 0.5 * c], [(s * w) / 2, y + pr[i][1] * th - 0.02, z + pr[i][0] * c], [(s * w) / 2, y + pr[i + 1][1] * th - 0.02, z + pr[i + 1][0] * c], col, m, [0, y, z]); };
  if (sp === 'lip') b.surf([-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => { const x = u * rwid * 0.86, y = dy - 0.02 * u * u; return [bend([x, y - 0.01, dz - 0.18]), bend([x, y + 0.075, dz + 0.13]), bend([x, y + 0.06, dz + 0.15]), bend([x, y - 0.05, dz + 0.14])]; }), () => [pat === 'none' || pat === 'split' ? paint : acc, GL], true);
  if (sp === 'wing' || sp === 'gt') { const gt = sp === 'gt', h = gt ? 0.4 : 0.22, w = gt ? 1.92 : 1.62, y = dy + h, z = dz + 0.02; foil(y, z, w, gt ? 0.36 : 0.32, 0.045, gt ? TRIM : paint, gt ? 0.4 : GL); for (const s of [-1, 1]) { b.quad([s * 0.46, dy - 0.03, z - 0.14], [s * 0.46, dy - 0.03, z + 0.1], [s * 0.48, y + 0.02, z + 0.13], [s * 0.48, y + 0.01, z - 0.06], DARK, 0.3, [s * -9, dy, z]); b.quad([s * 0.445, dy - 0.03, z - 0.14], [s * 0.445, dy - 0.03, z + 0.1], [s * 0.465, y + 0.02, z + 0.13], [s * 0.465, y + 0.01, z - 0.06], DARK, 0.3, [s * 9, dy, z]); b.box((s * w) / 2, y + 0.02, z + 0.02, 0.018, gt ? 0.2 : 0.11, gt ? 0.44 : 0.36, gt && pat !== 'none' ? acc : gt ? paint : DARK, 0.45); } }
  return b.done();
}

/** Gold coin: reeded edge, raised rim and an embossed chevron. Drawn with the car shader's metal. */
export function coinMesh() {
  const b = new MB(), n = 24, R = 0.6, g = [1, 0.7, 0.13], d = [0.86, 0.5, 0.05], li = [1, 0.86, 0.42], P = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28318, c = ((i + 1) / n) * 6.28318, m = (a + c) / 2; b.quad(P(a, R, -0.07), P(m, R * 0.985, -0.07), P(m, R * 0.985, 0.07), P(a, R, 0.07), d, METAL, [0, 0, 0]); b.quad(P(m, R * 0.985, -0.07), P(c, R, -0.07), P(c, R, 0.07), P(m, R * 0.985, 0.07), g, METAL, [0, 0, 0]);
    for (const s of [-1, 1]) { const o = [0, 0, -s]; b.quad(P(a, R, s * 0.07), P(c, R, s * 0.07), P(c, R * 0.84, s * 0.085), P(a, R * 0.84, s * 0.085), li, METAL, o); b.quad(P(a, R * 0.84, s * 0.085), P(c, R * 0.84, s * 0.085), P(c, R * 0.78, s * 0.045), P(a, R * 0.78, s * 0.045), d, METAL, o); b.tri(P(a, R * 0.78, s * 0.045), P(c, R * 0.78, s * 0.045), [0, 0, s * 0.045], g, 0.42, o); } }
  for (const s of [-1, 1]) for (const x of [-0.17, 0.07]) { const z = s * 0.08, o = [0, 0, -s * 9], q = (p) => p.map(([u, v]) => [(u + x) * s, v, z]); b.quad(...q([[-0.06, 0.25], [0.06, 0.25], [0.22, 0], [0.1, 0]]), li, METAL, o); b.quad(...q([[0.1, 0], [0.22, 0], [0.06, -0.25], [-0.06, -0.25]]), li, METAL, o); }
  return b.done();
}
/** Nitro bottle: blue tank, steel neck and a glowing band. */
export function canMesh() {
  const b = new MB(), n = 16, prof = (P, col, m) => b.surf(P.map(([y, r]) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.28318; return [Math.cos(a) * r, y, Math.sin(a) * r]; })), () => [col, m], false);
  prof([[-0.6, 0.001], [-0.6, 0.2], [-0.52, 0.29], [-0.16, 0.3]], [0.08, 0.42, 1], GL); prof([[-0.16, 0.305], [0.08, 0.305]], [0.55, 0.93, 1], 1); prof([[0.08, 0.3], [0.3, 0.29], [0.42, 0.2], [0.46, 0.1]], [0.08, 0.42, 1], GL); prof([[0.44, 0.09], [0.58, 0.09], [0.6, 0.13], [0.68, 0.13], [0.69, 0.001]], STEEL, METAL); return b.done();
}

export function vanMesh(col) {
  const b = new MB(), c = hex(col), d = TRIM, gl = GLASS;
  b.box(0, 0.62, -1.9, 1.95, 0.7, 1.2, c, 0.4); b.box(0, 1.15, 0.45, 2, 1.75, 4.0, c, 0.4); b.quad([-0.92, 0.95, -2.2], [0.92, 0.95, -2.2], [0.8, 1.85, -1.56], [-0.8, 1.85, -1.56], gl, 0.5, [0, 0, 0]); b.box(0, 0.42, -2.5, 1.9, 0.26, 0.1, d, 0.2); b.box(0, 0.42, 2.46, 1.9, 0.22, 0.08, d, 0.2);
  for (const s of [-1, 1]) { b.quad([s * 1.012, 1.2, -1.45], [s * 1.012, 1.2, -0.5], [s * 1.012, 1.8, -0.5], [s * 1.012, 1.8, -1.45], gl, 0.5, [0, 1, 0]); b.box(s * 0.72, 0.72, -2.5, 0.35, 0.18, 0.06, LAMP, 1); b.box(s * 0.85, 0.95, 2.46, 0.16, 0.5, 0.05, TAIL, 0.8); b.box(s * 1.005, 0.92, 0.6, 0.02, 0.1, 3.5, mulc(c, 0.55), 0.3); for (const z of [-1.55, 1.55]) b.wheel(s * 0.92, 0.36, z, 0.36, 0.25, [0.6, 0.6, 0.62], z < 0 ? 2 : 1, 0); }
  b.quad([-0.8, 1.2, 2.462], [0.8, 1.2, 2.462], [0.8, 1.8, 2.462], [-0.8, 1.8, 2.462], gl, 0.5, [0, 1, 0]); b.box(0, 0.36, 0, 1.9, 0.14, 4.9, d, 0.1); return b.done();
}
export function truckMesh(col, box) {
  const b = new MB(), c = hex(col), k = hex(box), d = TRIM, gl = GLASS;
  b.box(0, 1.5, -4.0, 2.4, 2.2, 1.9, c, 0.4); b.quad([-1.1, 1.6, -4.96], [1.1, 1.6, -4.96], [1.1, 2.4, -4.96], [-1.1, 2.4, -4.96], gl, 0.5, [0, 1, 0]); b.box(0, 1.1, -4.97, 1.7, 0.5, 0.05, d, 0.2); b.box(0, 2.05, 1.05, 2.55, 2.9, 7.8, k, 0.15); b.box(0, 1.95, 1.05, 2.58, 0.4, 7.82, mixc(k, c, 0.9), 0.15); b.box(0, 0.55, 0.6, 1.4, 0.25, 9, d, 0.1);
  for (const s of [-1, 1]) { b.box(s * 0.95, 0.72, -4.97, 0.4, 0.2, 0.06, LAMP, 1); b.box(s * 1.05, 0.85, 4.97, 0.35, 0.18, 0.06, TAIL, 0.8); for (const z of [-3.9, 2.4, 3.6]) b.wheel(s * 1.05, 0.48, z, 0.48, 0.34, [0.55, 0.55, 0.58], z < 0 ? 2 : 1, 0); }
  for (const s of [-0.62, 0.62]) b.quad([s - 0.55, 0.8, 4.955], [s + 0.55, 0.8, 4.955], [s + 0.55, 3.3, 4.955], [s - 0.55, 3.3, 4.955], mulc(k, 0.86), 0.1, [0, 1, 0]);
  return b.done();
}
