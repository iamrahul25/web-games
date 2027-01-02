import * as THREE from 'three';
import * as G from './glsl.js';
import { Paint } from './paint.js';
import { DEPTH } from './height.js';
import { PIGMENTS, mixLinear, SLOTS } from './pigments.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const STIR_SECONDS = 2.6; // paddle time in the paint; lifting in and out adds about a second
const LIFT = .46, TIP = 1.99 + LIFT, STREAMS = 6;

export class Scene {
  constructor(canvas) {
    const renderer = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = false;
    renderer.setClearColor(0xc6c7c8);
    const gl = renderer.getContext();
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('This browser cannot run the paint simulation.');
    this.small = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
    this.dprCap = 2;
    this.paint = new Paint(renderer, this.small ? 384 : 512);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(26, 1, .5, 60);
    this.tin = new THREE.Group(); this.scene.add(this.tin);
    this.time = 0; this.pose = 0; this.poseTo = 0; this.rackY = 0; this.volume = new Array(SLOTS).fill(0);
    this.capA = [0, 1, 2].map(() => new THREE.Vector4()); this.capB = [V3(), V3(), V3()]; this.capC = [V3(), V3(), V3()];
    this.u = {
      tS: { value: this.paint.s.texture }, tCol: { value: this.paint.col.texture }, uTin: { value: this.tin.position },
      uLevel: { value: 0 }, uWet: { value: 0 }, uCam: { value: V3() }, uEye: { value: V3() }, uTexel: { value: 1 / this.paint.size },
      uCapA: { value: this.capA }, uCapB: { value: this.capB }, uCapC: { value: this.capC }, uDip: { value: V3(.5, .5, .5) },
    };
    this.buildTin(); this.buildRack(); this.buildPaddle(); this.buildStreams();
    const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), this.mat(G.TIN_V, G.TABLE_F));
    table.position.y = -.03; this.scene.add(table);
    this.rect = { x: 0, y: 0, w: 1, h: 1 }; this.active = 1; this.slow = 0; this.wasActive = true;
    this.pouring = null; this.stirring = null; this.slide = null;
    this.setTubes([0, 1, 2, 3]);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.paint.keep(); });
    canvas.addEventListener('webglcontextrestored', () => { this.paint.restored(this.volume); this.wake(1); });
  }

  mat(vertexShader, fragmentShader, uniforms = {}, extra = {}) {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, ...extra });
    m.uniforms = { ...this.u, ...Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])) };
    return m;
  }
  prop(color, o = {}) {
    return this.mat(o.vs || G.TIN_V, G.PROP_F, { uColor: V3(...color), uMetal: o.metal ?? 0, uRough: o.rough ?? .4, uKind: o.kind ?? 0, uFillY: 0, uAlpha: 1, ...o.u }, { transparent: !!o.clear, depthWrite: !o.clear });
  }

  buildTin() {
    const pts = [[.99, -.03], [1.035, -.028], [1.052, -.012], [1.05, .02], [1.036, .045], [1.034, .07]];
    const bead = (y) => { for (let i = 0; i <= 8; i++) pts.push([1.034 + .012 * Math.sin(i / 8 * Math.PI), y + i / 8 * .045]); };
    bead(.075); pts.push([1.034, .13], [1.034, .5], [1.034, .84]); bead(.855); pts.push([1.034, .92], [1.036, .945]);
    for (let i = 0; i <= 18; i++) { const a = -Math.PI * .5 + i / 18 * Math.PI * 1.5; pts.push([1.036 + Math.cos(a) * .036, .985 + Math.sin(a) * .032]); }
    const shell = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 160);
    this.labelCanvas = document.createElement('canvas'); this.labelCanvas.width = 1536; this.labelCanvas.height = 448;
    this.label = new THREE.CanvasTexture(this.labelCanvas); this.label.colorSpace = THREE.SRGBColorSpace; this.label.anisotropy = 8;
    const wall = new THREE.CylinderGeometry(1, 1, .985, 160, 1, true); wall.translate(0, .4925, 0);
    this.tin.add(
      new THREE.Mesh(shell, this.mat(G.TIN_V, G.SHELL_F, { tLabel: this.label }, { side: THREE.DoubleSide })),
      new THREE.Mesh(wall, this.mat(G.TIN_V, G.WALL_F, {}, { side: THREE.BackSide })),
      new THREE.Mesh(new THREE.CircleGeometry(1, 128).rotateX(-Math.PI / 2), this.mat(G.TIN_V, G.FLOOR_F)),
    );
    // Polar mesh, denser than the simulation grid so mounds stay smooth.
    const rings = 90, seg = 180, pos = [0, 0, 0], idx = [];
    for (let r = 1; r <= rings; r++) for (let s = 0; s < seg; s++) { const a = s / seg * Math.PI * 2, d = r / rings * .9995; pos.push(Math.cos(a) * d, 0, Math.sin(a) * d); }
    for (let s = 0; s < seg; s++) idx.push(0, 1 + (s + 1) % seg, 1 + s);
    for (let r = 0; r < rings - 1; r++) for (let s = 0; s < seg; s++) { const a = 1 + r * seg + s, b = 1 + r * seg + (s + 1) % seg, c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, this.mat(G.PAINT_V, G.PAINT_F, {}, { transparent: true })); m.frustumCulled = false; m.renderOrder = 1;
    this.tin.add(m);
  }

  setLabel(title, sub, color) {
    const c = this.labelCanvas.getContext('2d'), { width: w, height: h } = this.labelCanvas;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f3f3f1'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill();
    c.fillStyle = color || '#1b1c1e'; c.fillRect(4, h - 92, w - 8, 62);
    c.fillStyle = '#17181a'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = '210px Shrikhand, serif'; c.fillText('Stirred', w / 2, 222);
    c.font = '600 54px "Onest Variable", sans-serif'; c.fillText(title, w / 2, 316);
    c.font = '500 34px "Onest Variable", sans-serif'; c.textAlign = 'left'; c.fillText('100 ml', 70, 84); c.textAlign = 'right'; c.fillText(sub, w - 70, 84);
    this.label.needsUpdate = true; this.wake();
  }

  buildRack() {
    this.rack = new THREE.Group(); this.scene.add(this.rack);
    const s = new THREE.Shape(), bar = (w, h, r) => { s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); };
    bar(1.02, .085, .05);
    const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelSize: .014, bevelThickness: .014, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 2.56, -.15);
    this.rack.add(new THREE.Mesh(g, this.prop([.74, .75, .77], { metal: 1, rough: .28 })));
    this.tubes = [];
  }
  setTubes(slots) {
    for (const t of this.tubes) { this.rack.remove(t.g); t.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
    const n = slots.length, gap = n > 5 ? .25 : n > 3 ? .33 : .42;
    this.tubes = slots.map((slot, i) => {
      const x = (i - (n - 1) / 2) * gap, r = n > 5 ? .105 : .125, col = mixLinear(PIGMENTS.map((_, p) => +(p === slot)));
      const g = new THREE.Group(); g.position.x = x; this.rack.add(g);
      const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); return m; };
      const steel = () => this.prop([.78, .78, .79], { metal: 1, rough: .16 });
      const cyl = (a, b, h, open) => new THREE.CylinderGeometry(a, b, h, 40, 1, open);
      const H = .52, glass = add(cyl(r, r, H, true), this.prop(col, { kind: 2, clear: true }), 2.65 + H / 2); glass.renderOrder = 3;
      add(cyl(r * .97, r * .97, .004), this.prop(col, { rough: .1 }), 2.65).name = 'top';
      add(cyl(r + .014, r + .014, .05), steel(), 2.675);
      add(cyl(r + .012, r + .012, .06), steel(), 2.65 + H + .03); add(cyl(r * .55, r * .8, .03), steel(), 2.65 + H + .074);
      const valve = new THREE.Group(); g.add(valve);
      const put = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; valve.add(m); };
      put(cyl(.05, .05, .26), steel(), 2.38); put(cyl(.082, .082, .12), this.prop(col, { rough: .2 }), 2.24); put(cyl(.052, .027, .1), steel(), 2.13); put(cyl(.027, .023, .09), steel(), 2.04);
      return { slot, g, x, r, H, glass, top: g.getObjectByName('top'), valve, press: 0, col: V3(...col), fill: 1 };
    });
    this.wake();
  }

  buildPaddle() {
    const w = .088, L = 2.7, s = new THREE.Shape(); s.moveTo(-w * .8, L); s.lineTo(-w, .12); s.quadraticCurveTo(-w, 0, 0, 0); s.quadraticCurveTo(w, 0, w, .12); s.lineTo(w * .8, L); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .022, bevelSize: .008, bevelThickness: .008, bevelSegments: 3, curveSegments: 14, steps: 1 }); g.translate(0, 0, -.011);
    this.paddle = new THREE.Mesh(g, this.prop([1, 1, 1], { kind: 1 })); this.paddle.visible = false; this.tin.add(this.paddle);
    this.tip = V3(.5, 1.6, .2); this.tipV = V3();
  }

  buildStreams() {
    const g = new THREE.CylinderGeometry(1, 1, 1, 20, 48, true);
    this.streams = Array.from({ length: STREAMS }, () => {
      const m = new THREE.Mesh(g, this.prop([1, 1, 1], { vs: G.STREAM_V, rough: .06, u: { uTop: 0, uBot: 0, uRad: .02, uTip: TIP, uTime: 0, uLand: 0, uCut: 0 } }));
      m.frustumCulled = false; m.visible = false; this.scene.add(m);
      return { m, live: false };
    });
  }

  wake(t = .4) { this.active = Math.max(this.active, t); }

  // ---- actions -------------------------------------------------------------------------------
  tube(slot) { return this.tubes.find((t) => t.slot === slot); }
  beginPour(slot) {
    const s = this.streams.find((q) => !q.live) || this.streams[0], t = this.tube(slot);
    Object.assign(s, { live: true, slot, emit: true, x: t.x, z: 0, top: TIP, bot: TIP, vt: 0, vb: .9, queue: 0, rate: 3, landed: false, rad: .02, age: 0 });
    s.m.material.uniforms.uColor.value.copy(t.col);
    this.pouring = s; this.wake();
  }
  pour(ml, rate) { const s = this.pouring; if (!s) return; s.queue += ml; s.rate = rate; }
  endPour() { if (this.pouring) { this.pouring.emit = false; this.pouring = null; } }
  get settled() { return !this.streams.some((s) => s.live); }

  startStir(onProgress, onDone) {
    this.paint.setMean(this.volume);
    const c = mixLinear(this.volume); this.stirring = { p: 0, t: 0, omega: 0, phase: 0, done: false, hand: null, onProgress, onDone, out: 0, amount: 0 };
    this.poseTo = 1; this.paddle.visible = true; this.tip.set(.95, 1.9, .5); this.tipV.set(0, 0, 0); this.finalColor = c; this.wake();
  }
  drag(px, py) { if (this.stirring && !this.stirring.done) this.stirring.hand = px === null ? null : this.toPaint(px, py); }
  toPaint(px, py) {
    const ndc = new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.camera);
    const p = V3(); ray.ray.intersectPlane(new THREE.Plane(V3(0, 1, 0), -this.u.uLevel.value), p); p.sub(this.tin.position);
    const r = Math.hypot(p.x, p.z), k = r > .84 ? .84 / r : 1; return V3(p.x * k, 0, p.z * k);
  }
  hitTube(px, py) {
    if (this.pose > .2) return null;
    let best = null, bd = 1e9; const p = V3(), q = V3();
    for (const t of this.tubes) {
      p.set(t.x, 2.0 + LIFT, 0).project(this.camera); q.set(t.x, 3.25 + LIFT, 0).project(this.camera);
      const X = (v) => (v.x + 1) / 2 * innerWidth, Y = (v) => (1 - v.y) / 2 * innerHeight;
      if (py > Y(p) + 24 || py < Y(q) - 14) continue;
      const d = Math.abs(px - (X(p) + X(q)) / 2); if (d < bd) { bd = d; best = t; }
    }
    const span = this.tubes.length > 1 ? Math.abs(this.tubes[1].x - this.tubes[0].x) : .4;
    p.set(0, 2.6 + LIFT, 0).project(this.camera); q.set(span, 2.6 + LIFT, 0).project(this.camera);
    return best && bd < (q.x - p.x) / 2 * innerWidth * .6 ? best.slot : null;
  }

  // Slides the used tin away and a clean one in; contents are swapped while out of sight.
  swap(volume, done, instant) {
    this.endPour(); this.streams.forEach((s) => { s.live = false; s.m.visible = false; });
    const load = () => { this.volume = volume.slice(); this.paint.reset(volume); this.tubes.forEach((t) => { t.fill = 1; }); this.poseTo = 0; this.level(); done?.(); };
    if (instant) { this.slide = null; this.tin.position.x = 0; load(); this.wake(); return; }
    this.slide = { t: 0, load, loaded: false }; this.wake();
  }
  level() { const ml = this.volume.reduce((a, b) => a + b, 0); this.levelTo = ml / 100 * DEPTH; this.u.uWet.value = ml > 0 ? 1 : 0; const c = mixLinear(this.volume); this.u.uDip.value.set(...c); }

  // ---- frame ---------------------------------------------------------------------------------
  resize(rect) {
    const dpr = Math.min((devicePixelRatio || 1) * 1.6, this.dprCap); // supersample: polished steel sparkles otherwise
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(innerWidth, innerHeight, false);
    this.rect = rect; this.fit = null; this.wake();
  }
  // Smallest camera distance at which the subject fills the free part of the screen.
  frame(elev, points, look) {
    const { rect } = this, cam = this.camera, f = Math.tan(cam.fov * Math.PI / 360), H = innerHeight;
    const dir = V3(0, Math.sin(elev), Math.cos(elev)), right = V3(1, 0, 0), up = V3(0, Math.cos(elev), -Math.sin(elev));
    let lo = 2, hi = 40, box;
    for (let i = 0; i < 26; i++) {
      const d = (lo + hi) / 2; box = [1e9, -1e9, 1e9, -1e9];
      for (const p of points) { const q = p.clone().sub(look), z = d - q.dot(dir), k = H / 2 / f / z, x = q.dot(right) * k, y = q.dot(up) * k; box = [Math.min(box[0], x), Math.max(box[1], x), Math.min(box[2], y), Math.max(box[3], y)]; }
      if (box[1] - box[0] > rect.w || box[3] - box[2] > rect.h) lo = d; else hi = d;
    }
    // Shift so the subject's box is centered in the free area.
    return { elev, d: hi, look, ox: innerWidth / 2 - (rect.x + rect.w / 2) + (box[0] + box[1]) / 2, oy: innerHeight / 2 - (rect.y + rect.h / 2) - (box[2] + box[3]) / 2 };
  }
  place() {
    if (!this.fit) {
      const ring = (r, y) => Array.from({ length: 16 }, (_, i) => V3(Math.cos(i / 8 * Math.PI) * r, y, Math.sin(i / 8 * Math.PI) * r));
      this.fit = [
        this.frame(.9, [...ring(1.09, -.03), ...ring(1.09, 1), V3(-1.05, 2.5 + LIFT, .1), V3(1.05, 2.5 + LIFT, .1), V3(0, 3.25 + LIFT, -.1)], V3(0, 1, 0)),
        this.frame(1.3, [...ring(1.2, 0), ...ring(1.2, 1)], V3(0, .5, 0)),
      ];
    }
    const [a, b] = this.fit, k = this.pose * this.pose * (3 - 2 * this.pose), m = (x, y) => x + (y - x) * k, cam = this.camera;
    const e = m(a.elev, b.elev), d = m(a.d, b.d), look = a.look.clone().lerp(b.look, k);
    cam.position.set(look.x, look.y + Math.sin(e) * d, look.z + Math.cos(e) * d); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.aspect = innerWidth / innerHeight;
    cam.setViewOffset(innerWidth, innerHeight, m(a.ox, b.ox), m(a.oy, b.oy), innerWidth, innerHeight); cam.updateMatrixWorld();
    this.u.uEye.value.copy(cam.position); this.u.uCam.value.copy(cam.position).sub(this.tin.position);
  }

  stirStep(dt) {
    const s = this.stirring, target = V3(), lv = this.u.uLevel.value;
    s.t += dt;
    if (!s.done) {
      if (this.pose < .6 && s.t < .6) target.set(.95, 1.7, .5);
      else if (s.hand) target.set(s.hand.x, .03, s.hand.z);
      else { s.phase += dt; const a = s.phase * 13.5 + .6, r = .47 + .3 * Math.sin(s.phase * 4.2 - .6); target.set(Math.cos(a) * r, .03, Math.sin(a) * r); }
    } else target.set(1.5, 2.8, .9);
    const k = s.done ? 8 : 26, before = this.tip.clone();
    this.tip.lerp(target, 1 - Math.exp(-k * dt));
    const step = this.tip.clone().sub(before), max = 9 * dt; if (!s.done && step.length() > max) { step.setLength(max); this.tip.copy(before).add(step); }
    this.tipV.copy(step).divideScalar(dt);
    const down = clamp((lv + .12 - this.tip.y) / .1, 0, 1); s.amount = s.done ? damp(s.amount, 0, 4, dt) : down;
    const speed = Math.hypot(this.tipV.x, this.tipV.z), torque = this.tip.x * this.tipV.z - this.tip.z * this.tipV.x;
    s.omega = damp(s.omega, s.done ? 0 : clamp(torque * 1.2, -5, 5) * down, s.done ? 3 : 2.6, dt);
    this.paint.stick.set(this.tip.x, this.tip.z, this.tipV.x, this.tipV.z);
    if (!s.done && down > .5) { s.p = Math.min(1, s.p + dt / STIR_SECONDS); s.onProgress?.(s.p, speed); }
    const q = clamp((s.p - .2) / .8, 0, 1); s.relax = s.done ? 22 : 9 * clamp((s.p - .62) / .38, 0, 1) ** 2; s.blend = .22 * q ** 3;
    if (!s.done && s.p >= 1) { s.done = true; s.out = 0; }
    if (s.done) { s.out += dt; if (s.out > .2) this.poseTo = 0; if (s.out > .75) { this.stirring = null; this.paddle.visible = false; this.paint.stick.set(9, 9, 0, 0); s.onDone?.(); } }
    // The far end follows a hand off to the lower right; the blade turns to push the paint.
    const hand = V3(this.tip.x * .4 + 1.15, this.tip.y + 2.2, this.tip.z * .4 + .95), dir = hand.sub(this.tip).normalize();
    this.face = this.face || V3(1, 0, 0); if (speed > .2) this.face.lerp(V3(this.tipV.x, 0, this.tipV.z).normalize(), 1 - Math.exp(-3 * dt));
    const z = this.face.clone().addScaledVector(dir, -this.face.dot(dir)).normalize(), x = dir.clone().cross(z).normalize();
    this.paddle.position.copy(this.tip); this.paddle.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, z));
    const end = this.tip.clone().addScaledVector(dir, 2.6); this.capA[2].set(this.tip.x, this.tip.y, this.tip.z, .06); this.capB[2].copy(end); this.capC[2].set(.5, .36, .22);
    return s;
  }

  update(dt) {
    if (document.hidden || this.renderer.getContext().isContextLost()) return false; // the paint stays as keep() read it
    this.time += dt;
    const pouringNow = this.streams.some((s) => s.live), busy = pouringNow || this.stirring || this.slide || this.pose !== this.poseTo;
    if (busy) this.wake();
    this.active -= dt;
    if (this.active <= 0) return false;

    if (this.slide) {
      const s = this.slide; s.t += dt; const half = .38, k = s.t < half ? (s.t / half) ** 2 * -1 : (1 - Math.min(1, (s.t - half) / (half * 1.4))) ** 3, far = 5.5;
      if (s.t >= half && !s.loaded) { s.loaded = true; s.load(); }
      this.tin.position.x = k * far; if (s.t > half * 2.4) { this.slide = null; this.tin.position.x = 0; }
    }
    const d = this.poseTo - this.pose; this.pose = Math.abs(d) < .001 ? this.poseTo : this.pose + Math.sign(d) * Math.min(Math.abs(d), dt * 1.9);
    this.rackY = this.pose * this.pose * 4.5; this.rack.position.y = LIFT + this.rackY; this.rack.visible = this.pose < .98;
    this.u.uLevel.value = damp(this.u.uLevel.value, this.levelTo || 0, 5, dt);

    const sources = []; let c = 0;
    for (const s of this.streams) {
      if (!s.live) continue;
      s.age += dt; const g = 11, t = this.tube(s.slot), u = s.m.material.uniforms;
      const surf = this.paint.field.at(s.x, s.z);
      if (!s.landed) { s.vb += g * dt; s.bot -= s.vb * dt; if (s.bot <= surf + .01) s.landed = true; }
      if (s.landed) s.bot = surf - .004;
      if (!s.emit) { s.vt += g * dt; s.top -= s.vt * dt; }
      s.rad = damp(s.rad, .011 + .0072 * Math.sqrt(s.rate), 8, dt);
      if (s.landed && s.queue > 0) {
        const ml = Math.min(s.queue, Math.max(s.rate, s.queue / .16) * dt); s.queue -= ml;
        const w = .012; sources.push({ x: s.x + Math.sin(this.time * 7) * w, z: s.z + Math.cos(this.time * 6) * w, radius: .045 + s.rad * .9, ml, slot: s.slot });
      }
      const gone = !s.emit && s.top <= s.bot + .02;
      if (gone && s.queue <= 0) { s.live = false; }
      s.m.visible = s.live && !gone; s.m.position.set(s.x, 0, s.z);
      u.uTop.value = s.top; u.uBot.value = Math.min(s.bot, s.top); u.uRad.value = s.rad; u.uTime.value = this.time; u.uLand.value = s.landed ? 1 : 0; u.uCut.value = s.emit ? 0 : 1;
      if (c < 2 && s.m.visible && s.bot < 1.3) { this.capA[c].set(s.x, s.bot, s.z, s.rad * .7); this.capB[c].set(s.x, s.top, s.z); this.capC[c].copy(t ? t.col : this.capC[c]).multiplyScalar(.7); c++; }
      if (t) t.fill = Math.max(.12, t.fill - (s.emit ? s.rate * dt / 130 : 0));
    }
    for (; c < 2; c++) this.capA[c].w = 0;
    this.capA[2].w = 0;
    for (const t of this.tubes) {
      t.press = damp(t.press, this.pouring?.slot === t.slot ? 1 : 0, 16, dt); t.valve.position.y = -.045 * t.press;
      const y = -t.H / 2 + .05 + t.fill * (t.H - .12); t.glass.material.uniforms.uFillY.value = y; t.top.position.y = 2.65 + t.H / 2 + y;
    }

    // Fluid
    let stir = null;
    const n = Math.min(this.stirring ? 5 : 3, Math.ceil(dt * (this.stirring ? 170 : 45))); // short steps even when frames are long
    if (this.stirring || sources.length || this.paint.field.motion > .0012 || this.after > 0) {
      this.after = this.stirring || sources.length ? .8 : (this.after || 0) - dt; this.wake();
      for (let i = 0; i < n; i++) {
        if (this.stirring) { const s = this.stirStep(dt / n); stir = this.stirring && { omega: s.omega, relax: s.relax, blend: s.blend, amount: s.amount }; }
        this.paint.step(dt / n, sources.map((q) => ({ ...q, ml: q.ml / n })), stir, this.time);
      }
      this.paint.color();
    }
    this.place();
    this.renderer.render(this.scene, this.camera);
    return true;
  }

  // Drops resolution if a device cannot keep up.
  tune(ms) {
    this.slow = damp(this.slow, ms > 24 ? 1 : 0, .8, ms / 1000);
    if (this.slow > .8 && this.dprCap > 1) { this.dprCap = Math.max(1, this.dprCap - .5); this.slow = 0; this.resize(this.rect); }
  }
}
