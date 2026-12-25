// The rules and the physics. Nothing here draws or plays sound: it emits events, so tests and the CPU can run it.
import { W, H, BED, Terrain } from './terrain.js';
import { clamp, rng, rad } from './util.js';
import { WEAPON } from './weapons.js';

export const G = 500, SPEED = 10.4, STEP = 1 / 60, MOVES = 4, MOVE_LEN = 70;
const HX = 26, HY = 15; // hull half size

export class Tank {
  constructor(i, x) { Object.assign(this, { i, x, y: 0, vx: 0, vy: 0, tilt: 0, air: false, aim: 55, pow: 60, dir: i ? -1 : 1, moves: MOVES, mv: null, stomp: null, chalk: 0, buried: false }); }
  get cy() { return this.y - 14; }
  world(aim = this.aim) { return this.dir > 0 ? aim : 180 - aim; } // screen angle in degrees, 90 is straight up
  muzzle(aim) { const a = rad(this.world(aim)); return [this.x + Math.sin(this.tilt) * 20 + Math.cos(a) * 30, this.y - Math.cos(this.tilt) * 21 - Math.sin(a) * 30]; }
  touches(x, y, r) { return ((x - this.x) / (HX + r)) ** 2 + ((y - this.cy) / (HY + r)) ** 2 <= 1; }
}

export class Sim {
  constructor({ terrain, tanks, seed = 1, wind = 0, edges = 'open', grav = 1 }) {
    Object.assign(this, { ter: terrain, tanks, wind, edges, grav, rand: rng(seed), bodies: [], timers: [], events: [], score: [0, 0], cur: 0, time: 0, soil: [150, 104, 62], limit: 0 });
    for (const t of tanks) this.drop(t);
  }
  drop(t) { t.y = this.ter.surface(t.x); t.air = false; t.vx = t.vy = 0; this.lean(t, 1); }
  emit(t, o = {}) { o.t = t; this.events.push(o); }
  later(t, fn) { this.timers.push({ t, fn }); }
  foe(i = this.cur) { return this.tanks[1 - i]; }
  get me() { return this.tanks[this.cur]; }

  spawn(o) { const p = { x: 0, y: 0, vx: 0, vy: 0, age: 0, r: 4, look: 'shell', o: this.cur, spin: 0, jel: 0, ...o }; p.px = p.x; p.py = p.y; this.bodies.push(p); return p; }
  fire(id, aim = this.me.aim, pow = this.me.pow) {
    const t = this.me; t.aim = aim; t.pow = pow; const w = WEAPON[id], a = rad(t.world(aim)), [x, y] = t.muzzle(aim), v = pow * SPEED * (w.tr?.v || 1), s = this; // eslint-disable-line @typescript-eslint/no-this-alias -- the weapons get it as s
    this.limit = 26; this.emit('fire', { x, y, a, w: id, i: this.cur });
    const c = { s, t, w, x, y, a, v, pow, dx: Math.cos(a), dy: -Math.sin(a), side: Math.sign(Math.cos(a)) || t.dir,
      shot(o = {}, da = 0, k = 1) { const q = a + rad(da); return s.spawn({ x: t.x + (x - t.x) * 0.6, y: t.y - 21 + (y - t.y + 21) * 0.6, vx: Math.cos(q) * v * k, vy: -Math.sin(q) * v * k, g: w.tr?.g, wind: w.tr?.wind, ax: w.tr?.back ? -Math.cos(a) * v * w.tr.back : 0, inHull: true, ...o }); } };
    w.fire(c, s);
  }
  // Flies a plain shell of this weapon and reports where it lands. Changes nothing.
  trace(t, tr, aim, pow, { max = 6, stop = true, out } = {}) {
    const a = rad(t.world(aim)), v = pow * SPEED * (tr?.v || 1); let [x, y] = t.muzzle(aim); x = t.x + (x - t.x) * 0.6; y = t.y - 21 + (y - t.y + 21) * 0.6; let vx = Math.cos(a) * v, vy = -Math.sin(a) * v; const ax = (tr?.back ? -vx * tr.back : 0) + this.wind * (tr?.wind ?? 1), g = G * this.grav * (tr?.g ?? 1), dt = STEP; let n = 0;
    for (let T = 0; T < max; T += dt) {
      vx += ax * dt; vy += g * dt; const m = Math.ceil(Math.hypot(vx, vy) * dt / 5) || 1;
      for (let i = 0; i < m; i++) { x += vx * dt / m; y += vy * dt / m;
        if (this.edges === 'bounce' && (x < 0 || x > W)) { vx = -vx; x = clamp(x, 0, W); } else if (this.edges === 'wrap') x = (x + W) % W;
        if (stop && (this.ter.solid(x, y) || this.tanks[1 - t.i].touches(x, y, 3))) { out?.push([x, y]); return { x, y, vx, vy, time: T, tank: this.tanks[1 - t.i].touches(x, y, 3) }; } }
      if (out && ++n % 3 === 0) out.push([x, y]); if (x < -300 || x > W + 300) break;
    }
    return { x, y, vx, vy, time: max, out: true };
  }

  // ---- damage ----
  hurt(t, amt, quiet) {
    if (amt <= 0) return; const self = t.i === this.cur, n = self ? amt * 0.5 : amt; this.score[self ? 1 - this.cur : this.cur] += n;
    this.emit('hurt', { i: t.i, n, self, quiet });
  }
  kick(t, vx, vy) { t.vx = clamp(t.vx + vx, -340, 340); if (vy < -45) { t.vy = Math.max(-420, Math.min(t.vy, 0) + vy); t.air = true; } }
  blast(x, y, r, dmg, o = {}) {
    if (o.dig !== 0) this.ter.carve(x, y, r * (o.dig ?? 1), o.burn);
    for (const t of this.tanks) {
      if (o.spare === t.i) continue; const dx = t.x - x, dy = t.cy - y, d = Math.max(0, Math.hypot(dx, dy) - 19); if (d >= r) continue;
      const f = 1 - d / r * 0.85; this.hurt(t, dmg * f); const k = f * (o.push ?? 1) * Math.min(r, 110); if (r > 22) this.kick(t, clamp(dx / 26, -1, 1) * k * 1.3, -k * 1.7);
    }
    this.emit('boom', { x, y, r, k: o.k || 'fire' });
  }
  // A straight beam. Goes through ground when dig is set, else stops or bounces.
  ray(x, y, dx, dy, { dmg = 10, w = 4, dig = 0, bounce = 0, len = 2300, k = 'laser', skip } = {}) {
    const pts = [[x, y]], hit = new Set(); let end = null;
    for (let i = 0; i < len; i += 3) {
      x += dx * 3; y += dy * 3; if (x < -60 || x > W + 60 || y < -900 || y > H) break;
      for (const t of this.tanks) if (!(t.i === skip && i < 90) && !hit.has(t) && t.touches(x, y, w)) { hit.add(t); this.hurt(t, dmg); this.kick(t, dx * 40, 0); }
      if (this.ter.solid(x, y)) {
        if (dig) { if (i % 6 === 0) this.ter.carve(x, y, dig, 0.5); if (y > BED) break; }
        else if (bounce-- > 0) { const [nx, ny] = this.ter.normal(x, y), d = dx * nx + dy * ny; if (d < 0) { dx -= 2 * d * nx; dy -= 2 * d * ny; } this.ter.carve(x, y, 9); x += nx * 6; y += ny * 6; pts.push([x, y]); hit.clear(); this.emit('spark', { x, y }); }
        else { end = [x, y]; break; }
      }
    }
    pts.push([x, y]); this.emit('beam', { pts, k, w }); return end || [x, y];
  }
  zap(x, y, t, dmg) { this.emit('beam', { pts: [[x, y], [t.x, t.cy]], k: 'bolt', w: 3 }); this.hurt(t, dmg); }
  reflect(p, e = 0.6, fr = 0.92) { const [nx, ny] = this.ter.normal(p.x, p.y, p.r > 5 ? 8 : 6), d = p.vx * nx + p.vy * ny; if (d < 0) { const tx = p.vx - d * nx, ty = p.vy - d * ny; p.vx = tx * fr - d * e * nx; p.vy = ty * fr - d * e * ny; } p.x += nx * 1.5; p.y += ny * 1.5; }
  // Moves a body along the ground: rolling downhill, or driven at `drive`.
  crawl(p, dt, { drive = 0, slide = 0.985, up = 16, grade = 1 } = {}) {
    const t = this.ter, g = t.near(p.x, p.y, up, 8 + Math.abs(p.vx) * dt * 2);
    if (g === null) { p.vy += G * this.grav * dt; p.y += p.vy * dt; p.x += p.vx * dt; const q = t.near(p.x, p.y, 10, 0); if (q !== null) { p.y = q; p.vy = 0; } }
    else { p.y = g; p.vy = 0; const a = t.near(p.x - 7, g, 22, 24) ?? g + 24, b = t.near(p.x + 7, g, 22, 24) ?? g + 24, sl = clamp((b - a) / 14, -1.6, 1.6); if (drive) p.vx = drive; else p.vx = (p.vx + sl * G * 0.8 * grade * dt) * slide; p.x += p.vx * dt; p.slope = sl; }
    if (p.y > H || p.x < -20 || p.x > W + 20) p.dead = true;
  }

  // ---- stepping ----
  stepBody(p, dt) {
    p.px = p.x; p.py = p.y; p.age += dt; if (p.tick && p.tick(p, this, dt) === false) { p.dead = true; } if (p.dead) return;
    if (p.life && p.age > p.life) { p.dead = true; p.end?.(p, this); return; } if (p.own) return; // tick moves it itself
    p.vx += (this.wind * (p.wind ?? 1) + (p.ax || 0)) * dt; const vy = p.vy; p.vy += G * this.grav * (p.g ?? 1) * dt; if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
    if (p.apex && p.vy >= 0 && p.age > 0.05) { const f = p.apex; p.apex = null; if (f(p, this) === false) { p.dead = true; return; } }
    const n = Math.ceil(Math.hypot(p.vx, p.vy) * dt / 2.6) || 1, h = dt / n;
    for (let i = 0; i < n; i++) {
      const ox = p.x, oy = p.y; p.x += p.vx * h; p.y += p.vy * h;
      if (this.edges === 'bounce' && (p.x < 0 || p.x > W)) { p.x = clamp(p.x, 0, W); p.vx = -p.vx; this.emit('bounce', { x: p.x, y: p.y }); }
      else if (this.edges === 'wrap' && (p.x < 0 || p.x >= W)) { p.x = (p.x + W) % W; p.px = p.x; }
      if (!p.noTank) { let on = false; for (const t of this.tanks) if (t.touches(p.x, p.y, p.r * 0.6)) { if (t.i === p.o && p.inHull) { on = true; continue; } this.land(p, t); if (p.dead || p.jump) { p.jump = false; return; } } if (!on) p.inHull = false; }
      if (!p.ghost && this.ter.solid(p.x, p.y)) {
        if (!p.nojel && this.ter.jelly(p.x, p.y) && p.jel++ < 8) { p.x = ox; p.y = oy; this.reflect(p, 0.92, 1); this.emit('boing', { x: p.x, y: p.y }); return; }
        if (p.bounce > 0) { p.bounce--; p.x = ox; p.y = oy; const sp = Math.hypot(p.vx, p.vy); this.reflect(p, p.e, p.fr); if (sp > 60) this.emit('bounce', { x: p.x, y: p.y, k: p.look }); p.onBounce?.(p, this); if (p.dead) return; return; }
        p.x = ox; p.y = oy; this.land(p, null); return;
      }
    }
    if (p.y > H + 60 || p.x < -500 || p.x > W + 500 || p.y < -9000) p.dead = true;
  }
  land(p, tank) { const f = tank && p.onTank || p.hit; if (!f) { p.dead = true; return; } if (f(p, this, tank) !== true) p.dead = true; else p.jump = true; }

  lean(t, k) {
    const f = d => this.ter.solid(t.x + d, t.y - 13) ? null : this.ter.near(t.x + d, t.y, 12, 16), l = f(-17), r = f(17); t.buried = l === null && r === null && this.ter.solid(t.x, t.y - 26);
    const a = t.air ? t.tilt * 0.96 : l === null && r === null ? t.tilt : clamp(Math.atan2((r ?? t.y) - (l ?? t.y), 34), -0.75, 0.75); t.tilt += (a - t.tilt) * k;
  }
  stepTank(t, dt) {
    const s = this.ter;
    if (t.mv) {
      const n = t.x + t.mv.d * 95 * dt, o = this.tanks[1 - t.i]; if (n < 34 || n > W - 34 || (o && Math.abs(n - o.x) < 58 && Math.abs(n - o.x) < Math.abs(t.x - o.x))) t.mv = null;
      else { t.x = n; t.mv.left -= 95 * dt; let y = H; for (let d = -8; d <= 8; d += 4) y = Math.min(y, s.surface(n + d)); t.y += clamp(y - t.y, -330 * dt, 330 * dt); if (t.mv.left <= 0 && Math.abs(y - t.y) < 3) t.mv = null; else if (t.mv && t.mv.left <= 0) t.x -= t.mv.d * 95 * dt; }
      t.vx = t.vy = 0; t.air = false; this.lean(t, 0.3); return;
    }
    if (t.air) {
      t.vy += G * this.grav * (t.float ?? 1) * dt; t.x += t.vx * dt; t.y += t.vy * dt; if (t.x < 34 || t.x > W - 34) { t.x = clamp(t.x, 34, W - 34); t.vx *= -0.4; }
      if (t.stomp && this.foe(t.i).touches(t.x, t.y - 8, 18) && t.vy > -50) { const k = t.stomp; t.stomp = null; k(this, t); }
      if (t.vy > 0) { let on = false; for (let d = -10; d <= 10; d += 5) if (s.solid(t.x + d, t.y)) on = true;
        if (on) { for (let i = 0; i < 26 && s.solid(t.x, t.y - 1); i++) t.y--; t.y = Math.min(Math.floor(t.y), BED); t.air = false; const v = t.vy; t.vx *= 0.35; t.vy = 0; t.float = 1; this.emit('thud', { x: t.x, y: t.y, v }); if (t.stomp) { const k = t.stomp; t.stomp = null; k(this, t); } } }
      this.lean(t, 0.1); return;
    }
    if (Math.abs(t.vx) > 5) { t.x = clamp(t.x + t.vx * dt, 34, W - 34); t.vx *= 0.9; for (let i = 0; i < 6 && s.solid(t.x, t.y - 1) && !s.solid(t.x, t.y - 14); i++) t.y--; } else t.vx = 0;
    let on = t.y >= BED; for (let d = -10; d <= 10 && !on; d += 5) if (s.solid(t.x + d, t.y + 1)) on = true;
    if (!on) { t.air = true; t.vy = 0; } this.lean(t, 0.25);
  }
  apart() { // two tanks may not stand in the same place
    const [a, b] = this.tanks; if (!b || a.air || b.air || a.mv || b.mv) return; const d = b.x - a.x; if (Math.abs(d) >= 54) return;
    const k = d >= 0 ? 1 : -1; for (const [t, q] of [[a, -k], [b, k]]) { t.x = clamp(t.x + q * 1.5, 34, W - 34); t.y = Math.min(t.y + 2, this.ter.near(t.x, t.y, 13, 2) ?? t.y + 2); } if (a.x <= 34 || b.x <= 34) (a.x > b.x ? a : b).x += 2; else if (a.x >= W - 34 || b.x >= W - 34) (a.x < b.x ? a : b).x -= 2;
  }
  step(dt = STEP) {
    this.time += dt; if (this.limit > 0 && (this.limit -= dt) <= 0) { this.bodies.length = 0; this.timers.length = 0; } // nothing may hold up the match for ever
    for (let i = 0; i < this.timers.length; i++) { const q = this.timers[i]; if ((q.t -= dt) <= 0) { this.timers.splice(i--, 1); q.fn(); } }
    for (let i = 0, n = this.bodies.length; i < n; i++) this.stepBody(this.bodies[i], dt);
    let k = 0; for (const p of this.bodies) if (!p.dead) this.bodies[k++] = p; this.bodies.length = k;
    this.ter.settle(); for (const t of this.tanks) this.stepTank(t, dt); this.apart();
  }
  get quiet() { return !this.bodies.length && !this.timers.length && !this.ter.busy && this.tanks.every(t => !t.air && !t.mv && !t.vx) && (this.tanks.length < 2 || Math.abs(this.tanks[0].x - this.tanks[1].x) >= 52); }
  settleAll(max = 60 * 40) { let n = 0; while (!this.quiet && n++ < max) this.step(); return n; }
  move(d) { const t = this.me; if (t.moves <= 0 || t.mv || t.air) return false; t.moves--; t.mv = { d, left: MOVE_LEN }; this.emit('drive', { i: t.i }); return true; }
  // A throwaway copy for the CPU to try a shot in.
  fork(scratch = new Terrain()) { scratch.copy(this.ter); scratch.rand = rng(3); const s = new Sim({ terrain: scratch, tanks: [], seed: 5 + (this.time * 60 | 0), wind: this.wind, edges: this.edges, grav: this.grav }); s.tanks = this.tanks.map(t => Object.assign(new Tank(t.i, 0), t)); s.cur = this.cur; s.score = this.score.slice(); s.soil = this.soil; return s; }
}
