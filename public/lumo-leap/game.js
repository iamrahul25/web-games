// Lumo Leap: level generation, the rules, the camera and drawing. window.lumo, with #test in the address, is for scripts/.
import * as THREE from './three.min.js';
import { DIFFS, DYES, JOURNEY_STEP, POWERS, TRAILS, WORLDS, clamp, damp, lerp, pick, tune } from './data.js';
import * as A from './models.js';
const { EffectComposer, RenderPass, UnrealBloomPass, OutputPass } = THREE;

const HOP = 0.13, LIM = 6, WRAP = 11.5, SPAN = WRAP * 2, AHEAD = 27;
const BASE = { garden: 0, road: -0.07, rail: -0.04, river: -0.1 };
const FACE = (dx, dr) => (dx ? Math.sign(dx) * Math.PI / 2 : dr > 0 ? Math.PI : 0);
const GS = globalThis.GS; // reports runs to the site (/shared/gshell.js)
const V = new THREE.Vector3(), M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), SC = new THREE.Vector3(), CO = new THREE.Color();

// The world curls away over a horizon. Only perspective views bend, so shadow maps stay true.
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', `
#ifndef NO_BEND
  if ( isPerspectiveMatrix( projectionMatrix ) ) {
    vec4 bentPos = modelMatrix * mvPosition;
    float bendD = max( 0.0, cameraPosition.z - bentPos.z - 11.0 );
    bentPos.y -= bendD * bendD * 0.0125;
    mvPosition = viewMatrix * bentPos;
  } else mvPosition = modelViewMatrix * mvPosition;
#else
  mvPosition = modelViewMatrix * mvPosition;
#endif`);

export class Game {
  constructor(canvas, store, sound, hooks) {
    Object.assign(this, { canvas, store, sound, hooks });
    this.time = 0; this.state = 'menu'; this.view = 'home'; this.lanes = new Map();
    this.uni = { uRim: { value: new THREE.Vector4(1, 1, 1, 0.3) }, uGlow: { value: 1 }, uTime: { value: 0 } };
    const r = this.renderer = hooks.renderer || new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog('#fff', 24, 42);
    this.cam = new THREE.PerspectiveCamera(40, 1, 0.3, 140);
    this.camS = { p: new THREE.Vector3(0, 2, 6), t: new THREE.Vector3(0, 0.7, 0), fov: 30, ox: 0, oy: 0 };
    this.mat = this.makeMat(); this.water = this.makeMat(true);
    this.mats = {};
    this.hemi = new THREE.HemisphereLight(); this.sun = new THREE.DirectionalLight();
    this.sun.castShadow = true; Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 19, bottom: -13, near: 1, far: 50 });
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.makeSky(); this.makeFx(); this.makeGloom(); this.makePlayer();
    this.fps = { n: 0, t: 0, tier: 2 }; this.quality();
    this.env = null; this.dress(); this.reset(); this.setEnv(1);
    addEventListener('resize', () => this.resize());
  }

  makeMat(isWater) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow; varying vec3 vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow; vW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; varying vec3 vW; uniform vec4 uRim; uniform float uGlow; uniform float uTime;')
        .replace('#include <opaque_fragment>', (isWater ? `
          float fx = vW.x - uTime * vGlow;
          float n = sin( fx * 1.9 + sin( vW.z * 5.0 + uTime * 0.8 ) * 0.7 ) * sin( vW.z * 8.0 + fx * 0.7 );
          float n2 = sin( fx * 0.9 - 1.3 + sin( vW.z * 3.0 ) ) * sin( vW.z * 5.0 - fx * 0.5 );
          outgoingLight = mix( outgoingLight, outgoingLight * 1.25 + 0.02, smoothstep( 0.1, 0.16, n2 ) * 0.55 );
          outgoingLight = mix( outgoingLight, vec3( 0.92, 0.98, 1.0 ), smoothstep( 0.74, 0.79, n ) * 0.6 );` : `
          float rim = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 );
          outgoingLight += uRim.rgb * rim * uRim.a;
          outgoingLight = mix( outgoingLight, diffuseColor.rgb * uGlow, vGlow );`) + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'lumo' + !!isWater;
    return m;
  }
  mesh(geo, mat = this.mat, cast = true, receive = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false; return m; }

  makeSky() {
    this.skyU = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, stars: { value: 0 }, t: this.uni.uTime, asp: { value: 1 } };
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.skyU, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
      fragmentShader: `varying vec2 vU; uniform vec3 a; uniform vec3 b; uniform float stars; uniform float t; uniform float asp;
        float h( vec2 p ){ return fract( sin( dot( p, vec2( 41.3, 289.1 ) ) ) * 43758.5 ); }
        void main(){ vec3 c = mix( b, a, smoothstep( 0.35, 1.05, vU.y ) ); vec2 g = vec2( vU.x * asp, vU.y ) * 34.0; vec2 i = floor( g ); vec2 f = fract( g ) - 0.5;
          float k = h( i ); vec2 o = vec2( h( i + 3.1 ), h( i + 7.7 ) ) * 0.6 - 0.3; float s = smoothstep( 0.09 * k, 0.0, length( f - o ) ) * step( 0.72, k ) * ( 0.6 + 0.4 * sin( t * 2.0 + k * 40.0 ) );
          c += s * stars * smoothstep( 0.4, 0.8, vU.y ); gl_FragColor = vec4( c, 1.0 );
          #include <colorspace_fragment>
        }` }));
    sky.frustumCulled = false; sky.renderOrder = -10; this.scene.add(sky);
    this.isles = new THREE.Group(); this.scene.add(this.isles);
    this.isleMat = this.mat.clone(); this.isleMat.onBeforeCompile = this.mat.onBeforeCompile; this.isleMat.customProgramCacheKey = () => 'isle'; this.isleMat.defines = { NO_BEND: 1 }; this.isleMat.fog = false;
    [[-15, -1, -10, 1.6], [16, 0.5, -14, 2], [-21, -5, -2, 2.4], [22, -6, -4, 2.2], [-11, 6, -46, 1.8], [13, 8, -52, 2.2], [-30, 9, -56, 2.6]].forEach(([x, y, z, s], i) => { const m = this.mesh(new THREE.BufferGeometry(), this.isleMat, false, false); m.position.set(x, y, z); m.scale.setScalar(s); m.userData = { y, i }; this.isles.add(m); });
  }

  makeFx() {
    const n = this.fxN = 320; const im = this.fx = new THREE.InstancedMesh(A.buildDot(), this.mat, n);
    im.frustumCulled = false; im.setColorAt(0, CO.set('#fff')); this.parts = Array.from({ length: n }, () => ({ life: 0 })); this.fxI = 0; this.scene.add(im);
    M4.makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, M4);
  }
  burst(x, y, z, count, colors, o = {}) {
    if (this.store.d.set.calm) count = Math.ceil(count / 3);
    for (let i = 0; i < count; i++) {
      const p = this.parts[this.fxI], k = this.fxI; this.fxI = (this.fxI + 1) % this.fxN;
      const a = Math.random() * 6.28, sp = (o.speed || 2) * (0.4 + Math.random() * 0.8);
      Object.assign(p, { x: x + (Math.random() - 0.5) * (o.spread || 0.3), y, z: z + (Math.random() - 0.5) * (o.spread || 0.3), vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: (o.up ?? 2.5) * (0.5 + Math.random()), g: o.g ?? 7, max: (o.life || 0.6) * (0.7 + Math.random() * 0.6), s: (o.size || 0.09) * (0.6 + Math.random() * 0.8), flat: o.flat || 1, spin: Math.random() * 6 });
      p.life = p.max; this.fx.setColorAt(k, CO.set(pick(colors)));
    }
    this.fx.instanceColor.needsUpdate = true;
  }
  updateFx(dt) {
    for (let i = 0; i < this.fxN; i++) {
      const p = this.parts[i]; if (p.life <= -1) continue;
      p.life -= dt;
      if (p.life <= 0) { p.life = -1; M4.makeScale(0, 0, 0); } else {
        p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.03 && p.g > 0) { p.y = 0.03; p.vy *= -0.3; }
        const s = p.s * Math.min(1, (p.life / p.max) * 2); QT.setFromEuler(EU.set(p.spin + p.life * 5, p.life * 4, 0)); M4.compose(V.set(p.x, p.y, p.z), QT, SC.set(s, s * p.flat, s));
      }
      this.fx.setMatrixAt(i, M4);
    }
    this.fx.instanceMatrix.needsUpdate = true;
  }

  makeGloom() {
    const n = 66; this.gloomMesh = new THREE.InstancedMesh(A.buildGloomPuff(), this.mat, n); this.gloomMesh.frustumCulled = false;
    this.gp = Array.from({ length: n }, (_, i) => ({ x: ((i % 22) - 10.5) * 0.98 + Math.random() * 0.4, z: Math.floor(i / 22) * 1.15 + Math.random() * 0.4, s: 0.75 + Math.random() * 0.45, o: Math.random() * 6 }));
    this.gloomEyes = this.mesh(A.buildGloomEyes(), this.mat, false, false); this.scene.add(this.gloomMesh, this.gloomEyes);
  }

  makePlayer() {
    const g = this.pl = new THREE.Group(); this.rig = new THREE.Group(); g.add(this.rig); this.scene.add(g);
    this.mBody = this.mesh(A.buildLumo('pip').body); this.mTop = this.mesh(A.buildLumo('pip').top); this.mHat = this.mesh(A.buildHat('party')); this.rig.add(this.mBody, this.mTop, this.mHat);
    this.rig.scale.setScalar(1.12);
    this.bubble = new THREE.Mesh(A.buildShadowless(), new THREE.MeshBasicMaterial({ color: '#8fe3ff', transparent: true, opacity: 0.28, depthWrite: false })); this.bubble.position.y = 0.5; this.bubble.frustumCulled = false; g.add(this.bubble);
  }
  dress(over = {}) {
    const w = { ...this.store.d.wear, ...over }, L = A.buildLumo(w.lumo, DYES.find((d) => d.id === w.dye)?.color), hat = A.buildHat(w.hat);
    this.mBody.geometry = L.body; this.mTop.visible = !!L.top && (!hat || w.lumo === 'coral'); if (L.top) this.mTop.geometry = L.top;
    this.mHat.visible = !!hat; if (hat) { this.mHat.geometry = hat; this.mHat.position.y = L.hatY + 0.02; }
    this.trail = TRAILS.find((t) => t.id === w.trail) || TRAILS[0];
  }

  /* ---------- quality & sizing ---------- */
  quality() {
    const q = this.store.d.set.gfx, tier = q === 'auto' ? this.fps.tier : { low: 0, mid: 1, high: 2 }[q];
    this.tier = tier; const ms = [1024, 1536, 2048][tier];
    if (this.sun.shadow.mapSize.x !== ms) { this.sun.shadow.mapSize.set(ms, ms); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    if (tier > 0 && !this.comp) {
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      this.comp = new EffectComposer(this.renderer, rt); this.comp.addPass(new RenderPass(this.scene, this.cam));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.4, 0.55, 0.98); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    }
    this.resize();
  }
  resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), pr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][this.tier]);
    this.w = w; this.h = h; this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false);
    if (this.comp) { this.comp.setPixelRatio(pr); this.comp.setSize(w, h); }
    this.cam.aspect = w / h; this.skyU.asp.value = w / h; this.snap = true;
    if (this.lanes.size) { this.hooks.resize(); this.moveCam(0); } // also covers rotating the device while paused
  }

  /* ---------- world generation ---------- */
  baseT() { return this.diff === 'adaptive' ? this.store.d.skill : DIFFS[this.diff].t; }
  level() { const warm = 0.78 + 0.22 * Math.min(1, this.score / 20); return clamp(this.baseT() * warm + Math.min(1, this.score / 180) * (this.diff === 'adaptive' ? 0.15 : 0.28), 0, 1.2); }
  worldAt(row) {
    const w = this.store.d.world; if (w !== 'journey') return WORLDS.findIndex((x) => x.id === w);
    return Math.floor(Math.max(0, row) / JOURNEY_STEP) % WORLDS.length;
  }
  reset() {
    for (const l of this.lanes.values()) this.dropLane(l);
    this.lanes.clear(); this.diff = this.store.d.diff; this.score = 0; this.next = -8;
    this.gen = { q: [], last: 'garden', path: 0, power: 12, prevPath: 0 };
    this.run = { sparks: 0, close: 0, water: 0, rail: 0, power: 0, revived: false, time: 0, streak: 0, lastStep: 0, worlds: [] };
    this.best = this.store.d.best[this.diff]; this.beat = false;
    this.p = { x: 0, row: 0, hop: null, buf: null, pad: null, face: this.state === 'menu' ? 0 : Math.PI, squash: 0, safe: 0 };
    this.gloom = -8; this.moving = false; this.fz = 0; this.shake = 0; this.dead = null; this.fxp = {}; this.shield = false; this.pend = [];
    this.pl.visible = true; this.rig.rotation.set(0, 0, 0); this.pl.scale.setScalar(1); this.curWorld = this.worldAt(0);
    this.fill();
  }
  fill() {
    const top = Math.round(this.p.row) + AHEAD; while (this.next <= top) this.makeLane(this.next++);
    for (const [r, l] of this.lanes) if (r < this.p.row - 9) { this.dropLane(l); this.lanes.delete(r); }
  }
  dropLane(l) { this.scene.remove(l.group); l.ground.geometry.dispose(); }
  plan(row) {
    const g = this.gen; if (row < 4) return 'garden';
    if (!g.q.length) {
      const T = tune(this.level());
      if (g.last !== 'garden') { g.q.push('garden'); if (Math.random() < T.restDouble) g.q.push('garden'); } else {
        const hazard = () => {
          const r = Math.random(), run = (n) => 1 + Math.floor(Math.random() * n);
          if (r < T.railOdds && g.hz !== 'rail') return Array(Math.random() < T.t * 0.4 ? 2 : 1).fill('rail');
          if (r < T.railOdds + 0.3 && g.hz !== 'river') return Array(run(T.riverRun)).fill('river');
          return Array(run(T.roadRun)).fill('road');
        };
        g.q.push(...hazard()); g.hz = g.q[0]; if (Math.random() < T.chain) { g.q.push(...hazard()); g.hz = g.q.at(-1); }
      }
    }
    return g.q.shift();
  }
  makeLane(row) {
    const g = this.gen, type = this.plan(row), wi = this.worldAt(row), w = WORLDS[wi], T = tune(this.level());
    const l = { row, type, wi, movers: [], items: [], blocked: new Set(), v: 0, group: new THREE.Group() };
    const dir = Math.random() < 0.5 ? -1 : 1; l.group.position.z = -row;

    // A walkable corridor is carried from lane to lane, so scenery can never wall you in.
    const from = g.path; if (row > 3) g.path = clamp(g.path + Math.floor(Math.random() * 5) - 2, -4, 4);
    const lo = Math.min(from, g.path), hi = Math.max(from, g.path);
    // ...and every separate pocket you could be standing in gets its own way forward.
    const exits = new Set(), prev = this.lanes.get(row - 1)?.cells;
    if (prev) for (let x = -LIM, seg = []; x <= LIM + 1; x++) { if (prev.has(x)) seg.push(x); else if (seg.length) { exits.add(pick(seg)); seg = []; } }
    if (type === 'garden') {
      for (let x = -LIM; x <= LIM; x++) { if (row < 4 ? Math.abs(x) < 3 : (x >= lo && x <= hi) || exits.has(x)) continue; if (Math.random() < (row < 4 ? 0.3 : T.clutter)) l.blocked.add(x); }
      l.cells = new Set(); for (let x = -LIM; x <= LIM; x++) if (!l.blocked.has(x)) l.cells.add(x);
    } else if (type === 'road') {
      const t = T.t, bag = ['ladybug', 'ladybug', 'snail', 'caterpillar', 'hauler']; if (t > 0.2) bag.push('bee', 'ladybug'); if (t > 0.55) bag.push('bee', 'hauler');
      const k = pick(bag), d = A.BUGS[k]; l.v = dir * T.road * d.sp * (0.85 + Math.random() * 0.3);
      // fast lanes get wider gaps so there is always time to cross
      const gap = Math.max(T.gap, Math.abs(l.v) * 0.62 + 0.9), n = Math.max(1, Math.floor(SPAN / (d.len + gap))), slot = SPAN / n, slack = Math.max(0, slot - d.len - gap), off = Math.random() * SPAN;
      for (let i = 0; i < n; i++) { const m = this.mesh(A.buildBug(k, Math.floor(Math.random() * 3)), this.mat, true, false); m.rotation.y = dir > 0 ? 0 : Math.PI; l.group.add(m); l.movers.push({ m, len: d.len, k, hover: d.hover || 0, x: ((off + i * slot + Math.random() * slack) % SPAN) - WRAP, o: Math.random() * 6 }); }
    } else if (type === 'river') {
      const still = g.last === 'garden' && Math.random() < 0.28;
      if (still) { l.cells = new Set(); for (let x = -LIM; x <= LIM; x++) if ((x >= lo && x <= hi) || exits.has(x) || Math.random() < 0.3) { this.addPad(l, 'lily', 1.05, x); l.cells.add(x); } } else {
        const d = pick(T.t < 0.3 ? [1, 2, 2] : [0, 1, 1, 2]), pd = A.PADS[d]; l.v = dir * (g.last === 'river' && g.v ? Math.sign(-g.v) * dir : 1) * T.river * (0.75 + Math.random() * 0.5);
        const gap = T.padGap * (d === 0 ? 0.75 : 1), n = Math.floor(SPAN / (pd.len + gap)), slot = SPAN / n, off = Math.random() * SPAN;
        for (let i = 0; i < n; i++) this.addPad(l, pd.k, pd.len, ((off + i * slot) % SPAN) - WRAP);
      }
      const wm = this.mesh(A.buildWater(w, l.v), this.water, false, true); l.group.add(wm); g.v = l.v;
    } else {
      l.train = { st: 'idle', t: 1 + Math.random() * T.railPeriod, x: 0, dir, warn: T.railWarn, period: T.railPeriod };
      l.train.m = this.mesh(A.buildTrain(), this.mat, true, false); l.train.m.rotation.y = dir > 0 ? 0 : Math.PI; l.train.m.visible = false;
      l.off = this.mesh(A.buildBells(false)); l.on = this.mesh(A.buildBells(true), this.mat, false, false); l.on.visible = false; l.group.add(l.train.m, l.off, l.on);
    }
    l.ground = this.mesh(A.buildLane(l, w, this.lanes.get(row - 1)?.type), this.mat, type === 'garden', true); l.group.add(l.ground);
    for (const s of [-1, 1]) { const c = this.mesh(A.buildCloud(w, Math.floor(Math.random() * 4)), this.mat, false, false); c.position.set(s * 10.1, -0.15, 0); c.rotation.y = s < 0 ? Math.PI : 0; l.group.add(c); }

    if (row > 2) {
      const free = []; for (let x = -4; x <= 4; x++) if (!l.blocked.has(x)) free.push(x);
      if (row >= g.power && (type === 'garden' || type === 'road')) { this.addItem(l, pick(Object.keys(POWERS)), pick(free)); g.power = row + 16 + Math.floor(Math.random() * 14); }
      else if (type !== 'river' && Math.random() < 0.42) this.addItem(l, 'spark', pick(free));
      else if (type === 'river' && l.movers.length && Math.random() < 0.4) { const p = pick(l.movers); this.addItem(l, 'spark', p.x, p); }
    }
    if (this.best > 4 && row === this.best && row > 0) l.group.add(this.mesh(A.buildFinish(), this.mat, false, false));
    g.last = type; this.lanes.set(row, l); this.scene.add(l.group); this.placeMovers(l);
  }
  addPad(l, k, len, x) { const m = this.mesh(A.buildPad(k), this.mat, true, true); m.position.y = -0.13; if (k === 'lily') m.rotation.y = Math.random() < 0.5 ? 0 : Math.PI; l.group.add(m); const p = { m, len, x, pad: true, o: Math.random() * 6, dip: 0 }; l.movers.push(p); return p; }
  addItem(l, kind, x, pad) { const m = this.mesh(kind === 'spark' ? A.buildSpark() : A.buildPower(kind), this.mat, true, false); l.group.add(m); l.items.push({ kind, x, z: 0, pad, m, o: Math.random() * 6 }); }
  placeMovers(l) {
    for (const o of l.movers) {
      o.m.position.x = o.x; const e = clamp((WRAP - Math.abs(o.x)) / 1.4, 0.001, 1); o.m.scale.setScalar(l.v ? e : 1);
      if (o.pad) { o.dip = damp(o.dip, 0, 6, 0.016); o.m.position.y = -0.13 + Math.sin(this.time * 2 + o.o) * 0.015 - o.dip; } else { o.m.position.y = BASE.road + o.hover + Math.abs(Math.sin(this.time * (o.hover ? 9 : 7) + o.o)) * 0.05; o.m.rotation.z = Math.sin(this.time * 8 + o.o) * 0.025; }
    }
  }

  /* ---------- controls ---------- */
  begin() { GS?.level(1); this.state = 'play'; this.reset(); this.p.face = Math.PI; this.sound.mood(true, WORLDS[this.curWorld].chord); this.hooks.hud(this); }
  toMenu() { this.state = 'menu'; this.view = 'home'; this.reset(); this.sound.mood(false, WORLDS[this.curWorld].chord); }
  move(dx, dr) {
    if (this.state !== 'play') return;
    if (this.p.hop) { this.p.buf = [dx, dr]; return; }
    const p = this.p, tr = p.row + dr, lane = this.lanes.get(tr); p.face = FACE(dx, dr);
    let tx = p.x + dx; const drift = lane?.type === 'river' && lane.v;
    if (!drift) {
      const raw = tx; tx = clamp(Math.round(tx), -LIM - 1, LIM + 1);
      if (lane?.blocked.has(tx)) { const alt = raw > tx ? tx + 1 : tx - 1; if (Math.abs(raw - alt) < 0.72 && !lane.blocked.has(alt)) tx = alt; }
    }
    if (!lane || tr <= this.gloom || Math.abs(tx) > LIM + 0.6 || lane.blocked.has(tx)) { p.squash = 0.5; this.sound.play('bump'); return; }
    p.hop = { t: 0, fx: p.x, fr: p.row, tx, tr, v: dr === 0 && drift ? lane.v : 0 }; p.pad = null; this.moving = true;
    this.run.streak = dr > 0 ? this.run.streak + 1 : 0; this.sound.play('hop', this.run.streak);
    this.burst(p.x, 0.08, -p.row + 0.2, this.trail.id === 'none' ? 3 : 7, this.trail.colors, { speed: 0.9, up: this.trail.id === 'bubble' ? 1.6 : 1.2, g: this.trail.id === 'bubble' ? -0.6 : 3, life: this.trail.id === 'none' ? 0.35 : 0.8, size: this.trail.id === 'none' ? 0.06 : 0.085, flat: ['petal', 'confetti'].includes(this.trail.id) ? 0.25 : 1 });
  }
  land() {
    const p = this.p, h = p.hop, lane = this.lanes.get(h.tr); p.row = h.tr; p.x = h.tx; p.hop = null; p.squash = 1;
    if (lane.type === 'river') {
      let best = null; for (const m of lane.movers) { const d = Math.abs(m.x - p.x) - m.len / 2; if (d < 0.24 && (!best || d < best.d)) best = { m, d }; }
      if (!best) { if (!this.guard()) return this.die('water'); best = { m: this.addPad(lane, 'lily', 1.25, p.x) }; }
      const m = best.m, lim = Math.max(0, m.len / 2 - 0.3); p.pad = m; p.off = clamp(p.x - m.x, -lim, lim); m.dip = 0.09; this.sound.play('plop');
      this.burst(p.x, 0, -p.row, 5, ['#e8fbff', '#bfeaff'], { speed: 1.3, up: 1.4, size: 0.05 });
    } else p.pad = null;
    if (lane.type === 'garden') p.safe = p.row;
    if (p.row > this.score) this.advance(lane);
    if (p.buf) { const [a, b] = p.buf; p.buf = null; this.move(a, b); }
  }
  advance(lane) {
    this.score = this.p.row; const r = this.run, dt = this.time - r.lastStep; r.lastStep = this.time;
    if (lane.type === 'river') r.water++; if (lane.type === 'rail') r.rail++;
    if (this.diff === 'adaptive') { const s = dt < 0.55 ? 1.5 : dt < 1.1 ? 1 : dt < 2.2 ? 0.45 : -0.8; this.store.d.skill = clamp(this.store.d.skill + s * 0.0042, 0.02, 1); }
    if (!this.beat && this.best > 4 && this.score > this.best) { this.beat = true; this.sound.play('best'); this.hooks.banner('New best!'); this.burst(this.p.x, 1, -this.p.row, 40, TRAILS[4].colors, { speed: 4, up: 5, life: 1.3, flat: 0.25 }); }
    this.fill(); this.hooks.hud(this);
  }
  guard() { // spend the shield if there is one
    if (this.time < (this.fxp.safe || 0)) return true; if (!this.shield) return false;
    this.shield = false; this.fxp.safe = this.time + 1.6; this.sound.play('pop'); this.buzz(30); this.burst(this.p.x, 0.5, -this.p.row, 26, ['#8fe3ff', '#ffffff'], { speed: 3, up: 3 }); if (this.diff === 'adaptive') this.store.d.skill = Math.max(0.02, this.store.d.skill - 0.03); this.hooks.hud(this); return true;
  }
  buzz(ms) { if (this.store.d.set.buzz && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); }
  die(cause, dir = 1) {
    if (this.state !== 'play') return; const p = this.p; this.state = 'dead'; this.dead = { cause, t: 0, dir }; p.hop = null; p.buf = null; this.pend = [];
    this.sound.play(cause === 'swept' ? 'water' : cause === 'train' ? 'bug' : cause); this.buzz(80); if (!this.store.d.set.calm) this.shake = 0.35; const z = -p.row;
    if (cause === 'water' || cause === 'swept') this.burst(p.x, 0, z, 34, ['#e8fbff', '#8fd8ff', '#ffffff'], { speed: 2.4, up: 5, size: 0.11 });
    else if (cause === 'gloom') this.burst(p.x, 0.5, z, 34, ['#7b5cff', '#3a2468', '#b98bff'], { speed: 2, up: 3, g: 0, life: 1 });
    else this.burst(p.x, 0.5, z, 30, ['#ffd24a', '#ffffff', '#ff8f6b'], { speed: 4, up: 4 });
    if (this.diff === 'adaptive') this.store.d.skill = clamp(this.store.d.skill - (this.score < 15 ? 0.09 : this.score < 45 ? 0.05 : 0.025), 0.02, 1);
  }
  finish() {
    const r = this.run, d = this.store.d, mult = this.diff === 'adaptive' ? 1 + 2 * d.skill : DIFFS[this.diff].mult;
    const earned = Math.round((r.sparks + r.close) * mult + this.score / 5);
    const fresh = this.score - (r.banked?.score || 0);
    if (r.banked) { d.sparks -= r.banked.earned; const l = d.runs[this.diff], i = l.findIndex((x) => x.t === r.banked.t); if (i >= 0) l.splice(i, 1); }
    const isBest = this.store.record(this.diff, this.score, d.wear.lumo) || (r.banked?.isBest ?? false);
    const t = d.runs[this.diff].filter((x) => x.s === this.score).sort((a, b) => b.t - a.t)[0]?.t;
    const was = r.banked || { sparks: 0, close: 0, water: 0, rail: 0, power: 0 };
    d.sparks += earned; if (!r.banked) d.stats.runs++; d.stats.rows += fresh; d.stats.sparks += r.sparks - was.sparks; d.stats.close += r.close - was.close;
    this.store.track('run', this.score); this.store.track('rows', fresh); for (const k of ['sparks', 'close', 'water', 'rail', 'power']) this.store.track(k, r[k] - was[k]);
    GS?.score(this.score); r.banked = { score: this.score, earned, t, isBest, sparks: r.sparks, close: r.close, water: r.water, rail: r.rail, power: r.power }; this.store.save();
    this.sound.play(isBest && this.score > 0 ? 'best' : 'over'); this.sound.mood(false, WORLDS[this.curWorld].chord);
    this.hooks.over({ score: this.score, best: d.best[this.diff], isBest, earned, cause: this.dead.cause, canRevive: !r.revived && this.score >= 8 });
  }
  revive() {
    GS?.level(1); const p = this.p; this.run.revived = true; let row = p.row, lane;
    for (let i = 0; i < 14; i++) { const a = this.lanes.get(p.row - i); if (a?.type === 'garden') { lane = a; row = p.row - i; break; } const b = this.lanes.get(p.row + i); if (b?.type === 'garden') { lane = b; row = p.row + i; break; } }
    let x = clamp(Math.round(p.x), -5, 5); for (let i = 0; i < 12; i++) { const c = x + (i % 2 ? 1 : -1) * Math.ceil(i / 2); if (Math.abs(c) <= LIM && !lane.blocked.has(c)) { x = c; break; } }
    Object.assign(p, { x, row, hop: null, buf: null, pad: null, face: Math.PI, squash: 1, safe: row }); if (row > this.score) this.score = row;
    this.gloom = Math.min(this.gloom, row - 7); this.moving = false; this.dead = null; this.state = 'play'; this.fxp.safe = this.time + 2.5; this.pl.visible = true; this.rig.rotation.set(0, 0, 0); this.fill();
    this.burst(x, 0.5, -row, 30, ['#ffd24a', '#ffffff'], { speed: 3 }); this.sound.mood(true, WORLDS[this.curWorld].chord); this.sound.play('power'); this.hooks.hud(this);
  }

  /* ---------- simulation ---------- */
  update(dt) {
    this.time += dt; this.uni.uTime.value = this.time; const p = this.p, playing = this.state === 'play', slow = this.fxp.slow > this.time, wdt = dt * (slow ? 0.45 : 1);
    for (const l of this.lanes.values()) this.stepLane(l, wdt, dt);
    if (playing) {
      this.run.time += dt;
      if (p.hop) { const h = p.hop; h.t += dt / HOP; h.tx += h.v * wdt; h.fx += h.v * wdt; if (h.t >= 1) this.land(); }
      if (this.state === 'play' && p.pad && !p.hop) { p.x = p.pad.x + p.off; if (Math.abs(p.x) > 7.6) this.die('swept'); }
      if (this.state === 'play') this.collide();
      if (this.moving && this.state === 'play') {
        const T = tune(this.level()); this.gloom += T.gloom * wdt; const floor = this.score - 6.5; if (this.gloom < floor) this.gloom = damp(this.gloom, floor, 2.5, dt);
        if (this.gloom > p.row - 0.25 && !p.hop) { if (this.guard()) this.gloom = p.row - 5; else this.die('gloom'); }
        this.hooks.danger(clamp(1 - (p.row - this.gloom - 0.8) / 3, 0, 1));
      }
      for (const c of this.pend) c.t -= dt; const ok = this.pend.filter((c) => c.t <= 0); if (ok.length) { this.pend = this.pend.filter((c) => c.t > 0); this.run.close += ok.length; this.sound.play('close'); this.hooks.pop('Close call! +1', p.x, 1.4, -p.row); this.hooks.hud(this); }
      const wi = this.worldAt(p.row); if (wi !== this.curWorld) { this.curWorld = wi; this.sound.mood(true, WORLDS[wi].chord); this.hooks.world(WORLDS[wi]); }
      this.sound.intensity = this.level();
      const ps = ['slow', 'magnet'].filter((k) => this.fxp[k] > this.time).length; if (ps || this.hadPow) this.hooks.powers(this); this.hadPow = ps;
    }
    if (this.dead) { this.dead.t += dt; if (this.dead.t > 1.05 && !this.dead.done) { this.dead.done = true; this.finish(); } }
    this.posePlayer(dt); this.poseGloom(); this.updateFx(dt); this.setEnv(1 - Math.exp(-1.6 * dt)); this.moveCam(dt);
  }
  stepLane(l, wdt, dt) {
    if (l.v) for (const o of l.movers) { o.x += l.v * wdt; if (o.x > WRAP) o.x -= SPAN; else if (o.x < -WRAP) o.x += SPAN; }
    if (l.movers.length) this.placeMovers(l);
    const t = l.train;
    if (t) {
      t.t -= wdt; const near = Math.abs(l.row - this.p.row) < 9 && this.state === 'play';
      if (t.st === 'idle' && t.t <= 0) { t.st = 'warn'; t.t = t.warn; t.k = 0; }
      else if (t.st === 'warn') { const k = Math.floor((t.warn - t.t) / 0.2); if (k !== t.k) { t.k = k; if (near) this.sound.play('bell', k); } l.on.visible = k % 2 === 0; if (t.t <= 0) { t.st = 'run'; t.x = -t.dir * (22 + A.TRAIN_LEN / 2); t.m.visible = true; if (near) this.sound.play('train'); } }
      else if (t.st === 'run') { l.on.visible = true; t.x += t.dir * 36 * wdt; if (t.x * t.dir > 24 + A.TRAIN_LEN / 2) { t.st = 'idle'; t.t = t.period * (0.6 + Math.random() * 0.8); t.m.visible = false; l.on.visible = false; } }
      l.off.visible = !l.on.visible; t.m.position.set(t.x, 0.02 + Math.abs(Math.sin(this.time * 30)) * 0.06, 0);
    }
    for (const it of l.items) { if (it.pad) it.x = it.pad.x; const s = it.pad ? it.pad.m.scale.x : 1; it.m.position.set(it.x, 0.48 + Math.sin(this.time * 3 + it.o) * 0.07, it.z); it.m.rotation.y = this.time * 2.2 + it.o; it.m.scale.setScalar(s * (it.kind === 'spark' ? 1 : 1.25)); }
  }
  collide() {
    const p = this.p, h = p.hop, row = h ? (h.t < 0.5 ? h.fr : h.tr) : p.row, x = h ? lerp(h.fx, h.tx, h.t) : p.x, z = h ? lerp(h.fr, h.tr, h.t) : p.row;
    const lane = this.lanes.get(row);
    for (let r = row - 3; r <= row + 3; r++) {
      const l = this.lanes.get(r); if (!l?.items.length) continue; const mag = this.fxp.magnet > this.time;
      l.items = l.items.filter((it) => {
        const dx = x - it.x, dz = (r - z) - it.z, d = Math.hypot(dx, dz);
        if (mag && it.kind === 'spark' && d < 3.3) { it.pad = null; it.x += dx * 0.16; it.z += dz * 0.16; }
        if (d > 0.55) return true;
        l.group.remove(it.m);
        if (it.kind === 'spark') { this.run.sparks++; this.sound.play('spark'); this.burst(x, 0.6, -z, 10, ['#ffd24a', '#fff3b0'], { speed: 2 }); this.hooks.pop('+1', x, 1.2, -z, 'gold'); }
        else { this.run.power++; if (it.kind === 'shield') this.shield = true; else this.fxp[it.kind] = this.time + POWERS[it.kind].secs; this.sound.play('power'); this.burst(x, 0.6, -z, 22, [POWERS[it.kind].color, '#ffffff'], { speed: 3 }); this.hooks.pop(POWERS[it.kind].name, x, 1.4, -z); this.hooks.powers(this); }
        this.hooks.hud(this); return false;
      });
    }
    if (lane.type === 'road') for (const o of lane.movers) {
      const gap = Math.abs(o.x - x) - o.len / 2 - 0.2;
      if (gap < 0) { if (this.guard()) return; return this.die('bug', Math.sign(lane.v)); }
      if (gap < 0.3 && o.near !== p.row && (lane.v > 0) === (o.x < x)) { o.near = p.row; this.pend.push({ t: 0.35 }); }
    }
    if (lane.train?.st === 'run' && Math.abs(lane.train.x - x) < A.TRAIN_LEN / 2 + 0.2) { if (!this.guard()) this.die('train', lane.train.dir); }
  }

  /* ---------- presentation ---------- */
  posePlayer(dt) {
    const p = this.p, h = p.hop, g = this.pl, base = (r) => BASE[this.lanes.get(r)?.type] ?? 0; let x = p.x, z = p.row, y = base(p.row), sy = 1;
    if (h) { const t = Math.min(1, h.t); x = lerp(h.fx, h.tx, t); z = lerp(h.fr, h.tr, t); y = lerp(base(h.fr), base(h.tr), t) + Math.sin(Math.PI * t) * 0.52; sy = 1 + Math.sin(Math.PI * t) * 0.2; } else if (p.pad) y -= p.pad.dip;
    p.squash = damp(p.squash, 0, 13, dt); sy *= 1 - p.squash * 0.32; const idle = h ? 0 : Math.sin(this.time * 3.2) * 0.022; sy += idle; let sx = 1 / Math.sqrt(sy);
    const want = this.state === 'menu' ? (this.spin ? this.spin : Math.sin(this.time * 0.6) * 0.18) : p.face; let d = (want - this.rig.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; this.rig.rotation.y += d * (1 - Math.exp(-(this.state === 'menu' ? 7 : 26) * dt));
    const k = this.dead;
    if (k) {
      const t = k.t;
      if (k.cause === 'bug') { sy = 0.16 + Math.max(0, Math.sin(t * 16) * 0.08 * (1 - t * 2)); sx = 1.45; }
      else if (k.cause === 'train') { x += k.dir * t * 13; y += t * 9 - t * t * 9; this.rig.rotation.z = -k.dir * t * 12; }
      else if (k.cause === 'gloom') { sx = sy = Math.max(0.001, 1 - t * 2.2); y += t; }
      else { y -= t * 2.2; sx = sy = Math.max(0.001, 1 - t * 1.3); }
    }
    g.position.set(x, y, -z); g.scale.set(sx, sy, sx); const safe = this.fxp.safe > this.time; this.rig.visible = !safe || Math.floor(this.time * 14) % 3 > 0;
    this.bubble.visible = this.shield; this.bubble.scale.setScalar(1 + Math.sin(this.time * 4) * 0.04);
  }
  poseGloom() {
    const show = this.state !== 'menu'; this.gloomMesh.visible = this.gloomEyes.visible = show; if (!show) return; const z0 = -this.gloom;
    this.gp.forEach((q, i) => { const s = q.s * (1 + Math.sin(this.time * 1.7 + q.o) * 0.1); M4.compose(V.set(q.x + Math.sin(this.time * 0.8 + q.o) * 0.2, 0.15 + q.z * 0.3 + Math.sin(this.time * 1.3 + q.o) * 0.12, z0 + q.z + 0.2), QT.identity(), SC.set(s, s * 0.85, s)); this.gloomMesh.setMatrixAt(i, M4); });
    this.gloomMesh.instanceMatrix.needsUpdate = true; this.gloomEyes.position.set(Math.sin(this.time * 0.5) * 0.6, 0.35 + Math.sin(this.time * 1.4) * 0.08, z0 + 0.1); this.gloomEyes.rotation.x = -0.7; this.gloomEyes.scale.y = Math.sin(this.time * 0.9) > 0.985 ? 0.1 : 1;
  }
  setEnv(k) {
    const w = WORLDS[this.curWorld], c = (h) => new THREE.Color(h);
    if (!this.env) this.env = { a: c(w.sky[0]), b: c(w.sky[1]), fog: c(w.fog), sun: c(w.sun[0]), hs: c(w.hemi[0]), hg: c(w.hemi[1]), rim: c(w.rim[0]), n: [w.sun[1], w.hemi[2], w.rim[1], w.bloom, w.glow, w.stars] };
    if (this.envW !== w) { this.envW = w; this.envT = { a: c(w.sky[0]), b: c(w.sky[1]), fog: c(w.fog), sun: c(w.sun[0]), hs: c(w.hemi[0]), hg: c(w.hemi[1]), rim: c(w.rim[0]), n: [w.sun[1], w.hemi[2], w.rim[1], w.bloom, w.glow, w.stars] }; this.isles.children.forEach((m, i) => { m.geometry = A.buildIsle(w, i); }); }
    const e = this.env, t = this.envT; for (const q of ['a', 'b', 'fog', 'sun', 'hs', 'hg', 'rim']) e[q].lerp(t[q], k); e.n = e.n.map((v, i) => lerp(v, t.n[i], k));
    this.skyU.a.value.copy(e.a); this.skyU.b.value.copy(e.b); this.skyU.stars.value = e.n[5]; this.scene.fog.color.copy(e.fog); this.sun.color.copy(e.sun); this.sun.intensity = e.n[0]; this.hemi.color.copy(e.hs); this.hemi.groundColor.copy(e.hg); this.hemi.intensity = e.n[1];
    this.uni.uRim.value.set(e.rim.r, e.rim.g, e.rim.b, e.n[2]); this.uni.uGlow.value = e.n[4]; if (this.bloom) this.bloom.strength = e.n[3];
  }
  moveCam(dt) {
    const s = this.camS, menu = this.state === 'menu', asp = this.w / this.h, wide = asp > 1, px = this.pl.position.x, pz = this.pl.position.z; let P, T, fov, ox = 0, oy = 0;
    if (menu) {
      const shop = this.view === 'shop', dist = shop ? 6.1 : 6.8; P = [0, shop ? 1.35 : 1.75, dist]; T = [0, shop ? 0.6 : 0.8, 0]; fov = wide ? 32 : 36;
      if (wide) ox = -this.w * 0.2; else if (shop) oy = this.h * 0.24;
      else if (this.slot) { // stand the Lumo in the free space between the title and the menu
        const gap = Math.max(60, this.slot[1] - this.slot[0]), d = clamp((this.h * 1.25) / (2 * Math.tan((fov * Math.PI) / 360) * gap * 0.94), 6.2, 13);
        P = [0, 0.6 + d * 0.16, d]; T = [0, 0.6, 0]; oy = this.h / 2 - (this.slot[0] + this.slot[1]) / 2;
      }
    } else {
      this.fz = damp(this.fz, this.dead ? this.fz : pz, 7, dt); const zoom = this.store.d.set.zoom, dist = (asp < 0.75 ? 19 : asp < 1.1 ? 17.5 : 15.5) * zoom, hw = asp < 0.75 ? 4.35 : 5.4;
      fov = clamp((2 * Math.atan(hw / 19 / asp) * 180) / Math.PI, 36, 58); const lead = asp < 0.75 ? 4.1 : 2.7, side = clamp(px * (wide ? 0.35 : 0.72), -3.6, 3.6);
      P = [side, dist * 0.735, this.fz + dist * 0.68 - lead]; T = [side, 0, this.fz - lead];
    }
    const k = this.snap ? 1 : 1 - Math.exp(-(menu ? 4 : this.run.time < 1.2 ? 5 : 11) * dt); this.snap = false;
    s.p.lerp(V.fromArray(P), k); s.t.lerp(V.fromArray(T), k); s.fov = lerp(s.fov, fov, k); s.ox = lerp(s.ox, ox, k); s.oy = lerp(s.oy, oy, k);
    this.shake = Math.max(0, this.shake - dt); const q = this.shake * 0.5, j = () => (Math.random() - 0.5) * q;
    this.cam.position.set(s.p.x + j(), s.p.y + j(), s.p.z); this.cam.lookAt(s.t); this.cam.fov = s.fov;
    if (Math.abs(s.ox) + Math.abs(s.oy) > 1) this.cam.setViewOffset(this.w, this.h, s.ox, s.oy, this.w, this.h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
    const cz = Math.round(s.t.z); this.sun.position.set(-7, 15, cz + 6); this.sun.target.position.set(0, 0, cz - 3); this.isles.position.z = s.t.z; for (const m of this.isles.children) m.position.y = m.userData.y + Math.sin(this.time * 0.6 + m.userData.i) * 0.25;
  }
  screen(x, y, z) { this.cam.updateMatrixWorld(); V.set(x, y, z).project(this.cam); return [(V.x * 0.5 + 0.5) * this.w, (-V.y * 0.5 + 0.5) * this.h]; }
  render() { this.tier > 0 ? this.comp.render() : this.renderer.render(this.scene, this.cam); }
  watchFps(dt) { // auto quality: step down when the device struggles
    if (this.store.d.set.gfx !== 'auto' || document.hidden || dt > 0.3) return; const f = this.fps; f.t += dt; f.n++;
    if (f.t > 2.5) { const v = f.n / f.t; f.t = f.n = 0; f.bad = v < 45 ? (f.bad || 0) + 1 : 0; if (f.bad >= 2 && f.tier > 0) { f.tier--; f.bad = 0; this.quality(); } }
  }
}

/* Small one-off renderer for wardrobe thumbnails */
export function thumbnails(items) {
  const size = 132, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size, false);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 20), sun = new THREE.DirectionalLight('#fff3df', 2.4), out = {}; sun.position.set(-2, 4, 4); sc.add(sun, new THREE.HemisphereLight('#ffffff', '#b59cd8', 1.7));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); const g = new THREE.Group(); sc.add(g); g.rotation.y = -0.35;
  for (const it of items) { g.clear(); for (const [geo, y] of it.geos) if (geo) { const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); } cam.position.set(0, it.cy + 0.55, it.d); cam.lookAt(0, it.cy, 0); r.render(sc, cam); out[it.id] = r.domElement.toDataURL(); }
  r.dispose(); r.forceContextLoss(); return out;
}
