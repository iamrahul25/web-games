// The player: jointed courier with 12 outfits, two-bone arm IK onto whatever gun is held, and procedural motion.
import * as THREE from 'three';
import { Kit } from './geo.js';
import { blob, ell, cap, rbx, cut } from './sdf.js';
import { toon } from './render.js';
import { clamp, damp, lerp, TAU } from './util.js';

const INKY = 0x1c1f33, H = 0.026;
const S = { tan: 0xe0a57c, fair: 0xf3c4a2, brown: 0x9a6243, deep: 0x6b4130 };

const cardboard = (k, o = {}) => {
  const { x = 0, y = 0.3, z = -0.32, w = 0.46, h = 0.42, d = 0.3, c = [0xb8834a, 0xdcae72], tape = 0xff6a1a } = o;
  k.rbox(w, h, d, 0.015, c, { x, y, z });
  k.box(w * 0.2, h + 0.012, d + 0.012, tape, { x, y, z });
  k.box(w * 0.3, h * 0.26, 0.012, 0xf7f8fc, { x: x + w * 0.27, y: y - h * 0.2, z: z - d / 2 - 0.004 });
  for (let i = 0; i < 5; i++) k.box(0.008 + (i % 2) * 0.006, h * 0.12, 0.014, INKY, { x: x + w * 0.2 + i * 0.02, y: y - h * 0.2, z: z - d / 2 - 0.006 });
};
const straps = (k, c) => { for (const s of [-1, 1]) k.tube([[s * 0.13, 0.52, -0.1], [s * 0.14, 0.53, 0.06], [s * 0.13, 0.36, 0.135], [s * 0.14, 0.18, 0.09], [s * 0.15, 0.14, -0.1]], 0.02, c); };
const capHat = (k, c, c2, badge = 0xffffff) => {
  k.add(blob([ell(0, 0.27, -0.01, 0.15, 0.13, 0.16), cut(rbx(0, 0.13, 0, 0.3, 0.11, 0.3))], { h: H }), c);
  k.add(blob([ell(0, 0.245, 0.15, 0.115, 0.016, 0.1)], { h: 0.016 }), c2);
  k.rbox(0.1, 0.06, 0.02, 0.008, badge, { y: 0.31, z: 0.142, rx: -0.35 }); k.ball(0.018, c2, { y: 0.4, z: -0.01 });
};
const hairShort = (k, c) => k.add(blob([ell(0, 0.24, -0.035, 0.142, 0.14, 0.145), cut(ell(0, 0.13, 0.13, 0.17, 0.12, 0.13)), cap(-0.06, 0.35, 0.07, 0.05, 0.36, 0.1, 0.035, 0.02)], { h: H }), c);

export const OUTFITS = [
  { id: 'dex', name: 'Dex', line: 'First day on the job. Last day for them.', bonus: 'No bonus, just grit', price: 0, skin: S.tan, hair: 0x4a2f22, shirt: 0xff6a1a, sleeve: 0x2a2f55, pants: 0x3a4472, shoe: 0xf4f0e6, collar: 0xffffff, head: (k) => capHat(k, 0xff6a1a, 0x2a2f55), pack: (k) => { straps(k, 0x2a2f55); cardboard(k); } },
  { id: 'mina', name: 'Mina', line: 'Five-star rating. Zero survivors.', bonus: '+6% move speed', mod: { speed: 0.06 }, price: 900, skin: S.fair, hair: 0xd1477a, shirt: 0x14a3a0, sleeve: 0x14a3a0, pants: 0x23263f, shoe: 0xffd21f, collar: 0xffd21f, slim: 1, head: (k) => { k.add(blob([ell(0, 0.24, -0.03, 0.146, 0.145, 0.15), cut(ell(0, 0.12, 0.14, 0.13, 0.135, 0.13)), cap(0, 0.33, -0.14, 0, 0.36, -0.24, 0.05), cap(0, 0.36, -0.24, 0.03, 0.08, -0.32, 0.075, 0.02)], { h: H }), 0xd1477a); k.torus(0.15, 0.018, 0x23263f, { y: 0.22, z: -0.01 }, Math.PI); for (const s of [-1, 1]) k.cyl(0.05, 0.05, 0.04, 0xffd21f, { x: s * 0.145, y: 0.2, z: -0.01, rz: Math.PI / 2 }); }, pack: (k) => { straps(k, 0x23263f); cardboard(k, { tape: 0x14a3a0, w: 0.4 }); } },
  { id: 'slice', name: 'Slice', line: 'Thirty minutes or they are free. From this world.', bonus: '+10% tips', mod: { tips: 0.1 }, price: 2600, skin: S.brown, hair: 0x231a1a, shirt: 0xe5304a, sleeve: 0xfff3e0, pants: 0x2a2f3f, shoe: 0xe5304a, collar: 0xfff3e0, head: (k) => { hairShort(k, 0x231a1a); k.torus(0.15, 0.022, 0xe5304a, { y: 0.27, z: -0.012, rx: Math.PI / 2 }); k.add(blob([ell(0, 0.265, 0.15, 0.13, 0.014, 0.1)], { h: 0.016 }), 0xe5304a); }, pack: (k) => { straps(k, 0x2a2f3f); k.rbox(0.56, 0.5, 0.36, 0.04, [0xb0243c, 0xe5304a], { y: 0.33, z: -0.34 }); k.box(0.57, 0.04, 0.37, 0xfff3e0, { y: 0.44, z: -0.34 }); k.ext([[-0.1, 0.09], [0.1, 0.09], [0, -0.13]], 0.02, 0xffc93a, { y: 0.25, z: -0.525 }); for (const [x, y] of [[-0.03, 0.29], [0.04, 0.27], [0, 0.19]]) k.ball(0.022, 0xe5304a, { x, y, z: -0.535, sz: 0.5 }); } },
  { id: 'postie', name: 'Penny Post', line: 'Neither rain, nor snow, nor teeth.', bonus: '+10% max health', mod: { hp: 0.1 }, price: 6500, skin: S.deep, hair: 0x2a1c18, shirt: 0x5a8fd8, sleeve: 0x5a8fd8, pants: 0x27406b, shoe: 0x1c1f33, collar: 0x27406b, slim: 1, head: (k) => { k.add(blob([ell(0, 0.23, -0.04, 0.16, 0.14, 0.15), cut(ell(0, 0.12, 0.14, 0.14, 0.13, 0.13)), ell(-0.12, 0.16, -0.06, 0.07, 0.09, 0.08), ell(0.12, 0.16, -0.06, 0.07, 0.09, 0.08)], { h: H }), 0x2a1c18); k.cyl(0.2, 0.15, 0.07, 0x27406b, { y: 0.37, z: -0.01, rx: 0.1 }); k.cyl(0.152, 0.155, 0.06, 0x1c2c50, { y: 0.315, z: 0 }); k.add(blob([ell(0, 0.29, 0.14, 0.12, 0.014, 0.08)], { h: 0.016 }), INKY); k.ball(0.028, 0xffd21f, { y: 0.33, z: 0.155, sz: 0.5 }); }, pack: (k) => { k.tube([[0.17, 0.52, 0.02], [0, 0.34, 0.15], [-0.2, 0.08, 0.1]], 0.022, 0x8a5a30); k.rbox(0.18, 0.32, 0.38, 0.04, [0x7a4a24, 0xa86c38], { x: -0.29, y: 0.02, z: -0.04 }); for (let i = 0; i < 3; i++) k.box(0.02, 0.2, 0.26, 0xffffff, { x: -0.33 + i * 0.05, y: 0.16 + i * 0.02, z: -0.04, rx: 0.1 * i }); cardboard(k, { w: 0.34, h: 0.3, d: 0.2, z: -0.25, y: 0.34, tape: 0x5a8fd8 }); } },
  { id: 'rider', name: 'Throttle', line: 'Red lights are a suggestion.', bonus: '+8% reload, +3% speed', mod: { reload: 0.08, speed: 0.03 }, price: 16000, skin: S.tan, noFace: true, shirt: 0x23263a, sleeve: 0x23263a, pants: 0x2f3350, shoe: 0x14162b, collar: 0xffd21f, head: (k) => { k.add(blob([ell(0, 0.2, 0, 0.17, 0.19, 0.185), rbx(0, 0.09, 0.09, 0.1, 0.07, 0.1, 0.05), cut(ell(0, 0.2, 0.2, 0.125, 0.065, 0.1))], { h: H }), 0xffd21f); k.add(blob([ell(0, 0.2, 0.015, 0.155, 0.1, 0.16)], { h: H }), 0x2c3a6a); k.box(0.05, 0.03, 0.34, INKY, { y: 0.375, z: 0 }); k.box(0.1, 0.02, 0.02, 0xbfe6ff, { x: -0.06, y: 0.235, z: 0.165, rz: 0.3 }); }, pack: (k) => { for (const s of [-1, 1]) k.box(0.03, 0.3, 0.02, 0xffd21f, { x: s * 0.12, y: 0.3, z: 0.13, rx: -0.05 }); straps(k, 0xffd21f); k.rbox(0.42, 0.44, 0.28, 0.08, [0x1c1f33, 0x3a3f60], { y: 0.32, z: -0.3 }); k.box(0.3, 0.05, 0.02, 0xffd21f, { y: 0.4, z: -0.44 }); } },
  { id: 'milk', name: 'Gus the Milkman', line: 'Expired. So are you.', bonus: '+1 health per second', mod: { regen: 1 }, price: 38000, skin: S.fair, hair: 0xe0dcd4, shirt: 0xf6fbff, sleeve: 0xf6fbff, pants: 0xeaf2fb, shoe: INKY, collar: 0x2f86c9, head: (k) => { hairShort(k, 0xd9d4cc); k.cyl(0.16, 0.15, 0.08, 0xf6fbff, { y: 0.35, z: -0.01 }); k.cyl(0.153, 0.153, 0.03, 0x2f86c9, { y: 0.32, z: -0.01 }); k.add(blob([ell(0, 0.3, 0.14, 0.11, 0.014, 0.08)], { h: 0.016 }), INKY); k.add(blob([cap(0, 0.1, 0.145, -0.08, 0.085, 0.12, 0.022, 0.008), cap(0, 0.1, 0.145, 0.08, 0.085, 0.12, 0.022, 0.008)], { h: 0.014 }), 0xe8e4dc); }, pack: (k) => { for (const s of [-1, 1]) k.cone(0.045, 0.08, 0x2f86c9, { x: s * 0.045, y: 0.51, z: 0.13, rz: s * Math.PI / 2 }, 8); straps(k, 0x2f86c9); k.rbox(0.5, 0.24, 0.3, 0.02, [0x9a6a3a, 0xc8925a], { y: 0.16, z: -0.31 }); for (let i = 0; i < 6; i++) { const x = -0.15 + (i % 3) * 0.15, z = -0.38 + (i > 2 ? 0.14 : 0); k.cyl(0.055, 0.06, 0.34, 0xffffff, { x, z, y: 0.3 }); k.cyl(0.03, 0.05, 0.08, 0xffffff, { x, z, y: 0.5 }); k.cyl(0.035, 0.035, 0.03, 0x2f86c9, { x, z, y: 0.55 }); } } },
  { id: 'nick', name: 'Night Shift Nick', line: 'Knows who has been naughty.', bonus: '+15% XP', mod: { xp: 0.15 }, price: 90000, skin: S.fair, hair: 0xffffff, shirt: 0xd8233b, sleeve: 0xd8233b, pants: 0xd8233b, shoe: INKY, collar: 0xffffff, fat: 0.13, head: (k) => { k.add(blob([ell(0, 0.24, -0.04, 0.145, 0.13, 0.14), cut(ell(0, 0.15, 0.13, 0.14, 0.12, 0.13)), ell(0, 0.05, 0.1, 0.11, 0.09, 0.07), cap(-0.12, 0.14, 0.05, -0.05, 0.02, 0.12, 0.045), cap(0.12, 0.14, 0.05, 0.05, 0.02, 0.12, 0.045), cap(0, 0, 0.12, 0, -0.1, 0.13, 0.07, 0.02), cut(ell(0, 0.095, 0.17, 0.05, 0.018, 0.04))], { h: H }), 0xffffff); k.torus(0.15, 0.036, 0xffffff, { y: 0.29, z: -0.01, rx: Math.PI / 2 }); k.add(blob([cap(0, 0.3, 0, 0.03, 0.43, -0.05, 0.145, 0.07), cap(0.03, 0.43, -0.05, 0.13, 0.43, -0.13, 0.065, 0.03)], { h: H }), 0xd8233b); k.ball(0.045, 0xffffff, { x: 0.15, y: 0.41, z: -0.15 }); }, pack: (k) => { k.torus(0.2, 0.03, INKY, { y: 0.07, rx: Math.PI / 2, sy: 0.85 }); k.box(0.09, 0.07, 0.03, 0xffc933, { y: 0.07, z: 0.19 }); k.box(0.07, 0.36, 0.04, 0xffffff, { y: 0.3, z: 0.165, rx: 0.05 }); k.add(blob([ell(0, 0.28, -0.36, 0.28, 0.3, 0.24), ell(0, 0.6, -0.3, 0.07, 0.07, 0.07)], { h: 0.036 }), [0x7a2f1c, 0xb0532f]); k.torus(0.08, 0.018, 0xffd21f, { y: 0.55, z: -0.31, rx: Math.PI / 2 }); k.rbox(0.13, 0.13, 0.13, 0.01, 0x3fb56a, { x: 0.12, y: 0.6, z: -0.3, rz: 0.4 }); } },
  { id: 'boxbot', name: 'Boxbot', line: 'Some assembly required.', bonus: '+12% magazine', mod: { mag: 0.12 }, price: 220000, skin: 0xb8834a, noFace: true, shirt: 0xc9965c, sleeve: 0xb8bfcc, pants: 0xb8bfcc, shoe: 0xc9965c, collar: 0xff6a1a, hands: 0x5c6680, head: (k) => { k.rbox(0.36, 0.33, 0.31, 0.02, [0xb8834a, 0xe0b47a], { y: 0.2 }); k.box(0.07, 0.34, 0.32, 0xff6a1a, { x: 0.09, y: 0.2 }); for (const x of [-0.085, 0.085]) { k.cyl(0.055, 0.055, 0.03, INKY, { x, y: 0.235, z: 0.155, rx: Math.PI / 2 }); k.cyl(0.038, 0.038, 0.035, 0x7df0ff, { x, y: 0.235, z: 0.158, rx: Math.PI / 2 }); } k.box(0.16, 0.03, 0.02, INKY, { y: 0.11, z: 0.155 }); k.cyl(0.008, 0.008, 0.14, INKY, { x: -0.1, y: 0.42 }); k.ball(0.03, 0xff3d5a, { x: -0.1, y: 0.5 }); }, pack: (k) => { k.rbox(0.46, 0.42, 0.32, 0.02, [0xb8834a, 0xdcae72], { y: 0.3 }); k.box(0.24, 0.16, 0.02, 0xf7f8fc, { y: 0.34, z: 0.165 }); for (let i = 0; i < 3; i++) k.ball(0.022, [0xff3d5a, 0xffd21f, 0x5fe08a][i], { x: -0.07 + i * 0.07, y: 0.36, z: 0.18 }); k.box(0.16, 0.02, 0.025, INKY, { y: 0.3, z: 0.167 }); cardboard(k, { z: -0.3, w: 0.38, h: 0.34, d: 0.22 }); } },
  { id: 'cluck', name: 'Cluck Norris', line: 'Delivery wings, extra angry.', bonus: 'One extra air jump', mod: { jumps: 1 }, price: 550000, skin: S.tan, noFace: true, shirt: 0xfff6dc, sleeve: 0xfff6dc, pants: 0xffa92e, shoe: 0xff8a1f, collar: 0xe5304a, fat: 0.1, hands: 0xfff6dc, head: (k) => { k.add(blob([ell(0, 0.2, 0, 0.17, 0.2, 0.17), ell(0, 0.02, 0, 0.15, 0.09, 0.14)], { h: H }), 0xfff6dc); k.cone(0.075, 0.17, 0xffa92e, { y: 0.17, z: 0.21, rx: Math.PI / 2, sz: 0.75 }, 8); k.add(blob([ell(0, 0.42, 0.06, 0.03, 0.06, 0.05), ell(0, 0.44, -0.01, 0.03, 0.075, 0.05), ell(0, 0.4, -0.08, 0.03, 0.06, 0.05)], { h: 0.022 }), 0xe5304a); k.ball(0.04, 0xe5304a, { y: 0.07, z: 0.17, sy: 1.5 }); for (const s of [-1, 1]) { k.ball(0.045, 0xffffff, { x: s * 0.09, y: 0.25, z: 0.125 }); k.ball(0.02, INKY, { x: s * 0.095, y: 0.25, z: 0.163 }); k.box(0.08, 0.02, 0.03, INKY, { x: s * 0.085, y: 0.305, z: 0.14, rz: -s * 0.4 }); } }, pack: (k) => { for (const s of [-1, 1]) k.add(blob([ell(s * 0.25, 0.3, -0.12, 0.07, 0.19, 0.16, [0.4, 0, s * 0.3]), ell(s * 0.27, 0.17, -0.22, 0.05, 0.1, 0.12, [0.7, 0, 0])], { h: 0.032 }), 0xffe9ae); cardboard(k, { z: -0.31, w: 0.36, h: 0.32, d: 0.2, tape: 0xe5304a }); } },
  { id: 'knight', name: 'Sir Ships-a-Lot', line: 'Thou hast mail.', bonus: 'Take 10% less damage', mod: { armor: 0.1 }, price: 1400000, skin: S.fair, noFace: true, shirt: 0xaeb9cf, sleeve: 0x98a4bd, pants: 0x7c88a4, shoe: 0x98a4bd, collar: 0xffc933, hands: 0x7c88a4, head: (k) => { k.add(blob([cap(0, 0.04, 0, 0, 0.24, 0, 0.145, 0.16), cap(0, 0.12, 0.1, 0, 0.2, 0.13, 0.05, 0.06), cut(rbx(0, 0.225, 0.2, 0.12, 0.014, 0.12, 0.008))], { h: 0.022 }), 0xb9c4d8); k.box(0.19, 0.03, 0.05, INKY, { y: 0.225, z: 0.115 }); k.box(0.025, 0.36, 0.03, 0xffc933, { y: 0.19, z: 0.165, rx: -0.06 }); k.add(blob([cap(0, 0.38, 0.04, 0, 0.5, -0.03, 0.03, 0.05), cap(0, 0.5, -0.03, 0, 0.42, -0.24, 0.055, 0.02)], { h: 0.024 }), 0xe5304a); }, pack: (k) => { for (const s of [-1, 1]) k.ball(0.11, [0x8a96b0, 0xc4cfe2], { x: s * 0.24, y: 0.48, sy: 0.8 }); k.ext([[-0.11, 0.13], [0.11, 0.13], [0.11, -0.02], [0, -0.15], [-0.11, -0.02]], 0.03, 0xe5304a, { y: 0.32, z: 0.15 }); k.box(0.09, 0.07, 0.03, 0xffc933, { y: 0.34, z: 0.165 }); straps(k, 0x7a4a24); cardboard(k, { tape: 0xffc933 }); } },
  { id: 'zero', name: 'Zero-G', line: 'Out for delivery. Way out.', bonus: '+15% Express charge', mod: { rush: 0.15 }, price: 3600000, skin: S.brown, noFace: true, shirt: 0xf2f5fa, sleeve: 0xf2f5fa, pants: 0xf2f5fa, shoe: 0x8a94b0, collar: 0xff6a1a, fat: 0.07, hands: 0xff6a1a, head: (k) => { k.add(blob([ell(0, 0.2, 0, 0.2, 0.21, 0.2), cut(ell(0, 0.21, 0.19, 0.135, 0.115, 0.12))], { h: H }), 0xf2f5fa); k.add(blob([ell(0, 0.21, 0.03, 0.17, 0.15, 0.175)], { h: H }), [0xe07a1a, 0xffd25a]); k.box(0.05, 0.07, 0.015, 0xfff3c0, { x: -0.07, y: 0.27, z: 0.185, rz: 0.4 }); k.cyl(0.04, 0.04, 0.05, 0xff6a1a, { x: 0.2, y: 0.2, rz: Math.PI / 2 }); }, pack: (k) => { k.rbox(0.22, 0.15, 0.08, 0.02, 0x8a94b0, { y: 0.32, z: 0.17 }); for (let i = 0; i < 3; i++) k.ball(0.02, [0xff3d5a, 0xffd21f, 0x5fe08a][i], { x: -0.06 + i * 0.06, y: 0.34, z: 0.215 }); k.rbox(0.44, 0.5, 0.24, 0.05, [0xb0b9cc, 0xe8edf5], { y: 0.32, z: -0.29 }); for (const s of [-1, 1]) k.cone(0.08, 0.14, 0xff6a1a, { x: s * 0.12, y: 0.03, z: -0.3 }); k.box(0.2, 0.12, 0.02, 0xff6a1a, { y: 0.38, z: -0.41 }); } },
  { id: 'gold', name: 'Employee of the Month', line: 'The plaque was solid gold too.', bonus: '+25% tips, +10% damage', mod: { tips: 0.25, dmg: 0.1 }, price: 12000000, skin: 0xffca3a, hair: 0xffe38a, shirt: 0xffb81f, sleeve: 0xffd45a, pants: 0xe8980f, shoe: 0xfff0b0, collar: 0xffffff, head: (k) => capHat(k, 0xffd45a, 0xe8980f), pack: (k) => { straps(k, 0xe8980f); cardboard(k, { c: [0xe09a10, 0xffe07a], tape: 0xffffff }); k.ext([...Array(10)].map((_, i) => { const r = i % 2 ? 0.045 : 0.1, a = i * Math.PI / 5; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.03, 0xffffff, { x: 0.1, y: 0.4, z: 0.135 }); } },
];

function build(o) {
  const f = o.fat || 0, sl = o.slim ? 0.9 : 1, skin = o.skin, handC = o.hands || skin;
  const P = {};
  const mk = (n, fn) => { const k = new Kit(); fn(k); P[n] = k.build(); };
  mk('head', (k) => {
    if (!o.noFace) {
      k.add(blob([ell(0, 0.215, -0.005, 0.128, 0.145, 0.142), ell(0, 0.115, 0.03, 0.098 * sl, 0.09, 0.1), cap(0, -0.05, -0.01, 0, 0.1, 0, 0.058), ell(-0.13, 0.185, -0.005, 0.02, 0.038, 0.028), ell(0.13, 0.185, -0.005, 0.02, 0.038, 0.028), ell(0, 0.16, 0.145, 0.02, 0.026, 0.026)], { k: 0.05, h: H }), skin);
      for (const s of [-1, 1]) { k.ball(0.036, 0xffffff, { x: s * 0.051, y: 0.2, z: 0.117, sy: 1.2, sz: 0.7 }); k.ball(0.021, INKY, { x: s * 0.047, y: 0.198, z: 0.136, sy: 1.2, sz: 0.6 }); k.rbox(0.055, 0.014, 0.015, 0.006, o.hair || 0x3a2b2b, { x: s * 0.052, y: 0.258, z: 0.13, rz: -s * 0.12 }); }
      if (o.id !== 'nick' && o.id !== 'milk') k.tube([[-0.035, 0.103, 0.125], [0.005, 0.09, 0.132], [0.045, 0.108, 0.122]], 0.007, 0x7a2f35, {}, 8);
    } else k.cyl(0.055, 0.06, 0.12, skin, { y: -0.01 });
    if (o.id === 'dex' || o.id === 'gold') hairShort(k, o.hair);
    o.head(k);
  });
  mk('torso', (k) => {
    k.add(blob([ell(0, 0.04, 0, (0.15 + f * 0.6) * sl, 0.1, 0.115 + f * 0.7)], { h: H }), o.pants);
    k.add(blob([ell(0, 0.35, 0, (0.185 + f * 0.4) * sl, 0.18, 0.125 + f * 0.4), ell(0, 0.18, 0.005 + f * 0.3, (0.15 + f) * sl, 0.14, 0.112 + f), cap(-0.16 * sl, 0.45, 0, 0.16 * sl, 0.45, 0, 0.07)], { k: 0.09, h: H }), o.shirt);
    k.torus(0.075, 0.024, o.collar, { y: 0.51, rx: Math.PI / 2 }); if (!f) k.torus(0.15 * sl, 0.018, INKY, { y: 0.075, rx: Math.PI / 2, sy: 0.78 });
    if (o.id !== 'boxbot' && o.id !== 'nick' && o.id !== 'knight' && o.id !== 'zero') { k.box(0.012, 0.32, 0.01, o.collar, { y: 0.3, z: 0.126 + f * 0.6 }); k.rbox(0.075, 0.05, 0.015, 0.005, 0xffffff, { x: 0.085, y: 0.38, z: 0.115 + f * 0.5, ry: 0.35 }); }
    o.pack(k);
  });
  mk('upper', (k) => k.add(blob([cap(0, 0, 0, 0, -0.27, 0, 0.07 + f * 0.1, 0.058)], { h: H }), o.sleeve));
  for (const [n, m] of [['foreL', -1], ['foreR', 1]]) mk(n, (k) => {
    k.add(blob([cap(0, 0, 0, 0, -0.19, 0, 0.058, 0.052)], { h: H }), o.sleeve); k.torus(0.05, 0.013, o.collar, { y: -0.205, rx: Math.PI / 2 });
    k.add(blob([cap(0, -0.18, 0, 0, -0.25, 0, 0.038), ell(0, -0.29, 0.005, 0.042, 0.05, 0.034), cap(0.02, -0.31, 0.02, -0.02, -0.315, 0.05, 0.022, 0.018), cap(m * -0.03, -0.27, 0.02, m * -0.04, -0.31, 0.05, 0.016)], { k: 0.03, h: 0.019 }), handC);
  });
  mk('thigh', (k) => k.add(blob([cap(0, 0, 0, 0, -0.35, 0, 0.112 + f * 0.15, 0.088)], { h: H }), o.pants));
  mk('shin', (k) => {
    k.add(blob([cap(0, 0, 0, 0, -0.25, 0, 0.089, 0.082)], { h: H }), o.pants);
    k.add(blob([rbx(0, -0.35, 0.045, 0.066, 0.05, 0.135, 0.046), ell(0, -0.295, -0.01, 0.066, 0.06, 0.072)], { h: 0.022 }), o.shoe); k.rbox(0.128, 0.05, 0.262, 0.02, o.shoe === INKY ? 0x3a3f60 : 0xd9d3c4, { y: -0.384, z: 0.045 });
  });
  return P;
}
const cache = {};
export const outfitGeo = (id) => (cache[id] ||= build(OUTFITS.find((o) => o.id === id)));

const DOWN = new THREE.Vector3(0, -1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
const UP = 0.28, LO = 0.29, HIP = 0.765;

export class Courier {
  constructor(outfit = 'dex') {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.body.scale.set(-1.08, 1.08, 1.08); // built left-handed, mirrored so the gun sits on the camera side
    this.mat = toon({ rim: 0.5 });
    const m = () => { const x = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); x.castShadow = true; x.frustumCulled = false; return x; };
    this.torso = m(); this.head = m(); this.upL = m(); this.upR = m(); this.foL = m(); this.foR = m(); this.thL = m(); this.thR = m(); this.shL = m(); this.shR = m();
    this.body.add(this.torso, this.thL, this.thR);
    this.torso.add(this.head, this.upL, this.upR, this.foL, this.foR);
    this.thL.add(this.shL); this.thR.add(this.shR);
    this.pivot = new THREE.Group(); this.torso.add(this.pivot); this.gun = new THREE.Group(); this.pivot.add(this.gun);
    this.head.position.set(0, 0.53, 0.01); this.pivot.position.set(0.05, 0.4, 0.05);
    this.shL.position.y = this.shR.position.y = -0.355; this.head.scale.setScalar(1.24);
    this.phase = 0; this.kick = 0; this.recoil = 0; this.hipYaw = 0; this.lean = new THREE.Vector2(); this.reloadT = -1; this.bootT = 0; this.air = 0; this.land = 0; this.flip = 0; this.dance = 0;
    this.setOutfit(outfit);
  }
  setOutfit(id) {
    const g = outfitGeo(id); this.outfit = id;
    this.torso.geometry = g.torso; this.head.geometry = g.head; this.upL.geometry = this.upR.geometry = g.upper; this.foL.geometry = g.foreL; this.foR.geometry = g.foreR;
    this.thL.geometry = this.thR.geometry = g.thigh; this.shL.geometry = this.shR.geometry = g.shin;
  }
  setGun(model) {
    this.gun.clear(); this.model = model; if (!model) return;
    this.gmesh = new THREE.Mesh(model.geo, this.mat); this.gmesh.castShadow = true; this.gun.add(this.gmesh);
    this.spin = null; if (model.spin) { this.spin = new THREE.Mesh(model.spin, this.mat); this.spin.position.set(...model.spinAt); this.gun.add(this.spin); }
    this.gun.scale.setScalar(model.scale || 1); this.swapT = 1;
  }
  muzzle(out) { return this.gun.localToWorld(out.set(...this.model.muzzle)); }
  shoot(power) { this.recoil = Math.min(1.6, this.recoil + power); }
  arm(up, fo, sx, target, side) {
    v1.set(sx, 0.45, 0); v2.copy(target).sub(v1);
    const d = clamp(v2.length(), 0.08, UP + LO - 0.004); v2.normalize();
    const a = Math.acos(clamp((UP * UP + d * d - LO * LO) / (2 * UP * d), -1, 1));
    v3.set(side * 0.7, -1, -0.25); v3.addScaledVector(v2, -v3.dot(v2)).normalize();
    v4.copy(v2).multiplyScalar(Math.cos(a)).addScaledVector(v3, Math.sin(a));
    up.position.copy(v1); up.quaternion.setFromUnitVectors(DOWN, v4);
    fo.position.copy(v1).addScaledVector(v4, UP);
    v3.copy(v1).addScaledVector(v2, d).sub(fo.position).normalize();
    fo.quaternion.setFromUnitVectors(DOWN, v3);
  }
  /** s: {yaw, pitch, vx, vz (world), grounded, vy, speed, dash, dead} */
  update(dt, s) {
    this.root.rotation.y = s.yaw;
    const sn = Math.sin(s.yaw), cs = Math.cos(s.yaw), f = s.vx * sn + s.vz * cs, r = s.vz * sn - s.vx * cs, sp = Math.hypot(f, r);
    this.phase += dt * (3.2 + sp * 1.35) * (sp > 0.3 ? 1 : 0);
    const run = clamp(sp / 5, 0, 1.15), back = f < -0.5 ? -1 : 1;
    this.hipYaw = damp(this.hipYaw, sp > 0.4 ? clamp(Math.atan2(r * back, Math.abs(f) + 0.01), -1.1, 1.1) : 0.25, 12, dt);
    this.air = damp(this.air, s.grounded ? 0 : 1, 14, dt); this.land = damp(this.land, 0, 9, dt);
    this.recoil = damp(this.recoil, 0, 13, dt); this.swapT = damp(this.swapT || 0, 0, 12, dt);
    this.lean.x = damp(this.lean.x, clamp(f / 7, -1, 1), 9, dt); this.lean.y = damp(this.lean.y, clamp(r / 7, -1, 1), 9, dt);
    const ph = this.phase, st = Math.sin(ph) * run, bob = Math.abs(Math.cos(ph)) * 0.05 * run, idle = Math.sin(performance.now() / 420) * 0.008 * (1 - run);
    if (this.flip > 0) this.flip = Math.max(0, this.flip - dt * 2.4);
    const fl = this.flip > 0 ? (1 - this.flip) * TAU : 0;
    this.body.position.y = bob + idle - this.land * 0.16 - this.lean.length() * 0.02;
    this.body.rotation.set(0, 0, 0);
    if (fl) { this.body.rotation.x = fl; this.body.position.y += 0.9 - Math.cos(fl) * 0.9; this.body.position.z = -Math.sin(fl) * 0.9; } else this.body.position.z = 0;
    const L = (th, sh, side, p) => {
      const w = Math.sin(p) * run * 0.85 * back, k = Math.max(0, Math.cos(p) * back) * run * 1.25;
      th.position.set(side * 0.1, HIP - this.land * 0.05, 0);
      th.rotation.set(lerp(-w, side > 0 ? -0.9 : 0.25, this.air) - this.land * 0.9, this.hipYaw, side * 0.05);
      sh.rotation.x = lerp(k + 0.06, side > 0 ? 1.3 : 0.7, this.air) + this.land * 1.7;
    };
    L(this.thL, this.shL, -1, ph); L(this.thR, this.shR, 1, ph + Math.PI);
    if (this.bootT > 0) { this.bootT = Math.max(0, this.bootT - dt * 3.4); const b = Math.sin(this.bootT * Math.PI); this.thR.rotation.set(-1.65 * b, 0, 0); this.shR.rotation.x = 1.2 * (this.bootT > 0.6 ? 1 : 0) * (1 - b) + 0.05; this.body.rotation.x = -0.22 * b; }
    this.torso.position.y = HIP;
    const tw = this.hipYaw * 0.18;
    this.torso.rotation.set(this.lean.x * 0.13 - this.recoil * 0.1 + this.land * 0.35 - clamp(s.pitch, -0.6, 0.6) * 0.3, tw + 0.3, -this.lean.y * 0.1);
    this.head.rotation.set(-s.pitch * 0.55 - this.lean.x * 0.08 + this.land * -0.3, -tw - 0.3, this.lean.y * 0.05);
    const g = this.model;
    if (g) {
      const h = g.hold || [0.1, -0.12, 0.2], rl = this.reloadT >= 0 ? Math.sin(clamp(this.reloadT, 0, 1) * Math.PI) : 0;
      this.pivot.rotation.set(-s.pitch * 0.72 - this.recoil * 0.34 + rl * 0.55 + this.swapT * 1.1 + st * 0.02, -tw - 0.3, rl * -0.5);
      this.gun.position.set(h[0], h[1] + bob * -0.4 + Math.sin(ph * 2) * 0.008 * run, h[2] - this.recoil * 0.13);
      if (this.spin) this.spin.rotation.z += dt * (this.spinV || 0);
      this.pivot.updateMatrix(); this.gun.updateMatrix();
      const tR = v4.set(...(g.grip || [0, -0.05, 0])).applyMatrix4(this.gun.matrix).applyMatrix4(this.pivot.matrix).clone();
      this.arm(this.upR, this.foR, 0.2, tR, 1);
      const tL = new THREE.Vector3(...g.fore).applyMatrix4(this.gun.matrix).applyMatrix4(this.pivot.matrix);
      if (rl) tL.lerp(v2.set(0.02, 0.06, 0.16), Math.sin(clamp(this.reloadT * 2, 0, 1) * Math.PI) * 0.8);
      this.arm(this.upL, this.foL, -0.2, tL, -1);
    }
  }
}
