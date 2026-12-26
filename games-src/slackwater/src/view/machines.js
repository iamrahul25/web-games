// Things you use, all orange, and the things you collect.
import * as THREE from 'three';
import { Geo, STONE, GLOW, facet, veil, ring, outline } from './facet.js';
import { C, MACHINE, mul, mix } from './palette.js';
import { tube } from './creatures.js';

const G = () => new THREE.Group();
const add = (parent, build, mat = STONE, cast = true) => { const g = new Geo(); build(g); const m = g.mesh(mat, cast); parent.add(m); return m; };
const TWO = facet({ side: THREE.DoubleSide });

export function lever(gi, W) {
  const root = G(), col = MACHINE[gi];
  add(root, (g) => { g.box(-0.3, 0, -0.26, -0.12, 0.07, 0.26, mix(C.iron, W.wood, 0.4)); g.box(-0.27, 0.07, -0.2, -0.15, 0.1, 0.2, mul(col, 0.7)); });
  const h = G(); h.position.set(-0.21, 0.08, 0);
  add(h, (g) => { g.box(-0.024, 0, -0.024, 0.024, 0.36, 0.024, col); g.box(-0.04, 0.32, -0.04, 0.04, 0.44, 0.04, C.cream); }, TWO);
  h.rotation.x = 0.75; root.add(h);
  return { root, set: (on, k) => { h.rotation.x += ((on % 2 ? -0.75 : 0.75) - h.rotation.x) * k; } };
}
export function valve(W) {
  const root = G();
  add(root, (g) => { g.prism(outline(6, 0.12, -0.24, 0), 0, 0.26, mix(C.iron, W.wood, 0.3), { s: 0.7 }); });
  const w = G(); w.position.set(-0.24, 0.3, 0);
  add(w, (g) => {
    const n = 10, a = (r, y) => Array.from({ length: n }, (_, i) => [Math.cos(-i / n * 6.283) * r, y, Math.sin(-i / n * 6.283) * r]);
    const o = a(0.17, 0), o2 = a(0.17, 0.045), q = a(0.12, 0.045), q2 = a(0.12, 0);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.poly([o[i], o[j], o2[j], o2[i]], C.orange); g.poly([o2[i], o2[j], q[j], q[i]], C.orange); g.poly([q[i], q[j], q2[j], q2[i]], C.orangeDark); }
    for (const t of [0, 1, 2]) { const c = Math.cos(t * 1.047), s = Math.sin(t * 1.047); g.poly([[c * 0.13 - s * 0.014, 0.03, s * 0.13 + c * 0.014], [c * 0.13 + s * 0.014, 0.03, s * 0.13 - c * 0.014], [-c * 0.13 + s * 0.014, 0.03, -s * 0.13 - c * 0.014], [-c * 0.13 - s * 0.014, 0.03, -s * 0.13 + c * 0.014]], C.orangeDark); }
    g.box(-0.025, -0.05, -0.025, 0.025, 0.07, 0.025, C.gold);
  }, TWO);
  root.add(w);
  return { root, set: (on, k) => { w.rotation.y += (on * Math.PI * 1.25 - w.rotation.y) * k; } };
}
export function bell(W) {
  const root = G();
  add(root, (g) => { for (const s of [-1, 1]) g.box(-0.33, 0, s * 0.24 - 0.035, -0.25, 0.86, s * 0.24 + 0.035, mix(W.wood, C.orange, 0.5)); g.box(-0.35, 0.82, -0.31, -0.23, 0.9, 0.31, C.orange); });
  const b = G(); b.position.set(-0.29, 0.82, 0);
  add(b, (g) => { g.skin([ring(9, 0.155, 0.155, -0.4), ring(9, 0.115, 0.115, -0.31), ring(9, 0.095, 0.095, -0.16), ring(9, 0.045, 0.045, -0.08)], C.brass, { capA: false, cols: [C.orange, C.brass, C.gold] }); g.box(-0.012, -0.1, -0.012, 0.012, 0, 0.012, C.iron); g.box(-0.025, -0.44, -0.025, 0.025, -0.36, 0.025, C.iron); }, TWO);
  root.add(b);
  let t = 9;
  return { root, ring: () => { t = 0; }, update: (dt) => { t += dt; b.rotation.x = Math.sin(t * 9) * 0.65 * Math.exp(-t * 1.6); } };
}
export function plate(gi, W) {
  const root = G(), col = MACHINE[gi], top = G();
  add(root, (g) => { for (const [a, b, c, d] of [[-0.37, -0.37, 0.37, -0.31], [-0.37, 0.31, 0.37, 0.37], [-0.37, -0.31, -0.31, 0.31], [0.31, -0.31, 0.37, 0.31]]) g.box(a, 0, b, c, 0.035, d, mix(C.iron, W.stone2, 0.4)); });
  add(top, (g) => { g.prism(outline(4, 0.415, 0, 0, Math.PI / 4), 0, 0.085, col, { s: 0.93, side: mul(col, 0.72) }); g.prism(outline(4, 0.24, 0, 0, Math.PI / 4), 0.085, 0.092, mix(col, C.cream, 0.55)); });
  root.add(top);
  return { root, set: (on, k) => { top.position.y += ((on ? -0.075 : 0) - top.position.y) * k; } };
}
export function pillar(W) {
  const root = G(), s = mix(W.stone, W.stone2, 0.25);
  add(root, (g) => {
    const sq = (r) => outline(4, r * 1.414, 0, 0, Math.PI / 4), y = 0.94;
    g.prism(sq(0.38), 0, 0.12, s, { side: W.stone2 }); g.prism(sq(0.3), 0.12, y - 0.2, s, { side: mul(s, 0.97) });
    g.prism(sq(0.315), 0.36, 0.44, C.orange); g.prism(sq(0.315), 0.52, 0.55, C.orange);
    g.prism(sq(0.34), y - 0.2, y - 0.12, s, { s: 1.1, side: W.stone2 }); g.prism(sq(0.4), y - 0.12, y, mul(W.stone, 0.95), { side: s });
    g.box(-0.085, y + 0.004, -0.085, 0.085, y + 0.008, 0.085, mul(W.stone, 0.66)); g.box(-0.055, y + 0.008, -0.055, 0.055, y + 0.012, 0.055, mul(W.stone, 0.95));
  });
  return root;
}
export function tideStone() {
  const root = G(), m = G();
  add(m, (g) => { const r = outline(5, 0.11); const mid = r.map((p) => [p[0], 0, p[1]]); for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; g.tri(mid[i], mid[j], [0, 0.2, 0], i % 2 ? C.stone : mul(C.stone, 0.86)); g.tri(mid[j], mid[i], [0, -0.13, 0], mul(C.stone, i % 2 ? 0.7 : 0.6)); } }, facet({ glow: 0.75 }));
  m.position.y = 0.36; root.add(m);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.24, 7), veil(C.stone, 0.3, { add: true })); halo.rotation.x = -Math.PI / 2; halo.position.y = 0.02; root.add(halo);
  let t = Math.random() * 6;
  return { root, update: (dt) => { t += dt; m.position.y = 0.38 + Math.sin(t * 2) * 0.045; m.rotation.y = t * 1.3; halo.scale.setScalar(1 + Math.sin(t * 2) * 0.12); } };
}
export function harpoon(W) {
  const root = G(), m = G();
  add(m, (g) => { g.box(-0.014, 0.1, -0.014, 0.014, 0.92, 0.014, C.orange); g.box(-0.02, 0.3, -0.02, 0.02, 0.36, 0.02, C.white); g.skin([[[-0.035, 0.1, 0], [0, 0.1, 0.014], [0.035, 0.1, 0], [0, 0.1, -0.014]].reverse(), [[-0.002, -0.06, 0], [0, -0.06, 0.001], [0.002, -0.06, 0], [0, -0.06, -0.001]].reverse()], C.white); g.poly([[0.014, 0.86, 0], [0.014, 0.74, 0], [0.18, 0.66, 0.02], [0.15, 0.8, 0.02]], C.red); }, TWO);
  m.rotation.z = -0.28; root.add(m);
  return { root };
}
// the thrown one
export function dart() { const m = G(); add(m, (g) => { g.box(-0.016, -0.016, -0.42, 0.016, 0.016, 0.36, C.orange); g.skin([ring(4, 0.04, 0.04, 0).map(([x, , z]) => [x, z, 0.34]), ring(4, 0.002, 0.002, 0).map(([x, , z]) => [x, z, 0.56])], C.white); }, TWO); return m; }

export function wayOut(W) {
  const root = G();
  add(root, (g) => { const o = outline(4, 0.5, 0, 0, Math.PI / 4), q = outline(4, 0.385, 0, 0, Math.PI / 4); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, y = 0.016; g.poly([[o[i][0], y, o[i][1]], [o[j][0], y, o[j][1]], [q[j][0], y, q[j][1]], [q[i][0], y, q[i][1]]], C.exit); } const p = outline(4, 0.24, 0, 0, Math.PI / 4); g.poly(p.map((v) => [v[0], 0.016, v[1]]), C.exit); }, GLOW, false);
  const beam = G(), mats = [veil(C.exit, 0.1, { add: true }), veil(C.exit, 0.06, { add: true })];
  [[0.3, 1.9], [0.46, 1.1]].forEach(([r, h], k) => {
    const o = outline(4, r, 0, 0, Math.PI / 4), p = [], c = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; const a = [o[i][0], 0, o[i][1]], b = [o[j][0], 0, o[j][1]]; p.push(...a, ...b, b[0], h, b[2], ...a, b[0], h, b[2], a[0], h, a[2]); for (const v of [1, 1, 0, 1, 0, 0]) c.push(v, v, v); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); mats[k].vertexColors = true;
    beam.add(new THREE.Mesh(g, mats[k]));
  });
  root.add(beam);
  let t = 0, open = 0, want = 0;
  return { root, open: (v, now) => { want = v ? 1 : 0; if (now) open = want; }, update: (dt) => { t += dt; open += (want - open) * (1 - Math.exp(-dt * 5)); beam.scale.y = 0.02 + open * (1 + Math.sin(t * 1.7) * 0.06); beam.visible = open > 0.02; mats[0].opacity = 0.13 * open; mats[1].opacity = 0.08 * open; } };
}

// A steam nozzle. Its pips show how many turns are left before it fires.
export function jet(j, W) {
  const root = G();
  add(root, (g) => { g.box(-0.3, -0.35, -0.3, 0.3, 0.62, 0.05, mix(C.iron, W.rock, 0.35)); g.box(-0.34, 0.5, -0.34, 0.34, 0.62, 0.09, mix(C.iron, W.rock, 0.55)); g.skin([ring(8, 0.15, 0.15, 0).map(([x, , z]) => [x, 0.24 + z, 0.04]), ring(8, 0.19, 0.19, 0).map(([x, , z]) => [x, 0.24 + z, 0.22])], C.orange, { capA: false }); g.poly(ring(8, 0.13, 0.13, 0).map(([x, , z]) => [x, 0.24 + z, 0.225]), C.ink); }, TWO);
  add(root, (g) => g.box(-0.28, -7, -0.28, 0.28, -0.35, 0.03, mix(C.iron, W.rock, 0.5)));
  const pips = [];
  for (let i = 0; i < j.period; i++) {
    const g = new Geo(), x = (i - (j.period - 1) / 2) * 0.17;
    g.prism(outline(4, 0.085, x, -0.12, Math.PI / 4), 0.62, 0.66, C.white);
    const m = facet({ glow: 0.6 }); const q = g.mesh(m, false); root.add(q); pips.push(m);
  }
  return { root, pip: (left) => pips.forEach((m, i) => { const on = i < j.period - left; m.uniforms.uTint.value.set(...(on ? (left === 0 ? C.red : C.orange) : mul(C.iron, 0.8)), 1); }) };
}

export function chainPost(W) {
  const root = G(), top = G();
  const metal = mix(C.iron, W.rock, 0.3), pale = mix(metal, C.cream, 0.3);
  add(root, (g) => { g.prism(outline(6, 0.34), 0, 0.12, metal, { s: 0.92 }); g.prism(outline(6, 0.2), 0.12, 0.5, C.orange, { s: 0.85 }); g.prism(outline(6, 0.27), 0.5, 0.6, C.orangeDark); });
  const links = [];
  for (let i = 0; i < 12; i++) {
    const l = G();
    add(l, (g) => {
      const n = 8, a = (r, rz, x) => Array.from({ length: n }, (_, k) => [x, Math.cos(k / n * 6.283) * r, Math.sin(k / n * 6.283) * rz]);
      const A = a(0.17, 0.29, -0.055), B = a(0.17, 0.29, 0.055), D = a(0.09, 0.2, 0.055), E = a(0.09, 0.2, -0.055);
      for (let k = 0; k < n; k++) { const q = (k + 1) % n; g.poly([A[k], A[q], B[q], B[k]], pale); g.poly([B[k], B[q], D[q], D[k]], metal); g.poly([D[k], D[q], E[q], E[k]], mul(metal, 0.7)); g.poly([E[k], E[q], A[q], A[k]], metal); }
    }, TWO);
    top.add(l); links.push(l);
  }
  root.add(top);
  // the chain runs from the post up and away into the haze behind the board
  const run = new THREE.Vector3(-0.42, 0.8, -0.42).normalize();
  links.forEach((l, i) => { l.position.set(0, 0.62, 0).addScaledVector(run, i * 0.42); l.lookAt(l.position.clone().add(run)); l.rotateZ(i % 2 ? Math.PI / 2 : 0); });
  let broken = 0, fall = 0;
  return { root, snap: (now) => { broken = 1; if (now) { fall = 3; top.visible = false; } }, mend: () => { broken = 0; fall = 0; top.visible = true; top.position.set(0, 0, 0); top.rotation.set(0, 0, 0); }, update: (dt) => { if (broken && fall < 3) { fall += dt; top.position.y = -4 * fall * fall; top.position.x = -fall * 1.5; top.position.z = -fall * 1.5; if (fall > 1.4) top.visible = false; } } };
}
