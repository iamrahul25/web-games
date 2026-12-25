// Small loose models: explosive barrels, pickups, projectiles, companions.
import * as THREE from 'three';
import { Kit } from './geo.js';
import { toon } from './render.js';
const P2 = Math.PI / 2, INK = 0x1c1f33, TAU = Math.PI * 2;
const F = {
  gas: (k) => { k.cyl(0.33, 0.33, 0.7, [0xb0243c, 0xff4a4a], { y: 0.45 }); k.dome(0.33, 0xff4a4a, { y: 0.8 }); k.cyl(0.24, 0.3, 0.14, INK, { y: 0.07 }); k.torus(0.16, 0.03, 0xc3cbdd, { y: 1.18, rx: P2 }); k.cyl(0.08, 0.08, 0.14, 0xffd21f, { y: 1.14 }); k.box(0.3, 0.26, 0.03, 0xffffff, { y: 0.5, z: 0.325 }); k.cone(0.09, 0.16, 0xff6a1a, { y: 0.5, z: 0.34, sz: 0.3 }, 4); },
  pump: (k) => { k.rbox(0.9, 1.9, 0.65, 0.08, [0xb0243c, 0xe5304a], { y: 0.98 }); k.rbox(0.7, 0.5, 0.1, 0.03, 0x23263a, { y: 1.45, z: 0.32 }); k.box(0.5, 0.22, 0.05, 0x9cff5a, { y: 1.48, z: 0.37 }); k.rbox(0.96, 0.25, 0.7, 0.06, 0xf4f0e6, { y: 1.98 }); k.tube([[0.45, 1.2, 0], [0.75, 0.9, 0.1], [0.7, 0.3, 0.1], [0.5, 0.5, 0.2]], 0.045, INK); k.rbox(0.12, 0.24, 0.24, 0.04, 0xffd21f, { x: 0.48, y: 1.2, z: 0.05 }); },
  soda: (k) => { k.box(1.1, 0.14, 1.1, [0x8a5a34, 0xb98350], { y: 0.07 }); for (let y = 0; y < 3; y++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) k.cyl(0.15, 0.15, 0.32, [0xff5a2a, 0x5fd04a, 0x8f5cf0][y], { x: (a - 1) * 0.33, z: (b - 1) * 0.33, y: 0.31 + y * 0.34 }, 9); k.box(1.04, 0.03, 1.04, 0xe8f6ff, { y: 1.18 }); },
  chlorine: (k) => { k.cyl(0.36, 0.36, 0.95, [0x1f8f9a, 0x4ad0d8], { y: 0.5 }); for (const y of [0.1, 0.5, 0.92]) k.torus(0.36, 0.035, 0xffffff, { y, rx: P2 }); k.cyl(0.13, 0.13, 0.1, 0xffd21f, { y: 1.02 }); k.box(0.34, 0.3, 0.03, 0xffd21f, { y: 0.68, z: 0.355 }); k.ball(0.07, INK, { y: 0.71, z: 0.375 }, 8); },
  spark: (k) => { k.rbox(0.8, 1.35, 0.55, 0.05, [0x5f6a86, 0x95a0ba], { y: 0.7 }); k.box(0.6, 0.5, 0.04, 0xffd21f, { y: 0.95, z: 0.28 }); k.ext([[-0.03, 0.18], [0.09, 0.18], [0.02, 0.03], [0.1, 0.03], [-0.07, -0.2], [-0.01, -0.03], [-0.09, -0.03]], 0.03, INK, { y: 0.96, z: 0.31 }, 0.002); for (const x of [-0.22, 0, 0.22]) { k.cyl(0.05, 0.07, 0.24, 0xe08a3a, { x, y: 1.48 }, 8); k.ball(0.06, 0x7df0ff, { x, y: 1.62 }, 8); } },
  firework: (k) => { k.box(1, 0.7, 0.8, [0x8a5a34, 0xc8925a], { y: 0.35 }); k.box(1.02, 0.24, 0.82, 0xe5304a, { y: 0.4 }); for (let i = 0; i < 6; i++) { const x = -0.33 + (i % 3) * 0.33, z = i > 2 ? 0.18 : -0.18, c = [0xffd21f, 0x5fe0f0, 0xff5a8a, 0x8fe05a, 0xff8a1f, 0xb07aff][i]; k.cyl(0.09, 0.09, 0.5, c, { x, z, y: 0.86, rz: (i - 2.5) * 0.06 }, 9); k.cone(0.13, 0.22, 0xffffff, { x, z, y: 1.2, rz: (i - 2.5) * 0.06 }, 9); } },
  cryo: (k) => { k.cyl(0.34, 0.34, 0.9, [0x8fc8f0, 0xf0faff], { y: 0.5 }); k.dome(0.34, 0xf0faff, { y: 0.95 }); k.torus(0.35, 0.04, 0x2f86c9, { y: 0.3, rx: P2 }); k.torus(0.35, 0.04, 0x2f86c9, { y: 0.8, rx: P2 }); for (let i = 0; i < 3; i++) k.box(0.05, 0.36, 0.04, 0x2f86c9, { y: 0.55, z: 0.34, rz: i * TAU / 6 }); k.cyl(0.07, 0.07, 0.2, 0x636d8a, { y: 1.33 }); k.torus(0.13, 0.025, 0xe5304a, { y: 1.4, rx: P2 }); for (let i = 0; i < 5; i++) k.cone(0.05, 0.22, 0xc8f0ff, { x: Math.sin(i * 1.3) * 0.32, z: Math.cos(i * 1.3) * 0.32, y: 0.06, rx: Math.PI }, 5); },
  oxygen: (k) => { for (const x of [-0.2, 0.2]) { k.cyl(0.18, 0.18, 1.2, [0x2f8f6a, 0x6ae0a8], { x, y: 0.72 }); k.dome(0.18, 0xffffff, { x, y: 1.32 }); k.cyl(0.05, 0.05, 0.16, 0xffc933, { x, y: 1.55 }); } k.box(0.8, 0.1, 0.5, 0xc3cbdd, { y: 0.1 }); k.box(0.8, 0.08, 0.42, 0xc3cbdd, { y: 0.95 }); k.box(0.7, 0.24, 0.03, 0xffffff, { y: 0.62, z: 0.19 }); },
  // pickups
  coffee: (k) => { k.cyl(0.2, 0.15, 0.44, 0xffffff, { y: 0.25 }); k.cyl(0.205, 0.175, 0.2, 0x9a5f34, { y: 0.26 }); k.cyl(0.22, 0.22, 0.06, INK, { y: 0.49 }); k.box(0.16, 0.05, 0.06, 0xff4a5a, { y: 0.27, z: 0.18 }); k.box(0.05, 0.16, 0.06, 0xff4a5a, { y: 0.27, z: 0.18 }); },
  magnet: (k) => { k.torus(0.2, 0.08, 0xe5304a, { y: 0.35, rz: Math.PI }, Math.PI); for (const s of [-1, 1]) { k.cyl(0.08, 0.08, 0.14, 0xe5304a, { x: s * 0.2, y: 0.41 }); k.cyl(0.082, 0.082, 0.1, 0xf4f6fb, { x: s * 0.2, y: 0.52 }); } },
  stamp: (k) => { k.rbox(0.44, 0.14, 0.34, 0.03, 0xe5304a, { y: 0.1 }); k.cyl(0.09, 0.13, 0.22, [0x8a5a34, 0xc8925a], { y: 0.28 }); k.ball(0.13, 0xc8925a, { y: 0.46 }); },
  freeze: (k) => { for (let i = 0; i < 3; i++) { k.box(0.07, 0.62, 0.07, 0x8fe0ff, { y: 0.35, rz: i * TAU / 6 }); } for (let i = 0; i < 6; i++) k.box(0.05, 0.16, 0.05, 0xffffff, { x: Math.sin(i * TAU / 6) * 0.22, y: 0.35 + Math.cos(i * TAU / 6) * 0.22, rz: -i * TAU / 6 + 0.8 }); },
  parcel: (k) => { k.box(0.7, 0.6, 0.6, [0xb8834a, 0xe8bf84], { y: 0.3 }); k.box(0.14, 0.61, 0.61, 0xff6a1a, { y: 0.3 }); k.box(0.71, 0.61, 0.1, 0xff6a1a, { y: 0.3 }); k.box(0.24, 0.18, 0.02, 0xffffff, { x: 0.2, y: 0.4, z: 0.305 }); },
  coin: (k) => { k.cyl(0.15, 0.15, 0.055, 0xffc21f, { rx: P2 }, 14); k.cyl(0.105, 0.105, 0.07, 0xffe88a, { rx: P2 }, 12); },
  note: (k) => { k.box(0.34, 0.17, 0.035, 0x5fc05a); k.box(0.1, 0.18, 0.045, 0xd8ffb8); },
  // projectiles, nose along +Z
  nail: (k) => { k.cyl(0.025, 0.012, 0.5, 0xc3cbdd, { rx: -P2 }, 7); k.cyl(0.065, 0.065, 0.03, 0xffd21f, { rx: P2, z: -0.25 }, 8); },
  bubble: (k) => { k.ball(0.3, 0xa8ecff); k.ball(0.07, 0xffffff, { x: 0.12, y: 0.14, z: 0.2 }, 8); },
  box: (k) => { k.box(0.36, 0.36, 0.36, [0xb8834a, 0xe8bf84]); k.box(0.09, 0.37, 0.37, 0xe5304a); k.box(0.37, 0.12, 0.2, 0xffffff); },
  blade: (k) => { k.cyl(0.36, 0.36, 0.035, 0xe8eef8, {}, 18); for (let i = 0; i < 10; i++) k.box(0.12, 0.034, 0.12, 0xaab4c8, { x: Math.sin(i * 0.628) * 0.36, z: Math.cos(i * 0.628) * 0.36, ry: i * 0.628 + 0.6 }); k.cyl(0.13, 0.13, 0.05, 0xe5304a); },
  rocket: (k) => { k.cyl(0.11, 0.11, 0.5, 0xffffff, { rx: P2 }); k.cone(0.12, 0.26, 0xe5304a, { rx: P2, z: 0.37 }); for (let i = 0; i < 4; i++) k.box(0.03, 0.22, 0.2, 0x3f78d8, { x: Math.sin(i * P2 + 0.78) * 0.15, y: Math.cos(i * P2 + 0.78) * 0.15, z: -0.22, rz: -i * P2 - 0.78 }); },
  bee: (k) => { k.ball(0.12, 0xffd21f, { sz: 1.4 }, 10); k.ball(0.122, INK, { z: 0.01, sz: 0.3 }, 10); k.ball(0.09, INK, { z: 0.15 }, 8); k.cone(0.035, 0.12, INK, { z: -0.2, rx: -P2 }, 6); for (const s of [-1, 1]) k.ball(0.1, 0xffffff, { x: s * 0.11, y: 0.11, sy: 0.2, sx: 1.2, sz: 0.7 }, 8); },
  hole: (k) => { k.ball(0.42, [0x0a0418, 0x3a1080], {}, 18); k.torus(0.7, 0.06, 0xffa02a, { rx: 1.2 }, TAU, 26); k.torus(0.95, 0.035, 0xff3dc0, { rx: 1.35, ry: 0.2 }, TAU, 28); },
  drone: (k) => { k.rbox(0.42, 0.16, 0.42, 0.05, 0xff6a1a); k.box(0.24, 0.17, 0.24, [0xb8834a, 0xe8bf84], { y: -0.14 }); k.ball(0.07, 0x7df0ff, { z: 0.22 }, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(0.05, 0.04, 0.3, INK, { x: a * 0.25, z: b * 0.25, ry: a * b * 0.78 }); k.cyl(0.17, 0.17, 0.02, 0xe8eef8, { x: a * 0.34, y: 0.07, z: b * 0.34 }, 12); } k.cyl(0.03, 0.03, 0.2, INK, { y: -0.05, z: 0.3, rx: P2 }); },
};
const geo = {}; let mat;
export const propGeo = (n) => { if (!geo[n]) { const k = new Kit(); F[n](k); geo[n] = k.build(); } return geo[n]; };
export function prop(n, shadow = true) { const m = new THREE.Mesh(propGeo(n), mat ||= toon({ rim: 0.35 })); m.castShadow = shadow; return m; }
export const propMat = () => (mat ||= toon({ rim: 0.35 }));

export function makeBeacon(color) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color) }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float t; void main(){ float s = step(.5, fract(u.y * 9. - t * 1.4 + sin(u.x * 6.283) * .15)); gl_FragColor = vec4(c, pow(1. - u.y, 1.7) * (.42 + .3 * s)); }' }));
  m.renderOrder = 8; return m;
}
