// Font loading, letter geometry (whole and shattered) and the Word that stands on stage.
import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { fracture } from './fracture.js';
import { mulberry } from './content.js';

export const CAP = 3, DEPTH = 1;
export const LIFT = 0.62; // words hang this far above the floor: clear of the back row of keys, with room for rubble underneath
const fonts = new Map();
export async function loadFont(id) {
  if (!fonts.has(id)) fonts.set(id, new TTFLoader().loadAsync(`./fonts/${id}.woff`).then(j => new GlyphSet(new Font(j), id)));
  return fonts.get(id);
}
export class GlyphSet {
  constructor(font, id) {
    this.font = font; this.id = id; this.cache = new Map();
    const g = new THREE.ShapeGeometry(font.generateShapes('H', 1)); g.computeBoundingBox(); this.size = CAP / (g.boundingBox.max.y - g.boundingBox.min.y);
  }
  get(ch) {
    if (this.cache.has(ch)) return this.cache.get(ch);
    const shapes = this.font.generateShapes(ch, this.size), seg = this.id === 'press-start-2p' ? 1 : 7;
    const contours = [], tris = [], b = new THREE.Box2();
    for (const s of shapes) {
      const p = s.extractPoints(seg), out = p.shape, holes = p.holes;
      const tidy = (l) => { if (l.length > 1 && l[0].equals(l[l.length - 1])) l.pop(); return l; };
      tidy(out); holes.forEach(tidy);
      if (THREE.ShapeUtils.isClockWise(out)) out.reverse();
      holes.forEach(h => { if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); });
      out.forEach(v => b.expandByPoint(v));
      const all = [out, ...holes].flat();
      for (const f of THREE.ShapeUtils.triangulateShape(out, holes)) {
        let t = f.map(i => [all[i].x, all[i].y]);
        if ((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]) < 0) t = [t[0], t[2], t[1]];
        tris.push(t);
      }
      contours.push(out.map(v => [v.x, v.y]), ...holes.map(h => h.map(v => [v.x, v.y])));
    }
    const ox = -(b.min.x + b.max.x) / 2, oy = -b.min.y; // centered, standing on the floor
    const move = (p) => { p[0] += ox; p[1] += oy; };
    contours.forEach(c => c.forEach(move)); tris.forEach(t => t.forEach(move));
    const whole = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH - 0.16, curveSegments: seg, bevelEnabled: true, bevelSize: 0.07, bevelOffset: -0.07, bevelThickness: 0.08, bevelSegments: 2 });
    whole.translate(ox, oy, -(DEPTH - 0.16) / 2);
    whole.setAttribute('aCore', new THREE.BufferAttribute(new Float32Array(whole.attributes.position.count), 1)); whole.clearGroups();
    const thin = new THREE.ExtrudeGeometry(shapes, { depth: 0.5, curveSegments: Math.min(seg, 4), bevelEnabled: false }); thin.center();
    const fat = new THREE.ExtrudeGeometry(shapes, { depth: 0.4, curveSegments: Math.min(seg, 4), bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.1, bevelSegments: 1 }); fat.center();
    const rng = mulberry(ch.charCodeAt(0) * 977);
    const shards = fracture(contours, tris, DEPTH, rng).map(s => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(s.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.normal, 3)); g.setAttribute('aCore', new THREE.BufferAttribute(s.core, 1));
      g.computeBoundingSphere(); return { geo: g, x: s.center[0], y: s.center[1], area: s.area };
    });
    const v = { whole, thin, fat, shards, width: b.max.x - b.min.x, height: b.max.y - b.min.y };
    this.cache.set(ch, v); return v;
  }
  warm() { // build the alphabet in idle moments so the first keystroke never hitches
    const todo = [...'ETAOINSHRDLCUMWFGYPBVKJXQZ'].filter(c => !this.cache.has(c));
    const step = () => { const t = performance.now(); while (todo.length && performance.now() - t < 6) this.get(todo.shift()); if (todo.length) setTimeout(step, 16); }; step();
  }
}

// One material for whole letters and shards: outside takes the letter color, break faces glow.
export function letterMaterial(core) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
  m.userData.uCore = { value: core }; m.userData.uGlow = { value: 1.6 }; m.userData.uWhite = { value: 0 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uCore = m.userData.uCore; s.uniforms.uGlow = m.userData.uGlow; s.uniforms.uWhite = m.userData.uWhite;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCore; varying float vCore;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCore = aCore;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCore; uniform vec3 uCore; uniform float uGlow, uWhite;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uCore*.25, vCore); totalEmissiveRadiance = mix(totalEmissiveRadiance, uCore * uGlow * (.42 + .58 * clamp(dot(normal, normalize(vec3(-.35,.7,.6))), 0., 1.)), vCore) + vec3(uWhite);');
  };
  return m;
}

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
export class Word {
  constructor(glyphs, text, mats, { gold = null, twist = null, maxWidth = 13.4 } = {}) {
    this.text = text; this.twist = twist; this.group = new THREE.Group(); this.letters = []; this.age = 0; this.seed = Math.random() * 9;
    const gap = 0.16, gs = [...text].map(c => glyphs.get(c)); let w = gs.reduce((a, g) => a + g.width + gap, -gap), x = -w / 2;
    this.scale = Math.min(1.05, maxWidth / w) * (twist === 'tiny' ? 0.42 : 1);
    gs.forEach((g, i) => {
      const node = new THREE.Group(); node.position.x = x + g.width / 2; x += g.width + gap;
      const mat = gold || mats[i % mats.length], mesh = new THREE.Mesh(g.whole, mat); mesh.castShadow = true; mesh.receiveShadow = true;
      const inner = new THREE.Group(); inner.add(mesh); node.add(inner);
      if (twist === 'flip') { inner.rotation.z = Math.PI; inner.position.y = g.height; } else if (twist === 'mirror') inner.scale.x = -1;
      this.group.add(node);
      this.letters.push({ ch: text[i], g, node, inner, mesh, mat, shards: null, hit: false, sx: 0, vx: 0, rz: 0, vr: 0, sy: 0, vy: 0, x0: node.position.x });
    });
    this.group.scale.setScalar(this.scale); this.drop = 1; this.place(0);
  }
  arrive(from, instant) { this.from = from; this.drop = instant ? 0 : 1; this.landed = instant; this.place(0); }
  center(i, out = new THREE.Vector3()) { const l = this.letters[i]; l.inner.updateWorldMatrix(true, false); return out.set(0, l.g.height / 2, 0.3).applyMatrix4(l.inner.matrixWorld); }
  top() { return LIFT + CAP * this.scale; }
  // The letter to type next steps forward in its own color. -1 clears it.
  focus(i, mat) {
    this.letters.forEach((l, j) => { l.next = j === i && !l.hit; if (!l.hit) l.mesh.material = l.next ? mat : l.mat; });
  }
  nudge(i, power) {
    this.letters.forEach((l, j) => { const d = j - i, f = power / (1 + Math.abs(d) * 1.6); l.vr += (d === 0 ? (Math.random() - 0.5) * 2 : -Math.sign(d)) * f * 1.5; l.vy += f * 3.2; l.vx += Math.sign(d) * f * 1.5; });
  }
  // Swap a solid letter for its shards, slightly parted; the outermost few come loose.
  crack(i) {
    const l = this.letters[i]; if (l.hit) return []; l.hit = true; l.next = false; l.inner.remove(l.mesh); l.shards = []; const loose = [];
    const order = l.g.shards.map((s, k) => [k, Math.hypot(s.x, s.y - l.g.height / 2) + Math.random() * 0.6]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(1, Math.floor(l.g.shards.length * 0.3))).map(a => a[0]);
    l.g.shards.forEach((s, k) => {
      const m = new THREE.Mesh(s.geo, l.mat); m.castShadow = true; m.userData.area = s.area;
      const dx = s.x, dy = s.y - l.g.height / 2, d = Math.hypot(dx, dy) || 1;
      m.position.set(s.x + (dx / d) * 0.05, s.y + (dy / d) * 0.05, (Math.random() - 0.5) * 0.22); m.rotation.set((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.1);
      l.inner.add(m); if (order.includes(k)) loose.push(m); else l.shards.push(m);
    });
    return loose;
  }
  // All remaining pieces, for the finisher. Cracks any letter that is still whole.
  release() { const out = []; this.letters.forEach((l, i) => { const extra = l.hit ? [] : this.crack(i); out.push(...extra, ...l.shards); l.shards = []; }); return out; }
  place(dt) {
    if (dt && !this.age) this.onStart?.();
    this.age += dt; const g = this.group, t = this.age, w = this.seed;
    if (this.drop > 0) { this.drop = Math.max(0, this.drop - dt / 0.24); if (this.drop === 0 && !this.landed) { this.landed = true; this.onLand?.(); } }
    const k = this.drop * this.drop, f = this.from || { y: 6, s: 0.2 };
    let y = f.y * k, s = this.scale * (1 + ((f.s / this.scale) - 1) * k), z = -0.55, ry = 0, rz = 0, rx = 0;
    switch (this.twist) {
      case 'sway': rz = Math.sin(t * 1.5 + w) * 0.13; y += Math.abs(rz) * 1.8 * (1 - k); g.position.x = Math.sin(t * 1.1 + w) * 0.8; break;
      case 'sink': y -= Math.min(2.35 + LIFT, Math.max(0, t - 0.7) * 0.75) * this.scale * (1 - k); break;
      case 'spin': ry = Math.sin(t * 1.3 + w) * 0.85; break;
      case 'float': y += (0.7 + Math.sin(t * 1.4 + w) * 0.35) * (1 - k); rx = Math.sin(t + w) * 0.1; rz = Math.sin(t * 0.8) * 0.07; break;
      case 'charge': { const c = Math.min(1, t / 2.6); z = (-13 + 13 * c) * (1 - k); y += Math.abs(Math.sin(t * 11)) * 0.18; break; }
    }
    g.position.y = y + LIFT; g.position.z = z; g.rotation.set(rx, ry, rz); g.scale.setScalar(s);
    if (dt) this.letters.forEach((l, i) => {
      const d = Math.min(dt, 0.033);
      l.vx += (-l.sx * 260 - l.vx * 15) * d; l.sx += l.vx * d; l.vr += (-l.rz * 240 - l.vr * 13) * d; l.rz += l.vr * d; l.vy += (-l.sy * 300 - l.vy * 16) * d; l.sy += l.vy * d;
      l.f = (l.f || 0) + ((l.next ? 1 : 0) - (l.f || 0)) * Math.min(1, d * 22); l.node.position.z = l.f * 0.45;
      l.node.position.x = l.x0 + l.sx * 0.35; l.node.rotation.z = l.rz * 0.35; l.node.position.y = Math.max(0, l.sy) * 0.4 + (this.twist === 'hop' ? Math.max(0, Math.sin(t * 5 + i * 1.3 + w)) * 0.75 : 0);
    });
  }
}
export function detach(mesh, scene) {
  mesh.updateWorldMatrix(true, false); mesh.matrixWorld.decompose(_v, _q, _s); mesh.removeFromParent();
  mesh.position.copy(_v); mesh.quaternion.copy(_q); mesh.scale.copy(_s); scene.add(mesh); return mesh;
}
