// Every undead model, built from blended shapes. Each returns {parts, j(oints), scale, goo, rig}.
// Models face +Z. Part origins sit on their joint; arms and legs hang along -Y.
import { Kit } from './geo.js';
import { blob, ell, cap, rbx, cut } from './sdf.js';

const BONE = 0xf3ead2, MEAT = 0x9c2f4f, DARK = 0x231528;

function face(k, o, h) {
  const { skin, eye = 0xfff6cf, big = 1 } = o;
  const prims = [ell(0, 0.24, -0.01, 0.142, 0.155, 0.155), ell(0, 0.12, 0.03, 0.108, 0.1, 0.11), cap(0, -0.06, -0.02, 0, 0.1, 0, 0.066),
    cap(-0.075, 0.272, 0.118, 0.075, 0.262, 0.118, 0.03), ell(-0.142, 0.21, -0.005, 0.022, 0.05, 0.035), ell(0.142, 0.21, -0.005, 0.022, 0.05, 0.035),
    cut(ell(-0.06, 0.212, 0.15, 0.046, 0.042, 0.05)), cut(ell(0.06, 0.212, 0.15, 0.046, 0.042, 0.05))];
  if (!o.noNose) prims.push(ell(0, 0.18, 0.152, 0.024, 0.036, 0.034));
  if (!o.mask) prims.push(cut(ell(0, 0.088, 0.14, 0.072, 0.036 * (o.gape || 1), 0.06)));
  k.add(blob(prims, { k: 0.05, h }), skin);
  const e1 = 0.043 * big, e2 = 0.036 * big;
  k.ball(e1, eye, { x: -0.06, y: 0.212, z: 0.122 }, 12); k.ball(e2, eye, { x: 0.06, y: 0.212, z: 0.124 }, 12);
  k.ball(0.015, o.pupil || DARK, { x: -0.057, y: 0.208, z: 0.122 + e1 - 0.005 }, 8); k.ball(0.013, o.pupil || DARK, { x: 0.054, y: 0.216, z: 0.124 + e2 - 0.005 }, 8);
  if (!o.mask) {
    k.ball(0.07, DARK, { y: 0.092, z: 0.085, sy: 0.62 * (o.gape || 1) }, 10);
    const g = o.gape || 1;
    for (const [x, u] of [[-0.045, 1], [-0.018, 1], [0.03, 1], [-0.03, 0], [0.006, 0], [0.042, 0]]) k.box(0.02, 0.026, 0.018, BONE, { x, y: u ? 0.112 + 0.012 * (g - 1) : 0.07 - 0.02 * (g - 1), z: 0.132 - Math.abs(x) * 0.3, rz: x * 3 });
  }
}

function hair(k, style, c, h) {
  const a = (p, o) => k.add(blob(p, { k: 0.04, h, ...o }), c);
  if (style === 'short') a([ell(0, 0.285, -0.035, 0.15, 0.135, 0.15), cut(ell(0, 0.18, 0.14, 0.2, 0.12, 0.13)), cap(-0.06, 0.4, 0.04, -0.1, 0.44, 0.07, 0.03, 0.012), cap(0.03, 0.41, 0.03, 0.05, 0.46, 0.06, 0.03, 0.01)]);
  if (style === 'long') a([ell(0, 0.29, -0.03, 0.158, 0.145, 0.155), cut(ell(0, 0.17, 0.16, 0.13, 0.15, 0.14)), cap(-0.13, 0.25, -0.04, -0.15, 0.0, -0.03, 0.05, 0.02), cap(0.13, 0.25, -0.04, 0.16, 0.04, -0.03, 0.05, 0.018), cap(0, 0.25, -0.12, 0.02, -0.06, -0.14, 0.09, 0.05)]);
  if (style === 'bun') { a([ell(0, 0.285, -0.035, 0.152, 0.138, 0.15), cut(ell(0, 0.18, 0.15, 0.18, 0.13, 0.13))]); k.ball(0.075, c, { y: 0.44, z: -0.07 }); }
  if (style === 'mohawk') for (let i = 0; i < 6; i++) k.cone(0.035, 0.14, c, { y: 0.42 - Math.abs(i - 1.5) * 0.02, z: 0.09 - i * 0.05, rx: 0.5 - i * 0.28, sx: 0.6 }, 6);
  if (style === 'patchy') a([ell(-0.09, 0.35, -0.04, 0.07, 0.06, 0.08), ell(0.1, 0.31, -0.07, 0.06, 0.08, 0.08), cap(-0.08, 0.38, 0, -0.14, 0.46, 0.02, 0.02, 0.006), cap(-0.06, 0.4, -0.04, -0.06, 0.48, -0.06, 0.02, 0.006), cap(0.1, 0.37, -0.06, 0.16, 0.43, -0.05, 0.02, 0.006)]);
  if (style === 'afro') a([ell(0, 0.34, -0.05, 0.22, 0.2, 0.2), ell(-0.15, 0.27, -0.04, 0.12, 0.12, 0.13), ell(0.15, 0.27, -0.04, 0.12, 0.12, 0.13), cut(ell(0, 0.17, 0.17, 0.15, 0.13, 0.14))]);
  if (style === 'beard') a([ell(0, 0.05, 0.07, 0.1, 0.09, 0.08), cap(-0.12, 0.16, 0.03, -0.05, 0.03, 0.1, 0.035), cap(0.12, 0.16, 0.03, 0.05, 0.03, 0.1, 0.035), cap(0, 0.02, 0.1, 0.01, -0.09, 0.11, 0.06, 0.02), cut(ell(0, 0.1, 0.17, 0.055, 0.025, 0.05))]);
}

const hats = {
  cap: (k, c, c2 = c) => { k.dome(0.155, c, { y: 0.29, z: -0.015, sy: 0.85 }); k.cyl(0.1, 0.1, 0.018, c2, { y: 0.3, z: 0.13, sx: 1.15, sz: 0.95, rx: 0.1 }); },
  hard: (k, c) => { k.dome(0.17, c, { y: 0.285, z: -0.01 }); k.cyl(0.19, 0.19, 0.018, c, { y: 0.288, z: 0.015 }); k.box(0.04, 0.03, 0.3, c, { y: 0.45, z: -0.01 }); },
  beanie: (k, c, c2) => { k.dome(0.16, c, { y: 0.28, z: -0.02, sy: 1.1 }); k.torus(0.15, 0.028, c2, { y: 0.29, z: -0.02, rx: Math.PI / 2 }); k.ball(0.045, c2, { y: 0.47, z: -0.03 }); },
  band: (k, c) => k.torus(0.148, 0.02, c, { y: 0.3, z: -0.012, rx: Math.PI / 2, sz: 1.5 }),
  santa: (k) => { k.torus(0.15, 0.035, 0xffffff, { y: 0.31, z: -0.02, rx: Math.PI / 2 }); k.cone(0.15, 0.28, 0xd8233b, { y: 0.45, z: -0.04, rz: -0.3, x: 0.03 }); k.ball(0.045, 0xffffff, { x: 0.09, y: 0.58, z: -0.04 }); },
  nurse: (k) => { k.box(0.2, 0.09, 0.06, 0xffffff, { y: 0.41, z: 0.0, rx: -0.3 }); k.box(0.06, 0.02, 0.07, 0xe5304a, { y: 0.415, z: 0.012, rx: -0.3 }); k.box(0.02, 0.06, 0.07, 0xe5304a, { y: 0.415, z: 0.012, rx: -0.3 }); },
  sailor: (k) => { k.cyl(0.13, 0.13, 0.05, 0xffffff, { y: 0.4, z: -0.02 }); k.cyl(0.17, 0.14, 0.05, 0xffffff, { y: 0.44, z: -0.02 }); },
  peaked: (k, c, c2) => { k.cyl(0.15, 0.15, 0.07, c2, { y: 0.35, z: -0.01 }); k.cyl(0.2, 0.15, 0.07, c, { y: 0.41, z: -0.01, rx: 0.08 }); k.cyl(0.1, 0.1, 0.015, 0x14162b, { y: 0.32, z: 0.12, sx: 1.2, rx: 0.2 }); k.box(0.05, 0.04, 0.02, 0xffc933, { y: 0.36, z: 0.145 }); },
  cone: (k, c) => { k.cone(0.1, 0.26, c, { y: 0.5, z: -0.02 }); k.ball(0.03, 0xffffff, { y: 0.63, z: -0.02 }); },
  traffic: (k) => { k.box(0.3, 0.025, 0.3, 0xff6a1a, { y: 0.37, z: -0.01 }); k.cyl(0.03, 0.12, 0.3, 0xff6a1a, { y: 0.52, z: -0.01 }); k.cyl(0.062, 0.085, 0.07, 0xffffff, { y: 0.54, z: -0.01 }); },
};

/** Standard two-legged corpse. */
export function humanoid(o) {
  const h = o.h || 0.038, fat = o.fat || 0, wide = o.wide || 1, L = o.limb || 1;
  const skin = o.skin, bare = o.bare, sh = bare ? skin : o.shirt;
  const head = new Kit(), torso = new Kit(), aL = new Kit(), aR = new Kit(), tL = new Kit(), tR = new Kit(), sL = new Kit(), sR = new Kit();
  if (!o.noFace) face(head, o, h * 0.92);
  if (o.hair) hair(head, o.hair, o.hairC || 0x3a2b2b, h);
  if (o.hat) hats[o.hat[0]](head, ...o.hat.slice(1));
  // torso
  const w = wide;
  torso.add(blob([ell(0, 0.05, 0, 0.16 * w + fat * 0.3, 0.11, 0.12 + fat * 0.3)], { h }), o.pants);
  const body = [ell(0, 0.36, 0, 0.2 * w + fat * 0.14, 0.2, 0.13 + fat * 0.14), ell(0, 0.17, 0.01 + fat * 0.12, 0.155 * w + fat * 0.42, 0.15 + fat * 0.22, 0.115 + fat * 0.42), cap(-0.17 * w - fat * 0.05, 0.46, 0, 0.17 * w + fat * 0.05, 0.46, 0, 0.078), ell(0, 0.43, -0.07, 0.14 * w, 0.13, 0.09)];
  const wound = !o.noWound;
  if (wound) body.push(cut(ell(0.09 * w + fat * 0.15, 0.2, 0.13 + fat * 0.5, 0.075, 0.075, 0.07 + fat * 0.05)));
  if (!bare) for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.2; body.push(cut(ell(Math.sin(a) * (0.16 * w + fat * 0.42), 0.02 - fat * 0.08, Math.cos(a) * (0.12 + fat * 0.42), 0.035, 0.05 + (i % 3) * 0.02, 0.035))); }
  torso.add(blob(body, { k: 0.09, h: h * (1 + fat * 0.4) }), sh);
  if (wound && !fat) {
    torso.add(blob([ell(0.08 * w, 0.2, 0.06, 0.09, 0.09, 0.05)], { h: 0.04 }), MEAT);
    for (let i = 0; i < 3; i++) torso.add(blob([cap(0.02 * w, 0.155 + i * 0.042, 0.108, 0.13 * w, 0.165 + i * 0.042, 0.075, 0.011)], { h: 0.016 }), BONE);
  }
  if (o.tie) torso.ext([[-0.02, 0], [0.02, 0], [0.035, -0.2], [0, -0.25], [-0.035, -0.2]], 0.02, o.tie, { y: 0.47, z: 0.135, rx: 0.08, rz: 0.12 });
  if (o.vest) { torso.add(blob([ell(0, 0.33, 0, 0.215 * w, 0.21, 0.145), cut(rbx(0, 0.3, 0.16, 0.035, 0.4, 0.1)), cut(rbx(0, 0.62, 0, 0.13, 0.15, 0.3))], { h }), o.vest); if (o.stripe) torso.torus(0.2 * w, 0.016, o.stripe, { y: 0.24, rx: Math.PI / 2, sy: 0.68 }); }
  o.torsoX?.(torso);
  // arms
  const arm = (k, sleeve) => {
    const r = o.arm || 1;
    if (sleeve) { k.add(blob([cap(0, 0, 0, 0, -0.2 * L, 0, 0.076 * r, 0.066 * r)], { h }), sh); k.add(blob([cap(0, -0.18 * L, 0, 0, -0.48 * L, 0.02, 0.048 * r, 0.042 * r)], { h }), skin); }
    else k.add(blob([cap(0, 0, 0, 0, -0.24 * L, 0, 0.074 * r, 0.052 * r), cap(0, -0.24 * L, 0, 0, -0.48 * L, 0.02, 0.054 * r, 0.042 * r)], { h }), skin);
  };
  const hand = (k, m) => {
    const y = -0.53 * L, r = (o.hand || 1);
    k.add(blob([ell(0, y, 0.025, 0.046 * r, 0.055 * r, 0.032 * r), ...[-1, 0, 1].map((i) => cap(i * 0.03 * r, y - 0.03 * r, 0.03, i * 0.042 * r, y - 0.12 * r, 0.055 * r, 0.018 * r, 0.013 * r)), cap(m * 0.04 * r, y + 0.01, 0.04, m * 0.075 * r, y - 0.04 * r, 0.075 * r, 0.017 * r, 0.013 * r)], { k: 0.025, h: Math.min(h, 0.024 * r) }), skin);
  };
  arm(aL, !bare); arm(aR, !bare && !o.oneSleeve);
  if (!o.noHandL) hand(aL, -1); if (!o.noHandR) hand(aR, 1);
  o.armLX?.(aL); o.armRX?.(aR); o.headX?.(head);
  // legs
  const lr = 1 + fat * 0.7 + (w - 1) * 0.6;
  for (const [t, s, f] of [[tL, sL, 0], [tR, sR, 1]]) {
    t.add(blob([cap(0, 0, 0, 0, -0.43, 0, 0.092 * lr, 0.07 * lr)], { h }), o.pants);
    const short = o.shorts, cutY = f ? -0.12 : -0.26;
    if (!short) s.add(blob([cap(0, 0, 0, 0, cutY, 0, 0.071 * lr, 0.07 * lr), cut(ell(0.05, cutY - 0.06, 0.05, 0.05)), cut(ell(-0.05, cutY - 0.065, -0.03, 0.05))], { h }), o.pants);
    s.add(blob([cap(0, short ? 0 : -0.1, 0, 0, -0.42, 0, 0.055 * lr, 0.042 * lr)], { h }), skin);
    if (o.shoe) { s.add(blob([rbx(0, -0.44, 0.045, 0.058 * lr, 0.045, 0.125, 0.04), ell(0, -0.41, -0.02, 0.058 * lr, 0.06, 0.06)], { h }), o.shoe); s.box(0.12 * lr, 0.022, 0.25, 0x2a2a36, { y: -0.476, z: 0.045 }); }
    else s.add(blob([ell(0, -0.45, 0.04, 0.055, 0.04, 0.11)], { h }), skin);
  }
  o.legX?.(tL, tR, sL, sR);
  const parts = { torso, head, armL: aL, armR: aR, thighL: tL, thighR: tR, shinL: sL, shinR: sR };
  if (o.extra) { const k = new Kit(); o.extra(k); parts.extra = k; }
  for (const p in parts) { parts[p] = parts[p].build(); if (/thigh|shin/.test(p)) parts[p].scale(1.22, 0.86, 1.22); else if (p === 'head') parts[p].scale(1.17, 1.17, 1.17); }
  return {
    rig: 'biped', parts, scale: (o.scale || 1) * 1.06, goo: o.goo || 0x8fe03a, skin,
    j: { hip: 0.788, neck: 0.54, neckZ: 0.02 + (o.neckZ || 0), sh: 0.24 * w + fat * 0.09, shY: 0.46, leg: 0.1 * w + fat * 0.14, thigh: 0.37 },
  };
}

const G = [0x9dc27a, 0x86b58c, 0xa9b86a, 0x8fb7a8, 0xb5c487, 0x9aa7b8];

// ---- Common walkers: three outfits per route so every scene has its own crowd ----
const W = (o) => () => humanoid(o);
export const WALKERS = {
  suburb: [W({ skin: G[0], shirt: 0xf4f0e6, tie: 0xe5304a, pants: 0x4a5578, shoe: 0x3b2a2a, hair: 'patchy', hairC: 0x5a4632 }), W({ skin: G[1], shirt: 0xff9fb4, pants: 0xe9e2f5, shoe: 0xff9fb4, hair: 'bun', hairC: 0xcfcad8 }), W({ skin: G[2], shirt: 0x5aa9e6, pants: 0x8a6b45, shoe: 0xf4f0e6, hair: 'short', hairC: 0x7a3f22 })],
  market: [W({ skin: G[1], shirt: 0xffd21f, vest: 0xe5304a, pants: 0x2f3658, shoe: 0x222533, hat: ['cap', 0xe5304a, 0xffd21f] }), W({ skin: G[0], shirt: 0xb78cf0, pants: 0x5c6b8f, shoe: 0xf4f0e6, hair: 'long', hairC: 0x8a3b2b }), W({ skin: G[4], shirt: 0x6cc48a, pants: 0x9a8566, shoe: 0x3b2a2a, hair: 'patchy', hairC: 0xd9d2c5 })],
  desert: [W({ skin: 0xc9b06a, shirt: 0xd9643a, pants: 0x49628f, shoe: 0x6b3f22, hat: ['cap', 0xf4f0e6, 0x2f86c9] }), W({ skin: 0xb9b878, shirt: 0xf0e2c0, vest: 0x7a4a2c, pants: 0x5a4a3a, shoe: 0x3b2a2a, hair: 'beard', hairC: 0xa9632c }), W({ skin: 0xc7a96b, shirt: 0x3f8f8a, pants: 0x3a3f5c, shoe: 0x6b3f22, hair: 'long', hairC: 0xe0b04a })],
  splash: [W({ skin: 0x8fc7a8, bare: true, pants: 0xff5a8a, shorts: true, hair: 'short', hairC: 0xe8c25a }), W({ skin: 0x83b9b8, bare: true, pants: 0x2f86c9, shorts: true, hair: 'patchy', hairC: 0x5a4632, headX: (k) => { for (const s of [-1, 1]) k.torus(0.05, 0.016, 0xff6a1a, { x: s * 0.06, y: 0.212, z: 0.165 }); } }), W({ skin: 0x9ccf9a, shirt: 0xffd21f, pants: 0xffd21f, shorts: true, hair: 'bun', hairC: 0x8a3b2b })],
  metro: [W({ skin: 0x93a7b0, shirt: 0x39415f, tie: 0xffc933, pants: 0x39415f, shoe: 0x1c1f33, hair: 'short', hairC: 0x23202c }), W({ skin: 0x9ab59a, shirt: 0x6a4fb0, pants: 0x23263a, shoe: 0xf4f0e6, hat: ['beanie', 0x2fb6a8, 0xf4f0e6] }), W({ skin: 0xa3b8a0, shirt: 0xd8d2c4, vest: 0xff6a1a, stripe: 0xf7ff9c, pants: 0x3a4a6b, shoe: 0x3b2a2a, hat: ['hard', 0xffd21f] })],
  fair: [W({ skin: 0xb4c98a, shirt: 0xff5a8a, pants: 0x6a4fb0, shoe: 0xffd21f, hat: ['cone', 0x2fb6e0] }), W({ skin: 0x9dc7a0, shirt: 0xffffff, vest: 0xe5304a, pants: 0xe5304a, shoe: 0x222533, hair: 'patchy', hairC: 0x2a2030 }), W({ skin: 0xa7bf83, shirt: 0x2fb6e0, pants: 0xf0a020, shoe: 0xf4f0e6, hair: 'afro', hairC: 0xd84f8a })],
  frost: [W({ skin: 0xa3c6da, shirt: 0xe5304a, pants: 0x2f3658, shoe: 0x3b2a2a, hat: ['beanie', 0xe5304a, 0xffffff] }), W({ skin: 0x98bcd6, shirt: 0x2f8f5a, pants: 0x5c4a3a, shoe: 0x222533, hat: ['santa'] }), W({ skin: 0xb0cfdc, shirt: 0xf0a020, pants: 0x3f4a78, shoe: 0xe5304a, hair: 'beard', hairC: 0xe9f1f7 })],
  hospital: [W({ skin: 0xa9c9a6, shirt: 0xbfe6ea, pants: 0xbfe6ea, hair: 'patchy', hairC: 0x6b5a4a, limb: 1.05 }), W({ skin: 0x9dbfae, shirt: 0x3fb0b8, pants: 0x3fb0b8, shoe: 0xf4f0e6, mask: true, headX: (k) => k.add(blob([ell(0, 0.1, 0.11, 0.085, 0.06, 0.05)]), 0xdff5f5) }), W({ skin: 0xb2c4a0, shirt: 0xffffff, pants: 0x4a5578, shoe: 0x3b2a2a, tie: 0x2f86c9, hair: 'short', hairC: 0xbab4ac })],
  harbor: [W({ skin: 0x86aaa2, shirt: 0xff8a1f, pants: 0x2f3f5c, shoe: 0x222533, hat: ['hard', 0xffffff] }), W({ skin: 0x8fb0a0, shirt: 0xe9edf2, pants: 0x27406b, shoe: 0x222533, hat: ['sailor'] }), W({ skin: 0x9ab4a4, shirt: 0xffd21f, pants: 0xffd21f, shoe: 0x3b4a5c, hair: 'beard', hairC: 0xcfd6d8 })],
  hub: [W({ skin: 0x9fb8a8, shirt: 0xff6a1a, pants: 0x2a2f4a, shoe: 0x14162b, hat: ['cap', 0xff6a1a, 0x14162b] }), W({ skin: 0x94aeb2, shirt: 0xf4f0e6, tie: 0xff6a1a, pants: 0x39415f, shoe: 0x14162b, hair: 'short', hairC: 0x3a2b2b }), W({ skin: 0xa9bf9a, shirt: 0x39415f, vest: 0xc8ff3a, stripe: 0xffffff, pants: 0x39415f, shoe: 0x6b3f22, hat: ['traffic'] })],
};

// ---- Specials ----
export const SPECIALS = {
  runner: () => humanoid({ skin: 0xd8935e, shirt: 0xc8ff3a, pants: 0x23263a, shorts: true, shoe: 0xff3d6e, hair: 'mohawk', hairC: 0xff3d6e, hat: ['band', 0xffffff], gape: 1.6, goo: 0xff9a3a, scale: 0.98, limb: 1.05 }),
  bloater: () => humanoid({ skin: 0xa8c94a, shirt: 0xe9e2d0, pants: 0x6a4f7a, shoe: 0x3b2a2a, fat: 0.62, hair: 'patchy', hairC: 0x4a3b2b, goo: 0xb8f02a, scale: 1.18, torsoX: (k) => { for (const [x, y, z, r] of [[-0.2, 0.36, 0.3, 0.07], [0.27, 0.27, 0.27, 0.09], [-0.36, 0.14, 0.2, 0.06], [0.1, 0.42, 0.22, 0.05], [0.2, 0.3, -0.28, 0.08]]) k.ball(r, [0xd4f04a, 0xf6ffa0], { x, y, z }); } }),
  spitter: () => humanoid({ skin: 0x7fd18a, shirt: 0x7a4fc0, pants: 0x4a3f6b, hair: 'long', hairC: 0x2b4a3a, gape: 2.3, neckZ: 0.05, goo: 0x5cf07a, scale: 1.05, headX: (k) => { k.add(blob([ell(0, 0.0, 0.1, 0.11, 0.1, 0.09), ell(-0.07, -0.03, 0.08, 0.06), ell(0.08, -0.02, 0.08, 0.055)]), [0x9cf0a0, 0xd6ffb0]); } }),
  brute: () => humanoid({ skin: 0x7fa7c4, shirt: 0xb0243c, pants: 0xe9e2d0, shoe: 0x14162b, wide: 1.55, arm: 1.65, hand: 1.7, limb: 1.08, scale: 1.45, goo: 0x6ab8ff, noWound: true, headX: (k) => { k.dome(0.19, 0xf4f0e6, { y: 0.22, z: -0.01, sy: 1.15 }); k.box(0.05, 0.03, 0.36, 0xb0243c, { y: 0.44, z: -0.01 }); for (const y of [0.1, 0.16]) k.torus(0.16, 0.016, 0xd6dbe6, { y, z: 0.03, rx: Math.PI / 2, rz: 0.4 }, Math.PI * 0.75); }, torsoX: (k) => { for (const s of [-1, 1]) k.ball(0.17, [0x8a1a30, 0xb0243c], { x: s * 0.36, y: 0.5, sy: 0.75, sz: 0.95 }); k.box(0.2, 0.2, 0.02, 0xf4f0e6, { y: 0.32, z: 0.155 }); k.box(0.05, 0.15, 0.03, 0xb0243c, { x: -0.045, y: 0.32, z: 0.16 }); k.box(0.05, 0.15, 0.03, 0xb0243c, { x: 0.045, y: 0.32, z: 0.16 }); } }),
  riot: () => humanoid({ skin: 0x8aa9a0, shirt: 0x2b3566, pants: 0x232a4d, shoe: 0x14162b, vest: 0x161a33, noWound: true, scale: 1.1, wide: 1.12, headX: (k) => { k.dome(0.18, 0x232a4d, { y: 0.23, z: -0.015, sy: 1.1 }); k.torus(0.175, 0.022, 0x14162b, { y: 0.235, z: -0.012, rx: Math.PI / 2 }); }, extra: (k) => { k.rbox(0.78, 1.15, 0.05, 0.02, [0x2f3a6b, 0x4a5a94], {}); k.rbox(0.62, 0.3, 0.07, 0.02, 0x9fd8f0, { y: 0.33 }); k.box(0.66, 0.16, 0.07, 0xffd21f, { y: -0.1 }); for (let i = 0; i < 4; i++) k.box(0.08, 0.17, 0.075, 0x14162b, { x: -0.25 + i * 0.17, y: -0.1, rz: 0.5 }); } }),
  screamer: () => humanoid({ skin: 0xd6a4d8, shirt: 0xffffff, pants: 0x14162b, shoe: 0x14162b, gape: 2.8, hair: 'long', hairC: 0xf4f0e6, eye: 0xffffff, goo: 0xf08aff, limb: 1.15, torsoX: (k) => { for (let i = 0; i < 4; i++) k.box(0.035, 0.36, 0.02, 0x14162b, { x: -0.13 + i * 0.087, y: 0.28, z: 0.125, rx: -0.08 }); k.torus(0.03, 0.012, 0xffc933, { y: 0.3, z: 0.16 }); }, scale: 1.08 }),
  leaper: () => humanoid({ skin: 0xe0b84a, shirt: 0x14a3a0, pants: 0x3a2f5c, shoe: 0xff6a1a, hair: 'mohawk', hairC: 0x50f0c0, limb: 1.2, goo: 0xffc93a, scale: 0.98, oneSleeve: true, legX: (a, b, c, d) => { for (const s of [c, d]) s.ball(0.075, 0xff6a1a, { z: 0.045, y: 0 }); } }),
  bomber: () => humanoid({ skin: 0xc98a7a, shirt: 0xb58a58, pants: 0x5c4a3a, shoe: 0x3b2a2a, hat: ['hard', 0xe5304a], goo: 0xff6a3a, scale: 1, noWound: true, torsoX: (k) => { for (let i = 0; i < 4; i++) { k.cyl(0.036, 0.036, 0.24, 0xe5304a, { x: -0.12 + i * 0.08, y: 0.27, z: 0.15 }, 10); } k.box(0.36, 0.045, 0.1, 0xd9b27a, { y: 0.27, z: 0.14 }); k.rbox(0.13, 0.1, 0.05, 0.015, 0x23263a, { y: 0.27, z: 0.205 }); k.box(0.09, 0.05, 0.06, 0xff3030, { y: 0.27, z: 0.206 }); k.tube([[-0.1, 0.4, 0.15], [-0.2, 0.52, 0.12], [-0.08, 0.6, 0.02]], 0.01, 0xffd21f); } }),
  medic: () => humanoid({ skin: 0xb6d8c0, shirt: 0xffffff, pants: 0xffffff, shoe: 0xff8aa0, hair: 'bun', hairC: 0xd9643a, hat: ['nurse'], goo: 0x7af0c0, torsoX: (k) => { k.box(0.13, 0.045, 0.03, 0xe5304a, { x: -0.08, y: 0.4, z: 0.13 }); k.box(0.045, 0.13, 0.03, 0xe5304a, { x: -0.08, y: 0.4, z: 0.13 }); k.rbox(0.3, 0.36, 0.14, 0.04, 0xe5304a, { y: 0.32, z: -0.19 }); k.box(0.15, 0.05, 0.02, 0xffffff, { y: 0.34, z: -0.265 }); k.box(0.05, 0.15, 0.02, 0xffffff, { y: 0.34, z: -0.265 }); } }),
  tipper: () => humanoid({ skin: 0xffc21f, shirt: 0xffe27a, tie: 0xffffff, pants: 0xe09a10, shoe: 0xffffff, hair: 'short', hairC: 0xfff3b0, eye: 0xffffff, goo: 0xffd21f, noWound: true, scale: 0.95, headX: (k) => { k.cyl(0.13, 0.12, 0.08, 0xfff0a0, { y: 0.42, z: -0.02 }); for (let i = 0; i < 5; i++) k.cone(0.035, 0.09, 0xfff0a0, { x: Math.sin(i * 1.257) * 0.11, z: Math.cos(i * 1.257) * 0.11 - 0.02, y: 0.49 }, 6); }, torsoX: (k) => { k.add(blob([ell(0, 0.25, -0.27, 0.23, 0.25, 0.19), ell(0, 0.5, -0.24, 0.07, 0.07, 0.07)]), [0x9a6a30, 0xc8924a]); k.torus(0.08, 0.02, 0xffe27a, { y: 0.45, z: -0.24, rx: Math.PI / 2 }); } }),
  hand: () => {
    const skin = 0xb8c98a, palm = new Kit(), fl = new Kit(), fr = new Kit(), c = { k: 0.05, h: 0.03 };
    palm.add(blob([ell(0, 0.17, 0, 0.13, 0.075, 0.15), cap(0, 0.17, -0.1, 0, 0.2, -0.26, 0.085, 0.075)], c), skin);
    palm.cyl(0.085, 0.085, 0.05, MEAT, { y: 0.205, z: -0.28, rx: 1.4 }); palm.cyl(0.04, 0.035, 0.1, BONE, { y: 0.21, z: -0.31, rx: 1.4 });
    palm.torus(0.09, 0.016, 0xe9e2d0, { y: 0.195, z: -0.2 });
    const fin = (x, z, s) => cap(x, 0.02, z, x * 1.25 + s * 0.02, 0.09, z + 0.13, 0.035, 0.03);
    const seg = (x, s) => [fin(x, 0.04, s), cap(x * 1.25 + s * 0.02, 0.09, 0.17, x * 1.35 + s * 0.02, -0.14, 0.25, 0.03, 0.024)];
    fl.add(blob([...seg(-0.09, -1), ...seg(0.035, 0)], { k: 0.02, h: 0.024 }), skin); fr.add(blob([...seg(-0.03, 0), ...seg(0.095, 1), cap(0.09, 0, -0.03, 0.22, 0.02, 0.05, 0.036, 0.034), cap(0.22, 0.02, 0.05, 0.25, -0.14, 0.12, 0.034, 0.026)], { k: 0.02, h: 0.024 }), skin);
    return { rig: 'hand', parts: { torso: palm.build(), armL: fl.build(), armR: fr.build() }, scale: 1.55, goo: 0x8fe03a, skin, j: {} };
  },
  crow: () => {
    const b = new Kit(), wl = new Kit(), wr = new Kit(), c = 0x2c2a48, c2 = 0x4a3f78;
    b.add(blob([ell(0, 0, 0, 0.15, 0.15, 0.22), ell(0, 0.13, 0.19, 0.115, 0.115, 0.115), cap(0, 0, -0.16, 0, 0.03, -0.38, 0.09, 0.05)], { k: 0.06, h: 0.034 }), c);
    b.cone(0.055, 0.2, 0xffb02e, { y: 0.11, z: 0.37, rx: 1.65 }, 8); for (const s of [-1, 1]) { b.ball(0.052, 0xff4a5a, { x: s * 0.075, y: 0.165, z: 0.255 }); b.ball(0.02, DARK, { x: s * 0.085, y: 0.168, z: 0.3 }); b.cyl(0.012, 0.012, 0.14, 0xffb02e, { x: s * 0.06, y: -0.19, z: -0.03, rx: -0.5 }, 6); }
    b.torus(0.06, 0.018, BONE, { y: -0.02, z: 0.16, rx: 0.3 }, 3); b.torus(0.06, 0.018, BONE, { y: -0.07, z: 0.14, rx: 0.4 }, 3);
    for (const [k, s] of [[wl, -1], [wr, 1]]) { k.ext([[0, 0.09], [0.32, 0.13], [0.62, 0.02], [0.52, -0.05], [0.54, -0.14], [0.4, -0.1], [0.38, -0.2], [0.24, -0.13], [0.2, -0.2], [0, -0.12]].map(([x, y]) => [x * s, y]), 0.035, [c2, c], { rx: Math.PI / 2 }); }
    return { rig: 'crow', parts: { torso: b.build(), armL: wl.build(), armR: wr.build() }, scale: 1.25, goo: 0xb08aff, skin: c, j: {} };
  },
};

// ---- Bosses ----
const steel = 0xb8c0cf, dsteel = 0x5c6680;
const B = (o) => humanoid({ h: 0.026, noWound: true, ...o });
export const BOSSES = {
  gary: () => B({
    skin: 0xe08a6a, shirt: 0x3f7fd0, pants: 0xc9b48a, shorts: true, shoe: 0xf4f0e6, fat: 0.42, wide: 1.25, arm: 1.35, hand: 1.3, scale: 3.7, goo: 0xff8a3a, hair: 'beard', hairC: 0x8a4a2a, noHandR: true,
    headX: (k) => { k.dome(0.24, [0x2b2f45, 0x4a5070], { y: 0.27, z: -0.02, sy: 0.85 }); k.cyl(0.25, 0.25, 0.03, dsteel, { y: 0.275, z: -0.02 }); k.box(0.12, 0.03, 0.03, 0x8a5a30, { y: 0.5, z: -0.02 }); k.box(0.02, 0.05, 0.02, steel, { x: 0.05, y: 0.475, z: -0.02 }); k.box(0.02, 0.05, 0.02, steel, { x: -0.05, y: 0.475, z: -0.02 }); },
    torsoX: (k) => { k.add(blob([ell(0, 0.18, 0.13, 0.27, 0.27, 0.22), cut(rbx(0, 0.2, -0.12, 0.6, 0.6, 0.23))], { h: 0.03 }), 0xf4f0e6); k.box(0.16, 0.13, 0.05, 0xe5304a, { y: 0.2, z: 0.345, rx: 0.05 }); for (const s of [-1, 1]) k.tube([[s * 0.17, 0.4, 0.17], [s * 0.15, 0.54, 0.08], [s * 0.1, 0.56, -0.05]], 0.02, 0xf4f0e6); },
    armRX: (k) => { k.cyl(0.03, 0.03, 0.55, 0x8a5a30, { y: -0.68, z: 0.05 }); k.rbox(0.34, 0.36, 0.03, 0.01, steel, { y: -1.1, z: 0.05 }); for (const x of [-0.09, 0, 0.09]) k.box(0.035, 0.22, 0.035, dsteel, { x, y: -1.1, z: 0.05 }); k.ball(0.075, 0xe08a6a, { y: -0.5, z: 0.03 }); },
  }),
  chuck: () => B({
    skin: 0x9ec28a, shirt: 0xe5304a, pants: 0x2f3658, shoe: 0x14162b, tie: 0xffd21f, wide: 1.35, arm: 1.3, hand: 1.4, scale: 3.7, noFace: true, goo: 0x9ce04a, noHandR: true,
    headX: (k) => { k.cyl(0.07, 0.08, 0.14, 0x9ec28a, { y: 0.0 }); k.rbox(0.4, 0.46, 0.34, 0.03, [0xb98a52, 0xd9ad74], { y: 0.27, rz: 0.05 }); for (const [x, r] of [[-0.09, 0.065], [0.09, 0.05]]) { k.ball(r + 0.018, DARK, { x, y: 0.32, z: 0.15, sz: 0.5 }); k.ball(r, 0xfff6cf, { x, y: 0.32, z: 0.165, sz: 0.6 }); k.ball(0.02, DARK, { x: x * 0.9, y: 0.315, z: 0.2 + r * 0.1 }); } k.ext([[-0.12, 0.03], [-0.06, 0], [0, 0.03], [0.06, 0], [0.12, 0.03], [0.1, -0.05], [0.04, -0.02], [-0.02, -0.055], [-0.08, -0.02]], 0.03, DARK, { y: 0.17, z: 0.17 }); k.box(0.12, 0.12, 0.02, 0xe5304a, { y: 0.44, z: 0.168 }); k.box(0.42, 0.03, 0.35, 0xa87a45, { y: 0.49, rz: 0.05 }); },
    torsoX: (k) => { for (let i = 0; i < 5; i++) k.torus(0.3, 0.014, steel, { y: 0.02 + i * 0.1, rx: Math.PI / 2, sy: 0.72 }); for (let i = 0; i < 12; i++) k.cyl(0.011, 0.011, 0.44, steel, { x: Math.sin(i * 0.524) * 0.3, z: Math.cos(i * 0.524) * 0.215, y: 0.22 }, 6); k.rbox(0.12, 0.16, 0.12, 0.02, 0x2f86c9, { x: -0.24, y: 0.52, z: -0.12, rz: 0.3 }); k.cyl(0.05, 0.05, 0.15, 0x8fe03a, { x: 0.24, y: 0.54, z: -0.1, rz: -0.3 }); },
    armRX: (k) => { k.rbox(0.2, 0.3, 0.24, 0.03, 0x23263a, { y: -0.58, z: 0.03 }); k.rbox(0.24, 0.12, 0.3, 0.03, 0xffd21f, { y: -0.76, z: 0.03 }); k.box(0.18, 0.03, 0.2, 0xff3030, { y: -0.83, z: 0.03 }); },
  }),
  diesel: () => B({
    skin: 0xc7a060, shirt: 0x2f6f8f, vest: 0x6b3f22, pants: 0x39486b, shoe: 0x4a2f1c, wide: 1.5, arm: 1.5, hand: 1.5, scale: 3.8, goo: 0xffa02a, hair: 'beard', hairC: 0xd9643a, hat: ['cap', 0xf4f0e6, 0xe5304a], noHandL: true,
    torsoX: (k) => { for (const s of [-1, 1]) { k.cyl(0.14, 0.14, 0.52, [0xb0243c, 0xe5304a], { x: s * 0.16, y: 0.33, z: -0.25 }); k.cyl(0.145, 0.145, 0.05, 0xffd21f, { x: s * 0.16, y: 0.33, z: -0.25 }); k.cyl(0.05, 0.06, 0.08, dsteel, { x: s * 0.16, y: 0.63, z: -0.25 }); } k.box(0.24, 0.1, 0.05, 0xffc933, { y: 0.04, z: 0.15 }); k.tube([[-0.2, 0.6, -0.2], [-0.45, 0.65, -0.1], [-0.4, 0.45, 0.02]], 0.03, 0x14162b); },
    armLX: (k) => { k.cyl(0.09, 0.08, 0.2, dsteel, { y: -0.55, z: 0.02 }); k.cyl(0.045, 0.065, 0.34, steel, { y: -0.78, z: 0.02 }); k.torus(0.1, 0.02, 0xe5304a, { y: -0.6, z: 0.1, ry: Math.PI / 2 }); k.cyl(0.055, 0.045, 0.05, 0xff8a1f, { y: -0.96, z: 0.02 }); },
  }),
  larry: () => B({
    skin: 0xe89a80, bare: true, pants: 0xe5304a, shorts: true, wide: 1.45, fat: 0.2, arm: 1.4, hand: 1.5, scale: 3.7, goo: 0x4ad8e0, hair: 'short', hairC: 0xf0d060,
    headX: (k) => { k.rbox(0.29, 0.12, 0.06, 0.03, 0xffd21f, { y: 0.215, z: 0.14 }); k.rbox(0.24, 0.085, 0.065, 0.02, 0x4ad8e0, { y: 0.215, z: 0.147 }); k.torus(0.15, 0.018, 0x14162b, { y: 0.215, z: 0, rx: Math.PI / 2 }); k.tube([[0.04, 0.09, 0.17], [0.17, 0.1, 0.14], [0.2, 0.3, 0.05], [0.21, 0.55, 0.02]], 0.022, 0xff6a1a); },
    torsoX: (k) => { k.torus(0.36, 0.13, 0xffd21f, { y: 0.06, rx: Math.PI / 2 }); k.ball(0.15, 0xffd21f, { y: 0.32, z: 0.46 }); k.cone(0.055, 0.12, 0xff8a1f, { y: 0.3, z: 0.62, rx: Math.PI / 2, sx: 1.4 }); for (const s of [-1, 1]) { k.ball(0.03, DARK, { x: s * 0.075, y: 0.37, z: 0.575 }); k.ball(0.09, 0xf5bc10, { x: s * 0.46, y: 0.14, z: 0, sz: 1.5 }); } k.ball(0.04, 0xf4f0e6, { y: 0.32, z: 0.19 }); },
  }),
  conductor: () => B({
    skin: 0x8f9fc0, shirt: 0x27305c, pants: 0x1c2244, shoe: 0x14162b, limb: 1.45, arm: 1.05, hand: 1.7, scale: 4.1, wide: 1.08, goo: 0x8aa0ff, eye: 0xffe04a, hat: ['peaked', 0x27305c, 0xb0243c], hair: 'patchy', hairC: 0xe6e9f5, gape: 1.7,
    torsoX: (k) => { k.add(blob([cap(0, 0.12, -0.02, 0, -0.42, -0.06, 0.2, 0.26), cut(rbx(0, -0.4, 0.2, 0.06, 0.5, 0.25)), cut(ell(0, -0.72, 0, 0.4, 0.14, 0.4))], { h: 0.034 }), 0x27305c); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.ball(0.022, 0xffc933, { x: s * 0.07, y: 0.14 + i * 0.09, z: 0.135 }); for (const s of [-1, 1]) k.rbox(0.17, 0.04, 0.17, 0.015, 0xffc933, { x: s * 0.23, y: 0.54 }); k.torus(0.08, 0.012, 0xffc933, { x: 0.08, y: 0.13, z: 0.15 }, Math.PI); },
    armLX: (k) => { k.cyl(0.015, 0.015, 0.2, steel, { y: -0.95, z: 0.05 }); k.cyl(0.09, 0.09, 0.04, 0xb0243c, { y: -1.04, z: 0.05 }); k.cyl(0.075, 0.075, 0.16, 0xfff0a0, { y: -1.14, z: 0.05 }); k.cyl(0.09, 0.09, 0.04, 0xb0243c, { y: -1.24, z: 0.05 }); },
  }),
  giggles: () => B({
    skin: 0xf0f0ea, shirt: 0xffd21f, pants: 0x6a4fc0, shoe: 0xe5304a, fat: 0.35, wide: 1.2, arm: 1.25, hand: 1.6, scale: 3.8, goo: 0xff5ac0, hair: 'afro', hairC: 0xff4a3a, eye: 0xffffff, big: 1.15, gape: 1.9, noNose: true, noHandR: true,
    headX: (k) => { k.ball(0.055, 0xe5304a, { y: 0.16, z: 0.17 }); for (const s of [-1, 1]) { k.cone(0.03, 0.08, 0x2f86c9, { x: s * 0.06, y: 0.285, z: 0.145, rx: 0.2 }, 4); k.ball(0.028, 0xff8ab0, { x: s * 0.105, y: 0.13, z: 0.1, sz: 0.5 }); } k.cone(0.09, 0.2, 0x2fb6a8, { x: 0.05, y: 0.58, z: -0.05, rz: -0.25 }); k.ball(0.035, 0xffffff, { x: 0.075, y: 0.68, z: -0.05 }); },
    torsoX: (k) => { for (let i = 0; i < 12; i++) k.ball(0.075, i % 2 ? 0xffffff : 0xe5304a, { x: Math.sin(i * 0.524) * 0.18, z: Math.cos(i * 0.524) * 0.16, y: 0.55, sy: 0.6 }); for (let i = 0; i < 3; i++) k.ball(0.055, [0xe5304a, 0x2fb6a8, 0x2f86c9][i], { y: 0.4 - i * 0.14, z: 0.2 + [0, 0.09, 0.1][i] }); },
    armRX: (k) => { k.ball(0.075, 0xffffff, { y: -0.53, z: 0.03 }); k.cyl(0.028, 0.028, 0.7, 0xf4f0e6, { y: -0.75, z: 0.03 }); for (let i = 0; i < 4; i++) k.cyl(0.031, 0.031, 0.06, 0xe5304a, { y: -0.6 - i * 0.13, z: 0.03 }); k.cyl(0.2, 0.2, 0.46, [0xb0243c, 0xe5304a], { y: -1.2, z: 0.03, rx: Math.PI / 2 }); for (const s of [-1, 1]) k.cyl(0.215, 0.215, 0.05, 0xffd21f, { y: -1.2, z: 0.03 + s * 0.21, rx: Math.PI / 2 }); },
  }),
  yeti: () => B({
    skin: 0x86b8e0, shirt: 0xeaf4ff, pants: 0xdcebfa, fat: 0.22, wide: 1.6, limb: 1.45, arm: 1.9, hand: 2.1, scale: 3.6, goo: 0x9ae8ff, eye: 0xffffff, gape: 1.8, neckZ: 0.1, noNose: true,
    headX: (k) => { k.add(blob([ell(0, 0.3, -0.05, 0.2, 0.17, 0.19), cap(-0.16, 0.26, 0, -0.19, 0.02, 0.05, 0.07, 0.03), cap(0.16, 0.26, 0, 0.19, 0.02, 0.05, 0.07, 0.03), cap(-0.05, 0.03, 0.09, -0.07, -0.1, 0.12, 0.05, 0.02), cap(0.05, 0.03, 0.09, 0.05, -0.13, 0.12, 0.05, 0.02), cut(ell(0, 0.17, 0.18, 0.13, 0.13, 0.14))], { h: 0.03 }), 0xeaf4ff); for (const s of [-1, 1]) k.add(blob([cap(s * 0.15, 0.37, 0, s * 0.3, 0.45, 0.02, 0.05, 0.04), cap(s * 0.3, 0.45, 0.02, s * 0.33, 0.62, 0.05, 0.04, 0.012)], { h: 0.026 }), BONE); },
    armLX: fur, armRX: fur, legX: (a, b, c, d) => { for (const s of [c, d]) s.add(blob([cap(0, 0, 0, 0, -0.33, 0, 0.12, 0.13), ell(0, -0.42, 0.06, 0.12, 0.07, 0.16)], { h: 0.03 }), 0xeaf4ff); },
  }),
  stitches: () => B({
    skin: 0x9fc4a4, shirt: 0xe9f5f5, pants: 0x3fa0a8, shoe: 0xf4f0e6, wide: 1.25, arm: 1.3, hand: 1.5, scale: 3.8, goo: 0x9cff5a, mask: true, big: 1.2, noHandR: true, limb: 1.15,
    headX: (k) => { k.add(blob([ell(0, 0.1, 0.09, 0.115, 0.085, 0.085)], { h: 0.024 }), 0x5fc0c8); k.add(blob([ell(0, 0.33, -0.03, 0.17, 0.12, 0.165)], { h: 0.03 }), 0x5fc0c8); k.torus(0.15, 0.016, 0x23263a, { y: 0.3, z: 0, rx: Math.PI / 2 }); k.cyl(0.07, 0.07, 0.02, 0xf0f6ff, { y: 0.35, z: 0.16, rx: Math.PI / 2 - 0.2 }); k.box(0.012, 0.13, 0.015, DARK, { x: 0.12, y: 0.2, z: 0.12, rz: 0.3 }); for (let i = 0; i < 3; i++) k.box(0.05, 0.01, 0.015, DARK, { x: 0.125 - i * 0.006, y: 0.16 + i * 0.035, z: 0.125 }); },
    torsoX: (k) => { k.add(blob([cap(0, 0.15, 0, 0, -0.2, 0, 0.21, 0.24), cut(rbx(0, -0.25, 0.25, 0.05, 0.5, 0.2)), cut(ell(0, -0.5, 0, 0.4, 0.13, 0.4))], { h: 0.034 }), 0xe9f5f5); k.ball(0.05, 0x9c2f4f, { x: 0.13, y: 0.15, z: 0.19, sz: 0.2 }); k.ball(0.07, 0x9c2f4f, { x: -0.1, y: 0.04, z: 0.21, sz: 0.2 }); k.tube([[-0.1, 0.56, 0.06], [-0.1, 0.38, 0.17], [0, 0.3, 0.19], [0.1, 0.38, 0.17], [0.1, 0.56, 0.06]], 0.014, 0x23263a); k.cyl(0.035, 0.035, 0.02, steel, { y: 0.28, z: 0.2, rx: Math.PI / 2 }); },
    armRX: (k) => { k.cyl(0.1, 0.1, 0.4, 0xd8f5ff, { y: -0.72, z: 0.02 }); k.cyl(0.085, 0.085, 0.26, 0x9cff5a, { y: -0.77, z: 0.02 }); k.cyl(0.105, 0.105, 0.03, steel, { y: -0.6, z: 0.02 }); k.cyl(0.105, 0.105, 0.03, steel, { y: -0.92, z: 0.02 }); k.cone(0.03, 0.4, steel, { y: -1.12, z: 0.02, rx: Math.PI }); k.cyl(0.03, 0.03, 0.2, steel, { y: -0.45, z: 0.02 }); },
  }),
  barnacle: () => B({
    skin: 0x7fb0a8, shirt: 0x27406b, pants: 0x2a2f4a, shoe: 0x3b2a2a, wide: 1.45, fat: 0.15, arm: 1.45, scale: 3.9, goo: 0x5ae0c0, eye: 0xfff0a0, noHandL: true, noHandR: true, hat: ['peaked', 0xffffff, 0x27406b],
    headX: (k) => { for (let i = 0; i < 6; i++) { const x = -0.1 + i * 0.04; k.add(blob([cap(x, 0.06, 0.1, x * 1.3, -0.1, 0.16, 0.034, 0.026), cap(x * 1.3, -0.1, 0.16, x * 1.6 + 0.02, -0.2 - (i % 2) * 0.05, 0.11, 0.026, 0.01)], { h: 0.022 }), 0x5f9490); } },
    torsoX: (k) => { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.ball(0.028, 0xffc933, { x: s * 0.1, y: 0.14 + i * 0.11, z: 0.2 }); for (const [x, y, z, r] of [[-0.3, 0.52, 0.05, 0.08], [-0.22, 0.56, -0.08, 0.06], [0.3, 0.44, -0.08, 0.07], [0.2, 0.2, -0.2, 0.08]]) { k.cone(r, r * 1.3, 0xe6e0d0, { x, y, z }, 8); k.cyl(r * 0.35, r * 0.35, 0.02, DARK, { x, y: y + r * 0.45, z }, 8); } },
    armLX: (k) => { k.add(blob([ell(0, -0.62, 0.03, 0.15, 0.2, 0.11), cap(0.08, -0.75, 0.03, 0.1, -1.02, 0.03, 0.1, 0.03), cap(-0.09, -0.72, 0.03, -0.15, -0.94, 0.03, 0.065, 0.02)], { h: 0.028, k: 0.05 }), 0xe5503a); },
    armRX: (k) => { k.cyl(0.035, 0.035, 0.6, dsteel, { y: -0.75, z: 0.02 }); k.torus(0.07, 0.022, dsteel, { y: -0.46, z: 0.02 }); k.box(0.34, 0.05, 0.05, dsteel, { y: -0.6, z: 0.02 }); k.torus(0.24, 0.038, dsteel, { y: -0.86, z: 0.02, rz: Math.PI }, Math.PI); for (const s of [-1, 1]) k.cone(0.07, 0.14, dsteel, { x: s * 0.24, y: -0.83, z: 0.02, rz: -s * 0.2 }, 4); },
  }),
  manager: () => B({
    skin: 0xb7c2a0, shirt: 0x23284a, tie: 0xff6a1a, pants: 0x1c2040, shoe: 0x14162b, wide: 1.5, arm: 1.2, hand: 1.5, scale: 4.2, goo: 0xff8a2a, hair: 'short', hairC: 0xd8d2c8, eye: 0xffffff, gape: 1.4,
    headX: (k) => { k.torus(0.16, 0.016, 0x14162b, { y: 0.25, z: -0.01 }, Math.PI); k.ball(0.05, 0x14162b, { x: 0.16, y: 0.22 }); k.tube([[0.16, 0.2, 0.02], [0.16, 0.09, 0.12], [0.06, 0.06, 0.18]], 0.01, 0x14162b); k.ball(0.022, 0xff6a1a, { x: 0.06, y: 0.06, z: 0.18 }); },
    torsoX: (k) => { k.ext([[-0.1, 0], [0.1, 0], [0, -0.3]], 0.03, 0xf4f0e6, { y: 0.52, z: 0.115, rx: 0.08 }); k.rbox(0.34, 0.4, 0.2, 0.04, dsteel, { y: 0.34, z: -0.24 }); for (const s of [-1, 1]) { k.cyl(0.075, 0.095, 0.34, 0xff6a1a, { x: s * 0.13, y: 0.24, z: -0.38 }); k.cone(0.065, 0.16, 0xffd21f, { x: s * 0.13, y: 0.0, z: -0.38, rx: Math.PI }); k.tube([[s * 0.15, 0.45, -0.26], [s * 0.5, 0.95, -0.25], [s * 0.72, 0.72, 0.05]], 0.042, steel); k.ball(0.07, 0xff6a1a, { x: s * 0.5, y: 0.93, z: -0.24 }); k.add(blob([ell(s * 0.72, 0.68, 0.08, 0.09), cap(s * 0.76, 0.64, 0.12, s * 0.82, 0.5, 0.3, 0.04, 0.02), cap(s * 0.66, 0.64, 0.12, s * 0.62, 0.5, 0.3, 0.04, 0.02)], { h: 0.026 }), dsteel); } },
    armRX: (k) => { k.rbox(0.5, 0.36, 0.13, 0.03, [0x5c3a22, 0x7a4f2e], { y: -0.82, z: 0.04 }); k.box(0.5, 0.03, 0.14, 0x3b2616, { y: -0.78, z: 0.04 }); k.box(0.06, 0.07, 0.15, 0xffc933, { y: -0.78, z: 0.04 }); },
  }),
};
function fur(k) { k.add(blob([cap(0, 0, 0, 0, -0.62, 0.01, 0.15, 0.14), cap(0.08, -0.5, 0, 0.13, -0.74, 0, 0.06, 0.015), cap(-0.08, -0.5, 0.05, -0.13, -0.74, 0.05, 0.06, 0.015), cap(0, -0.5, -0.1, 0, -0.75, -0.13, 0.06, 0.015)], { h: 0.032 }), 0xeaf4ff); }
