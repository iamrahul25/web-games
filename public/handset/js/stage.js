// Everything the games share for drawing: renderer, lights, simple shapes, bursts, and the handset mascot.
import * as THREE from '../vendor/three.min.js';
export { THREE };
export const C = { teal: '#0d5257', deep: '#083a3e', tomato: '#e8442a', mustard: '#f4b32e', pink: '#f59db4', sky: '#37a9dc', ivory: '#fff1d6', ink: '#23122b', wood: '#d9924e', plum: '#5b2148' };
const mats = new Map();
export function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mats.has(k)) { const m = new THREE.MeshStandardMaterial({ color, roughness: .42, metalness: 0, ...o }); m.userData.shared = true; mats.set(k, m); } return mats.get(k); }
export const glow = (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...o });
export function mesh(geo, m, { at = [0, 0, 0], turn = [0, 0, 0], cast = true, take = true, parent } = {}) { const x = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); x.position.set(...at); x.rotation.set(...turn); x.castShadow = cast; x.receiveShadow = take; parent?.add(x); return x; }
/** Box with rounded upright edges and a small bevel, lying with its centre at the origin. */
export function rbox(w, h, d, r = .04, bevel = Math.min(r, h / 2, .03)) { const s = new THREE.Shape(), x = w / 2 - bevel, z = d / 2 - bevel, q = Math.max(.001, Math.min(r, x, z)); s.moveTo(-x + q, -z).lineTo(x - q, -z).quadraticCurveTo(x, -z, x, -z + q).lineTo(x, z - q).quadraticCurveTo(x, z, x - q, z).lineTo(-x + q, z).quadraticCurveTo(-x, z, -x, z - q).lineTo(-x, -z + q).quadraticCurveTo(-x, -z, -x + q, -z); const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(h - 2 * bevel) / 2); g.rotateX(-Math.PI / 2); return g; }
export const cyl = (r, h, r2 = r, n = 40) => new THREE.CylinderGeometry(r, r2, h, n), ball = (r, n = 32) => new THREE.SphereGeometry(r, n, n / 2);
export function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 1, .05, 200); this.eye = { at: new THREE.Vector3(0, 2, 5), look: new THREE.Vector3(), fov: 40 }; this.goal = null; this.look = new THREE.Vector3(); this.shaking = 0; this.bits = []; this.slow = 0;
    this.hemi = new THREE.HemisphereLight('#fff4e0', '#5a3550', 1.1); this.sun = new THREE.DirectionalLight('#fff0d8', 2.3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .02; this.scene.add(this.hemi, this.sun, this.sun.target); this.scene.environment = this.studio();
    // Lit once into the graphics memory, so again when a phone took that back.
    canvas.addEventListener('webglcontextrestored', () => { this.scene.environment = this.studio(); this.r.shadowMap.needsUpdate = true; });
    new ResizeObserver(() => this.size()).observe(canvas.parentElement); this.size(); this.root = null;
  }
  studio() { // a few soft boxes to reflect, so plastic looks like plastic
    const s = new THREE.Scene(), box = (w, h, p, c, v) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(v) })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }; s.background = new THREE.Color('#6a5560'); box(9, 5, [0, 9, 1], '#fff6e6', 5); box(5, 5, [-9, 3, 4], '#ffd9b0', 2); box(5, 5, [9, 3, 2], '#bfe4e4', 1.6); box(12, 3, [0, 1, 10], '#fff', 1);
    const g = new THREE.PMREMGenerator(this.r), t = g.fromScene(s, .04).texture; g.dispose(); return t;
  }
  size() { const p = this.r.domElement.parentElement, w = p.clientWidth || 1, h = p.clientHeight || 1; this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.onsize?.(); }
  /** Starts a clean set. light: where the sun is and how wide its shadow must reach. */
  set({ bg = C.teal, light = [3, 7, 4], reach = 4, sun = 2.3, hemi = 1.1, env = .55, fog, far = 40, still = false } = {}) { this.clear(); this.root = new THREE.Group(); this.scene.add(this.root); this.scene.background = new THREE.Color(bg); this.scene.fog = fog ? new THREE.Fog(bg, ...fog) : null; this.scene.environmentIntensity = env; this.sun.intensity = sun; this.hemi.intensity = hemi; this.sun.position.set(...light); this.sun.target.position.set(0, 0, 0); const c = this.sun.shadow.camera; c.left = c.bottom = -reach; c.right = c.top = reach; c.near = .5; c.far = far; c.updateProjectionMatrix(); this.r.shadowMap.autoUpdate = !still; this.r.shadowMap.needsUpdate = true; return this.root; }
  clear() { if (!this.root) return; this.scene.remove(this.root); this.root.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m && !m.userData.shared) { m.map?.dispose(); m.dispose(); } }); this.root = null; this.bits = []; this.panes = null; this.r.shadowMap.autoUpdate = true; this.r.shadowMap.needsUpdate = true; }
  /** Moves the camera; the first call after set() is a cut, later ones glide. */
  view(at, look, fov = 40, cut = false) { this.eye.at.set(...at); this.eye.look.set(...look); this.eye.fov = fov; if (cut) { this.cam.position.copy(this.eye.at); this.look.copy(this.eye.look); this.cam.fov = fov; this.cam.updateProjectionMatrix(); } }
  /** How far back the camera must sit for a w by h area to fit. */
  fit(w, h, fov) { const t = Math.tan(fov * Math.PI / 360); return Math.max(h / 2 / t, w / 2 / t / this.cam.aspect); }
  shake(v) { this.shaking = Math.max(this.shaking, v); }
  burst(p, color, n = 14, v = 2, size = .03, life = .7, g = 5) { if (!this.root) return; for (let i = 0; i < n && this.bits.length < 260; i++) { const m = mesh(BIT, glow(Array.isArray(color) ? color[i % color.length] : color), { at: [p.x, p.y, p.z], cast: false, take: false, parent: this.root }); const a = Math.random() * 6.28, u = Math.random(), s = v * (.4 + Math.random() * .8); m.scale.setScalar(size * (.6 + Math.random() * .9)); m.rotation.set(a, u * 6, 0); this.bits.push({ m, vx: Math.cos(a) * s * (1 - u * .5), vy: u * s * 1.1, vz: Math.sin(a) * s * (1 - u * .5), t: life * (.6 + Math.random() * .6), g, s: m.scale.x }); } }
  confetti(p) { this.burst(p, [C.tomato, C.mustard, C.pink, C.ivory, C.sky], 70, 4.5, .055, 1.8, 4); }
  where(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h, on: p.z < 1 }; }
  /** Split screen: panes are [{cam, x, y, w, h}] in fractions of the window, y from the bottom. */
  split() { const r = this.r; r.setScissorTest(true); for (const p of this.panes) { const b = [p.x * this.w, p.y * this.h, p.w * this.w, p.h * this.h].map(Math.round); r.setViewport(...b); r.setScissor(...b); const a = b[2] / Math.max(1, b[3]); if (p.cam.aspect !== a) { p.cam.aspect = a; p.cam.updateProjectionMatrix(); } p.before?.(); r.render(this.scene, p.cam); } r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); }
  draw(dt) {
    if (this.panes) return this.split();
    const k = 1 - Math.exp(-dt * 4); this.cam.position.lerp(this.eye.at, k); this.look.lerp(this.eye.look, k); if (Math.abs(this.cam.fov - this.eye.fov) > .01) { this.cam.fov += (this.eye.fov - this.cam.fov) * k; this.cam.updateProjectionMatrix(); }
    for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i]; b.t -= dt; if (b.t <= 0) { b.m.removeFromParent(); b.m.material.dispose(); this.bits.splice(i, 1); continue; } b.vy -= b.g * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; b.m.rotation.x += dt * 7; b.m.scale.setScalar(b.s * Math.min(1, b.t * 4)); }
    const s = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : this.shaking; this.shaking *= Math.exp(-dt * 9); const o = this.cam.position.clone(); if (s > .002) { this.cam.position.x += (Math.random() - .5) * s; this.cam.position.y += (Math.random() - .5) * s; } this.cam.lookAt(this.look); this.r.render(this.scene, this.cam); this.cam.position.copy(o);
  }
}
const BIT = new THREE.BoxGeometry(1, 1, .35); BIT.dispose = () => {};

/** Lots of small flying bits in one draw call: juice, smoke, sparks. Long bits stretch the way they fly. */
export class Spray {
  constructor(root, n = 420, { geo = new THREE.SphereGeometry(1, 12, 9), stretch = .05, mat: m = new THREE.MeshStandardMaterial({ roughness: .2 }) } = {}) { this.m = new THREE.InstancedMesh(geo, m, n); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.n = n; this.stretch = stretch; this.i = 0; this.list = Array.from({ length: n }, () => ({ t: 0 })); this.o = new THREE.Object3D(); this.up = new THREE.Vector3(0, 1, 0); this.v = new THREE.Vector3(); this.c = new THREE.Color(); this.o.scale.setScalar(0); this.o.updateMatrix(); for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, this.o.matrix); this.m.setColorAt(i, this.c); } root.add(this.m); }
  add(x, y, z, vx, vy, vz, size, life, color) { const i = this.i = (this.i + 1) % this.n; Object.assign(this.list[i], { x, y, z, vx, vy, vz, size, life, t: life }); this.m.setColorAt(i, this.c.set(color)); this.m.instanceColor.needsUpdate = true; }
  update(dt, g = 6, drag = .6, grow = 0) { const { o, v, up } = this, k = Math.exp(-drag * dt); this.list.forEach((b, i) => { if (b.t <= 0) return; b.t -= dt; b.vy -= g * dt; b.vx *= k; b.vy *= k; b.vz *= k; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const q = Math.max(0, b.t / b.life), s = b.t <= 0 ? 0 : b.size * (grow ? (1 + grow * (1 - q)) * Math.min(1, q * 2.5) : Math.min(1, q * 2.2)), l = v.set(b.vx, b.vy, b.vz).length(); o.position.set(b.x, b.y, b.z); if (l > .01) o.quaternion.setFromUnitVectors(up, v.divideScalar(l)); o.scale.set(s, s * (1 + l * this.stretch * 4), s); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
}
/** Joins everything in a group that shares a material into one mesh, so big still scenes draw fast. */
export function bake(group, parent) {
  group.updateMatrixWorld(true); const by = new Map(), v = new THREE.Vector3(), nm = new THREE.Matrix3(); group.traverse(o => { if (!o.isMesh) return; const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!by.has(k)) by.set(k, { m: o.material, cast: o.castShadow, take: o.receiveShadow, p: [], n: [], u: [], x: [] }); const b = by.get(k), g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, at = b.p.length / 3; nm.getNormalMatrix(o.matrixWorld); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); } if (g.index) for (const i of g.index.array) b.x.push(at + i); else for (let i = 0; i < P.count; i++) b.x.push(at + i); });
  group.traverse(o => o.isMesh && o.geometry.dispose()); const out = new THREE.Group(); for (const b of by.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.x); mesh(g, b.m, { cast: b.cast, take: b.take, parent: out }); } parent?.add(out); return out;
}

/** Wide curved stripes across a wall: the look that ties the rooms together. */
export function stripes(w, h, bg, cols, { px = 1024, turn = .62, band = .075 } = {}) { return new THREE.MeshStandardMaterial({ roughness: .9, map: paint(px, Math.round(px * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.lineWidth = H * band * 1.02; const cx = W * turn, r0 = H * .34; cols.forEach((col, i) => { const r = r0 + i * H * band, y = H * .62; c.strokeStyle = col; c.beginPath(); c.moveTo(-9, y - r); c.lineTo(cx, y - r); c.arc(cx, y, r, -Math.PI / 2, Math.PI / 2 * .0); c.lineTo(cx + r, H + 9); c.stroke(); }); }) }); }

/** The mascot: a telephone receiver with a face, arms and a curly cord. Faces +z, stands about 1 unit tall. */
export function mascot(color, { arms = true, ghost = false } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), m = mat(color, { roughness: .28 }), dark = mat(C.ink, { roughness: .3 }), iv = mat(ghost ? color : C.ivory); g.add(body);
  mesh(new THREE.CapsuleGeometry(.135, .5, 8, 24), m, { at: [0, .5, -.03], parent: body }); mesh(cyl(.225, .2, .2), m, { at: [0, .83, .03], turn: [Math.PI / 2 - .18, 0, 0], parent: body }); mesh(new THREE.TorusGeometry(.2, .045, 12, 36), m, { at: [0, .845, .13], turn: [-.18, 0, 0], parent: body });
  mesh(cyl(.2, .2, .225), m, { at: [0, .19, .03], turn: [Math.PI / 2 + .18, 0, 0], parent: body }); mesh(cyl(.165, .02), iv, { at: [0, .85, .135], turn: [Math.PI / 2 - .18, 0, 0], parent: body });
  const eyes = []; for (const s of [-1, 1]) { const e = mesh(ball(.036, 16), dark, { at: [s * .068, .88, .158], parent: body, cast: false }); e.scale.set(1, 1.45, .5); eyes.push(e); } const mouth = mesh(new THREE.TorusGeometry(.05, .012, 8, 20, Math.PI), dark, { at: [0, .815, .163], turn: [-.18, 0, Math.PI], parent: body, cast: false });
  const pts = []; for (let i = 0; i <= 90; i++) { const a = i * .9, u = i / 90; pts.push(new THREE.Vector3(Math.cos(a) * .035 + u * .16, .07 + Math.sin(a) * .035 - u * .0, -.14 - u * .42)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, .012, 6), m, { parent: body });
  const hands = []; if (arms) for (const s of [-1, 1]) hands.push(mesh(ball(.062, 20), iv, { at: [s * .29, .46, .08], parent: g })); if (ghost) { for (const e of eyes) e.visible = false; mouth.visible = false; } return Object.assign(g, { body, hands, eyes, mouth, blink: Math.random() * 4 });
}
export function idle(m, t, dt, bounce = 1) { m.blink -= dt; const s = m.blink < .1 ? .15 : 1.45; for (const e of m.eyes) e.scale.y = s; if (m.blink < 0) m.blink = 2 + Math.random() * 3; m.body.scale.y = 1 + Math.sin(t * 5) * .018 * bounce; m.body.rotation.z = Math.sin(t * 2.5) * .03 * bounce; }
