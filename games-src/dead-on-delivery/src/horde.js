// The undead: spawning, brains, animation, damage, dismemberment and boss fights.
import * as THREE from 'three';
import { scene, toon } from './render.js';
import { WALKERS, SPECIALS, BOSSES } from './cast.js';
import { ENEMIES, BOSS_INFO, ROUTES, hpScale, dmgScale, BOSS_HP } from './data.js';
import * as fx from './fx.js';
import { play } from './audio.js';
import { rand, pick, clamp, damp, dampAng, angDiff, lerp, TAU, fmt } from './util.js';

const cache = {}; // built models, kept between routes
const model = (k, f) => (cache[k] ||= f());
const A = new THREE.Matrix4(), B = new THREE.Matrix4(), T = new THREE.Matrix4(), HM = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S1 = new THREE.Vector3(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), COL = new THREE.Color(), WHITE = new THREE.Color(7, 7, 7);
const local = (m, x, y, z, rx, ry, rz, s = 1) => m.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S1.setScalar(s));

export class Horde {
  constructor(G, route) {
    this.G = G; this.list = []; this.gibs = []; this.free = []; this.shots = []; this.route = route; const R = ROUTES[route];
    this.kinds = {}; WALKERS[R.id].forEach((f, i) => { this.kinds[`walker${i}`] = model(`${R.id}${i}`, f); });
    for (const k of new Set([...R.pool.map((p) => p[0]), 'tipper', 'hand', 'runner', ...(R.boss === 'manager' ? ['bomber'] : [])])) this.kinds[k] = model(k, SPECIALS[k]);
    this.kinds.boss = model(`boss-${R.boss}`, BOSSES[R.boss]);
    let v = 0, i = 0; for (const k in this.kinds) for (const p in this.kinds[k].parts) { v += this.kinds[k].parts[p].attributes.position.count; i += this.kinds[k].parts[p].index.count; }
    this.mesh = new THREE.BatchedMesh(1100, v, i, toon({ rim: 0.32 })); this.mesh.castShadow = true; this.mesh.receiveShadow = false; this.mesh.sortObjects = false; this.mesh.frustumCulled = false;
    this.ids = {}; for (const k in this.kinds) { this.ids[k] = {}; for (const p in this.kinds[k].parts) this.ids[k][p] = this.mesh.addGeometry(this.kinds[k].parts[p]); }
    this.mesh.setColorAt; scene.add(this.mesh); this.grid = new Map(); this.n = 0;
  }
  dispose() { scene.remove(this.mesh); this.mesh.dispose(); this.mesh.material.dispose(); }
  take(geo) { let id; if (this.free.length) { id = this.free.pop(); this.mesh.setGeometryIdAt(id, geo); this.mesh.setVisibleAt(id, true); } else { if (this.n >= 1090) return -1; id = this.mesh.addInstance(geo); this.n++; } this.mesh.setColorAt(id, COL.setRGB(1, 1, 1)); return id; }
  give(id) { if (id < 0) return; this.mesh.setVisibleAt(id, false); this.free.push(id); }

  spawn(type, x, z, o = {}) {
    const kind = type === 'boss' ? 'boss' : type === 'walker' ? `walker${(Math.random() * 3) | 0}` : type; if (!this.kinds[kind]) return null;
    const m = this.kinds[kind], boss = type === 'boss', info = boss ? BOSS_INFO[ROUTES[this.route].boss] : ENEMIES[type], G = this.G, w = G.wave;
    const elite = o.elite || false, sc = m.scale * (elite ? 1.5 : rand(0.95, 1.06)) * (o.scale || 1);
    const hp = boss ? info.hp * BOSS_HP * hpScale(this.route, 1) * (o.hpMul || 1) : info.hp * hpScale(this.route, w) * (elite ? 6 : 1) * (o.hpMul || 1);
    const e = {
      type, kind, m, info, boss, elite, scale: sc, hp, max: hp, lag: 1, x, z, y: 0, vy: 0, kx: 0, kz: 0, yaw: Math.atan2(G.player.x - x, G.player.z - z), speed: (boss ? 2.6 : info.speed) * rand(0.88, 1.14) * (1 + w * 0.012) * (elite ? 0.85 : 1),
      dmg: (boss ? 22 : info.dmg) * dmgScale(this.route, boss ? 1 : w) * (elite ? 1.5 : 1), r: boss ? 1.25 : info.r * (elite ? 1.4 : 1), h: (m.rig === 'hand' ? 0.32 : m.rig === 'crow' ? 0.35 : 1.75) * sc, st: 'rise', t: 0, ph: rand(TAU), flash: 0, stun: 0, frozen: 0, chill: 0, burn: 0, burnT: 0, atk: rand(0.2, 0.8), cd: rand(1, 3), swing: 0, tilt: 0, spin: 0, squash: 0, lost: {}, parts: {}, head: new THREE.Vector3(x, 1.7, z), shown: 0, shield: info.shield ? info.shield * hpScale(this.route, w) : 0, float: 0, buff: 0, groan: rand(2, 9), alive: true, fly: info.fly, launched: 0,
    };
    e.shieldMax = e.shield;
    if (e.fly) { e.y = 9; e.st = 'walk'; e.hover = rand(1.9, 2.7); }
    for (const p in m.parts) if (p !== 'extra' || type === 'riot') e.parts[p] = this.take(this.ids[kind][p]);
    if (!e.fly) { fx.burst(x, 0.1, z, [0x6a5a4a, 0x8a7a64], boss ? 40 : 7, boss ? 9 : 3.4, boss ? 0.4 : 0.14); fx.puff(x, 0.1, z, 0xc8b89a, boss ? 1.6 : 0.4, boss ? 14 : 3, boss ? 2 : 0.4); }
    this.list.push(e); if (boss) { e.moveI = 0; e.cd = 2.2; this.bossE = e; } return e;
  }

  // ---- damage ----
  /** o: {head, crit, dx, dz, push, src, quiet}. Returns true if it died. */
  damage(e, dmg, o = {}) {
    if (!e.alive || e.st === 'rise' && e.boss) return false; const G = this.G;
    if (e.frozen > 0 && o.src !== 'burn') { dmg *= 1.6; }
    if (e.float > 0 && o.src !== 'burn' && o.src !== 'bubble') { dmg *= 2; e.float = 0; e.stun = 0.3; play('pop'); fx.burst(e.x, e.y + 1, e.z, [0xc8f4ff, 0xffffff], 12, 4, 0.08); }
    if (e.shield > 0 && !o.pass) {
      const f = o.dx === undefined ? 0 : -(o.dx * Math.sin(e.yaw) + o.dz * Math.cos(e.yaw));
      if (f > 0.25 && o.src !== 'boom') { e.shield -= dmg; play('shield'); fx.burst(e.x + Math.sin(e.yaw) * 0.6, e.y + 1.1, e.z + Math.cos(e.yaw) * 0.6, 0xffe27a, 3, 4, 0.06); e.shown = 2; if (e.shield <= 0) this.dropShield(e, o); return false; }
    }
    e.hp -= dmg; e.flash = 0.085; e.shown = e.boss ? 0 : 2.4; e.squash = Math.max(e.squash, 0.16);
    if (!o.quiet) { G.stat.damage += dmg; if (G.save.set.numbers) fx.number(o.x ?? e.x, o.y ?? e.y + e.h * 0.9, o.z ?? e.z, fmt(Math.max(1, dmg)), o.head ? 0xffd21f : o.crit ? 0xff8a3a : o.color || 0xffffff, (o.head || o.crit ? 0.5 : 0.33) * (e.boss ? 1.5 : 1)); }
    if (o.push && !e.boss) { const k = o.push / (e.info.v > 5 || e.elite ? 5 : e.info.v > 2.9 ? 2 : 1); e.kx += (o.dx || 0) * k; e.kz += (o.dz || 0) * k; }
    if (e.m.rig === 'biped' && !e.boss && e.hp > 0) { const f = e.hp / e.max; if (f < 0.55 && !e.lost.armL && Math.random() < 0.5) this.drop(e, 'armL', o); else if (f < 0.3 && !e.lost.armR && Math.random() < 0.4) this.drop(e, 'armR', o); }
    if (e.hp <= 0) { this.kill(e, o); return true; }
    return false;
  }
  drop(e, part, o = {}, pow = 1) { const id = e.parts[part]; if (id === undefined || id < 0) return; delete e.parts[part]; e.lost[part] = true; this.mesh.getMatrixAt(id, T); this.gib(id, T, (o.dx || 0) * 4 * pow + rand(-2, 2), rand(3, 6) * pow, (o.dz || 0) * 4 * pow + rand(-2, 2)); fx.burst(T.elements[12], T.elements[13], T.elements[14], e.m.goo, 6, 3, 0.1); }
  gib(id, m, vx, vy, vz) { if (id < 0) return; const g = { id, p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), vx, vy, vz, ax: new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), w: rand(5, 16), t: 0, life: rand(1.3, 2.4), n: 0 }; m.decompose(g.p, g.q, g.s); this.mesh.setColorAt(id, COL.setRGB(1, 1, 1)); this.gibs.push(g); }
  dropShield(e, o) { e.shield = 0; this.drop(e, 'extra', o, 1.2); play('clank'); e.stun = 0.7; fx.puff(e.x, 1.2, e.z, 0xffffff, 0.4, 4); }
  kill(e, o = {}) {
    if (!e.alive) return; e.alive = false; const G = this.G, big = e.boss ? 2.4 : e.elite ? 1.5 : 1, src = o.src || 'gun', goo = e.m.goo, cy = e.y + e.h * 0.55;
    const pow = (src === 'boom' ? 1.9 : src === 'boot' ? 1.5 : 1) * (0.8 + Math.random() * 0.4), px = (o.dx || 0) * 5 * pow, pz = (o.dz || 0) * 5 * pow;
    if (e.frozen > 0) { play('shatter'); fx.burst(e.x, cy, e.z, [0xc8f4ff, 0x8fd8ff, 0xffffff], 20, 7, 0.2 * big); }
    for (const p in e.parts) { const id = e.parts[p]; if (id < 0) continue; this.mesh.getMatrixAt(id, T); const headPop = p === 'head' && o.head; this.gib(id, T, px * (headPop ? 0.4 : 1) + rand(-3, 3) * pow, headPop ? rand(9, 12) : rand(2.5, 7) * pow, pz * (headPop ? 0.4 : 1) + rand(-3, 3) * pow); }
    fx.burst(e.x, cy, e.z, [goo, goo, new THREE.Color(goo).multiplyScalar(0.7).getHex()], e.boss ? 70 : 13, 5.5 * Math.sqrt(big), 0.15 * big, { dx: px * 0.5, dz: pz * 0.5 });
    fx.puff(e.x, cy, e.z, goo, 0.42 * big, e.boss ? 16 : 4, 0.35 * big, 0.36);
    if (!e.fly || e.y < 1) fx.splat(e.x + px * 0.1, G.world.floor(e.x, e.z, e.y + 0.3), e.z + pz * 0.1, goo, rand(0.8, 1.3) * big);
    play(o.head ? 'head' : 'kill'); this.list.splice(this.list.indexOf(e), 1); if (this.bossE === e) this.bossE = null;
    if (e.info.burst) { G.after(0.02, () => G.explode(e.x, 0.6, e.z, 3.6, e.max * 0.9, { goo: true, hurt: e.dmg, src: 'boom' })); }
    if (e.info.fuse && src !== 'fuse') G.after(0.05, () => G.explode(e.x, 0.8, e.z, 3.8, e.max * 1.8, { hurt: e.dmg * 0.5, src: 'boom' }));
    G.onKill(e, o);
  }
  /** Everything within r of a point. */
  near(x, z, r, fn) { for (let i = this.list.length - 1; i >= 0; i--) { const e = this.list[i]; if (!e) continue; const dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz) - e.r * (e.boss ? 1 : 0.5); if (d < r) fn(e, Math.max(0, d), dx, dz); } }
  /** Ray against heads and bodies. */
  cast(o, d, max, out, pad = 0.06) {
    out.length = 0;
    for (const e of this.list) {
      if (e.st === 'rise' && e.t < 0.25) continue;
      const hr = (e.m.rig === 'biped' ? 0.225 : 0) * e.scale + pad; let t = -1, head = false;
      if (e.m.rig === 'biped' && !e.lost.head) { V.copy(e.head).sub(o); const b = V.dot(d), c = V.lengthSq() - b * b; if (b > 0 && c < hr * hr) { t = b - Math.sqrt(hr * hr - c); head = true; } }
      // body: closest approach between the ray and a vertical segment
      const r = (e.m.rig === 'biped' ? (e.type === 'bloater' ? 0.62 : e.type === 'brute' ? 0.46 : e.boss ? 0.42 : 0.29) : 0.3) * e.scale + pad, y0 = e.y + r * 0.6, y1 = e.y + e.h * (e.m.rig === 'biped' ? 0.78 : 1), wx = o.x - e.x, wz = o.z - e.z, dd = d.x * d.x + d.z * d.z, tt = dd > 1e-6 ? -(wx * d.x + wz * d.z) / dd : 0;
      if (tt > 0 || Math.hypot(wx, wz) < r) { const k = Math.max(0, tt), cx = wx + d.x * k, cz = wz + d.z * k, hy = o.y + d.y * k, c2 = cx * cx + cz * cz; if (c2 < r * r && hy > y0 - r && hy < y1 + r * 0.5) { const tb = Math.max(0.01, k - Math.sqrt(r * r - c2) * 0.9); if (t < 0 || tb < t - 0.25) { t = tb; head = false; } } }
      if (t >= 0 && t < max) out.push({ e, t, head });
    }
    return out.sort((a, b) => a.t - b.t);
  }

  // ---- frame ----
  update(dt) {
    const G = this.G, pl = G.player, W = G.world, L = this.list, g = this.grid; g.clear();
    for (const e of L) { const k = ((e.x + 60) / 1.6 | 0) * 256 + ((e.z + 60) / 1.6 | 0); const c = g.get(k); if (c) c.push(e); else g.set(k, [e]); }
    for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (!e) continue; this.think(e, dt, pl, W, G); if (e.alive) this.pose(e, dt); }
    for (let i = this.gibs.length - 1; i >= 0; i--) {
      const p = this.gibs[i]; p.t += dt; if (p.t > p.life) { this.give(p.id); this.gibs.splice(i, 1); continue; }
      p.vy -= 22 * dt; p.p.x += p.vx * dt; p.p.y += p.vy * dt; p.p.z += p.vz * dt; if (p.p.y < 0.14) { p.p.y = 0.14; if (p.vy < -4 && p.n++ < 1) fx.splat(p.p.x, 0, p.p.z, 0x8fe03a, 0.3); p.vy *= -0.4; p.vx *= 0.6; p.vz *= 0.6; p.w *= 0.6; }
      Q.setFromAxisAngle(p.ax, p.w * dt); p.q.premultiply(Q); const s = clamp((p.life - p.t) * 4, 0.001, 1); this.mesh.setMatrixAt(p.id, T.compose(p.p, p.q, S1.copy(p.s).multiplyScalar(s)));
    }
    this.updateShots(dt, G, pl);
  }
  think(e, dt, pl, W, G) {
    e.t += dt; e.flash -= dt; e.shown -= dt; e.swing = Math.max(0, e.swing - dt * 2.6); e.squash = damp(e.squash, 0, 14, dt); e.lag = damp(e.lag, e.hp / e.max, 7, dt); e.buff -= dt;
    if (e.burn > 0) { e.burn -= dt; e.burnT -= dt; if (e.burnT <= 0) { e.burnT = 0.3; fx.puff(e.x, e.y + e.h * 0.6, e.z, pick([0xffa92e, 0xff6a2a]), 0.2 * e.scale, 2, 0.25, 0.4, 3); if (this.damage(e, e.burnD, { src: 'burn', color: 0xffa04a })) return; } }
    if (e.chill > 0) e.chill = Math.max(0, e.chill - dt * 0.5);
    if (e.st === 'rise') { if (e.t > (e.boss ? 1.5 : 0.75)) { e.st = 'walk'; if (e.boss) { play('roar'); G.shake(1.2); fx.ringWave(e.x, e.z, 13, 0.6, 0xffffff); } } return; }
    if ((e.groan -= dt) < 0) { e.groan = rand(6, 16); if (!e.boss && Math.hypot(pl.x - e.x, pl.z - e.z) < 14) play(e.type === 'crow' ? 'caw' : 'groan'); }
    const dx = pl.x - e.x, dz = pl.z - e.z, d = Math.hypot(dx, dz) || 0.01, fl = W.floor(e.x, e.z, e.y);
    // knockback and flight
    const kn = Math.hypot(e.kx, e.kz);
    if (kn > 0.05) { e.x += e.kx * dt; e.z += e.kz * dt; if (e.launched > 0 && kn > 5) this.bowl(e, G); const f = Math.exp(-(e.y > fl + 0.05 ? 0.6 : 7) * dt); e.kx *= f; e.kz *= f; }
    if (e.launched > 0) e.launched -= dt;
    if (e.float > 0) { e.float -= dt; e.y = damp(e.y, 1.7 + Math.sin(e.t * 3) * 0.15, 3, dt); e.vy = 0; e.tilt = Math.sin(e.t * 2) * 0.4; W.resolve(e, e.r); return; }
    if (!e.fly) { if (e.y > fl + 0.02 || e.vy > 0) { e.vy -= 24 * dt; e.y += e.vy * dt; if (e.y <= fl) { const v = e.vy; e.y = fl; e.vy = 0; if (e.leapHit) { e.leapHit(); e.leapHit = null; } else if (v < -9 && !e.boss) { fx.puff(e.x, fl + 0.1, e.z, 0xe8e0d0, 0.3, 3); e.stun = Math.max(e.stun, 0.5); } e.spin = 0; } } else e.y = fl; }
    if (e.launched > 0 && e.y > fl + 0.1) { e.spin += dt * 11; const c = W.resolve(e, e.r); if (c && kn > 7) { e.kx *= -0.3; e.kz *= -0.3; this.damage(e, e.max * 0.35 + G.bootDmg() * 0.6, { src: 'boot' }); G.shake(0.25); } return; }
    if (!e.boss) e.tilt = damp(e.tilt, 0, 8, dt);
    if (e.frozen > 0) { e.frozen -= dt; W.resolve(e, e.r); return; }
    if (e.stun > 0) { e.stun -= dt; W.resolve(e, e.r); return; }
    const dr = W.drift(e); if (dr && !e.boss) { e.x += dr[0] * dt; e.z += dr[1] * dt; }
    if (e.boss) return this.boss(e, dt, d, dx, dz, pl, G, W);
    const slow = (1 - Math.min(0.75, e.chill)) * (e.buff > 0 ? 1.45 : 1) * (W.inWater(e.x, e.z) ? 0.75 : 1); let sp = e.speed * slow, mx = dx / d, mz = dz / d, face = Math.atan2(dx, dz), go = true;
    const I = e.info;
    if (e.charging) { e.charging -= dt; e.x += e.cx * 12.5 * dt; e.z += e.cz * 12.5 * dt; e.ph += dt * 18; if (Math.random() < 0.4) fx.puff(e.x, 0.1, e.z, 0xe0d4c0, 0.35, 1); if (d < e.r + 0.7 && pl.y < 1.6) { G.hurt(e.dmg, e, 9); e.charging = 0; e.stun = 0.6; } if (W.resolve(e, e.r)) { e.charging = 0; e.stun = 1.4; G.shake(0.5); play('clank'); } if (e.charging <= 0) e.charging = 0; return; }
    if (e.wind > 0) { e.wind -= dt; e.yaw = dampAng(e.yaw, e.windYaw ?? face, 10, dt); e.swing = 0.6; if (e.wind <= 0) e.windFn?.(); return; }
    if (I.flee) { e.life = (e.life ?? 17) - dt; if (e.life <= 0) { fx.puff(e.x, 0.8, e.z, 0xffd21f, 0.6, 8); this.remove(e); return; } if ((e.turn = (e.turn || 0) - dt) < 0) { e.turn = rand(0.5, 1.3); e.fd = Math.atan2(-dx, -dz) + rand(-1, 1); if (Math.abs(e.x) > W.hx - 5 || Math.abs(e.z) > W.hz - 5) e.fd = Math.atan2(-e.x, -e.z) + rand(-0.8, 0.8); } mx = Math.sin(e.fd); mz = Math.cos(e.fd); face = e.fd; if (d > 15) sp *= 0.35; if (Math.random() < dt * 7) fx.burst(e.x, 1, e.z, 0xffe27a, 1, 2, 0.07); }
    else if (I.fly) {
      const ty = d < 6 ? pl.y + 1.0 : e.hover + Math.sin(e.t * 2 + e.ph) * 0.5; e.y = damp(e.y, ty, 2.4, dt);
      if (d < 1.2 && Math.abs(e.y - pl.y - 0.9) < 1.1 && (e.atk -= dt) <= 0) { G.hurt(e.dmg, e, 2); e.atk = 1.5; e.kx = -mx * 11; e.kz = -mz * 11; e.y += 0.8; }
      const c = Math.cos(e.ph + e.t) * 0.7; const a = mx; mx += mz * c * (d > 5 ? 1 : 0.2); mz -= a * c * (d > 5 ? 1 : 0.2);
    } else {
      const see = W.clear(e.x, e.z, pl.x, pl.z); if (!see) { if (W.steer(e.x, e.z, V)) { mx = V.x; mz = V.z; face = Math.atan2(mx, mz); } }
      if (I.range) { if (d < I.range && see && (e.cd -= dt) <= 0) { e.cd = rand(2.2, 3.4); e.wind = 0.55; e.windYaw = undefined; e.windFn = () => this.spit(e, pl, G); return; } if (d < 7 && see) { mx *= -0.7; mz *= -0.7; } else if (d < I.range * 0.7 && see) { const a = mx; mx = mz * 0.5; mz = -a * 0.5; } }
      if (I.leap && d < 11 && d > 3.4 && (e.cd -= dt) <= 0) { e.cd = rand(2.4, 4); const tx = pl.x + pl.vx * 0.35, tz = pl.z + pl.vz * 0.35; fx.warnCircle(tx, tz, 1.7, 1.0); e.wind = 0.4; e.windYaw = Math.atan2(tx - e.x, tz - e.z); e.windFn = () => { const T2 = 0.62; e.vy = 24 * T2 / 2; e.y += 0.05; e.kx = (tx - e.x) / T2 * 1.2; e.kz = (tz - e.z) / T2 * 1.2; play('jump'); e.leapHit = () => { e.kx = e.kz = 0; fx.ringWave(e.x, e.z, 2, 0.3, 0xffc93a); G.shake(0.12); if (Math.hypot(G.player.x - e.x, G.player.z - e.z) < 1.8 && G.player.y < 1) G.hurt(e.dmg, e, 5); }; }; return; }
      if (e.leapHit) return;
      if (I.charge && d < 15 && d > 5 && see && (e.cd -= dt) <= 0) { e.cd = rand(4.5, 7); const ry = Math.atan2(dx, dz), len = Math.min(17, d + 6); fx.warnLane(e.x, e.z, ry, len, 2, 0.95); e.windYaw = ry; e.wind = 0.95; play('scream'); e.windFn = () => { e.cx = Math.sin(ry); e.cz = Math.cos(ry); e.charging = len / 12.5; }; return; }
      if (I.buff && (e.cd -= dt) <= 0) { e.cd = rand(6, 8); e.swing = 1; play('scream'); fx.ringWave(e.x, e.z, 9, 0.5, 0xf08aff); this.near(e.x, e.z, 9, (q) => { if (!q.boss) { q.buff = 5; fx.puff(q.x, q.y + 1.8, q.z, 0xf08aff, 0.16, 2, 0.2); } }); }
      if (I.heal && (e.cd -= dt) <= 0) { e.cd = rand(3.2, 4.4); let n = 0; this.near(e.x, e.z, 8, (q) => { if (q !== e && !q.boss && q.hp < q.max && n < 6) { n++; q.hp = Math.min(q.max, q.hp + q.max * 0.4); fx.lightning(V.set(e.x, 1.5, e.z), V2.set(q.x, q.y + 1.2, q.z), 0x7af0c0, 0.06, 0.25); fx.puff(q.x, q.y + 1.6, q.z, 0x7af0c0, 0.18, 3, 0.3); } }); if (n) { fx.ringWave(e.x, e.z, 8, 0.5, 0x7af0c0); play('heal'); } }
      if (I.fuse && d < 2.7) { e.wind = 0.55; play('fuse'); fx.warnCircle(e.x, e.z, 3.6, 0.55, 0xff6a1a).follow = e; e.windFn = () => { const o = { src: 'fuse' }; const { x, z } = e; this.kill(e, o); G.explode(x, 0.8, z, 3.8, e.max * 1.8, { hurt: e.dmg, src: 'boom' }); }; return; }
      const reach = e.r + 0.95 * e.scale;
      if (d < reach && Math.abs(pl.y - e.y) < 1.5) { go = false; if ((e.atk -= dt) <= 0) { e.atk = I.low ? 0.8 : 1.05; e.swing = 1; G.after(0.2, () => { if (e.alive && e.stun <= 0 && Math.hypot(G.player.x - e.x, G.player.z - e.z) < reach + 0.55 && Math.abs(G.player.y - e.y) < 1.6) G.hurt(e.dmg, e, 3); }); } } else if (d < reach + 1.4 && pl.y > e.y + 1.2 && pl.grounded && e.vy === 0 && Math.random() < dt * 1.4) { e.vy = 10; e.y += 0.05; e.kx = mx * 5; e.kz = mz * 5; }
      if (I.hop && go && e.vy === 0 && d < 4 && d > 1.4 && Math.random() < dt * 1.6) { e.vy = 6; e.y += 0.03; e.kx = mx * 4; e.kz = mz * 4; }
    }
    // spread out
    let sx = 0, sz = 0; const cx = (e.x + 60) / 1.6 | 0, cz = (e.z + 60) / 1.6 | 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = this.grid.get((cx + i) * 256 + cz + j); if (c) for (const q of c) { if (q === e) continue; const ax = e.x - q.x, az = e.z - q.z, dd = Math.hypot(ax, az) || 0.01, m = (e.r + q.r) * 1.08; if (dd < m) { const f = (m - dd) / m / dd; sx += ax * f; sz += az * f; } } }
    if (go) { e.x += mx * sp * dt; e.z += mz * sp * dt; e.ph += dt * sp * (e.m.rig === 'hand' ? 5 : 2.6) / Math.sqrt(e.scale); } e.x += sx * 5.5 * dt; e.z += sz * 5.5 * dt; e.moving = go ? sp : 0;
    e.yaw = dampAng(e.yaw, face, 9, dt); if (!I.fly) W.resolve(e, e.r); else { e.x = clamp(e.x, -W.hx, W.hx); e.z = clamp(e.z, -W.hz, W.hz); }
  }
  remove(e) { e.alive = false; for (const p in e.parts) this.give(e.parts[p]); this.list.splice(this.list.indexOf(e), 1); if (this.bossE === e) this.bossE = null; }
  /** A launched body knocks others over. */
  bowl(e, G) { this.near(e.x, e.z, 0.7, (q) => { if (q === e || q.boss || q.launched > 0 || Math.abs(q.y - e.y) > 1.7 || q.fly) return; const k = Math.hypot(e.kx, e.kz); q.launched = 0.7; q.vy = 5; q.y += 0.05; q.kx = e.kx * 0.75 + rand(-2, 2); q.kz = e.kz * 0.75 + rand(-2, 2); e.kx *= 0.88; e.kz *= 0.88; G.onStrike(q); this.damage(q, G.bootDmg() * 0.8, { src: 'boot', dx: e.kx / k, dz: e.kz / k }); }); }
  spit(e, pl, G) { if (!e.alive) return; const x = pl.x + pl.vx * 0.4, z = pl.z + pl.vz * 0.4, t = 0.95; fx.warnCircle(x, z, 1.7, t, 0x5cf07a); play('spit'); const s = e.head; this.shot({ x: s.x, y: s.y, z: s.z, vx: (x - s.x) / t, vz: (z - s.z) / t, vy: (0 - s.y + 0.5 * 18 * t * t) / t, g: 18, r: 1.7, dmg: e.dmg, c: 0x5cf07a, s: 0.26 }); }

  // ---- enemy projectiles (drawn as puffs so they need no extra meshes) ----
  shot(o) { o.t = 0; this.shots.push(o); }
  updateShots(dt, G, pl) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.t += dt; s.vy -= (s.g || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; let end = s.t > 6 || s.y <= 0.05;
      fx.puff(s.x, s.y, s.z, s.c, s.s, 1, 0.02, 0.09, 0); if (Math.random() < 0.4) fx.puff(s.x, s.y, s.z, s.c, s.s * 0.5, 1, 0.1, 0.3, 0);
      if (!s.g && Math.hypot(pl.x - s.x, pl.z - s.z) < 0.55 && Math.abs(pl.y + 0.9 - s.y) < 1) { G.hurt(s.dmg, s, 3); end = true; }
      if (end) { this.shots.splice(i, 1); if (s.r) { if (Math.hypot(pl.x - s.x, pl.z - s.z) < s.r && pl.y < 1.2) G.hurt(s.dmg, s, 3); fx.burst(s.x, 0.2, s.z, s.c, 10, 5, 0.12); fx.puff(s.x, 0.3, s.z, s.c, 0.5, 5, 0.6); fx.splat(s.x, 0, s.z, s.c, s.r * 0.9); if (s.boom) { fx.explosion(s.x, 0.2, s.z, s.r); play('boom'); G.shake(0.3); } } }
    }
  }

  // ---- bosses ----
  boss(e, dt, d, dx, dz, pl, G, W) {
    const face = Math.atan2(dx, dz), rage = e.hp < e.max * 0.45; if (rage && !e.rage) { e.rage = true; play('roar'); G.shake(1); G.ui.banner('ENRAGED!', '#ff3d4a'); fx.ringWave(e.x, e.z, 14, 0.6, 0xff3d4a); G.summon(6); }
    if (e.act) { e.act.t += dt; const a = e.act; a.f?.(a.t, dt); if (a.t > a.d) { e.act = null; e.cd = rand(1.1, 1.9) * (rage ? 0.6 : 1); e.pose_ = null; } W.resolve(e, e.r, 6); return; }
    e.yaw = dampAng(e.yaw, face, 4, dt); if (d > 4.2) { const sp = e.speed * (rage ? 1.35 : 1); let mx = dx / d, mz = dz / d; if (!W.clear(e.x, e.z, pl.x, pl.z) && W.steer(e.x, e.z, V)) { mx = V.x; mz = V.z; } e.x += mx * sp * dt; e.z += mz * sp * dt; e.ph += dt * 3.1; e.moving = sp; const s = Math.sin(e.ph); if (s * (e.ls || 1) < 0) { e.ls = s; G.shake(0.16); fx.puff(e.x, 0.1, e.z, 0xe0d8c8, 0.5, 2, 0.8); } } else { e.moving = 0; }
    W.resolve(e, e.r, 6); if ((e.cd -= dt) > 0) return;
    const mv = e.info.moves; let id = mv[e.moveI++ % mv.length]; if (d < 4.5 && Math.random() < 0.4) id = 'slam'; this.move(e, id, face, d, pl, G, rage);
  }
  move(e, id, face, d, pl, G, rage) {
    const q = rage ? 0.78 : 1, dm = e.dmg, act = (dd, f, pose) => { e.act = { t: 0, d: dd, f }; e.pose_ = pose; e.poseT = dd; }, ok = () => e.alive && e.act;
    const blast = (x, z, r, mul = 1, h = 1) => { fx.ringWave(x, z, r * 1.2, 0.35, 0xffffff); fx.puff(x, 0.2, z, 0xe8dcc8, r * 0.26, 9, r * 0.55, 0.5); fx.burst(x, 0.2, z, [0xd8c8b0, 0x9a8a78], 14, 7, 0.24); G.shake(0.6); play('boom'); if (Math.hypot(G.player.x - x, G.player.z - z) < r && G.player.y < h) G.hurt(dm * mul, { x, z }, 8); };
    if (id === 'slam') { const r = 5.2, T1 = 1.0 * q; const x = e.x + Math.sin(face) * Math.min(d, 4.5), z = e.z + Math.cos(face) * Math.min(d, 4.5); fx.warnCircle(x, z, r, T1); e.yaw = face; act(T1 + 0.5, null, 'slam'); G.after(T1, () => ok() && blast(x, z, r, 1.2)); }
    if (id === 'rings') { act(2.6 * q, (t) => { const n = Math.floor(t / (0.75 * q)); if (n > (e.rn ?? -1) && n < 3) { e.rn = n; const R = { r: 1, hit: false }; fx.ringWave(e.x, e.z, 22, 1.7, 0x4ad8ff); play('boom'); G.shake(0.5); const x = e.x, z = e.z; G.ticker(1.7, (k) => { R.r = 22 * (1 - (1 - k) ** 2.4); const D = Math.hypot(G.player.x - x, G.player.z - z); if (!R.hit && Math.abs(D - R.r) < 0.8 && G.player.y < 0.5 && k < 0.85) { R.hit = true; G.hurt(dm * 0.8, { x, z }, 6); } }); } }, 'stomp'); e.rn = -1; G.ui.tip('Jump the waves!'); }
    if (id === 'charge') { const L = 26, T1 = 1.05 * q; fx.warnLane(e.x, e.z, face, L, 3.6, T1); let hit = false; e.yaw = face; play('scream'); act(T1 + 1.1, (t, dt) => { if (t < T1) return; const s = 24 * dt; e.x += Math.sin(face) * s; e.z += Math.cos(face) * s; e.ph += dt * 16; e.moving = 9; fx.puff(e.x, 0.2, e.z, 0xe8dcc8, 0.6, 2, 0.8); if (!hit && Math.hypot(G.player.x - e.x, G.player.z - e.z) < 2.3 && G.player.y < 3.5) { hit = true; G.hurt(dm * 1.3, e, 13); } this.near(e.x, e.z, 1.6, (o) => { if (o !== e && !o.launched) { o.launched = 0.8; o.vy = 8; o.y += 0.05; o.kx = Math.cos(face) * rand(-9, 9); o.kz = -Math.sin(face) * rand(-9, 9); } }); G.shake(0.12); }, 'charge'); }
    if (id === 'flame') { const T1 = 0.9 * q, ang = 0.62, r = 11; fx.warnCone(e.x, e.z, face, r, ang, T1); e.yaw = face; let ht = 0; act(T1 + 1.4, (t, dt) => { if (t < T1) return; play('flame'); for (let i = 0; i < 5; i++) { const a = face + rand(-ang, ang), l = rand(2, r); fx.puff(e.x + Math.sin(a) * l, rand(0.3, 1.8), e.z + Math.cos(a) * l, pick([0xffe27a, 0xffa92e, 0xff5a2a]), 0.3 + l * 0.06, 1, 0.2, 0.4, 3); } if ((ht -= dt) < 0) { const a = Math.atan2(G.player.x - e.x, G.player.z - e.z), D = Math.hypot(G.player.x - e.x, G.player.z - e.z); if (D < r && Math.abs(angDiff(face, a)) < ang) { ht = 0.35; G.hurt(dm * 0.45, e, 2); } } }, 'cast'); }
    if (id === 'barrage') { const n = rage ? 9 : 6, c = e.m.goo; act(1.2 + n * 0.16, (t) => { const i = Math.floor((t - 0.5) / 0.16); if (i > (e.bn ?? -1) && i < n) { e.bn = i; const a = rand(TAU), l = i % 3 ? rand(1.5, 7) : 0, x = pl.x + pl.vx * 0.5 + Math.sin(a) * l, z = pl.z + pl.vz * 0.5 + Math.cos(a) * l, T2 = 1.15, sy = e.h * 0.8; fx.warnCircle(x, z, 2.1, T2); play('thump'); this.shot({ x: e.x, y: sy, z: e.z, vx: (x - e.x) / T2, vz: (z - e.z) / T2, vy: (-sy + 0.5 * 18 * T2 * T2) / T2, g: 18, r: 2.1, dmg: dm * 0.7, c, s: 0.5, boom: true }); } }, 'cast'); e.bn = -1; }
    if (id === 'summon') { act(1.3, null, 'roar'); play('roar'); G.after(0.5, () => ok() && (G.summon(rage ? 9 : 6), fx.ringWave(e.x, e.z, 10, 0.5, 0xc88aff))); }
    if (id === 'leap') { const T1 = 0.5, T2 = 0.95, x = pl.x, z = pl.z, x0 = e.x, z0 = e.z; fx.warnCircle(x, z, 5, T1 + T2); act(T1 + T2 + 0.5, (t) => { if (t < T1 || t > T1 + T2) { if (t > T1 + T2 && !e.landed) { e.landed = true; e.y = 0; blast(e.x, e.z, 5, 1.3); } return; } const k = (t - T1) / T2; e.x = lerp(x0, x, k); e.z = lerp(z0, z, k); e.y = Math.sin(k * Math.PI) * 7; }, 'leap'); e.landed = false; play('roar'); }
    if (id === 'lanes') { const n = rage ? 5 : 4, T1 = 1.1 * q; act(T1 + 0.9, null, 'slam'); for (let i = 0; i < n; i++) { const a = face + (i - (n - 1) / 2) * 0.52; fx.warnLane(e.x, e.z, a, 24, 2, T1, 0xb05aff); G.after(T1, () => { if (!ok()) return; const X = e.x, Z = e.z; for (let l = 2; l < 24; l += 2.2) fx.puff(X + Math.sin(a) * l, 0.4, Z + Math.cos(a) * l, pick([0xc88aff, 0xffffff]), 0.7, 2, 0.4, 0.4, 5); const px = G.player.x - X, pz = G.player.z - Z, al = px * Math.sin(a) + pz * Math.cos(a), of = Math.abs(px * Math.cos(a) - pz * Math.sin(a)); if (al > 0 && al < 24 && of < 1.1 && G.player.y < 1.6) G.hurt(dm, e, 6); }); } G.after(T1, () => ok() && (G.shake(0.7), play('boom'))); }
    if (id === 'spin') { const T1 = 0.9 * q; fx.warnCircle(e.x, e.z, 5, T1); let ht = 0; act(T1 + 2.4, (t, dt) => { if (t < T1) return; e.yaw += dt * 13; const a = Math.atan2(G.player.x - e.x, G.player.z - e.z); e.x += Math.sin(a) * 4.6 * dt; e.z += Math.cos(a) * 4.6 * dt; if (Math.random() < 0.5) fx.puff(e.x + Math.sin(e.yaw) * 4, 1, e.z + Math.cos(e.yaw) * 4, 0xffffff, 0.4, 1, 0.3); if (Math.floor(t * 4) !== e.sq) { e.sq = Math.floor(t * 4); play('dash'); } if ((ht -= dt) < 0 && Math.hypot(G.player.x - e.x, G.player.z - e.z) < 4.6 && G.player.y < 3) { ht = 0.7; G.hurt(dm * 0.9, e, 12); } }, 'spin'); }
    if (id === 'beam') { const T1 = 1.0 * q, L = 26; let a = face - 0.75, ht = 0; const sg = Math.random() < 0.5 ? 1 : -1; a = face - sg * 0.8; fx.warnCone(e.x, e.z, face, 20, 0.85, T1, 0xff3dc0); act(T1 + 1.7, (t, dt) => { if (t < T1) { e.yaw = dampAng(e.yaw, a, 8, dt); return; } a += sg * dt * 0.98; e.yaw = a; V.set(e.x + Math.sin(a) * 1.4, 1.1, e.z + Math.cos(a) * 1.4); V2.set(e.x + Math.sin(a) * L, 0.9, e.z + Math.cos(a) * L); fx.line(V, V2, 0xff3dc0, 0.55, 0.05); fx.line(V, V2, 0xffffff, 0.24, 0.05); fx.puff(V.x, V.y, V.z, 0xffa8e8, 0.5, 1, 0.1, 0.12); play('laser'); const px = G.player.x - e.x, pz = G.player.z - e.z, al = px * Math.sin(a) + pz * Math.cos(a), of = Math.abs(px * Math.cos(a) - pz * Math.sin(a)); if ((ht -= dt) < 0 && al > 0 && of < 0.75 && G.player.y < 1.15) { ht = 0.5; G.hurt(dm * 0.8, e, 5); } }, 'cast'); G.ui.tip('Jump the beam!'); }
  }

  // ---- pose ----
  pose(e, dt) {
    const M = this.mesh, m = e.m, j = m.j, s = e.scale, ph = e.ph, t = e.t, mv = clamp((e.moving || 0) / 4, 0.25, 1.1), stopped = e.frozen > 0; if (stopped) e.t -= dt;
    // colour: white on hit, otherwise status tint
    const c = e.flash > 0 ? 1 : e.frozen > 0 ? 2 : e.burn > 0 ? 3 : e.chill > 0.25 ? 4 : e.buff > 0 ? 5 : e.elite ? 6 : e.rage ? 7 : e.wind > 0 && e.info.fuse && Math.sin(t * 40) > 0 ? 1 : 0;
    if (c !== e.col) { e.col = c; if (c === 1) COL.copy(WHITE); else COL.setRGB(...[[1, 1, 1], 0, [0.75, 1.7, 2.5], [1.8, 0.9, 0.55], [0.8, 1.15, 1.5], [1.45, 0.85, 1.5], [1.5, 0.75, 0.7], [1.5, 0.72, 0.66]][c]); for (const p in e.parts) if (e.parts[p] >= 0) M.setColorAt(e.parts[p], COL); }
    const rise = e.st === 'rise' ? Math.min(1, t / (e.boss ? 1.4 : 0.7)) : 1, up = (rise - 1) * e.h * 1.05, sq = e.squash;
    A.makeRotationY(e.yaw); A.setPosition(e.x, e.y + up, e.z);
    if (e.tilt || e.spin) { B.makeRotationX(e.tilt - e.spin); T.makeTranslation(0, e.h * 0.5, 0); A.multiply(T).multiply(B); T.makeTranslation(0, -e.h * 0.5, 0); A.multiply(T); }
    B.makeScale(s * (1 + sq * 0.6), s * (1 - sq * 0.5), s * (1 + sq * 0.6)); A.multiply(B);
    const set = (p, mat) => { const id = e.parts[p]; if (id !== undefined && id >= 0) M.setMatrixAt(id, mat); };
    if (m.rig === 'hand') { const a = Math.sin(ph) * 0.45, h = Math.abs(Math.sin(ph)) * 0.05; T.copy(A).multiply(local(B, 0, h, 0, e.vy > 1 ? -0.5 : 0, 0, Math.sin(ph * 0.5) * 0.12)); set('torso', T); HM.copy(T).multiply(local(B, 0, 0.12, 0.06, a, 0, 0)); set('armL', HM); HM.copy(T).multiply(local(B, 0, 0.12, 0.06, -a, 0, 0)); set('armR', HM); e.head.set(e.x, e.y + 0.3, e.z); return; }
    if (m.rig === 'crow') { const a = Math.sin(t * 15 + ph) * 0.75; T.copy(A).multiply(local(B, 0, 0.2 - Math.sin(t * 15 + ph) * 0.05, 0, 0.12, 0, 0)); set('torso', T); HM.copy(T).multiply(local(B, -0.12, 0.05, 0, 0, 0, -a)); set('armL', HM); HM.copy(T).multiply(local(B, 0.12, 0.05, 0, 0, 0, a)); set('armR', HM); e.head.set(e.x, e.y + 0.4, e.z); return; }
    const run = e.type === 'runner' || e.type === 'leaper' || e.type === 'bomber' || e.type === 'tipper' || e.charging || e.speed > 4, w = Math.sin(ph), amp = (run ? 0.85 : 0.42) * mv, bob = Math.abs(Math.cos(ph)) * (run ? 0.06 : 0.03), sw = e.swing;
    let tx = run ? 0.28 : 0.14, ty = w * 0.12, tz = Math.sin(ph) * (run ? 0.04 : 0.09), hip = j.hip + bob - 0.02, hx = Math.sin(t * 1.7 + e.ph) * 0.1, hz = Math.sin(t * 1.3 + e.groan) * 0.16;
    let aL = [-1.25 + Math.sin(t * 2.3 + ph) * 0.14, 0, 0.1], aR = [-1.4 + Math.cos(t * 2 + ph) * 0.14, 0, -0.1], lL = w * amp, lR = -w * amp, kL = Math.max(0, -Math.cos(ph)) * amp * 1.5, kR = Math.max(0, Math.cos(ph)) * amp * 1.5;
    if (run) { aL = [-0.7 + w * 0.9, 0, 0.2]; aR = [-0.7 - w * 0.9, 0, -0.2]; }
    if (e.type === 'riot' && e.shield > 0) aL = [-1.35, -0.35, 0]; if (e.type === 'bloater') { aL = [-0.7, 0, 0.7]; aR = [-0.7, 0, -0.7]; }
    if (sw > 0) { const k = Math.sin(sw * Math.PI); aL[0] = lerp(aL[0], sw > 0.5 ? -2.7 : -0.7, k); aR[0] = lerp(aR[0], sw > 0.5 ? -2.7 : -0.7, k); tx += (0.5 - sw) * 0.7 * k; }
    if (e.y > 0.3 && !e.boss) { aL[0] = -2.6; aR[0] = -2.6; lL = 0.5; lR = -0.4; }
    if (rise < 1) { aL = [-2.9 + Math.sin(t * 16) * 0.3, 0, 0.1]; aR = [-2.7 - Math.sin(t * 16) * 0.3, 0, -0.1]; tx = -0.1; }
    if (e.boss) { const a = e.act, k = a ? a.t / a.d : 0; aL[0] = -0.45 + w * 0.4; aR[0] = -0.55 - w * 0.4; aL[2] = -0.12; aR[2] = 0.12;
      if (e.pose_ === 'slam') { const u = k < 0.62 ? Math.min(1, k * 3) : 1 - Math.min(1, (k - 0.62) * 8); aR[0] = lerp(-0.9, -2.9, u); aL[0] = lerp(-0.9, -2.7, u); tx = lerp(0.55, -0.3, u); } else if (e.pose_ === 'charge') { tx = 0.55; aL[0] = 0.6; aR[0] = 0.6; } else if (e.pose_ === 'cast') { aL[0] = -1.55; aR[0] = -1.6 + Math.sin(t * 18) * 0.12; tx = 0.1; } else if (e.pose_ === 'roar' || e.pose_ === 'stomp') { aL = [-0.4, 0, -1.3]; aR = [-0.4, 0, 1.3]; tx = -0.25; hx = -0.4; if (e.pose_ === 'stomp') lR = -Math.abs(Math.sin(t * 4.2)) * 1.1; } else if (e.pose_ === 'spin') { aL = [-0.1, 0, -1.5]; aR = [-0.1, 0, 1.5]; } else if (e.pose_ === 'leap') { aL[0] = aR[0] = -2.8; lL = 0.6; lR = -0.3; kL = kR = 0.9; } }
    T.copy(A).multiply(local(B, 0, hip, 0, tx, ty, tz)); set('torso', T);
    HM.copy(T).multiply(local(B, 0, j.neck, j.neckZ, hx - tx * 0.5, -ty, hz)); set('head', HM); V.set(0, 0.23, 0.02).applyMatrix4(HM); e.head.copy(V);
    HM.copy(T).multiply(local(B, -j.sh, j.shY, 0, aL[0], aL[1], aL[2])); set('armL', HM); HM.copy(T).multiply(local(B, j.sh, j.shY, 0, aR[0], aR[1], aR[2])); set('armR', HM);
    if (e.parts.extra !== undefined) { HM.copy(T).multiply(local(B, -0.08, 0.2, 0.55, 0.05, 0.08, 0)); set('extra', HM); }
    for (const [th, sh, sx, l, k] of [['thighL', 'shinL', -1, lL, kL], ['thighR', 'shinR', 1, lR, kR]]) { HM.copy(A).multiply(local(B, sx * j.leg, j.hip + bob * 0.5, 0, l, 0, 0)); set(th, HM); HM.multiply(local(B, 0, -j.thigh, 0, k + 0.05, 0, 0)); set(sh, HM); }
  }
  bars() { fx.barsBegin(); for (const e of this.list) { if (e.shown <= 0 || e.boss) continue; const y = e.y + e.h * 1.08 + 0.25; fx.bar(e.x, y, e.z, 0.95 * Math.min(1.7, Math.sqrt(e.scale)), clamp(e.hp / e.max, 0, 1), e.lag); if (e.shield > 0) fx.bar(e.x, y + 0.2, e.z, 0.95, e.shield / e.shieldMax, 0, true); } fx.barsEnd(); }
}
