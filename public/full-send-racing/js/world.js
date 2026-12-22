// Turns a Track into static scenery: the road, what stands beside it, and landmarks.
// The ground is in land.js, extra details in dress.js, the horizon in horizon.js.
import { lerp, rng, noise2, hex, mixc, mulc } from './util.js';
import { THEMES } from './data.js';
import { Builder } from './builder.js';
import { land } from './land.js';
import { dress } from './dress.js';
import { backdrop } from './horizon.js';

const DARK = [0.09, 0.09, 0.11];

export function buildWorld(tr, q = 2) {
  const def = tr.def, th = THEMES[def.theme], e = th.env, b = new Builder(e), r = rng((def.seed || 1) * 7 + 3), ns = noise2(def.seed || 1), W = tr.W, N = tr.N, L = tr.L;
  const C = (k) => hex(k), road = C(th.road), line = C(th.line), kerb = th.kerb.map(C), verge = C(th.verge), gcol = th.ground.map(C);
  const jit = (c, a = 0.07) => mulc(c, 1 + (r() - 0.5) * a * 2), pick = (a) => a[Math.floor(r() * a.length)];
  const o = {}, P = (i, x, dy = 0) => { tr.at(i * tr.ds, x, dy, o); return [o.x, o.y, o.z]; };
  const PG = (i, x, dy) => { tr.at(i * tr.ds, x, 0, o); const f = Math.floor(i), y = (j) => tr.py[((j % N) + N) % N]; return [o.x, lerp(y(f), y(f + 1), i - f) + dy, o.z]; };
  const tun = (i) => tr.inTunnel((i + 0.5) * tr.ds);
  const SK = (i, s) => { const e = G.side(i, s), p = PG(i, s * e[2], e[3]); if (def.cross) p[1] = Math.min(p[1], ground(p[0], p[2]) - 0.6); return p; }; // foot of the roadside bank

  // ---- where the road crosses over itself: over[i] = on the bridge, under[i] = beneath it, xd[i] = metres to the other road
  const over = new Uint8Array(N), under = new Uint8Array(N), xd = new Float32Array(N).fill(999);
  if (def.cross) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (Math.min(Math.abs(i - j), N - Math.abs(i - j)) * tr.ds < 130) continue; const d = Math.hypot(tr.px[i] - tr.px[j], tr.pz[i] - tr.pz[j]), dy = tr.py[i] - tr.py[j]; xd[i] = Math.min(xd[i], d); if (d < 47 && dy > 4) over[i] = 1; if (d < 16 && dy < -4) under[i] = 1; }
  // ---- ground
  let minY = 1e9; for (let i = 0; i < N; i++) minY = Math.min(minY, tr.py[i]);
  const seaY = minY - 5.5, rock = mulc(gcol[2], 0.8), G = land(b, tr, def, th, q, { ns, P, PG, over, xd, seaY, minY, W, N, gcol, rock }), { ground, res } = G; G.draw();

  // ---- road surface
  const lane = (a, b) => [[a, (a + b) / 2, 'r', 1.05, 0.86], [(a + b) / 2, b, 'r', 0.86, 1.05]]; // tyres have polished the middle of every lane
  const X = [[-W - 1.2, -W, 'k'], [-W, -W + 0.32, 'l'], ...lane(-W + 0.32, -3.1), [-3.1, -2.92, 'd'], ...lane(-2.92, 2.92), [2.92, 3.1, 'd'], ...lane(3.1, W - 0.32), [W - 0.32, W, 'l'], [W, W + 1.2, 'k']];
  const wall = th.props === 'city' ? C('#6d7390') : C('#c9ced6'), post = C('#5a5f69');
  for (let i = 0; i < N; i++) {
    b.at(tr.px[i], tr.pz[i]);
    const dim = under[i] ? 0.6 : 1, shadeR = mulc(road, 1 + ((i * 7) % 5) * 0.012), t = tun(i), lit = t ? 0.55 : 0;
    for (const [x0, x1, k, k0 = 1, k1 = 1] of X) {
      let col = shadeR; if (k === 'k') col = kerb[(i >> 1) & 1]; else if (k === 'l') col = line; else if (k === 'd' && i % 3 !== 0) col = line;
      const dy = k === 'k' ? 0.06 : 0;
      b.quad(P(i, x0, dy), P(i, x1, dy), P(i + 1, x1, dy), P(i + 1, x0, dy), t ? mulc(col, 0.75) : dim < 1 ? mulc(col, dim) : col, lit, undefined, k0, k1, k1, k0);
    }
    for (const s of [-1, 1]) {
      const out = !t && !over[i] && Math.abs(tr.k[i]) > 1 / 170 && Math.sign(tr.k[i]) === -s; // painted run-off outside the bends
      const v = over[i] ? jit(C('#8f959f'), 0.03) : mulc(jit(verge, 0.05), dim);
      if (out) { const c = mulc((i >> 1) & 1 ? kerb[0] : line, dim * 0.92); b.quad(P(i, s * (W + 1.2), 0.03), P(i, s * (W + 3.6), 0), P(i + 1, s * (W + 3.6), 0), P(i + 1, s * (W + 1.2), 0.03), c, 0, undefined, 1, 0.9, 0.9, 1); }
      if (!t && q) G.rail(i, s * (W + 3.2), s * (W + 5.05));
      b.quad(P(i, s * (W + 1.2)), P(i, s * (W + 6.5), -0.1), P(i + 1, s * (W + 6.5), -0.1), P(i + 1, s * (W + 1.2)), v, t ? 0.4 : 0, undefined, 0.8, 1.04, 1.04, 0.8);
      if (!t && !over[i]) { const E = s * (W + 6.5), a = G.side(i, s), c = G.side(i + 1, s), K = (p) => mulc(G.tone(p[0], p[2], p[1], 1), dim), p0 = P(i, E, -0.1), p3 = P(i + 1, E, -0.1), m0 = PG(i, s * a[0], a[1]), m1 = PG(i + 1, s * c[0], c[1]), p1 = SK(i, s), p2 = SK(i + 1, s), k0 = K(m0), k1 = K(m1); b.quadL(p0, m0, m1, p3, K(p0), k0, k1, K(p3)); b.quadL(m0, p1, p2, m1, k0, K(p1), K(p2), k1); }
      if (over[i]) { // bridge deck edge and the wall that closes each end of it
        const E = s * (W + 6.5), ref = P(i, 0, -1), cc = C('#a9afb9'); b.quad(P(i, E, -0.1), P(i, E, -1.7), P(i + 1, E, -1.7), P(i + 1, E, -0.1), cc, 0.05, ref, 1.05, 0.8, 0.8, 1.05); b.quad(P(i, E + s * 0.05, -0.35), P(i, E + s * 0.05, -0.8), P(i + 1, E + s * 0.05, -0.8), P(i + 1, E + s * 0.05, -0.35), kerb[(i >> 1) & 1], 0.5, ref);
        if (s > 0) b.quad(P(i, -E, -1.7), P(i, E, -1.7), P(i + 1, E, -1.7), P(i + 1, -E, -1.7), C('#5b606b'), 0.1, P(i, 0, 4));
        for (const [end, at, back] of [[!over[(i + N - 1) % N], i, -3], [!over[(i + 1) % N], i + 1, 3]]) if (end) { const rf = P(at + back, 0, -5); if (s > 0) b.quad(P(at, -E, -0.1), P(at, E, -0.1), P(at, E, -15), P(at, -E, -15), C('#8f959f'), 0.05, rf, 1, 1, 0.7, 0.7); b.quad(P(at, E, -0.1), SK(at, s), P(at, s * (W + 19), -17), P(at, E, -15), C('#838995'), 0.05, rf, 1, 1, 0.7, 0.7); }
        if (i % 3 === 0 && xd[i] > 20 && xd[i] < 44) { const q0 = P(i, s * (W + 3)); let near = 99; for (let j = 0; j < N; j++) if (!over[j]) near = Math.min(near, Math.hypot(tr.px[j] - q0[0], tr.pz[j] - q0[2])); if (near > W + 9) b.cyl(q0[0], q0[1] - 17, q0[2], 1.5, 1.2, 15.4, 8, C('#9aa0ab'), 0, 0, false); }
      }
      if (!t) { // guard rail
        const x = s * (W + 5.1);
        const bend = Math.abs(tr.k[i]) > 1 / 150 && Math.sign(tr.k[i]) === -s; // padded wall on the outside of bends
        if (bend) for (const h of [0, 0.5]) { const y = s * (W + 4.95), ref = P(i, s * (W + 40)), c = kerb[(i * 2 + h * 2) & 1]; b.quad(P(i + h, y, 0), P(i + h, y, 0.95), P(i + h + 0.5, y, 0.95), P(i + h + 0.5, y, 0), c, 0.12, ref, 0.72, 1.06, 1.06, 0.72); b.quad(P(i + h, y, 0.95), P(i + h, y + s * 0.5, 0.95), P(i + h + 0.5, y + s * 0.5, 0.95), P(i + h + 0.5, y, 0.95), mulc(c, 1.05), 0.1); }
        else b.quad(P(i, x, 0.42), P(i, x, 0.86), P(i + 1, x, 0.86), P(i + 1, x, 0.42), wall, 0, [o.x + 0, -99, o.z], 0.8, 1.08, 1.08, 0.8);
        if (!bend && i % 2 === 0) { b.at(tr.px[i], tr.pz[i], true); const p = P(i, x + s * 0.12); b.box(p[0], p[1], p[2], 0.16, 0.8, 0.16, 0, post); b.at(tr.px[i], tr.pz[i]); }
      }
    }
    if (t) { // tunnel shell
      const A = [[-W - 5, -0.2], [-W - 5, 4.6], [-W + 1, 8.2], [W - 1, 8.2], [W + 5, 4.6], [W + 5, -0.2]], shell = i % 6 < 3 ? C('#4a4d59') : C('#3f424d');
      for (let j = 0; j < 5; j++) b.quad(P(i, A[j][0], A[j][1]), P(i, A[j + 1][0], A[j + 1][1]), P(i + 1, A[j + 1][0], A[j + 1][1]), P(i + 1, A[j][0], A[j][1]), mulc(shell, j === 2 ? 0.6 : 1), 0.45);
      if (i % 3 === 0) for (const s of [-1, 1]) b.quad(P(i, s * (W - 0.6), 8), P(i, s * (W + 0.4), 7.4), P(i + 1.4, s * (W + 0.4), 7.4), P(i + 1.4, s * (W - 0.6), 8), C('#ffd48a'), 1);
      for (const [edge, at] of [[!tun(i - 1), i], [!tun(i + 1), i + 1]]) if (edge) { // portal face
        const F = [[-W - 16, -4], [-W - 14, 9], [-W, 12.5], [W, 12.5], [W + 14, 9], [W + 16, -4]];
        for (let j = 0; j < 5; j++) b.quad(P(at, A[j][0], A[j][1]), P(at, A[j + 1][0], A[j + 1][1]), P(at, F[j + 1][0], F[j + 1][1]), P(at, F[j][0], F[j][1]), C('#8d857c'), 0.1);
        for (let j = 1; j < 4; j++) b.quad(P(at, A[j][0], A[j][1]), P(at, A[j + 1][0], A[j + 1][1]), P(at, A[j + 1][0] * 1.03, A[j + 1][1] + 0.5), P(at, A[j][0] * 1.03, A[j][1] + 0.5), kerb[0], 0.9);
      }
      const F = [[-W - 16, -4], [-W - 14, 9], [-W, 12.5], [W, 12.5], [W + 14, 9], [W + 16, -4]], cc = jit(rock, 0.06);
      for (let j = 0; j < 5; j++) b.quad(P(i, F[j][0], F[j][1]), P(i, F[j + 1][0], F[j + 1][1]), P(i + 1, F[j + 1][0], F[j + 1][1]), P(i + 1, F[j][0], F[j][1]), cc);
    }
  }
  if (q) for (let i = 8; i < N - 4; i += 7 + Math.floor(r() * 12)) { if (tun(i)) continue; const x0 = pick([-W + 0.6, -2.6, 3.3]) + r() * 0.6, w = 1.1 + r() * 1.5, l = 0.5 + r() * 1.2, k = r() < 0.7 ? 0.9 : 1.05; b.at(tr.px[i], tr.pz[i], true); for (let u = 0; u < l; u += 0.5) { const e = Math.min(l, u + 0.5), z = Math.min(W - 0.5, x0 + w); b.quad(P(i + u, x0, 0.015), P(i + u, z, 0.015), P(i + e, z, 0.015), P(i + e, x0, 0.015), mulc(road, k * (under[i] ? 0.6 : 1))); } if (r() < 0.5) { let x = x0 - 0.4, u = l; for (let j = 0; j < 5; j++) { const x2 = x + (r() - 0.4) * 1.1, u2 = u + 0.12 + r() * 0.2; b.quad(P(i + u, x - 0.05, 0.02), P(i + u, x + 0.06, 0.02), P(i + u2, x2 + 0.06, 0.02), P(i + u2, x2 - 0.05, 0.02), mulc(road, 0.6)); x = x2; u = u2; } } } // repairs and cracks
  for (let g = 0; g < 8; g++) { const x = [-5.6, 0, 5.6][g % 3], u = N - 1.2 - g * 1.1, c = mulc(line, 0.95); b.at(tr.px[Math.floor(u) % N], tr.pz[Math.floor(u) % N]); b.quad(P(u + 0.42, x - 1.4, 0.03), P(u + 0.42, x + 1.4, 0.03), P(u + 0.47, x + 1.4, 0.03), P(u + 0.47, x - 1.4, 0.03), c); for (const s of [-1.4, 1.3]) b.quad(P(u + 0.2, x + s, 0.03), P(u + 0.2, x + s + 0.12, 0.03), P(u + 0.47, x + s + 0.12, 0.03), P(u + 0.47, x + s, 0.03), c); } // grid boxes
  // start line + gantry
  b.at(tr.px[0], tr.pz[0]);
  for (let a = 0; a < 12; a++) for (let c = 0; c < 3; c++) { const x0 = -W + (a * 2 * W) / 12, x1 = x0 + (2 * W) / 12, f = c * 0.26, g = f + 0.26; b.quad(P(f, x0, 0.05), P(f, x1, 0.05), P(g, x1, 0.05), P(g, x0, 0.05), (a + c) & 1 ? C('#f4f1e8') : C('#17181c')); }
  const gantry = (i, col, col2) => {
    b.at(tr.px[i % N], tr.pz[i % N]); const gx = W + 2.6;
    tr.at(i * tr.ds, 0, 0, o); const rot = Math.atan2(o.tx, -o.tz);
    for (const s of [-1, 1]) { const p = P(i, s * gx); b.box(p[0], p[1] - 0.5, p[2], 0.7, 8, 0.7, rot, C('#2a2d35')); }
    const D = 0.12, n = 14;
    for (let a = 0; a < n; a++) { const x0 = -gx + (a * 2 * gx) / n, x1 = x0 + (2 * gx) / n; b.quad(P(i - D, x0, 5.8), P(i - D, x1, 5.8), P(i - D, x1, 7.4), P(i - D, x0, 7.4), a & 1 ? col : col2, 0.7); b.quad(P(i + D, x0, 5.8), P(i + D, x1, 5.8), P(i + D, x1, 7.4), P(i + D, x0, 7.4), a & 1 ? col : col2, 0.5); }
  };
  const arch = (i, w = 1.4, h = 6.5) => { if (!tun(i)) G.bar(i, W + 5, w, h); };
  gantry(0, C('#f4f1e8'), C('#17181c')); arch(0);
  for (const f of [0.33, 0.66]) { const i = Math.round(f * N); if (!tun(i) && !tun(i + 1)) { gantry(i, C('#ff4b1f'), C('#17181c')); arch(i); } }

  // boost pads and ramps
  for (const it of tr.items) {
    const u = it.s / tr.ds, w = 1.9; tr.at(it.s, it.x, 0, o); b.at(o.x, o.z);
    if (it.k === 'pad') {
      b.quad(P(u - 0.55, it.x - w, 0.06), P(u - 0.55, it.x + w, 0.06), P(u + 0.6, it.x + w, 0.06), P(u + 0.6, it.x - w, 0.06), C('#1a2740'), 0.8);
      for (let j = 0; j < 3; j++) { const a = u - 0.45 + j * 0.34; b.tri(P(a, it.x - 1.4, 0.1), P(a, it.x + 1.4, 0.1), P(a + 0.3, it.x, 0.1), C(j & 1 ? '#7be4ff' : '#27b6ff'), 1); }
    } else if (it.k === 'ramp') {
      const a = u - 0.2, c = u + 0.75, H = 1.25;
      b.quad(P(a, it.x - 2.3, 0.03), P(a, it.x + 2.3, 0.03), P(c, it.x + 2.3, H), P(c, it.x - 2.3, H), C('#ffc21a'), 0.35);
      for (let j = 0; j < 3; j++) { const t0 = 0.12 + j * 0.3, t1 = t0 + 0.14, y = (t) => 0.06 + H * t, uu = (t) => lerp(a, c, t); b.quad(P(uu(t0), it.x - 2.3, y(t0)), P(uu(t0), it.x + 2.3, y(t0)), P(uu(t1), it.x + 2.3, y(t1)), P(uu(t1), it.x - 2.3, y(t1)), C('#17181c'), 0.2); }
      b.quad(P(c, it.x - 2.3, 0), P(c, it.x + 2.3, 0), P(c, it.x + 2.3, H), P(c, it.x - 2.3, H), C('#6b5210'));
      for (const s of [-2.3, 2.3]) b.tri(P(a, it.x + s, 0), P(c, it.x + s, 0), P(c, it.x + s, H), C('#a37a10'));
    }
  }

  // ---- things beside the road
  const S = props(b, r, C, jit, pick, th, q);
  for (let i = 4; i < N; i += 4) { // corner chevrons on the outside of bends
    const k = tr.k[i]; if (Math.abs(k) < 1 / 135 || tun(i)) continue; const s = -Math.sign(k), x = s * (W + 6.3); b.at(tr.px[i], tr.pz[i]);
    const dir = Math.sign(k), T = (dx, y) => { const p = P(i - 0.02, x + dx, 0), q2 = p; return [q2[0], q2[1] + y, q2[2]]; };
    b.quad(T(-1.5, 0.9), T(1.5, 0.9), T(1.5, 2.7), T(-1.5, 2.7), C('#ffc21a'), 0.5);
    const F = (dx, y) => { const p = P(i - 0.05, x + dx, 0); return [p[0], p[1] + y, p[2]]; };
    for (const a of [-0.8, 0.4]) { const m = dir * 0.8; b.quad(F((a - 0.3 * 1) * 1 + 0, 1.05), F(a + 0.25, 1.05), F(a + 0.25 + m * 0.7, 1.8), F(a - 0.3 + m * 0.7, 1.8), C('#17181c'), 0.2); b.quad(F(a - 0.3, 2.55), F(a + 0.25, 2.55), F(a + 0.25 + m * 0.7, 1.8), F(a - 0.3 + m * 0.7, 1.8), C('#17181c'), 0.2); }
  }
  const place = (i, x, fn, detail, minD) => { const p = P(i, x); ground(p[0], p[2]); if (res.wet || res.d < (minD || W + 8) || (def.sea && res.y < seaY + 0.8)) return false; tr.at(i * tr.ds, 0, 0, o); const rot = Math.atan2(o.tx, -o.tz), y = G.surf(i, x) - 0.25; b.at(p[0], p[2], detail); const sh = fn(p[0], y, p[2], rot, Math.sign(x)); if (sh) G.shadow(i, x, sh[0], sh[1], sh[2]); return true; };
  const step = [4, 3, 2][q] || 3;
  if (th.props === 'city') {
    for (let i = 2; i < N; i += 5) for (const s of [-1, 1]) { if (tun(i) || tun(i + 3) || tun(i - 3)) continue; place(i, s * (W + 22 + r() * 5), S.building, false, W + 18); if (r() < 0.6) place(i, s * (W + 56 + r() * 20), S.tower, false, W + 36); }
    for (let i = 0; i < N; i += 7) if (!tun(i)) { const s = (i / 7) & 1 ? 1 : -1, p = P(i, s * (W + 5.8)); G.glow(i, s * (W - 1), 13, [1.25, 0.92, 0.5]); tr.at(i * tr.ds, 0, 0, o); b.at(p[0], p[2]); S.lamp(p, o, s); }
  } else for (let i = 0; i < N; i += step) for (const s of [-1, 1]) {
    if (tun(i)) continue;
    if (r() < 0.75) place(i, s * (W + 11 + r() * 22), S.near, false);
    if (r() < 0.8) place(i, s * (W + 30 + r() * 80), S.far, false);
    if (r() < 0.7) place(i, s * (W + 8.5 + r() * 14), S.small, true);
  }
  // skid marks where everyone brakes
  if (q) for (let i = 6; i < N - 12; i++) if (Math.abs(tr.k[i]) > 1 / 120 && Math.abs(tr.k[i - 4]) <= 1 / 120) { const sd = -Math.sign(tr.k[i]); for (let m = 0; m < 2; m++) { const x0 = sd * (2.2 + r() * 4), dx = -sd * (1 + r() * 2.4), i0 = i - 8 + r() * 4, n = 6 + Math.floor(r() * 5); for (let u = 0; u < n; u++) { const x = (t) => x0 + dx * (t / n) ** 2; b.at(tr.px[(Math.floor(i0 + u) + N) % N], tr.pz[(Math.floor(i0 + u) + N) % N], true); for (const w of [-0.75, 0.75]) b.quad(P(i0 + u, x(u) + w - 0.12, 0.02), P(i0 + u, x(u) + w + 0.12, 0.02), P(i0 + u + 1, x(u + 1) + w + 0.12, 0.02), P(i0 + u + 1, x(u + 1) + w - 0.12, 0.02), mulc(road, u === 0 || u === n - 1 ? 0.8 : 0.66)); } } i += 10; }
  // feather flags down the start straight
  for (let i = -5; i < 12; i += 2) { const j = (i + N) % N; if (tun(j) || Math.abs(tr.k[j]) > 0.008) continue; for (const s of [-1, 1]) { const x = s * (W + 6.4), c = C(['#ff4b1f', '#ffc21a', '#0e8f83', '#f4efe2'][((i + 5) / 2 + (s > 0 ? 1 : 0)) % 4]), F = (u, y) => { const p = P(j + u * 0.2, x, 0); return [p[0], p[1] + y, p[2]]; }, ref = P(j, 0, 90); b.at(tr.px[j], tr.pz[j]); b.quad(F(-0.03, 0), F(0.03, 0), F(0.03, 4.6), F(-0.03, 4.6), post, 0, ref); b.quad(F(0.03, 1.3), F(0.85, 1.5), F(1, 3.6), F(0.03, 3.4), c, 0.4, ref, 0.8, 0.9, 1.05, 1); b.quad(F(0.03, 3.4), F(1, 3.6), F(0.55, 4.55), F(0.03, 4.6), c, 0.4, ref, 1, 1.05, 1.1, 1.1); } }
  landmarks(b, tr, def, th, { r, C, jit, P, tun, ground, seaY, W, N, res, xd, q, arch });
  const used = new Set();
  // sponsor boards and grandstands
  const ads = [['#ff4b1f', '#f4efe2'], ['#0e8f83', '#ffc21a'], ['#17181c', '#ff4b1f'], ['#ffc21a', '#17181c'], ['#1c62e0', '#f4efe2']];
  for (let i = 20, j = 0; i < N - 6; i += 27, j++) { if (tun(i) || Math.abs(tr.k[i]) > 0.006 || xd[i] < 60) continue; const s = j & 1 ? 1 : -1, x0 = s * (W + 7), [c1, c2] = ads[j % 5].map(C), ref = P(i, 0, 99); b.at(tr.px[i], tr.pz[i]); for (let u = -1; u < 4; u++) used.add((i + u) * 2 + (s > 0 ? 1 : 0)); G.shadow(i + 0.9, x0, 2.6, 2.4, 0.8);
    const p = (u, y) => P(i + u, x0, y); b.quad(p(0, 0.5), p(1.8, 0.5), p(1.8, 2.4), p(0, 2.4), c1, 0.45, ref);
    const p2 = (u, y) => P(i + u, x0 - s * 0.06, y); for (let m = 0; m < 3; m++) b.quad(p2(0.25 + m * 0.42, 0.75), p2(0.45 + m * 0.42, 0.75), p2(0.7 + m * 0.42, 2.15), p2(0.5 + m * 0.42, 2.15), c2, 0.6, ref); }
  for (const [i0, s] of [[3, 1], [3, -1], [N - 14, 1], [Math.round(N / 2), -1]]) {
    if (tun(i0) || tun(i0 + 7) || Math.abs(tr.k[i0 + 3]) > 0.004) continue; b.at(tr.px[i0], tr.pz[i0]); for (let u = -1; u < 9; u++) used.add(((i0 + u + N) % N) * 2 + (s > 0 ? 1 : 0)); for (const u of [1.2, 3.5, 5.8]) G.shadow(i0 + u, s * (W + 12), 6, 8, 0.7);
    const crowd = ['#ff4b1f', '#f4efe2', '#ffc21a', '#1c62e0', '#0e8f83', '#e86aa0', '#2a2d35'].map(C);
    for (let row = 0; row < 5; row++) {
      const x = s * (W + 8 + row * 1.5), y = 0.6 + row * 0.95; for (let u = 0; u < 7; u++) { b.quad(P(i0 + u, x, y), P(i0 + u, x + s * 1.5, y), P(i0 + u + 1, x + s * 1.5, y), P(i0 + u + 1, x, y), C('#8b9099')); b.quad(P(i0 + u, x, y - 0.95), P(i0 + u, x, y), P(i0 + u + 1, x, y), P(i0 + u + 1, x, y - 0.95), C('#6d727c'), 0, P(i0, s * (W + 60))); }
      b.at(tr.px[i0], tr.pz[i0], true);
      for (let m = 0; m < (q ? 34 : 14); m++) { const u = i0 + r() * 7, hh = 0.95 + r() * 0.35, w = 0.055; b.quad(P(u - w, x + s * 0.5, y), P(u + w, x + s * 0.5, y), P(u + w, x + s * 0.5, y + hh), P(u - w, x + s * 0.5, y + hh), pick(crowd), 0.35); }
      b.at(tr.px[i0], tr.pz[i0]);
    }
    for (let u = 0; u < 7; u++) b.quad(P(i0 + u, s * (W + 7.5), 9), P(i0 + u, s * (W + 16.5), 7.6), P(i0 + u + 1, s * (W + 16.5), 7.6), P(i0 + u + 1, s * (W + 7.5), 9), C(u & 1 ? '#ff4b1f' : '#f4efe2'));
    for (const u of [0, 3.5, 7]) { const p = P(i0 + u, s * (W + 16)); b.box(p[0], p[1], p[2], 0.4, 8, 0.4, 0, C('#5a5f69')); }
  }

  dress(b, tr, def, th, q, { r, C, jit, pick, P, G, W, N, seaY, over, under, tun, place, busy: (i, s) => used.has((((i % N) + N) % N) * 2 + (s > 0 ? 1 : 0)) });

  const out = b.build(); out.shade = G.sh.build(); out.light = G.lt.build();
  out.back = backdrop(th, r, ns); out.plane = plane(def.sea ? C(th.sea) : mulc(gcol[0], 0.9), e); out.planeY = def.sea ? seaY : minY - 14; out.theme = th;
  return out;
}

/** A few big things per theme, so each track has something to remember it by. */
function landmarks(b, tr, def, th, k) {
  const { r, C, jit, P, tun, ground, seaY, W, N, res, xd, q, arch } = k, T = th.props, o = {}, clear = (i, n = 4) => { for (let j = -n; j <= n; j++) if (tun((i + j + N) % N) || xd[(i + j + N) % N] < 60) return false; for (const g of [0, 0.33, 0.66, 1]) if (Math.abs(i - g * N) < 7) return false; return true; };
  const frame = (i) => { tr.at(i * tr.ds, 0, 0, o); const c = [o.x, o.y, o.z], R = [-o.tz, o.tx], F = [o.tx, o.tz]; b.at(tr.px[i], tr.pz[i]); return (x, y, z = 0) => [c[0] + R[0] * x + F[0] * z, c[1] + y, c[2] + R[1] * x + F[1] * z]; };
  if (T === 'green') {
    for (let m = 0; m < 7; m++) { const i = Math.floor(((m + 0.4) / 7) * N), p = P(i, (m & 1 ? 1 : -1) * (55 + r() * 70)), y = p[1] + 30 + r() * 34, s = 7 + r() * 3, c = [['#ff4b1f', '#f4efe2'], ['#ffc21a', '#d8152f'], ['#1c62e0', '#f4efe2'], ['#0e8f83', '#ffc21a']][m % 4].map(C); b.at(p[0], p[2]); b.blob(p[0], y, p[2], s, s * 1.12, c[0], 12, 6, 0, (j) => c[(j >> 1) & 1]); b.cyl(p[0], y - s * 1.45, p[2], s * 0.2, s * 0.42, s * 0.5, 8, c[1], 0, 0, false); b.box(p[0], y - s * 1.75, p[2], 1.7, 1.2, 1.7, 0, C('#8a5a30')); }
    for (let m = 0; m < 5; m++) { const p = P(Math.floor(r() * N), (r() < 0.5 ? 1 : -1) * (75 + r() * 60)); ground(p[0], p[2]); if (res.d < 50) continue; const y = res.y - 1, w = C('#f2f4f2'), a = r() * 6, H = 26 + r() * 8; b.at(p[0], p[2]); b.cyl(p[0], y, p[2], 1, 0.5, H, 7, w, 0, 0, false); b.box(p[0], y + H - 0.6, p[2], 1.4, 1.3, 2.4, 0, w); for (let e = 0; e < 3; e++) { const t = a + (e / 3) * 6.283, V = (d, u) => [p[0] + Math.cos(t) * d - Math.sin(t) * u, y + H + Math.sin(t) * d + Math.cos(t) * u, p[2] + 1.4]; b.quad(V(0.6, -0.3), V(3, 0.9), V(11, 0.15), V(11, -0.1), w, 0.2, [p[0], y + H, p[2] - 9]); } }
  }
  if (T === 'coast' && def.sea) {
    let n = 0; for (let t = 0; t < 90 && n < 11; t++) { const p = P(Math.floor(r() * N), (r() < 0.5 ? 1 : -1) * (60 + r() * 170)); if (p[0] * def.sea[0] + p[2] * def.sea[1] - def.sea[2] < 70) continue; ground(p[0], p[2]); if (res.d < 50) continue; n++; const a = r() * 6, c = Math.cos(a), s = Math.sin(a), y = seaY, V = (u, h, v) => [p[0] + u * c - v * s, y + h, p[2] + u * s + v * c], hull = C(['#f4efe2', '#d8152f', '#1c62e0'][n % 3]), sail = C(['#fff8ea', '#ffc21a', '#ff6a3a'][n % 3]), ref = V(0, 1, 0); b.at(p[0], p[2]);
      for (const e of [-1, 1]) { b.quad(V(-3.4, -0.3, 0), V(4.6, -0.3, 0), V(5.4, 1.3, 0), V(-3.6, 1.3, e * 1.4), hull, 0, ref); b.tri(V(-3.6, 1.3, e * 1.4), V(5.4, 1.3, 0), V(-3.6, 1.3, 0), C('#b98a5a')); } b.quad(V(0.3, 1.2, 0.08), V(0.5, 1.2, 0.08), V(0.45, 11, 0.08), V(0.35, 11, 0.08), C('#6b4a32'), 0, V(0, 5, -9)); b.tri(V(0.1, 2, 0.1), V(-3.6, 2.2, 0.8), V(0.3, 10.6, 0.1), sail, 0.25, V(0, 5, -20), 0.9, 0.9, 1.1); b.tri(V(0.6, 2, 0.1), V(4.8, 1.8, 0.4), V(0.5, 9, 0.1), sail, 0.25, V(0, 5, -20), 0.84, 0.84, 1); }
    for (let t = 0; t < 60; t++) { const p = P(Math.floor(r() * N), (r() < 0.5 ? 1 : -1) * (36 + r() * 30)); const e = p[0] * def.sea[0] + p[2] * def.sea[1] - def.sea[2]; if (e < -6 || e > 20) continue; ground(p[0], p[2]); if (res.d < 32 || res.y < seaY - 1) continue; let y = res.y - 2; b.at(p[0], p[2]); b.cyl(p[0], y, p[2], 7, 6, 3.5, 8, C('#a08a76')); y += 3.5; for (let j = 0; j < 6; j++) { b.cyl(p[0], y, p[2], 3 - j * 0.22, 2.78 - j * 0.22, 4, 10, C(j & 1 ? '#d8452f' : '#fff3da'), 0, 0, false); y += 4; } b.cyl(p[0], y, p[2], 2.5, 2.5, 0.5, 10, C('#2a2d35')); b.cyl(p[0], y + 0.5, p[2], 1.3, 1.3, 2.2, 8, C('#ffe9b0'), 1, 0, false); b.cyl(p[0], y + 2.7, p[2], 1.9, 0, 1.8, 10, C('#d8452f'), 0, 0, false); break; }
  }
  if (T === 'canyon') for (const f of [0.2, 0.44, 0.8]) { let i = Math.round(f * N); while (!clear(i) && i < N - 8) i++; if (i >= N - 8) continue; arch(i, 6, 14); const V = frame(i), D = [], n = 11, dz = 4.5; for (let j = 0; j <= n; j++) { const a = (j / n) * Math.PI, t = 1 + r() * 0.22, w = 1 + (r() - 0.5) * 0.25; D.push([-Math.cos(a) * (W + 8), Math.sin(a) * 14.5 - 3, -Math.cos(a) * (W + 15) * t, Math.sin(a) * 20.5 * t - 3, dz * w]); } const c1 = C('#c9693a'), c2 = C('#e09a5e'); for (let j = 0; j < n; j++) { const [a, d] = [D[j], D[j + 1]], c = jit(j & 1 ? c1 : c2, 0.05), ref = V((a[0] + a[2] + d[0] + d[2]) / 4, (a[1] + a[3] + d[1] + d[3]) / 4); for (const e of [-1, 1]) b.quad(V(a[0], a[1], e * a[4]), V(d[0], d[1], e * d[4]), V(d[2], d[3], e * d[4] * 0.8), V(a[2], a[3], e * a[4] * 0.8), c, 0, ref, 0.85, 0.85, 1.05, 1.05); b.quad(V(a[2], a[3], -a[4] * 0.8), V(d[2], d[3], -d[4] * 0.8), V(d[2], d[3], d[4] * 0.8), V(a[2], a[3], a[4] * 0.8), mulc(c, 1.08), 0, ref); b.quad(V(a[0], a[1], -a[4]), V(d[0], d[1], -d[4]), V(d[0], d[1], d[4]), V(a[0], a[1], a[4]), mulc(c, 0.75), 0.15, ref); } }
  if (T === 'stadium') {
    const st = C('#7d8494'), dk = C('#1b1f30');
    for (let m = 0; m < 14; m++) { const s = m & 1 ? 1 : -1, i = Math.floor(((m + 0.3) / 14) * N), p = P(i, s * (W + 27)); ground(p[0], p[2]); if (res.d < W + 15) continue; const y = res.y - 1, H = 27, co = -(frame(i), o.tz), sn = o.tx, u = -s, Q = (a, h, v = 0) => [p[0] + (u * v) * co - a * sn, y + H + h, p[2] + (u * v) * sn + a * co]; b.at(p[0], p[2]); b.cyl(p[0], y, p[2], 0.9, 0.55, H, 6, st, 0, 0, false); // floodlights
      b.quad(Q(-4, -1, 0.5), Q(4, -1, 0.5), Q(4, 4.6, 0.1), Q(-4, 4.6, 0.1), dk, 0.3); for (let a = 0; a < 5; a++) for (let c = 0; c < 3; c++) { const x = -3.3 + a * 1.65, h = -0.4 + c * 1.7; b.quad(Q(x - 0.62, h, 0.62), Q(x + 0.62, h, 0.62), Q(x + 0.62, h + 1.3, 0.55), Q(x - 0.62, h + 1.3, 0.55), C((a + c) % 2 ? '#fffbe8' : '#e6f0ff'), 1); } }
    for (const f of [0.17, 0.4, 0.7, 0.92]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; const V = frame(i), X = W + 4.8, c = C(f < 0.5 ? '#ffc21a' : '#ff4b1f'); for (const s of [-1, 1]) b.box(...V(s * X, -0.5), 1.1, 9.6, 1.1, Math.atan2(o.tx, -o.tz), st); for (const [y, h, col, z, e] of [[8, 1.5, dk, 0, 0.4], [8.05, 0.16, c, -0.1, 1], [9.3, 0.16, c, -0.1, 1]]) b.quad(V(-X, y, z), V(X, y, z), V(X, y + h, z), V(-X, y + h, z), col, e); for (let e = -4; e <= 4; e++) b.quad(V(e * 2.3 - 0.6, 8.4, -0.12), V(e * 2.3 + 0.6, 8.4, -0.12), V(e * 2.3 + 0.6, 9.1, -0.12), V(e * 2.3 - 0.6, 9.1, -0.12), C('#fffbe8'), 1); }
  }
  if (T === 'blossom') {
    const red = C('#cf3b2e'), dk = C('#33262b'), rot = () => Math.atan2(o.tx, -o.tz);
    for (const f of [0.08, 0.24, 0.38, 0.45, 0.72, 0.9]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; arch(i, 1.6, 8); const V = frame(i), X = W + 3.6; // gates over the road
      for (const s of [-1, 1]) { b.cyl(...V(s * X, -0.6), 0.75, 0.6, 9.6, 8, red, 0.1, 0, false); b.cyl(...V(s * X, -0.6), 1, 0.95, 1.6, 8, dk, 0, 0, true); }
      b.box(...V(0, 6.5), X * 2 + 1.5, 0.75, 0.6, rot(), red, 0.1); b.box(...V(0, 7.2), 1.5, 1.5, 0.5, rot(), C('#f2cf6a'), 0.35);
      const n = 6, L = X + 3.2, y = (x) => 8.9 + 1.1 * (x / L) ** 4; for (let j = 0; j < n; j++) { const a = -L + (j / n) * 2 * L, e = a + (2 * L) / n, ref = V((a + e) / 2, y((a + e) / 2) + 0.4); for (const [h0, h1, d, c] of [[0, 0.75, 0.5, red], [0.75, 1.2, 0.85, dk]]) { for (const z of [-d, d]) b.quad(V(a, y(a) + h0, z), V(e, y(e) + h0, z), V(e, y(e) + h1, z), V(a, y(a) + h1, z), c, 0.08, ref); b.quad(V(a, y(a) + h1, -d), V(e, y(e) + h1, -d), V(e, y(e) + h1, d), V(a, y(a) + h1, d), c, 0.05); b.quad(V(a, y(a) + h0, -d), V(e, y(e) + h0, -d), V(e, y(e) + h0, d), V(a, y(a) + h0, d), mulc(c, 0.6), 0.1, ref); } } }
    for (const f of [0.15, 0.31, 0.56, 0.64, 0.83]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; const V = frame(i), X = W + 5, y = (x) => 8.6 - 2 * (1 - (x / X) ** 2); for (const s of [-1, 1]) b.cyl(...V(s * X, -0.5), 0.22, 0.16, 9.2, 5, dk, 0, 0, false); for (let j = 0; j < 8; j++) { const a = -X + (j / 8) * 2 * X, e = a + X / 4, m = (a + e) / 2; b.quad(V(a, y(a), 0), V(e, y(e), 0), V(e, y(e) + 0.1, 0), V(a, y(a) + 0.1, 0), dk); const q0 = V(m, y(m) - 1.25); b.blob(q0[0], q0[1] + 0.6, q0[2], 0.55, 0.65, C('#ff6a4a'), 7, 4); b.cyl(q0[0], q0[1] + 0.02, q0[2], 0.24, 0.24, 1.16, 6, C('#ffd48a'), 1, 0, false); } } // lantern strings
    for (let m = 0; m < 3; m++) for (let t = 0; t < 40; t++) { const p = P(Math.floor(r() * N), (r() < 0.5 ? 1 : -1) * (50 + r() * 60)); ground(p[0], p[2]); if (res.d < 42) continue; let y = res.y - 2, w = 8; b.at(p[0], p[2]); b.box(p[0], y, p[2], 19, 3, 19, 0.4, C('#a79f98')); y += 3; for (let j = 0; j < 5; j++) { b.box(p[0], y, p[2], w * 1.35, 4, w * 1.35, 0.4, C('#efe2d2'), 0, dk); for (let e = 0; e < 4; e++) { const a = 0.4 + e * 1.5708, c = Math.cos(a), n = Math.sin(a), h = w * 0.68, Q = (u, v) => [p[0] + c * h - n * u, y + v, p[2] + n * h + c * u]; b.quad(Q(-1.1, 0.5), Q(1.1, 0.5), Q(1.1, 3), Q(-1.1, 3), C('#ffcf7a'), 0.9, p); } b.cyl(p[0], y + 3.8, p[2], w * 1.5, w * 0.62, 2.4, 4, red, 0.04, 0.4 + 0.7854); y += 5.6; w *= 0.85; } b.cyl(p[0], y - 0.6, p[2], 0.4, 0.05, 7, 6, C('#f2cf6a'), 0.3, 0, false); break; } // pagodas
  }
  if (T === 'dunes') {
    const sand = C('#e6bd70'), dark = C('#c4954c'), blue = C('#1c86a0');
    for (let m = 0, t = 0; m < 9 && t < 200; t++) { const p = P(Math.floor(r() * N), (r() < 0.5 ? 1 : -1) * (105 + r() * 60)), R = 34 + r() * 34; ground(p[0], p[2]); if (res.d < R * 0.95 + 24) continue; m++; const y = res.y - 9, H = R * 1.15, n = 7, a = 0.7854 + r() * 0.4; for (let j = 0; j < n; j++) { const e = j / n, g = (j + 1) / n; b.at(p[0], p[2]); b.cyl(p[0], y + H * e, p[2], R * (1 - e), j === n - 1 ? 0 : R * (1 - g) + 0.6, H / n, 4, j === n - 1 ? C('#ffe08a') : jit(j & 1 ? dark : sand, 0.04), j === n - 1 ? 0.35 : 0, a, j < n - 1); } } // pyramids
    for (const f of [0.03, 0.22, 0.37, 0.52, 0.69, 0.88]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; arch(i, 3, 9); const V = frame(i), X = W + 7.5, rot = Math.atan2(o.tx, -o.tz); for (const s of [-1, 1]) { const pc = V(s * X, -1.5); b.cyl(...pc, 5.4, 3.9, 13.5, 4, sand, 0, rot + 0.7854); b.box(pc[0], pc[1] + 13.4, pc[2], 6.4, 1, 6.4, rot, dark); for (const [h, hh, c] of [[3, 0.7, blue], [9.5, 0.7, C('#d2452c')], [10.6, 0.4, blue]]) b.cyl(pc[0], pc[1] + h, pc[2], 5.4 - h * 0.111 + 0.08, 5.4 - (h + hh) * 0.111 + 0.08, hh, 4, c, 0.05, rot + 0.7854, false); } b.box(...V(0, 8.6), X * 2 - 5.6, 2.2, 2.6, rot, sand); b.box(...V(0, 10.8), X * 2 - 5, 0.6, 3.2, rot, dark); for (const z of [-1.36, 1.36]) { b.quad(V(-X + 3.4, 9, z), V(X - 3.4, 9, z), V(X - 3.4, 9.4, z), V(-X + 3.4, 9.4, z), blue, 0.2, V(0, 9, 0)); const c0 = V(0, 9.8, z * 1.02), ring = (a, d) => V(Math.cos(a) * d, 9.7 + Math.sin(a) * d, z * 1.03); for (let j = 0; j < 10; j++) b.tri(c0, ring(j * 0.6283, 0.95), ring((j + 1) * 0.6283, 0.95), C('#ffd23a'), 0.7, V(0, 9.7, 0)); for (const e of [-1, 1]) b.tri(V(e * 1, 10.1, z), V(e * 5.4, 10.35, z), V(e * 1, 9.45, z), C('#ffd23a'), 0.6, V(0, 9.7, 0)); } } // temple gates
  }
  if (T === 'aurora') {
    const i1 = C('#8fd4ee'), i2 = C('#c9f1fb');
    for (const f of [0.08, 0.3, 0.44, 0.62, 0.79, 0.9]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; arch(i, 2.4, 11); const V = frame(i), n = 9; for (let j = 0; j < n; j++) { const A = (t) => (t / n) * Math.PI, a = A(j), e = A(j + 1), R0 = W + 5, R1 = R0 + 3 + r() * 1.6, y0 = 11.5, y1 = 14.5 + r() * 1.5, p = (t, X, Y, z) => V(-Math.cos(t) * X, Math.sin(t) * Y - 1, z), ref = V(-Math.cos((a + e) / 2) * (R0 + 2), Math.sin((a + e) / 2) * 12.6 - 1), c = jit(j & 1 ? i1 : i2, 0.05); for (const z of [-1.7, 1.7]) b.quad(p(a, R0, y0, z), p(e, R0, y0, z), p(e, R1, y1, z * 0.7), p(a, R1, y1, z * 0.7), c, 0.62, ref, 0.8, 0.8, 1.1, 1.1); b.quad(p(a, R0, y0, -1.7), p(e, R0, y0, -1.7), p(e, R0, y0, 1.7), p(a, R0, y0, 1.7), mulc(c, 0.85), 0.55, ref); b.quad(p(a, R1, y1, -1.2), p(e, R1, y1, -1.2), p(e, R1, y1, 1.2), p(a, R1, y1, 1.2), i2, 0.25, ref); } } // ice arches
    for (let m = 0; m < 16; m++) { const p = P(Math.floor(((m + r()) / 16) * N), (m & 1 ? 1 : -1) * (30 + r() * 26)); ground(p[0], p[2]); if (res.d < 25) continue; const c = C(['#3df0b0', '#58c8ff', '#a58bff'][m % 3]); b.at(p[0], p[2]); for (let j = 0; j < 6; j++) { const h = 5 + r() * 9; b.cyl(p[0] + (r() - 0.5) * 6, res.y - 1.5, p[2] + (r() - 0.5) * 6, 0.9 + r() * 0.9, 0, h, 5, mulc(c, 0.55 + r() * 0.4), 0.75, r() * 6, false, (r() - 0.5) * h * 0.6, (r() - 0.5) * h * 0.6); } } // glowing crystals
  }
  if (T === 'alpine') for (const f of [0.14, 0.4, 0.58, 0.83]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; const V = frame(i), X = W + 40, H = 21, st = C('#5f6875'), y = (x) => H - 3.2 * (1 - (x / X) ** 2); for (const s of [-1, 1]) { const p = V(s * X, 0); ground(p[0], p[2]); const g = res.y - V(0, 0)[1] - 1; b.box(...V(s * X, g), 1.1, H - g + 1, 1.1, 0, st); b.box(...V(s * X, H), 1, 0.7, 5.5, Math.atan2(o.tz, o.tx), st); } for (const z of [-2, 2]) for (let j = 0; j < 10; j++) { const a = -X + (j / 10) * 2 * X, e = a + X / 5; b.quad(V(a, y(a), z), V(e, y(e), z), V(e, y(e) + 0.13, z), V(a, y(a) + 0.13, z), C('#2a2d35')); } [[-0.62, -2], [-0.1, 2], [0.5, -2], [0.78, 2]].forEach(([u, z], j) => { const x = u * X, c = C(['#d8152f', '#ffc21a', '#1c62e0', '#ff6a3a'][j]), rot = Math.atan2(o.tz, o.tx); b.box(...V(x, y(x) - 1.3, z), 0.15, 1.4, 0.15, 0, st); b.box(...V(x, y(x) - 3.7, z), 2, 1.1, 2.6, rot, c); b.box(...V(x, y(x) - 2.6, z), 1.9, 0.95, 2.5, rot, C('#22303c'), 0.1); b.box(...V(x, y(x) - 1.65, z), 2.1, 0.25, 2.7, rot, C('#f4f8fb')); }); }
  if (T === 'city') { const col = ['#ff4fa3', '#2aa8ff', '#ff7a1f', '#2fe08a']; for (let m = 0; m < 9; m++) { const i = Math.round(((m + 0.5) / 9) * N); if (!clear(i, 2)) continue; const V = frame(i), c = C(col[m % 4]), X = W + 4.6, dark = C('#1b1e2b'); for (const s of [-1, 1]) { b.box(...V(s * (X + 0.5), -0.5), 0.8, 9, 0.8, Math.atan2(o.tz, o.tx), dark); b.quad(V(s * X, 0.3, -0.45), V(s * (X + 0.24), 0.3, -0.45), V(s * (X + 0.24), 8.4, -0.45), V(s * X, 8.4, -0.45), c, 1); } b.quad(V(-X - 0.9, 8.4, 0), V(X + 0.9, 8.4, 0), V(X + 0.9, 9.3, 0), V(-X - 0.9, 9.3, 0), dark, 0.4); for (const [y, h] of [[8.42, 0.24], [9.08, 0.2]]) b.quad(V(-X, y, -0.1), V(X, y, -0.1), V(X, y + h, -0.1), V(-X, y + h, -0.1), c, 1); if (m % 3 === 1) for (let e = -3; e <= 3; e++) b.quad(V(e * 2.4 - 0.7, 6.3, -0.1), V(e * 2.4, 6.3, -0.1), V(e * 2.4 + 0.7, 8, -0.1), V(e * 2.4, 8, -0.1), mulc(c, 0.9), 1); } }
  if (T === 'volcano') for (const f of [0.13, 0.28, 0.72, 0.93]) { const i = Math.round(f * N); if (!clear(i, 2)) continue; const V = frame(i), c = C('#2c2224'), hot = C('#ff7a1f'); for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const a = j / 5, e = (j + 1) / 5, X = (t) => s * (W + 9 - t * t * 10.5), Y = (t) => t * 15 - 2, w = (t) => 2.4 * (1 - t) + 0.25, ref = V(X((a + e) / 2), Y((a + e) / 2)); for (const [z0, z1, dx0, dx1] of [[-1, -1, -1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, 1, 1, 1]]) b.quad(V(X(a) + dx0 * w(a), Y(a), z0 * w(a)), V(X(a) + dx1 * w(a), Y(a), z1 * w(a)), V(X(e) + dx1 * w(e), Y(e), z1 * w(e)), V(X(e) + dx0 * w(e), Y(e), z0 * w(e)), jit(c, 0.12), 0, ref); if (j < 4) { const g = -w(a) - 0.04, g2 = -w(e) - 0.04, z = (r() - 0.5) * 0.6; b.quad(V(X(a) + z - 0.14, Y(a), g), V(X(a) + z + 0.14, Y(a), g), V(X(e) + 0.1, Y(e), g2), V(X(e) - 0.1, Y(e), g2), hot, 1); } } }
}

function props(b, r, C, jit, pick, th, q) {
  const G = (list) => list.map(C), T = th.props, S = {};
  const Lx = (x, y, z, rot, sd) => { const co = Math.cos(rot), s = Math.sin(rot); return (u, k, v) => [x + sd * u * co - v * s, y + k, z + sd * u * s + v * co]; }; // u = away from the road, k = up, v = along it
  const trunk = C('#6b4a32'), stone = C({ green: '#8d938c', coast: '#a08a76', canyon: '#b9603a', alpine: '#8b97a6', volcano: '#2a2022', city: '#666666', stadium: '#8b909c', blossom: '#9a96a0', dunes: '#cf9f58', aurora: '#7f9cba' }[T]);
  const rockAt = (x, y, z, s) => { const n = 5 + Math.floor(r() * 2), a = r() * 6; b.cyl(x, y, z, s, s * 0.78, s * 0.55, n, jit(stone), 0, a, false); b.cyl(x, y + s * 0.55, z, s * 0.78, s * 0.25, s * 0.45, n, jit(stone), 0, a, true, (r() - 0.5) * s * 0.3, 0); };
  const pine = (snow) => (x, y, z) => { const s = 0.8 + r() * 0.9, g = jit(pick(snow ? G(['#2f5d50', '#3a6a5a']) : G(['#2f6b3a', '#3b7a40']))); b.cyl(x, y, z, 0.35 * s, 0.3 * s, 2 * s, 5, trunk, 0, 0, false); for (let i = 0; i < 3; i++) { const yy = y + (1.6 + i * 1.9) * s, rr = (2.5 - i * 0.65) * s; b.cyl(x, yy, z, rr, 0, 2.9 * s, 6, g, 0, i, false); if (snow) b.cyl(x, yy + 1.35 * s, z, rr * 0.56, 0, 1.62 * s, 6, C('#f2f7fb'), 0, i, false); } return [2.3 * s, 7 * s]; };
  const tree = (x, y, z) => { const s = 0.9 + r() * 0.8, g = jit(pick(G(['#4f9a3c', '#6bae3e', '#3f8a44', '#8fb63d', '#5aa348'])), 0.1), a = r() * 6; b.cyl(x, y, z, 0.42 * s, 0.26 * s, 3 * s, 5, trunk, 0, 0, false); b.blob(x, y + 4.2 * s, z, 2.4 * s, 2 * s, g, q ? 7 : 6, q ? 4 : 3, a); if (q) for (const [t, d, h, R, k] of [[a, 1.5, 3.4, 1.55, 0.92], [a + 2.3, 1.3, 3.9, 1.4, 0.97], [a + 4.2, 0.6, 5.5, 1.5, 1.1]]) b.blob(x + Math.cos(t) * d * s, y + h * s, z + Math.sin(t) * d * s, R * s, R * 0.88 * s, mulc(g, k), 6, 3, t); return [2.8 * s, 5.8 * s]; };
  const bush = (cols) => (x, y, z) => { const g = jit(pick(G(cols)), 0.1), s = 0.7 + r() * 0.8, a = r() * 6; b.blob(x, y + 0.55 * s, z, 1.3 * s, 0.95 * s, g, 6, 3, a); b.blob(x + Math.cos(a) * s, y + 0.4 * s, z + Math.sin(a) * s, 0.8 * s, 0.65 * s, mulc(g, 1.12), 5, 3, a); return [1.4 * s, 1.2 * s]; };
  const flowers = (cols) => (x, y, z) => { const L = G(cols), c = pick(L), st = C('#4f8c3a'); for (let i = 0; i < 11; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 3, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, h = y + 0.6 + r() * 0.4, k = jit(r() < 0.8 ? c : pick(L), 0.08), w = 0.17 + r() * 0.08, e = 0.05 + r() * 0.06; b.tri([u - 0.04, y, v], [u + 0.04, y, v], [u, h, v], st); b.quad([u - w, h + e, v], [u, h - 0.02, v + w], [u + w, h + e, v], [u, h + e * 2, v - w], k, 0.3); b.tri([u - w, h + e, v], [u + w, h + e, v], [u, h - 0.12, v], mulc(k, 0.85), 0.3); } };
  const crystal = (x, y, z) => { const c = pick(G(['#ff6a14', '#ff9a3a', '#ff3d1a'])); for (let i = 0; i < 4; i++) b.cyl(x + (r() - 0.5) * 2.4, y - 0.3, z + (r() - 0.5) * 2.4, 0.3 + r() * 0.4, 0, 1.6 + r() * 3, 5, mulc(c, 0.75 + r() * 0.3), 0.85, r() * 6, false, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6); };
  const parasol = (x, y, z) => { const c = pick(G(['#ff4b1f', '#0e8f83', '#ffc21a'])), w = C('#fff3da'); b.cyl(x, y, z, 0.06, 0.06, 2.6, 4, w, 0, 0, false); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, e = ((i + 1) / 8) * 6.283; b.tri([x, y + 3, z], [x + Math.cos(a) * 1.7, y + 2.2, z + Math.sin(a) * 1.7], [x + Math.cos(e) * 1.7, y + 2.2, z + Math.sin(e) * 1.7], i & 1 ? c : w, 0.15); } b.box(x + 1.4, y + 0.35, z, 0.8, 0.14, 2, r() * 6, c); };
  const palm = (x, y, z) => { const h = 7 + r() * 4, dx = (r() - 0.5) * 3, dz = (r() - 0.5) * 3, g = jit(C('#3f8f4a'), 0.12); b.cyl(x, y, z, 0.34, 0.2, h, 5, jit(C('#8a6a4a')), 0, 0, false, dx, dz); const t = [x + dx, y + h, z + dz]; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + r() * 0.4, c = Math.cos(a), s = Math.sin(a), m = [t[0] + c * 2, t[1] + 0.8, t[2] + s * 2], e = [t[0] + c * 4, t[1] - 1.1, t[2] + s * 4]; b.quad(t, [m[0] - s * 0.6, m[1], m[2] + c * 0.6], e, [m[0] + s * 0.6, m[1], m[2] - c * 0.6], i & 1 ? g : mulc(g, 0.85)); } };
  const cactus = (x, y, z) => { const h = 3.5 + r() * 2.5, g = jit(C('#5f8f4a')); b.cyl(x, y, z, 0.5, 0.42, h, 6, g); for (const s of [-1, 1]) if (r() < 0.8) { const yy = y + h * (0.35 + r() * 0.2); b.box(x + s * 0.8, yy, z, 1.1, 0.5, 0.5, 0, g); b.cyl(x + s * 1.25, yy, z, 0.32, 0.28, 1.6 + r(), 5, g); } };
  const mesa = (x, y, z) => { const s = 6 + r() * 9, h = 9 + r() * 16, a = r() * 6; let yy = y - 3, rr = s; for (let i = 0; i < 4; i++) { const hh = (h + 3) / 4; b.cyl(x, yy, z, rr, rr * 0.9, hh, 7, jit(C(i & 1 ? '#c9693a' : '#dd9358')), 0, a, i === 3); yy += hh; rr *= 0.88; } };
  const house = (x, y, z, rot, sd = 1) => { const w = 7 + r() * 4, h = 4 + r() * 3, c = jit(pick(G(T === 'alpine' || T === 'aurora' ? ['#7a5236', '#8a5f3e'] : ['#f3ead8', '#f0d9b8', '#e8c9a8']))), rf = C(T === 'alpine' || T === 'aurora' ? '#eef4f8' : '#c9553a'); b.box(x, y, z, w, h + 1, w, rot, c); const d = w * 0.62, co = Math.cos(rot), s = Math.sin(rot), Q = (u, v, k) => [x + u * co - v * s, y + k, z + u * s + v * co], t = h + 1, ref = [x, y + t, z]; b.quad(Q(-d, -d, t), Q(d, -d, t), Q(d, 0, t + 3), Q(-d, 0, t + 3), rf, 0, ref); b.quad(Q(-d, d, t), Q(d, d, t), Q(d, 0, t + 3), Q(-d, 0, t + 3), rf, 0, ref); b.tri(Q(-w / 2, -w / 2, t), Q(-w / 2, w / 2, t), Q(-w / 2, 0, t + 2.8), c, 0, ref); b.tri(Q(w / 2, -w / 2, t), Q(w / 2, w / 2, t), Q(w / 2, 0, t + 2.8), c, 0, ref); const snow = T === 'alpine' || T === 'aurora', F = Lx(x, y, z, rot, sd), f = -w / 2 - 0.05, gl = snow ? C('#ffcf7a') : C('#3d4f60'), em = snow ? 1 : 0.1, fr = snow ? C('#f1ead8') : C('#fffaf0'), E = (v0, k0, v1, k1, col, m, e = 0) => b.quad(F(f - e, k0, v0), F(f - e, k0, v1), F(f - e, k1, v1), F(f - e, k1, v0), col, m, F(0, k0, 0)); // face towards the road
    E(-0.65, 0.4, 0.65, 2.7, C(snow ? '#5a3a28' : '#8a4a32'), 0); for (const v of [-w * 0.3, w * 0.3]) { E(v - 0.75, h * 0.42, v + 0.75, h * 0.42 + 1.5, fr, 0.05); E(v - 0.58, h * 0.42 + 0.16, v + 0.58, h * 0.42 + 1.34, gl, em, 0.03); E(v - 0.05, h * 0.42 + 0.16, v + 0.05, h * 0.42 + 1.34, fr, 0.05, 0.05); }
    for (const e of [-1, 1]) { const at = (u, k) => F(u, k, e * (w / 2 + 0.05)); b.quad(at(-0.8, h * 0.42), at(0.8, h * 0.42), at(0.8, h * 0.42 + 1.5), at(-0.8, h * 0.42 + 1.5), gl, em, F(0, h * 0.42, 0)); } b.box(...F(w * 0.2, h + 1.6, w * 0.18), 0.8, 2.6, 0.8, rot, C(snow ? '#8b8f98' : '#a8583f')); return [w * 0.62, h + 2]; };
  const spike = (x, y, z) => { const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) b.cyl(x + (r() - 0.5) * 5, y - 1, z + (r() - 0.5) * 5, 1 + r() * 2, 0, 5 + r() * 12, 5, jit(C('#33272a'), 0.15), 0, r() * 6, false, (r() - 0.5) * 3, (r() - 0.5) * 3); };
  const deadTree = (x, y, z) => { const c = C('#1d1517'), h = 3 + r() * 3; b.cyl(x, y, z, 0.35, 0.12, h, 4, c, 0, 0, false, r() - 0.5, r() - 0.5); for (let i = 0; i < 3; i++) b.cyl(x, y + h * (0.45 + i * 0.15), z, 0.14, 0.03, 2, 3, c, 0, 0, false, (r() - 0.5) * 3, (r() - 0.5) * 3); };
  const tuft = (cols) => (x, y, z) => { const c = jit(pick(G(cols)), 0.12), s = 0.4 + r() * 0.5; for (let i = 0; i < 3; i++) b.cyl(x + (r() - 0.5) * 2, y, z + (r() - 0.5) * 2, s, 0, s * 2, 4, c, 0, r() * 6, false); };
  const windows = (x, y, z, w, h, rot, base) => {
    b.box(x, y - 3, z, w, h + 3, w, rot, base, 0.05, mulc(base, 0.7)); const co = Math.cos(rot), s = Math.sin(rot), warm = G(['#ffd48a', '#ffe9b8', '#8fd0ff', '#ffb86a']), hue = pick(warm);
    for (let f = 0; f < 4; f++) for (let yy = 3; yy < h - 2; yy += q ? 3.4 : 4.7) { if (r() < 0.25) continue; const a = -0.42 + r() * 0.35, e = a + 0.15 + r() * 0.45, m = Math.min(0.42, e), off = w / 2 + 0.08; const Q = (u, v) => { const px = f & 1 ? (f === 1 ? off : -off) : u * w, pz = f & 1 ? u * w : f === 0 ? off : -off; return [x + px * co - pz * s, y + v, z + px * s + pz * co]; }; b.quad(Q(a, yy), Q(m, yy), Q(m, yy + 1.5), Q(a, yy + 1.5), mulc(r() < 0.8 ? hue : pick(warm), 0.55 + r() * 0.45), 1); }
  };
  const bcol = G(['#465073', '#3b4468', '#574f70', '#375468', '#4c4660']);
  const neon = G(['#ff4b1f', '#2aa8ff', '#ffc21a', '#ff4fa3', '#2fe08a']);
  const roofTop = (x, y, z, w, h, rot) => { if (!q) return; const t = r(), top = y + h, c = C('#1d2234'); if (t < 0.35) { b.cyl(x, top, z, 0.35, 0.12, 7 + r() * 7, 4, c, 0, 0, false); b.box(x, top + 7, z, 0.5, 0.5, 0.5, 0, C('#ff3a2a'), 1); } else if (t < 0.65) { b.box(x + w * 0.15, top, z, w * 0.4, 2.4, w * 0.35, rot, c); b.cyl(x - w * 0.22, top, z, 1.5, 1.5, 2.8, 8, C('#3a4158')); } b.box(x, top, z, w * 1.02, 0.7, w * 1.02, rot, C('#4a5272'), 0.1); };
  S.building = (x, y, z, rot, sd) => { const h = 12 + r() * 26, w = 13 + r() * 5, base = pick(bcol), Q = Lx(x, y, z, rot, sd), f = -w / 2 - 0.12, E = (v0, k0, v1, k1, c, em, d = 0) => b.quad(Q(f - d, k0, v0), Q(f - d, k0, v1), Q(f - d, k1, v1), Q(f - d, k1, v0), c, em); windows(x, y, z, w, h, rot, base); roofTop(x, y, z, w, h, rot);
    const n = q ? 3 : 1, c = pick(neon), sw = w / n; E(-w / 2, 0, w / 2, 5, C('#171a28'), 0.3); for (let i = 0; i < n; i++) { const v = -w / 2 + i * sw, L = r() < 0.8 ? pick(G(['#ffe2a0', '#ffd08a', '#cfe8ff', '#ffc4dc'])) : C('#2b3046'); E(v + 0.35, 0.7, v + sw - 0.35, 3.2, L, 1, 0.04); if (q) E(v + sw * 0.45, 0.7, v + sw * 0.52, 3.2, C('#171a28'), 0.5, 0.07); const a = i & 1 ? c : pick(neon); b.quad(Q(f, 4.1, v + 0.2), Q(f, 4.1, v + sw - 0.2), Q(f - 1.5, 3.4, v + sw - 0.2), Q(f - 1.5, 3.4, v + 0.2), a, 0.75); E(v + 0.2, 3.1, v + sw - 0.2, 3.4, mulc(a, 0.8), 0.8, 1.5); } // shops at street level
    if (!q) return; if (r() < 0.5) { const y0 = 7 + r() * 4, v = (r() - 0.5) * w * 0.6; E(v - 1.3, y0, v + 1.3, y0 + 7, c, 1, 0.1); E(v - 1, y0 + 0.4, v + 1, y0 + 6.6, mulc(c, 0.3), 1, 0.14); for (let i = 0; i < 4; i++) E(v - 0.6, y0 + 0.9 + i * 1.45, v + 0.6, y0 + 1.7 + i * 1.45, c, 1, 0.18); } else if (r() < 0.4 && h > 18) { E(-w * 0.36, h - 7.5, w * 0.36, h - 2, C('#12152a'), 0.6, 0.1); E(-w * 0.33, h - 7, w * 0.33, h - 2.5, mulc(c, 0.85), 1, 0.14); E(-w * 0.25, h - 5.6, w * 0.08, h - 4.8, C('#fff6e0'), 1, 0.18); E(-w * 0.25, h - 4.3, w * 0.2, h - 3.5, C('#fff6e0'), 1, 0.18); } };
  S.tower = (x, y, z, rot) => { const w = 15 + r() * 8, h = 40 + r() * 55, c = pick(neon), e = r() < 0.35; windows(x, y, z, w, h, rot, pick(bcol)); roofTop(x, y, z, w, h, rot); if (e) b.box(x, y + h - 1.4, z, w * 1.03, 0.6, w * 1.03, rot, c, 1); };
  S.lamp = (p, o, s) => { const c = C('#4a4f60'); b.box(p[0], p[1], p[2], 0.2, 7.5, 0.2, 0, c); const rx = -o.tz * -s, rz = o.tx * -s, q = [p[0] + rx * 2.6, p[1] + 7.5, p[2] + rz * 2.6]; b.quad([p[0], p[1] + 7.3, p[2]], [p[0], p[1] + 7.5, p[2]], q, [q[0], q[1] - 0.2, q[2]], c); b.quad([q[0] - o.tx * 0.7, q[1] - 0.1, q[2] - o.tz * 0.7], [q[0] + o.tx * 0.7, q[1] - 0.1, q[2] + o.tz * 0.7], [q[0] + o.tx * 0.7 + rx, q[1] - 0.1, q[2] + o.tz * 0.7 + rz], [q[0] - o.tx * 0.7 + rx, q[1] - 0.1, q[2] - o.tz * 0.7 + rz], C('#ffe2a0'), 1); };
  const stand = (x, y, z, rot, sd) => { const Q = Lx(x, y, z, rot, sd), w = 9 + r() * 4, n = 5, crowd = G(['#ff4b1f', '#f4efe2', '#ffc21a', '#38a6ff', '#19b3a4', '#e86aa0', '#8d93a6']), c = C('#6d7488'), front = Q(-40, 5, 0); // seats full of people, facing the road
    for (let j = 0; j < n; j++) { const u = -4 + j * 1.8, h = 1.6 + j * 1.25; b.quad(Q(u, h - (j ? 1.25 : 3), -w), Q(u, h - (j ? 1.25 : 3), w), Q(u, h, w), Q(u, h, -w), mulc(c, 0.8), 0.05, Q(20, 5, 0)); b.quad(Q(u, h, -w), Q(u, h, w), Q(u + 1.8, h, w), Q(u + 1.8, h, -w), c, 0.05); for (let m = 0; m < (q ? 11 : 6); m++) { const v = -w + ((m + r() * 0.8) / (q ? 11 : 6)) * 2 * w; b.quad(Q(u + 0.7, h, v), Q(u + 0.7, h, v + 0.75), Q(u + 0.7, h + 1.15, v + 0.7), Q(u + 0.7, h + 1.15, v + 0.05), pick(crowd), 0.55, Q(9, h, v)); } }
    const roof = pick(G(['#ff4b1f', '#ffc21a', '#1c62e0', '#0e8f83'])); for (let j = 0; j < 6; j++) { const v0 = -w - 0.6 + (j / 6) * (2 * w + 1.2), v1 = v0 + (2 * w + 1.2) / 6; b.quad(Q(-3.4, 11.6, v0), Q(-3.4, 11.6, v1), Q(6, 10.2, v1), Q(6, 10.2, v0), j & 1 ? roof : C('#f4efe2'), 0.25); } for (const v of [-w, w]) b.quad(Q(5, -2, v - 0.25), Q(5, -2, v + 0.25), Q(5, 10.4, v + 0.25), Q(5, 10.4, v - 0.25), C('#4a5068')); b.quad(Q(5, -2, -w), Q(5, -2, w), Q(5, 8, w), Q(5, 8, -w), mulc(c, 0.7), 0, front); };
  const tent = (x, y, z, rot, sd) => { const Q = Lx(x, y, z, rot, sd), c = pick(G(['#ff4b1f', '#ffc21a', '#1c62e0', '#0e8f83'])), w = C('#f4efe2'), a = 3 + r(); for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283, e = ((i + 1) / 8) * 6.283, p = (g, R, h) => Q(Math.cos(g) * R, h, Math.sin(g) * R), k = i & 1 ? c : w; b.quad(p(t, a, 0), p(e, a, 0), p(e, a, 2.6), p(t, a, 2.6), k, 0.12, Q(0, 1, 0), 0.8, 0.8, 1, 1); b.tri(p(t, a * 1.12, 2.5), p(e, a * 1.12, 2.5), Q(0, 5.6, 0), k, 0.18); } b.cyl(...Q(0, 5.5, 0), 0.06, 0.04, 1.6, 3, w, 0, 0, false); };
  const tyreStack = (x, y, z, rot, sd) => { const Q = Lx(x, y, z, rot, sd); for (let j = 0; j < 4; j++) for (let k = 0; k < 2 + ((j * 7) & 1); k++) b.cyl(...Q(0, 0.3 + k * 0.62, (j - 1.5) * 1.35), 0.66, 0.66, 0.58, 8, k === 1 ? C('#f4efe2') : C('#23252d')); };
  const sakura = (full) => (x, y, z) => { const s = 0.95 + r() * 0.8, g = jit(pick(G(['#f4a6c0', '#f7bfd0', '#ea8fb0', '#fbd5de'])), 0.06), a = r() * 6, tk = C('#5a4046'); b.cyl(x, y, z, 0.45 * s, 0.24 * s, 3.3 * s, 5, tk, 0, 0, false, Math.cos(a) * 0.5 * s, Math.sin(a) * 0.5 * s); b.blob(x + Math.cos(a) * 0.5 * s, y + 4.6 * s, z + Math.sin(a) * 0.5 * s, 2.7 * s, 1.9 * s, g, q && full ? 7 : 6, q && full ? 4 : 3, a); if (q) for (const [t, d, h, R] of full ? [[a + 2.2, 2, 3.7, 1.7], [a - 1.9, 1.8, 4, 1.5]] : []) b.blob(x + Math.cos(t) * d * s, y + h * s, z + Math.sin(t) * d * s, R * s, R * 0.8 * s, mulc(g, 0.94), 6, 3, t); return [2.9 * s, 5.5 * s]; };
  const bamboo = (x, y, z) => { for (let i = 0; i < 5; i++) { const u = x + (r() - 0.5) * 4, v = z + (r() - 0.5) * 4, h = 7 + r() * 5, g = jit(C('#7ba84a'), 0.12), dx = (r() - 0.5) * 2, dz = (r() - 0.5) * 2; b.cyl(u, y, v, 0.16, 0.1, h, 4, g, 0, 0, false, dx, dz); b.blob(u + dx * 0.9, y + h * 0.95, v + dz * 0.9, 1.3, 1, mulc(g, 0.85), 5, 3, i); } };
  const lantern = (x, y, z) => { const st = C('#a9a4a8'); b.cyl(x, y, z, 0.6, 0.5, 0.5, 6, st); b.cyl(x, y + 0.5, z, 0.2, 0.2, 1.1, 5, st, 0, 0, false); b.cyl(x, y + 1.6, z, 0.45, 0.45, 0.65, 6, C('#ffcf7a'), 1, 0, false); b.cyl(x, y + 2.25, z, 0.85, 0.12, 0.55, 6, mulc(st, 0.8)); };
  const adobe = (x, y, z, rot) => { const c = jit(pick(G(['#e9c78a', '#dcb271', '#f1d8a6'])), 0.05), w = 6 + r() * 4, h = 4 + r() * 3, dome = r() < 0.5; b.box(x, y - 1, z, w, h + 1, w, rot, c); b.box(x, y + h, z, w + 0.5, 0.45, w + 0.5, rot, mulc(c, 0.86)); if (dome) b.blob(x, y + h + 0.3, z, w * 0.36, w * 0.36, C(r() < 0.5 ? '#1c86a0' : '#f3e6c8'), 9, 5); else b.box(x + Math.cos(rot) * w * 0.7, y - 1, z + Math.sin(rot) * w * 0.7, w * 0.6, h * 0.65 + 1, w * 0.8, rot, mulc(c, 0.95)); };
  const ruin = (x, y, z, rot, sd) => { const Q = Lx(x, y, z, rot, sd), c = jit(C('#e4c184'), 0.05); for (let i = 0; i < 4; i++) { const h = i === 1 ? 2.4 : 6.5 + r() * 0.3, p = Q(0, -0.5, (i - 1.5) * 3.4); b.cyl(...p, 0.95, 0.85, 0.7, 8, c); b.cyl(p[0], p[1] + 0.7, p[2], 0.68, 0.58, h, 8, c, 0, 0, i === 1); if (i !== 1) b.cyl(p[0], p[1] + 0.7 + h, p[2], 0.6, 1, 0.6, 8, c); } b.box(...Q(0, 7.4, 3.4), 1.8, 0.9, 5.6, rot, mulc(c, 0.92)); };
  const obelisk = (x, y, z) => { const h = 9 + r() * 5, c = C('#e6c68c'); b.box(x, y - 0.6, z, 3, 1.4, 3, 0.785, c); b.cyl(x, y + 0.8, z, 1.25, 0.8, h, 4, c, 0, 0, false); b.cyl(x, y + 0.8 + h, z, 0.8, 0, 1.4, 4, C('#ffd23a'), 0.45, 0, false); };
  const ice = (x, y, z) => { const c = pick(G(['#8fdcf5', '#bdeefb', '#7fc4ee'])); for (let i = 0; i < 4; i++) { const h = 1.6 + r() * 3.4; b.cyl(x + (r() - 0.5) * 2.4, y - 0.4, z + (r() - 0.5) * 2.4, 0.35 + r() * 0.5, 0, h, 5, mulc(c, 0.8 + r() * 0.2), 0.45, r() * 6, false, (r() - 0.5) * 1.8, (r() - 0.5) * 1.8); } };
  const igloo = (x, y, z, rot, sd) => { const Q = Lx(x, y, z, rot, sd), w = C('#e2f1fa'); b.blob(x, y + 0.2, z, 3.4, 3.3, w, 10, 6, rot); b.box(...Q(-3.2, 0, 0), 2.6, 1.9, 2, rot, w); b.quad(Q(-4.55, 0.4, -0.6), Q(-4.55, 0.4, 0.6), Q(-4.55, 1.6, 0.5), Q(-4.55, 1.6, -0.5), C('#ffc46a'), 1); };
  const cabin = house;
  const mix = (...l) => (x, y, z, rot, sd) => { let t = r(); for (const [w, f] of l) { if (t < w) { const sh = f(x, y, z, rot, sd); return sh || f.sh || SH.get(f); } t -= w; } };
  const rk = (a, c) => (x, y, z) => { const k = a + r() * c; rockAt(x, y, z, k); return [k * 1.1, k]; };
  // [radius, height] of the shadow each thing throws
  const SH = new Map([[tree, [2.9, 6]], [palm, [2.8, 9]], [cactus, [0.9, 4.5]], [mesa, [10, 16]], [spike, [2.6, 8]], [deadTree, [0.8, 4]], [parasol, [1.7, 3]], [stand, [7, 9]], [tent, [3.4, 4.5]], [tyreStack, [1.8, 1.4]], [bamboo, [2.6, 8]], [lantern, [0.8, 2.6]], [adobe, [5, 6]], [ruin, [4, 7]], [obelisk, [1.6, 10]], [ice, [1.6, 2.5]], [igloo, [3.6, 3]], [cabin, [5.5, 6]], [house, [5.5, 6]]]);
  if (T === 'green') { S.near = mix([0.72, tree], [0.2, pine()], [0.08, rk(1, 2)]); S.far = mix([0.5, tree], [0.36, pine()], [0.14, house]); S.small = mix([0.4, tuft(['#5f9e3f', '#8fb63d'])], [0.28, bush(['#4f9a3c', '#6bae3e', '#3f8a44'])], [0.22, flowers(['#ffc21a', '#f4efe2', '#e86aa0', '#ff6a3a'])], [0.1, rk(0.4, 0.6)]); }
  if (T === 'coast') { S.near = mix([0.72, palm], [0.18, rk(1, 2.4)], [0.1, tree]); S.far = mix([0.4, palm], [0.3, house], [0.3, tree]); S.small = mix([0.34, tuft(['#8ea24e', '#a9b85a'])], [0.3, bush(['#6d8f45', '#8a9d4a'])], [0.12, parasol], [0.24, rk(0.4, 0.8)]); }
  if (T === 'canyon') { S.near = mix([0.45, cactus], [0.55, rk(1, 3)]); S.far = mix([0.5, mesa], [0.3, rk(2, 5)], [0.2, cactus]); S.small = mix([0.5, tuft(['#a8a05a', '#8f8a4a'])], [0.5, rk(0.4, 0.9)]); }
  if (T === 'alpine') { S.near = mix([0.8, pine(true)], [0.2, rk(1, 2.4)]); S.far = mix([0.85, pine(true)], [0.08, house], [0.07, rk(3, 5)]); S.small = mix([0.6, rk(0.4, 0.7)], [0.4, tuft(['#3a6a5a'])]); }
  if (T === 'volcano') { S.near = mix([0.4, spike], [0.2, deadTree], [0.18, crystal], [0.22, rk(1, 3)]); S.far = mix([0.75, spike], [0.25, rk(2, 5)]); S.small = mix([0.3, deadTree], [0.2, crystal], [0.5, rk(0.4, 0.9)]); }
  if (T === 'stadium') { S.near = mix([0.34, tree], [0.28, tyreStack], [0.2, tent], [0.18, bush(['#3f8a5a', '#2f7a4c'])]); S.far = mix([0.34, stand], [0.46, tree], [0.2, tent]); S.small = mix([0.6, tuft(['#3b8753', '#4c9a63'])], [0.4, bush(['#3f8a5a', '#2f7a4c'])]); }
  if (T === 'blossom') { S.near = mix([0.72, sakura(true)], [0.14, bamboo], [0.14, lantern]); S.far = mix([0.56, sakura(false)], [0.3, pine()], [0.14, bamboo]); S.small = mix([0.3, tuft(['#7fae5a', '#a5c86a'])], [0.32, flowers(['#f7bfd0', '#fff3ee', '#ea8fb0'])], [0.2, bush(['#e58fae', '#6d9c50', '#f4a6c0'])], [0.06, lantern], [0.12, rk(0.4, 0.6)]); }
  if (T === 'dunes') { S.near = mix([0.4, palm], [0.3, rk(1, 2.4)], [0.14, obelisk], [0.16, bush(['#9aa04a', '#b0aa58'])]); S.far = mix([0.3, palm], [0.26, adobe], [0.16, ruin], [0.28, rk(2, 5)]); S.small = mix([0.6, tuft(['#b9ab5c', '#a59a4e'])], [0.4, rk(0.4, 0.8)]); }
  if (T === 'aurora') { S.near = mix([0.7, pine(true)], [0.18, ice], [0.12, rk(1, 2.4)]); S.far = mix([0.8, pine(true)], [0.05, igloo], [0.06, cabin], [0.09, ice]); S.small = mix([0.4, ice], [0.35, rk(0.4, 0.7)], [0.25, tuft(['#3a6a7a'])]); }
  return S;
}

function plane(col, e) {
  const b = new Builder(e), R = [0, 70, 150, 260, 400, 640, 1040], n = 20, p = (a, d) => [Math.cos((a / n) * 6.28318) * d, 0, Math.sin((a / n) * 6.28318) * d];
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) b.quad(p(i, R[k]), p(i + 1, R[k]), p(i + 1, R[k + 1]), p(i, R[k + 1]), col);
  return b.build();
}

/** The showroom: a panelled wall, a polished floor you can see the car in, and a lit turntable. */
export function buildStudio() {
  const env = { dir: [0.4, 0.8, 0.5], amb: hex('#858b99'), key: hex('#fff2dc'), top: hex('#2a2e38'), mid: hex('#1a1c23'), hor: hex('#4a505e'), fog: hex('#15161b'), sunCol: [0, 0, 0], tint: [1, 1, 1], night: 0, dens: 0.017, studio: 1 };
  const C = hex, b = new Builder(env), Z = -7.5, HOT = C('#ff4b1f'), PAPER = C('#f4efe2');
  // everything on the wall is built twice, the second time upside down under the floor: that is its reflection
  const both = (q, c) => { b.quadG(...q, ...c); b.quadG(...q.map(([x, y, z]) => [x, -y - 0.02, z]), ...c); }, wall = (x0, x1, y0, y1, sk, c0, c1, dz = 0) => both([[x0 + y0 * sk, y0, Z + dz], [x1 + y0 * sk, y0, Z + dz], [x1 + y1 * sk, y1, Z + dz], [x0 + y1 * sk, y1, Z + dz]], [c0, c0, c1, c1]);
  for (let i = -11; i < 11; i++) { const x = i * 2.6, f = Math.exp(-((x + 1.3) ** 2) / 90), a = mulc(C('#3a404d'), 0.35 + f * 0.65), c = mulc(C('#1d2028'), 0.5 + f * 0.5); wall(x + 0.03, x + 2.57, 0, 1.5, 0.18, a, mixc(a, c, 0.45)); wall(x + 0.03, x + 2.57, 1.53, 9, 0.18, mixc(a, c, 0.5), c); }
  wall(-30, 30, -0.1, 9, 0, C('#0e0f13'), C('#0e0f13'), -0.05);
  for (const [x, w, c] of [[3.1, 0.75, HOT], [4.15, 0.28, PAPER], [-5.4, 0.28, PAPER], [-4.75, 0.75, HOT]]) wall(x, x + w, 0.32, 9, 0.18, mulc(c, 0.62), mulc(c, 0.16), 0.03);
  wall(-30, 30, 0.1, 0.2, 0, HOT, HOT, 0.06); wall(-30, 30, 0.2, 1.0, 0, C('#5e2c1f'), C('#2a2c35'), 0.02); // light line and its glow
  const box = (x, y, z, w, h, d, c, k = 1) => { const u = mulc(c, 0.5 * k), v = mulc(c, 0.95 * k), t = mulc(c, 1.25 * k); both([[x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d]], [u, u, v, v]); both([[x, y, z], [x, y, z + d], [x, y + h, z + d], [x, y + h, z]], [u, u, v, v]); both([[x + w, y, z], [x + w, y, z + d], [x + w, y + h, z + d], [x + w, y + h, z]], [u, u, v, v]); both([[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + d], [x, y + h, z + d]], [t, t, t, t]); };
  for (const x of [7, -10.2]) { box(x, 0.12, Z + 0.4, 2.8, 1.5, 0.9, C('#3d4350')); for (let i = 0; i < 5; i++) box(x + 0.12, 0.3 + i * 0.26, Z + 1.3, 2.56, 0.03, 0.03, C('#a3a9b5')); box(x - 0.06, 1.62, Z + 0.35, 2.92, 0.07, 1.0, C('#2c2f39')); } // tool chests
  const tyres = (x, z, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < 14; j++) { const a = (j / 14) * 6.28318, c = ((j + 1) / 14) * 6.28318, r = 0.44, y = i * 0.29, k = 0.5 + 0.5 * Math.max(0, Math.sin(a + 0.5)), K = mulc(C('#4a4d58'), k * 0.8); both([[x + Math.cos(a) * r, y + 0.02, z + Math.sin(a) * r], [x + Math.cos(c) * r, y + 0.02, z + Math.sin(c) * r], [x + Math.cos(c) * r, y + 0.27, z + Math.sin(c) * r], [x + Math.cos(a) * r, y + 0.27, z + Math.sin(a) * r]], [mulc(K, 0.6), mulc(K, 0.6), K, K]); if (i === n - 1) both([[x + Math.cos(a) * r, y + 0.27, z + Math.sin(a) * r], [x + Math.cos(c) * r, y + 0.27, z + Math.sin(c) * r], [x + Math.cos(c) * 0.24, y + 0.27, z + Math.sin(c) * 0.24], [x + Math.cos(a) * 0.24, y + 0.27, z + Math.sin(a) * 0.24]], [C('#3a3d47'), C('#3a3d47'), C('#23252c'), C('#23252c')]); } };
  tyres(6.1, Z + 1.1, 4); tyres(5.6, Z + 2.0, 2); tyres(-6.6, Z + 1.0, 3); tyres(-6.1, Z + 1.9, 5);
  const f = new Builder(env), n = 56, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r], ring = (r0, r1, y, c0, c1, every = 1) => { for (let i = 0; i < n; i++) { if (i % every) continue; const a = (i / n) * 6.28318, c = ((i + 1) / n) * 6.28318; f.quadG(P(a, r0, y), P(c, r0, y), P(c, r1, y), P(a, r1, y), c0, c0, c1, c1); } };
  const F = ['#4d5362', '#434855', '#2f333d', '#1e2027', '#14151a'].map(C); ring(0, 2.0, 0, F[0], F[0]); ring(2.0, 3.35, 0, F[0], F[1]); ring(3.47, 6, -0.01, F[1], F[2]); ring(6, 11, -0.01, F[2], F[3]); ring(11, 40, -0.01, F[3], F[4]);
  ring(3.35, 3.47, 0.004, C('#ffb49a'), HOT); ring(3.47, 4.1, 0, C('#7a3a28'), F[1]); ring(4.5, 4.62, 0, C('#747b8c'), C('#747b8c'), 2);
  const o = { env, wall: b.build(), floor: f.build() }; return o;
}
