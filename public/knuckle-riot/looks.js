/* Knuckle Riot: what the four fighters and the crowd look like. KR.LOOKS, KR.buildBody, KR.buildCrowd */
(() => {
  'use strict';
  const KR = globalThis.KR, { B, Part, lerp, smooth, sub, add, mad, mul, norm, cross, m3, mix3, hex } = KR, d = Math.SQRT1_2;
  // surfaces: shine, metal, glow, skin
  const SKIN = [.42, 0, 0, 1], CLOTH = [.06, 0, 0, 0], SOFT = [.14, 0, 0, 0], LEATHER = [.55, 0, 0, 0], METAL = [.85, 1, 0, 0], GLOW = [0, 0, 1, 0], HAIR = [.5, 0, 0, 0];
  const bone = (n, s) => B[n + (s < 0 ? 'L' : 'R')], side = (s) => s < 0 ? 'L' : 'R';

  // ---------- anatomy, shared ----------
  const torso = (p, J, o) => {
    const y = (f) => J.hipY + f * J.T, w = J.sw / .2, g = o.bulk || 1, dp = o.depth || 1, cut = o.cut || 1, F = o.fem || 0, C = { b: B.chs }, A = { b: B.spn }, P = { b: B.pel };
    p.el([-.012, y(.40), 0], [.112 * dp, .175 * J.T, .15 * w], .03, C); p.el([0, y(.18), 0], [.092 * dp * (1 - F * .1), .14 * J.T, .118 * g * (1 - F * .14)], .06, A); p.el([-.004, y(.045), 0], [.108 * dp, .105 * J.T, .138 * (J.hw / .1)], .05, P);
    if (o.belly) p.el([.05 * o.belly, y(.17), 0], [.15 * o.belly, .17 * J.T, .18 * o.belly], .06, A);
    for (const s of [-1, 1]) {
      p.mus([-.055, y(.46), s * .12 * w], [-.03, y(.2), s * .085 * g], .05, .062 * w, .03, C, [1, 0, 0], 1.15); // back
      if (F) p.el([.060 * dp, y(.405), s * .060 * w], [.056, .064, .064], .035, C); else p.el([.070 * dp, y(.432), s * .078 * w], [.040 * g, .056 * J.T, .088 * w], .020 / cut, C, m3.euler(12, s * 24, s * -8)); // chest
      p.cone([-.045, y(.60), s * .02], [-.03, y(.53), s * .155 * w], .036 * g, .036 * g, .035, C); // neck to shoulder
      p.mus([.045, y(.515), s * .02], [.03, y(.535), s * .17 * w], .012, .012, .02, C); // collar bone
      if (!o.belly && !F) for (let i = 0; i < 3; i++) p.el([(.083 - i * .003) * dp * (1 - F * .06), y(.275 - i * .076), s * .031], [.016 * cut, .035 * J.T, .029], .013, A); // stomach
      p.mus([.03, y(.26), s * .105 * g * (1 - F * .12)], [.045, y(.07), s * .098 * (J.hw / .1)], .05, .026, .025, A); // sides
      p.el([-.055, y(-.005), s * .068 * (J.hw / .1)], [.078, .086, .076], .025, P); // seat
    }
    p.cone([-.02, y(.5), 0], [0, y(.675), 0], .056 * (o.neck || g), .05 * (o.neck || g), .03, { b: B.nck }); for (const s of [-1, 1]) p.mus([-.012, y(.69), s * .048], [.04, y(.53), s * .014], .013, .015, .015, { b: B.nck });
    p.mus([-.075 * dp, y(.5), 0], [-.1 * dp, y(.12), 0], .012, .008, .02, { b: B.spn, cut: true }); // line of the back
  };
  const arm = (p, J, s, o, part = 'all') => {
    const sh = J['sh' + side(s)], el = J['el' + side(s)], wr = J['wr' + side(s)], g = o.arms || 1, U = { b: bone('ua', s) }, A = { b: bone('fa', s) }, dir = norm(sub(el, sh)), out = [0, d, s * d], at = (a, t, x, q) => add(mad(mad(a, dir, t), out, q), [x, 0, 0]);
    if (part !== 'fore') {
      p.el(add(sh, [0, .002, s * .012]), [.058 * g, .066 * g, .058 * g], .025, U); p.mus(at(sh, -.02, 0, .025 * g), at(sh, J.up * .5, 0, .028 * g), .048 * g, .034 * g, .014, U, [1, 0, 0], 1.1); // shoulder
      p.cone(sh, el, .043 * g, .034 * g, .02, U); p.mus(at(sh, J.up * .3, .022 * g, 0), at(sh, J.up * .95, .016 * g, 0), .034 * g, .035 * g, .012, U); p.mus(at(sh, J.up * .22, -.024 * g, .008), at(sh, J.up * .92, -.018 * g, .004), .031 * g, .036 * g, .012, U); // biceps, triceps
    }
    if (part !== 'upper') { p.cone(el, wr, .036 * g, .026 * g, .015, A); p.mus(at(el, -.02, .012, .014 * g), at(el, J.fore * .68, .002, .006), .030 * g, .032 * g, .014, A); p.mus(at(el, -.005, -.012, -.01 * g), at(el, J.fore * .62, -.004, -.004), .028 * g, .030 * g, .014, A); }
  };
  const hand = (p, J, s, o, open) => {
    const wr = J['wr' + side(s)], k = o.hands || 1.12, b = { b: bone(open ? 'op' : 'hd', s), col: o.handCol, mat: o.handMat }, f = { b: b.b, col: o.fingCol || o.handCol, mat: o.fingMat || o.handMat }, D = [0, -d, s * d], O = [0, d, s * d], at = (a, x, q) => [wr[0] + x * k, wr[1] + (D[1] * a + O[1] * q) * k, wr[2] + (D[2] * a + O[2] * q) * k], M = [1, 0, 0, ...D, ...cross([1, 0, 0], D)];
    p.cone(at(-.03, 0, 0), at(.03, 0, 0), .027 * k, .03 * k, .012, b);
    if (open) {
      p.box(at(.052, -.002, 0), [.030 * k, .030 * k, .006 * k], .009 * k, .012, b, M);
      for (let i = 0; i < 4; i++) { const x = .032 - i * .0215, r = i === 3 ? .145 : i === 1 ? .178 : .17; p.cone(at(.085, x, .002), at(r * .72, x * 1.28, .006), .0108 * k, .0098 * k, .004, f); p.cone(at(r * .72, x * 1.28, .006), at(r, x * 1.42, -.008), .0098 * k, .0075 * k, .004, f); }
      p.cone(at(.02, .034, -.006), at(.085, .078, -.012), .0135 * k, .009 * k, .008, f); return;
    }
    p.box(at(.05, -.001, .001), [.028 * k, .032 * k, .010 * k], .012 * k, .012, b, M);
    for (let i = 0; i < 4; i++) { const x = .0335 - i * .0222, r = .0128 * (i === 3 ? .9 : 1) * k; p.cone(at(.084, x, .012), at(.094, x, -.018), r * 1.06, r, .0035, f); p.cone(at(.092, x, -.023), at(.052, x, -.033), r, r * .92, .0035, f); }
    p.cone(at(.028, .036, -.008), at(.066, .040, -.034), .0145 * k, .0125 * k, .006, f); p.cone(at(.066, .040, -.034), at(.083, .008, -.044), .0125 * k, .0105 * k, .004, f);
    if (o.knuckle) for (let i = 0; i < 4; i++) p.el(at(.094, .0335 - i * .0222, .016), [.011 * k, .011 * k, .011 * k], .002, { b: b.b, col: o.knuckle, mat: GLOW });
  };
  const leg = (p, J, s, o) => {
    const hp = J['hp' + side(s)], kn = J['kn' + side(s)], an = J['an' + side(s)], g = o.legs || 1, T = { b: bone('th', s) }, S = { b: bone('sh', s) }, z = hp[2];
    const zk = kn[2], za = an[2], t = (y) => z + (zk - z) * (hp[1] - y) / J.thigh;
    p.cone([0, hp[1] - .01, z], [.004, kn[1], zk], .082 * g, .049 * g, .03, T); p.mus([.034 * g, hp[1] - .02, z + s * .012], [.026, kn[1] + .045, zk + s * .008], .050 * g, .058 * g, .02, T); p.mus([.026 * g, hp[1] - .2, t(hp[1] - .2) - s * .035 * g], [.024, kn[1] + .03, zk - s * .026 * g], .030 * g, .028 * g, .012, T); p.mus([-.036 * g, hp[1] - .04, z], [-.022, kn[1] + .02, zk], .046 * g, .056 * g, .02, T); p.el([.034, kn[1] + .004, zk], [.026 * g, .036, .032 * g], .015, { b: bone('jk', s) });
    p.cone(kn, [0, an[1] + .03, za], .046 * g, .032 * g, .02, S); p.mus([-.026 * g, kn[1] - .01, zk], [-.014, kn[1] - J.shin * .62, (zk + za * 1.6) / 2.6 + s * .004], .042 * g, .047 * g, .015, S); p.mus([.018, kn[1] - .03, zk], [.012, an[1] + .05, za], .024 * g, .026 * g, .012, S);
  };
  const foot = (p, J, s, o) => {
    const an = J['an' + side(s)], z = an[2], k = o.feet || 1.06, b = { b: bone('ft', s), col: o.footCol, mat: o.footMat };
    if (o.bare) { p.cone([-.012, an[1] + .05, z], [-.022, .05, z], .034 * k, .036 * k, .02, b); p.cone([-.026, .036, z], [.1 * k, .022, z + s * .006], .036 * k, .026 * k, .03, b); p.mus([0, an[1] - .005, z], [.12 * k, .018, z], .024, .03 * k, .03, b); for (let i = 0; i < 5; i++) { const r = (i === 0 ? .0155 : .0115 - i * .0004) * k, q = (-.030 + i * .0158) * k; p.cone([(.112 - i * .008) * k, .017, z + s * q], [(.152 - i * .012) * k, r, z + s * q * 1.12], r, r * .92, .006, b); } return; }
    p.cone([-.004, an[1] + (o.boot ? .13 : .05), z], [-.01, .06, z], (o.boot ? .05 : .043) * k, .046 * k, .02, b); p.cone([-.034 * k, .046, z], [.09 * k, .040, z + s * .004], .044 * k, .040 * k, .03, b); p.el([.122 * k, .036, z + s * .004], [.050 * k, .036, .044 * k], .02, b); p.mus([0, an[1] + .02, z], [.11 * k, .046, z], .03, .034 * k, .025, b);
    p.box([.038 * k, .012, z + s * .003], [.11 * k, .004, .026 * k], .011, .004, { b: b.b, col: o.soleCol, mat: o.soleMat || CLOTH });
  };
  const head = (p, J, o) => {
    const Y = J.hed[1], k = o.hs || 1, b = { b: B.hed }, at = (x, y, z) => [J.hed[0] + x * k, Y + y * k, z * k], r = (a, c, e) => [a * k, c * k, e * k], jw = o.jaw || 1, F = o.fem || 0, lip = { b: B.hed, col: o.lip, mat: [.55, 0, 0, 1], thin: .0022 };
    p.el(at(-.004, .135, 0), r(.1, .096, .078), .02, b); p.el(at(.018, .085, 0), r(.076, .085, .066), .03, b); // skull
    for (const s of [-1, 1]) p.cone(at(.028, .045, s * .030 * jw), at(.062, .016, s * .012 * jw), .032 * k * jw, .024 * k * jw, .025, b);
    p.el(at(.080, .008, 0), r(.022, .020, .024 * jw), .018, b); // jaw, chin
    for (const s of [-1, 1]) {
      p.el(at(.064, .076, s * .042), r(.030, .020, .024), .018, b); p.mus(at(.086, .117, s * .008), at(.072, .121, s * .052), .013 * k, .010 * k, .012, b, [1, 0, 0], 1.15); // cheek, brow
      p.el(at(.094, .099, s * .031), r(.016, .0115, .0185), .010, { b: B.hed, cut: true }); // eye socket
      p.el(at(-.006, .090, s * .078), r(.020, .031, .010), .006, b, m3.euler(-10, s * 24, 0)); p.el(at(0, .092, s * .087), r(.010, .018, .006), .005, { b: B.hed, cut: true }); // ear
      p.el(at(.102, .062, s * .0095), r(.010, .0085, .0085), .006, b); // nostril
    }
    p.cone(at(.093, .110, 0), at(.112, .071, 0), (F ? .0085 : .0105) * k, (F ? .0105 : .0135) * k, .010, b); // nose
    p.el(at(.087, .0435, 0), r(.016, .0065, .026), .006, lip); p.el(at(.086, .0335, 0), r(.015, .0075, .022), .006, lip); p.mus(at(.101, .0385, -.024), at(.101, .0385, .024), .010 * k, .0022 * k, .003, { b: B.hed, cut: true });
  };
  const eyes = (J, o) => {
    const p = new Part(.0028, { col: [1, 1, 1], mat: SKIN, stiff: true }), Y = J.hed[1], k = o.hs || 1; for (const s of [-1, 1]) p.el([J.hed[0] + .0755 * k, Y + .0985 * k, s * .0315 * k], [.0175 * k, .0125 * k, .0185 * k], .001, { b: B.hed });
    p.paint = (P, x, y, z) => { const q = Math.hypot(y - Y - .0985 * k, Math.abs(z) - .0305 * k) / k; P.c = q < .0034 ? [.02, .02, .03] : q < .0078 ? o.iris : [.93, .92, .9]; P.m = [.9, 0, q >= .0034 && q < .0078 ? o.irisGlow || 0 : 0, 0]; if (y > Y + .1055 * k) P.c = [.05, .03, .03]; P.ao = 1; }; return p;
  };
  const brows = (p, J, o, c, th, ang) => { const Y = J.hed[1], k = o.hs || 1; for (const s of [-1, 1]) p.mus([J.hed[0] + .099 * k, Y + (.1185 - ang * .5) * k, s * .012 * k], [J.hed[0] + .079 * k, Y + (.1215 + ang) * k, s * .056 * k], .006 * k, .0062 * k * th, .004, { b: B.hed, col: c, mat: HAIR }, [1, 0, 0], 1.1); };
  /** Skin: warmer and darker in the creases. `more` paints on top. */
  const skinPaint = (base, more) => { const deep = [base[0] * .62, base[1] * .36, base[2] * .34]; return (P, x, y, z, n, near) => { if (near.b === B.hed) P.ao = lerp(P.ao, 1, .55); if (!near.col) P.c = mix3(base, deep, (1 - P.ao) * .62); if (more) more(P, x, y, z, n, near); }; };
  const folds = (a) => (x, y, z) => a * (Math.sin(y * 62 + x * 30 + Math.sin(z * 50) * 1.5) * .6 + Math.sin(y * 34 - x * 44 + z * 30) * .6);
  const set = (P, c, m) => { P.c = c.slice(); if (m) P.m = m.slice(); };
  const both = (p, J, o, f, ...a) => { for (const s of [-1, 1]) f(p, J, s, o, ...a); return p; };
  const hands = (J, o, h, c) => { const H = new Part(h, { col: c, mat: SKIN, stiff: true, sg: .005 }); for (const s of [-1, 1]) { hand(H, J, s, o, false); hand(H, J, s, o, true); } return H; };
  /** How far along the arm a point is, from the elbow (minus: above it). */
  const along = (J, y, z) => (J.elR[1] - y) * d + (Math.abs(z) - J.elR[2]) * d;

  const LOOKS = {
    // street karate: bare chest, inked arm, baggy trousers with flames, wrapped fists
    raze: {
      rig: { leg: 1.02, arm: 1.02, torso: 1.02, sw: .205, hw: .1 },
      tails: [{ bone: B.pel, at: (J) => [.105, J.hipY + .1, -.10], n: 8, len: .46, w: .03, col: '#ff6a1a', tip: '#ffd23e' }, { bone: B.pel, at: (J) => [.11, J.hipY + .1, -.085], n: 7, len: .38, w: .03, col: '#e8480f', tip: '#ffd23e' }, { bone: B.hed, at: (J) => [-.11, J.hed[1] + .145, -.012], n: 9, len: .52, w: .022, col: '#ff5a14', tip: '#ffc531' }, { bone: B.hed, at: (J) => [-.11, J.hed[1] + .145, .012], n: 8, len: .42, w: .022, col: '#e8480f', tip: '#ffc531' }],
      make: (J, q) => {
        const sk = hex('#d99a6c'), wrap = hex('#e9dfcb'), fire = hex('#ff6a1a'), o = { bulk: 1.02, cut: 1.15, arms: 1.1, legs: 1.04, hands: 1.2, jaw: 1.05, lip: hex('#b46a50'), iris: hex('#b85a12'), handCol: wrap, handMat: CLOTH, fingCol: sk, fingMat: SKIN, footCol: wrap, footMat: CLOTH, bare: true, feet: 1.1 };
        const body = new Part(q.body, { col: sk, mat: SKIN, paint: skinPaint(sk, (P, x, y, z, n, near) => { if (near.b !== B.uaR && near.b !== B.chs || z < .11 || y < J.hipY + .3 || y > J.shY + .05) return; if (Math.sin(y * 44 + Math.sin(x * 46 + z * 20) * 1.8) + Math.sin(x * 90 - z * 60) * .45 > .35) set(P, hex('#1c1620')); }) }); torso(body, J, o); both(body, J, o, arm, 'upper');
        const fa = both(new Part(q.body * .8, { col: wrap, mat: CLOTH, wrinkle: (x, y, z) => .0016 * Math.sin((y * -d + Math.abs(z) * d) * 420 + x * 60) }), J, o, arm, 'fore'); fa.paint = (P, x, y, z) => { const t = along(J, y, z); if (t < J.fore * .3) set(P, sk, SKIN); else if (t < J.fore * .36) set(P, fire); };
        const ft = both(new Part(q.hand * 1.2, { col: sk, mat: SKIN, stiff: true, above: .002 }), J, o, foot); ft.paint = (P, x, y) => { if (x > .085 || y > J.ank + .07) set(P, sk, SKIN); };
        const pants = new Part(q.cloth, { col: hex('#20202b'), mat: CLOTH, wrinkle: folds(.0045), bend: 1.2, sg: .03 }), y0 = J.hipY; pants.el([-.006, y0 + .05, 0], [.128, .115, .158], .04, { b: B.pel });
        for (const s of [-1, 1]) { pants.el([-.055, y0 - .01, s * .07], [.098, .1, .09], .04, { b: B.pel }); const K = J.knL[1], zk = s * J.legZ(K) * 1.03, za = s * J.legZ(J.ank + .1); pants.cone([.004, y0 - .03, s * J.hw * 1.04], [.012, K, zk], .100, .086, .05, { b: bone('th', s) }); pants.cone([.006, K, zk], [-.004, J.ank + .12, za], .086, .094, .05, { b: bone('sh', s) }); pants.cone([-.004, J.ank + .12, za], [0, J.ank + .07, za], .092, .052, .03, { b: bone('sh', s) }); }
        pants.paint = (P, x, y, z) => { const a = Math.atan2(z - Math.sign(z) * J.legZ(y), x), t = y - J.ank - .1, f = .1 + .07 * Math.sin(a * 5) + .035 * Math.sin(a * 11 + 1); if (t < f - .05) set(P, hex('#ffc531')); else if (t < f) set(P, fire); else if (t < f + .028) set(P, hex('#c22d0c')); P.c = mul(P.c, .7 + .3 * P.ao); };
        const belt = new Part(q.hand * 1.3, { col: fire, mat: CLOTH, stiff: true }); belt.band([0, y0 + .105, 0], [.130, .5, .152], .026, .01, { b: B.pel }); belt.box([.125, y0 + .1, -.085], [.012, .02, .02], .012, .01, { b: B.pel, col: hex('#ffb12b') }, m3.euler(0, -38, 0));
        const Y = J.hed[1], X = J.hed[0], hd = new Part(q.head, { col: sk, mat: SKIN, stiff: true, paint: skinPaint(sk, (P, x, y, z, n, near) => { if (near.col) return; if (y < Y + .05 && x > -.02) P.c = mix3(P.c, [.30, .2, .18], .22 * smooth((Y + .05 - y) / .04)); if (Math.abs(z - .05) < .0035 && y > Y + .05 && y < Y + .098 && x > .03) set(P, hex('#f0c2a2')); }) }); head(hd, J, o);
        const h1 = hex('#241a1c'), hair = new Part(q.hair, { col: h1, mat: HAIR, stiff: true }), C = Y + .14, R = KR.rng(5); brows(hair, J, o, h1, 1.25, .012);
        hair.el([X - .020, C + .010, 0], [.096, .092, .084], .02, { b: B.hed }); hair.el([X + .1, C - .066, 0], [.085, .075, .12], .01, { b: B.hed, cut: true }); hair.el([X + .01, C - .1, 0], [.085, .055, .1], .01, { b: B.hed, cut: true });
        for (const v of [[.5, 1, 0], [.35, 1, .45], [.35, 1, -.45], [.1, 1, .2], [.1, 1, -.25], [-.25, 1, .5], [-.25, 1, -.5], [-.35, 1, 0], [-.75, .8, .4], [-.75, .8, -.4], [-.85, .6, 0], [-.5, .5, .85], [-.5, .5, -.85], [.62, .72, .3], [.62, .72, -.3], [-.95, .15, .35], [-.95, .15, -.35]]) { const n = norm(v), a = [X - .016 + n[0] * .062, C + n[1] * .062, n[2] * .056], l = .075 + R() * .045 + (v[1] > .9 ? .03 : 0), m = mad(a, n, l * .55); hair.cone(a, m, .031, .021, .014, { b: B.hed }); hair.cone(m, add(mad(a, n, l), [-.028, .012, 0]), .021, .003, .01, { b: B.hed }); }
        hair.paint = (P, x, y, z, n, near) => { if (near.col) return; const t = smooth((Math.hypot(x - X + .016, y - C, z) - .115) / .06); P.c = mix3(h1, hex('#ff6f1c'), t); P.m = [.5, 0, t * .25, 0]; };
        const bd = new Part(q.hair, { col: hex('#ff5a14'), mat: CLOTH, stiff: true }); bd.band([X - .003, Y + .140, 0], [.1075, .3, .0865], .0135, .005, { b: B.hed }, m3.rz(.12)); bd.el([X - .108, Y + .148, 0], [.014, .018, .016], .01, { b: B.hed });
        return [body, fa, hands(J, o, q.hand, sk), ft, pants, belt, hd, eyes(J, o), hair, bd];
      },
    },
    // high kicks: a dark suit with light in the seams, white boots, a long ponytail
    zari: {
      rig: { leg: 1.04, arm: .95, torso: .92, sw: .168, hw: .092 },
      tails: [{ bone: B.hed, at: (J) => [-.125, J.hed[1] + .210, 0], n: 12, len: .74, w: .046, col: '#2b1440', tip: '#37e0ff', round: 1 }, { bone: B.pel, at: (J) => [-.10, J.hipY + .1, .03], n: 7, len: .4, w: .035, col: '#f2c230', tip: '#fff0b0' }],
      make: (J, q) => {
        const sk = hex('#a9694a'), suit = hex('#2c1d4d'), cy = hex('#2fd6ff'), yl = hex('#f2c230'), white = hex('#d9d4c8'), SEAM = [0, 0, .38, 0], o = { bulk: .86, depth: .88, fem: 1, arms: .78, legs: .93, hands: 1.02, neck: .78, jaw: .84, lip: hex('#8c3b3c'), iris: cy, irisGlow: .3, handCol: suit, handMat: LEATHER, fingCol: sk, fingMat: SKIN, footCol: white, footMat: LEATHER, soleCol: cy, soleMat: GLOW, feet: 1, boot: true };
        const sb = skinPaint(sk), body = new Part(q.body, { col: sk, mat: SKIN }); torso(body, J, o); both(body, J, o, arm, 'upper');
        body.paint = (P, x, y, z, n, near) => { const a = Math.abs(z), front = .052 + (J.shY - y) * .16; if (near.b !== B.uaL && near.b !== B.uaR && y < J.shY - .005 && a < J.sw * .86) { const e = Math.abs(a - front) < .0075 && x > 0; set(P, e ? cy : x > 0 && a < front ? hex('#3a2866') : suit, e ? SEAM : [.3, 0, 0, 0]); P.c = mul(P.c, .72 + .28 * P.ao); } else sb(P, x, y, z, n, near); };
        const fa = both(new Part(q.body * .8, { col: sk, mat: SKIN }), J, o, arm, 'fore'); fa.paint = (P, x, y, z, n, near) => { const t = along(J, y, z); if (t > J.fore * .48) set(P, suit, LEATHER); else if (t > J.fore * .42) set(P, cy, SEAM); else sb(P, x, y, z, n, near); };
        const legs = new Part(q.body, { col: suit, mat: [.3, 0, 0, 0] }); legs.el([-.004, J.hipY + .05, 0], [.104, .1, .136], .05, { b: B.pel }); for (const s of [-1, 1]) { legs.el([-.052, J.hipY - .002, s * .064], [.082, .090, .078], .03, { b: B.pel }); leg(legs, J, s, o); }
        legs.paint = (P, x, y, z) => { if (y < J.knL[1] - .10) set(P, white, LEATHER); else if (y < J.knL[1] - .085) set(P, yl, LEATHER); else if (Math.abs(z) - J.legZ(y) > .02 && Math.abs(x - .01) < .011) set(P, cy, SEAM); P.c = mul(P.c, .7 + .3 * P.ao); };
        const ft = both(new Part(q.hand * 1.2, { col: white, mat: LEATHER, stiff: true, above: 0 }), J, o, foot);
        const sash = new Part(q.hand * 1.3, { col: yl, mat: CLOTH, stiff: true }); sash.band([0, J.hipY + .095, 0], [.116, .5, .139], .022, .01, { b: B.pel }, m3.rx(.12)); sash.el([-.108, J.hipY + .1, .03], [.02, .028, .03], .01, { b: B.pel });
        const Y = J.hed[1], X = J.hed[0], hd = new Part(q.head * .92, { col: sk, mat: SKIN, stiff: true, paint: skinPaint(sk, (P, x, y, z, n, near) => { if (!near.col && Math.abs(y - (Y + .076 + (Math.abs(z) - .04) * .3)) < .004 && Math.abs(z) > .034 && Math.abs(z) < .062 && x > .03) set(P, cy, [0, 0, .5, 0]); }) }); head(hd, J, o);
        const h1 = hex('#2b1440'), hair = new Part(q.hair, { col: h1, mat: HAIR, stiff: true }), C = Y + .14, b = { b: B.hed }; brows(hair, J, o, h1, .8, .011);
        hair.el([X - .016, C + .006, 0], [.101, .100, .087], .02, b); hair.el([X + .1, C - .062, 0], [.080, .078, .12], .012, { b: B.hed, cut: true }); hair.el([X, C - .115, 0], [.1, .062, .1], .012, { b: B.hed, cut: true });
        hair.cone([X - .085, C + .04, 0], [X - .118, C + .066, 0], .04, .03, .02, b); hair.band([X - .122, C + .068, 0], [.036, .05, .036], .011, .004, { b: B.hed, col: cy, mat: [0, 0, .8, 0] }, m3.rz(.95));
        for (const [a, e] of [[-.03, .02], [0, -.015], [.03, -.05]]) { const z1 = .048 + a * .5; hair.cone([X + .055, C + .062, a], [X + .098, C + .030, z1], .024, .017, .016, b); hair.cone([X + .098, C + .030, z1], [X + .088, C - .03 + e * .4, .06 + a * .3], .016, .003, .012, b); }
        for (const s of [-1, 1]) hair.cone([X + .022, C - .005, s * .081], [X + .03, C - .085, s * .081], .012, .003, .01, b);
        hair.paint = (P, x, y, z, n, near) => { if (!near.col && z > .03 && x > X + .06) P.c = mix3(h1, cy, smooth((C + .04 - y) / .06) * .9); };
        return [body, fa, hands(J, o, q.hand * .92, sk), legs, ft, sash, hd, eyes(J, o), hair];
      },
    },
    // a giant of a wrestler: green singlet, champion belt, top knot and a braided beard
    mammoth: {
      rig: { leg: 1.07, arm: 1.22, torso: 1.28, sw: .305, hw: .135, foot: 1.1, neck: .82 },
      tails: [{ bone: B.hed, at: (J) => [-.10, J.hed[1] + .225, 0], n: 7, len: .34, w: .05, col: '#7a3214', tip: '#c9722c', round: 1 }, { bone: B.hed, at: (J) => [.10, J.hed[1] - .055, 0], n: 5, len: .2, w: .048, col: '#8a3a16', tip: '#d8893c', round: 1 }],
      make: (J, q) => {
        const sk = hex('#c98a66'), gr = hex('#1f6b4a'), gd = hex('#e8b33a'), br = hex('#4a2c1c'), o = { bulk: 1.52, depth: 1.5, cut: .8, arms: 1.86, legs: 1.54, hands: 1.72, belly: 1.16, neck: 1.55, jaw: 1.25, hs: 1.1, lip: hex('#9c5544'), iris: hex('#6b8a3a'), handCol: br, handMat: LEATHER, fingCol: sk, fingMat: SKIN, footCol: br, footMat: LEATHER, soleCol: hex('#1c1512'), feet: 1.36, boot: true };
        const sb = skinPaint(sk), body = new Part(q.body * 1.12, { col: sk, mat: SKIN, sg: .024, bend: 1.5 }); torso(body, J, o); both(body, J, o, arm, 'upper');
        body.paint = (P, x, y, z, n, near) => { const ua = near.b === B.uaL || near.b === B.uaR, strap = Math.abs(Math.abs(z) - (.085 + (J.shY - y) * .10)) < .036, top = J.hipY + .2 + Math.abs(z) * .25; if (!ua && near.b !== B.nck && (strap || y < top)) { set(P, !strap && y > top - .028 ? gd : gr, SOFT); P.c = mul(P.c, .7 + .3 * P.ao); return; } sb(P, x, y, z, n, near); if (near.b === B.uaR && Math.sin((y * -d + z * d) * 70) > .55) P.c = mul(hex('#2b4a5e'), .8 + .2 * P.ao); };
        const fa = both(new Part(q.body, { col: sk, mat: SKIN, bend: 1.5, paint: sb }), J, o, arm, 'fore'); for (const s of [-1, 1]) { const w = J['wr' + side(s)], D = [0, -d, s * d]; for (const [t, r, g] of [[-.15, .086], [-.10, .080, 1], [-.05, .074]]) fa.band(mad(w, D, t), [r, .4, r], .020, .006, { b: bone('fa', s), col: g ? gd : br, mat: g ? METAL : LEATHER }, m3.frame(D, [1, 0, 0])); }
        const legs = new Part(q.body * 1.1, { col: gr, mat: SOFT, bend: 1.4 }); legs.el([0, J.hipY + .05, 0], [.17, .13, .2], .06, { b: B.pel }); for (const s of [-1, 1]) { legs.el([-.07, J.hipY - .01, s * .09], [.11, .12, .11], .03, { b: B.pel }); leg(legs, J, s, o); }
        legs.paint = (P, x, y) => { const K = J.knL[1]; if (y < K - .09) set(P, Math.abs(Math.sin(y * 70)) > .93 && x > .03 ? gd : br, LEATHER); else if (y < K - .065) set(P, gd, LEATHER); else if (y < K + .17) set(P, sk, SKIN); else if (y < K + .195) set(P, gd); P.c = mul(P.c, .68 + .32 * P.ao); };
        const ft = both(new Part(q.hand * 1.5, { col: br, mat: LEATHER, stiff: true, above: 0 }), J, o, foot), by = J.hipY + .115;
        const belt = new Part(q.hand * 1.4, { col: hex('#33201a'), mat: LEATHER, stiff: true }); belt.band([.034, by, 0], [.222, .6, .240], .045, .01, { b: B.pel }); belt.el([.254, by, 0], [.022, .075, .098], .004, { b: B.pel, col: gd, mat: METAL }); belt.el([.272, by, 0], [.016, .042, .052], .004, { b: B.pel, col: hex('#b7281c'), mat: LEATHER }); for (const s of [-1, 1]) belt.el([.196, by, s * .155], [.02, .045, .04], .004, { b: B.pel, col: gd, mat: METAL }, m3.euler(0, s * 42, 0));
        const Y = J.hed[1], X = J.hed[0], hd = new Part(q.head * 1.05, { col: sk, mat: SKIN, stiff: true, paint: skinPaint(sk, (P, x, y, z, n, near) => { if (!near.col && Math.abs(y - Y - .105) < .012 && x > .03 && Math.abs(z) < .08) P.c = mix3(P.c, hex('#1d2f3a'), .85); }) }); head(hd, J, o);
        const h1 = hex('#8a3a16'), hair = new Part(q.hair * 1.1, { col: h1, mat: HAIR, stiff: true }), b = { b: B.hed }; brows(hair, J, o, h1, 2, .012);
        hair.el([X - .03, Y + .205, 0], [.085, .050, .042], .02, b); hair.el([X - .088, Y + .22, 0], [.03, .032, .032], .012, b); // top knot
        for (const s of [-1, 1]) { hair.cone([X + .03, Y + .09, s * .080], [X + .045, Y + .03, s * .070], .012, .03, .02, b); hair.cone([X + .045, Y + .03, s * .066], [X + .085, Y - .02, s * .03], .034, .038, .025, b); hair.cone([X + .106, Y + .058, s * .012], [X + .098, Y + .030, s * .05], .011, .006, .008, b); hair.cone([X + .07, Y - .01, s * .048], [X + .075, Y - .075, s * .04], .03, .010, .014, b); }
        hair.cone([X + .088, Y - .01, 0], [X + .100, Y - .055, 0], .042, .030, .02, b); hair.el([X + .104, Y + .041, 0], [.028, .012, .028], .006, { b: B.hed, cut: true }); hair.band([X + .100, Y - .052, 0], [.034, .05, .034], .010, .003, { b: B.hed, col: gd, mat: METAL });
        hair.paint = (P, x, y, z, n, near) => { if (!near.col) P.c = mul(mix3(h1, hex('#c9722c'), (.5 + .5 * Math.sin(y * 190 + z * 120 + x * 60)) * .4), .6 + .4 * P.ao); };
        return [body, fa, hands(J, o, q.hand * 1.25, sk), legs, ft, belt, hd, eyes(J, o), hair];
      },
    },
    // a boxer rebuilt with steel arms: armoured vest, glowing visor, a crest of white hair
    piston: {
      rig: { leg: 1.07, arm: 1.07, torso: 1.04, sw: .225, hw: .1, foot: 1.05 }, tails: [],
      make: (J, q) => {
        const sk = hex('#8a573c'), st = hex('#8f9aa6'), dk = hex('#23282f'), tl = hex('#1fe0a0'), pale = hex('#d8dde2'), DARK = [.4, .5, 0, 0], o = { bulk: 1.1, depth: 1.1, cut: 1.1, arms: 1.22, legs: 1.1, hands: 1.62, neck: 1.2, jaw: 1.15, lip: hex('#6f3f34'), handCol: dk, handMat: [.7, .6, 0, 0], fingCol: st, fingMat: METAL, knuckle: tl, footCol: dk, footMat: LEATHER, soleCol: tl, soleMat: GLOW, feet: 1.16, boot: true };
        const sb = skinPaint(sk), glow = (P) => set(P, tl, GLOW), body = new Part(q.body, { col: sk, mat: SKIN }); torso(body, J, o); arm(body, J, -1, o, 'upper');
        body.paint = (P, x, y, z, n, near) => { const f = (y - J.hipY) / J.T; if (near.b === B.nck && y > J.nck[1] + .02 || near.b === B.uaL) return sb(P, x, y, z, n, near); set(P, f > .33 ? pale : dk, f > .33 ? [.5, .25, 0, 0] : [.25, 0, 0, 0]); P.c = mul(P.c, .62 + .38 * P.ao); if (Math.abs(f - .33 - Math.abs(z) * .5) < .011 || Math.abs(z) < .005 && x > 0 && f > .33) glow(P); };
        const pl = new Part(q.hand * 1.35, { col: st, mat: METAL, sg: .006 }); arm(pl, J, 1, { ...o, arms: 1.12 }, 'upper'); both(pl, J, o, arm, 'fore');
        pl.paint = (P, x, y, z, n) => { const s = Math.sign(z), r = along(J, y, z), u = r + J.up; P.c = mul(st, .55 + .45 * P.ao); if (Math.abs(r) < .022 || z > 0 && (Math.abs(u - .065) < .006 || Math.abs(u - J.up * .62) < .005)) set(P, dk, DARK); if (Math.abs(r - .05) < .007 || Math.abs(r - J.fore * .78) < .006 || r > .06 && r < J.fore * .74 && Math.abs(x - .004) < .007 && n[1] * d + n[2] * s * d > .2) glow(P); };
        for (const s of [-1, 1]) { const w = J['wr' + side(s)], D = [0, -d, s * d], O = [0, d, s * d], F = { b: bone('fa', s), col: st, mat: METAL }; pl.box(mad(mad(w, D, -.12), O, .052), [.026, .07, .012], .010, .006, { b: F.b, col: dk, mat: [.7, .6, 0, 0] }, m3.frame(D, [1, 0, 0])); for (const x of [-.02, .02]) pl.cone(add(mad(mad(w, D, -.2), O, .062), [x, 0, 0]), add(mad(mad(w, D, -.28), O, .072), [x, 0, 0]), .015, .012, .004, F); }
        const pants = new Part(q.cloth, { col: hex('#2d3540'), mat: CLOTH, wrinkle: folds(.0032), bend: 1.15, sg: .026 }), y0 = J.hipY; pants.el([-.004, y0 + .05, 0], [.128, .112, .156], .04, { b: B.pel });
        for (const s of [-1, 1]) { pants.el([-.055, y0 - .01, s * .07], [.092, .098, .086], .04, { b: B.pel }); const K = J.knL[1], zk = s * J.legZ(K); pants.cone([.004, y0 - .03, s * J.hw * 1.04], [.01, K, zk], .100, .07, .04, { b: bone('th', s) }); pants.cone([.006, K, zk], [-.004, J.ank + .12, s * J.legZ(J.ank + .1)], .07, .062, .04, { b: bone('sh', s) }); pants.el([.052, K + .01, zk], [.034, .062, .052], .006, { b: bone('jk', s), col: st, mat: METAL }); pants.box([0, y0 - .17, s * (J.legZ(y0 - .17) + .090)], [.045, .055, .006], .012, .01, { b: bone('th', s) }); }
        pants.paint = (P, x, y, z, n, near) => { P.c = mul(P.c, .66 + .34 * P.ao); if (!near.col && Math.abs(y - y0 + .02 - x * .3) < .006 && Math.abs(z) > .05) glow(P); };
        const belt = new Part(q.hand * 1.3, { col: dk, mat: LEATHER, stiff: true }); belt.band([0, y0 + .115, 0], [.135, .5, .156], .024, .01, { b: B.pel }); belt.box([.136, y0 + .115, 0], [.004, .020, .030], .008, .003, { b: B.pel, col: tl, mat: GLOW });
        const ft = both(new Part(q.hand * 1.3, { col: dk, mat: LEATHER, stiff: true, above: 0 }), J, o, foot), Y = J.hed[1], X = J.hed[0], b = { b: B.hed };
        const hd = new Part(q.head, { col: sk, mat: SKIN, stiff: true, paint: skinPaint(sk, (P, x, y, z) => { if (z > .012 && y < Y + .072 && x > -.02 && y > Y - .04) { P.c = mul(st, .6 + .4 * P.ao); P.m = METAL.slice(); if (Math.abs(z - .015) < .003) glow(P); } }) }); head(hd, J, o);
        const vis = new Part(.0055, { col: dk, mat: [.9, .5, 0, 0], stiff: true }); vis.band([X + .002, Y + .101, 0], [.1105, .3, .0835], .019, .004, b); vis.el([X - .07, Y + .1, 0], [.08, .06, .11], .006, { b: B.hed, cut: true }); for (const s of [-1, 1]) vis.el([X - .004, Y + .098, s * .085], [.026, .026, .012], .003, { b: B.hed, col: st, mat: METAL }); vis.paint = (P, x, y) => { if (Math.abs(y - Y - .101) < .0085 && x > X + .03) glow(P); };
        const h1 = hex('#e9edf0'), hair = new Part(q.hair, { col: h1, mat: HAIR, stiff: true }); for (let i = 0; i < 8; i++) { const t = i / 7, a = lerp(.9, -1.35, t), n = [Math.sin(a), Math.cos(a), 0], c = [X - .004 + n[0] * .088, Y + .135 + n[1] * .084, 0]; hair.cone(c, add(mad(c, n, .05 + .02 * Math.sin(t * 3.1)), [-.018, 0, 0]), .019, .009, .012, b); }
        hair.paint = (P, x, y) => { P.c = mix3(hex('#1fae84'), h1, smooth((Math.hypot(x - X, y - Y - .135) - .09) / .05)); };
        const cap = new Part(q.hair, { col: hex('#2b1c17'), mat: CLOTH, stiff: true }); cap.el([X - .006, Y + .138, 0], [.1012, .0968, .0795], .01, b); cap.el([X + .1, Y + .07, 0], [.075, .085, .12], .006, { b: B.hed, cut: true }); cap.el([X, Y + .03, 0], [.1, .05, .1], .006, { b: B.hed, cut: true });
        return [body, pl, hands(J, o, q.hand * 1.2, dk), pants, belt, ft, hd, vis, cap, hair];
      },
    },
  };

  /** Sculpts a fighter. fine 1 is full detail, more is coarser. `step` is awaited between parts, so the page can breathe. */
  const buildBody = async (id, fine = 1, step = async () => {}) => {
    const L = LOOKS[id], rg = KR.rig(L.rig), q = { body: .0115 * fine, hand: .0062 * fine, head: .0052 * fine, cloth: .014 * fine, hair: .0065 * fine }, out = KR.meshOut(); for (const p of L.make(rg.J, q)) { KR.meshPart(p, rg, out); await step(); }
    return { rig: rg, mesh: KR.pack(out), tails: L.tails.map((t) => ({ ...t, at: t.at(rg.J) })) };
  };
  /** Onlookers, three ways to cheer. Black marks skin: the stage colours it. */
  const buildCrowd = (k) => {
    const p = new Part(.027, { col: [1, 1, 1], mat: CLOTH, stiff: true }), o = { b: 0 }, sk = { b: 0, col: [0, 0, 0] }, pt = { b: 0, col: [.12, .12, .16] }, out = KR.meshOut(), L = [[[.06, 1.75, -.2], [.06, 2.02, -.16]], [[.2, 1.3, -.22], [.3, 1.55, -.1]], [[.1, 1.6, -.3], [.12, 1.88, -.34]]][k], R = [[[.06, 1.75, .2], [.06, 2, .16]], [[.2, 1.28, .22], [.34, 1.52, .1]], [[.12, 1.15, .28], [.2, 1.3, .1]]][k];
    p.cone([0, .95, 0], [0, 1.38, 0], .14, .17, .05, o); for (const s of [-.08, .08]) p.cone([0, .9, s], [0, .08, s * 1.2], .09, .06, .03, pt); p.el([0, 1.66, 0], [.1, .125, .09], .02, sk); p.cone([0, 1.45, 0], [0, 1.6, 0], .05, .05, .02, sk);
    for (const [a, s] of [[L, -1], [R, 1]]) { p.cone([0, 1.42, s * .19], a[0], .058, .045, .03, o); p.cone(a[0], a[1], .042, .045, .02, sk); } KR.meshPart(p, KR.rig({}), out); return KR.pack(out);
  };
  Object.assign(KR, { LOOKS, buildBody, buildCrowd });
})();
