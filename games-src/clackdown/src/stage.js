// Renderer, camera, lights, the heat-reactive room, camera shake and time.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Only things that really glow may pass 1.0 and bloom: roll off plain lighting so white keycaps stay white, not nuclear.
const LIT = 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;';
for (const k of ['standard', 'physical']) THREE.ShaderLib[k].fragmentShader = THREE.ShaderLib[k].fragmentShader.replace(LIT, `vec3 litPart = totalDiffuse + totalSpecular; float litMax = max(litPart.r, max(litPart.g, litPart.b));
  if (litMax > .55) litPart *= (.55 + .4 * (1. - exp(-(litMax - .55) / .4))) / litMax; vec3 outgoingLight = litPart + totalEmissiveRadiance;`);

const PATTERNS = { none: 0, dots: 1, waves: 2, rays: 3, rings: 4, grid: 5, stars: 6, embers: 7, bolts: 8 };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class Stage {
  constructor(canvas) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })); r.debug.checkShaderErrors = false;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    // Lit once into the graphics memory, so again when a phone took that back.
    const room = () => { const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); };
    room(); canvas.addEventListener('webglcontextrestored', room);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 90);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#998877', 0.9);
    this.sun = new THREE.DirectionalLight('#ffffff', 2.2);
    this.sun.position.set(-5.5, 11, 9); this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -8, near: 1, far: 34 });
    this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03; this.sun.shadow.radius = 4;
    this.flashes = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffffff', 0, 14, 1.6); this.scene.add(l); return l; });
    this.scene.add(this.hemi, this.sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), (this.shadowMat = new THREE.ShadowMaterial({ opacity: 0.38 })));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = -5; this.scene.add(floor);
    this.room = this.makeRoom(); this.scene.add(this.room);

    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(r, this.target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 1.0);
    this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());

    this.heat = 0; this.heatGoal = 0; this.dark = 0; this.darkGoal = 0; this.time = 0;
    this.shake = 0; this.kick = new THREE.Vector3(); this.punch = 0; this.slow = 0; this.slowScale = 1; this.calm = false;
    this.inset = { left: 0, right: 0, top: 0, bottom: 0 }; this.insetNow = { left: 0, right: 0, top: 0, bottom: 0 };
    this.deck = 0; this.deckGoal = 0; this.deckCam = { y: 11.2, z: 15.6, ty: 0.9, tz: 3, deep: 0.45 }; // thumbs on the glass: look down more, deeper keys
    this.orbit = { yaw: 0, pitch: 0 }; this.orbitGoal = { yaw: 0, pitch: 0 }; this.letterColor = new THREE.Color(); this.accent = new THREE.Color(); this.core = new THREE.Color(); this.ink = '';
    this.maxDpr = Math.min(devicePixelRatio || 1, 2); this.dpr = this.maxDpr; this.slowFrames = 0; this.watch = 0;
    addEventListener('resize', () => this.resize()); this.resize();
  }
  makeRoom() {
    const m = new THREE.ShaderMaterial({
      depthWrite: false, depthTest: false,
      uniforms: { uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uBg: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() },
        uStorm: { value: 1 }, uTime: { value: 0 }, uHeat: { value: 0 }, uLines: { value: 0 }, uFlash: { value: 0 }, uPattern: { value: 0 }, uDark: { value: 0 }, uAspect: { value: 1 }, uFocus: { value: new THREE.Vector2(0.5, 0.6) } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv; uniform mat4 uInv; uniform vec3 uCam, uBg, uGlow, uAccent; uniform vec2 uFocus;
        uniform float uStorm, uTime, uHeat, uLines, uFlash, uDark, uAspect; uniform int uPattern;
        float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        void main(){
          vec4 w = uInv * vec4(vUv*2.0-1.0, 1.0, 1.0); vec3 d = normalize(w.xyz/w.w - uCam);
          vec2 q = (vUv - uFocus) * vec2(uAspect, 1.0); float r = length(q);
          float lift = mix(1.0, .06, uDark);
          vec3 col = mix(uGlow, uBg, smoothstep(0.0, .95, r));
          float wallMask = 1.0;
          if (d.y < -0.001) { // floor: same room, a touch deeper, with its own pool of light
            vec3 p = uCam + d * (-uCam.y / d.y); float k = smoothstep(-7.0, -1.0, p.z);
            vec3 f = mix(uGlow, uBg, smoothstep(1.0, 13.0, length(p.xz*vec2(.75,1.15)))) * .93;
            col = mix(col, f, k); wallMask = 1.0 - k;
            if (uPattern == 5) { vec2 g = abs(fract(p.xz*.5 - vec2(0., uTime*(.08+uHeat*.12))) - .5); vec2 fw = fwidth(p.xz*.5)*1.4;
              float l = 1.0 - min(smoothstep(0., fw.x, .5-g.x), smoothstep(0., fw.y, .5-g.y)); col += uAccent * l * .55 * smoothstep(16., 2., length(p.xz)); }
          }
          vec2 px = (vUv-.5)*vec2(uAspect,1.0);
          if (uPattern == 1) { // halftone that swells with heat
            vec2 g = mat2(.8,-.6,.6,.8)*px*46.0; float s = length(fract(g)-.5); float size = (.08+.075*uHeat)*smoothstep(.25,.95,r+.12);
            col = mix(col, uBg*mix(.86,1.35,step(2.6,uHeat)), wallMask*smoothstep(size+.05,size-.03,s)*.75);
          } else if (uPattern == 2) { float y = px.y*9.0 + sin(px.x*5.0+uTime*.7)*.35 + sin(px.x*11.0-uTime*.5)*.15; float l = smoothstep(.12,.0,abs(fract(y)-.5)-.02); col += uGlow*l*.10*wallMask; }
          else if (uPattern == 3) { float a = atan(q.y,q.x)*8.0/3.14159*2.0 + uTime*(.12+uHeat*.12); col = mix(col, uGlow, step(.5,fract(a*.5))*.32*wallMask*smoothstep(.05,.6,r)); }
          else if (uPattern == 4) { float l = smoothstep(.06,.0,abs(fract(r*7.0 - uTime*.08)-.5)-.03); col = mix(col, uGlow, l*.35*wallMask*smoothstep(.1,.5,r)); }
          else if (uPattern == 6) { for (int i=0;i<3;i++){ float s = 26.0+float(i)*22.0; vec2 g = (px+vec2(uTime*.004*float(i+1),0.))*s; vec2 id = floor(g); float n = h2(id+float(i)*7.0);
              if (n>.86) { float tw = .6+.4*sin(uTime*2.0*n+n*40.0); col += vec3(1.0)*tw*smoothstep(.16,.0,length(fract(g)-.5))*wallMask*.9; } } }
          else if (uPattern == 7) { float n = sin(px.x*7.0+uTime*.3)+sin(px.x*13.0-uTime*.5)*.5; float v = smoothstep(.5,-.1, vUv.y-.35-n*.03); col += uAccent*v*.12*(1.0+uHeat)*wallMask; }
          else if (uPattern == 8) { // a storm: drifting cloud, and bolts that strike more often as it heats up
            float c = sin(px.x*4.0+uTime*.15)+sin(px.x*9.0-uTime*.22+px.y*6.0)*.5; col = mix(col, uBg*.62, smoothstep(-.1,.75, px.y+c*.05)*.7*wallMask);
            for (int i=0;i<2;i++) { float fi = float(i), t = uTime*(.38+.13*uHeat)+fi*.5, id = floor(t)+fi*57.0, f = fract(t);
              float y = px.y*7.0+id*3.1, a = floor(y), k = fract(y), y2 = px.y*26.0+id, a2 = floor(y2), k2 = fract(y2);
              float x = (h1(id*1.7)-.5)*uAspect*.95 + (mix(h1(a),h1(a+1.),k)-.5)*.20 + (mix(h1(a2+9.),h1(a2+10.),k2)-.5)*.045;
              float ds = abs(px.x-x), fl = exp(-f*6.0)*uStorm; col += (mix(uAccent, vec3(1.0), .55)*min(.0065/(ds+.0035),1.5) + uGlow*.45*exp(-ds*3.0))*fl*wallMask; }
          }
          if (uLines > .001) { // speed lines
            float a = atan(q.y,q.x); float id = floor(a*34.0); float n = h1(id+floor(uTime*18.0)*13.0); float len = mix(.35,.75,h1(id*3.1));
            float l = step(.62,n)*smoothstep(len,len+.35,r)*(1.0-abs(fract(a*34.0)-.5)*2.0); col = mix(col, uAccent, clamp(l*uLines*1.6,0.,1.)*wallMask);
          }
          col *= lift; col = mix(col, vec3(1.0), uFlash*.35*smoothstep(1.0,.0,r));
          col *= 1.0 - .22*smoothstep(.55,1.2,length((vUv-.5)*vec2(1.25,1.1)));
          gl_FragColor = vec4(min(col, vec3(.98)), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
  }
  setWorld(w) {
    this.world = w; this.stages = w.stages.map(s => s.map(c => new THREE.Color(c)));
    this.accent.set(w.accent); this.core.set(w.core);
    this.room.material.uniforms.uPattern.value = PATTERNS[w.pattern] ?? 0; this.paint(true);
  }
  paint(force) {
    const h = Math.min(3.999, this.heat), i = Math.floor(h), f = THREE.MathUtils.smoothstep(h - i, 0.15, 0.85), u = this.room.material.uniforms;
    const A = this.stages[i], B = this.stages[i + 1];
    u.uBg.value.copy(A[0]).lerp(B[0], f); u.uGlow.value.copy(A[1]).lerp(B[1], f);
    this.letterColor.copy(A[2]).lerp(B[2], f);
    u.uAccent.value.copy(this.accent); u.uHeat.value = this.heat; u.uDark.value = this.dark;
    const lum = (c) => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722, L = (lum(u.uBg.value) * 0.6 + lum(u.uGlow.value) * 0.4) * (1 - 0.95 * this.dark);
    const ink = L > 0.2 ? '#17131a' : '#fff8ee';
    if (ink !== this.ink || force) { this.ink = ink; document.documentElement.style.setProperty('--ink', ink); document.documentElement.style.setProperty('--paper', ink === '#17131a' ? '#fff8ee' : '#17131a'); }
    if (force) { const st = document.documentElement.style; st.setProperty('--accent', this.world.accent); st.setProperty('--on-accent', lum(this.accent) > 0.3 ? '#17131a' : '#fff'); this.coreLum = lum(this.core); }
    const cold = 1 - Math.min(1, this.heat / 4);
    this.hemi.color.copy(u.uGlow.value).lerp(new THREE.Color('#fff'), 0.6); this.hemi.groundColor.copy(u.uBg.value);
    const lit = 1 - 0.93 * this.dark;
    this.hemi.intensity = (0.5 + 0.25 * cold) * lit; this.sun.intensity = (1.5 + 0.9 * cold) * lit;
    this.scene.environmentIntensity = (this.world.metal ? 0.75 : 0.24) * lit; this.shadowMat.opacity = 0.42 * lit;
  }
  resize() {
    const w = innerWidth, h = innerHeight; this.w = w; this.h = h;
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.dpr); this.composer.setSize(w, h); this.frame(1, true);
  }
  setInset(o = {}) { this.inset = { left: 0, right: 0, top: 0, bottom: 0, ...o }; }
  // Fit the word and keyboard in whatever part of the window the interface leaves free.
  frame(dt, snap) {
    const n = this.insetNow, g = this.inset;
    for (const k in n) n[k] = snap ? g[k] : damp(n[k], g[k], 7, dt);
    const vw = Math.max(200, this.w - n.left - n.right), vh = Math.max(200, this.h - n.top - n.bottom), a = vw / vh, c = this.camera;
    const need = 1.62; // widest thing on stage is the keyboard: below this shape, step back
    const back = a < need ? Math.pow(need / a, 0.93) : 1, deck = (this.deck = snap ? this.deckGoal : damp(this.deck, this.deckGoal, 7, dt)), tall = (this.tall = THREE.MathUtils.clamp((0.92 + 0.33 * deck - a) / 0.25, 0, 1)), dk = deck * (1 - tall), dc = this.deckCam; // portrait play: look down more, keys get deep enough for thumbs
    c.fov = 38; c.aspect = a;
    const s = this.shake * this.shake * (this.calm ? 0.15 : 1), t = this.time * 38;
    c.position.set(Math.sin(t * 1.1) * s * 0.5 + this.kick.x, 6.2 * (1 + (back - 1) * (1.12 + tall * 0.6)) + Math.sin(t * 1.7 + 1) * s * 0.4 + this.kick.y, 14.6 * back * (1 - tall * 0.17) - this.punch * 0.7);
    c.position.y += dk * (dc.y * back - 6.2 * (1 + (back - 1) * 1.12)); c.position.z += dk * (dc.z - 14.6) * back; this.deep = Math.max(tall * THREE.MathUtils.clamp(1 - (a - 0.72) * 2.7, 0.35, 1), dk * dc.deep); // a wide tablet needs less depth than a slim phone
    const o = this.orbit, og = this.orbitGoal, tx = this.kick.x * 0.5, ty = (1.75 - (back - 1) * 1.7 * (1 - tall)) * (1 - dk) + dc.ty * dk, tz = tall * 3.2 + dc.tz * dk;
    o.yaw = damp(o.yaw, og.yaw, 10, dt); o.pitch = damp(o.pitch, og.pitch, 10, dt);
    if (Math.abs(o.yaw) + Math.abs(o.pitch) > 1e-4) { // swing around a point between the word and the keyboard
      const pz = tz + 1.6, dx = c.position.x - tx, dy = c.position.y - ty, dz = c.position.z - pz, flat = Math.hypot(dx, dz), r = Math.hypot(flat, dy), e = THREE.MathUtils.clamp(Math.atan2(dy, flat) + o.pitch, 0.04, 1.35), a = Math.atan2(dx, dz) + o.yaw;
      c.position.set(tx + Math.sin(a) * Math.cos(e) * r, ty + Math.sin(e) * r, pz + Math.cos(a) * Math.cos(e) * r); c.lookAt(tx, ty, tz + 1.6 * Math.min(1, (Math.abs(o.yaw) + Math.abs(o.pitch)) * 4));
    } else c.lookAt(tx, ty, tz); c.rotation.z += Math.sin(t * 0.9 + 2) * s * 0.02;
    c.setViewOffset(vw, vh, -n.left, -n.top, this.w, this.h); c.updateMatrixWorld();
    const u = this.room.material.uniforms;
    u.uInv.value.copy(c.matrixWorld).multiply(c.projectionMatrixInverse); u.uCam.value.copy(c.position); u.uAspect.value = this.w / this.h;
    u.uFocus.value.set((n.left + vw / 2) / this.w, 1 - (n.top + vh * 0.4) / this.h);
  }
  flash(pos, color, power = 60) {
    const l = this.flashes.reduce((a, b) => (a.intensity < b.intensity ? a : b)); l.position.copy(pos); l.position.z += 1.6; l.color.set(color); const c = this.letterColor, lum = c.r * 0.21 + c.g * 0.72 + c.b * 0.07; l.intensity = power * (1 - 0.86 * Math.min(1, lum * 1.15)); // pale letters would blow out
  }
  hit(shake, punch = 0) { this.shake = Math.min(1.1, this.shake + shake); if (!this.calm) this.punch = Math.max(this.punch, punch); }
  slowmo(sec, scale = 0.12) { if (this.calm) return; this.slow = Math.max(this.slow, sec); this.slowScale = scale; }
  lines(v) { if (!this.calm) this.room.material.uniforms.uLines.value = Math.max(this.room.material.uniforms.uLines.value, v); }
  white(v) { if (!this.calm) this.room.material.uniforms.uFlash.value = v; }
  // Advances cosmetics; returns the scaled dt that effects should use.
  update(dt) {
    let e = dt; if (this.slow > 0) { this.slow -= dt; e = dt * this.slowScale; }
    this.time += dt; const u = this.room.material.uniforms; u.uTime.value = this.time; u.uStorm.value = this.calm ? 0.25 : 1;
    this.heat = damp(this.heat, this.heatGoal, this.heatGoal > this.heat ? 3 : 1.6, dt); this.dark = damp(this.dark, this.darkGoal, 5, dt);
    this.shake = Math.max(0, this.shake - dt * 2.4); this.punch = damp(this.punch, 0, 9, dt); this.kick.multiplyScalar(Math.exp(-10 * dt));
    u.uLines.value = Math.max(0, u.uLines.value - dt * 2.6); u.uFlash.value = Math.max(0, u.uFlash.value - dt * 5);
    for (const l of this.flashes) l.intensity *= Math.exp(-9 * dt);
    this.bloom.strength = 0.5 - this.heat * 0.05; this.paint(); this.frame(dt); return e;
  }
  render(dt) {
    this.composer.render();
    // Drop resolution once if this machine cannot keep up.
    if (document.hidden || dt > 0.25) return;
    this.watch++; if (dt > 0.024) this.slowFrames++;
    if (this.watch >= 120) { if (this.slowFrames > 60 && this.dpr > 0.8) { this.dpr = Math.max(0.75, this.dpr * 0.8); this.resize(); } this.watch = this.slowFrames = 0; }
  }
}
