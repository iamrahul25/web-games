// Renderer, cameras, lights, balls and every visible reaction. Knows nothing about rules: main.js passes events in.
import * as T from './table.js';
import { THREE, tex } from './kit3d.js';
import { PALETTES, glow } from './art.js';
import { STARS } from './shells.js';
import { inks } from './patterns.js';
import { TableView } from './tableview.js';
import { Harbour } from './harbour.js';
import { Fireworks, Sparks } from './fireworks.js';

export const QUALITY = {
  low: { dpr: 1, ppi: 48, shadow: 0, dense: 0.5, cap: 2600, slots: 14 },
  medium: { dpr: 1.5, ppi: 64, shadow: 1024, dense: 0.85, cap: 4400, slots: 20 },
  high: { dpr: 2, ppi: 96, shadow: 2048, dense: 1.15, cap: 6000, slots: 24 },
};
const DEG = Math.PI / 180, ease = (t) => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export class Stage {
  constructor(canvas, level = 'medium') {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, 1, 1400);
    this.glow = tex(glow(), { aniso: 1 });
    this.hemi = new THREE.HemisphereLight('#93a9ee', '#d99a5e', 1); this.sun = new THREE.DirectionalLight('#ffe3b8', 2.3); this.sun.position.set(-15, 34, 16);
    Object.assign(this.sun.shadow.camera, { left: -24, right: 24, top: 26, bottom: -26, near: 5, far: 90 }); this.sun.shadow.bias = -0.0012; this.sun.shadow.normalBias = 0.05;
    this.flashes = [0, 1].map(() => { const l = new THREE.PointLight('#fff', 0, 0, 1); l.position.set(0, 16, -10); this.scene.add(l); return { l, k: 0, fade: 0.4 }; });
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.harbour = new Harbour(this.scene, this.glow);
    this.#barge(); this.#env(); this.#balls();
    this.risers = []; this.time = 0; this.dim = 1; this.dimTo = 1; this.shake = V(0, 0, 0); this.shakeV = V(0, 0, 0);
    this.view = 'title'; this.from = null; this.blend = 1; this.blendT = 0.6; this.inset = { top: 0, bottom: 0, side: 0 };
    this.motion = 1;
    this.setQuality(level);
  }

  setQuality(level) {
    const q = this.q = QUALITY[level]; this.level = level;
    this.r.shadowMap.enabled = !!q.shadow; this.sun.castShadow = !!q.shadow; this.r.shadowMap.autoUpdate = level === 'high'; this.still = null;
    for (const b of this.balls) b.m.castShadow = level === 'high';   // below high a ball has only its soft spot, so the shadow map can rest
    if (q.shadow) { this.sun.shadow.mapSize.set(q.shadow, q.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.fw?.dispose(); this.fw = new Fireworks(this.scene, q);
    this.sp?.dispose(); this.sp = new Sparks(this.scene, this.fw.px, level === 'low' ? 1400 : 2800);
    if (this.venue) this.setVenue(this.venue, true);
    if (this.w) this.resize(this.w, this.h, this.inset);
  }
  /** The phone took back the graphics memory: three.js sends everything again, except for what was drawn on the card itself. */
  restored() { this.#env(); this.still = null; }
  setVenue(id, force) {
    if (this.venue === id && !force) return;
    const P = PALETTES[id], old = this.table?.bulbShow.mode; this.venue = id; this.P = P;
    this.table?.dispose(); this.table = new TableView(P, { ppi: this.q.ppi, glowTex: this.glow, shadows: !!this.q.shadow }); this.scene.add(this.table.group); if (old) this.table.bulbShow.mode = old;
    this.harbour.setVenue(id, P); this.hemi.color.set(P.sky[1]).lerp(new THREE.Color('#ffffff'), 0.55);
    this.deck.material.color.set(P.wood).lerp(new THREE.Color('#2e2119'), 0.86);
  }

  #barge() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    for (let i = 0; i < 16; i++) { const v = 150 + ((i * 53) % 60); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, i * 32 + 30, 256, 3); g.fillRect((i * 97) % 256, i * 32, 2, 32); for (const x of [14, 240]) { g.beginPath(); g.arc(x, i * 32 + 15, 2.5, 0, 7); g.fill(); } }
    const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2);
    this.deck = new THREE.Mesh(new THREE.BoxGeometry(37, 3.2, 57), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); this.deck.position.set(0, -4.6, 0); this.deck.receiveShadow = true;
    // Racks of mortar tubes along both sides
    const n = 26, tubes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.72, 0.72, 3.4, 16, 1, true), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), n * 2), m = new THREE.Matrix4(), cs = ['#6d251d', '#7d5a24', '#22406b', '#75694f', '#1d4c40'];
    for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const j = s * n + i, x = (s ? 1 : -1) * (15.2 + (i % 2) * 1.75), z = -23 + Math.floor(i / 2) * 3.7 + (i % 2) * 0.5; m.makeRotationZ((s ? -1 : 1) * 0.16).setPosition(x, -1.5, z); tubes.setMatrixAt(j, m); tubes.setColorAt(j, new THREE.Color(cs[(i * 3 + s) % 5])); }
    this.tubes = tubes; this.scene.add(this.deck, tubes);
  }

  #env() {
    const s = new THREE.Scene(), b = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }), box = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); s.add(q); };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), b('#131c44', 1.2))); box(80, 1, 80, 0, -14, 0, b('#d9b069', 0.8));
    box(12, 0.5, 20, -4, 26, -4, b('#ffffff', 5)); for (const x of [-22, 22]) for (let z = -24; z <= 24; z += 6) box(1.6, 1.6, 1.6, x, 5, z, b('#ffc46a', 9)); box(40, 3, 1, 0, 6, -34, b('#ff8a4a', 2.5));
    const g = new THREE.PMREMGenerator(this.r); this.scene.environment = g.fromScene(s, 0.02).texture; this.scene.environmentIntensity = 0.55; g.dispose();
    s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  }

  // ---- balls ---------------------------------------------------------------------------------
  #balls() {
    const geo = new THREE.SphereGeometry(T.BALL_R, 36, 24); this.ballMat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1 });
    const sg = new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2); const shade = new THREE.MeshBasicMaterial({ map: this.glow, color: '#000', transparent: true, depthWrite: false, opacity: 0.62 }); this.halo = new THREE.SpriteMaterial({ map: this.glow, color: '#dfe8ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });   // a soft light round the ball, to keep it easy to follow
    this.balls = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(geo, this.ballMat), s = new THREE.Mesh(sg, shade); m.castShadow = true; const halo = new THREE.Sprite(this.halo); halo.scale.setScalar(3.1); m.add(halo); m.visible = s.visible = false; s.renderOrder = 1; this.scene.add(m, s); return { m, s }; });
    this.setBall('steel');
  }
  setBall(id) {
    const m = this.ballMat, c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); let map = null;
    Object.assign(m, { metalness: 1, roughness: 0.14, envMapIntensity: 3.2 }); m.color.set('#f2f5ff'); m.emissive.set('#565d6e'); m.map?.dispose(); m.emissiveMap = null; this.trail = new THREE.Color('#ffd9a0');
    const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, 256, 128); };
    if (id === 'brass') { m.color.set('#ffc24d'); m.emissive.set('#6a4708'); this.trail.set('#ffc24d'); }
    if (id === 'marble') { fill('#dff4f2'); for (let i = 0; i < 9; i++) { g.strokeStyle = ['#e2452f', '#2f6fd0', '#f4b13d'][i % 3]; g.lineWidth = 9; g.beginPath(); g.moveTo(-10, i * 30 - 60); g.bezierCurveTo(80, i * 30 - 10, 160, i * 30 - 110, 266, i * 30 - 40); g.stroke(); } map = 1; m.metalness = 0; m.roughness = 0.04; m.envMapIntensity = 1; this.trail.set('#8fe0ff'); }
    if (id === 'ember') { fill('#2a0d08'); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#ff7a2c' : '#ffd05a'; g.fillRect((i * 67) % 256, (i * 41) % 128, 6 + (i % 5) * 5, 3 + (i % 3) * 3); } map = 1; m.metalness = 0; m.roughness = 0.8; m.emissive.set('#fff'); this.trail.set('#ff7a2c'); }
    if (id === 'humbug') { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#241610' : '#fff4dc'; g.fillRect(i * 32, 0, 32, 128); } map = 1; m.metalness = 0; m.roughness = 0.12; m.envMapIntensity = 1; this.trail.set('#fff4dc'); }
    if (id === 'jade') { m.color.set('#3fe0a0'); m.emissive.set('#0c5a3a'); m.metalness = 0.35; m.roughness = 0.12; m.envMapIntensity = 1.6; this.trail.set('#5dffb0'); }
    if (id === 'moon') { fill('#e8e6d8'); for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#c9c6b4' : '#b7b3a0'; g.beginPath(); g.arc((i * 71) % 256, 14 + ((i * 47) % 100), 4 + (i % 6) * 2.4, 0, 7); g.fill(); } map = 1; m.metalness = 0; m.roughness = 0.9; m.emissive.set('#777'); this.trail.set('#dfe6ff'); }
    if (id === 'mirror') { for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) { const v = 130 + ((x * 37 + y * 91) % 125); g.fillStyle = `rgb(${v},${v},${Math.min(255, v + 14)})`; g.fillRect(x * 8, y * 8, 7, 7); } map = 1; m.roughness = 0.05; m.envMapIntensity = 3; this.trail.set('#ff9bf0'); }
    if (map) { map = tex(c); m.color.set('#fff'); } m.map = map; if (id === 'ember' || id === 'moon') m.emissiveMap = map; m.needsUpdate = true;
  }
  #syncBalls(show, dt) {
    const list = show.world.balls;
    this.balls.forEach((o, i) => {
      const b = list[i], on = !!b && !(b.held && !b.fly); o.m.visible = o.s.visible = on; if (!on) return;
      const p = this.table.toWorld(b.x, b.y, T.BALL_R + b.z); o.m.position.copy(p); o.s.position.set(p.x + 0.12, 0.03 + (b.rail ? 0.01 : 0), p.z - 0.1); const k = 1 + b.z * 0.16; o.s.scale.set(k, 1, k);
      const sp = Math.hypot(b.vx, b.vy); if (sp > 0.5 && !b.fly) { const ax = V(-b.vy, 0, -b.vx).normalize(); o.m.rotateOnWorldAxis(ax, (sp * dt) / T.BALL_R); }
      if (sp > 34 && Math.random() < dt * (sp - 20) * 1.1) this.sp.add(p.x + rnd(-0.2, 0.2), p.y, p.z + rnd(-0.2, 0.2), -b.vx * 0.06 + rnd(-1, 1), rnd(0, 2), b.vy * 0.06 + rnd(-1, 1), this.trail, { life: 0.45, size: 0.34, g: 9 });
      if (b.fly) this.sp.add(p.x, p.y, p.z, rnd(-2, 2), rnd(-2, 2), rnd(-2, 2), this.trail, { life: 0.4, size: 0.5, g: 9 });
    });
  }

  // ---- cameras -------------------------------------------------------------------------------
  resize(w, h, inset = this.inset) {
    this.w = w; this.h = h; this.inset = inset;
    const cap = Math.min(devicePixelRatio || 1, this.q.dpr) * (this.scale || 1); this.r.setPixelRatio(cap); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.tall = w / h < 0.8;
    this.#fit();
    this.#apply(this.pose(this.view));
  }
  // Closest view in which the whole table fits between the insets, sitting on the bottom edge.
  #fit() {
    const { w, h, inset } = this, a = w / h, tall = Math.min(1, Math.max(0, (1.1 - a) / 0.5)), pitch = (57 + tall * 15) * DEG, fov = 30 + tall * 8, c = new THREE.PerspectiveCamera(fov, a, 1, 500);
    const bottom = -1 + (2 * inset.bottom) / h, top = 1 - (2 * inset.top) / h, half = 1 - (2 * inset.side) / w, p = V(0, 0, 0);
    const put = (D, z) => { c.position.set(0, Math.sin(pitch) * D, z + Math.cos(pitch) * D); c.lookAt(0, 0, z); c.updateMatrixWorld(); }, ndc = (x, y, z) => p.set(x, y, z).project(c);
    const settle = (D) => { let lo = -40, hi = 60; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; put(D, m); if (ndc(0, 1.6, 22.4).y > bottom) hi = m; else lo = m; } put(D, (lo + hi) / 2); return (lo + hi) / 2; };
    let lo = 30, hi = 260, z = 0;
    for (let i = 0; i < 26; i++) { const D = (lo + hi) / 2; z = settle(D); const ok = ndc(12.6, 1.6, 22.4).x < half && ndc(0, 2.2, -22.6).y < top; if (ok) hi = D; else lo = D; }
    z = settle(hi); this.play = { pos: c.position.clone(), look: V(0, 0, z), fov };
    const f = this.tall ? 42 : 34, up = this.tall ? 11 : 9.5; this.skyFov = f; this.skyUp = up;
    const pos = V(0, 20, 66); this.skyPose = { pos, look: V(0, pos.y + Math.tan(up * DEG) * 100, pos.z - 100), fov: f };
    // The title looks across the barge to the town, leaving room for the words
    this.titlePose = this.tall ? { pos: V(-13, 25, 70), look: V(1.5, 21, -40), fov: 46 } : { pos: V(-27, 17, 55), look: V(-9 - a * 3.2, 17.5, -30), fov: 38 };
  }
  pose(v) { return v === 'play' ? this.play : v === 'sky' ? this.skyPose : this.titlePose; }
  look(view, time = 0.55) { if (view === this.view) return; this.from = { pos: this.cam.position.clone(), look: this.aim.clone(), fov: this.cam.fov }; this.view = view; this.blend = 0; this.blendT = this.motion ? time : 0.01; }
  #apply({ pos, look, fov }) { this.cam.position.copy(pos); this.aim = look.clone(); this.cam.fov = fov; this.cam.lookAt(look); this.cam.updateProjectionMatrix(); this.fw.px.value = (this.h * this.r.getPixelRatio()) / (2 * Math.tan((fov * DEG) / 2)); }
  #camera(dt) {
    const to = this.pose(this.view);
    if (this.blend < 1) { this.blend = Math.min(1, this.blend + dt / this.blendT); const k = ease(this.blend), f = this.from; this.#apply({ pos: f.pos.clone().lerp(to.pos, k), look: f.look.clone().lerp(to.look, k), fov: f.fov + (to.fov - f.fov) * k }); }
    else if (this.view !== 'play') { const t = this.time * 0.13, d = this.motion * (this.view === 'title' ? 1 : 0.5); this.#apply({ pos: to.pos.clone().add(V(Math.sin(t) * 2.4 * d, Math.sin(t * 1.7) * 0.7 * d, 0)), look: to.look.clone().add(V(Math.sin(t * 0.8) * 1.4 * d, 0, 0)), fov: to.fov }); }
    else this.#apply(to);
    // A spring for knocks and nudges
    this.shakeV.addScaledVector(this.shake, -420 * dt).multiplyScalar(Math.exp(-dt * 9)); this.shake.addScaledVector(this.shakeV, dt);
    this.cam.position.add(this.shake);
  }
  jolt(x, y, z = 0) { if (this.motion) { this.shakeV.x += x; this.shakeV.y += y; this.shakeV.z += z; } }

  // ---- fireworks -----------------------------------------------------------------------------
  flash(color, k, fade = 0.35, pos) { const f = this.flashes.reduce((a, b) => (b.k < a.k ? b : a)); f.l.color.copy(color); f.k = k; f.fade = fade; if (pos) f.l.position.copy(pos); else f.l.position.set(0, 16, -8); }
  // Where a shell bursts in the sky view, and how wide. `at` -1..1 spreads several across the frame.
  skySpot(cal, at = 0, lift = 0) {
    const dist = 178, half = Math.tan((this.skyFov * DEG) / 2) * dist, hw = half * Math.min(1.5, this.cam.aspect), y = 20 + Math.tan((this.skyUp + 1.6) * DEG) * dist + lift * half * 0.42, u = (cal - 3) / 9, R = this.tall ? hw * (0.62 + 0.36 * u) : Math.min(half, hw) * (0.4 + 0.42 * u);
    return { pos: V(at * Math.max(0, hw - R * 0.6), y, 66 - dist), R };
  }
  tableSpot(x, y, h, cal) { return { pos: this.table.toWorld(x, y, h), R: 3.6 + (cal - 3) * 0.85 }; }
  titleSpot(cal, at, lift) { const d = 190, a = this.titlePose, dir = a.look.clone().sub(a.pos).normalize(), half = Math.tan((a.fov * DEG) / 2) * d; const p = a.pos.clone().addScaledVector(dir, d); p.x += at * half * this.cam.aspect; p.y += half * (0.42 + lift * 0.25); return { pos: p, R: Math.min(half, half * this.cam.aspect) * (0.3 + 0.2 * ((cal - 3) / 9)) }; }
  rise(from, to, T, color, big) { this.risers.push({ from, to, t: 0, T, c: color, big }); }
  colorOf(shell) { const n = {}; for (const s of shell.stars) n[s] = (n[s] || 0) + 1; const k = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'white'; return new THREE.Color().setRGB(...inks[k]); }
  burst(shell, spot, { sky = true, dense = 1, size = 1, light = 1, flash = true } = {}) {
    const c = this.colorOf(shell), n = this.fw.burst(shell, spot.pos, spot.R, { dense, size: sky ? size : size * 1.5, speed: sky ? 1 : 1.35, flash }), k = light * Math.min(1.6, 0.55 + spot.R / (sky ? 34 : 9));
    this.flash(new THREE.Color('#fff').lerp(c, 0.72), sky ? 70 * k : 34 * k, sky ? 0.5 : 0.28, sky ? null : spot.pos);
    this.harbour.burst(spot.pos, c, sky ? 1.1 * k : 0.7 * k, sky ? 0.75 : 0.4);
    return n;
  }
  spark(x, y, h, color, n, v, o) { this.sp.spray(this.table.toWorld(x, y, h), color instanceof THREE.Color ? color : new THREE.Color(color), this.level === 'low' ? Math.ceil(n * 0.6) : n, v, o); }
  starColor(id) { return STARS[id].hex; }

  // ---- frame ---------------------------------------------------------------------------------
  frame(show, dt, pull) {
    this.time += dt;
    if (show) { this.table.sync(show, dt, this.time, pull); this.#syncBalls(show, dt);
      const w = show.world.spin.w; if (Math.abs(w) > 3) { const p = this.table.toWorld(1.1, 25.2, 2), n = Math.abs(w) * dt * (this.level === 'low' ? 1.6 : 3.4); for (let i = Math.random(); i < n; i++) { const a = Math.random() * 6.283, s = Math.sign(w); this.sp.add(p.x + Math.cos(a), p.y + Math.sin(a) * 0.86, p.z + Math.sin(a) * 0.5, -Math.sin(a) * 13 * s, Math.cos(a) * 11 * s, rnd(-2, 4), this.gold || (this.gold = new THREE.Color('#ffc04a')), { life: 0.5, size: 0.42, g: 22 }); } } }
    this.risers = this.risers.filter((r) => {
      r.t += dt; const u = Math.min(1, r.t / r.T), k = 1 - (1 - u) ** 2, p = r.from.clone().lerp(r.to, k), far = this.cam.position.distanceTo(p), s = 0.2 + far * 0.012 * r.big; p.x += Math.sin(r.t * 17) * far * 0.0022;
      for (let i = 0; i < 3; i++) this.sp.add(p.x, p.y, p.z, rnd(-1, 1) * far * 0.02, rnd(-1.5, 0) * far * 0.02, rnd(-1, 1) * far * 0.02, i ? (this.gold || (this.gold = new THREE.Color('#ffc04a'))) : r.c, { life: rnd(0.25, 0.7), size: s * rnd(0.5, 1.3), g: far * 0.02, drag: 2 });
      return u < 1;
    });
    this.fw.update(dt); this.sp.update(dt); this.harbour.update(dt, this.time);
    for (const f of this.flashes) { f.k *= Math.exp(-dt / f.fade); f.l.intensity = f.k < 0.05 ? 0 : f.k; }
    this.dim += (this.dimTo - this.dim) * (1 - Math.exp(-dt * 6)); this.hemi.intensity = 0.95 * this.dim; this.sun.intensity = 2 * this.dim;
    // Below high, shadows are redrawn only in the frames where something that casts one has moved
    if (this.level === 'medium') { const w = (show || {}).world, key = w ? w.flippers.map((f) => f.a.toFixed(2)).join() + this.table.targets.map((t) => t.down.toFixed(1)).join() + w.post.off + (pull || 0).toFixed(1) + this.table.bumpers.map((b) => b.hit.toFixed(1)).join() + this.venue : ''; if (key !== this.still) { this.still = key; this.r.shadowMap.needsUpdate = true; } }
    this.#camera(dt);
    this.r.render(this.scene, this.cam);
  }
}
