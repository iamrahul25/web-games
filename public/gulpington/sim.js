/* Gulpington: the rules. No drawing here, so whole games can be played in Node to check the pacing (scripts/check-gulpington.mjs). */
import { PI, sin, cos, abs, min, max, hypot, sqrt, floor, round, atan2, pow, sign, TAU, clamp, rng, rgb, TOWNS, KIND, LADDER } from './models.js';
import { SIDE, EDGE, BOARD, LINE, groundY, layTown, railAt } from './town.js';

const P_GROW = 2.15, FOV = 38 * PI / 180, PITCH_CAM = 57 * PI / 180, DEMO = 80, BAND = 1.36;
/** Stars in a rush: the points for one, two and three. */
const GOALS = { easy: [2000, 8000, 20000], normal: [1500, 5000, 12000], hard: [1000, 3000, 6000] };
/** An endless rush: what was swallowed is back after REGROW seconds, a wide hole slowly shrinks, and rivals get hungrier by HUNGER each minute. */
const REGROW = [45, 80], SHRINK = 6, HUNGER = .06;
const NAMES = ['Mabel', 'Otis', 'Pip', 'Dot', 'Rufus', 'Agnes', 'Bert', 'Wilf', 'Nell', 'Hattie', 'Gus', 'Olive', 'Stan', 'Queenie', 'Fergus', 'Elsie'];
const RIVAL_COLS = ['#ff5a3c', '#37b6ff', '#a5e34b', '#9b6bff', '#25c795', '#ff5fa8', '#ffa02e', '#e9ecf5'];
/** Seven colours for the rivals: the one most like yours is left out. */
const rivals = (mine) => { const d = (c) => { const a = rgb(c), b = rgb(mine); return hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }, near = RIVAL_COLS.slice().sort((a, b) => d(a) - d(b))[0]; return RIVAL_COLS.filter((c) => c !== near); };
/** How good the rivals are: speed, growth, how often they think, how sharply they choose, and whether they hunt. */
const SKILL = { easy: { v: .82, g: .72, think: .95, wild: .55, hunt: 0 }, normal: { v: .94, g: 1.02, think: .55, wild: .25, hunt: .5 }, hard: { v: 1, g: 1.24, think: .3, wild: .08, hunt: 1 } };
const POWERS = { magnet: 8, dash: 6.5, grow: 7 };

class Sim {
  constructor({ town = 'gulp', mode = 'rush', skill = 'normal', seed = 1, color = '#ffffff', on = {}, demo = false } = {}) {
    this.world = TOWNS[town]; this.mode = mode; this.skill = SKILL[skill]; this.R = rng(seed * 7919 + 3); this.on = on; this.demo = demo;
    const lay = this.lay = layTown(this.world, mode === 'rush' ? seed : this.world.seed);
    this.objs = lay.objs.map((e) => this.make(e)); this.train = this.objs.filter((o) => o.go?.kind === 'rail'); this.total = this.objs.length; this.eaten = 0;
    this.t = 0; this.left = demo ? DEMO : Infinity; this.endless = mode === 'rush'; this.gone = []; this.over = false; this.gift = .6; this.wait = 2; this.combo = 0; this.comboT = 0; this.next = null; this.mark = null; this.shown = 0; this.want = 0; this.gifts = 0;
    this.holes = []; this.pows = []; this.powT = 6; this.gk = mode === 'rush' ? .056 : .046;
    const names = NAMES.slice().sort(() => this.R() - .5), start = [[3, 3], [1, 1], [6, 6], [1, 6], [6, 1], [6, 3], [0, 4], [4, 7]];
    const n = mode === 'rush' ? 8 : 1, cols = rivals(color);
    for (let i = 0; i < n; i++) this.holes.push({ i, me: i === 0, name: i ? names[i] : 'You', col: i ? cols[i - 1] : color, x: LINE(start[i][0]) + (i ? 0 : 2.4), z: LINE(start[i][1]), vx: 0, vz: 0, ix: 0, iz: 0, m: 1, r: 1, R: 1, score: 0, dead: 0, safe: 2, pow: {}, n: 0, kills: 0, tally: {}, best: null, gf: i ? this.skill.g : 1, sf: i ? this.skill.v : 1, think: this.R() * .5, tx: 0, tz: 0, pulse: 0 });
    this.me = this.holes[0]; this.cam = { x: this.me.x, z: this.me.z, d: 30, asp: 1.6 }; this.camera(1);
    for (const o of this.objs) if (o.go) this.travel(o, 0);
  }
  make(e) { const T = e.T; return { T, x: e.x, y: e.y, z: e.z, ry: e.ry, c: e.c, go: e.go || null, gy: e.y, st: 0, vy: 0, ax: 1, az: 0, ti: 0, vt: 0, sc: e.sc || 1, need: T.need * (e.sc || 1), f: T.f * (e.sc || 1), h: T.h * (e.sc || 1), hole: null, hop: 0, vh: 0, glow: 0, fade: 0, sh: 0, done: false, gift: e.gift || false, hx: e.x, hz: e.z, hr: e.ry, s0: e.go?.s, back: 0 }; }

  /* ---------- the camera's numbers live here, because what is on screen decides what is delivered ---------- */
  camera(dt) {
    const c = this.cam, h = this.focus || this.me, tall = c.asp < 1 ? 1 + (1 - c.asp) * .95 : 1;
    const want = (19.5 + 8.2 * h.r) * tall, k = 1 - Math.exp(-dt * 2.6), q = 1 - Math.exp(-dt * 7);
    c.d += (want - c.d) * (dt >= 1 ? 1 : k); c.x += (h.x + h.vx * .12 - c.x) * (dt >= 1 ? 1 : q); c.z += (h.z + h.vz * .12 - c.z) * (dt >= 1 ? 1 : q);
  }
  /** Where a point lands on screen: x and y from -1 to 1. */
  project(x, y, z, out = [0, 0, 0]) {
    const c = this.cam, sp = sin(PITCH_CAM), cp = cos(PITCH_CAM), dx = x - c.x, dy = y - c.d * sp, dz = z - c.z - c.d * cp, depth = -dy * sp - dz * cp, up = dy * cp - dz * sp, t = Math.tan(FOV / 2);
    out[0] = dx / (depth * t * c.asp); out[1] = up / (depth * t); out[2] = depth; return out;
  }
  /** On screen, clear of the edges and of the signs along them. */
  seen(o, m = .9) { const p = this.project(o.x, o.h * .3, o.z, this._p ||= [0, 0, 0]); return p[2] > 0 && abs(p[0]) < m && p[1] > -m * .86 && p[1] < m * .86; }

  tick(dt) {
    if (this.over) return;
    this.t += dt; if (this.left !== Infinity) { this.left -= dt; if (this.left <= 0) { this.left = 0; return this.finish(); } }
    for (const h of this.holes) this.move(h, dt);
    for (const o of this.objs) if (o.st === 0 && o.go) this.travel(o, dt); this.brakes(dt);
    this.eat(dt); if (this.endless) this.regrow(dt); if (this.holes.length > 1) this.fight(dt); this.powers(dt); this.camera(dt); this.tempt(dt);
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
    if (this.mode === 'sweep' && this.eaten >= this.total) this.finish();
  }
  finish() { if (this.over) return; this.over = true; this.on.over?.(); }
  /** Rivals grow faster the longer a rush lasts. */
  get hunger() { return this.endless ? 1 + this.t / 60 * HUNGER : 1; }
  rank() { return this.holes.slice().sort((a, b) => b.score - a.score || a.i - b.i); }

  /* ---------- holes ---------- */
  speed(h) { return (6.6 + 1.02 * h.r) * h.sf * (h.pow.dash > 0 ? 1.5 : 1); }
  move(h, dt) {
    if (h.dead > 0) { if ((h.dead -= dt) <= 0) this.revive(h); return; }
    if (h.safe > 0) h.safe -= dt; for (const k in h.pow) if (h.pow[k] > 0) h.pow[k] -= dt; if (h.pulse > 0) h.pulse = max(0, h.pulse - dt * 2.4);
    if (!h.me || this.auto) this.drive(h, dt);
    const l = hypot(h.ix, h.iz), s = this.speed(h) / max(1, l), k = 1 - Math.exp(-dt * 11);
    h.vx += (h.ix * s - h.vx) * k; h.vz += (h.iz * s - h.vz) * k; h.x += h.vx * dt; h.z += h.vz * dt;
    h.R = pow(h.m, 1 / P_GROW); const want = h.R * (h.pow.grow > 0 ? 1.36 : 1), was = h.r; h.r += (want - h.r) * (1 - Math.exp(-dt * 6));
    if (this.endless) h.m -= h.m * dt * 1e-3 * (h.R / SHRINK) ** 3;
    const lim = BOARD - .6 - h.r; h.x = clamp(h.x, -lim, lim); h.z = clamp(h.z, -lim, lim);
    if (h.me && h.r > was) this.unlock(was, h.r);
  }
  /** You have grown past something's size: it fits from now on. */
  unlock(a, b) { let T = null; for (const L of LADDER) if (L.need > a && L.need <= b && L.need > (this.top || 1)) { T = L; this.top = L.need; } if (!T) return; let n = 0; for (const o of this.objs) if (o.T === T && o.st === 0 && this.seen(o, 1.05)) { o.vh = 5.5 + o.h * .16; o.glow = 1.5; n++; } this.on.fits?.(T, n); }
  revive(h) { let best = null, bd = -1; for (let i = 0; i <= SIDE; i++) for (let j = 0; j <= SIDE; j++) { const x = LINE(i), z = LINE(j); let d = 99; for (const o of this.holes) if (o !== h && o.dead <= 0) d = min(d, hypot(o.x - x, o.z - z) - o.r * 2); d = min(d, 45) + this.R() * 14; let food = 0; for (const o of this.objs) if (o.st === 0 && o.need <= h.R && hypot(o.x - x, o.z - z) < 16 + h.R) food++; d += min(food, 14) * 2.4; if (d > bd) { bd = d; best = [x, z]; } } h.x = best[0]; h.z = best[1]; h.vx = h.vz = 0; h.dead = 0; h.safe = 3; h.r = .2; if (h.me) { this.top = h.R; this.camera(1); this.on.back?.(); } }

  /* ---------- traffic, walkers and the train ---------- */
  travel(o, dt) {
    const g = o.go;
    if (g.kind === 'drive') {
      const A = [LINE(g.i), LINE(g.j)], lx = g.dz, lz = -g.dx; g.v += ((g.stop > 0 ? 0 : g.top) - g.v) * min(1, dt * 4); g.s += g.v * dt;
      if (!g.turn) {
        if (g.s >= 30) { // at the crossing: pick a way out
          const i = g.i + g.dx, j = g.j + g.dz, ways = []; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (dx === -g.dx && dz === -g.dz) continue; const a = i + dx, b = j + dz; if (a < 0 || b < 0 || a > SIDE || b > SIDE || this.lay.closed.has(this.lay.key(i, j, a, b))) continue; ways.push([dx, dz]); }
          g.to = ways.length ? ways[floor(this.R() * ways.length)] : [-g.dx, -g.dz]; g.turn = 1; g.s -= 30;
        } else { o.x = A[0] + g.dx * (5 + g.s) + lx * 2.4; o.z = A[1] + g.dz * (5 + g.s) + lz * 2.4; }
      }
      if (g.turn) {
        const bx = LINE(g.i + g.dx), bz = LINE(g.j + g.dz), [ex, ez] = g.to, kx = ez, kz = -ex, straight = ex === g.dx && ez === g.dz, uturn = ex === -g.dx && ez === -g.dz, right = !straight && !uturn && ex * lx + ez * lz < 0, len = straight ? 10 : uturn ? 9 : right ? 11.6 : 4.2;
        const t = min(1, g.s / len), p0x = bx - g.dx * 5 + lx * 2.4, p0z = bz - g.dz * 5 + lz * 2.4, p1x = bx + ex * 5 + kx * 2.4, p1z = bz + ez * 5 + kz * 2.4, cx = straight ? bx + lx * 2.4 : uturn ? bx + g.dx * 4 : bx + lx * 2.4 + kx * 2.4, cz = straight ? bz + lz * 2.4 : uturn ? bz + g.dz * 4 : bz + lz * 2.4 + kz * 2.4;
        o.x = (1 - t) * (1 - t) * p0x + 2 * t * (1 - t) * cx + t * t * p1x; o.z = (1 - t) * (1 - t) * p0z + 2 * t * (1 - t) * cz + t * t * p1z; const tx = (1 - t) * (cx - p0x) + t * (p1x - cx), tz = (1 - t) * (cz - p0z) + t * (p1z - cz); o.ry = atan2(tx, tz);
        if (t >= 1) { g.i += g.dx; g.j += g.dz; g.dx = ex; g.dz = ez; g.turn = 0; g.s -= len; }
      } else o.ry = atan2(g.dx, g.dz);
    } else if (g.kind === 'walk') {
      const E = 14.35, S = E * 2, spot = (s) => { s = ((s % (S * 4)) + S * 4) % (S * 4); const k = floor(s / S), u = s - k * S - E; return k === 0 ? [g.bx + u, g.bz + E] : k === 1 ? [g.bx + E, g.bz - u] : k === 2 ? [g.bx - u, g.bz - E] : [g.bx - E, g.bz + u]; };
      g.ph += dt * (g.flee > 0 ? 15 : 7); let scare = null; for (const h of this.holes) if (h.dead <= 0 && hypot(h.x - o.x, h.z - o.z) < h.r + 3.4) scare = h;
      if (scare) { g.flee = 1.3; const d = hypot(o.x - scare.x, o.z - scare.z) || 1; g.fx = (o.x - scare.x) / d; g.fz = (o.z - scare.z) / d; g.off = true; }
      if (g.flee > 0) { g.flee -= dt; const v = 3.7; o.x = clamp(o.x + g.fx * v * dt, -BOARD + 1, BOARD - 1); o.z = clamp(o.z + g.fz * v * dt, -BOARD + 1, BOARD - 1); o.ry = atan2(g.fx, g.fz); }
      else if (g.off) { let bs = 0, bd = 1e9; for (let s = 0; s < S * 4; s += 3) { const p = spot(s), d = hypot(p[0] - o.x, p[1] - o.z); if (d < bd) { bd = d; bs = s; } } if (bd < .4) { g.off = false; g.s = bs; } else { const p = spot(bs), v = min(bd, g.v * 1.3 * dt); o.x += (p[0] - o.x) / bd * v; o.z += (p[1] - o.z) / bd * v; o.ry = atan2(p[0] - o.x, p[1] - o.z); } if (bd < 2) { g.off = false; g.s = bs; } }
      else { g.s += g.v * g.d * dt; const p = spot(g.s), dx = p[0] - o.x, dz = p[1] - o.z; if (hypot(dx, dz) > 1e-4 && hypot(dx, dz) < 3) o.ry = atan2(dx, dz); o.x += clamp(dx, -1, 1) * (dt ? min(1, dt * 12) : 1); o.z += clamp(dz, -1, 1) * (dt ? min(1, dt * 12) : 1); if (!dt) { o.x = p[0]; o.z = p[1]; } }
      o.y = groundY(o.x, o.z) + abs(sin(g.ph)) * (g.flee > 0 ? .3 : .12);
    } else { // rail: what is behind a missing wagon stands still
      let pulls = this.train[0].st === 0; for (let k = 1; k <= g.n && pulls; k++) if (this.train[k].st !== 0) pulls = false; g.v = (g.v || 0) + ((pulls ? 8 : 0) - (g.v || 0)) * min(1, dt * (pulls ? 1 : 2)); if (g.v > .02 || !dt) { g.s += g.v * dt; [o.x, o.z, o.ry] = railAt(g.s); }
    }
  }
  brakes(dt) {
    if ((this.bt = (this.bt || 0) - dt) > 0) return; this.bt = .12; const cars = this._cars ||= this.objs.filter((o) => o.go?.kind === 'drive');
    for (const a of cars) { if (a.st) continue; const g = a.go; let stop = false; const fx = sin(a.ry), fz = cos(a.ry); for (const b of cars) { if (b === a || b.st) continue; const dx = b.x - a.x, dz = b.z - a.z, d = dx * fx + dz * fz; if (d > 0 && d < a.f + b.f + 2.2 && abs(dx * fz - dz * fx) < 1.6 && fx * sin(b.ry) + fz * cos(b.ry) > .2) stop = true; } g.wait = stop ? (g.wait || 0) + .12 : max(0, (g.wait || 0) - .3); g.stop = stop && g.wait < 4 ? .2 : 0; }
  }

  /* ---------- the swallowing ---------- */
  eat(dt) {
    const H = this.holes;
    for (const o of this.objs) {
      if (o.st === 2) continue;
      if (o.st === 3) { o.y -= o.vy * dt; if (o.y <= o.gy) { o.y = o.gy; o.st = 0; o.vh = 4; this.on.land?.(o); } else continue; }
      if (o.st === 1) { this.fall(o, dt); continue; }
      let lean = 0, lx = 0, lz = 0;
      for (const h of H) {
        if (h.dead > 0) continue; const dx = h.x - o.x, dz = h.z - o.z, reach = h.r + o.f + (h.pow.magnet > 0 ? 3 + h.r * .8 : 0), d2 = dx * dx + dz * dz; if (d2 > reach * reach) continue;
        const d = sqrt(d2) || .001, ux = dx / d, uz = dz / d;
        if (o.need <= h.r) {
          if (d < h.r - o.f * .22) { o.st = 1; o.hole = h; o.vy = -.4; o.ax = uz; o.az = -ux; o.vt = (1 + this.R() * 1.5) / sqrt(max(.6, o.h * .5)) * (d < h.r * .25 ? .5 : 1); o.y = max(0, o.y); this.on.drop?.(o, h); break; }
          const v = (h.r * .9 + 3) * dt * (h.pow.magnet > 0 ? 2.2 : 1); o.x += ux * v; o.z += uz * v; if (d < h.r + o.f * .6) { const q = .16 * clamp((h.r + o.f * .6 - d) / o.f); if (q > lean) { lean = q; lx = ux; lz = uz; } }
        } else { const over = clamp((h.r + o.f * .55 - d) / o.f); if (over > 0) { const q = over * (.035 + .075 * clamp(h.r / o.need)); if (q > lean) { lean = q; lx = ux; lz = uz; } if (h.me) { if (!o.sh) this.on.stuck?.(o); o.sh = .3; } } }
      }
      if (o.st) continue;
      if (lean) { o.ax = lz; o.az = -lx; } if (o.sh > 0) { o.sh = max(0, o.sh - dt); lean += sin(this.t * 34) * .016; }
      o.ti += (lean - o.ti) * min(1, dt * 12);
      if (o.vh || o.hop) { o.vh -= 30 * dt; o.hop += o.vh * dt; if (o.hop <= 0) { o.hop = 0; o.vh = abs(o.vh) > 2 ? -o.vh * .34 : 0; } }
      if (o.glow > 0) o.glow = max(0, o.glow - dt);
      // a duck you have outgrown and left standing lets its air out
      if (o.gift && o.T.id === 'duck' && (o.need <= this.me.r || o.age)) { o.age = (o.age || 0) + dt; if (o.age > 4) { o.full ||= o.sc; o.sc = o.full * max(0, 1 - (o.age - 4) / .5); if (o.sc <= 0) { o.st = 2; this.on.land?.(o); } } }
    }
    if ((this.sweepT = (this.sweepT || 0) + dt) > 5) { this.sweepT = 0; this.objs = this.objs.filter((o) => { if (o.st === 2 && this.endless && !o.gift) { o.back = this.t + REGROW[0] + this.R() * (REGROW[1] - REGROW[0]); this.gone.push(o); } return o.st !== 2; }); }
  }
  /** Puts swallowed things back where they stood, never while you are looking. The train comes back whole. */
  regrow(dt) {
    if ((this.growT = (this.growT || 0) - dt) > 0) return; this.growT = .5; const put = (o) => { o.st = 0; o.y = o.gy; o.vy = o.ti = o.hop = o.vh = o.glow = o.fade = o.sh = 0; o.hole = null; o.done = false; this.objs.push(o); };
    const clear = (o) => !this.seen(o, 1.3) && this.holes.every((h) => h.dead > 0 || hypot(h.x - o.x, h.z - o.z) > h.r + o.f + 3);
    const stay = []; let rail = false; for (const o of this.gone) {
      if (o.go?.kind === 'rail') { rail = true; stay.push(o); continue; } if (o.back > this.t) { stay.push(o); continue; }
      if (!o.go) { o.x = o.hx; o.z = o.hz; o.ry = o.hr; } else { if (o.go.kind === 'walk') { o.go.off = false; o.go.flee = 0; o.x = o.go.bx; o.z = o.go.bz; } this.travel(o, 0); }
      if (clear(o)) put(o); else stay.push(o);
    }
    this.gone = stay;
    if (rail && this.gone.every((o) => o.go?.kind !== 'rail' || o.back <= this.t)) {
      const now = this.train.map((o) => [o, o.go.s, o.x, o.z, o.ry]); if (!this.train.every((o) => o.st === 2 || clear(o))) return;
      for (const o of this.train) { o.go.s = o.s0; this.travel(o, 0); }
      if (!this.train.every(clear)) { for (const [o, s, x, z, ry] of now) { o.go.s = s; o.x = x; o.z = z; o.ry = ry; } return; }
      this.gone = this.gone.filter((o) => o.go?.kind !== 'rail'); for (const o of this.train) if (o.st === 2) put(o);
    }
  }
  fall(o, dt) {
    const h = o.hole, g = 30; o.vy -= g * dt; o.y += o.vy * dt; o.ti = min(1.5, o.ti + o.vt * dt * (o.y < -.2 ? 1.5 : 1)); o.hop = 0;
    if (h.dead <= 0) { const lim = max(0, h.r - o.f * .8), dx = o.x - h.x, dz = o.z - h.z, d = hypot(dx, dz); if (d > lim) { const k = (lim + (d - lim) * Math.exp(-dt * 14)) / d; o.x = h.x + dx * k; o.z = h.z + dz * k; } }
    if (!o.done && o.y < -min(1.6, o.h * .3)) this.score(o, h);
    if (o.y < -(o.h + h.r * 1.5 + 2)) { o.st = 2; }
  }
  score(o, h) {
    o.done = true; const T = o.T, big = o.gift && T.id === 'duck', pts = big ? round(pow(o.need, 1.75)) : T.pts; h.score += pts; h.n++; h.m += pow(o.need, 2.15) * this.gk * h.gf * (h.me ? 1 : this.hunger) * (big ? .45 : 1); h.tally[T.id] = (h.tally[T.id] || 0) + 1; if (!h.best || o.need > h.best.need) h.best = { T, need: o.need }; h.pulse = 1;
    if (!o.gift) this.eaten++;
    if (h.me) { this.combo++; this.comboT = 1.3; if (o === this.mark) this.mark = null; }
    if (o.h > 5) for (const b of this.objs) if (b.st === 0 && !b.hop) { const d = hypot(b.x - o.x, b.z - o.z); if (d < 13 + o.h) b.vh = (2.6 + o.h * .1) * (1 - d / (13 + o.h)); }
    this.on.eat?.(o, h, pts);
  }
  fight() {
    for (const a of this.holes) for (const b of this.holes) {
      if (a === b || a.dead > 0 || b.dead > 0 || b.safe > 0 || a.r < b.r * 1.12) continue;
      if (hypot(a.x - b.x, a.z - b.z) < a.r - b.r * .3) { b.dead = 3; b.by = a; b.pow = {}; const p = 12 + round(b.score * .18); a.score += p; a.kills++; a.m += pow(b.R, 2.15) * .22; b.m = max(1, b.m * .6); a.pulse = 1; this.on.gulp?.(a, b, p); if (b.me && this.endless && !this.demo) return this.finish(); }
    }
  }

  /* ---------- power signs ---------- */
  powers(dt) {
    if ((this.powT -= dt) <= 0 && this.pows.length < 7) { this.powT = 8 + this.R() * 4; const k = Object.keys(POWERS)[floor(this.R() * 3)], near = this.R() < .6, m = this.me; for (let i = 0; i < 30; i++) { const x = LINE(floor(this.R() * (SIDE + 1))) + (this.R() < .5 ? 0 : (this.R() - .5) * 60), z = LINE(floor(this.R() * (SIDE + 1))); const d = hypot(x - m.x, z - m.z); if (abs(x) > EDGE - 2 || d < m.r + 8 || (near && d > 34 + m.r * 4)) continue; this.pows.push({ k, x, z, t: 0 }); break; } }
    for (const p of this.pows) { p.t += dt; for (const h of this.holes) if (h.dead <= 0 && !p.got && hypot(p.x - h.x, p.z - h.z) < h.r + .7) { p.got = true; h.pow[p.k] = POWERS[p.k]; this.on.power?.(p, h); } }
    this.pows = this.pows.filter((p) => !p.got && p.t < 34);
  }

  /* ---------- "you can always see something you are almost big enough to eat" ----------
     Looks at what is really on screen. If nothing there is a little too big for you, something is dropped in. */
  tempt(dt) {
    const h = this.me; if (h.dead > 0) { this.mark = null; this.next = null; return; }
    const ok = (o) => o && o.st !== 1 && o.st !== 2 && o.need > h.r && o.need <= h.r * BAND && this.seen(o);
    if (!ok(this.mark)) this.mark = null;
    if ((this.wait -= dt) <= 0 || !this.mark) {
      this.wait = .2; let best = null, bs = 1e9; for (const o of this.objs) if (ok(o)) { const s = o.need / h.r * 60 + hypot(o.x - h.x, o.z - h.z) / h.r * 1.2 - (o === this.mark ? 4 : 0) + (o.go ? 2 : 0); if (s < bs) { bs = s; best = o; } } this.mark = best;
    }
    this.want += dt; if (this.mark) { this.shown += dt; this.gift = .04; this.next = this.mark; } else { this.next = null; if ((this.gift -= dt) <= 0) this.deliver(); }
  }
  /** 0 when it has just come within reach, 1 when it fits. */
  near(o = this.mark) { return o ? clamp((this.me.r / o.need - 1 / BAND) / (1 - 1 / BAND)) : 1; }
  deliver() {
    const h = this.me; this.gift = 1.1; if (this.mode === 'sweep' && this.total - this.eaten < 25) return;
    const fit = LADDER.filter((T) => T.need > h.r * 1.07 && T.need < h.r * 1.27 && T.h < 12 && !['loco', 'wagon', 'peg', 'cranes'].includes(T.id)), T = fit.length && this.R() < .75 ? fit[floor(this.R() * fit.length)] : KIND.duck, sc = T.id === 'duck' ? h.r * 1.16 : 1, f = T.f * sc;
    let best = null, bs = 1e9; for (let i = 0; i < 40; i++) { const a = this.R() * TAU, d = h.r + f + 2 + this.R() * (4 + h.r * 2.6), x = h.x + cos(a) * d, z = h.z + sin(a) * d; if (abs(x) > BOARD - 4 - f || abs(z) > BOARD - 4 - f || !this.seen({ x, z, h: T.h * sc }, .78)) continue; let hit = 0; for (const o of this.objs) if (o.st === 0) { const q = hypot(o.x - x, o.z - z) - o.f - f; if (q < 0) hit += min(-q, 3) * (o.f > 1.5 ? 3 : 1); } if (hit < bs) { bs = hit; best = [x, z]; } if (!hit) break; }
    if (!best) return;
    // ducks you have left behind make room for the new one
    const left = this.objs.filter((o) => o.gift && o.st === 0 && o.T.id === 'duck' && !this.seen(o, 1.5)); while (left.length > 1) left.shift().st = 2;
    const y = groundY(...best), o = this.make({ T, x: best[0], z: best[1], y, ry: this.R() * TAU, c: T.tints ? floor(this.R() * T.tints.length) : -1, sc, gift: true }); o.y = y + 9 + h.r * 3; o.st = 3; o.vy = 7 + h.r * 2.2; this.objs.push(o); this.gifts++; this.on.gift?.(o);
  }

  /* ---------- the rivals ---------- */
  drive(h, dt) {
    const S = h.me ? (this.autoSkill || SKILL.normal) : this.skill; h.think -= dt;
    let fx = 0, fz = 0, scared = false;
    for (const o of this.holes) if (o !== h && o.dead <= 0 && o.r > h.r * 1.12 && h.safe <= 0) { const dx = h.x - o.x, dz = h.z - o.z, d = hypot(dx, dz) || 1, near = o.r * 1.7 + 3.5 - d; if (near > 0) { scared = true; fx += dx / d * near; fz += dz / d * near; } }
    if (scared) { const e = BOARD - 8; if (abs(h.x) > e - h.r) fx -= sign(h.x) * 4; if (abs(h.z) > e - h.r) fz -= sign(h.z) * 4; const l = hypot(fx, fz) || 1; h.ix = fx / l; h.iz = fz / l; h.think = 0; return; }
    if (h.think <= 0 || (h.goal && h.goal.st !== 0 && h.goal.st !== undefined)) {
      h.think = S.think * (.7 + this.R() * .6); h.goal = null; const N = 16, W = 20, O = N * W / 2, cell = h.cell ||= new Float32Array(N * N); cell.fill(0);
      for (const o of this.objs) if (o.st === 0 && o.need <= h.r) cell[floor(clamp((o.x + O) / W, 0, N - 1)) * N + floor(clamp((o.z + O) / W, 0, N - 1))] += o.T.val;
      let bc = -1, bs = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = cell[i * N + j]; if (!v) continue; const x = i * W - O + 10, z = j * W - O + 10, s = v / (hypot(x - h.x, z - h.z) + 9) * (1 + (this.R() - .5) * S.wild * 2); if (s > bs) { bs = s; bc = i * N + j; } }
      let best = null, b2 = 0; for (const o of this.objs) if (o.st === 0 && o.need <= h.r) { const d = max(.5, hypot(o.x - h.x, o.z - h.z) - h.r), c = floor(clamp((o.x + O) / W, 0, N - 1)) * N + floor(clamp((o.z + O) / W, 0, N - 1)), s = o.T.val / (d * d + 10) * (c === bc ? 1 : .6) * (1 + (this.R() - .5) * S.wild); if (s > b2) { b2 = s; best = o; } }
      const near = best && hypot(best.x - h.x, best.z - h.z) < 24 + h.r * 2; h.goal = near ? best : bc >= 0 ? { x: floor(bc / N) * W - O + 10, z: (bc % N) * W - O + 10 } : best || { x: (this.R() - .5) * EDGE * 1.6, z: (this.R() - .5) * EDGE * 1.6 };
      if (S.hunt && h.r > 2) for (const o of this.holes) if (o !== h && o.dead <= 0 && o.safe <= 0 && h.r > o.r * 1.2 && hypot(o.x - h.x, o.z - h.z) < h.r * 2.2 + 5 && this.R() < S.hunt * .6) h.goal = o;
      for (const p of this.pows) if (hypot(p.x - h.x, p.z - h.z) < 16 + h.r && this.R() < .5) h.goal = p;
    }
    const g = h.goal; if (!g) return; const dx = g.x - h.x, dz = g.z - h.z, d = hypot(dx, dz) || 1; h.ix = dx / d * min(1, d / 1.2 + .2); h.iz = dz / d * min(1, d / 1.2 + .2); if (d < .5 && g.st === undefined) h.think = 0;
  }
}

export { FOV, PITCH_CAM, GOALS, SKILL, POWERS, Sim };
