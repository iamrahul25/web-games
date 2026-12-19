/* Knuckle Riot: the skeleton. A pose says where the hips, chest, hands and feet go; the arms and legs follow. KR.rig, KR.solve */
(() => {
  'use strict';
  const KR = globalThis.KR, { m3, add, sub, mad, mul, len, norm, clamp, lerp, smooth, cross } = KR;
  // name: where its numbers start, how many
  const SPEC = [['pel', 3], ['prot', 3], ['sp', 3], ['hd', 3], ['LH', 3], ['RH', 3], ['LF', 3], ['RF', 3], ['le', 1], ['re', 1], ['lk', 1], ['rk', 1], ['lp', 1], ['rp', 1], ['lt', 1], ['rt', 1], ['lb', 1], ['rb', 1], ['lo', 1], ['ro', 1], ['tum', 3]];
  const AT = {}; let N = 0; for (const [k, n] of SPEC) { AT[k] = N; N += n; }
  const B = { pel: 0, spn: 1, chs: 2, nck: 3, hed: 4, uaL: 5, faL: 6, hdL: 7, uaR: 8, faR: 9, hdR: 10, thL: 11, shL: 12, ftL: 13, thR: 14, shR: 15, ftR: 16, jsL: 17, jeL: 18, jsR: 19, jeR: 20, jhL: 21, jkL: 22, jhR: 23, jkR: 24, opL: 25, opR: 26 }, BONES = 27;

  /** Makes a pose: `o` laid over `base` (both may be partial objects; a pose is a flat list of numbers). */
  const pose = (o, base) => { const p = base ? Float32Array.from(base) : new Float32Array(N); for (const k in o) { const a = AT[k], v = o[k]; if (a === undefined) throw new Error('pose: ' + k); if (Array.isArray(v)) for (let i = 0; i < v.length; i++) p[a + i] = v[i]; else p[a] = v; } return p; };
  const mixPose = (a, b, t, out) => { for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; };
  /** The same pose seen in a mirror: left and right change places. */
  const flip = (p, out) => {
    const s3 = (k) => { const i = AT[k]; out[i] = p[i]; out[i + 1] = p[i + 1]; out[i + 2] = -p[i + 2]; }, r3 = (k) => { const i = AT[k]; out[i] = p[i]; out[i + 1] = -p[i + 1]; out[i + 2] = -p[i + 2]; };
    const sw3 = (k, l) => { const i = AT[k], j = AT[l]; for (let n = 0; n < 3; n++) { const s = n === 2 ? -1 : 1, v = p[i + n]; out[i + n] = p[j + n] * s; out[j + n] = v * s; } }, sw = (k, l, s = 1) => { const i = AT[k], j = AT[l], v = p[i]; out[i] = p[j] * s; out[j] = v * s; };
    s3('pel'); r3('prot'); r3('sp'); r3('hd'); r3('tum'); sw3('LH', 'RH'); sw3('LF', 'RF'); sw('le', 're'); sw('lk', 'rk', -1); sw('lp', 'rp'); sw('lt', 'rt'); sw('lb', 'rb'); sw('lo', 'ro'); return out;
  };

  /** Builds a skeleton from proportions: leg, arm and torso length, shoulder and hip width. */
  const rig = (o) => {
    const L = o.leg || 1, A = o.arm || 1, T = o.torso || 1, ank = .09 * (o.foot || 1), shin = .41 * L, thigh = .44 * L, sp = norm([0, -1, .14]), hipY = ank - (shin + thigh) * sp[1], up = .29 * A, fore = .27 * A, sw = o.sw || .2, hw = o.hw || .1, d = Math.SQRT1_2;
    const J = { hipY, ank, shin, thigh, up, fore, sw, hw, L, A, T, pel: [0, hipY + .06 * T, 0], spn: [-.005, hipY + .15 * T, 0], chs: [-.01, hipY + .3 * T, 0], nck: [-.015, hipY + .575 * T, 0], hed: [.005, hipY + .575 * T + .1 * (o.neck || 1), 0], shY: hipY + .52 * T, tall: 0 };
    J.tall = J.hed[1] + .22; J.legZ = (y) => hw + (hipY - y) * .14; const bind = [], set = (b, R, p) => { bind[b] = { R, p }; }, I = m3.id();
    set(B.pel, I, J.pel); set(B.spn, I, J.spn); set(B.chs, I, J.chs); set(B.nck, I, J.nck); set(B.hed, I, J.hed);
    // legs stand apart at rest, so the trousers do not grow together
    for (const s of [-1, 1]) {
      const c = s < 0 ? 'L' : 'R', sh = [-.01, J.shY, s * sw], dir = [0, -d, s * d], el = mad(sh, dir, up), wr = mad(el, dir, fore), F = m3.frame(dir, [-1, 0, 0]);
      J['sh' + c] = sh; J['el' + c] = el; J['wr' + c] = wr; set(B['ua' + c], F, sh); set(B['fa' + c], F, el); set(B['hd' + c], F, wr); set(B['op' + c], F, wr); set(B['js' + c], I, sh); set(B['je' + c], F, el);
      const hp = [0, hipY, s * hw], dn = [0, sp[1], s * sp[2]], kn = mad(hp, dn, thigh), an = mad(kn, dn, shin), G = m3.frame(dn, [1, 0, 0]); J['hp' + c] = hp; J['kn' + c] = kn; J['an' + c] = an; set(B['th' + c], G, hp); set(B['sh' + c], G, kn); set(B['ft' + c], I, an); set(B['jh' + c], m3.half(G, G), hp); set(B['jk' + c], G, kn);
    }
    return { J, bind };
  };

  const ik = (a, t, l1, l2, pole, stretch) => {
    const d = sub(t, a); let D = len(d); const reach = l1 + l2; let k = 1; if (D > reach * .998) { k = clamp(D / (reach * .998), 1, stretch); } l1 *= k; l2 *= k; D = clamp(D, Math.abs(l1 - l2) + .02, (l1 + l2) * .9985);
    const dir = norm(d); let p = mad(pole, dir, -(pole[0] * dir[0] + pole[1] * dir[1] + pole[2] * dir[2])); p = len(p) < 1e-3 ? [0, 1, 0] : norm(p); const c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), s = Math.sqrt(Math.max(0, 1 - c * c));
    const m = add(a, add(mul(dir, l1 * c), mul(p, l1 * s))), e = mad(a, dir, D); return { m, e, F1: m3.frame(sub(m, a), p), F2: m3.frame(sub(e, m), p) };
  };

  /**
   * Bones of a pose in the world. root: { x, y, z, yaw } (yaw in degrees, 0 faces +x), extra: springs added on top.
   * Returns [{ R, p }], one for each bone.
   */
  const solve = (rg, P, root, ex) => {
    const J = rg.J, O = new Array(BONES), g3 = (k) => { const i = AT[k]; return [P[i], P[i + 1], P[i + 2]]; }, g = (k) => P[AT[k]], e = ex || ZERO;
    const pel = g3('pel'), pr = g3('prot'), sp = g3('sp'), hd = g3('hd'), S = J.L;
    const pl = [pel[0] * S, J.pel[1] + pel[1] * S, pel[2] * S], pR = m3.euler(pr[0] + e.sp[0] * .25, pr[1], pr[2] + e.sp[2] * .2), hf = m3.euler((sp[0] + e.sp[0]) * .5, (sp[1] + e.sp[1]) * .5, (sp[2] + e.sp[2]) * .5);
    const sR = m3.mul(pR, hf), cR = m3.mul(sR, hf), sP = add(pl, m3.v(pR, sub(J.spn, J.pel))), cP = add(sP, m3.v(sR, sub(J.chs, J.spn))), hR = m3.euler(hd[0] + e.hd[0], hd[1] + e.hd[1], hd[2] + e.hd[2]), nR = m3.half(cR, hR), nP = add(cP, m3.v(cR, sub(J.nck, J.chs))), hP = add(nP, m3.v(nR, sub(J.hed, J.nck)));
    O[B.pel] = { R: pR, p: pl }; O[B.spn] = { R: sR, p: sP }; O[B.chs] = { R: cR, p: cP }; O[B.nck] = { R: nR, p: nP }; O[B.hed] = { R: hR, p: hP };
    const anchor = add(cP, m3.v(cR, [0, J.shY - J.chs[1], 0]));
    for (const s of [-1, 1]) {
      const c = s < 0 ? 'L' : 'R', l = s < 0 ? 'l' : 'r', H = add(anchor, mul(g3(c + 'H'), J.A)), lift = g(l + 'e') * Math.PI / 2; let sh = add(cP, m3.v(cR, sub(J['sh' + c], J.chs))); const to = sub(H, sh), q = clamp(len(to) / (J.up + J.fore)); sh = mad(sh, norm(to), .055 * q * q);
      const pole = m3.v(cR, [-.4, -Math.cos(lift), s * (Math.sin(lift) + .18)]), a = ik(sh, H, J.up, J.fore, pole, 1.14), w = m3.mul(m3.mul(a.F2, m3.ry(-s * g(l + 't') * KR.D)), m3.rx(s * g(l + 'b') * KR.D)), open = g(l + 'o') > .5;
      O[B['ua' + c]] = { R: a.F1, p: sh }; O[B['fa' + c]] = { R: a.F2, p: a.m }; O[B['hd' + c]] = { R: w, p: a.e, hide: open }; O[B['op' + c]] = { R: w, p: a.e, hide: !open }; O[B['js' + c]] = { R: m3.half(cR, m3.mul(a.F1, SHT[c])), p: sh }; O[B['je' + c]] = { R: m3.half(a.F1, a.F2), p: a.m };
      const hp = add(pl, m3.v(pR, sub(J['hp' + c], J.pel))), f = g3(c + 'F'), T = [f[0] * S, J.ank + (f[1] - .09) * S, f[2] * S], k = g(l + 'k') * KR.D, b = ik(hp, T, J.thigh, J.shin, [Math.cos(k), .55, Math.sin(k)], 1.06);
      const flat = m3.euler(g(l + 'p'), g(l + 'k'), 0), X = [b.F2[0], b.F2[1], b.F2[2]], Y = [-b.F2[3], -b.F2[4], -b.F2[5]], rel = m3.mul([...X, ...Y, ...cross(X, Y)], m3.rz(-g(l + 'p') * KR.D)), t = smooth((b.e[1] - J.ank - .05) / .25);
      let fR = flat; if (t > 0) { const y = norm([lerp(flat[3], rel[3], t), lerp(flat[4], rel[4], t), lerp(flat[5], rel[5], t)]), x0 = [lerp(flat[0], rel[0], t), lerp(flat[1], rel[1], t), lerp(flat[2], rel[2], t)], x = norm(mad(x0, y, -(x0[0] * y[0] + x0[1] * y[1] + x0[2] * y[2]))); fR = [...x, ...y, ...cross(x, y)]; }
      O[B['th' + c]] = { R: b.F1, p: hp }; O[B['sh' + c]] = { R: b.F2, p: b.m }; O[B['ft' + c]] = { R: fR, p: b.e }; O[B['jh' + c]] = { R: m3.half(m3.mul(pR, rg.bind[B['th' + c]].R), b.F1), p: hp }; O[B['jk' + c]] = { R: m3.half(b.F1, b.F2), p: b.m };
    }
    const tm = g3('tum'), G = m3.mul(m3.ry(-(root.yaw || 0) * KR.D), tm[0] || tm[1] || tm[2] ? m3.euler(tm[0], tm[1], tm[2]) : m3.id()), Y = m3.ry(-(root.yaw || 0) * KR.D), c0 = m3.v(Y, pl);
    for (const b of O) { const q = m3.v(G, sub(b.p, pl)); b.p = [q[0] + c0[0] + root.x, q[1] + c0[1] + root.y, q[2] + c0[2] + (root.z || 0)]; b.R = m3.mul(G, b.R); }
    return O;
  };
  const ZERO = { sp: [0, 0, 0], hd: [0, 0, 0] }, SHT = { L: m3.t(m3.frame([0, -Math.SQRT1_2, -Math.SQRT1_2], [-1, 0, 0])), R: m3.t(m3.frame([0, -Math.SQRT1_2, Math.SQRT1_2], [-1, 0, 0])) };

  /** Skinning matrices for the shader: three rows of four for each bone. */
  const skin = (rg, O, out) => {
    for (let i = 0; i < BONES; i++) {
      const a = O[i], b = rg.bind[i], k = a.hide ? 0 : 1, M = m3.mul(a.R, m3.t(b.R)), t = sub(a.p, mul(m3.v(M, b.p), k)), j = i * 12;
      for (let r = 0; r < 3; r++) { out[j + r * 4] = M[r] * k; out[j + r * 4 + 1] = M[3 + r] * k; out[j + r * 4 + 2] = M[6 + r] * k; out[j + r * 4 + 3] = t[r]; }
    }
    return out;
  };
  /** A point fixed to a bone, given where it is at rest. */
  const onBone = (rg, O, i, p) => add(O[i].p, m3.v(m3.mul(O[i].R, m3.t(rg.bind[i].R)), sub(p, rg.bind[i].p)));
  Object.assign(KR, { POSE_N: N, AT, B, BONES, pose, mixPose, flip, rig, solve, skin, onBone });
})();
