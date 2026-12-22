// All art is generated here from smooth primitives, merged into single vertex-coloured meshes.
import * as THREE from './three.min.js';
const { RoundedBoxGeometry } = THREE;
import { LUMOS } from './data.js';

const flat = (g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; };
const SPH = flat(new THREE.SphereGeometry(1, 14, 9));
const SPX = flat(new THREE.SphereGeometry(1, 28, 20));
const SPL = flat(new THREE.SphereGeometry(1, 8, 5));
const CYL = flat(new THREE.CylinderGeometry(1, 1, 1, 12));
const CON = flat(new THREE.ConeGeometry(1, 1, 14));
const LILY = flat(new THREE.CylinderGeometry(1, 0.92, 1, 22, 1, false, 0.28, 5.75));
const QUAD = flat(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
const BOX = flat(new THREE.BoxGeometry(1, 1, 1));
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();

export class B {
  constructor() { this.parts = []; }
  add(g, color, p = [0, 0, 0], s = 1, r = [0, 0, 0], glow = 0) {
    P.fromArray(p); typeof s === 'number' ? S.setScalar(s) : S.fromArray(s);
    M.compose(P, Q.setFromEuler(E.set(...r)), S);
    this.parts.push({ g, m: M.clone(), c: C.set(color).toArray(), glow });
    return this;
  }
  ball(c, p, s, glow, r) { return this.add(SPH, c, p, s, r, glow); }
  orb(c, p, s, glow, r) { return this.add(SPX, c, p, s, r, glow); }
  dot(c, p, s, glow, r) { return this.add(SPL, c, p, s, r, glow); }
  cyl(c, p, s, r, glow) { return this.add(CYL, c, p, s, r, glow); }
  cone(c, p, s, r, glow) { return this.add(CON, c, p, s, r, glow); }
  quad(c, p, s, glow) { return this.add(QUAD, c, p, s, undefined, glow); }
  slab(c, p, s, glow) { return this.add(BOX, c, p, s, undefined, glow); }
  box(c, p, size, rad = 0.08, r, glow) { return this.add(flat(new RoundedBoxGeometry(...size, 3, rad)), c, p, 1, r, glow); }
  ring(c, p, rad, tube, r, glow, arc = Math.PI * 2) { return this.add(flat(new THREE.TorusGeometry(rad, tube, 6, 18, arc)), c, p, 1, r, glow); }
  geo(g, x = 0, y = 0, z = 0, s = 1, ry = 0) {
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), S.setScalar(s));
    this.parts.push({ g, m: M.clone(), baked: true });
    return this;
  }
  done() {
    let n = 0; for (const q of this.parts) n += q.g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), glo = new Float32Array(n);
    const nm = new THREE.Matrix3(), v = new THREE.Vector3();
    let o = 0;
    for (const { g, m, c, glow, baked } of this.parts) {
      const gp = g.attributes.position, gn = g.attributes.normal; nm.getNormalMatrix(m);
      for (let i = 0; i < gp.count; i++, o++) {
        v.fromBufferAttribute(gp, i).applyMatrix4(m).toArray(pos, o * 3);
        v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize().toArray(nor, o * 3);
        if (baked) { col.set(g.attributes.color.array.subarray(i * 3, i * 3 + 3), o * 3); glo[o] = g.attributes.glow.array[i]; } else { col.set(c, o * 3); glo[o] = glow || 0; }
      }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setAttribute('glow', new THREE.BufferAttribute(glo, 1));
    return out;
  }
}

const memo = new Map();
export const cached = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

/* ---------- Lumos (player characters). Built facing +z. ---------- */
const INK = '#2a1a4a';
function face(b, y, z, o = {}) {
  const eye = o.eye || INK, sp = o.spread || 0.135;
  for (const s of [-1, 1]) {
    b.ball(eye, [s * sp, y, z], [0.058, 0.078, 0.04]);
    b.dot('#ffffff', [s * sp - 0.018, y + 0.03, z + 0.034], 0.02, 0.6);
    b.dot(o.cheek || '#ff8fa0', [s * (sp + 0.1), y - 0.085, z - 0.035], [0.05, 0.032, 0.02]);
  }
  b.ring(eye, [0, y - 0.045, z + 0.026], 0.036, 0.0125, [0, 0, Math.PI], 0, Math.PI);
}
function limbs(b, c) {
  for (const s of [-1, 1]) {
    b.ball(c, [s * 0.14, 0.07, 0.03], [0.1, 0.075, 0.13]);
    b.ball(c, [s * 0.37, 0.33, 0.04], [0.075, 0.12, 0.085], 0, [0, 0, s * 0.5]);
  }
}
const tail = (b, c, y = 0.34, z = -0.38) => b.ball(c, [0, y, z], 0.095, 1); // every Lumo carries a tail light
const stdBody = (b, c, light) => { b.orb(c, [0, 0.42, 0], [0.38, 0.37, 0.35]); b.orb(light, [0, 0.26, 0.1], [0.2, 0.17, 0.235], 0.25); };

const SHAPES = {
  pip(b, t, m, a, d, l) {
    stdBody(b, m, l); limbs(b, d); face(b, 0.5, 0.325); tail(b, a);
    t.cyl('#3f9a6a', [0, 0.85, 0], [0.025, 0.16, 0.025]);
    for (const s of [-1, 1]) t.ball(s > 0 ? '#8fe07a' : '#6fcf6a', [s * 0.15, 0.96, 0], [0.17, 0.045, 0.1], 0, [0, 0, s * 0.45]);
    return 0.74;
  },
  ember(b, t, m, a, d, l) {
    stdBody(b, m, l); limbs(b, d); face(b, 0.5, 0.325); tail(b, a);
    t.cone(m, [0, 0.93, 0], [0.2, 0.42, 0.2]).cone(a, [0.13, 0.84, 0.05], [0.11, 0.28, 0.11], [0, 0, -0.4], 0.7).cone(a, [-0.13, 0.86, 0], [0.12, 0.32, 0.12], [0, 0, 0.4], 0.7).cone(a, [0, 0.9, 0.1], [0.1, 0.3, 0.1], [0.2, 0, 0], 0.9);
    return 0.74;
  },
  drizzle(b, t, m, a, d, l) {
    stdBody(b, m, l); limbs(b, d); face(b, 0.5, 0.325); tail(b, a);
    t.ball('#ffffff', [0, 0.97, 0], [0.26, 0.17, 0.2]).ball('#ffffff', [-0.2, 0.92, 0], [0.16, 0.12, 0.15]).ball('#ffffff', [0.21, 0.93, 0], [0.18, 0.13, 0.16]);
    for (const [x, z] of [[-0.3, 0.1], [0.3, -0.05], [0.05, -0.3]]) t.ball('#4d9cf5', [x, 0.76, z], [0.03, 0.05, 0.03], 0.5);
    return 0.74;
  },
  spore(b, t, m, a, d, l) {
    b.orb(m, [0, 0.33, 0], [0.3, 0.33, 0.29]); limbs(b, d); face(b, 0.38, 0.265, { spread: 0.11 }); tail(b, a, 0.25, -0.31);
    b.add(flat(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), a, [0, 0.55, 0], [0.52, 0.42, 0.52]).cyl(mix(a, '#ffffff', 0.7), [0, 0.55, 0], [0.5, 0.05, 0.5]);
    for (const [x, y, z, s] of [[0, 0.95, 0.08, 0.1], [0.3, 0.8, 0.15, 0.08], [-0.28, 0.82, 0.16, 0.09], [0.1, 0.82, -0.32, 0.09], [-0.28, 0.76, -0.24, 0.07]]) b.dot('#fff6ea', [x, y, z], [s, s * 0.7, s], 0.2);
    return 0.95;
  },
  pudding(b, t, m, a, d, l) {
    b.add(flat(new THREE.CylinderGeometry(0.3, 0.41, 0.62, 20)), m, [0, 0.38, 0]).ball(m, [0, 0.12, 0], [0.41, 0.09, 0.41]);
    b.cyl(a, [0, 0.7, 0], [0.315, 0.09, 0.315]).ball(a, [0, 0.74, 0], [0.31, 0.07, 0.31]);
    for (const [x, z, h] of [[0.2, 0.24, 0.12], [-0.27, 0.15, 0.17], [0.28, -0.14, 0.15], [-0.1, -0.3, 0.2]]) b.ball(a, [x, 0.66, z], [0.06, h, 0.06]);
    limbs(b, d); face(b, 0.44, 0.345); tail(b, a, 0.3, -0.42);
    t.ball('#ff4f6d', [0, 0.87, 0], 0.09).cyl('#4f8f4a', [0.03, 0.98, 0], [0.012, 0.14, 0.012], [0, 0, -0.3]);
    return 0.78;
  },
  prickle(b, t, m, a, d, l) {
    b.orb(m, [0, 0.46, 0], [0.33, 0.42, 0.32]); limbs(b, d);
    for (let i = 0; i < 26; i++) { const y = 0.2 + (i % 5) * 0.14, an = i * 2.4, r = 0.33 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.46) / 0.42) ** 2)); if (Math.cos(an - Math.PI / 2) > 0.55) continue; b.dot('#eaffc9', [Math.cos(an) * r, y, Math.sin(an) * r], 0.022, 0.3); }
    b.ball(m, [0.42, 0.52, 0], [0.09, 0.16, 0.09]).ball(m, [-0.42, 0.46, 0], [0.09, 0.14, 0.09]);
    face(b, 0.52, 0.3); tail(b, a);
    for (let i = 0; i < 6; i++) t.ball(a, [Math.cos(i * 1.047) * 0.11, 0.9, Math.sin(i * 1.047) * 0.11], [0.085, 0.04, 0.085]);
    t.ball('#ffe27a', [0, 0.93, 0], 0.06, 0.5);
    return 0.84;
  },
  cobble(b, t, m, a, d, l) {
    b.box(m, [0, 0.42, 0], [0.76, 0.68, 0.66], 0.24); b.ball(l, [0.2, 0.24, 0.24], [0.14, 0.1, 0.12]).ball(d, [-0.28, 0.6, -0.12], [0.14, 0.12, 0.2]);
    limbs(b, d); face(b, 0.48, 0.325); tail(b, a, 0.36, -0.38);
    t.ball(a, [0, 0.76, -0.02], [0.32, 0.09, 0.28]).ball(a, [0.2, 0.72, 0.16], [0.14, 0.08, 0.12]).ball(mix(a, '#ffffff', 0.25), [-0.12, 0.83, 0], [0.13, 0.08, 0.12]).dot('#fff', [0.14, 0.86, 0.02], 0.045).dot('#ffd24a', [0.14, 0.89, 0.03], 0.025);
    return 0.78;
  },
  wick(b, t, m, a, d, l) {
    b.orb(m, [0, 0.45, 0], [0.37, 0.36, 0.35], 0.35);
    for (const y of [0.24, 0.38, 0.52, 0.66]) { const r = Math.sqrt(1 - ((y - 0.45) / 0.36) ** 2); b.ring(d, [0, y, 0], 0.365 * r, 0.012, [Math.PI / 2, 0, 0]); }
    b.cyl(INK, [0, 0.12, 0], [0.2, 0.06, 0.2]).cyl(INK, [0, 0.8, 0], [0.19, 0.07, 0.19]); limbs(b, d); face(b, 0.5, 0.335); tail(b, a);
    t.ring(INK, [0, 0.86, 0], 0.13, 0.02, [0, 0, 0], 0, Math.PI).dot(a, [0, 1.0, 0], 0.06, 1);
    return 0.82;
  },
  floe(b, t, m, a, d, l) {
    stdBody(b, m, l); limbs(b, d); face(b, 0.5, 0.325, { cheek: '#ffa9d0' }); tail(b, a);
    for (const [x, h, r] of [[0, 0.46, 0], [-0.17, 0.34, 0.35], [0.17, 0.34, -0.35], [0, 0.3, 0]]) t.add(flat(new THREE.ConeGeometry(0.085, h, 5)), x ? a : '#e8fbff', [x, 0.72 + h / 2.4, h === 0.3 ? -0.13 : 0], 1, [h === 0.3 ? -0.4 : 0, 0, r], 0.35);
    return 0.74;
  },
  astra(b, t, m, a, d, l) {
    stdBody(b, m, mix(m, '#8f7bff', 0.5)); limbs(b, d); face(b, 0.5, 0.325, { eye: '#fff7d0' }); tail(b, a);
    for (let i = 0; i < 16; i++) { const y = 0.24 + (i % 4) * 0.13, an = 1.9 + (i * 0.73) % 5.4, r = 0.375 * Math.sqrt(1 - ((y - 0.42) / 0.37) ** 2); b.dot('#fff0b8', [Math.cos(an) * r, y, Math.sin(an) * r * 0.93], 0.016 + (i % 3) * 0.006, 1); }
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.1 : 0.21, an = i * Math.PI / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); }
    t.add(flat(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 })), a, [0, 1.0, -0.03], 1, [0, 0, 0.15], 0.75).cyl(d, [0, 0.8, 0], [0.018, 0.12, 0.018]);
    return 0.74;
  },
  coral(b, t, m, a, d, l) {
    stdBody(b, m, l); limbs(b, d); face(b, 0.5, 0.325); tail(b, a);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) t.ball(i % 2 ? mix(a, '#ffffff', 0.3) : a, [s * (0.36 + i * 0.03), 0.52 + i * 0.13, -0.02], [0.15, 0.035, 0.05], 0, [0, 0, s * (0.1 + i * 0.4)]);
    t.ball(a, [0, 0.83, -0.04], [0.04, 0.14, 0.2]);
    return 0.76;
  },
  aurora(b, t, m, a, d, l) {
    stdBody(b, m, '#ffffff'); limbs(b, d); face(b, 0.5, 0.325); tail(b, a);
    ['#ff8fb8', '#ffd36b', '#7af0d0', '#7fb0ff', '#b98bff'].forEach((c, i) => t.ring(c, [0, 0.72, -0.05 - i * 0.045], 0.34 - i * 0.045, 0.028, [0, 0, 0], 0.7, Math.PI));
    b.ring('#7af0d0', [0, 0.3, 0], 0.385, 0.02, [Math.PI / 2, 0, 0], 0.8);
    return 0.76;
  },
};
export function buildLumo(id, dye) {
  const c = LUMOS.find((l) => l.id === id) || LUMOS[0];
  const main = dye || c.main;
  return cached(`lumo:${id}:${main}`, () => {
    const b = new B(), t = new B();
    const hatY = SHAPES[c.id](b, t, main, c.accent, mix(main, INK, 0.25), mix(main, '#fff8ec', 0.6));
    return { body: b.done(), top: t.parts.length ? t.done() : null, hatY };
  });
}

const HATB = {
  party(b) { b.cone('#ff6b8f', [0, 0.2, 0], [0.18, 0.42, 0.18]).ring('#ffd24a', [0, 0.1, 0], 0.145, 0.02, [Math.PI / 2, 0, 0]).ring('#6db9ff', [0, 0.22, 0], 0.09, 0.018, [Math.PI / 2, 0, 0]).dot('#fff3b0', [0, 0.43, 0], 0.07, 0.6); },
  beanie(b) { b.ball('#e8476a', [0, 0.02, 0], [0.32, 0.24, 0.31]).ring('#fff0dc', [0, 0.0, 0], 0.3, 0.06, [Math.PI / 2, 0, 0]).ball('#fff0dc', [0, 0.28, 0], 0.1); },
  straw(b) { b.cyl('#f3cf7a', [0, 0.02, 0], [0.52, 0.035, 0.52]).ball('#f7d98d', [0, 0.06, 0], [0.28, 0.2, 0.28]).ring('#ff6b6b', [0, 0.07, 0], 0.275, 0.03, [Math.PI / 2, 0, 0]); },
  petals(b) { ['#ff8fb8', '#ffd36b', '#ffffff', '#b98bff', '#ff8f6b', '#7fd8ff', '#ffb7c5'].forEach((c, i) => { const a = i * 0.8976; b.ball(c, [Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27], [0.095, 0.07, 0.095]).dot('#fff0a0', [Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.3], 0.035, 0.4); }); b.ring('#5fae6a', [0, -0.02, 0], 0.27, 0.03, [Math.PI / 2, 0, 0]); },
  chef(b) { b.cyl('#ffffff', [0, 0.08, 0], [0.22, 0.2, 0.22]); for (let i = 0; i < 5; i++) b.ball('#ffffff', [Math.cos(i * 1.257) * 0.14, 0.28, Math.sin(i * 1.257) * 0.14], [0.16, 0.14, 0.16]); b.ball('#ffffff', [0, 0.35, 0], 0.15); },
  phones(b) { b.ring('#3a3560', [0, -0.26, 0], 0.4, 0.035, [0, 0, 0], 0, Math.PI); for (const s of [-1, 1]) b.cyl('#ff6b8f', [s * 0.4, -0.27, 0], [0.13, 0.09, 0.13], [0, 0, Math.PI / 2]).cyl('#7af0d0', [s * 0.455, -0.27, 0], [0.07, 0.03, 0.07], [0, 0, Math.PI / 2], 0.8); },
  top(b) { b.cyl('#33285c', [0, 0.02, 0], [0.36, 0.04, 0.36]).add(flat(new THREE.CylinderGeometry(0.25, 0.21, 0.36, 18)), '#33285c', [0, 0.2, 0]).cyl('#ffb52e', [0, 0.08, 0], [0.222, 0.07, 0.222]); },
  wizard(b) { b.cyl('#5b46c9', [0, 0.02, 0], [0.46, 0.035, 0.46]).cone('#6b54dd', [0, 0.26, 0], [0.26, 0.5, 0.26]).cone('#6b54dd', [0.07, 0.52, -0.02], [0.09, 0.22, 0.09], [0, 0, -0.7]).ring('#ffd24a', [0, 0.07, 0], 0.245, 0.025, [Math.PI / 2, 0, 0]); for (const [x, y, z] of [[0.1, 0.2, 0.15], [-0.1, 0.3, 0.1], [0.05, 0.28, -0.14], [-0.14, 0.18, -0.12]]) b.dot('#ffe98a', [x, y, z], 0.03, 1); },
  crown(b) { b.add(flat(new THREE.CylinderGeometry(0.21, 0.19, 0.12, 18)), '#ffc83d', [0, 0.05, 0], 1, undefined, 0.15); for (let i = 0; i < 6; i++) { const a = i * 1.047, x = Math.cos(a) * 0.185, z = Math.sin(a) * 0.185; b.cone('#ffc83d', [x, 0.17, z], [0.055, 0.16, 0.055], undefined, 0.15).dot(i % 2 ? '#ff5f86' : '#58d6ff', [x * 1.12, 0.06, z * 1.12], 0.032, 0.7); } },
};
export const buildHat = (id) => (HATB[id] ? cached('hat:' + id, () => { const b = new B(); HATB[id](b); return b.done(); }) : null);

/* ---------- Traffic: giant bugs, facing +x ---------- */
const bugEyes = (b, x, y, z, r = 0.09) => { for (const s of [-1, 1]) b.ball('#ffffff', [x, y, s * z], r).dot(INK, [x + r * 0.7, y, s * z], r * 0.55); };
const legs = (b, xs, z = 0.33) => { for (const x of xs) for (const s of [-1, 1]) b.dot(INK, [x, 0.07, s * z], [0.08, 0.08, 0.07]); };
export const BUGS = {
  ladybug: { len: 1.3, sp: 1.05, colors: ['#ff5a5f', '#ffb52e', '#ff7fb0'], make(b, c) {
    b.ball(c, [-0.06, 0.34, 0], [0.56, 0.42, 0.42]).ball(INK, [0.46, 0.3, 0], [0.2, 0.22, 0.25]).slab(INK, [-0.1, 0.75, 0], [0.75, 0.03, 0.03]);
    for (const [x, y, z] of [[0.12, 0.66, 0.2], [-0.24, 0.66, 0.22], [-0.06, 0.45, 0.38], [0.12, 0.66, -0.2], [-0.24, 0.66, -0.22], [-0.38, 0.42, 0.33]]) b.ball(INK, [x, y, z], [0.09, 0.06, 0.08]);
    bugEyes(b, 0.58, 0.38, 0.13); legs(b, [-0.35, 0, 0.3], 0.36);
    for (const s of [-1, 1]) b.dot('#fff3b0', [0.63, 0.22, s * 0.12], 0.045, 1);
  } },
  bee: { len: 1.15, sp: 1.35, hover: 0.2, colors: ['#ffc93d', '#ffa04a', '#8fe07a'], make(b, c) {
    b.ball(c, [0, 0.36, 0], [0.5, 0.33, 0.34]).ball(INK, [-0.12, 0.36, 0], [0.1, 0.338, 0.35]).ball(INK, [-0.33, 0.36, 0], [0.09, 0.265, 0.27]).ball(c, [0.42, 0.4, 0], [0.22, 0.22, 0.23]).cone(INK, [-0.55, 0.36, 0], [0.05, 0.16, 0.05], [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) b.ball('#f2fbff', [-0.04, 0.72, s * 0.26], [0.17, 0.035, 0.28], 0.25, [s * 0.5, s * 0.3, 0]).dot(INK, [0.56, 0.66, s * 0.1], 0.035);
    bugEyes(b, 0.56, 0.45, 0.12, 0.085);
  } },
  snail: { len: 1.95, sp: 0.62, colors: ['#ff9f6b', '#7fb0ff', '#ffa3c4'], make(b, c) {
    b.ball('#ffe6c4', [0, 0.13, 0], [0.95, 0.14, 0.3]).ball('#ffe6c4', [0.72, 0.34, 0], [0.2, 0.34, 0.2]);
    b.ball(c, [-0.18, 0.62, 0], [0.56, 0.54, 0.38]);
    for (const s of [-1, 1]) b.ring('#fff4e2', [-0.18, 0.62, s * 0.3], 0.34, 0.045, [0, 0, 0]).ball('#ffe28a', [-0.18, 0.62, s * 0.37], [0.15, 0.15, 0.05], 0.7).cyl('#ffe6c4', [0.76, 0.72, s * 0.1], [0.03, 0.26, 0.03]).ball('#ffffff', [0.77, 0.87, s * 0.1], 0.085).dot(INK, [0.835, 0.87, s * 0.1], 0.045);
    b.cyl('#6b4a7a', [-0.4, 1.16, 0], [0.07, 0.26, 0.07]).cone('#6b4a7a', [-0.1, 1.17, 0], [0.24, 0.2, 0.24]);
  } },
  caterpillar: { len: 3.1, sp: 0.85, colors: ['#8fdc6b', '#b98bff', '#5fd0d8'], make(b, c) {
    const d = mix(c, INK, 0.2), l = mix(c, '#ffffff', 0.45);
    for (let i = 0; i < 6; i++) { const x = -1.3 + i * 0.46; b.ball(i % 2 ? c : d, [x, 0.34 + (i % 2) * 0.05, 0], [0.32, 0.33, 0.34]).dot(l, [x, 0.69 + (i % 2) * 0.05, 0], [0.1, 0.05, 0.12], 0.5); legs(b, [x], 0.26); }
    b.ball(c, [1.22, 0.45, 0], [0.33, 0.34, 0.36]); bugEyes(b, 1.46, 0.52, 0.16, 0.1);
    for (const s of [-1, 1]) b.cyl(INK, [1.2, 0.86, s * 0.12], [0.02, 0.22, 0.02], [s * 0.25, 0, 0]).dot('#ffd24a', [1.2, 0.98, s * 0.15], 0.06, 0.9);
  } },
  hauler: { len: 2.55, sp: 0.95, colors: ['#4a6bd8', '#c9508f', '#3f9f8a'], make(b, c) {
    b.ball(c, [0.62, 0.42, 0], [0.55, 0.42, 0.42]).cone(mix(c, '#ffffff', 0.55), [1.12, 0.66, 0], [0.09, 0.46, 0.09], [0, 0, -0.75]); bugEyes(b, 1.02, 0.42, 0.2, 0.09);
    b.box('#a9714b', [-0.5, 0.36, 0], [1.45, 0.3, 0.78], 0.1).slab('#c98f5f', [-0.5, 0.42, 0], [1.47, 0.06, 0.8]);
    [['#ff5f86', -0.9, 0.14], ['#ff8a4a', -0.5, -0.12], ['#ffcf4a', -0.12, 0.12], ['#ff5f86', -0.2, -0.2], ['#ffcf4a', -0.85, -0.2], ['#ff8a4a', -0.52, 0.2]].forEach(([k, x, z]) => b.ball(k, [x, 0.68, z], 0.22).dot('#5fae6a', [x, 0.9, z], [0.07, 0.03, 0.07]));
    legs(b, [-1, -0.5, 0.3, 0.75], 0.36);
  } },
};
export const buildBug = (k, i) => cached(`bug:${k}:${i}`, () => { const b = new B(); BUGS[k].make(b, BUGS[k].colors[i]); return b.done(); });

export const TRAIN_LEN = 12;
export const buildTrain = () => cached('train', () => {
  const b = new B(), cs = ['#ff5f86', '#ffa04a'];
  for (let i = 0; i < 15; i++) { const x = 4.9 - i * 0.74; b.ball(cs[i % 2], [x, 0.52, 0], [0.45, 0.46, 0.42]); for (const s of [-1, 1]) b.dot('#fff3b0', [x, 0.6, s * 0.4], [0.13, 0.11, 0.06], 1).dot(INK, [x, 0.08, s * 0.36], [0.1, 0.1, 0.08]); }
  b.ball('#6b3fa8', [5.45, 0.58, 0], [0.55, 0.52, 0.47]); bugEyes(b, 5.86, 0.72, 0.2, 0.13); b.dot('#fffbe0', [5.98, 0.45, 0], 0.12, 1);
  for (const s of [-1, 1]) b.cyl(INK, [5.5, 1.16, s * 0.18], [0.025, 0.34, 0.025], [s * 0.3, 0, 0.3]).dot('#ffd24a', [5.42, 1.34, s * 0.23], 0.08, 1);
  return b.done();
});

/* ---------- River rafts ---------- */
export const PADS = [{ k: 'lily', len: 1.25 }, { k: 'twin', len: 2.1 }, { k: 'boat', len: 3.1 }];
export const buildPad = (k) => cached('pad:' + k, () => {
  const b = new B();
  if (k === 'lily') b.add(LILY, '#4fbf7a', [0, 0, 0], [0.62, 0.1, 0.46]).add(LILY, '#7fdc8f', [0, 0.055, 0], [0.5, 0.02, 0.36]);
  if (k === 'twin') { for (const s of [-1, 1]) b.add(LILY, s > 0 ? '#4fbf7a' : '#5fcf86', [s * 0.5, 0, 0], [0.56, 0.1, 0.46], [0, s, 0]).add(LILY, '#8fe39c', [s * 0.5, 0.055, 0], [0.43, 0.02, 0.35], [0, s, 0]); for (let i = 0; i < 6; i++) b.ball('#ffd0e4', [Math.cos(i * 1.047) * 0.1, 0.11, 0.3 + Math.sin(i * 1.047) * 0.1], [0.07, 0.05, 0.07]); b.dot('#ffe27a', [0, 0.15, 0.3], 0.05, 0.6); }
  if (k === 'boat') { b.ball('#e2a63c', [0, 0, 0], [1.52, 0.16, 0.45]).ball('#ffd27a', [0, 0.07, 0], [1.36, 0.12, 0.35]).slab('#c4842a', [0, 0.185, 0], [2.3, 0.02, 0.04]); for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) b.slab('#e6b04e', [x, 0.183, 0], [0.03, 0.014, 0.44]); b.cyl('#a86a24', [1.56, 0.12, 0], [0.035, 0.34, 0.035], [0, 0, -0.9]); }
  return b.done();
});

/* ---------- Pickups ---------- */
export const buildSpark = () => cached('spark', () => { const b = new B(); const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.115 : 0.3, a = i * Math.PI / 4 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  b.add(flat(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3 })), '#ffb920', [0, 0, -0.035], 1, undefined, 0.5); for (const z of [-1, 1]) b.ball('#fff3b0', [0, 0, z * 0.06], [0.09, 0.09, 0.035], 1); return b.done(); });
export const buildPower = (k) => cached('pow:' + k, () => {
  const b = new B();
  if (k === 'shield') b.ball('#6fd8ff', [0, 0, 0], 0.26, 0.45).ring('#ffffff', [0, 0, 0], 0.31, 0.03, [1.2, 0, 0], 0.8).dot('#ffffff', [-0.09, 0.12, 0.2], 0.05, 1);
  if (k === 'magnet') { b.ring('#ff5f86', [0, 0.02, 0], 0.2, 0.075, [0, 0, 0], 0.3, Math.PI); for (const s of [-1, 1]) b.cyl('#ff5f86', [s * 0.2, -0.05, 0], [0.075, 0.14, 0.075], undefined, 0.3).cyl('#ffffff', [s * 0.2, -0.17, 0], [0.076, 0.1, 0.076], undefined, 0.5); }
  if (k === 'slow') { for (const s of [-1, 1]) b.cone('#d7c2ff', [0, s * 0.11, 0], [0.18, 0.24, 0.18], [s > 0 ? Math.PI : 0, 0, 0], 0.45).cyl('#7b5cff', [0, s * 0.25, 0], [0.21, 0.05, 0.21], undefined, 0.3); }
  return b.done();
});

/* ---------- Scenery ---------- */
const PROPS = {
  puff(b, w, i) { const [a, c, d] = w.leaf; b.cyl(w.trunk, [0, 0.2, 0], [0.08, 0.42, 0.08]).ball(a, [0, 0.66, 0], [0.38, 0.36, 0.37]).ball(c, [0.18, 0.86, 0.08], [0.24, 0.22, 0.23]).ball(d, [-0.2, 0.62, 0.17], [0.22, 0.2, 0.2]); if (i) b.ball(c, [-0.1, 1.0, -0.05], [0.2, 0.18, 0.2]); },
  bush(b, w, i) { const [a, c] = w.leaf; b.ball(a, [-0.14, 0.2, 0], [0.28, 0.25, 0.28]).ball(c, [0.17, 0.17, 0.05], [0.24, 0.21, 0.25]); for (let k = 0; k < 5; k++) b.dot(w.bloomDots[(k + i) % 3], [Math.sin(k * 2.1) * 0.3, 0.27 + (k % 2) * 0.1, 0.12 + Math.cos(k * 2.1) * 0.13], 0.045, 0.3); },
  rock(b, w, i) { b.add(flat(new THREE.IcosahedronGeometry(1, 1)), w.stone, [0, 0.2, 0], [0.38, 0.29, 0.33], [0.3, i, 0]).add(flat(new THREE.IcosahedronGeometry(1, 1)), mix(w.stone, '#ffffff', 0.18), [0.2, 0.13, 0.18], 0.17).ball(w.ground[0], [-0.06, 0.43, 0], [0.2, 0.07, 0.17]); },
  lamp(b, w, i) { b.cyl(w.trunk, [0, 0.06, 0], [0.16, 0.12, 0.16]).cyl(w.trunk, [0, 0.42, 0], [0.045, 0.7, 0.045]).ball(i ? '#ff7f5c' : '#ffc45c', [0, 0.86, 0], [0.23, 0.21, 0.23], 0.8).cyl(w.trunk, [0, 1.06, 0], [0.11, 0.05, 0.11]).cyl(w.trunk, [0, 0.66, 0], [0.11, 0.04, 0.11]); },
  pine(b, w, i) { b.cyl(w.trunk, [0, 0.12, 0], [0.08, 0.26, 0.08]); for (let k = 0; k < 3; k++) b.cone(w.leaf[(k + i) % 3], [0, 0.42 + k * 0.25, 0], [0.4 - k * 0.09, 0.42, 0.4 - k * 0.09]).cone('#f7fbff', [0, 0.52 + k * 0.25, 0], [0.26 - k * 0.07, 0.26, 0.26 - k * 0.07]); },
  shroom(b, w, i) { const c = w.leaf[i % 3], h = 0.4 + (i % 2) * 0.2; b.cyl(w.trunk, [0, h / 2, 0], [0.11, h, 0.11]).ball(c, [0, h + 0.05, 0], [0.42, 0.28, 0.42], 0.35); for (let k = 0; k < 5; k++) b.dot('#ffffff', [Math.cos(k * 1.26) * 0.26, h + 0.25, Math.sin(k * 1.26) * 0.26], [0.06, 0.035, 0.06], 0.8); b.cyl(w.trunk, [0.3, 0.1, 0.2], [0.05, 0.2, 0.05]).ball(w.leaf[(i + 1) % 3], [0.3, 0.21, 0.2], [0.14, 0.1, 0.14], 0.5); },
  crystal(b, w, i) { for (const [x, z, h, r] of [[0, 0, 0.8, 0], [0.2, 0.08, 0.5, -0.35], [-0.18, 0.05, 0.42, 0.4]]) b.add(flat(new THREE.ConeGeometry(0.13, h, 6)), i ? '#8fe3ff' : '#b9a8ff', [x, h / 2, z], 1, [0, 0, r], 0.35); },
};
const WORLD_PROPS = { meadow: ['puff', 'puff', 'bush', 'rock'], dusk: ['lamp', 'puff', 'bush', 'rock'], frost: ['pine', 'pine', 'crystal', 'rock'], midnight: ['shroom', 'shroom', 'crystal', 'rock'] };
const prop = (w, k, i) => cached(`prop:${w.id}:${k}:${i}`, () => { const b = new B(); PROPS[k](b, w, i); return b.done(); });

export const HALF = 10; // half width of the floating path
export function buildLane(lane, w, prevType) {
  const { type, row } = lane, b = new B(), alt = Math.abs(row) % 2;
  const top = { garden: 0, road: -0.07, rail: -0.04 }[type];
  if (type === 'river') { b.slab(w.soil, [0, -1.05, 0], [HALF * 2, 0.7, 1]); return b.done(); }
  const c = type === 'garden' ? w.ground[alt] : type === 'road' ? w.road[alt] : w.rail;
  b.slab(c, [0, top - 0.2, 0], [HALF * 2, 0.4, 1]).slab(w.soil, [0, top - 0.85, 0], [HALF * 1.985, 0.9, 1]);
  if (type === 'garden') {
    for (let x = -6; x <= 6; x++) if ((x + row) % 2 === 0) b.quad(w.tile, [x, 0.004, 0], [0.97, 1, 0.97]);
    for (const s of [-1, 1]) b.quad(w.edge, [s * 8.25, 0.005, 0], [3.5, 1, 1]);
    const kinds = WORLD_PROPS[w.id];
    for (const x of lane.blocked) b.geo(prop(w, kinds[Math.floor(Math.random() * 4)], Math.floor(Math.random() * 3)), x, 0, 0, 0.92 + Math.random() * 0.14, Math.random() * 6);
    for (const s of [-1, 1]) b.geo(prop(w, kinds[Math.random() < 0.8 ? 0 : 2], alt), s * 7.1, 0, 0, 1.05, Math.random() * 6).geo(prop(w, kinds[2], alt), s * 8.2, 0, 0.1, 1.1, Math.random() * 6);
    for (let i = 0; i < 5; i++) { const x = -6.4 + Math.random() * 12.8, z = Math.random() * 0.8 - 0.4; if (lane.blocked.has(Math.round(x))) continue; for (let k = 0; k < 5; k++) b.dot(w.bloomDots[i % 3], [x + Math.cos(k * 1.257) * 0.05, 0.035, z + Math.sin(k * 1.257) * 0.05], [0.036, 0.018, 0.036], 0.2); b.dot(w.bloomDots[(i + 1) % 3], [x, 0.05, z], [0.026, 0.02, 0.026], 0.3); }
  }
  if (type === 'road') {
    if (prevType === 'road') for (let x = -9; x <= 9; x += 1.5) b.ball(w.mark, [x, top, 0.5], [0.32, 0.018, 0.045]);
    else for (let x = -9.6; x <= 9.6; x += 0.8) b.dot(w.mark, [x, top + 0.02, 0.47], [0.3, 0.07, 0.07]);
  }
  if (type === 'rail') {
    for (const s of [-1, 1]) b.cyl(w.vine, [0, 0.0, s * 0.24], [0.05, HALF * 2, 0.05], [0, 0, Math.PI / 2], 0.15);
    for (let x = -9.5; x <= 9.5; x += 0.95) b.ball(mix(w.vine, w.rail, 0.45), [x, -0.03, 0], [0.13, 0.035, 0.42]);
  }
  return b.done();
}
// flow direction travels in the glow channel; the water shader reads it as speed
export const buildWater = (w, dir) => cached(`water:${w.id}:${dir}`, () => { const b = new B(); b.quad(w.water, [0, -0.2, 0], [HALF * 2, 1, 1], dir); return b.done(); });
export const buildBells = (on) => cached('bells:' + on, () => {
  const b = new B();
  for (const x of [-6.5, -2.5, 2.5, 6.5]) { b.cyl('#3f8f6a', [x, 0.3, 0.4], [0.03, 0.6, 0.03]).cone(on ? '#ff4f6d' : '#ffd9e6', [x, 0.66, 0.4], [0.17, 0.26, 0.17], undefined, on ? 1 : 0).dot(on ? '#fff3b0' : '#e8b0c4', [x, 0.52, 0.4], 0.06, on ? 1 : 0).ball('#58b98a', [x + 0.1, 0.2, 0.4], [0.12, 0.03, 0.06], 0, [0, 0, 0.5]); }
  if (on) for (const s of [-1, 1]) b.quad('#ff4f6d', [0, 0.012, s * 0.4], [HALF * 2, 1, 0.07], 1);
  return b.done();
});
export const buildCloud = (w, i) => cached(`cloud:${w.id}:${i}`, () => {
  const b = new B(), c = w.cloud, r = (k) => Math.abs(Math.sin(k * 12.9898 + i * 4.1)) ;
  for (let k = 0; k < 6; k++) b.ball(k % 2 ? c : mix(c, w.fog, 0.35), [r(k) * 2.4 - 0.4, r(k + 9) * 0.45 - 0.25, r(k + 5) * 1.1 - 0.5], [0.75 + r(k + 2) * 0.55, 0.45 + r(k + 3) * 0.35, 0.7]);
  return b.done();
});
export const buildIsle = (w, i) => cached(`isle:${w.id}:${i}`, () => {
  const b = new B(); b.orb(w.soil, [0, -0.25, 0], [1.42, 0.75, 1.3]).ball(w.soil, [0.25, -0.75, 0], [0.8, 0.7, 0.75]).ball(w.soil, [-0.4, -0.7, 0.1], [0.55, 0.5, 0.5]).ball(w.soil, [0.15, -1.3, 0], [0.32, 0.45, 0.3]).orb(w.ground[0], [0, 0, 0], [1.6, 0.3, 1.5]);
  for (let k = 0; k < 4; k++) b.geo(prop(w, WORLD_PROPS[w.id][k % 3], k % 3), Math.cos(k * 1.7 + i) * 0.8, 0.2, Math.sin(k * 1.7 + i) * 0.8, 1.3);
  return b.done();
});
export const buildFinish = () => cached('finish', () => {
  const b = new B(); for (let i = 0; i < 26; i++) b.quad(i % 2 ? '#ffb52e' : '#fff5e4', [-6.25 + i * 0.5, 0.014, 0.42], [0.5, 1, 0.12], 0.6);
  for (const s of [-1, 1]) b.cyl('#fff5e4', [s * 6.6, 0.6, 0.42], [0.04, 1.2, 0.04]).box('#ffb52e', [s * 6.6 - 0.28 * s, 1.0, 0.42], [0.55, 0.34, 0.05], 0.03, undefined, 0.6);
  return b.done();
});
export const buildGloomPuff = () => cached('gloom', () => new B().ball('#3a2468', [0, 0, 0], 1).done());
export const buildGloomEyes = () => cached('gloomeyes', () => {
  const b = new B(); for (const [x, y, s] of [[-4.2, 0.9, 0.8], [0.3, 1.15, 1.15], [4.4, 0.85, 0.9]]) for (const k of [-1, 1]) b.ball('#ffe98a', [x + k * 0.24 * s, y, 0], [0.13 * s, 0.17 * s, 0.07], 1).ball(INK, [x + k * 0.24 * s, y + 0.05 * s, 0.045], [0.06 * s, 0.09 * s, 0.05]);
  return b.done();
});
export const buildDot = () => cached('dot', () => new B().dot('#ffffff', [0, 0, 0], 1, 0.65).done());
export const buildShadowless = () => cached('bubble', () => flat(new THREE.SphereGeometry(0.72, 22, 16)));
