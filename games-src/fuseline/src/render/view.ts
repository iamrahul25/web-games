import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Actor, CT, Ev, Game, loadMap } from '../sim/game';
import { SUN } from '../sim/map';
import { clamp, dist3, lerp, V3, wrap } from '../sim/math';
import { Parts, WEAPONS } from '../sim/weapons';
import { cosmetic } from '../sim/cosmetics';
import { buildSky, buildWorld } from './world';
import { SUN_COLOR, SUN_POWER } from './materials';
import { Arms, loadSoldier, Pose, Soldier, SuitLook } from './soldier';
import { Ragdoll } from './ragdoll';
import { GunModel, gunModel, gunWorldGeometry } from './guns';
import { F, Fx } from './fx';
import { guessTier, isTouch, Tier, TierId, TIERS } from './quality';

export interface Loadout { gun(id: string): { parts: Parts; finish: string; charm: string; kills: number; tally: boolean }; equip: Record<string, string> }
const SPOTS = [[0, 1.7], [0, 0.9], [1, 1.5], [-1, 1.5], [1, 0.3], [-1, 0.3]];
interface Slotted { wait: number; s: Soldier; kick: number; probe: number; to: THREE.Vector3; flinch: number }
interface Body { id: number; s: Soldier; doll: Ragdoll; t: number; life: number; to: THREE.Vector3; bled: boolean; lit: boolean }
const BODIES: Record<TierId, number> = { low: 4, mid: 6, high: 9, ultra: 12 }, FRIEND = 0x4fc3ff, FOE = 0xff5a24;
const uniform = (tint: number, two: number, kit: SuitLook['kit']) => [FRIEND, FOE].map((glow): SuitLook => ({ tint, two, pat: 1, mix: 0.88, kit, glow }));
const TEAM = [uniform(0xb58a58, 0x68492b, 'assault'), uniform(0x6f87a6, 0x37475c, 'guard')], SOLO = [0xb5533c, 0x5c7fae, 0x6f8f4f, 0xb08d3c, 0x7d5ca8, 0x3f9a94, 0xa84c74, 0x8a8f96].map((tint, i): SuitLook => ({ tint, two: new THREE.Color(tint).multiplyScalar(0.3).getHex(), pat: 1 + (i % 3), mix: 0.88, kit: (['field', 'assault', 'guard', 'stealth'] as const)[i % 4], glow: FOE }));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export class View {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(72, 1, 0.06, 260); vm = new THREE.Scene(); vmCam = new THREE.PerspectiveCamera(56, 1, 0.012, 6); tier!: Tier; auto: TierId; scale = 1; fx!: Fx;
  private sun = new THREE.DirectionalLight(SUN_COLOR, SUN_POWER); private vmSun = new THREE.DirectionalLight(SUN_COLOR, SUN_POWER); private world: THREE.Group | null = null; private mapId = ''; private sky: THREE.Mesh | null = null; private comp: EffectComposer | null = null; private bloom: UnrealBloomPass | null = null; private men = new Map<number, Slotted>(); private bodies: Body[] = []; private blast: V3 = { x: 0, y: 0, z: 0 }; private roll = 0; private heat = 0; private skip = false; /** Watching through a team-mate's eyes, or from behind them. */ inEyes = false; /** Whoever the first-person view belongs to right now. */ eyes: Actor | null = null; private specYaw = 0; private specPitch = 0; private specId = -1; private pool: Soldier[] = []; private arms: Arms | null = null; private gunM: GunModel | null = null; private gunKey = ''; private hold = new THREE.Group(); private vmLit = { value: new THREE.Vector3(1, 1, 0) }; private vmTo = new THREE.Vector3(1, 1, 0); private vmProbe = 0;
  private items = new Map<number, THREE.Mesh>(); private bomb: GunModel | null = null; private bombLit = { value: new THREE.Vector3(1, 1, 0) }; private itemMat: THREE.Material | null = null; private flashM: THREE.Mesh; private flashT = 0; private camY = 0; private punch = { x: 0, y: 0 }; private sway = { x: 0, y: 0 }; private lastLook = { y: 0, p: 0 }; private bob = 0; private kick = 0; private kickV = 0; private kr = 0; private land = 0; private wasAir = false; private shake = 0; private charmA = 0; private charmV = 0; private inspect = 0; private throwT = 0; private blinkT = 0; private env: THREE.Texture | null = null; time = 0; private menu: { s: Soldier; key: string } | null = null; drag = { x: 0, y: 0 }; allowShake = true; W = 1; H = 1; pr = 1; spectating: Actor | null = null; info = { calls: 0, tris: 0 }; private deadT = 0; load!: Loadout;
  constructor(public canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !isTouch(), powerPreference: 'high-performance', stencil: false, alpha: false }); this.auto = guessTier(this.r.getContext() as WebGL2RenderingContext); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 0.5; this.r.autoClear = false; this.r.info.autoReset = false; this.r.shadowMap.type = THREE.PCFShadowMap; canvas.addEventListener('webglcontextrestored', () => this.reflect());
    this.scene.fog = new THREE.Fog(0xd6c2a2, 40, 210); this.scene.add(this.sun, this.sun.target); this.vm.add(this.vmSun, this.hold); this.cam.rotation.order = 'YXZ'; this.sun.position.set(SUN.x * 60, SUN.y * 60, SUN.z * 60);
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; x.translate(64, 64); const g = x.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(0.25, 'rgba(255,200,110,.85)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; x.beginPath(); x.moveTo(Math.cos(a - 0.35) * 14, Math.sin(a - 0.35) * 14); x.lineTo(Math.cos(a) * (i % 2 ? 60 : 42), Math.sin(a) * (i % 2 ? 60 : 42)); x.lineTo(Math.cos(a + 0.35) * 14, Math.sin(a + 0.35) * 14); x.fill(); } x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill();
    this.flashM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(5, 4, 3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.flashM.visible = false; this.flashM.renderOrder = 9; this.hold.add(this.flashM);
  }
  /** The sky that metal reflects. Kept only in the graphics memory, so made again when a phone took that back. */
  private reflect() {
    const t = this.tier; if (t?.std) { const p = new THREE.PMREMGenerator(this.r), s = new THREE.Scene(), k = buildSky(t); s.add(k); const tm = this.r.toneMapping; this.r.toneMapping = THREE.NoToneMapping; this.env = p.fromScene(s, 0.02, 0.1, 10).texture; this.r.toneMapping = tm; p.dispose(); } this.scene.environment = this.vm.environment = this.env;
  }
  async setup(tier: TierId, map: string) {
    if (this.tier?.id === tier && this.mapId === map) return; await loadSoldier(); const t = TIERS[tier], change = this.tier?.id !== tier; this.tier = t; this.mapId = map; const w = await buildWorld(loadMap(map).map, t);
    if (this.world) { this.scene.remove(this.world); this.world.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }); } this.world = w; this.scene.add(w);
    if (change) {
      if (this.sky) this.scene.remove(this.sky); this.sky = buildSky(t); this.scene.add(this.sky); this.env?.dispose(); this.env = null;
      this.reflect();
      this.sun.castShadow = t.shadow > 0; this.r.shadowMap.enabled = t.shadow > 0; if (t.shadow) { const s = this.sun.shadow; s.map?.dispose(); (s as any).map = null; s.mapSize.set(t.shadow, t.shadow); const e = t.id === 'ultra' ? 30 : 22; Object.assign(s.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 110 }); s.camera.updateProjectionMatrix(); s.bias = -0.0004; s.normalBias = 0.03; s.radius = 1.5; }
      if (this.fx) for (const m of [this.fx.mesh, this.fx.decals, this.fx.blobs, this.fx.shells, this.fx.stains]) this.scene.remove(m); const bl = this.fx?.blood ?? true; this.fx = new Fx(this.scene, t); this.fx.blood = bl; for (const b of this.bodies) this.scene.remove(b.s.root); this.bodies = []; for (const m of this.men.values()) this.scene.remove(m.s.root); for (const p of this.pool) this.scene.remove(p.root); if (this.menu) this.scene.remove(this.menu.s.root); this.menu = null; this.men.clear(); this.pool = []; if (this.arms) this.vm.remove(this.arms.root); this.arms = new Arms(t.std); this.arms.lit.value = this.vmLit.value; this.vm.add(this.arms.root); this.dropGun(); this.clearItems(); this.itemMat?.dispose(); this.itemMat = t.std ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.4 }) : new THREE.MeshLambertMaterial({ vertexColors: true }); this.comp?.dispose(); this.comp = null; this.bloom = null; this.post = '';
      if (t.post) { this.comp = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: t.msaa })); this.comp.addPass(new RenderPass(this.scene, this.cam)); const v = new RenderPass(this.vm, this.vmCam); v.clear = false; v.clearDepth = true; this.comp.addPass(v); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.16, 0.5, 1.6); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()); }
      if (!this.itemLight) { this.itemLight = new THREE.HemisphereLight(0xcfe0ff, 0x9a8a70, 2.2); this.scene.add(this.itemLight); }
    }
    this.resize();
  }
  private itemLight: THREE.HemisphereLight | null = null;
  private dropGun() { if (this.gunM) { this.hold.remove(this.gunM.root); this.gunM.dispose(); } this.gunM = null; this.gunKey = ''; if (this.bomb) { this.scene.remove(this.bomb.root); this.bomb.dispose(); this.bomb = null; } }
  private clearItems() { for (const m of this.items.values()) this.scene.remove(m); this.items.clear(); }
  newMatch() { for (const m of this.men.values()) { m.s.root.visible = false; this.pool.push(m.s); } this.men.clear(); this.clearBodies(); this.eyes = null; this.skip = false; this.clearItems(); this.fx?.clear(); this.dropGun(); this.spectating = null; this.deadT = 0; this.camY = -99; if (this.menu) this.menu.s.root.visible = false; this.hold.visible = true; }
  /** Milliseconds one full frame took on the loading screen. */
  cost = 0;
  private base = 0; private post = '';
  /** Resolution changes never resize the canvas, because that can freeze the page for a second. Without
   *  post-processing we draw into a corner of the canvas and stretch it with CSS; with it, only the off-screen buffers shrink. */
  resize() {
    const w = window.innerWidth, h = window.innerHeight, base = Math.min(window.devicePixelRatio || 1, this.tier?.maxPR ?? 1), s = Math.max(this.scale, 0.4 / base);
    if (w !== this.W || h !== this.H || base !== this.base) { this.W = w; this.H = h; this.base = base; this.r.setPixelRatio(base); this.r.setSize(w, h, false); }
    this.pr = base * s; const css = this.canvas.style; css.transformOrigin = '0 100%'; css.transform = this.comp || s === 1 ? '' : `scale(${1 / s})`; this.r.setViewport(0, 0, this.comp ? w : w * s, this.comp ? h : h * s);
    if (this.comp) { const key = [w, h, this.pr].join(); if (key !== this.post) { this.post = key; this.comp.setPixelRatio(this.pr); this.comp.setSize(w, h); } } else this.post = '';
    this.cam.aspect = this.vmCam.aspect = w / h; this.vmCam.updateProjectionMatrix();
  }

  /** Sun, sky and lamp light reaching a point, used to light characters like the walls around them. */
  private sample(p: V3, y: number, o: THREE.Vector3) { const m = loadMap(this.mapId), W = m.world, px = p.x, py = p.y + y, pz = p.z; if (this.mapId === 'range') return o.set(0, 0.8, 0.5); let sky = 0; for (const [x, k, z] of [[0, 1, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0.7, 0.7], [0, 0.7, -0.7]]) if (!W.raycast(px, py, pz, x, k, z, 30)) sky += 0.17; let l = 0; for (const q of m.map.lamps) { const d = Math.hypot(q.x - px, q.y - py, q.z - pz); if (d < 11 && W.clear(px, py, pz, q.x, q.y, q.z)) l += q.power / (1 + d * d) * 0.5; } return o.set(W.raycast(px, py, pz, SUN.x, SUN.y, SUN.z, 80) ? 0 : 1, sky + 0.14, l); }

  // ---------- Game frame ----------
  events(g: Game, ev: Ev[], me: Actor | null) {
    const v = new THREE.Vector3(), t = new THREE.Vector3(), first = this.eyes;
    for (const e of ev) {
      if (e.e === 'shot') {
        const m = this.men.get(e.who), w = WEAPONS[e.gun]; if (e.who === first?.id && this.gunM) { v.set(0, this.gunM.a.bore, -this.gunM.a.muzzle).applyMatrix4(this.gunM.root.matrixWorld); v.applyMatrix4(this.cam.matrixWorld); if (e.first) { this.heat = Math.min(1, this.heat + 0.45); this.kickV += clamp(w.kick * 60, 0.5, 2.6); this.shake = Math.min(1, this.shake + w.kick * 6); if (!e.supp && w.cls !== 'knife') { this.flashT = 0.04; } const a = first; const R = new THREE.Vector3(1, 0, 0).applyQuaternion(this.cam.quaternion); this.fx.shell(v.clone().lerp(this.cam.position, 0.6), R.multiplyScalar(1.6 + Math.random()).add(t.set(0, 1.4, 0)), a.p.y + 0.01); } } else if (m) { m.s.muzzle(v); if (e.first) { m.kick = 1; if (!e.supp) { t.set(e.to.x, e.to.y, e.to.z).sub(v).normalize(); this.fx.flash(v, t, w.cls === 'pistol' ? 0.28 : 0.42); } } } else v.set(e.from.x, e.from.y, e.from.z); if (!e.first && w.pellets === 1) v.set(e.from.x, e.from.y, e.from.z);
        t.set(e.to.x, e.to.y, e.to.z); if (w.cls !== 'knife' && (w.pellets === 1 || Math.random() < 0.4)) this.fx.tracer(v, t); if (e.mat) this.fx.impact(t, e.n, e.mat);
      } else if (e.e === 'hurt') this.struck(g, e, me);
      else if (e.e === 'boom') { this.blast = { ...e.p }; const b = cosmetic('blast', e.big && e.by === g.human?.id ? this.load.equip.blast : 'fire').look; this.fx.boom({ x: e.p.x, y: e.p.y + 0.3, z: e.p.z }, e.big ? 5.5 : 1.7, new THREE.Color(b.a), new THREE.Color(b.b)); const d = dist3(e.p, this.cam.position); this.shake = Math.min(2.4, this.shake + clamp((e.big ? 44 : 16) / (d + 2), 0, 2.4)); }
      else if (e.e === 'flash') { this.fx.add({ ...e.p, s0: 5, s1: 8, r: 14, g: 14, b: 14, a: 1, add: 1, life: 0.14, f: F.Glow }); }
      else if (e.e === 'kill') this.fell(g, e);
      else if (e.e === 'sound' && e.s === 'beep') this.blinkT = 0.12; else if (e.e === 'sound' && e.s === 'throw' && e.who === first?.id) this.throwT = 0.3; else if (e.e === 'sound' && e.s === 'knife' && e.who === first?.id) this.throwT = 0.28;
      else if (e.e === 'round' && e.kind === 'freeze') { this.clearBodies(); this.fx.clear(); this.clearItems(); this.camY = -99; }
    }
  }
  private clearBodies() { for (const b of this.bodies) this.store(b.s); this.bodies = []; }
  private store(s: Soldier) { s.root.visible = false; s.heal(); s.body.castShadow = s.gun.castShadow = this.tier.shadow > 0; this.pool.push(s); }
  /** Someone was hit: they jolt, the suit is marked, armour sparks and blood reaches whatever is behind them. */
  private struck(g: Game, e: Extract<Ev, { e: 'hurt' }>, me: Actor | null) {
    const m = this.men.get(e.who), by = g.byId(e.by); if (e.who === me?.id) this.roll = clamp(this.roll + (Math.random() < 0.5 ? -1 : 1) * clamp(e.dmg / 500, 0.02, 0.09), -0.12, 0.12); if (!by) return; const d = new THREE.Vector3(e.p.x - by.p.x, e.p.y - by.p.y - 1.55, e.p.z - by.p.z), far = d.length(); d.normalize();
    if (m) { m.flinch = 1; if (m.s.root.visible) m.s.wound(e.p, d, clamp(3.6 + e.dmg * 0.045, 4, 7.5)); } if (e.armor) this.fx.armor(e.p, { x: -d.x, y: -d.y, z: -d.z });
    if (e.dmg > 14 && far > 0.3 && Math.hypot(e.p.x - this.cam.position.x, e.p.z - this.cam.position.z) < 45) { const dn = -0.16 + (Math.random() - 0.5) * 0.3, l = Math.hypot(d.x, d.y + dn, d.z), h = g.world.raycast(e.p.x, e.p.y, e.p.z, d.x / l, (d.y + dn) / l, d.z / l, 3.2); if (h) this.fx.stain({ x: e.p.x + (d.x / l) * h.t, y: e.p.y + ((d.y + dn) / l) * h.t, z: e.p.z + (d.z / l) * h.t }, { x: h.nx, y: h.ny, z: h.nz }, (e.head ? 0.55 : 0.32) * (1 + Math.random() * 0.8)); }
  }
  /** The body is separated from the player, so it stays where it fell after they come back. */
  private fell(g: Game, e: Extract<Ev, { e: 'kill' }>) {
    const m = this.men.get(e.who), a = g.byId(e.who), by = g.byId(e.by); if (!m || !a) return; this.men.delete(e.who); const s = m.s, gun = g.held(a); s.dress(this.look(g, a, g.human ? g.enemy(g.human, a) : a.team === 0)); s.update({ ...a.p, yaw: a.yaw, pitch: a.pitch, vx: a.vel.x, vz: a.vel.z, duck: a.duck, ground: a.ground, gun: gun.id, kick: 0, reload: 0, plant: false }, 0.016, 2);
    const boom = e.gun === 'frag' || e.gun === 'bomb'; if (e.who === this.eyes?.id && by) for (let i = 0; i < 2; i++) s.wound({ x: a.p.x + (Math.random() - 0.5) * 0.2, y: a.p.y + 1.1 + Math.random() * 0.3, z: a.p.z }, new THREE.Vector3(a.p.x - by.p.x, 0, a.p.z - by.p.z).normalize(), 6);
    const doll = new Ragdoll(s, g.world, { from: boom ? this.blast : by && by !== a ? by.p : null, at: boom ? 'blast' : e.head ? 'head' : 'body', vel: a.vel }, !(g.opt.mode === 'defuse' && a.slot === 0)); this.bodies.push({ id: a.id, s, doll, t: 0, life: a.dummy ? 3 : g.opt.mode === 'defuse' ? 40 : this.tier.id === 'low' ? 9 : 14, to: m.to, bled: a.dummy || e.gun === 'fire', lit: false });
    const over = this.bodies.length - BODIES[this.tier.id]; for (let i = 0; i < over; i++) this.bodies[i].t = Math.max(this.bodies[i].t, this.bodies[i].life);
  }
  private dead(g: Game, dt: number, f: THREE.Vector3, edge: number, blobs: { x: number; y: number; z: number; s: number }[]) {
    const c = this.cam.position, W = g.world; for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i], s = b.s, h = b.doll.hips; b.t += dt; b.doll.update(dt); const out = (b.t - b.life) / 1.8; if (out >= 1) { this.store(s); this.bodies.splice(i, 1); continue; } if (out > 0) { s.fade.value = out; s.body.castShadow = s.gun.castShadow = false; }
      const dx = h.x - c.x, dz = h.z - c.z, d = Math.hypot(dx, dz) || 1; s.root.visible = d < 75 && (d < 4 || (dx * f.x + dz * f.z) / d > edge) && (d < 5 || W.clear(c.x, c.y, c.z, h.x, h.y + 0.15, h.z) || W.clear(c.x, c.y, c.z, b.doll.p[0].x, b.doll.p[0].y + 0.15, b.doll.p[0].z) || W.clear(c.x, c.y, c.z, h.x, h.y + 0.9, h.z)); s.lod(d > this.tier.far); if (out > 0.5) { s.gun.visible = false; if (s.visor) s.visor.visible = false; }
      if (b.doll.landed && !b.lit) { b.lit = true; this.sample(h, 0.4, b.to); } s.lit.value.lerp(b.to, Math.min(1, dt * 5)); const y = W.ground(h.x, h.z, 0.1, h.y + 0.3); if (out < 0.4) blobs.push({ x: h.x, y, z: h.z, s: 1.5 }); if (!b.bled && b.doll.landed && b.t > 1.1) { b.bled = true; this.fx.pool(h.x + (Math.random() - 0.5) * 0.3, y, h.z + (Math.random() - 0.5) * 0.3, 1 + Math.random() * 0.5); }
    }
  }
  private look(g: Game, a: Actor, foe: boolean): SuitLook { return a.id === g.human?.id ? cosmetic('suit', this.load.equip.suit).look : g.ffa ? SOLO[a.id % 8] : TEAM[a.team === CT ? 1 : 0][foe ? 1 : 0]; }
  /** Who a dead player may watch. */
  watchable(g: Game, me: Actor) { return g.actors.filter((a) => a.alive && !a.dummy && a !== me && (g.ffa || a.team === me.team)); }
  cycle(g: Game, me: Actor, dir: number) { const l = this.watchable(g, me); if (!l.length) return; this.skip = true; const i = this.spectating ? l.indexOf(this.spectating) : dir > 0 ? -1 : 0; this.spectating = l[(i + dir + l.length) % l.length]; }
  setBlood(on: boolean) { this.fx.blood = on; for (const l of [[...this.men.values()].map((m) => m.s), this.bodies.map((b) => b.s), this.pool]) for (const s of l) s.blood.value = on ? 1 : 0; if (!on) this.fx.stains.count = 0; }
  startInspect() { if (this.inspect <= 0) this.inspect = 2.6; }
  frame(g: Game, me: Actor | null, look: { yaw: number; pitch: number }, k: number, dt: number, fov: number) {
    this.time += dt; const L = (a: Actor) => ({ x: lerp(a.prev.x, a.p.x, k), y: lerp(a.prev.y, a.p.y, k), z: lerp(a.prev.z, a.p.z, k) });
    // Who are we looking through?
    let v = me, yaw = look.yaw, pitch = look.pitch; if (me && !me.alive) { this.deadT += dt; if (this.deadT > 2.6 || this.skip) { if (!this.spectating?.alive) this.spectating = this.watchable(g, me)[0] ?? null; v = this.spectating ?? me; } } else { this.deadT = 0; this.skip = false; if (me) this.spectating = null; else { if (!this.spectating?.alive) this.spectating = g.actors.find((a) => a.alive) ?? null; v = this.spectating; } }
    const fp = !!v?.alive && (v === me || (this.inEyes && !!me)), c = this.cam; this.eyes = fp ? v : null;
    if (fp && v && v !== me) { const n = v.id !== this.specId ? 1 : Math.min(1, dt * 18); this.specId = v.id; this.specYaw += wrap(v.yaw - this.specYaw) * n; this.specPitch += (v.pitch - this.specPitch) * n; yaw = this.specYaw; pitch = this.specPitch; } else this.specId = -1; this.roll *= Math.exp(-dt * 7);
    const corpse = me && v === me && !me.alive ? this.bodies.find((b) => b.id === me.id) : null; if (c.view?.enabled) { c.clearViewOffset(); this.vmCam.clearViewOffset(); } if (v) {
      const p = corpse ? { x: corpse.doll.hips.x, y: corpse.doll.hips.y - 0.95, z: corpse.doll.hips.z } : L(v), eye = p.y + lerp(1.62, 1.14, v.duck); if (this.camY < -50 || Math.abs(this.camY - eye) > 0.9) this.camY = eye; this.camY += (eye - this.camY) * Math.min(1, dt * (v.ground ? 20 : 60)); this.punch.x += (v.punchX - this.punch.x) * Math.min(1, dt * 26); this.punch.y += (v.punchY - this.punch.y) * Math.min(1, dt * 26); this.shake = Math.max(0, this.shake - dt * (2 + this.shake * 3)); const s = this.allowShake ? this.shake * 0.012 : 0, n = this.time * 45;
      if (fp) { c.position.set(p.x, this.camY, p.z); c.rotation.set(pitch + this.punch.y + Math.sin(n) * s, yaw + this.punch.x + Math.sin(n * 1.3 + 1) * s, Math.sin(n * 0.7) * s + (this.allowShake ? this.roll : 0)); }
      else { const ds = me && v !== me ? v.yaw : yaw, dp = me && v !== me ? v.pitch * 0.5 - 0.12 : pitch - (corpse ? 0.42 : 0.15), d = { x: Math.sin(ds) * Math.cos(dp), y: -Math.sin(dp), z: Math.cos(ds) * Math.cos(dp) }, h = g.world.raycast(p.x, p.y + 1.65, p.z, d.x, d.y, d.z, 2.7), q = h ? Math.max(0.2, h.t - 0.2) : 2.7; const tx = p.x + d.x * q, ty = p.y + 1.65 + d.y * q, tz = p.z + d.z * q, m = Math.min(1, dt * 10); if (Math.hypot(c.position.x - tx, c.position.z - tz) > 9) c.position.set(tx, ty, tz); c.position.lerp(new THREE.Vector3(tx, ty, tz), m); c.rotation.set(lerp(c.rotation.x, dp, m), c.rotation.y + wrap(ds - c.rotation.y) * m, 0); }
      const gun = g.held(v), z = fp ? lerp(1, gun.w.zoom, sm(0, 1, v.ads)) : 1; c.fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / z) * 180) / Math.PI; c.updateProjectionMatrix();
    }
    c.updateMatrixWorld(true); this.actors(g, me, fp, L, dt); this.objects(g, k, dt); this.fx.update(dt, g.zones, c.position); if (fp && v) this.viewmodel(g, v, yaw, pitch, dt); else { this.hold.visible = false; if (this.arms) this.arms.root.visible = false; } this.render(c.position);
  }
  private render(focus: THREE.Vector3) {
    if (this.tier.shadow) { const s = this.tier.id === 'ultra' ? 60 / 2048 : 44 / 1024, f = new THREE.Vector3(0, 0, -1).applyQuaternion(this.cam.quaternion).setY(0).multiplyScalar(this.tier.id === 'ultra' ? 16 : 12).add(focus); this.sun.target.position.set(Math.round(f.x / s / 8) * s * 8, 0, Math.round(f.z / s / 8) * s * 8); this.sun.position.set(SUN.x * 60, SUN.y * 60, SUN.z * 60).add(this.sun.target.position); }
    if (this.sky) (this.sky.material as THREE.ShaderMaterial).uniforms.uT.value = this.time; const q = this.cam.quaternion.clone().invert(); this.vmSun.position.set(SUN.x, SUN.y, SUN.z).applyQuaternion(q).multiplyScalar(5); if (this.env) this.vm.environmentRotation.setFromQuaternion(q); this.r.info.reset();
    if (this.comp) this.comp.render(); else { this.r.clear(); this.r.render(this.scene, this.cam); this.r.clearDepth(); this.r.render(this.vm, this.vmCam); } this.info.calls = this.r.info.render.calls; this.info.tris = this.r.info.render.triangles;
  }
  private rim(s: Soldier, rim: number, k: number) { s.rim.value.set(rim).multiplyScalar(k); }
  /** Could any part of this player be on screen? Several points around the body, led by their movement, so nobody pops in at a corner. */
  private seen(g: Game, a: Actor, p: V3): boolean {
    const c = this.cam.position, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1, sx = (-dz / d) * 0.75, sz = (dx / d) * 0.75, W = g.world, lx = a.vel.x * 0.12, lz = a.vel.z * 0.12;
    for (const [s, h] of SPOTS) if (W.clear(c.x, c.y, c.z, p.x + sx * s, p.y + h, p.z + sz * s) || (s && W.clear(c.x, c.y, c.z, p.x + sx * s + lx, p.y + h, p.z + sz * s + lz))) return true; return false;
  }
  private actors(g: Game, me: Actor | null, fp: boolean, L: (a: Actor) => V3, dt: number) {
    const blobs: { x: number; y: number; z: number; s: number }[] = [], c = this.cam.position, f = new THREE.Vector3(0, 0, -1).applyQuaternion(this.cam.quaternion), steep = Math.abs(f.y) > 0.6, edge = steep ? -0.2 : Math.cos(Math.min(1.5, Math.atan(Math.tan((this.cam.fov * Math.PI) / 360) * this.cam.aspect) + 0.2)) * Math.hypot(f.x, f.z), shade = this.tier.shadow > 0, view = me ?? this.spectating;
    this.dead(g, dt, f, edge, blobs);
    for (const a of g.actors) {
      if (!a.alive) continue; let m = this.men.get(a.id); if (!m) { const s = this.pool.pop() ?? new Soldier(this.tier.std); if (!s.root.parent) this.scene.add(s.root); m = { wait: 0, s, kick: 0, probe: Math.random() * 0.3, to: new THREE.Vector3(1, 1, 0), flinch: 0 }; s.heal(); s.blood.value = this.fx.blood ? 1 : 0; m.s.body.castShadow = m.s.gun.castShadow = this.tier.shadow > 0; m.s.body.receiveShadow = false; this.men.set(a.id, m); }
      const s = m.s, own = a === this.eyes; s.root.visible = !own; if (!s.root.visible) continue; const p = L(a), dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if (fp && a.alive && d < 0.75 && Math.abs(p.y + 1.6 - c.y) < 1) { s.root.visible = false; continue; } const front = d < 3 || (dx * f.x + dz * f.z) / d > edge, foe = view ? g.enemy(view, a) : a.team === 0;
      s.dress(this.look(g, a, foe)); this.rim(s, foe ? 0xff6a50 : 0x6fb8ff, foe ? 0.26 : 0.12); m.flinch = Math.max(0, m.flinch - dt * 5);
      if (d < 70) blobs.push({ x: p.x, y: g.world.ground(p.x, p.z, 0.1, p.y + 0.3), z: p.z, s: 1 }); m.kick = Math.max(0, m.kick - dt * 9); if ((m.probe -= dt) <= 0) { m.probe = 0.22; this.sample(p, 1.1, m.to); } s.lit.value.lerp(m.to, Math.min(1, dt * 7)); s.lod(d > this.tier.far); s.root.visible = (front || (shade && d < 24)) && ((shade && d < 24) || this.seen(g, a, p));
      const gun = g.held(a), pose: Pose = { ...p, yaw: a.yaw, pitch: a.pitch, vx: a.vel.x, vz: a.vel.z, duck: a.duck, ground: a.ground, gun: a.slot === 3 && a.nade ? a.nade : gun.id, kick: m.kick, reload: a.reloadT > 0 ? 1 - a.reloadT / gun.w.reload : 0, plant: a.useT > 0, flinch: m.flinch }; m.wait += dt; if (!s.root.visible) { s.update(pose, dt, 0); m.wait = 0; } else if (this.tier.id !== 'low' || d < 15 || m.wait > 0.03) { s.update(pose, m.wait, front && d < (this.tier.id === 'low' ? 32 : 70) ? 2 : 1); m.wait = 0; }
    }
    for (const it of g.items) blobs.push({ x: it.p.x, y: it.p.y - 0.03, z: it.p.z, s: 0.45 }); this.fx.blob(blobs);
  }
  private objects(g: Game, k: number, dt: number) {
    const seen = new Set<number>(), get = (id: number, kind: string) => { let m = this.items.get(id); if (!m) { m = new THREE.Mesh(gunWorldGeometry(kind), this.itemMat!); this.scene.add(m); this.items.set(id, m); } seen.add(id); return m; };
    for (const it of g.items) { const m = get(it.id, it.bomb ? 'bomb' : it.gun!.id); m.position.set(it.p.x, it.p.y + (it.bomb ? 0.06 : 0.02), it.p.z); m.rotation.set(0, it.id, it.bomb ? 0 : Math.PI / 2); m.scale.setScalar(1.05); }
    for (const n of g.nades) { const m = get(n.id, n.type); m.position.set(lerp(n.prev.x, n.p.x, k), lerp(n.prev.y, n.p.y, k), lerp(n.prev.z, n.p.z, k)); if (!n.rest) { m.rotation.x += dt * 9; m.rotation.z += dt * 5; } m.scale.setScalar(1.3); }
    for (const [id, m] of this.items) if (!seen.has(id)) { this.scene.remove(m); this.items.delete(id); }
    const b = g.bomb; if (b.state === 'planted' || b.state === 'defused') { if (!this.bomb) { this.bomb = gunModel('bomb', {}, 'stock', 'none', null, this.tier.std, this.bombLit, cosmetic('bomb', b.by === g.human?.id ? this.load.equip.bomb : 'mk1').look); this.scene.add(this.bomb.root); this.sample(b.p, 0.2, this.bombLit.value); } this.bomb.root.position.set(b.p.x, b.p.y + 0.04, b.p.z); this.blinkT -= dt; if (b.state === 'planted' && this.blinkT > 0) this.fx.add({ x: b.p.x, y: b.p.y + 0.16, z: b.p.z, s0: 0.7, s1: 0.7, r: 5, g: 0.5, b: 0.3, a: 0.5, add: 1, life: 0.02, f: F.Glow }); } else if (this.bomb) { this.scene.remove(this.bomb.root); this.bomb.dispose(); this.bomb = null; }
  }

  private model(id: string, key: string, make: () => GunModel) { if (this.gunKey !== key) { if (this.gunM) { this.hold.remove(this.gunM.root); this.gunM.dispose(); } this.gunM = make(); this.gunKey = key; this.hold.add(this.gunM.root); } return this.gunM!; }
  tally(n: number) { this.gunM?.tally?.(n); }
  private viewmodel(g: Game, a: Actor, yaw: number, pitch: number, dt: number) {
    const gun = g.held(a), nade = a.slot === 3 && a.nade ? a.nade : '', id = nade || gun.id, w = WEAPONS[id], self = a.id === g.human?.id, mine = self && gun.owner === a.id, l = this.load.gun(gun.id), parts = gun.parts ?? {}, fin = mine ? l.finish : 'stock', ch = mine && !nade ? l.charm : 'none', planting = a.useT > 0 && a.team === 0;
    const G = this.model(id, planting ? 'plant' : id + fin + ch + JSON.stringify(parts) + (mine && l.tally), () => planting ? gunModel('bomb', {}, 'stock', 'none', null, this.tier.std, this.vmLit, cosmetic('bomb', this.load.equip.bomb).look) : gunModel(id, parts, fin, ch, mine && l.tally ? l.kills : null, this.tier.std, this.vmLit)); this.heat = Math.max(0, this.heat - dt * 2.2); G.tick(this.time, this.heat); if (!nade) G.ammo?.(gun.ammo, gun.w.mag);
    const arms = this.arms!, scoped = (G.a.optic === 'scope' || G.a.optic === 'x3') && a.ads > 0.82; this.hold.visible = arms.root.visible = !scoped && a.alive; arms.gloveTint.value.set(self ? cosmetic('gloves', this.load.equip.gloves).look.tint : 0x5b6066); arms.dress(this.look(g, a, false));
    if ((this.vmProbe -= dt) <= 0) { this.vmProbe = 0.15; this.sample(a.p, 1.4, this.vmTo); } this.vmLit.value.lerp(this.vmTo, Math.min(1, dt * 8));
    // Sway, bob, landing dip and recoil springs
    const dy = clamp(wrap(yaw - this.lastLook.y), -0.2, 0.2), dp = clamp(pitch - this.lastLook.p, -0.2, 0.2); this.lastLook = { y: yaw, p: pitch }; const e = Math.min(1, dt * 11); this.sway.x += (dy * 0.55 - this.sway.x) * e; this.sway.y += (dp * 0.55 - this.sway.y) * e; const v = Math.hypot(a.vel.x, a.vel.z), mv = a.ground ? clamp(v / 5.5, 0, 1) : 0, ads = sm(0, 1, a.ads), hip = 1 - ads * 0.88; this.bob += dt * (4 + v * 1.55); if (!a.ground) this.wasAir = true; else if (this.wasAir) { this.wasAir = false; this.land = 1; } this.land = Math.max(0, this.land - dt * 4.5);
    this.kickV += (-this.kick * 420 - this.kickV * 26) * dt; this.kick = clamp(this.kick + this.kickV * dt * 1.1, -0.2, 1.4); this.kr += (this.kick - this.kr) * Math.min(1, dt * 30);
    const cls = w.cls, pist = cls === 'pistol', hp = planting ? [0.02, -0.2, -0.42] : cls === 'knife' ? [0.17, -0.15, -0.36] : cls === 'nade' ? [0.15, -0.14, -0.34] : pist ? [0.085, -0.135, -0.46] : id === 'lancer' || id === 'hornet' ? [0.12, -0.17, -0.4] : [0.115, -0.165, -0.37], ap = [0, -G.a.sight, pist ? -0.46 : G.a.optic === 'dot' || G.a.optic === 'holo' ? G.a.sightF - 0.32 : -0.33], H = this.hold;
    let x = lerp(hp[0], ap[0], ads), y = lerp(hp[1], ap[1], ads), z = lerp(hp[2], ap[2], ads), rx = 0, ry = lerp(0.035, 0, ads), rz = 0; const portrait = this.W / this.H < 1.2 ? 0.75 : 1; x *= lerp(portrait, 1, ads);
    x += (Math.sin(this.bob) * 0.0075 * mv + this.sway.x * 0.35) * hip; y += (-Math.abs(Math.cos(this.bob)) * 0.008 * mv + 0.004 * mv + Math.sin(this.time * 1.7) * 0.0016 - this.sway.y * 0.3) * hip - this.land * this.land * 0.03 * hip; rz += (this.sway.x * 1.1 + Math.sin(this.bob) * 0.012 * mv) * hip; ry += this.sway.x * 0.9 * hip; rx += -this.sway.y * 0.8 * hip; z += this.kr * 0.042 * lerp(1, 0.6, ads); rx += this.kr * (pist ? 0.13 : 0.045) * lerp(1, 0.45, ads); y += this.kr * 0.004; if (a.duck > 0) { y -= 0.012 * a.duck * hip; rz -= 0.05 * a.duck * hip; } if (!a.ground) y += clamp(a.vel.y * 0.004, -0.02, 0.02) * hip;
    const dr = clamp(a.drawT / Math.max(0.2, nade ? 0.35 : gun.w.draw), 0, 1); y -= dr * dr * 0.24; rx -= dr * 0.5; if (g.phase === 'freeze' && false) rx -= 0.2;
    // Reload: tilt, magazine out, magazine in, rack
    let left: THREE.Vector3 | null = null; if (G.mag) { G.mag.position.set(0, 0, 0); G.mag.visible = true; } if (G.bolt) G.bolt.position.set(0, 0, 0); const back = (d: number) => { if (G.bolt) G.bolt.position.z = d; };
    if (a.reloadT > 0) { const t = 1 - a.reloadT / gun.w.reload, tilt = sm(0, 0.16, t) * (1 - sm(0.82, 1, t)); rz += tilt * (pist ? 0.25 : 0.42); rx += tilt * (pist ? 0.22 : 0.14); y -= tilt * (pist ? -0.01 : 0.02); x -= tilt * 0.03; const out = sm(0.14, 0.3, t), inn = sm(0.44, 0.6, t), off = out * (1 - inn), L0 = G.a.left, M = G.a.mag; if (G.mag) { if (id === 'hornet') G.mag.position.set(-off * 0.1, off * 0.06, 0); else G.mag.position.set(0, -off * 0.28, off * 0.03); if (t > 0.3 && t < 0.42) G.mag.visible = false; } const go = sm(0.06, 0.16, t) * (1 - sm(0.66, 0.76, t)), bolt = sm(0.7, 0.76, t) * (1 - sm(0.88, 0.96, t)); left = new THREE.Vector3(pist ? 0.02 * go : 0, (M[1] - L0[1] - 0.08 - off * 0.26) * go + bolt * 0.05, pist ? 0 : (L0[0] - M[0]) * go + (L0[0] - 0.1) * bolt * 0.8); const jolt = Math.max(0, 1 - Math.abs(t - 0.6) * 24); y += jolt * 0.008; if (t > 0.76 && t < 0.9) back(cls === 'pistol' ? 0.028 * (1 - sm(0.84, 0.88, t)) : cls === 'sniper' ? 0.05 * (1 - sm(0.82, 0.9, t)) : cls === 'shotgun' ? 0.06 * (1 - sm(0.82, 0.9, t)) : 0); }
    else if (a.cool > 0 && G.bolt && w.cls !== 'knife') { const t = 1 - a.cool * gun.w.rpm / 60; if (pist) back(t < 0.35 ? 0.03 * (1 - t / 0.35) : 0); else if (cls === 'shotgun') { const p = sm(0.25, 0.45, t) * (1 - sm(0.6, 0.8, t)); back(0.075 * p); left = new THREE.Vector3(0, 0, 0.075 * p); rx += p * 0.03; } else if (cls === 'sniper') { const p = sm(0.28, 0.45, t) * (1 - sm(0.6, 0.78, t)); back(0.055 * p); rz += p * 0.1; } } else if (gun.ammo === 0 && pist) back(0.03);
    this.throwT = Math.max(0, this.throwT - dt); if (cls === 'knife') { const t = 1 - this.throwT / 0.28, s = this.throwT > 0 ? Math.sin(t * Math.PI) : 0; ry += 0.55 + s * 0.9; rx += 0.2; rz += 0.35 - s * 0.7; x -= s * 0.17; z -= s * 0.14; } if (nade && a.pulled) { y += 0.05; z += 0.05; rx += 0.35; } if (planting) { rx += 0.55; y += Math.sin(this.time * 9) * 0.003; }
    if (this.inspect > 0) { this.inspect -= dt; if (a.reloadT > 0 || a.ads > 0 || a.cool > 0 || a.drawT > 0) this.inspect = 0; const t = 1 - this.inspect / 2.6, s = sm(0, 0.2, t) * (1 - sm(0.82, 1, t)); ry += s * (0.75 + Math.sin(t * 7) * 0.35); rz += s * Math.sin(t * 6 + 0.5) * 0.5; x -= s * 0.07; y += s * 0.045; z -= s * 0.03; left = new THREE.Vector3(-0.05 * s, -0.12 * s, 0.05 * s); }
    H.position.set(x, y, z); H.rotation.set(rx, ry, rz); H.scale.setScalar(1); this.flashT -= dt; const fl = this.flashT > 0; this.flashM.visible = fl; if (fl) { this.flashM.position.set(0, G.a.bore, -G.a.muzzle - 0.02); this.flashM.rotation.z = Math.random() * 6; this.flashM.scale.setScalar((pist ? 0.13 : 0.19) * (0.8 + Math.random() * 0.5)); } if (G.charm) { this.charmV += ((-this.charmA * 90 - dy * 60 + this.kickV * 2.4 + Math.sin(this.bob) * mv * 3) - this.charmV * 3.2) * dt; this.charmA = clamp(this.charmA + this.charmV * dt, -1.3, 1.3); G.charm.rotation.set(-rx + this.kr * 0.3, 0, this.charmA - rz); } H.updateMatrixWorld(true);
    const A = arms.skel; A.position.set(ads * -0.02, pist ? -1.8 : -1.68, planting ? 0.05 : pist ? 0.1 : 0.07); A.rotation.set(0, 0, 0); arms.curl(1, a.held ? 1 : 0); arms.grip(H, G.a, planting ? 'pistol' : cls === 'nade' ? 'nade' : cls === 'knife' ? 'knife' : pist ? 'pistol' : 'gun', left, cls !== 'nade' && cls !== 'knife');
  }

  // ---------- Menu ----------
  /** Where the hero stands in the menu and which way the camera looks past them. Chosen for a long open view behind. */
  stand = { x: 76, z: 18, a: 0.75 }; private idle = 99; private vel = 0; private calm = matchMedia('(prefers-reduced-motion: reduce)');
  /** A drag on the menu's 3D area, in pixels. `end` lets go, so it keeps gliding for a moment. */
  dragBy(x: number, y: number) { this.drag.x += x; this.drag.y = clamp(this.drag.y + y, -110, 110); this.vel = this.vel * 0.5 + x * 0.5; this.idle = 0; this.held = true; }
  dragEnd() { this.held = false; } private held = false;
  dragReset() { this.drag = { x: 0, y: 0 }; this.vel = 0; this.idle = 99; this.held = false; }
  /** Glide after a drag, then turn slowly on its own once left alone for two seconds. */
  private turn(dt: number, auto: boolean) { if (this.held) { this.vel *= Math.exp(-dt * 12); return; } this.idle += dt; this.drag.x += this.vel * dt * 60; this.vel *= Math.exp(-dt * 4); if (auto && !this.calm.matches) this.drag.x += 38 * dt * clamp(this.idle - 2, 0, 1); }
  showcase(kind: 'home' | 'gun' | 'suit' | 'bomb' | 'charm', gun: string, l: { parts: Parts; finish: string; charm: string; kills: number }, dt: number) {
    this.time += dt; if (!this.world) return; if (!this.menu) { const s = new Soldier(this.tier.std); s.body.castShadow = s.gun.castShadow = this.tier.shadow > 0; this.scene.add(s.root); this.menu = { s, key: '' }; } for (const m of this.men.values()) m.s.root.visible = false; const s = this.menu.s, u = cosmetic('suit', this.load.equip.suit).look, item = kind === 'gun' || kind === 'bomb' || kind === 'charm', wide = this.W / this.H > 1.2; this.turn(dt, !item);
    const { x: px, z: pz, a } = this.stand, c = this.cam, fx = -Math.sin(a), fz = -Math.cos(a); s.root.visible = !item; s.dress(u); this.rim(s, 0x8fd0ff, 0.1); s.lit.value.set(1, 0.8, 0); const face = a + Math.PI - 0.3 + this.drag.x * 0.01; s.update({ x: px, y: 0, z: pz, yaw: face, pitch: Math.sin(this.time * 0.6) * 0.03 - 0.1, vx: 0, vz: 0, duck: 0, ground: true, gun, kick: 0, reload: 0, plant: false }, dt, 2);
    const near = item || wide ? (kind === 'suit' ? 2.65 : 2.95) : 5.3; c.position.set(px - fx * near, 1.3 + (item ? 0 : this.drag.y * 0.006), pz - fz * near); const pw = wide ? Math.min(440, this.W * 0.48) : 0, free = (this.W - pw) / this.W; for (const q of [c, this.vmCam]) q.setViewOffset(this.W, this.H, pw / 2, wide ? 0 : this.H * (item ? 0.17 : 0.12), this.W, this.H); c.lookAt(px, wide ? 1.02 : 1.1, pz); c.fov = wide ? 46 : 62; c.updateProjectionMatrix(); c.updateMatrixWorld(true); this.fx.update(dt, [], c.position); this.fx.blob(item ? [] : [{ x: px, y: 0, z: pz, s: 1.1 }]); if (this.arms) this.arms.root.visible = false; this.hold.visible = item; this.flashM.visible = false;
    if (item) { const id = kind === 'bomb' ? 'bomb' : gun, b = cosmetic('bomb', this.load.equip.bomb).look, G = this.model(id, 'menu' + id + JSON.stringify([l.parts, l.finish, l.charm, kind === 'bomb' ? b : 0]), () => kind === 'bomb' ? gunModel('bomb', {}, 'stock', 'none', null, this.tier.std, this.vmLit, b) : gunModel(id, l.parts, l.finish, l.charm, l.kills, this.tier.std, this.vmLit)); G.tick(this.time); if (G.mag) { G.mag.position.set(0, 0, 0); G.mag.visible = true; } this.vmLit.value.set(0.75, 1, 0.1); const len = kind === 'bomb' ? 0.4 : G.a.muzzle - Math.min(G.a.back, -0.1), D = Math.max(0.42, len / (0.8 * (this.W / this.H) * free)), mid = kind === 'bomb' ? 0 : (G.a.muzzle + G.a.back) / 2; this.hold.position.set(0, wide ? -0.01 : 0.03, -D); this.hold.rotation.set(0.12 + clamp(this.drag.y * 0.008, -0.8, 0.8), Math.PI / 2 + Math.sin(this.time * 0.5) * 0.28 + this.drag.x * 0.01, 0); G.root.position.set(0, -0.03, mid); if (G.charm) G.charm.rotation.set(0, 0, Math.sin(this.time * 2) * 0.12 - 0.05); } this.render(c.position); if (this.gunM && !item) this.gunM.root.position.set(0, 0, 0);
  }
  endShowcase() { this.dropGun(); this.dragReset(); }
  /** Draw one of everything while the loading screen is up, so no shader or mesh is prepared mid-fight. */
  async warm() {
    const S = this.scene, tmp: THREE.Object3D[] = [], c = this.cam.position, f = new THREE.Vector3(0, 0, -3).applyQuaternion(this.cam.quaternion).add(c), vis = new Map<THREE.Object3D, boolean>(), show = (o: THREE.Object3D | null | undefined) => { if (o) { vis.set(o, o.visible); o.visible = true; } };
    for (const id of [...Object.keys(WEAPONS), 'bomb']) { const m = new THREE.Mesh(gunWorldGeometry(id), this.itemMat!); m.position.copy(f); m.scale.setScalar(0.01); m.frustumCulled = false; tmp.push(m); }
    while (this.pool.length < BODIES[this.tier.id]) { const s = new Soldier(this.tier.std); s.dress(TEAM[this.pool.length % 2][0]); s.root.visible = false; this.scene.add(s.root); this.pool.push(s); } // enough spare figures for the fallen
    const b = gunModel('bomb', {}, 'stock', 'none', null, this.tier.std, this.bombLit, cosmetic('bomb', 'mk1').look); b.root.position.copy(f); tmp.push(b.root); S.add(...tmp); for (const m of this.men.values()) { show(m.s.root); show(m.s.gun); } for (const o of [this.hold, this.flashM, this.arms?.root]) show(o);
    this.fx.flash(f, new THREE.Vector3(0, 0, 1), 0.1); this.fx.impact(f, { x: 0, y: 1, z: 0 }, 'stone'); this.fx.shell(f, new THREE.Vector3(), 0); this.fx.blob([{ x: f.x, y: 0, z: f.z, s: 1 }]); this.fx.stain(f, { x: 0, y: 1, z: 0 }, 0.1); for (const s of this.pool) show(s.root); this.fx.update(0.001, [], c);
    const rt = this.comp ? this.comp.readBuffer : null; try { this.r.setRenderTarget(rt); await Promise.all([this.r.compileAsync(S, this.cam), this.r.compileAsync(this.vm, this.vmCam)]); } catch { /* compile on first use instead */ } this.r.setRenderTarget(null); this.render(c); this.render(c); const gl = this.r.getContext(), px = new Uint8Array(4), done = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); done(); /* waits until the graphics chip has really finished */ const t = performance.now(); this.render(c); this.render(c); done(); this.cost = (performance.now() - t) / 2; for (const [o, v] of vis) o.visible = v; S.remove(...tmp); b.dispose(); this.fx.clear();
  }
}
