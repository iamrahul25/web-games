// The moving parts of one board: ball, paint, heat, ripples and particles. Drawn by Renderer.
import { slide, DIRS } from './levels.js';
import { TILE } from './atlas.js';

const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const SPRITE = (x, y, w, h, c, a, rot, tile, add = 0) => [x, y, w, h, c[0], c[1], c[2], a, rot, tile, add];
const WHITE = [1, 1, 1], BLACK = [0, 0, 0];

export class Scene {
  constructor(look, on = {}) {
    this.look = look; this.on = on; this.t = 0; this.parts = []; this.ripples = new Float32Array(24); this.ripN = 0; this.quality = calm ? .4 : 1;
    this.paintV = 0; this.u = []; this.o = [];
  }
  load(L, run) {
    this.L = L;
    this.painted = run ? Uint8Array.from(run.painted) : new Uint8Array(L.w * L.h);
    this.pos = run ? run.pos : L.start;
    this.painted[this.pos] = 1;
    this.key = run ? run.key : L.key;
    this.heat = new Float32Array(L.w * L.h); this.bytes = new Uint8Array(L.w * L.h);
    this.bx = this.pos % L.w + .5; this.by = (this.pos / L.w | 0) + .5;
    this.tx = this.bx; this.ty = this.by;
    this.rot = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    this.move = null; this.next = null; this.e = 0; this.ev = 0; this.dir = [1, 0]; this.hot = 0; this.won = false; this.hint = null;
    this.shots = []; this.parts.length = 0; this.ripples.fill(0); this.pop = 0; this.idle = 0;
    this.left = L.wall.reduce((n, w, i) => n + (!w && !this.painted[i]), 0); this.total = L.wall.reduce((n, w) => n + !w, 0);
    this.paintV++;
  }
  // Swipe. One push may wait while the ball is still rolling.
  push(dir) {
    if (this.won) return false;
    if (this.move) { this.next = dir; return true; }
    const path = slide(this.L, this.pos, dir);
    this.dir = DIRS[dir];
    if (!path.length) { this.ev = -5; this.on.bump?.(); return false; }
    this.move = { path, d: 0, v: 14, i: 0, x: this.bx, y: this.by, dir };
    this.on.roll?.(path.length, dir);
    return true;
  }
  paint(i, hot = 1) {
    this.heat[i] = Math.max(this.heat[i], hot);
    if (this.painted[i]) return;
    this.painted[i] = 1; this.left--; this.paintV++; this.on.paint?.(this.total - this.left, this.total);
  }
  add(p) { if (this.parts.length < 620) this.parts.push(p); }
  ripple(x, y, amp) { const o = (this.ripN++ % 6) * 4; this.ripples.set([x, y, 0, amp], o); }
  // Droplet in the liquid's own style. f: how hard it is thrown.
  drop(x, y, vx, vy, vz, size, life, low, dim = 1) {
    const q = this.look.liquid, c = pick(q.bits).map(v => v * dim), k = q.shape;
    const tile = k === 'bubble' ? (Math.random() < .55 ? TILE.bubble : TILE.blob) : k === 'star' ? (Math.random() < .5 ? TILE.sparkle : TILE.blob) : k === 'shard' ? (Math.random() < .6 ? TILE.shard : TILE.blob) : k === 'spark' ? TILE.spark : TILE.blob;
    this.add({ x, y, z: 0, vx, vy, vz, g: k === 'bubble' ? 3 : 13, size: size * (tile >= 0 ? 1.35 : 1), life, max: life, rot: rand(0, 6.3), vr: rand(-5, 5), tile, c, add: k === 'spark' ? 1 : 0, low, stretch: k === 'drop' || k === 'spark' });
  }
  splash(x, y, dir, power) {
    const n = Math.round((8 + power * 1.2) * this.quality);
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.283), s = rand(1.2, 3.6);
      this.drop(x + dir[0] * .3 + rand(-.2, .2), y + dir[1] * .3 + rand(-.2, .2), Math.cos(a) * s - dir[0] * 1.6, Math.sin(a) * s - dir[1] * 1.6, rand(1.6, 4.2), rand(.07, .19), rand(.5, 1), false);
    }
    this.ripple(x + dir[0] * .4, y + dir[1] * .4, Math.min(1.5, .5 + power * .14));
  }
  trailAt(x, y, dir) {
    for (let i = 0, n = Math.round(7 * this.quality); i < n; i++) {
      const s = rand(-.55, .55);
      this.drop(x + dir[1] * s + dir[0] * rand(-.5, .5), y + dir[0] * s + dir[1] * rand(-.5, .5), rand(-.3, .3) + dir[1] * s * 1.6, rand(-.3, .3) + dir[0] * s * 1.6, rand(0, 1.4), rand(.035, .1), rand(.45, 1.1), true, .92);
    }
    const T = this.look.trail;
    if (!T.shapes.length) return;
    for (let i = 0, n = Math.max(1, Math.round((T.add ? 4 : 2.4) * this.quality)); i < n; i++) {
      const k = pick(T.shapes), c = T.id === 'rainbow' ? T.cols[Math.floor(this.t * 14 + i) % T.cols.length] : pick(T.cols), glow = k === 'glow';
      this.add({ x: x + rand(-.4, .4), y: y + rand(-.4, .4), z: .1, vx: rand(-.5, .5), vy: rand(-.8, .2), vz: rand(.2, 1.3), g: k === 'flame' || k === 'bubble' ? -1.2 : 1.4, size: glow ? rand(.3, .55) : k === 'blob' ? rand(.1, .2) : rand(.13, .27), life: rand(.5, 1.15), max: 1.1, rot: k === 'flame' ? rand(-.3, .3) : rand(-.7, .7), vr: k === 'flame' ? 0 : rand(-3, 3), tile: TILE[k], c, add: T.add ? 1 : 0, low: glow, spin: k === 'confetti' });
    }
  }
  burst(x, y, big) {
    const cols = [[1, .3, .43], [1, .82, .24], [.24, .84, .48], [.24, .73, 1], [.64, .36, 1], [1, .55, .2]];
    for (let i = 0, n = Math.round((big ? 90 : 34) * this.quality); i < n; i++) {
      const a = rand(0, 6.283), s = rand(1, big ? 9 : 5);
      this.add({ x, y, z: .4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .8 - 1.5, vz: rand(3, 9), g: 10, size: rand(.09, .17), life: rand(1, 2.1), max: 1.4, rot: rand(0, 6), vr: rand(-9, 9), tile: Math.random() < .72 ? TILE.confetti : TILE.star, c: pick(cols), add: 0, spin: true, drag: 1.7 });
    }
  }
  coins(x, y, n) { for (let i = 0; i < n; i++) { const a = rand(0, 6.283); this.add({ x, y, z: .3, vx: Math.cos(a) * rand(1.5, 3.6), vy: Math.sin(a) * rand(1.2, 3), vz: rand(4, 7), g: 12, size: rand(.2, .25), life: rand(.9, 1.3), max: .5, rot: 0, vr: 0, tile: TILE.coin, c: WHITE, add: 0, spin: true, bounce: true }); } }
  // Blobs from the paint blaster, thrown from (x, y) onto unpainted cells.
  shoot(x, y, cells) { cells.forEach((i, k) => this.shots.push({ x0: x, y0: y, i, x1: i % this.L.w + .5, y1: (i / this.L.w | 0) + .5, t: -k * .09, c: pick(this.look.liquid.bits) })); }
  ambient(dt) {
    const air = this.look.theme.air; if (!air || !this.area || this.quality < .5) return;
    this.airT = (this.airT || 0) - dt; if (this.airT > 0) return;
    const [x0, y0, x1, y1] = this.area, x = rand(x0, x1), y = rand(y0, y1), base = { x, y: y0 - .5, z: 0, vz: 0, g: 0, life: 9, max: 1, rot: rand(0, 6), vr: rand(-1.2, 1.2), add: 0, air: true };
    this.airT = 4.2 / Math.max(6, x1 - x0) * 1.1;
    if (air === 'snow') this.add({ ...base, vx: rand(-.4, .4), vy: rand(.9, 1.9), size: rand(.06, .15), tile: Math.random() < .35 ? TILE.flake : TILE.disc, c: WHITE });
    else if (air === 'petal') this.add({ ...base, vx: rand(.3, 1), vy: rand(.8, 1.5), size: rand(.12, .2), tile: TILE.petal, c: pick([[1, .86, .92], [1, .7, .82], [1, 1, 1]]), spin: true });
    else if (air === 'leaf') this.add({ ...base, vx: rand(-.9, .4), vy: rand(.9, 1.7), size: rand(.15, .25), tile: TILE.leaf, c: pick([[.86, .24, .1], [.98, .55, .1], [.75, .4, .1], [1, .8, .2]]), spin: true });
    else if (air === 'bubble') this.add({ ...base, y: y1 + .5, vx: rand(-.2, .2), vy: rand(-1.6, -.8), size: rand(.08, .24), tile: TILE.bubble, c: [.85, 1, 1] });
    else if (air === 'ember') this.add({ ...base, y, vx: rand(-.3, .3), vy: rand(-1.4, -.6), size: rand(.03, .07), life: 2.6, max: 1.6, tile: TILE.disc, c: pick([[1, .6, .15], [1, .35, .1]]), add: 1 });
    else this.add({ ...base, y, vx: rand(-.3, .3), vy: rand(-.6, -.2), size: rand(.1, .3), life: 2, max: 1.2, tile: TILE.glow, c: pick([[1, .24, .78], [.18, .9, 1]]), add: 1 });
  }
  update(dt) {
    this.t += dt;
    const m = this.move;
    if (m) {
      const [dx, dy] = DIRS[m.dir], n = m.path.length, before = m.d;
      m.v = Math.min(46, m.v + 260 * dt);
      m.d = Math.min(n, m.d + m.v * dt);
      this.bx = m.x + dx * m.d; this.by = m.y + dy * m.d;
      while (m.i < n && m.d >= m.i + .5) {
        const c = m.path[m.i++], x = c % this.L.w + .5, y = (c / this.L.w | 0) + .5;
        this.paint(c); this.trailAt(x, y, [dx, dy]);
        if (c === this.key) { this.key = -1; this.on.key?.(x, y); for (let k = 0; k < 14; k++) this.add({ x, y, z: .2, vx: rand(-3, 3), vy: rand(-3, 3), vz: rand(1, 4), g: 6, size: rand(.1, .2), life: .8, max: .6, rot: rand(0, 6), vr: 3, tile: TILE.sparkle, c: [1, .85, .3], add: 0 }); }
        if (this.L.pad[c]) this.on.pad?.();
      }
      this.roll(dx, dy, (m.d - before) / .52);
      this.e += (Math.min(1.7, .35 + n * .3) * Math.min(1, m.v / 34) - this.e) * Math.min(1, dt * 26); this.ev = 0;
      this.hot = Math.min(1, this.hot + dt * 9);
      if (m.d >= n) {
        this.pos = m.path[n - 1]; this.bx = this.pos % this.L.w + .5; this.by = (this.pos / this.L.w | 0) + .5;
        this.move = null; this.ev = -9 - n; this.idle = 0; this.dir = [dx, dy];
        this.splash(this.bx, this.by, [dx, dy], n);
        if (this.hint && this.hint[0] === m.dir) { this.hint.shift(); if (!this.hint.length) this.hint = null; } else if (this.hint) this.on.offHint?.();
        this.on.stop?.(n);
        this.check();
        if (this.next && !this.won) { const d = this.next; this.next = null; this.push(d); }
      }
    } else {
      this.ev += (-this.e * 520 - this.ev * 24) * dt; this.e += this.ev * dt; this.e = Math.max(-.32, Math.min(1.8, this.e));
      this.hot += ((this.won ? 0 : .22) - this.hot) * Math.min(1, dt * 2.6); this.idle += dt;
      if (this.look.ball.face && this.idle > .12) this.faceUp(Math.min(1, dt * 7));
    }
    const lag = Math.min(1, dt * (m ? 5 : 13)); this.tx += (this.bx - this.tx) * lag; this.ty += (this.by - this.ty) * lag;
    for (let i = 0; i < this.heat.length; i++) if (this.heat[i] > 0) this.heat[i] = Math.max(0, this.heat[i] - dt * 1.5);
    for (let i = 0; i < 6; i++) { const o = i * 4; if (this.ripples[o + 3] > 0) { this.ripples[o + 2] += dt; if (this.ripples[o + 2] > 1.6) this.ripples[o + 3] = 0; } }
    for (const s of this.shots) { s.t += dt * 2.1; if (s.t >= 1 && !s.done) { s.done = true; this.paint(s.i); this.splash(s.x1, s.y1, [0, 0], 4); this.on.splat?.(); } }
    if (this.shots.length && this.shots.every(s => s.done)) { this.shots.length = 0; this.check(); }
    this.ambient(dt);
    const P = this.parts; let k = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.life -= dt; if (p.life <= 0) continue;
      p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; if (p.bounce) { p.vz *= -.45; p.vx *= .7; p.vy *= .7; } else { p.vz = 0; p.vx *= .86; p.vy *= .86; } }
      if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
      if (p.air) { p.vx += Math.sin(this.t * 1.3 + p.rot) * dt * .5; if (this.area && (p.y > this.area[3] + 1 || p.y < this.area[1] - 1)) continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; P[k++] = p;
    }
    P.length = k;
  }
  check() { if (!this.won && this.left <= 0 && !this.move) { this.won = true; this.hint = null; this.on.win?.(this.bx, this.by); } }
  roll(dx, dy, a) {
    const c = Math.cos(a), s = Math.sin(a), R = this.rot, o = new Float32Array(9);
    // Columns of the view-to-ball matrix turn against the roll. d' = d cos + z sin.
    const M = dx ? [c, 0, dx * s, 0, 1, 0, -dx * s, 0, c] : [1, 0, 0, 0, c, dy * s, 0, -dy * s, c];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = R[j] * M[i * 3] + R[3 + j] * M[i * 3 + 1] + R[6 + j] * M[i * 3 + 2];
    this.rot = o;
  }
  faceUp(k) {
    const R = this.rot, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    if (R[8] < -.6) { this.roll(1, 0, .12); return; }
    for (let i = 0; i < 9; i++) R[i] += (I[i] - R[i]) * k;
    const n = o => { const l = Math.hypot(R[o], R[o + 1], R[o + 2]) || 1; R[o] /= l; R[o + 1] /= l; R[o + 2] /= l; };
    n(6); const d = R[0] * R[6] + R[1] * R[7] + R[2] * R[8]; for (let i = 0; i < 3; i++) R[i] -= d * R[6 + i]; n(0);
    R[3] = R[7] * R[2] - R[8] * R[1]; R[4] = R[8] * R[0] - R[6] * R[2]; R[5] = R[6] * R[1] - R[7] * R[0];
  }
  heatBytes() { for (let i = 0; i < this.heat.length; i++) this.bytes[i] = Math.min(255, this.heat[i] * 255); return this.bytes; }
  ballShape(r) {
    const e = this.e, along = r * (1 + e), side = r * (e > 0 ? 1 / (1 + e * .42) : 1 - e * .45), [dx, dy] = this.dir, s = -r * e * (this.move ? .75 : 1);
    return { x: this.bx + dx * s, y: this.by + dy * s, rx: dx ? along : side, ry: dx ? side : along };
  }
  sprite(p) {
    let s = p.size * Math.min(1, p.life / p.max * 1.6), w = s, rot = p.rot;
    if (p.spin) w = s * (.18 + .82 * Math.abs(Math.cos(this.t * 7 + p.size * 90)));
    if (p.stretch) { const v = Math.hypot(p.vx, p.vy - p.vz); if (v > 1.4) { rot = Math.atan2(p.vy - p.vz, p.vx); w = s * Math.min(2.1, 1 + v * .12); if (p.tile === TILE.spark) { w *= 1.05; s *= .34; } } else if (p.tile === TILE.spark) { w = s *= .5; } }
    return SPRITE(p.x, p.y - p.z, w, s, p.c, p.tile === TILE.glow ? .5 * Math.min(1, p.life / p.max) : 1, rot, p.tile, p.add);
  }
  under() {
    const u = this.u, L = this.L; u.length = 0;
    for (let i = 0; i < L.pad.length; i++) if (L.pad[i] && !L.wall[i]) {
      const x = i % L.w + .5, y = (i / L.w | 0) + .5;
      for (const ax of [-.21, .21]) for (const ay of [-.2, .19]) { u.push(SPRITE(x + ax, y + ay + .07, .19, .15, BLACK, .3, 0, TILE.shadow)); u.push(SPRITE(x + ax, y + ay, .125, .165, this.look.theme.light ? this.look.theme.side : [1, .985, 1], 1, 0, TILE.stud)); }
    }
    if (this.key >= 0) { const x = this.key % L.w + .5, y = (this.key / L.w | 0) + .5, b = Math.sin(this.t * 3) * .05; u.push(SPRITE(x, y, .7, .7, [1, .85, .3], .42, 0, TILE.glow, 1), SPRITE(x, y + .3, .26, .1, BLACK, .4, 0, TILE.shadow), SPRITE(x, y - .06 + b, .4, .4, WHITE, 1, Math.sin(this.t * 2) * .15, TILE.key)); }
    if (this.hint && !this.move) {
      const path = slide(L, this.pos, this.hint[0]), [dx, dy] = DIRS[this.hint[0]], n = path.length, rot = Math.atan2(dy, dx);
      for (let i = 0; i < n; i++) { const f = (i + (this.t * 2.6) % 1), a = Math.min(1, f * 1.5, (n - f) * 1.5 + .25); u.push(SPRITE(this.bx + dx * (f + .35), this.by + dy * (f + .35), .27, .27, WHITE, Math.max(0, a) * .95, rot, TILE.chevron)); }
    }
    for (const p of this.parts) if (p.low) u.push(this.sprite(p));
    const b = this.ballShape(.52); u.push(SPRITE(b.x + .05, b.y + .13, b.rx * 1.12, b.ry * 1.1, BLACK, .42, 0, TILE.shadow));
    const dx = this.tx - this.bx, dy = this.ty - this.by, d = Math.hypot(dx, dy);
    if (d > .35) u.push(SPRITE((this.tx + this.bx) / 2, (this.ty + this.by) / 2, d / 2, .4, this.look.trail.cone, .62, Math.atan2(dy, dx), TILE.cone));
    return u;
  }
  over() {
    const o = this.o; o.length = 0;
    for (const p of this.parts) if (!p.low) o.push(this.sprite(p));
    for (const s of this.shots) if (s.t > 0 && !s.done) { const t = s.t, x = s.x0 + (s.x1 - s.x0) * t, y = s.y0 + (s.y1 - s.y0) * t - Math.sin(t * Math.PI) * 2.2; o.push(SPRITE(x, y, .24, .24, s.c, 1, 0, TILE.blob), SPRITE(x - (s.x1 - s.x0) * .04, y + .1, .13, .13, s.c, 1, 0, TILE.blob)); }
    return o;
  }
}
