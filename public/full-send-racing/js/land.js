// The ground: hills blended out of the road height, smooth light, lakes, shorelines, soft shadows and light pools.
import { clamp, lerp, smooth, rng, hex, mixc, mulc } from './util.js';
import { Builder } from './builder.js';

const B = 60, GS = 15, key = (a, c) => (a + 5000) * 10000 + c + 5000;
// lakes per theme: how many, water in the middle, water at the edge, rim, glow
const LAKES = {
  green: [3, '#2f8fbb', '#7fcfe0', '#b7a878'], blossom: [3, '#4f8fb5', '#a9d6e2', '#a8a08e'], dunes: [2, '#1f93a6', '#74d6cf', '#c9d07a'], stadium: [1, '#2b3f86', '#4b64b0', '#3f7a55'],
  canyon: [1, '#3f9a9a', '#8fd0bf', '#b98a5a'], alpine: [3, '#9cc9e2', '#d9eef8', '#f5fafd'], aurora: [3, '#3f86ad', '#9fdcee', '#cfe9f5'], volcano: [5, '#ffd24a', '#ff6a14', '#6a2a1c', 1],
};

export function land(b, tr, def, th, q, k) {
  const { ns, P, PG, over, xd, seaY, minY, W, N, gcol, rock } = k, T = th.props, L = b.L, ds = tr.ds, r = rng((def.seed || 1) * 13 + 5);
  // road samples around each 60 m square, flattened once so a height lookup is one short loop
  const bk = new Map(), flat = new Map();
  for (let i = 0; i < N; i += 3) { const h = key(Math.floor(tr.px[i] / B), Math.floor(tr.pz[i] / B)); (bk.get(h) || bk.set(h, []).get(h)).push(i); }
  const near = (cx, cz) => { const h = key(cx, cz); let f = flat.get(h); if (!f) { const l = []; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) for (const i of bk.get(key(cx + a, cz + c)) || []) l.push(tr.px[i], tr.pz[i], tr.py[i]); f = new Float64Array(l); flat.set(h, f); } return f; };
  const roadDist = (x, z) => { const f = near(Math.floor(x / B), Math.floor(z / B)); let m = 1e9; for (let j = 0; j < f.length; j += 3) { const d = (f[j] - x) ** 2 + (f[j + 1] - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };

  // ---- level strip beside the road, as wide as the neighbouring road allows: 0 = none, 1 = 10 m
  const room = [-1, 1].map((sd) => { let a = Array.from({ length: N }, (_, i) => { if (over[i] || (def.cross && xd[i] < 95)) return 0; for (const [d, need] of [[27, 27], [18, 19]]) { const p = P(i, sd * (W + d)); if (roadDist(p[0], p[2]) < need + W - 3) return 0; if (def.sea && p[0] * def.sea[0] + p[2] * def.sea[1] - def.sea[2] > 8) return 0.35; } return 1; }); for (let g = 0; g < 2; g++) a = a.map((v, i) => { let m = 1; for (let j = -3; j <= 3; j++) m = Math.min(m, a[(i + j + N) % N] + Math.abs(j) * 0.16); return Math.min(v, m); }); return a; });
  /** Cross-section of the roadside at sample i: [edge of the level strip, its height, foot of the slope, its height]. */
  const side = (i, s) => { const f = Math.floor(i), a = room[s > 0 ? 1 : 0], j = ((f % N) + N) % N, t = lerp(a[j], a[(j + 1) % N], i - f); return [W + 6.6 + 10.4 * t, -0.1 - 0.55 * t, W + 19 + 8 * t, -3.4]; };

  // ---- lakes sit in hollows beside the road, never closer than its bank
  const lakes = [], lk = LAKES[T];
  if (lk && !def.sea) for (let t = 0, want = Math.round(lk[0] * clamp(tr.L / 2600, 0.7, 1.7)); t < 260 && lakes.length < want; t++) {
    const i = Math.floor(r() * N), s = r() < 0.5 ? 1 : -1, R = 17 + r() * 11, p = P(i, s * (W + 27 + R * 1.15 + r() * 5)); if (tr.inTunnel(i * ds) || roadDist(p[0], p[2]) < R * 1.15 + W + 20 || lakes.some((o) => Math.hypot(o.x - p[0], o.z - p[2]) < o.R + R + 60)) continue;
    lakes.push({ x: p[0], z: p[2], R, y: tr.py[i] - 2.7 });
  }

  const res = { d: 0, y: 0, wet: false };
  function ground(x, z) {
    const f = near(Math.floor(x / B), Math.floor(z / B)); let sw = 0, sy = 0, best = 1e9;
    for (let j = 0; j < f.length; j += 3) { const d2 = (f[j] - x) ** 2 + (f[j + 1] - z) ** 2; if (d2 < best) best = d2; const w = 1 / (d2 * d2 + 50); sw += w; sy += w * f[j + 2]; }
    const d = Math.sqrt(best), base = sw ? sy / sw : minY, t = smooth(30, 125, d), m = smooth(26, 60, d);
    let h = base - 2.5 + m * (ns(x / 46, z / 46) - 0.35) * th.hill * 0.35 + t * ((ns(x / 95 + 9, z / 95) * 0.9 + 0.1) * th.hill * 0.75 + t * th.rise * ns(x / 160, z / 160 + 5));
    if (def.sea) { const s = x * def.sea[0] + z * def.sea[1] - def.sea[2]; if (s > -14) h = lerp(h, seaY - 3, smooth(-14, 34, s)); }
    res.wet = false; for (const o of lakes) { const e = Math.hypot(o.x - x, o.z - z) / o.R; if (e < 2.1) { h = lerp(h, o.y + clamp((e - 1) * 5, -3, 2.4), 1 - smooth(1.2, 2.1, e)); if (e < 1.32) res.wet = true; } }
    if (d < 27) h = Math.min(h, base - 2.3);
    if (def.cross) for (let i = 0; i < N; i++) if (!over[i]) { const e = Math.hypot(tr.px[i] - x, tr.pz[i] - z); if (e < 70) h = Math.min(h, tr.py[i] - 2.4 + Math.max(0, e - 32) * 0.55); } // the lower road keeps its cutting
    res.d = d; res.y = h; return h;
  }

  // ---- grid of ground points: position, distance to the road, normal
  const reach = q > 0 ? 165 : 130, R = Math.ceil(reach / GS), cells = new Set();
  for (let i = 0; i < N; i += 5) { const cx = Math.floor(tr.px[i] / GS), cz = Math.floor(tr.pz[i] / GS); for (let a = -R; a <= R; a++) for (let c = -R; c <= R; c++) if (a * a + c * c <= R * R) cells.add(key(cx + a, cz + c)); }
  const vh = new Map(), V = (cx, cz) => { const h = key(cx, cz); let v = vh.get(h); if (!v) { const x = cx * GS + (ns(cx * 3.1, cz * 1.7) - 0.5) * 7, z = cz * GS + (ns(cx * 1.3 + 50, cz * 2.9) - 0.5) * 7; v = [x, ground(x, z), z, 0, 0, 0, 0]; v[3] = res.d; vh.set(h, v); } return v; };
  const VN = (cx, cz) => { const v = V(cx, cz); if (!v[5]) { const a = V(cx + 1, cz), c = V(cx - 1, cz), d = V(cx, cz + 1), e = V(cx, cz - 1), ux = a[0] - c[0], uy = a[1] - c[1], uz = a[2] - c[2], vx = d[0] - e[0], vy = d[1] - e[1], vz = d[2] - e[2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const l = (y < 0 ? -1 : 1) / (Math.hypot(x, y, z) || 1); v[4] = x * l; v[5] = y * l; v[6] = z * l; } return v; };
  const rim = lk && hex(lk[3]), sand = gcol[3], hotCol = [1, 0.36, 0.08];
  /** Colour of the ground at a point, before light: meadows, drifts, worn slopes, passing cloud shade. */
  function tone(x, z, y, ny) {
    let c = mixc(gcol[0], gcol[1], ns(x / 75, z / 75)); c = mixc(c, gcol[2], smooth(0.5, 0.8, ns(x / 34 + 60, z / 34)) * 0.7); c = mixc(c, gcol[3], smooth(0.58, 0.72, ns(x / 52 + 20, z / 52 + 90)) * (T === 'blossom' ? 0.75 : 0.9));
    if (ny < 0.9) c = mixc(c, rock, smooth(0.9, 0.7, ny) * 0.75);
    if (def.sea) c = mixc(c, mulc(sand, 1.06), smooth(seaY + 5, seaY + 2.4, y));
    for (const o of lakes) { const e = Math.hypot(o.x - x, o.z - z) / o.R; if (e < 1.9) c = lk[4] ? mixc(c, hotCol, smooth(1.9, 1, e) * 0.8) : mixc(c, rim, smooth(1.55, 1.12, e)); }
    const k0 = (0.9 + 0.2 * ns(x / 11, z / 11 + 7)) * (th.env.night ? 1 : lerp(0.8, 1.07, smooth(0.28, 0.62, ns(x / 120 + 33, z / 120))));
    return mulc(c, k0);
  }

  // ---- water edge: follows every ground triangle that dips under the surface
  const wetCol = def.sea ? [hex('#fff6e6'), hex('#6fc4c4'), hex(th.sea)] : lk && [lk[4] ? hex('#ffe27a') : hex('#f4fbfd'), hex(lk[2]), hex(lk[2])];
  function shore(p, u, v, wy, wide) {
    const A = [p, u, v], cut = []; for (let j = 0; j < 3; j++) { const a = A[j], c = A[(j + 1) % 3]; if ((a[1] < wy) !== (c[1] < wy)) { const t = (wy - a[1]) / (c[1] - a[1]); cut.push([lerp(a[0], c[0], t), lerp(a[2], c[2], t)]); } } if (cut.length < 2) return;
    let lx = 0, lz = 0, hx = 0, hz = 0, ln = 0; for (const a of A) if (a[1] < wy) { lx += a[0]; lz += a[2]; ln++; } else { hx += a[0]; hz += a[2]; } lx = lx / ln - hx / (3 - ln); lz = lz / ln - hz / (3 - ln);
    let ox = cut[1][1] - cut[0][1], oz = cut[0][0] - cut[1][0]; const l = Math.hypot(ox, oz); if (l < 0.05) return; const f = (ox * lx + oz * lz < 0 ? -1 : 1) / l; ox *= f; oz *= f; const em = lk && lk[4] ? 1 : 0.12, Q = (c, d, h) => [c[0] + ox * d, wy + h, c[1] + oz * d];
    b.quadL(Q(cut[0], -0.7, 0.1), Q(cut[1], -0.7, 0.1), Q(cut[1], 0.8, 0.1), Q(cut[0], 0.8, 0.1), wetCol[0], wetCol[0], wetCol[0], wetCol[0], em); if (wide) b.quadL(Q(cut[0], 0.8, 0.05), Q(cut[1], 0.8, 0.05), Q(cut[1], 15, 0.05), Q(cut[0], 15, 0.05), wetCol[1], wetCol[1], wetCol[2], wetCol[2], 0);
  }

  function draw() {
    const mid = (a, c) => [0, 1, 2, 3, 4, 5, 6].map((j) => (a[j] + c[j]) / 2), lit = (v) => b.shade(tone(v[0], v[2], v[1], v[5]), v[4], v[5], v[6], 0);
    for (const h of cells) {
      const cx = Math.floor(h / 10000) - 5000, cz = (h % 10000) - 5000, a = VN(cx, cz), c = VN(cx + 1, cz), d = VN(cx + 1, cz + 1), f = VN(cx, cz + 1); if (def.sea && Math.max(a[1], c[1], d[1], f[1]) < seaY - 0.6) continue;
      b.at(a[0], a[2]); const A = lit(a), C = lit(c), D = lit(d), F = lit(f);
      if (q && Math.min(a[3], c[3], d[3], f[3]) < (q > 1 ? 78 : 45)) { // finer colour close to the road
        const ac = mid(a, c), cd = mid(c, d), df = mid(d, f), fa = mid(f, a), ad = mid(a, d), kc = lit(ac), kd = lit(cd), kf = lit(df), ka = lit(fa), km = lit(ad);
        b.put(a, ac, ad, A, kc, km); b.put(ac, c, cd, kc, C, kd); b.put(ad, cd, d, km, kd, D); b.put(ac, cd, ad, kc, kd, km); b.put(a, ad, fa, A, km, ka); b.put(ad, d, df, km, D, kf); b.put(fa, df, f, ka, kf, F); b.put(ad, df, fa, km, kf, ka);
      } else { b.put(a, c, d, A, C, D); b.put(a, d, f, A, D, F); }
      if (def.sea) { shore(a, c, d, seaY, q > 0); shore(a, d, f, seaY, q > 0); } else for (const o of lakes) if (Math.hypot(o.x - a[0], o.z - a[2]) < o.R * 1.5 + 15) { shore(a, c, d, o.y, false); shore(a, d, f, o.y, false); }
    }
    for (const o of lakes) { // water, ice or lava
      const n = q ? 16 : 10, c0 = hex(lk[1]), c1 = hex(lk[2]), em = lk[4] ? 1 : 0, at = (a, d) => [o.x + Math.cos(a) * d, o.y, o.z + Math.sin(a) * d], cr = lk[4] ? hex('#ff9a2a') : mixc(c0, c1, 0.4); b.at(o.x, o.z);
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28318, e = ((i + 1) / n) * 6.28318, w = (g) => 0.42 + 0.16 * Math.sin(g * 3 + o.R), p = at(a, o.R * w(a)), u = at(e, o.R * w(e)); b.quadL([o.x, o.y, o.z], p, u, u, c0, cr, cr, cr, em); b.quadL(p, at(a, o.R * 1.14), at(e, o.R * 1.14), u, cr, c1, c1, cr, em); }
      if (q && !lk[4]) for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = o.R * (0.15 + r() * 0.6), l = 2 + r() * 5, w = 0.12 + r() * 0.12, p = at(a, d), y = o.y + 0.06, col = T === 'alpine' || T === 'aurora' ? hex('#f2fbff') : mixc(c1, [1, 1, 1], 0.5), g = T === 'alpine' || T === 'aurora' ? r() * 6.28 : 0.4, ux = Math.cos(g), uz = Math.sin(g); b.quadL([p[0] - ux * l, y, p[2] - uz * l], [p[0] + uz * w, y, p[2] - ux * w], [p[0] + ux * l, y, p[2] + uz * l], [p[0] - uz * w, y, p[2] + ux * w], c1, col, c1, col, 0.1); } // glints, or cracks in the ice
    }
  }

  // ---- height of what you actually see
  function meshY(x, z) {
    const cx = Math.floor(x / GS), cz = Math.floor(z / GS);
    for (const [e, g] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const a = V(cx + e, cz + g), c = V(cx + e + 1, cz + g), d = V(cx + e + 1, cz + g + 1), f = V(cx + e, cz + g + 1);
      for (const [p, u, v] of [[a, c, d], [a, d, f]]) { const D = (u[2] - v[2]) * (p[0] - v[0]) + (v[0] - u[0]) * (p[2] - v[2]), s = ((u[2] - v[2]) * (x - v[0]) + (v[0] - u[0]) * (z - v[2])) / D, t = ((v[2] - p[2]) * (x - v[0]) + (p[0] - v[0]) * (z - v[2])) / D; if (s >= -0.001 && t >= -0.001 && s + t <= 1.001) return s * p[1] + t * u[1] + (1 - s - t) * v[1]; }
    }
    return ground(x, z);
  }
  /** Surface height at track position i (samples), x (metres from the centre): road, bank or hillside. */
  function surf(i, x) {
    const ax = Math.abs(x), s = Math.sign(x); if (ax <= W + 6.5) return P(i, x)[1] - (ax > W + 1.2 ? 0.08 : 0);
    const p = P(i, x), y = meshY(p[0], p[2]); if (over[((Math.floor(i) % N) + N) % N]) return y; const [x1, y1, x2, y2] = side(i, s); if (ax > x2) return y;
    const e = P(i, s * (W + 6.5))[1] - 0.1, m = PG(i, s * x1, y1)[1]; if (ax < x1) return Math.max(y, lerp(e, m, (ax - W - 6.5) / (x1 - W - 6.5))); let f = PG(i, s * x2, y2); if (def.cross) f[1] = Math.min(f[1], ground(f[0], f[2]) - 0.6); return Math.max(y, lerp(m, f[1], (ax - x1) / (x2 - x1)));
  }

  // ---- two soft layers over everything: shade multiplies what is under it (0.5 = no change), light is added on top
  const sh = new Builder(th.env), lt = new Builder(th.env), OFF = 0, n0 = Math.hypot(L[0], L[2]) || 1, dx = -L[0] / n0, dz = -L[2] / n0, cot = Math.min(2.4, n0 / Math.max(0.2, L[1])), dark = th.env.night > 0.8 ? 0.62 : th.env.night ? 0.5 : T === 'alpine' ? 0.56 : 0.38, HALF = sh.pack(0.5, 0.5, 0.5, 0);
  function pool(i, x, ax, az, fx, fz, col, n = q > 1 ? 9 : 6, L2) { // soft ellipse: half lengths ax along (fx, fz), az across
    const j = ((Math.round(i) % N) + N) % N, tx = tr.tx[j], tz = tr.tz[j], at = (u, v) => { const wx = fx * u - fz * v, wz = fz * u + fx * v, I = i + (wx * tx + wz * tz) / ds, X = x + wx * -tz + wz * tx, p = P(I, X); p[1] = surf(I, X) + 0.13; return p; };
    const c = at(0, 0), B2 = L2 ? lt : sh, g = L2 ? 1 : 0.5, edge = L2 ? OFF : HALF, k0 = sh.pack(col[0] * g, col[1] * g, col[2] * g, 0), R0 = Array.from({ length: n }, (_, m) => at(Math.cos((m / n) * 6.28318) * ax, Math.sin((m / n) * 6.28318) * az)); B2.at(c[0], c[2]);
    if (!L2) { for (let m = 0; m < n; m++) sh.put(c, R0[m], R0[(m + 1) % n], k0, HALF, HALF); return; }
    const km = sh.pack(col[0] * 0.3, col[1] * 0.3, col[2] * 0.3, 0), R1 = Array.from({ length: n }, (_, m) => at(Math.cos((m / n) * 6.28318) * ax * 0.48, Math.sin((m / n) * 6.28318) * az * 0.48)); for (let m = 0; m < n; m++) { const e = (m + 1) % n; lt.put(c, R1[m], R1[e], k0, km, km); lt.put(R1[m], R0[m], R0[e], km, OFF, OFF); lt.put(R1[m], R0[e], R1[e], km, OFF, km); }
  }
  function shadow(i, x, rad, h, k0 = 1) { if (tr.inTunnel(i * ds)) return; const off = Math.min(h * 0.5 * cot, rad * 2.2), j = ((Math.round(i) % N) + N) % N, tx = tr.tx[j], tz = tr.tz[j], wx = dx * off * 0.8, wz = dz * off * 0.8, d = 1 - (1 - dark) * k0; pool(i + (wx * tx + wz * tz) / ds, x + wx * -tz + wz * tx, rad * 1.15 + off * 0.75, rad * 1.15, dx, dz, [d, d, d * 1.04]); }
  /** Pool of light on the ground. */
  const glow = (i, x, rad, col) => pool(i, x, rad, rad, 1, 0, col.map((v) => v * 0.42), q ? 9 : 6, true);
  /** Darker band across the road, thrown by an arch or gantry. */
  function bar(i, X, w, h) { const j = ((Math.round(i) % N) + N) % N, o = i + (h * cot * (dx * tr.tx[j] + dz * tr.tz[j])) / ds, D = sh.pack(dark * 0.5, dark * 0.5, dark * 0.52, 0), u = w / ds; for (const [a, c, ka, kc] of [[-u, -u * 0.4, HALF, D], [-u * 0.4, u * 0.4, D, D], [u * 0.4, u, D, HALF]]) { const Q = (t, x) => { const p = P(o + t, x); p[1] += 0.1; return p; }; const p = [Q(a, -X), Q(a, X), Q(c, X), Q(c, -X)]; sh.at(p[0][0], p[0][2]); sh.put(p[0], p[1], p[2], ka, ka, kc); sh.put(p[0], p[2], p[3], ka, kc, kc); } }
  /** Soft line of shade under the barrier. */
  function rail(i, x0, x1) { const y = (a, x) => { const p = P(a, x); p[1] += 0.05; return p; }, D = sh.pack(0.3, 0.3, 0.32, 0), p = [y(i, x0), y(i, x1), y(i + 1, x1), y(i + 1, x0)]; sh.at(p[0][0], p[0][2]); sh.put(p[0], p[1], p[2], HALF, D, D); sh.put(p[0], p[2], p[3], HALF, D, HALF); }
  return { ground, res, lakes, draw, tone, side, surf, shadow, glow, bar, rail, roadDist, sh, lt };
}
