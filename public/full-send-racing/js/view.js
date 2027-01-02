// Draws the race and the garage: camera work, per-frame effects, and automatic quality control.
import { GL } from './gl.js';
import { Fx, coin } from './fx.js';
import { Track } from './track.js';
import { buildWorld, buildStudio } from './world.js';
import { carMesh, vanMesh, truckMesh, coinMesh, canMesh } from './carmesh.js';
import { THEMES, MOODS, PAINTS } from './data.js';
import { DRIFT_T } from './sim.js';
import { clamp, lerp, damp, hex, smooth } from './util.js';
import { save, store } from './save.js';

const TIERS = [{ far: 400, det: 0, dpr: 1, dens: 0.4 }, { far: 580, det: 150, dpr: 1.5, dens: 0.75 }, { far: 820, det: 320, dpr: 2, dens: 1 }];
const RIM = ['#d9dde2', '#2a2d33', '#ffc21a'];
const CHARGE = [[0.5, 0.5, 0.55], [0.3, 0.65, 1], [1, 0.55, 0.12], [1, 0.3, 0.85]];

export class View {
  constructor(canvas) {
    this.gl = new GL(canvas); this.canvas = canvas; this.fx = new Fx(); this.studio = buildStudio(); this.stock(); canvas.addEventListener('webglcontextrestored', () => this.restore()); this.shots = {}; this.gold = { amb: [0.72, 0.7, 0.66], key: [1, 0.95, 0.85], top: [0.75, 0.85, 1], hor: [1, 0.96, 0.88] };
    this.cam = { pos: [0, 2, 8], at: [0, 1, 0], fov: 1, roll: 0, ox: 0, oy: 0 }; this.o = {}; this.o2 = {}; this.m = new Float32Array(16); this.cm = new Float32Array(16); this.shake = 0; this.spin = 0; this.cx = 0; this.ch = 0; this.kick = 0; this.sr = 0; this.time = 0; this.env = {};
    this.ema = 16; this.bad = 0; this.good = 0; this.fps = 60; this.initQuality(); this.traffic = null; this.fov = 1; this.sx = 0; this.sy = 0; this.yaw = 0.6;
  }
  stock() { const g = this.gl; g.setStatic('wall', this.studio.wall); g.setStatic('floor', this.studio.floor); this.coinM = g.mesh(coinMesh()); this.canM = g.mesh(canMesh()); }
  /** The phone took back the graphics memory while the player was in another app: build it all again, and the race goes on. */
  restore() {
    const g = this.gl; g.init(); this.stock(); if (this.def) { const t = this.track; this.trackKey = ''; this.loadTrack(this.def); this.track = t; }
    if (this.race) { this.meshes = []; this.dress(this.race, this.style); } if (this.stand0) { this.stK = ''; this.stM = null; this.showCar(...this.stand0); }
    g.lost = false; if (this.race) this.frame(0.001, 0.001); // behind the pause screen nothing else draws
  }
  // ---- quality
  initQuality() {
    const g = save.set.gfx, mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4; this.auto = g === 'auto';
    const guess = mem <= 2 || cores <= 2 ? 0 : mem <= 4 && cores <= 6 ? 1 : 2; this.tier = g === 'low' ? 0 : g === 'medium' ? 1 : g === 'high' ? 2 : save.set.tier ?? guess; this.scale = this.auto ? save.set.scale ?? 1 : 1; this.locked = 0; this.apply();
  }
  apply() { const t = this.q = TIERS[this.tier]; this.fx.dens = t.dens; this.size(); }
  size() { const r = this.canvas.getBoundingClientRect(), w = r.width || innerWidth, h = r.height || innerHeight, cap = Math.sqrt([0.75e6, 1.5e6, 3.2e6][this.tier] / (w * h)); this.gl.resize(w * Math.min(devicePixelRatio || 1, this.q.dpr, Math.max(0.6, cap)) * this.scale, h * Math.min(devicePixelRatio || 1, this.q.dpr, Math.max(0.6, cap)) * this.scale); }
  /** Watches real frame time while racing. Drops resolution first, then draw distance and particles. */
  measure(ms) {
    if (ms > 250 || document.hidden || !document.hasFocus()) return; this.ema += (ms - this.ema) * 0.05; this.fps = 1000 / this.ema; if (!this.auto || (this.locked -= ms) > 0) return;
    if (this.ema > 20) { this.good = 0; if ((this.bad += ms) > 900) { this.bad = 0; if (this.try && this.ema > this.try * 0.94) { this.fails = (this.fails || 0) + 1; } this.try = this.ema; if ((this.fails || 0) >= 3) { this.auto = false; this.scale = 0.87; this.tier = Math.max(0, this.tier - 1); this.apply(); this.remember(); return; } if (this.scale > 0.62) this.scale = Math.max(0.6, this.scale - 0.13); else if (this.tier > 0) { this.tier--; this.scale = 0.8; } this.locked = 900; this.apply(); this.remember(); } }
    else { this.bad = 0; if (this.ema < 17.6 && (this.good += ms) > 14000) { this.good = 0; if (this.scale < 1 && !(this.ups > 2)) { this.ups = (this.ups || 0) + 1; this.scale = Math.min(1, this.scale + 0.1); this.try = 0; this.locked = 1200; this.apply(); } } }
  }
  remember() { save.set.tier = this.tier; save.set.scale = this.scale; store(); }

  // ---- scene setup
  loadTrack(def) {
    const key = def.id + def.seed + def.theme + this.tier; if (this.trackKey === key) return this.track; this.trackKey = key; this.def = def; this.track = new Track(def); this.track.at(0, 0, 0, this.o);
    this.world = buildWorld(this.track, this.tier); const g = this.gl; g.setStatic('world', this.world); g.setStatic('back', this.world.back); for (const k of ['shade', 'light']) { g.setStatic(k, this.world[k]); this.world[k].buf = null; } g.setStatic('plane', this.world.plane); this.world.buf = this.world.back.buf = this.world.plane.buf = null; return this.track;
  }
  setRace(race, style) {
    const g = this.gl; for (const m of this.meshes || []) g.free(m); this.meshes = []; this.race = race; this.style = style; this.fx.clear(); this.flame = hex(style.flame); this.glow = style.glow && hex(style.glow);
    this.dress(race, style);
    this.cx = race.p.x; this.ch = 0; this.kick = 0; this.shake = 0; this.finT = 0; this.sr = 0; this.cam.roll = 0; this.cam.ox = 0;
  }
  /** The cars on the track. */
  dress(race, style) {
    const g = this.gl, add = (a) => { const m = g.mesh(a); this.meshes.push(m); return m; }; const lod = this.tier ? 1 : 0; race.p.mesh = add(carMesh(race.o.car.id, style, this.tier === 2 ? 2 : 1));
    let i = 0; for (const c of race.cars) if (c.ai && c !== race.p) { i++; c.mesh = add(carMesh(c.body, { paint: c.col, accent: i & 1 ? '#f4efe2' : '#17181c', stripe: ['none', 'centre', 'twin', 'tone', 'split'][i % 5], spoiler: ['none', 'lip', 'wing', 'gt'][i % 4], rim: RIM[i % 3] }, lod)); }
    if (race.traffic) { const L = []; ['comet', 'ronin', 'vento', 'comet', 'brawler', 'comet'].forEach((id, k) => L.push(add(carMesh(id, { paint: PAINTS[(k * 5 + 3) % PAINTS.length] }, 0)))); this.traffic = [L, [add(vanMesh('#f3efe4')), add(vanMesh('#1c62e0'))], [add(truckMesh('#d8152f', '#e8e4da')), add(truckMesh('#0e8f83', '#ffc21a'))]]; }
    this.ghostMesh = race.mode === 'time' ? add(carMesh(race.o.car.id, { ...style, paint: '#8fd0ff', accent: '#e8f6ff', stripe: 'none' }, 0)) : null;
  }

  mat(o, yaw, roll) { // car matrix from a track frame
    const c = Math.cos(yaw), s = Math.sin(yaw), rx = -o.tz, rz = o.tx; let fx = o.tx * c + rx * s, fy = o.slope * c - o.bank * s, fz = o.tz * c + rz * s, l = 1 / Math.hypot(fx, fy, fz); fx *= l; fy *= l; fz *= l;
    let ax = rx * c - o.tx * s, ay = -o.bank * c - o.slope * s + roll, az = rz * c - o.tz * s; l = ax * fx + ay * fy + az * fz; ax -= l * fx; ay -= l * fy; az -= l * fz; l = 1 / Math.hypot(ax, ay, az); ax *= l; ay *= l; az *= l;
    const ux = ay * fz - az * fy, uy = az * fx - ax * fz, uz = ax * fy - ay * fx, m = this.m; m[0] = ax; m[1] = ay; m[2] = az; m[3] = 0; m[4] = ux; m[5] = uy; m[6] = uz; m[7] = 0; m[8] = -fx; m[9] = -fy; m[10] = -fz; m[11] = 0; m[12] = o.x; m[13] = o.y; m[14] = o.z; m[15] = 1; return m;
  }
  mood(dt) {
    const base = this.world.theme.env, E = this.env, r = this.race; let a = base, b = base, t = 0; this.night = base.night;
    if (r.mode === 'rush' && !base.night) { const p = (r.dist / 2600) % 3, L = [base, MOODS[1], MOODS[2]], i = Math.floor(p); a = L[i]; b = L[(i + 1) % 3]; t = smooth(0.62, 1, p - i); const tint = [[1, 1, 1], [1, 0.76, 0.66], [0.36, 0.42, 0.66]], x = tint[i], y = tint[(i + 1) % 3]; E.tint = [0, 1, 2].map((k) => lerp(x[k], y[k], t)); this.night = lerp(a.night, b.night, t); } else E.tint = base.tint;
    for (const k of ['top', 'mid', 'hor', 'fog', 'sunCol', 'amb', 'key', 'dir']) { const q = E[k] || (E[k] = [0, 0, 0]); for (let j = 0; j < 3; j++) q[j] = lerp(a[k][j], b[k][j], t); }
    E.dens = Math.max(lerp(a.dens, b.dens, t), 1.85 / this.q.far); E.backTint = null; const hz = E.haze || (E.haze = [0, 0, 0]); for (let j = 0; j < 3; j++) hz[j] = E.sunCol[j] * (1 - this.night * 0.6);
    if (this.race.tr.inTunnel(this.race.p.s)) this.tun = damp(this.tun || 0, 1, 6, dt); else this.tun = damp(this.tun || 0, 0, 5, dt); if (this.tun > 0.02) for (let j = 0; j < 3; j++) { E.amb[j] *= 1 - this.tun * 0.35; E.key[j] *= 1 - this.tun * 0.55; }
  }

  frame(dt, rdt) {
    const r = this.race, tr = r.tr, P = r.p, g = this.gl, fx = this.fx, o = this.o, cam = this.cam; this.time += dt; this.mood(dt);
    const asp = g.w / g.h, port = asp < 0.85, ratio = clamp(P.v / P.top, 0, 1.4), boost = P.boosting || P.padT > 0 ? 1 : P.miniT > 0 ? 0.55 : 0; this.sr = damp(this.sr, ratio, 5, dt); this.kick = damp(this.kick, boost, 5, dt);
    this.cx = damp(this.cx, P.x * 0.86, 7, dt); this.ch = damp(this.ch, P.h, 6, dt); const view = save.set.cam;
    let dist = [6.3, 9, -0.1][view] + this.sr * (view === 2 ? 0 : 0.9) + this.kick * (view === 2 ? 0 : 1.1) + (port ? 0.9 : 0), hgt = [2.45, 3.5, 1.12][view] + (port ? 0.7 : 0);
    tr.at(P.s - dist, view === 2 ? P.x : this.cx, 0, o); const px = o.x, py = o.y + hgt + this.ch * 0.8, pz = o.z, bank = o.bank, k = tr.curv(P.s + 12);
    tr.at(P.s + (view === 2 ? 16 : 13), view === 2 ? P.x : this.cx * 0.55 + P.x * 0.4, 0, o); let ax = o.x, ay = o.y + 0.75 + this.ch * 0.6, az = o.z, X = px, Y = py, Z = pz;
    let fov = (54 + this.sr * 13 + this.kick * 11) * (Math.PI / 180); if (view === 2) fov += 0.1; const hm = Math.tan((port ? 0.42 : 0.5) + this.sr * 0.05 + this.kick * 0.05) / asp; fov = Math.min(1.72, Math.max(fov, 2 * Math.atan(hm)));
    let roll = -bank * 0.7 + clamp(-k * P.v * 0.035, -0.05, 0.05);
    // intro sweep and finish orbit
    const orbit = r.state === 'grid' ? smooth(0.2, 1.3, r.count) : P.done || r.over ? smooth(0, 1.4, (this.finT += rdt)) : 0;
    if (orbit > 0.0001) { tr.at(P.s, P.x, P.h, o); const a = (r.state === 'grid' ? (r.count - 0.6) * 0.92 : 2.5 + this.finT * 0.32), R = (r.state === 'grid' ? 6.4 : 7.2) + (port ? 1.6 : 0), near = r.state === 'grid' ? smooth(0.1, 0.8, r.count) : orbit, f = Math.cos(a) * R, s = Math.sin(a) * R, hx = o.x + o.tx * -f + -o.tz * s, hz = o.z + o.tz * -f + o.tx * s; X = lerp(X, hx, orbit); Y = lerp(Y, o.y + 1.7, orbit); Z = lerp(Z, hz, orbit); ax = lerp(ax, o.x, near); ay = lerp(ay, o.y + 0.7, near); az = lerp(az, o.z, near); roll *= 1 - orbit; fov = lerp(fov, port ? 1.25 : 0.9, orbit); }
    this.shake = Math.max(0, this.shake - rdt * 2.4); const sh = save.set.shake ? (this.shake * this.shake * 0.5 + (r.state === 'run' && !P.done ? this.kick * 0.028 + Math.max(0, this.sr - 0.75) * 0.03 + (P.off ? 0.07 * Math.min(1, P.v / 20) : 0) : 0)) : 0, t = this.time * 41; const n1 = Math.sin(t) + Math.sin(t * 1.7 + 1), n2 = Math.sin(t * 1.3 + 2) + Math.sin(t * 2.1);
    cam.pos[0] = X + n1 * sh * 0.3; cam.pos[1] = Y + n2 * sh * 0.35; cam.pos[2] = Z; cam.at[0] = ax + n2 * sh * 0.5; cam.at[1] = ay + n1 * sh * 0.4; cam.at[2] = az; cam.roll = damp(cam.roll, roll, 6, rdt) + n1 * sh * 0.01; cam.fov = this.fov = damp(this.fov, fov, 9, rdt); cam.oy = port ? 0.2 : 0;

    g.begin(cam, this.env); const F = this.q.far; g.world('world', F, this.q.det); g.world('plane', 0, 0, [cam.pos[0], this.world.planeY, cam.pos[2]]); g.soft('shade', this.tier ? 270 : 150); if (this.night > 0.3) g.soft('light', 300, true);
    g.cars();
    for (const c of r.cars) {
      const gap = tr.gap(c.s, P.s); if (Math.abs(gap) > F * 0.8 || (gap < -26 && orbit < 0.01)) continue; if (c === P && view === 2 && orbit < 0.5) continue; if (c !== P && orbit < 0.01 && Math.abs(gap + dist) < 3.4 && Math.abs(c.x - this.cx) < 2.3) continue; // never fill the screen with a car the camera is inside
      tr.at(c.s, c.x, c.h, o); const yaw = c.yaw + (c.spinT > 0 ? c.spinA : 0), m = this.mat(o, yaw, c.roll); c.wh = ((c.wh || 0) + (c.v * dt) / 0.36) % 6.28318; const mesh = c.traffic ? this.traffic[c.type][c.look % this.traffic[c.type].length] : c.mesh;
      g.car(mesh, m, -c.wh, (c.steer || 0) * 0.42 - (c.drift ? c.yaw * 0.9 : 0), c.brake || (c.sig && ((this.time * 5) | 0) & 1) || this.night > 0.5 ? 1 : 0);
      const f = [-m[8], -m[9], -m[10]], R = [m[0], m[1], m[2]], fade = clamp(1 - c.h / 4, 0.15, 1), len = c.hl * 1.12, wd = c.hw * 1.22; const gy = o.y - c.h + 0.04; if (Math.abs(gap) < 170) { fx.blob(g, o.x, gy, o.z, f, R, len, wd, [0, 0, 0], 0.62 * fade, false); if (c === P && this.glow) fx.blob(g, o.x, gy + 0.01, o.z, f, R, len * 1.35, wd * 1.75, this.glow, 0.5 * fade, true); this.carFx(c, o, f, R, dt, gy, gap); }
    }
    if (this.ghostMesh && r.ghostPos) { const q = r.ghostPos; tr.at(q[0], q[1], 0, o); g.car(this.ghostMesh, this.mat(o, 0, 0), 0, 0, 0, 0.35); }
    const gold = this.gold; gold.fog = this.env.fog; gold.dens = this.env.dens; g.cars(gold); // pickups stay bright at night
    for (const it of r.items) { if (it.off > 0 || (it.k !== 'coin' && it.k !== 'can')) continue; const d = tr.gap(it.s, P.s); if (d < -4 || d > Math.min(210, F * 0.5)) continue; tr.at(it.s, it.x, 0.95 + Math.sin(this.time * 3 + it.s) * 0.1, o); const turn = this.time * 3.2 + it.s * 0.2; if (d < (this.tier ? 90 : 45)) { const c = Math.cos(turn), s = Math.sin(turn), m = this.cm; m[0] = c; m[2] = s; m[8] = -s; m[10] = c; m[5] = m[15] = 1; m[12] = o.x; m[13] = o.y; m[14] = o.z; g.car(it.k === 'coin' ? this.coinM : this.canM, m, 0, 0, 0); const fl = Math.abs(s) ** 14; if (it.k === 'coin' && fl > 0.05) g.point(o.x + this.gl.right[0] * 0.3, o.y + 0.36, o.z + this.gl.right[2] * 0.3, 0.9 * fl, fl, fl * 0.95, fl * 0.7, 0); } else coin(g, o.x, o.y, o.z, turn, it.k); if (d < 90) fx.blob(g, o.x, o.y - 0.88, o.z, [1, 0, 0], [0, 0, 1], 0.7, 0.7, it.k === 'can' ? [0.1, 0.5, 1] : [0.8, 0.55, 0.1], 0.3, true); }
    if (r.mode === 'rush' && !r.over) this.checkpoint(r.next, tr, P);
    if (this.tier && this.night < 0.3 && this.tun < 0.3) fx.birds(g, this.time, this.world.theme.props === 'coast' || this.world.theme.props === 'alpine' ? [0.96, 0.95, 0.92] : [0.2, 0.2, 0.24]);
    g.solid(); g.world('back', 0, 0, null, true); g.sky(); fx.update(dt); fx.weather(g, this.tun > 0.3 ? null : this.world.theme.weather, P.v, dt); fx.draw(g, dt); if (orbit < 0.5) fx.speedLines(g, clamp((this.sr - 0.82) * 1.6, 0, 0.5) + this.kick * 0.75, rdt, asp); g.end();
  }

  carFx(c, o, f, R, dt, gy, gap) {
    const fx = this.fx, g = this.gl, P = this.race.p, me = c === P, rnd = Math.random, back = c.hl - 0.05, B = [o.x - f[0] * back, o.y - f[1] * back + 0.34, o.z - f[2] * back], near = Math.abs(gap) < 80;
    if (c.boosting || c.padT > 0 || c.miniT > 0) { const col = me ? this.flame : [0.35, 0.65, 1], L = (c.boosting ? 2.5 : 1.5) * (0.8 + rnd() * 0.45); for (const s of [-0.42, 0.42]) { const a = [B[0] + R[0] * s, B[1] - 0.05, B[2] + R[2] * s], b = [a[0] - f[0] * L, a[1] - f[1] * L + 0.05, a[2] - f[2] * L]; fx.cone(g, a, b, 0.17, 0.03, R, col, 1); fx.cone(g, a, b, 0.17, 0.03, [0, 1, 0], col, 1); const c2 = [a[0] - f[0] * L * 0.5, a[1], a[2] - f[2] * L * 0.5]; fx.cone(g, a, c2, 0.09, 0.02, R, [1, 1, 1], 0.9); fx.cone(g, a, c2, 0.09, 0.02, [0, 1, 0], [1, 1, 1], 0.9); }
      fx.blob(g, B[0], gy + 0.02, B[2], f, R, 2.6, 1.5, col, 0.35, true); if (near && rnd() < dt * 60 * fx.dens) fx.p(B[0], B[1], B[2], f[0] * c.v * 0.55 + (rnd() - 0.5) * 3, rnd() * 1.5, f[2] * c.v * 0.55 + (rnd() - 0.5) * 3, 0.32, 0.36, 0.05, col[0], col[1], col[2], 0.8, 1); }
    if (me) { fx.ribbon(g, B[0], B[1] + 0.35, B[2], R, (c.boosting || c.padT > 0) && this.kick > 0.3, [1, 0.16, 0.08]); }
    const slide = !c.air && !c.traffic && (c.squeal > 0.45 || (c.brake && c.v > 25)) && near;
    for (const s of [-1, 1]) { const wx = o.x - f[0] * 1.3 + R[0] * s * 0.82, wz = o.z - f[2] * 1.3 + R[2] * s * 0.82, wy = gy - f[1] * 1.3 + R[1] * s * 0.82; if (!c.traffic) fx.skid(c.name + s, wx, wy, wz, R[0], R[2], slide && !c.off);
      if (slide && rnd() < dt * 42 * fx.dens) { const k = c.off ? [0.5, 0.42, 0.3] : [0.86, 0.86, 0.88]; fx.p(wx, wy + 0.2, wz, f[0] * c.v * 0.28 + (rnd() - 0.5) * 2, 1 + rnd() * 1.4, f[2] * c.v * 0.28 + (rnd() - 0.5) * 2, 0.75, 0.35, 1.9, k[0], k[1], k[2], 0.26, 0); }
      if (c.off && c.v > 10 && near && rnd() < dt * 40 * fx.dens) { const k = this.world.theme.dust || (this.world.theme.dust = hex(this.world.theme.verge)); fx.p(wx, wy + 0.15, wz, f[0] * c.v * 0.4 + (rnd() - 0.5) * 4, 2 + rnd() * 3, f[2] * c.v * 0.4 + (rnd() - 0.5) * 4, 0.5, 0.25, 0.7, k[0] * 0.8, k[1] * 0.8, k[2] * 0.8, 0.6, 0, 9); }
      if (me && c.drift) { let t = 0; for (const q of DRIFT_T) if (c.driftT > q) t++; if (t && rnd() < dt * 70 * fx.dens) { const k = CHARGE[t]; fx.p(wx, wy + 0.1, wz, f[0] * c.v * 0.6 + (rnd() - 0.5) * 7, 2 + rnd() * 4, f[2] * c.v * 0.6 + (rnd() - 0.5) * 7, 0.34, 0.2, 0.03, k[0], k[1], k[2], 1, 1, 14); } } }
    if (this.night > 0.4 && near && gap > -5) { const n = (this.night - 0.2) * 1.1, a = [o.x + f[0] * 2.4, gy + 0.05, o.z + f[2] * 2.4], b = [o.x + f[0] * 24, gy + f[1] * 24 + 0.12, o.z + f[2] * 24]; fx.cone(g, a, b, 0.7, 3.6, R, [1, 0.92, 0.72], (me ? 0.42 : 0.2) * n); for (const s of [-0.62, 0.62]) if (!me) g.point(B[0] + R[0] * s, B[1] + 0.35, B[2] + R[2] * s, 1.1, 0.85 * n, 0.07 * n, 0.04 * n, 0); }
  }
  checkpoint(s, tr, P) {
    const d = s - P.s; if (d > this.q.far * 0.9) return; const S = this.gl.batch.solid, G = this.gl.batch.glow, o = this.o2, W = tr.W + 1.6, at = (x, y, q = 0) => { tr.at(s + q, x, y, o); return [o.x, o.y, o.z]; }, Q = (b, a, c, e, f, k, al) => { for (const p of [a, c, e, a, e, f]) this.gl.v(b, p[0], p[1], p[2], k[0], k[1], k[2], al); };
    for (const e of [-1, 1]) Q(S, at(e * W, 0), at(e * (W + 0.8), 0), at(e * (W + 0.8), 8), at(e * W, 8), [1, 0.76, 0.1], 1); for (let i = 0; i < 16; i++) { const a = -W + (i / 16) * 2 * W, b = a + W / 8, k = (i + ((this.time * 6) | 0)) & 1 ? [1, 0.76, 0.1] : [0.09, 0.09, 0.11]; Q(S, at(a, 6.3), at(b, 6.3), at(b, 7.9), at(a, 7.9), k, 1); }
    const k = 0.1 + 0.05 * Math.sin(this.time * 6); Q(G, at(-W, 0), at(W, 0), at(W, 6.3), at(-W, 6.3), [k, k * 0.76, k * 0.1], 0);
  }

  /** React to a race event with visuals. */
  event(t, c, a, b) {
    const r = this.race, P = r.p, fx = this.fx, o = this.o2; if (!c || c.s === undefined) return; const gap = Math.abs(r.tr.gap(c.s, P.s)); if (gap > 140) return; r.tr.at(c.s, c.x, c.h, o); const V = { vx: o.tx * c.v * 0.75, vz: o.tz * c.v * 0.75 }, me = c === P, add = (n) => { this.shake = Math.min(1.1, Math.max(this.shake, n)); };
    if (t === 'wall') { const s = Math.sign(c.x); fx.burst(o.x - o.tz * s, o.y + 0.6, o.z + o.tx * s, 18, 13, [1, 0.72, 0.3], { ...V, up: 3 }); if (me) add(clamp(a * 0.05, 0.3, 0.8)); }
    if (t === 'bump') { fx.burst(o.x - o.tz * (b || 0), o.y + 0.6, o.z + o.tx * (b || 0), 14, 11, [1, 0.8, 0.4], { ...V, up: 2 }); if (me) add(clamp(a * 0.05, 0.25, 0.7)); }
    if (t === 'take' || t === 'crash') { fx.burst(o.x, o.y + 0.8, o.z, 40, 24, [1, 0.6, 0.18], { ...V, up: 5, T: 0.8, s0: 0.5 }); fx.burst(o.x, o.y + 0.8, o.z, 14, 9, [0.28, 0.26, 0.26], { ...V, up: 2, T: 1.1, s0: 0.9, s1: 2.8, add: 0, a: 0.5, gr: 0 }); add(t === 'crash' ? 1.1 : 0.85); }
    if (t === 'coin') fx.burst(o.x, o.y + 1, o.z, 7, 7, [1, 0.8, 0.2], { ...V, vx: o.tx * c.v, vz: o.tz * c.v, T: 0.35, s0: 0.24, gr: 4 }); if (t === 'can') fx.burst(o.x, o.y + 1, o.z, 20, 10, [0.25, 0.65, 1], { vx: o.tx * c.v, vz: o.tz * c.v, T: 0.5, gr: 0 });
    if (t === 'land') { fx.burst(o.x, o.y + 0.1, o.z, 16, 9, [0.7, 0.68, 0.66], { ...V, up: 0.5, T: 0.7, s0: 0.5, s1: 1.9, add: 0, a: 0.3, gr: 0 }); if (me) add(clamp(a * 0.05, 0.25, 0.75)); } if (t === 'pad' || t === 'mini' || t === 'nitro') { if (me) add(0.35); }
    if (t === 'finish') for (let i = 0; i < 5; i++) for (const k of [[1, 0.3, 0.12], [1, 0.76, 0.1], [0.1, 0.7, 0.62], [0.96, 0.94, 0.88]]) { r.tr.at(c.s + 6 + i * 7, (i - 2) * 3, 4, o); fx.burst(o.x, o.y, o.z, 9, 13, k, { up: 5, T: 2.4, s0: 0.24, s1: 0.18, add: 0, gr: 5 }); }
  }

  // ---- garage
  showCar(id, style) { this.stand0 = [id, style]; const k = id + JSON.stringify(style); if (this.stK === k) return; this.stK = k; this.gl.free(this.stM); this.stM = this.gl.mesh(carMesh(id, style, 2)); if (this.stId !== id) { this.pop = 1; this.stId = id; } this.stGlow = style.glow && hex(style.glow); }
  /** Matrix for a car standing on the turntable. flip mirrors it under the floor. */
  stand(yaw, y, flip) { const o = this.o2; o.x = 0; o.y = y; o.z = 0; o.slope = o.bank = 0; o.tx = Math.sin(yaw); o.tz = Math.cos(yaw); const m = this.mat(o, 0, 0); if (flip) { m[5] = -1; m[13] = -y - 0.02; } return m; }
  garage(dt, off, drag) {
    const g = this.gl, cam = this.cam; this.time += dt; this.pop = damp(this.pop || 0, 0, 5, dt); this.yaw += drag ? drag : dt * 0.28; this.sx = damp(this.sx, off.x, 6, dt); this.sy = damp(this.sy, off.y, 6, dt); this.sr2 = damp(this.sr2 ?? off.r, off.r, 6, dt); const asp = g.w / g.h;
    cam.pos[0] = 0; cam.pos[1] = 1.55; cam.pos[2] = this.sr2; cam.at[0] = 0; cam.at[1] = 0.6; cam.at[2] = 0; cam.roll = 0; cam.ox = this.sx; cam.oy = this.sy; cam.fov = asp < 0.85 ? 0.95 : 0.72; g.begin(cam, this.studio.env); g.world('wall', 0, 0);
    const y = this.pop * 0.9, yaw = this.yaw + this.pop * 1.4; if (this.stM && this.tier) { g.cars(); g.car(this.stM, this.stand(yaw, y, true), 0, 0.35, 0.3); } g.world('floor', 0, 0, null, false, 0.84);
    if (this.stM) { g.cars(); const m = this.stand(yaw, y); g.car(this.stM, m, 0, 0.35, 0.3); const f = [-m[8], 0, -m[10]], r = [m[0], 0, m[2]]; this.fx.blob(g, 0, 0.02, 0, f, r, 2.6, 1.3, [0, 0, 0], 0.62, false); if (this.stGlow) this.fx.blob(g, 0, 0.03, 0, f, r, 3.1, 1.9, this.stGlow, 0.6, true); }
    g.end();
  }
  /** Small cut-out picture of a car for the menus, rendered once per style and cached. Returns a data URL. */
  shot(id, style) {
    const key = id + JSON.stringify(style), had = this.shots[id]; if (had && had.key === key) return had.url; const g = this.gl, C = g.canvas, W = Math.min(300, C.width), H = Math.round(W * 0.44); if (W < 60 || C.height < H) return '';
    const keep = [g.w, g.h], cam = { pos: [-4.6, 1.75, -5.6], at: [0, 0.52, 0], fov: 0.315, roll: 0 }, mesh = g.mesh(carMesh(id, style, 1)), px = []; if (!this.cut) { this.cut = document.createElement('canvas'); this.cutX = this.cut.getContext('2d', { willReadFrequently: true }); } this.cut.width = W; this.cut.height = H;
    g.w = W; g.h = H; for (const fog of [[0, 0, 0], [1, 1, 1]]) { g.begin(cam, { ...this.studio.env, fog, dens: 0 }); g.cars(); const o = this.o2; o.x = o.y = o.z = o.slope = o.bank = 0; o.tx = 0; o.tz = -1; g.car(mesh, this.mat(o, 0, 0), 0, 0.3, 0.6); this.cutX.drawImage(C, 0, C.height - H, W, H, 0, 0, W, H); px.push(this.cutX.getImageData(0, 0, W, H)); }
    [g.w, g.h] = keep; g.free(mesh); const [a, b] = px.map((p) => p.data); for (let i = 0; i < a.length; i += 4) { const al = 255 - (b[i + 1] - a[i + 1]), k = al > 3 ? 255 / al : 0; a[i] *= k; a[i + 1] *= k; a[i + 2] *= k; a[i + 3] = al > 3 ? al : 0; } // black and white backdrops give the transparency
    this.cutX.putImageData(px[0], 0, 0); const url = this.cut.toDataURL(); this.shots[id] = { key, url }; return url;
  }
}
