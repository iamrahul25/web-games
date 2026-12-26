// Renderer, camera, light, sky, water, dust, the black frame and the jagged iris.
import * as THREE from 'three';
import { LOOK, applyLook, veil, rng } from './facet.js';
import { framePolys } from './scenery.js';
import { WORLDS } from './palette.js';
import { H } from './stone.js';

const ELEV = 0.63;
export const D = new THREE.Vector3(Math.cos(ELEV) * Math.SQRT1_2, Math.sin(ELEV), Math.cos(ELEV) * Math.SQRT1_2);
export const RIGHT = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2);
export const UP = new THREE.Vector3().crossVectors(D, RIGHT).normalize();

export class Stage {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.autoClear = false;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(14, 1, 1, 220);
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0009; this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: LOOK, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: 'varying vec2 v; uniform vec3 uSkyTop, uSkyBot; uniform float uDark; void main(){ gl_FragColor = vec4(mix(uSkyBot, uSkyTop, smoothstep(0.05, 0.95, v.y)) * (1.0 - uDark), 1.0); }' }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    this.front = new THREE.Scene(); this.fcam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    this.black = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, depthTest: false });
    this.frame = new THREE.Group(); this.front.add(this.frame);
    const n = 26, ig = new THREE.BufferGeometry(); this.iris = { n, open: 1, want: 1, speed: 1.6, r: Array.from({ length: n }, (_, i) => 0.78 + ((i * 7919) % 13) / 13 * 0.44), c: [0, 0] };
    ig.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 18), 3));
    this.iris.mesh = new THREE.Mesh(ig, this.black); this.iris.mesh.frustumCulled = false; this.iris.mesh.renderOrder = 5; this.front.add(this.iris.mesh);
    this.target = new THREE.Vector3(); this.look = new THREE.Vector3(); this.zoom = 1; this.zoomTo = 1; this.dist = 40; this.fit = null; this.shake = 0; this.drift = new THREE.Vector2();
    this.pane = { x: 0, w: 1 }; this.paneTo = { x: 0, w: 1 }; // where on the screen the board sits: shift and share of the width
    this.world = 'landing'; this.time = 0; this.extra = new THREE.Group(); this.scene.add(this.extra); this.quality = 2;
    this.resize();
  }
  setQuality(q) { this.quality = q; const s = [1024, 1536, 2048][q]; if (this.sun.shadow.mapSize.x !== s) { this.sun.shadow.mapSize.set(s, s); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][this.quality]);
    this.w = w; this.h = h; this.aspect = w / h;
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false);
    LOOK.uRes.value.set(w * dpr, h * dpr);
    this.cam.aspect = this.aspect; this.cam.updateProjectionMatrix();
    this.fcam.left = -this.aspect; this.fcam.right = this.aspect; this.fcam.updateProjectionMatrix();
    this.buildFrame(); this.refit();
  }
  setWorld(key) { this.world = key; applyLook(WORLDS[key]); this.buildFrame(); this.buildAir(); }
  buildFrame() {
    for (const m of [...this.frame.children]) { this.frame.remove(m); m.geometry.dispose(); }
    for (const p of framePolys(this.world, this.aspect, this.world.length * 13)) {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)))), this.black);
      m.frustumCulled = false; this.frame.add(m);
    }
  }
  // points the camera has to keep in view: [Vector3...]
  frameBoard(pts) {
    let a = [Infinity, -Infinity, Infinity, -Infinity];
    const mid = new THREE.Vector3(); const box = new THREE.Box3().setFromPoints(pts); box.getCenter(mid);
    for (const p of pts) { const q = p.clone().sub(mid), x = q.dot(RIGHT), y = q.dot(UP); a = [Math.min(a[0], x), Math.max(a[1], x), Math.min(a[2], y), Math.max(a[3], y)]; }
    this.fit = { mid, w: a[1] - a[0], h: a[3] - a[2], ox: (a[0] + a[1]) / 2, oy: (a[2] + a[3]) / 2, size: Math.max(a[1] - a[0], a[3] - a[2]) / 2 };
    this.look.copy(mid).addScaledVector(RIGHT, this.fit.ox).addScaledVector(UP, this.fit.oy);
    const s = box.getSize(new THREE.Vector3()).length() / 2 + 4.5, c = this.sun.shadow.camera;
    this.sun.position.copy(mid).addScaledVector(LOOK.uSun.value, 24); this.sun.target.position.copy(mid);
    c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 2; c.far = 52; c.updateProjectionMatrix();
    this.refit(); this.target.copy(this.look); this.buildAir();
  }
  refit() {
    if (!this.fit) return;
    const small = this.h < 460, t = Math.tan((this.cam.fov * Math.PI) / 360);
    const H2 = this.fit.h / 2 / (small ? 0.76 : 0.72), W2 = this.fit.w / 2 / (small ? 0.74 : 0.76);
    this.dist = Math.max(H2 / (0.55 + 0.45 * Math.min(1, this.pane.w * 1.3)), W2 / (this.aspect * this.pane.w), 2.9) / t;
    const x = Math.round(-this.pane.x * this.w);
    if (x) this.cam.setViewOffset(this.w, this.h, x, 0, this.w, this.h); else this.cam.clearViewOffset();
  }
  buildAir() {
    for (const m of [...this.extra.children]) { this.extra.remove(m); m.geometry.dispose(); m.material.dispose(); }
    const W = WORLDS[this.world], R = rng(this.world.length + 5), S = this.fit ? Math.max(5, this.fit.size * 1.5) : 6;
    this.shafts = [];
    for (let i = 0; i < 5; i++) {
      const g = new THREE.BufferGeometry(), x = -S * 1.1 + i * S * 0.42 + R() * 1.2, w = 0.5 + R() * 1.3, d = (R() - 0.65) * S;
      const P = (a, b) => this.look.clone().addScaledVector(RIGHT, a).addScaledVector(UP, b).addScaledVector(D, d).toArray();
      const y = S * 1.6, k = 0.62;
      g.setAttribute('position', new THREE.Float32BufferAttribute([...P(x, y), ...P(x + w * 0.7, y), ...P(x + w * 1.3 + y * 2 * k, -y), ...P(x, y), ...P(x + w * 1.3 + y * 2 * k, -y), ...P(x + y * 2 * k - w * 0.4, -y)], 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0], 3));
      const m = new THREE.Mesh(g, veil(W.shaft, W.shaftA, { add: true })); m.material.vertexColors = true; m.renderOrder = 8; m.userData = { a: W.shaftA * (0.5 + R() * 0.8), ph: R() * 6 };
      this.shafts.push(m); this.extra.add(m);
    }
    const n = 70, p = new Float32Array(n * 3); this.motes = [];
    for (let i = 0; i < n; i++) { const q = [(R() - 0.5) * S * 3.4, (R() - 0.5) * S * 2.4, (R() - 0.5) * S * 2, R() * 6]; this.motes.push(q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(...W.mote), size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0.6, depthWrite: false })); this.dust.frustumCulled = false; this.extra.add(this.dust);
  }
  setIris(open, speed = 1.6) { this.iris.want = open; this.iris.speed = speed; }
  irisAt(world) { if (!world) { this.iris.c = [0, 0]; return; } const v = world.clone().project(this.cam); this.iris.c = [Math.max(-0.7, Math.min(0.7, v.x)) * this.aspect, Math.max(-0.6, Math.min(0.6, v.y))]; }
  toScreen(v) { const q = v.clone().project(this.cam); return [(q.x * 0.5 + 0.5) * this.w, (-q.y * 0.5 + 0.5) * this.h]; }
  setPane(x, w, now) { this.paneTo = { x, w }; if (now) { this.pane = { x, w }; this.refit(); } }
  update(dt, follow) {
    const P = this.pane, Q = this.paneTo;
    if (P.x !== Q.x || P.w !== Q.w) { const k = 1 - Math.exp(-dt * 5); P.x += (Q.x - P.x) * k; P.w += (Q.w - P.w) * k; if (Math.abs(P.x - Q.x) + Math.abs(P.w - Q.w) < 0.002) { P.x = Q.x; P.w = Q.w; } this.refit(); }
    this.time += dt; LOOK.uTime.value = this.time;
    const e = 1 - Math.exp(-dt * 2.6);
    this.zoom += (this.zoomTo - this.zoom) * (1 - Math.exp(-dt * 1.9));
    if (follow && this.fit) { const v = follow.clone().sub(this.look), k = 0.13; this.target.lerp(this.look.clone().addScaledVector(RIGHT, v.dot(RIGHT) * k).addScaledVector(UP, v.dot(UP) * k), e); }
    this.shake = Math.max(0, this.shake - dt * 1.8);
    const s = this.shake * this.shake * 0.22, sx = Math.sin(this.time * 47) * s, sy = Math.sin(this.time * 61) * s;
    this.cam.position.copy(this.target).addScaledVector(D, this.dist * this.zoom).addScaledVector(RIGHT, sx).addScaledVector(UP, sy);
    this.cam.up.set(0, 1, 0); this.cam.lookAt(this.target.x + RIGHT.x * sx, this.target.y + UP.y * sy, this.target.z + RIGHT.z * sx);
    this.cam.near = Math.max(1, this.dist * this.zoom - 34); this.cam.far = this.dist * this.zoom + 60; this.cam.updateProjectionMatrix();
    const off = this.fit ? this.target.clone().sub(this.look) : null;
    this.frame.position.set(off ? -off.dot(RIGHT) * 0.07 : 0, off ? -off.dot(UP) * 0.07 : 0, 0); this.frame.scale.setScalar(1.03 + (1 - this.zoom) * 0.35);
    for (const m of this.shafts || []) m.material.opacity = m.userData.a * (0.7 + 0.3 * Math.sin(this.time * 0.35 + m.userData.ph));
    if (this.dust) { const a = this.dust.geometry.attributes.position; this.motes.forEach((q, i) => { const t = this.time * 0.16 + q[3]; const x = q[0] + Math.sin(t) * 0.9 + this.time * 0.05 % 1, y = q[1] + Math.cos(t * 1.3) * 0.5, z = q[2]; a.setXYZ(i, this.look.x + RIGHT.x * x + UP.x * y + D.x * z, this.look.y + UP.y * y + D.y * z, this.look.z + RIGHT.z * x + UP.z * y + D.z * z); }); a.needsUpdate = true; }
    const I = this.iris, d = I.want - I.open; I.open += Math.sign(d) * Math.min(Math.abs(d), dt * I.speed);
    I.mesh.visible = I.open < 0.999;
    if (I.mesh.visible) {
      const a = I.mesh.geometry.attributes.position, R = Math.hypot(this.aspect, 1) * 2.1, k = I.open * I.open * R; let j = 0;
      for (let i = 0; i < I.n; i++) { const i2 = (i + 1) % I.n, t0 = (i / I.n) * 6.2832, t1 = (i2 / I.n) * 6.2832, r0 = k * I.r[i], r1 = k * I.r[i2], F = 9; const q = [[r0, t0], [r1, t1], [F, t1], [r0, t0], [F, t1], [F, t0]]; for (const [r, t] of q) a.setXYZ(j++, I.c[0] + Math.cos(t) * r, I.c[1] + Math.sin(t) * r, 0); }
      a.needsUpdate = true;
    }
  }
  render() { this.r.clear(); this.r.render(this.scene, this.cam); this.r.clearDepth(); this.r.render(this.front, this.fcam); }
}

// low-poly water: triangles that catch the light one by one
export function waterMaterial(W) {
  return new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    uniforms: { ...LOOK, uCol: { value: new THREE.Vector3(...W.water) }, uMid: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w; uniform vec3 uCol, uSkyTop, uSkyBot; uniform vec2 uMid, uRes; uniform float uTime, uDark;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    void main(){
      vec2 p = w.xz * 1.15 + vec2(sin(w.z * 0.7 + uTime * 0.35), cos(w.x * 0.6 + uTime * 0.3)) * 0.14;
      p = vec2(p.x + p.y * 0.35, p.y); vec2 i = floor(p), f = fract(p); float t = step(1.0, f.x + f.y);
      float h = hash(i + t * 17.0), g = sin(h * 6.283 + uTime * 0.7);
      vec3 c = uCol * (0.93 + 0.055 * g) + uCol * 0.5 * smoothstep(0.965, 1.0, g);
      float back = dot(uMid - w.xz, vec2(0.7071)); vec3 sky = mix(uSkyBot, uSkyTop, smoothstep(0.05, 0.95, gl_FragCoord.y / uRes.y));
      float d = length(w.xz - uMid); c = mix(c, sky, smoothstep(0.0, 11.0, back) * 0.96); c = mix(c, sky, smoothstep(5.0, 13.0, d) * 0.9);
      gl_FragColor = vec4(c * (1.0 - uDark), 0.8);
    }`,
  });
}
