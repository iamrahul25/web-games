// Particles, shards, strikes (how a letter gets to its target) and finishers (how a word ends).
import * as THREE from 'three';
import { detach, LIFT } from './letters.js';

const R = Math.random, rr = (a, b) => a + (b - a) * R(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = V(), t3 = V(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const pick = (a) => a[Math.floor(R() * a.length)];

class Pool { // instanced particles with gravity, bounce and optional ink outline
  constructor(scene, geo, mat, max, opt = {}) {
    this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.mesh.castShadow = !!opt.shadow; this.max = max; this.opt = opt; this.p = Array.from({ length: max }, () => ({ life: 0 })); this.i = 0;
    for (let i = 0; i < max; i++) { this.mesh.setMatrixAt(i, ZERO); this.mesh.setColorAt(i, new THREE.Color('#fff')); }
    scene.add(this.mesh);
    if (opt.outline) { this.line = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#17131a', side: THREE.BackSide }), max); this.line.frustumCulled = false; for (let i = 0; i < max; i++) this.line.setMatrixAt(i, ZERO); scene.add(this.line); }
  }
  add(pos, vel, o = {}) {
    const p = this.p[this.i]; const id = this.i; this.i = (this.i + 1) % this.max;
    Object.assign(p, { x: pos.x, y: pos.y, z: pos.z, vx: vel.x, vy: vel.y, vz: vel.z, life: o.life || 1, max: o.life || 1, size: o.size || 0.1, g: o.g ?? 14, drag: o.drag ?? 0.6, rx: R() * 6, ry: R() * 6, rz: R() * 6, wx: rr(-9, 9), wy: rr(-9, 9), wz: rr(-9, 9), grow: o.grow || 0, floor: o.floor ?? true, sway: o.sway || 0, delay: o.delay || 0 });
    if (o.color) { this.mesh.setColorAt(id, _c.set(o.color).multiplyScalar(o.bright || 1)); this.mesh.instanceColor.needsUpdate = true; }
    return p;
  }
  update(dt) {
    const o = this.opt;
    for (let i = 0; i < this.max; i++) {
      const p = this.p[i]; if (p.life <= 0) { if (!p.dead) { this.mesh.setMatrixAt(i, ZERO); this.line?.setMatrixAt(i, ZERO); p.dead = true; } continue; }
      p.dead = false; if (p.delay > 0) { p.delay -= dt; this.mesh.setMatrixAt(i, ZERO); this.line?.setMatrixAt(i, ZERO); continue; }
      p.life -= dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy = p.vy * f - p.g * dt; p.vz *= f; p.x += (p.vx + Math.sin(p.life * 3 + p.rx) * p.sway) * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.floor && p.y < p.size * 0.5) { p.y = p.size * 0.5; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; p.wx *= 0.4; p.wz *= 0.4; }
      const k = Math.max(0, p.life / p.max), size = p.size * (p.grow ? (k > 0.8 ? (1 - k) / 0.2 * 1.1 : Math.pow(k / 0.8, 0.6)) : Math.min(1, k * 4));
      if (o.stretch) { t3.set(p.vx, p.vy, p.vz); const sp = t3.length(); q.setFromUnitVectors(UP, t3.normalize()); s3.set(size, size * (1 + sp * 0.32), size); }
      else { p.rx += p.wx * dt; p.ry += p.wy * dt; p.rz += p.wz * dt; q.setFromEuler(e.set(p.rx, p.ry, p.rz)); s3.setScalar(size); }
      m4.compose(t3.set(p.x, p.y, p.z), q, s3); this.mesh.setMatrixAt(i, m4);
      if (this.line) { s3.setScalar(size + 0.05 * Math.min(1, size * 5)); m4.compose(t3, q, s3); this.line.setMatrixAt(i, m4); }
    }
    this.mesh.instanceMatrix.needsUpdate = true; if (this.line) this.line.instanceMatrix.needsUpdate = true;
  }
}
const toon = () => { // two-tone comic shading that ignores scene lights
  const m = new THREE.MeshBasicMaterial({ toneMapped: false });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = normalize(mat3(instanceMatrix) * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(.62,.58,.66), vec3(1.), smoothstep(.0,.08,dot(normalize(vN), vec3(-.35,.75,.55))));');
  }; return m;
};
const _c = new THREE.Color();
const starGeo = (n, inner, seed = 1) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + 0.2, r = i % 2 ? inner : 0.7 + 0.45 * Math.abs(Math.sin(i * 12.9 * seed)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ShapeGeometry(s); };
const bolt = (a, b, jag, n = 9, w = 0.09) => { // flat ribbon with elbows
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, p = V().lerpVectors(a, b, t); if (i && i < n) p.add(V(rr(-jag, jag), rr(-jag, jag), rr(-jag, jag) * 0.5)); pts.push(p); }
  const v = []; for (let i = 0; i < n; i++) { const p = pts[i], r = pts[i + 1], d = V().subVectors(r, p).cross(V(0, 0.35, 1)).normalize().multiplyScalar(w * (1 - i / n * 0.4)); const a1 = p.clone().add(d), a2 = p.clone().sub(d), b1 = r.clone().add(d), b2 = r.clone().sub(d); v.push(...a1, ...a2, ...b1, ...b1, ...a2, ...b2); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
};

export class Effects {
  constructor(stage) {
    this.stage = stage; const sc = (this.scene = stage.scene); this.list = []; this.bodies = [];
    const basic = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }), box = new THREE.BoxGeometry(1, 1, 1);
    this.sparks = new Pool(sc, new THREE.ConeGeometry(0.5, 1.6, 4), basic(), 260, { stretch: true });
    this.bits = new Pool(sc, box, basic(), 320);
    this.paper = new Pool(sc, new THREE.BoxGeometry(1, 0.06, 0.6), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 420);
    this.puffs = new Pool(sc, new THREE.IcosahedronGeometry(1, 2), toon(), 200, { outline: true });
    this.coins = new Pool(sc, new THREE.CylinderGeometry(1, 1, 0.22, 18), new THREE.MeshStandardMaterial({ color: '#ffc53d', metalness: 0.7, roughness: 0.25, emissive: '#7a4a00' }), 90, { shadow: true });
    this.drops = new Pool(sc, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.15 }), 200, { shadow: true });
    this.amb = new Pool(sc, box, basic({ transparent: true, opacity: 0.85 }), 90);
    this.accentMat = basic(); this.whiteMat = basic({ color: '#fff' }); this.inkMat = basic({ color: '#17131a' }); this.inkBack = basic({ color: '#17131a', side: THREE.BackSide }); this.hot = basic(); this.dbl = basic({ side: THREE.DoubleSide }); this.dblW = basic({ side: THREE.DoubleSide }); const top = { side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true }; this.topHot = basic(top); this.topWhite = basic({ ...top, color: '#fff' }); this.topInk = basic({ ...top, color: '#17131a' });
    this.stars = [starGeo(9, 0.42, 1), starGeo(11, 0.38, 1.7), starGeo(8, 0.5, 2.3)]; this.ringGeo = new THREE.RingGeometry(0.9, 1, 72); this.coneGeo = new THREE.ConeGeometry(1, 1, 20, 1, true).translate(0, -0.5, 0).rotateX(Math.PI / 2);
    this.sphere = new THREE.SphereGeometry(1, 32, 20); this.box = box; this.ambT = 0;
    this.sawGeo = (() => { const s = new THREE.Shape(), n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.62, Math.sin(a) * 0.62); s.lineTo(Math.cos(a + 0.06) * 0.9, Math.sin(a + 0.06) * 0.9); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); })();
  }
  setWorld(w) { this.world = w; this.accentMat.color.set(w.accent); this.hot.color.set(w.accent).multiplyScalar(1.7); this.dbl.color.copy(this.hot.color); this.topHot.color.set(w.accent).multiplyScalar(1.15); this.dblW.color.set('#fff').multiplyScalar(1.6); this.colors = w.confetti; }
  add(dur, step, end) { const o = { t: 0, dur, step, end }; this.list.push(o); step(0, 0); return o; }
  mesh(geo, mat, pos, scale = 1) { const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); if (typeof scale === 'number') m.scale.setScalar(scale); this.scene.add(m); return m; }
  get heat() { return this.stage.heat; }

  // ---- small pieces ----
  sparkBurst(p, n, pow = 9, color = this.world.accent, bright = 2) { for (let i = 0; i < n; i++) { const a = R() * 6.283, u = rr(-0.3, 1); this.sparks.add(p, V(Math.cos(a) * pow * rr(0.5, 1.2), u * pow, Math.sin(a) * pow * 0.4 + 2), { life: rr(0.2, 0.5), size: rr(0.05, 0.11), color: R() < 0.35 ? '#fff' : color, bright, g: 10, drag: 2.5, floor: false }); } }
  smoke(p, n, size = 0.5, spread = 1.6) { const tint = this.stage.dark > 0.3 || this.heat > 2.4 ? '#d9cfd6' : '#fffdf6'; for (let i = 0; i < n; i++) this.puffs.add(V(p.x + rr(-1, 1) * spread, rr(0.1, 0.5), p.z + rr(0.2, 1.1)), V(rr(-2, 2) * spread, rr(0.4, 2.2), rr(-0.4, 1.4)), { life: rr(0.45, 0.95), size: size * rr(0.5, 1.15), g: -0.6, drag: 4.5, grow: 1, color: tint, delay: R() * 0.06 }); }
  confetti(p, n, pow = 10) { for (let i = 0; i < n; i++) this.paper.add(p, V(rr(-1, 1) * pow, rr(0.3, 1.2) * pow, rr(-0.3, 0.9) * pow * 0.7), { life: rr(1.4, 3), size: rr(0.12, 0.24), g: 9, drag: 1.7, color: pick(this.colors), sway: 1.2 }); }
  coinBurst(p, n) { for (let i = 0; i < n; i++) this.coins.add(V(p.x + rr(-2, 2), p.y + rr(-0.5, 0.5), p.z + 0.6), V(rr(-4, 4), rr(6, 11), rr(0, 5)), { life: rr(1.1, 1.8), size: rr(0.17, 0.24), g: 22, drag: 0.4 }); }
  ring(p, size, dur = 0.5, mat = this.dbl, flat = true) { const m = this.mesh(this.ringGeo, mat, p); if (flat) { m.rotation.x = -Math.PI / 2; m.position.y = 0.04; } else m.quaternion.copy(this.stage.camera.quaternion); this.add(dur, k => { const s = size * (1 - Math.pow(1 - k, 3)); m.scale.set(s, s, 1); m.visible = k < 0.55 || Math.floor(k * 30) % 2 === 0; }, () => m.removeFromParent()); }
  star(p, size, dur = 0.16) {
    const g = new THREE.Group(), geo = pick(this.stars), rot = R() * 6; g.position.copy(p); g.position.z += 0.9; g.quaternion.copy(this.stage.camera.quaternion); g.rotateZ(rot);
    [[this.inkMat, 1.16, 0], [this.accentMat, 1, 0.02], [this.whiteMat, 0.52, 0.04]].forEach(([m, s, z]) => { const a = new THREE.Mesh(geo, m); a.scale.setScalar(s); a.position.z = z; g.add(a); }); this.scene.add(g);
    this.add(dur, k => { const s = size * (k < 0.3 ? 0.5 + (k / 0.3) * 0.6 : 1.1 * (1 - (k - 0.3) / 0.7)); g.scale.setScalar(Math.max(0.001, s)); }, () => g.removeFromParent());
  }
  body(mesh, v, w, o = {}) { detach(mesh, this.scene); if ((mesh.userData.area || 0) < 0.45) mesh.castShadow = false; this.bodies.push({ m: mesh, v, w, life: o.life ?? rr(1.3, 2) / (1 + this.heat * 0.3), s: mesh.scale.clone(), size: Math.sqrt(mesh.userData.area || 0.3) * 0.32 * mesh.scale.x, mode: o.mode || 'fall', g: o.g ?? 26, t: 0, ...o }); if (this.bodies.length > 170) this.bodies.slice(0, this.bodies.length - 170).forEach(b => { b.life = Math.min(b.life, 0.12); }); }
  popCap(group) { if (!group) return; group.userData.area = 1; this.body(group, V(rr(-4, 4), rr(5, 6.5), rr(2, 4)), V(rr(-7, 7), rr(-5, 5), rr(-9, 9)), { life: 0.7, cap: true }); }
  bigNumber(text) { // milestone poster behind the word
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.font = '900 400px Archivo'; x.fontStretch = 'expanded'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const w = x.measureText(text).width, f = Math.min(1, 860 / w); x.setTransform(f, 0, 0, f, 512, 276); [['#17131a', 90], ['#ffffff', 58], ['#17131a', 26]].forEach(([s, l]) => { x.strokeStyle = s; x.lineWidth = l; x.strokeText(text, 0, 0); }); x.fillStyle = this.world.accent; x.fillText(text, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = this.mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), V(0, 4.5, -2.4));
    this.add(1.15, k => { const a = k < 0.16 ? k / 0.16 : 1, z = k > 0.72 ? (k - 0.72) / 0.28 : 0; m.scale.setScalar(0.46 * Math.max(0.001, (0.3 + 0.9 * a + (k < 0.24 ? 0.12 * Math.sin(a * 3.1) : 0)) * (1 + z * 0.25))); m.rotation.z = -0.05 + Math.sin(k * 30) * 0.02 * (1 - k); m.material.opacity = 1 - z; }, () => { m.removeFromParent(); t.dispose(); m.material.dispose(); m.geometry.dispose(); });
  }

  // ---- impact: crack one letter ----
  impact(word, i, dir) {
    const p = word.center(i), s = word.scale, loose = word.crack(i), h = 1 + this.heat * 0.18; word.nudge(i, 0.9 * h);
    for (const m of loose) this.body(m, V(dir.x * 2 + rr(-2.5, 2.5), rr(1, 4.5) * h, rr(-3, 2)), V(rr(-9, 9), rr(-9, 9), rr(-9, 9)), { life: rr(0.65, 1) });
    this.star(p, 1.35 * Math.max(0.6, s), 0.14); this.sparkBurst(p, 7 + Math.floor(this.heat * 3), 9 * h); this.ring(p, 2 * h, 0.38);
    this.stage.flash(p, this.world.accent, 55 + this.heat * 15); this.stage.hit(0.17 + this.heat * 0.035, 0.12); return p;
  }

  keyRing(from) { const m = this.mesh(this.ringGeo, this.dbl, from); m.rotation.x = -Math.PI / 2; m.position.y += 0.12; this.add(0.26, k => { const s = 0.5 + 1.1 * (1 - (1 - k) * (1 - k)); m.scale.set(s, s, 1); m.visible = k < 0.6 || Math.floor(k * 26) % 2 === 0; }, () => m.removeFromParent()); }
  // ---- strikes ----
  // from: key position. aim(): live target position. land(dir): called on contact.
  strike(kind, { from, aim, glyph, land }) {
    const fire = this[`strike_${kind}`] || this.strike_comet; const a = aim();
    this.keyRing(from);
    for (let i = 0; i < 5; i++) this.bits.add(from, V(rr(-4, 4), rr(2, 6), rr(-3, 3)), { life: rr(0.25, 0.5), size: rr(0.07, 0.14), color: this.world.accent, bright: 1.4 });
    fire.call(this, from, aim, glyph, () => land(V().subVectors(a, from).normalize()));
  }
  fly(dur, obj, path, land, extra) { // move obj along path(k); face travel
    const prev = path(0).clone(), next = V(); obj.position.copy(prev);
    this.add(dur, (k, dt) => { next.copy(path(k)); obj.position.copy(next); extra?.(k, dt, next, prev); prev.copy(next); }, () => { obj.removeFromParent(); land(); });
  }
  strike_comet(from, aim, glyph, land) {
    const g = new THREE.Group(), face = new THREE.Group(); const a = new THREE.Mesh(glyph.thin, this.topHot), o = new THREE.Mesh(glyph.fat, this.topInk); a.renderOrder = 23; o.renderOrder = 22; face.add(a, o); face.scale.setScalar(0.5); g.add(face);
    const tail = new THREE.Group(), t1 = new THREE.Mesh(this.coneGeo, this.topHot), t2 = new THREE.Mesh(this.coneGeo, this.topWhite); t1.renderOrder = 20; t2.renderOrder = 21; tail.add(t1, t2); g.add(tail); this.scene.add(g);
    face.quaternion.copy(this.stage.camera.quaternion); face.rotateZ(rr(-0.4, 0.4)); const spin = rr(-5, 5);
    this.fly(0.095, g, k => V().lerpVectors(from, aim(), k), land, (k, dt) => { const d = V().subVectors(aim(), from).normalize(); tail.quaternion.setFromUnitVectors(V(0, 0, 1), d); t1.scale.set(0.42, 0.42, 0.4 + 2.6 * k); t2.scale.set(0.2, 0.2, 0.3 + 2.1 * k); tail.position.copy(d).multiplyScalar(-0.35); face.rotateZ(spin * dt); });
  }
  strike_paint(from, aim, glyph, land) {
    const col = pick(this.colors), m = this.mesh(this.sphere, new THREE.MeshStandardMaterial({ color: col, roughness: 0.15 }), from, 0.38); m.castShadow = true;
    this.fly(0.11, m, k => { const p = V().lerpVectors(from, aim(), k); p.y += Math.sin(k * 3.14) * 0.9; return p; }, () => { const p = aim(); m.material.dispose(); for (let i = 0; i < 16; i++) this.drops.add(p, V(rr(-6, 6), rr(0, 8), rr(0, 6)), { life: rr(0.7, 1.6), size: rr(0.06, 0.22), color: col, g: 24 }); land(); }, k => { m.scale.set(0.34, 0.34, 0.34).multiplyScalar(1 + Math.sin(k * 20) * 0.15); });
  }
  // Short crackles from a pressed key to its neighbors.
  arcs(from, color) {
    this.arcMat ||= new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); this.arcMat.color.set(color).multiplyScalar(2.4);
    const ms = [0, 1, 2].map(i => this.mesh(bolt(from, V(from.x + rr(0.9, 2.4) * (i === 0 ? -1 : i === 1 ? 1 : rr(-0.6, 0.6)), from.y + 0.05, from.z + rr(-0.9, 0.9)), 0.3, 6, 0.045), i ? this.arcMat : this.dblW));
    this.add(0.16, () => { ms.forEach(m => { m.visible = R() > 0.3; }); }, () => ms.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }));
  }
  strike_bolt(from, aim, glyph, land) {
    const ms = [0, 1, 2].map(i => this.mesh(bolt(from, aim(), 0.55, 10, i ? 0.04 : 0.1), i ? this.dbl : this.dblW)); const top = V(aim().x + rr(-2, 2), 8, -1); ms.push(this.mesh(bolt(top, aim(), 0.8, 9, 0.07), this.dbl)); this.stage.flash(from, this.world.accent, 90);
    let done = false; this.add(0.15, k => { ms.forEach((m, i) => { m.visible = R() > 0.25 || i === 0; }); if (k > 0.25 && !done) { done = true; land(); } }, () => { ms.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }); if (!done) land(); });
  }
  strike_saw(from, aim, glyph, land) {
    const m = this.mesh(this.sawGeo, new THREE.MeshStandardMaterial({ color: '#e8ecf2', metalness: 0.9, roughness: 0.25, emissive: this.world.accent, emissiveIntensity: 0.35 }), from, 0.85), side = R() < 0.5 ? -1 : 1; m.castShadow = true;
    this.fly(0.13, m, k => { const p = V().lerpVectors(from, aim(), k); p.x += Math.sin(k * 3.14) * 1.7 * side; p.y += Math.sin(k * 3.14) * 0.4; return p; }, () => { this.sparkBurst(aim(), 14, 13, '#ffe08a', 2.4); const d = V(side * -14, 5, 3); this.add(0.4, (k, dt) => { m.position.addScaledVector(d, dt); m.rotation.z += 40 * dt; if (!m.parent) this.scene.add(m); }, () => { m.removeFromParent(); m.material.dispose(); }); land(); }, (k, dt) => { m.rotation.z += 45 * dt; });
  }
  strike_rocket(from, aim, glyph, land) {
    const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.4 }), c = new THREE.MeshStandardMaterial({ color: this.world.accent, roughness: 0.4 });
    const b = new THREE.Mesh(this._rb ||= new THREE.CylinderGeometry(0.17, 0.17, 0.6, 14).rotateX(Math.PI / 2), w), n = new THREE.Mesh(this._rn ||= new THREE.ConeGeometry(0.17, 0.34, 14).rotateX(Math.PI / 2).translate(0, 0, 0.47), c), f = new THREE.Mesh(this._rf ||= new THREE.BoxGeometry(0.62, 0.05, 0.24).translate(0, 0, -0.24), c); g.add(b, n, f); this.scene.add(g);
    this.fly(0.17, g, k => { const a = aim(), u = 1 - k, mx = (from.x + a.x) / 2; return V(u * u * from.x + 2 * u * k * mx + k * k * a.x, u * u * from.y + 2 * u * k * 8.6 + k * k * (a.y + 0.7), u * u * from.z + 2 * u * k * 0.8 + k * k * a.z); }, () => { const p = aim(); this.smoke(p, 3, 0.36, 0.5); this.sparkBurst(p, 12, 12); this.stage.hit(0.1); w.dispose(); c.dispose(); land(); },
      (k, dt, p, prev) => { const d = V().subVectors(p, prev); if (d.lengthSq() > 1e-6) g.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize()); this.puffs.add(p, V(rr(-0.5, 0.5), rr(-0.5, 0.5), 0), { life: 0.35, size: rr(0.1, 0.2), g: 0, grow: 1, floor: false, color: '#fffdf6' }); });
  }
  strike_hammer(from, aim, glyph, land) {
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#c98a4b', roughness: 0.7 }), head = new THREE.MeshStandardMaterial({ color: this.world.accent, roughness: 0.35 });
    const h = new THREE.Mesh(this._hh ||= new THREE.CylinderGeometry(0.13, 0.17, 3, 12).translate(0, 1.5, 0), wood), k1 = new THREE.Mesh(this._hk ||= new THREE.CylinderGeometry(0.72, 0.72, 1.7, 22).rotateX(Math.PI / 2).translate(0, 3, 0), head); g.add(h, k1); g.traverse(o => { o.castShadow = true; }); this.scene.add(g); const a = aim(), side = a.x > 0 ? 1 : -1; g.position.set(a.x + side * 0.2, a.y - 1.1, a.z + 3.5); let hit = false;
    this.add(0.3, k => { const sw = Math.min(1, k / 0.36); g.rotation.set(0.9 - 2.25 * sw * sw + (k > 0.36 ? (k - 0.36) * 1.5 : 0), 0, side * 0.12); g.scale.setScalar(k < 0.12 ? 0.5 + k * 4.2 : k > 0.75 ? Math.max(0.01, (1 - k) * 4) : 1); if (k >= 0.36 && !hit) { hit = true; this.stage.hit(0.14, 0.2); this.smoke(aim(), 2, 0.3, 0.6); land(); } }, () => { g.removeFromParent(); wood.dispose(); head.dispose(); if (!hit) land(); });
  }
  strike_laser(from, aim, glyph, land) {
    const g = new THREE.Group(), a = new THREE.Mesh(this._lg ||= new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), this.dblW), b = new THREE.Mesh(this._lg, new THREE.MeshBasicMaterial({ color: this.hot.color, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })); g.add(a, b); this.scene.add(g); g.position.copy(from); let done = false; const y0 = 0.9;
    this.add(0.17, k => { const p = aim(); p.y += y0 * (1 - k * 2); const d = V().subVectors(p, from), l = d.length(); g.quaternion.setFromUnitVectors(UP, d.normalize()); const w = Math.sin(Math.min(1, k * 1.4) * 3.14) * 0.9 + 0.12; a.scale.set(0.06 * w, l, 0.06 * w); b.scale.set(0.2 * w, l, 0.2 * w); this.sparks.add(p, V(rr(-7, 7), rr(0, 8), rr(2, 7)), { life: 0.3, size: 0.07, color: '#fff', bright: 2, floor: false }); if (k > 0.35 && !done) { done = true; land(); } }, () => { g.removeFromParent(); b.material.dispose(); if (!done) land(); });
  }
  strike_pixel(from, aim, glyph, land) {
    const n = 16, cubes = Array.from({ length: n }, (_, i) => { const m = this.mesh(this.box, i % 3 ? this.hot : this.whiteMat, from, rr(0.12, 0.26)); m.userData = { d: i / n * 0.45, o: V(rr(-1.4, 1.4), rr(-0.6, 1.6), rr(-0.6, 0.8)) }; return m; }); let done = false;
    this.add(0.17, k => { const a = aim(); cubes.forEach(m => { const u = THREE.MathUtils.clamp((k - m.userData.d) / 0.55, 0, 1); m.position.lerpVectors(from, a, u).addScaledVector(m.userData.o, Math.sin(u * 3.14)); m.position.set(Math.round(m.position.x * 5) / 5, Math.round(m.position.y * 5) / 5, Math.round(m.position.z * 5) / 5); m.visible = u < 1; }); if (k > 0.55 && !done) { done = true; land(); } }, () => { cubes.forEach(m => m.removeFromParent()); if (!done) land(); });
  }

  // ---- finishers ----
  finish(kind, word, { gold } = {}) {
    const c = V(); word.group.updateWorldMatrix(true, true); word.letters.forEach((l, i) => c.add(word.center(i))); c.divideScalar(word.letters.length); const width = Math.min(6.5, word.letters.length * 1.1);
    const parts = word.release(); (this[`finish_${kind}`] || this.finish_slam).call(this, parts, c, width); word.group.removeFromParent();
    const h = this.heat; this.stage.hit(0.42 + h * 0.09, 0.55); this.stage.lines(0.65 + h * 0.12); this.stage.flash(c, this.world.accent, 120); if (gold) { this.coinBurst(c, 34); this.stage.flash(c, '#ffd21f', 200); }
    if (h > 1.6) this.confetti(c, Math.floor(h * 9), 9); return c;
  }
  tumble(parts, c, f) { for (const m of parts) { m.getWorldPosition(t3); const d = V(t3.x - c.x, t3.y - c.y, t3.z); this.body(m, f(d, t3), V(rr(-5, 5), rr(-5, 5), rr(-5, 5))); } }
  finish_slam(parts, c, w) {
    this.tumble(parts, c, d => V(d.x * rr(0.3, 1.1), rr(-6, 1.5), rr(-0.8, 2.6))); this.ring(c, 9, 0.6); this.ring(c, 6, 0.42, this.dblW); this.star(c, 2.4, 0.15); this.smoke(c, 14 - Math.floor(this.heat * 2), 0.56 - this.heat * 0.04, w * 0.65); this.sparkBurst(c, 22, 14);
  }
  finish_blast(parts, c, w) {
    this.tumble(parts, c, d => d.normalize().multiplyScalar(rr(9, 17)).add(V(0, 5, rr(3, 13)))); this.star(c, 5.2, 0.26); this.ring(c, 12, 0.6); this.ring(c, 7, 0.4, this.dblW, false); this.sparkBurst(c, 46, 20); this.smoke(c, 14, 0.8, w * 0.5); this.stage.hit(0.25, 0.4); this.stage.white(0.7);
  }
  finish_float(parts, c, w) {
    for (const m of parts) this.body(m, V(rr(-1.2, 1.2), rr(0.8, 3), rr(-0.4, 1.6)), V(rr(-1.6, 1.6), rr(-1.6, 1.6), rr(-1.6, 1.6)), { g: -3.4, life: rr(1.1, 1.8) }); this.ring(c, 7, 0.9); this.ring(V(c.x, 0, c.z), 4, 1.2, this.dblW); for (let i = 0; i < 26; i++) this.bits.add(V(c.x + rr(-w, w), 0.1, rr(-1, 1.5)), V(0, rr(1, 5), 0), { g: -2, life: rr(0.6, 1.4), size: rr(0.04, 0.1), color: this.world.accent, bright: 1.8 });
  }
  finish_party(parts, c, w) {
    const keep = parts.filter((_, i) => i % 3 === 0); parts.forEach((m, i) => { m.getWorldPosition(t3); const p = t3.clone(); this.confetti(p, 4, 8); if (i % 3) m.removeFromParent(); }); this.tumble(keep, c, d => V(d.x * 2, rr(4, 9), rr(0, 5))); this.star(c, 3.2, 0.2); this.ring(c, 8, 0.5); this.confetti(V(-6.5, 0.5, 1), 34, 14); this.confetti(V(6.5, 0.5, 1), 34, 14);
  }
  finish_freeze(parts, c, w) {
    const ice = (this._ice ||= new THREE.MeshStandardMaterial({ color: '#bfeaff', roughness: 0.05, metalness: 0.1, emissive: '#2f8fd0', emissiveIntensity: 0.55 })); for (const m of parts) { m.material = ice; this.body(m, V(), V(), { hold: 0.17, then: () => [V(rr(-3, 3), rr(-2, 5), rr(-1, 5)), V(rr(-9, 9), rr(-9, 9), rr(-9, 9))], life: rr(1.2, 1.9) }); }
    this.stage.flash(c, '#8fdcff', 160); this.add(0.17, () => {}, () => { this.star(V(c.x, c.y + 0.6, -3), 3.4, 0.18); this.sparkBurst(c, 40, 16, '#bfeaff'); this.ring(c, 9, 0.5, this.dblW); for (let i = 0; i < 40; i++) this.bits.add(V(c.x + rr(-w, w), rr(0.3, 3), 0.4), V(rr(-5, 5), rr(1, 7), rr(0, 5)), { life: rr(0.5, 1.2), size: rr(0.05, 0.14), color: '#dff6ff', bright: 1.2 }); this.stage.hit(0.35); this.onShatter?.(); });
  }
  finish_overload(parts, c, w) {
    const at = parts.map(m => m.getWorldPosition(new THREE.Vector3())), ms = []; for (let i = 0; i < 9; i++) ms.push(this.mesh(bolt(pick(at), pick(at), 0.5, 7, 0.06), i % 2 ? this.dbl : this.dblW));
    for (const m of parts) { const d = V(m.position.x, 0, 0); m.getWorldPosition(d); d.sub(c); this.body(m, V(), V(), { hold: 0.13, then: () => [V(d.x * rr(2, 4.5) + rr(-3, 3), d.y * 3 + rr(2, 9), rr(-3, 4)), V(rr(-12, 12), rr(-12, 12), rr(-12, 12))], life: rr(1, 1.6) }); }
    this.stage.flash(c, this.world.accent, 170);
    this.add(0.13, () => { ms.forEach(m => { m.visible = R() > 0.35; }); }, () => {
      ms.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }); this.star(V(c.x, c.y + 0.6, -3), 3.6, 0.2); this.sparkBurst(c, 50, 19); this.sparkBurst(c, 20, 12, '#fff', 2.6); this.ring(c, 11, 0.55); this.ring(c, 7, 0.4, this.dblW); this.stage.white(0.4); this.stage.hit(0.35, 0.3);
      const sky = [-1, 0, 1].map(i => this.mesh(bolt(V(c.x + i * w * 0.9 + rr(-1, 1), 10, -4), V(c.x + i * w * 0.7, 0.1, -3), 1.2, 12, 0.11), i ? this.dbl : this.dblW)); this.add(0.3, k => { sky.forEach((m, i) => { m.visible = k < 0.25 + i * 0.12 || (k > 0.55 && k < 0.7 + i * 0.05); }); }, () => sky.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }));
    });
  }
  finish_twister(parts, c, w) { for (const m of parts) this.body(m, V(), V(rr(-7, 7), rr(-7, 7), rr(-7, 7)), { mode: 'twist', c: c.clone(), a0: R() * 6.28, life: rr(1, 1.5) }); for (let i = 0; i < 5; i++) this.add(0.12 + i * 0.13, () => {}, () => this.ring(c, 2 + i * 1.4, 0.5, i % 2 ? this.dblW : this.dbl)); this.smoke(c, 14, 0.5, 2.4); }
  finish_hole(parts, c, w) {
    const p = V(c.x, 2.9 + LIFT, -2.6), g = new THREE.Group(), o = new THREE.Mesh(this.sphere, this.inkMat), r1 = new THREE.Mesh(this.ringGeo, this.dbl), r2 = new THREE.Mesh(this.ringGeo, this.dblW); g.add(o, r1, r2); g.position.copy(p); this.scene.add(g); r1.scale.setScalar(1.6); r2.scale.setScalar(1.3);
    for (const m of parts) this.body(m, V(rr(-3, 3), rr(-1, 4), rr(-2, 3)), V(rr(-9, 9), rr(-9, 9), rr(-9, 9)), { mode: 'suck', c: p, life: 0.62 });
    this.add(0.62, (k) => { g.scale.setScalar(k < 0.2 ? k * 4.5 : k > 0.85 ? Math.max(0.01, 0.9 * (1 - (k - 0.85) / 0.15)) : 0.9 + Math.sin(k * 40) * 0.05); r1.rotation.set(1.2, k * 9, 0); r2.rotation.set(1.3, -k * 12, 0.4); this.sparks.add(V(p.x + rr(-5, 5), p.y + rr(-2, 3), p.z + rr(-2, 2)), V(rr(-1, 1), rr(-1, 1), 0), { life: 0.2, size: 0.05, g: 0, color: this.world.accent, bright: 2, floor: false }); }, () => { g.removeFromParent(); this.ring(p, 11, 0.5, this.dbl, false); this.ring(p, 14, 0.7); this.star(p, 2.4, 0.2); this.sparkBurst(p, 40, 18); this.stage.hit(0.4, 0.3); this.stage.white(0.6); this.onShatter?.(); });
  }
  finish_fireworks(parts, c, w) {
    parts.forEach((m, i) => { const fuse = rr(0.28, 0.75), col = pick(this.colors); this.body(m, V(rr(-5, 5), rr(9, 15), rr(-2, 3)), V(rr(-9, 9), rr(-9, 9), rr(-9, 9)), { g: 12, life: fuse, gone: b => { if (i % 2) return; const p = b.m.position; for (let j = 0; j < 9; j++) { const a = (j / 9) * 6.283, s = rr(4, 7); this.sparks.add(p, V(Math.cos(a) * s, Math.sin(a) * s, rr(-1, 1)), { life: rr(0.35, 0.6), size: 0.08, color: col, bright: 2.2, g: 7, drag: 2, floor: false }); } if (i % 6 === 1) this.stage.flash(p, col, 70); } }); }); this.ring(c, 9, 0.5); this.smoke(c, 14, 0.5, w * 0.6); this.star(c, 2.8, 0.2);
  }

  ambient(dt) {
    const k = this.world?.ambient; if (!k) return; this.ambT += dt; const slow = this.stage.calm ? 0.35 : 1, every = { snow: 0.09, embers: 0.08, bubbles: 0.16, petals: 0.22, sprinkles: 0.25, scraps: 0.35, pixels: 0.2, dust: 0.2, sparks: 0.09 }[k] / slow; if (this.ambT < every) return; this.ambT = 0;
    const x = rr(-11, 11), z = rr(-6, 3), up = ['embers', 'bubbles', 'pixels', 'sparks'].includes(k), p = V(x, up ? 0 : rr(7, 9), z);
    const c = { snow: ['#fff'], embers: ['#ff8a1f', '#ffd21f'], bubbles: ['#dffcff'], petals: ['#ffb3c7', '#ffd9e3'], sprinkles: this.colors, scraps: ['#fff', '#1d1d1f'], pixels: ['#19f0ff', '#ff2bd6'], dust: [this.world.accent], sparks: [this.world.accent, this.world.core] }[k];
    if (k === 'dust') p.set(x, rr(0.5, 7), z);
    this.amb.add(p, V(rr(-0.4, 0.4), up ? rr(0.8, 2.2) : k === 'dust' ? 0.1 : rr(-1.4, -0.6), 0), { life: k === 'dust' ? 4 : 7, size: k === 'bubbles' || k === 'petals' ? rr(0.08, 0.17) : rr(0.04, 0.1), g: 0, drag: 0, color: pick(c), bright: k === 'embers' || k === 'sparks' ? 1.8 : 1, sway: 0.7, floor: false });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; o.t += dt; const k = Math.min(1, o.t / o.dur); o.step(k, dt); if (k >= 1) { this.list.splice(i, 1); o.end?.(); } }
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i], m = b.m; b.t += dt;
      if (b.hold > 0) { b.hold -= dt; if (b.hold <= 0) [b.v, b.w] = b.then(); continue; }
      b.life -= dt;
      if (b.mode === 'suck') { const d = V().subVectors(b.c, m.position); const l = d.length() + 0.01; b.v.addScaledVector(d.divideScalar(l), dt * 95).multiplyScalar(Math.exp(-2.2 * dt)); b.v.add(V(-d.y, d.x, 0).multiplyScalar(dt * 30)); const s = Math.min(1, l / 1.5, Math.max(0, b.life) * 5); m.scale.copy(b.s).multiplyScalar(Math.max(0.01, s)); }
      else if (b.mode === 'twist') { const a = b.a0 + b.t * 11, r = 0.6 + b.t * 2.6; b.v.set((b.c.x + Math.cos(a) * r - m.position.x) * 9, 1.5 + b.t * 7, (Math.sin(a) * r * 0.7 - m.position.z) * 9); }
      else { b.v.y -= b.g * dt; if (b.cap) b.v.z += 9 * dt; }
      m.position.addScaledVector(b.v, dt); if (b.back && m.position.z < b.back) { m.position.z = b.back; b.v.z = 0; b.back = 0; } const wl = b.w.length(); if (wl > 0.01) { q.setFromAxisAngle(t3.copy(b.w).divideScalar(wl), wl * dt); m.quaternion.premultiply(q); }
      if (m.position.y < b.size && b.g > 0 && b.mode === 'fall' && !b.cap) { m.position.y = b.size; if (b.v.y < -5 && R() < 0.12) this.puffs.add(m.position, V(rr(-1, 1), 0.6, 0.5), { life: 0.4, size: 0.18, g: 0, grow: 1, color: '#fffdf6' }); b.v.y *= -0.28; b.v.x *= 0.72; b.v.z *= 0.72; b.w.multiplyScalar(0.6); if (m.position.z > 1.2) b.v.z = Math.min(b.v.z, 0.2); }
      if (b.life < 0.25 && b.mode !== 'suck') m.scale.copy(b.s).multiplyScalar(Math.max(0.01, b.life / 0.25));
      if (b.life <= 0) { b.gone?.(b); m.removeFromParent(); if (b.cap) m.children[0].material.dispose(); this.bodies.splice(i, 1); }
    }
    this.ambient(dt); for (const p of [this.sparks, this.bits, this.paper, this.puffs, this.coins, this.drops, this.amb]) p.update(dt);
  }
  // The next word is on its way down: send what is left of the last one behind it, still exploding.
  part() {
    for (const b of this.bodies) {
      if (b.cap || b.mode === 'suck') continue;
      if (b.hold > 0) { const old = b.then; b.then = () => { const [v, w] = old(); v.z = -rr(20, 30); return [v, w]; }; continue; }
      if (b.mode === 'twist') b.c.z = -4.5; else { b.v.z = -rr(20, 30); b.v.y = Math.max(b.v.y, rr(0, 5)); b.back = -rr(3, 5.5); }
    }
    for (const p of this.puffs.p) if (p.life > 0) p.vz = -14;
  }
  // A new word has landed: whatever is left of the last one is blown out behind it and gone in a blink.
  sweep() {
    for (const b of this.bodies) { if (b.cap) continue; b.hold = 0; b.life = Math.min(b.life, rr(0.16, 0.32)); if (b.mode === 'suck') continue; b.mode = 'blown'; b.g = 6; b.v.set(b.v.x * 0.5 + Math.sign(b.m.position.x) * rr(1, 5), rr(0, 3), -rr(16, 26)); }
    for (const p of this.puffs.p) if (p.life > 0.12 && !(p.delay > 0)) { p.max *= 0.12 / p.life; p.life = 0.12; } else if (p.delay > 0) p.life = p.delay = 0;
  }
  clear() { for (const b of this.bodies) b.life = Math.min(b.life, 0.2); }
}

// The Press: a slab of machinery that comes down on slow typists.
export class Press {
  constructor(scene) {
    this.group = new THREE.Group(); const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#17131a'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#ffcf1f'; for (let i = -2; i < 18; i += 2) { x.beginPath(); x.moveTo(i * 64, 128); x.lineTo(i * 64 + 64, 128); x.lineTo(i * 64 + 128, 0); x.lineTo(i * 64 + 64, 0); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const steel = new THREE.MeshStandardMaterial({ color: '#5b6070', roughness: 0.45, metalness: 0.5 }), hz = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); this.hz = hz;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.5, 3), steel); slab.position.y = 1.55; const lip = new THREE.Mesh(new THREE.BoxGeometry(15.9, 0.8, 3.2), [steel, steel, steel, steel, hz, steel]); lip.position.y = 0.4; this.group.add(slab, lip);
    for (const px of [-5, 0, 5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 9, 20), steel); p.position.set(px, 6.6, -0.2); this.group.add(p); } this.group.traverse(o => { o.castShadow = o.isMesh; }); this.group.position.y = 14; this.group.visible = false; scene.add(this.group); this.on = false; this.v = 0; this.top = CAPTOP;
  }
  show(v) { this.on = v; if (v) this.group.visible = true; }
  update(dt, gap, time) {
    const g = this.group; if (!this.on) { g.position.y += dt * 16; if (g.position.y > 13) g.visible = false; return; }
    const goal = this.top + 0.12 + gap * 3.1 + (gap < 0.3 ? Math.sin(time * 55) * 0.035 : 0); for (let left = dt; left > 0; left -= 1 / 60) { const d = Math.min(left, 1 / 60); this.v += ((goal - g.position.y) * 170 - this.v * 17) * d; g.position.y += this.v * d; } // small steps: the spring blows up on slow frames g.position.x = gap < 0.3 ? Math.sin(time * 61) * 0.03 : 0; this.hz.emissive.setRGB(gap < 0.3 ? 0.35 + 0.3 * Math.sin(time * 12) : 0, 0, 0);
  }
  smash(fx) { this.on = false; const p = this.group.position; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(fx.box, i % 3 ? this.group.children[0].material : this.hz); m.position.set(rr(-7, 7), p.y + rr(0, 2), rr(-1, 1.5)); m.scale.set(rr(0.4, 1.4), rr(0.3, 0.9), rr(0.4, 1)); m.castShadow = true; m.userData.area = 1; fx.scene.add(m); fx.body(m, V(rr(-8, 8), rr(0, 10), rr(-2, 6)), V(rr(-6, 6), rr(-6, 6), rr(-6, 6)), { life: rr(1.6, 2.6) }); } this.group.visible = false; p.y = 14; }
}
const CAPTOP = 3.15 + LIFT;
