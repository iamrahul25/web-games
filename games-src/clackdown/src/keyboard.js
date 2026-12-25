// The board: keycaps you can feel. Every skin is a shape plus materials; every key is a damped spring.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ROWS = [{ keys: 'QWERTYUIOP', x: -4.86, z: 2.15 }, { keys: 'ASDFGHJKL', x: -4.56, z: 3.21 }, { keys: 'ZXCVBNM', x: -3.96, z: 4.27 }];
const PITCH = 1.08, FONT = '900 92px Archivo';
export const LAYOUT = [];
for (const [r, row] of ROWS.entries()) [...row.keys].forEach((k, i) => LAYOUT.push({ k, x: row.x + i * PITCH, z: row.z, r, w: 0.98 }));
LAYOUT.push({ k: '<', x: -5.27, z: 4.27, r: 2, w: 1.44, label: '↑', dead: true }, { k: ',', x: 3.6, z: 4.27, r: 2, w: 0.98, dead: true }, { k: '.', x: 4.68, z: 4.27, r: 2, w: 0.98, dead: true }, { k: '>', x: 5.21, z: 3.21, r: 1, w: 1.12, label: '↵', dead: true });
export const whereIs = Object.fromEntries(LAYOUT.map(l => [l.k, l]));

function taper(g, top = 0.8, push = 0) { // narrow the top like a real keycap
  g.computeBoundingBox(); const { min, max } = g.boundingBox, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - min.y) / (max.y - min.y), s = 1 + (top - 1) * t; p.setX(i, p.getX(i) * (1 + (s - 1) * 0.9)); p.setZ(i, p.getZ(i) * s + push * t); }
  g.computeVertexNormals(); return g;
}
const strip = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal'].includes(k)) n.deleteAttribute(k); return n; };
function capGeometry(shape, w, d) {
  let g;
  if (shape === 'slab') g = taper(new RoundedBoxGeometry(w, 0.3, d, 3, 0.09), 0.93);
  else if (shape === 'sculpt') g = taper(new RoundedBoxGeometry(w, 0.62, d, 4, 0.13), 0.74, -0.03);
  else if (shape === 'pebble') { g = new RoundedBoxGeometry(w * 0.98, 0.56, d * 0.98, 6, 0.28); }
  else if (shape === 'round') { const c = new THREE.CylinderGeometry(0.44, 0.44, 0.16, 32); c.scale(w / 0.98, 1, 1); c.translate(0, 0.22, 0); const s = new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8); s.translate(0, -0.06, 0); g = mergeGeometries([strip(c), strip(s)]); }
  else if (shape === 'hex') { g = new THREE.CylinderGeometry(0.5, 0.58, 0.46, 6); g.scale(w / 0.98, 1, 0.98); g = strip(g); g.computeVertexNormals(); }
  else if (shape === 'brick') { const parts = [strip(new RoundedBoxGeometry(w, 0.46, d, 2, 0.04))]; for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const s = new THREE.CylinderGeometry(0.14, 0.14, 0.13, 14); s.translate(x * w, 0.28, z); parts.push(strip(s)); } g = mergeGeometries(parts); }
  else if (shape === 'piano') g = taper(new RoundedBoxGeometry(w * 1.03, 0.4, d * 1.03, 3, 0.05), 0.97);
  g.computeBoundingBox(); g.userData.top = g.boundingBox.max.y; return g;
}

export class Keyboard {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group); this.keys = new Map(); this.time = 0; this.heatmap = null; this.hint = null; this.thump = 0; this.vThump = 0;
    this.lcd = document.createElement('canvas'); this.lcd.width = 1024; this.lcd.height = 128; this.lcdTex = new THREE.CanvasTexture(this.lcd); this.lcdTex.colorSpace = THREE.SRGBColorSpace; this.lcdTex.anisotropy = 4;
    this.white = new THREE.Color('#fff'); this.tmp = new THREE.Color();
  }
  setSkin(skin, accent) {
    const ac = new THREE.Color(accent); this.litInk = new THREE.Color(ac.r * 0.21 + ac.g * 0.72 + ac.b * 0.07 > 0.4 ? '#17131a' : '#fff');
    if (this.skin === skin) { this.accent = new THREE.Color(accent); return; }
    this.skin = skin; this.accent = new THREE.Color(accent); this.pulse = skin.pulse ? new THREE.Color(skin.pulse) : null;
    this.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map && o.material.map !== this.lcdTex) o.material.map.dispose(); o.material.dispose(); } });
    this.group.clear(); this.keys.clear();
    const body = new THREE.MeshStandardMaterial({ color: skin.body, roughness: Math.max(0.35, skin.rough), metalness: skin.metal ? 0.9 : 0.1 });
    const plate = new THREE.Mesh(taper(new RoundedBoxGeometry(12.5, 0.36, 5.0, 4, 0.16), 0.985), body); plate.position.set(-0.11, 0.17, 3.72); plate.receiveShadow = true; plate.castShadow = true; this.group.add(plate);
    this.glowMat = new THREE.MeshBasicMaterial({ color: '#000' }); // light spilling between the caps
    const well = new THREE.Mesh(new THREE.PlaneGeometry(11.95, 3.3), this.glowMat); well.rotation.x = -Math.PI / 2; well.position.set(-0.1, 0.356, 3.21); this.group.add(well);
    const geos = new Map(), geo = (w) => { if (!geos.has(w)) geos.set(w, capGeometry(skin.shape, w, 0.98)); return geos.get(w); };
    const legendTex = this.legends(skin);
    LAYOUT.forEach((l, i) => {
      const dark = skin.shape === 'piano' && l.r === 1, col = skin.caps ? skin.caps[(i + l.r) % skin.caps.length] : dark || (l.dead && skin.alt) ? skin.alt : skin.cap;
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: skin.rough, metalness: skin.metal || 0, transparent: !!skin.clear, opacity: skin.clear ? 0.82 : 1 });
      const cap = new THREE.Mesh(geo(l.w), mat); cap.castShadow = true; cap.receiveShadow = true;
      const pivot = new THREE.Group(); const y0 = 0.36 + (skin.shape === 'round' ? 0.34 : -cap.geometry.boundingBox.min.y + 0.04) + (skin.shape === 'sculpt' ? [0.1, 0.03, 0][l.r] : 0) + (dark ? 0.12 : 0);
      pivot.position.set(l.x, y0, l.z); pivot.add(cap);
      if (skin.ring) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 8, 36), new THREE.MeshStandardMaterial({ color: skin.ring, metalness: 1, roughness: 0.25 })); ring.rotation.x = Math.PI / 2; ring.scale.x = l.w / 0.98; ring.position.y = 0.3; pivot.add(ring); }
      const leg = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: legendTex.get(l.label || l.k), transparent: true, depthWrite: false, color: dark && skin.altLegend ? skin.altLegend : skin.legend, toneMapped: false }));
      leg.rotation.x = -Math.PI / 2; leg.position.y = cap.geometry.userData.top + 0.012; leg.renderOrder = 2; pivot.add(leg);
      this.group.add(pivot);
      this.keys.set(l.k, { ...l, pivot, cap, mat, leg, y0, base: new THREE.Color(col), legBase: leg.material.color.clone(), y: 0, v: 0, tx: 0, tz: 0, lit: 0, bad: 0, gone: 0, queue: [], squash: 0, vs: 0 });
    });
    // The spacebar is also the scoreboard.
    const sg = skin.shape === 'round' ? new RoundedBoxGeometry(6.4, 0.24, 0.72, 3, 0.12) : taper(new RoundedBoxGeometry(6.4, skin.shape === 'slab' ? 0.3 : 0.42, 0.86, 4, 0.1), 0.95); sg.computeBoundingBox();
    const sm = new THREE.MeshStandardMaterial({ color: skin.caps ? skin.body : skin.cap, roughness: skin.rough, metalness: skin.metal || 0 });
    const cap = new THREE.Mesh(sg, sm); cap.castShadow = true; cap.receiveShadow = true; const pivot = new THREE.Group(), y0 = 0.4 - sg.boundingBox.min.y; pivot.position.set(0, y0, 5.32); pivot.add(cap);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.6), new THREE.MeshBasicMaterial({ map: this.lcdTex, toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.y = sg.boundingBox.max.y + 0.012; pivot.add(scr); this.group.add(pivot);
    this.keys.set(' ', { k: ' ', x: 0, z: 5.32, r: 3, pivot, cap, mat: sm, y0, base: sm.color.clone(), y: 0, v: 0, tx: 0, tz: 0, lit: 0, bad: 0, gone: 0, queue: [], squash: 0, vs: 0 });
    this.caps = [...this.keys.values()].map(k => { k.cap.userData.key = k.k; return k.cap; });
    this.lcdKey = ''; const deep = this.group.scale.z; this.group.scale.z = 0; this.stretch((deep - 1) / 1.5); this.screen(...(this.lcdArgs || ['', '', '', 0]));
  }
  legends() {
    const m = new Map();
    for (const l of LAYOUT) { const t = l.label || l.k; if (m.has(t)) continue; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = FONT; x.fontStretch = 'expanded'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(t, 64, t === ',' || t === '.' ? 48 : 70); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; m.set(t, tx); }
    return m;
  }
  // left / word / right text on the spacebar; done = letters already typed.
  screen(left, word, right, done = 0) {
    this.lcdArgs = [left, word, right, done]; const key = left + '|' + word + '|' + right + done + this.accent?.getHexString(); if (key === this.lcdKey) return; this.lcdKey = key;
    const c = this.lcd, x = c.getContext('2d'); x.fillStyle = '#0b0a0d'; x.fillRect(0, 0, 1024, 128); x.textBaseline = 'middle'; x.fontStretch = 'expanded';
    x.font = '900 60px Archivo'; x.fillStyle = '#fff8ee'; x.textAlign = 'left'; x.fillText(left, 34, 68); x.textAlign = 'right'; x.fillText(right, 990, 68);
    x.textAlign = 'left'; const w = x.measureText(word).width, a = word.slice(0, done), ax = x.measureText(a).width; let p = 512 - w / 2;
    x.fillStyle = '#' + (this.accent?.getHexString() || 'ff3b14'); x.fillText(a, p, 68); x.fillStyle = '#fff8ee'; x.fillText(word.slice(done), p + ax, 68); this.lcdTex.needsUpdate = true;
  }
  pos(k, out = new THREE.Vector3()) { const q = this.keys.get(k) || this.keys.get(' '); return out.set(q.x, q.y0 + 0.4, q.z * this.group.scale.z + this.group.position.z); }
  press(ch, { good = true, power = 1 } = {}) {
    const k = this.keys.get(ch); if (!k) return;
    k.v -= 9; k.y = Math.min(k.y, -0.1); k.vs += 6 * (this.skin.squish || 1); if (good) k.lit = 1; else k.bad = 1;
    this.vThump -= 0.5 * power;
    for (const o of this.keys.values()) { if (o === k) continue; const dx = o.x - k.x, dz = o.z - k.z, d = Math.hypot(dx, dz); if (d < 4.6) o.queue.push({ t: d * 0.034, v: (good ? 1.7 : 0.7) * power * Math.exp(-d * 0.5), dx: dx / d, dz: dz / d }); }
  }
  slam(power = 1) { for (const o of this.keys.values()) o.queue.push({ t: Math.abs(o.x) * 0.018 + (o.z - 2) * 0.03, v: 2.6 * power, dx: 0, dz: 0.5 }); this.vThump -= 1.6 * power; }
  wave() { for (const o of this.keys.values()) { const t = (o.x + 6) * 0.045 + (o.z - 2) * 0.02; o.queue.push({ t, v: 5, dx: 0.6, dz: 0, lit: 1 }, { t: t + 0.55, v: 3, dx: -0.6, dz: 0, lit: 0.6 }); } } // show off the caps
  // Knock the keycap clean off; a fresh one drops back in. Returns a flying copy for the effects system.
  pop(ch) {
    const k = this.keys.get(ch); if (!k || k.gone > 0 || !k.leg) return null; const c = new THREE.Group(); const m = new THREE.Mesh(k.cap.geometry, k.mat.clone()); m.castShadow = true; m.material.emissive.copy(this.accent).multiplyScalar(0.7);
    const l = k.leg.clone(); c.add(m, l); c.position.copy(this.pos(ch)); k.gone = 0.55; return c;
  }
  stretch(t) { // deeper keys for portrait screens; the back row stays put behind the word
    const s = 1 + 1.5 * t; if (s === this.group.scale.z) return; this.group.scale.z = s; this.group.position.z = 1.6 * (1 - s); this.group.updateMatrixWorld(true);
    for (const k of this.keys.values()) if (k.leg) k.leg.scale.y = 1 / Math.pow(s, 0.75);
  }
  setHeatmap(m) { this.heatmap = m; }
  update(dt, heat) {
    this.time += dt; const d = Math.min(dt, 0.033), rgb = this.skin.rgb;
    this.vThump += (-this.thump * 420 - this.vThump * 22) * d; this.thump += this.vThump * d; this.group.position.y = this.thump * 0.28; this.group.rotation.x = this.thump * 0.03;
    const idle = this.skin.squish ? 13 : 24;
    for (const k of this.keys.values()) {
      for (let i = k.queue.length - 1; i >= 0; i--) { const q = k.queue[i]; if ((q.t -= dt) <= 0) { k.v += q.v; if (q.lit) k.lit = Math.max(k.lit, q.lit); k.tz += q.dx * q.v * 0.03; k.tx -= q.dz * q.v * 0.03; k.queue.splice(i, 1); } }
      k.v += (-k.y * 620 - k.v * idle) * d; k.y = Math.max(-0.2, k.y + k.v * d); k.vs += (-k.squash * 500 - k.vs * (this.skin.squish ? 9 : 20)) * d; k.squash += k.vs * d;
      k.tx *= Math.exp(-9 * dt); k.tz *= Math.exp(-9 * dt); k.lit *= Math.exp(-3.4 * dt); k.bad *= Math.exp(-6 * dt);
      let y = k.y0 + k.y, vis = true;
      if (k.gone > 0) { k.gone -= dt; if (k.gone > 0.2) vis = false; else { y += k.gone * 14; if (k.gone <= 0) { k.v = -3.5; k.gone = 0; } } }
      k.pivot.visible = vis; k.pivot.position.y = y; k.pivot.position.x = k.x + (k.bad > 0.05 ? Math.sin(this.time * 70) * k.bad * 0.07 : 0); k.pivot.rotation.set(k.tx, 0, k.tz);
      const s = THREE.MathUtils.clamp(k.squash * 0.35, -0.25, 0.3); k.pivot.scale.set(1 + s * 0.4, 1 - s, 1 + s * 0.4);
      const e = k.mat.emissive; e.setRGB(0, 0, 0);
      if (rgb) { this.tmp.setHSL((k.x * 0.045 + k.z * 0.03 - this.time * 0.16 + 10) % 1, 1, 0.5); e.copy(this.tmp).multiplyScalar(0.16 + k.lit * 0.9 + heat * 0.05); if (k.leg) k.leg.material.color.copy(k.legBase).lerp(this.tmp, 0.55); }
      if (this.pulse) { const run = Math.max(0, Math.sin(k.x * 0.55 + k.z * 0.8 - this.time * (3 + heat))); e.copy(this.pulse).multiplyScalar(0.07 + Math.pow(run, 14) * (0.5 + heat * 0.12)); } // current running through the caps
      const hinted = this.hint === k.k; if (hinted) { this.tmp.copy(this.accent).multiplyScalar(0.42 + 0.14 * Math.sin(this.time * 7)); e.add(this.tmp); }
      if (this.heatmap && this.heatmap[k.k]) { this.tmp.set('#ff1f1f').multiplyScalar(this.heatmap[k.k] * (0.7 + 0.3 * Math.sin(this.time * 4))); e.add(this.tmp); }
      if (k.lit > 0.01) { this.tmp.copy(this.pulse || this.accent).multiplyScalar(k.lit * 1.25); e.add(this.tmp); }
      if (k.bad > 0.01) { this.tmp.setRGB(0.55, 0.0, 0.02).multiplyScalar(k.bad); e.add(this.tmp); }
      if (k.leg && !rgb) k.leg.material.color.copy(k.legBase).lerp(this.litInk, Math.min(1, k.lit + (hinted ? 0.5 : 0))).multiplyScalar(this.skin.litLegend ? 1.35 : 1);
    }
    if (this.pulse) this.glowMat.color.copy(this.pulse).multiplyScalar(0.55 + 0.2 * Math.sin(this.time * 5) * Math.sin(this.time * 13) + heat * 0.12); else if (rgb) this.glowMat.color.setHSL((10 - this.time * 0.16) % 1, 1, 0.4); else this.glowMat.color.set(this.skin.body).multiplyScalar(0.3).lerp(this.accent, Math.min(1, heat * 0.2));
  }
}
