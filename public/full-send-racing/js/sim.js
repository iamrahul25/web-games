// Race rules, arcade car physics, bot drivers and the adaptive director. No DOM access.
import { clamp, lerp, damp, rng } from './util.js';
import { carStats, CARS, BOTS } from './data.js';

const PUSH = 0.3;        // how hard bends throw you outwards
const G = 28;
export const NITRO_TOP = 1.27;
export const DRIFT_T = [0.65, 1.4, 2.4]; // seconds of drift for each boost tier

export function newCar(spec, o = {}) {
  return {
    ...spec, name: '', s: 0, x: 0, v: 0, vx: 0, h: 0, vy: 0, air: false, airT: 0, steer: 0, yaw: 0, roll: 0,
    drift: 0, driftT: 0, nitro: 0.35, boosting: false, miniT: 0, padT: 0, slip: 0, spinT: 0, spinA: 0, hitT: 0,
    hl: 2.15, hw: 0.95, off: false, brake: false, squeal: 0, mul: 1, ghostT: 0,
    inp: { steer: 0, gas: 0, brake: 0, drift: false, nitro: false }, prevGap: 0, rank: 1, done: 0, lapStart: 0, best: 0, ...o,
  };
}

export function stepCar(c, dt, tr, ev) {
  const I = c.inp, W = tr.W;
  if (c.hitT > 0) c.hitT -= dt;
  if (c.ghostT > 0) c.ghostT -= dt;
  let steer = I.steer, gas = I.gas, brake = I.brake;
  if (c.spinT > 0) { c.spinT -= dt; steer = 0; gas = 0; brake = 0.25; c.spinA += dt * 11 * Math.min(1, c.spinT + 0.25); if (c.spinT <= 0) c.spinA = 0; }
  const k = tr.curv(c.s), ax = Math.abs(c.x);
  c.off = ax > W + 0.6 && !c.air;

  // --- boosts
  const want = I.nitro && c.spinT <= 0;
  if (want && !c.boosting && c.nitro > 0.12) { c.boosting = true; ev && ev('nitro', c); }
  if (!want || c.nitro <= 0) c.boosting = false;
  if (c.boosting) c.nitro = Math.max(0, c.nitro - (dt * 0.34) / c.nitroCap);
  if (c.miniT > 0) c.miniT -= dt;
  if (c.padT > 0) c.padT -= dt;
  let mt = 1, ma = 1;
  if (c.miniT > 0) { mt = 1.14; ma = 1.9; }
  if (c.boosting) { mt = NITRO_TOP; ma = 2.3; }
  if (c.padT > 0) { mt = Math.max(mt, 1.3); ma = Math.max(ma, 3); }
  mt += c.slip * 0.06;
  let top = c.top * c.mul * mt; const acc = c.acc * lerp(1, c.mul, 0.5) * ma;
  if (c.off) top *= 0.5;

  // --- along the road
  if (c.v < top) c.v += acc * gas * (1 - (c.v / top) * (c.v / top)) * dt; else c.v -= (c.v - top) * (c.off ? 1.7 : 0.9) * dt;
  if (gas < 0.1) c.v -= 7 * dt;
  if (brake > 0) c.v -= 42 * brake * dt;
  if (!c.air) c.v -= tr.samp(tr.sl, c.s) * 10 * dt;
  c.brake = brake > 0.1;

  // --- across the road
  const latMax = c.grip * clamp(c.v / 17, 0, 1);
  if (!c.drift && I.drift && Math.abs(steer) > 0.25 && c.v > 24 && !c.air) { c.drift = Math.sign(steer); c.driftT = 0; }
  if (c.drift && (!I.drift || c.v < 18 || c.spinT > 0)) {
    let tier = 0; for (const t of DRIFT_T) if (c.driftT > t) tier++;
    if (tier && c.spinT <= 0) { c.miniT = [0, 0.7, 1.2, 1.9][tier]; ev && ev('mini', c, tier); }
    c.drift = 0; c.driftT = 0;
  }
  const push = c.air ? 0 : -k * c.v * c.v * PUSH;
  let tgt, resp;
  if (c.drift) {
    tgt = c.drift * latMax * (0.8 + 0.75 * steer * c.drift) + push; resp = 5;
    const working = clamp(Math.abs(k) * 90, 0.35, 1.2) * (Math.sign(k) === c.drift || Math.abs(k) < 0.002 ? 1 : 0.3);
    c.driftT += dt * working * c.driftGain; c.nitro = Math.min(1, c.nitro + dt * 0.13 * working * c.driftGain);
    if (c.v > c.top * 0.8) c.v -= 3.2 * dt;
  } else { tgt = steer * latMax + push; resp = c.air ? 1.2 : 8; }
  c.vx = damp(c.vx, tgt, resp, dt);
  const strain = Math.abs(push) / (latMax + 0.01);
  if (!c.drift && strain > 0.92 && c.v > 30) c.v -= 5 * dt;
  c.squeal = c.air ? 0 : c.drift ? 1 : clamp((strain - 0.72) * 2.6, 0, 1) * Math.min(1, Math.abs(steer) * 2);
  c.steer = damp(c.steer, steer, 12, dt);
  c.x += c.vx * dt;
  c.s += (c.v * dt) / clamp(1 - k * c.x, 0.8, 1.25);
  c.yaw = damp(c.yaw, c.drift ? c.drift * (0.42 + 0.16 * steer * c.drift) : clamp(steer * 0.13 + c.vx * 0.004, -0.24, 0.24), c.drift ? 7 : 9, dt);
  c.roll = damp(c.roll, clamp(-c.vx * 0.004 - (c.drift || 0) * 0.05, -0.1, 0.1), 7, dt);

  // --- barriers
  const lim = W + 3.9;
  if (Math.abs(c.x) > lim) {
    const sd = Math.sign(c.x), hit = Math.max(0, c.vx * sd);
    c.x = sd * lim; c.vx = -sd * Math.max(2.5, hit * 0.4); c.v *= 1 - Math.min(0.2, hit * 0.014); c.v -= Math.min(c.v, 14 * dt);
    if (hit > 2.5 && c.hitT <= 0) { c.hitT = 0.3; ev && ev('wall', c, hit); }
  }

  // --- jumps: h is height above the road, vy is world vertical speed
  const vg = tr.samp(tr.sl, c.s) * c.v;
  if (!c.air) {
    if (c.vy - G * dt > vg + 0.05 && c.v > 30) { c.air = true; c.airT = 0; } else c.vy = vg;
  }
  if (c.air) {
    c.vy -= G * dt; c.h += (c.vy - vg) * dt; c.airT += dt;
    if (c.h <= 0) { const hard = vg - c.vy; c.h = 0; c.vy = vg; c.air = false; if (c.airT > 0.3) ev && ev('land', c, hard); }
  }
  if (c.v < 0) c.v = 0;
}

// ---------------------------------------------------------------- bots
const LV = [
  { fix: 54, rel: 0.84, corner: 0.8, line: 0.3, drift: 0, nit: 0.12, err: 0.9, ra: 0.13, rb: 0.01 },
  { fix: 63, rel: 0.925, corner: 0.91, line: 0.6, drift: 0.2, nit: 0.35, err: 0.5, ra: 0.08, rb: 0.03 },
  { fix: 68.5, rel: 0.96, corner: 0.97, line: 0.85, drift: 0.6, nit: 0.7, err: 0.2, ra: 0.05, rb: 0.04 },
  { fix: 77, rel: 0.995, corner: 1.02, line: 1, drift: 0.9, nit: 1, err: 0.05, ra: 0.03, rb: 0.05 },
  { fix: 88, rel: 1.04, corner: 1.07, line: 1, drift: 1, nit: 1.1, err: 0, ra: 0.02, rb: 0.05 },
];
export function levelParams(l) {
  l = clamp(l, 0, 4); const i = Math.min(3, Math.floor(l)), f = l - i, o = {};
  for (const k in LV[0]) o[k] = lerp(LV[i][k], LV[i + 1][k], f);
  return o;
}
const LEVEL_OF = { easy: 0, medium: 1, hard: 2, elite: 3 };

function think(c, dt, tr, others, r) {
  const p = c.ai, I = c.inp, W = tr.W;
  p.t -= dt;
  if (p.t <= 0) { p.t = 1.2 + r() * 2; p.wob = (r() * 2 - 1) * p.err * 2.6; p.slack = r() < p.err * 0.35 ? 0.86 : 1; p.go = r() < p.nit * 0.6; }
  let km = 0, kd = 0; const look = c.v * 1.15 + 12;
  for (let d = 0; d < look; d += 12) { const k = tr.curv(c.s + d); if (Math.abs(k) > Math.abs(km)) { km = k; kd = d; } }
  const kNow = tr.curv(c.s), side = p.drift > 0.5 ? 1.32 : 1;
  const vc = Math.sqrt((c.grip * p.corner * side * p.slack) / (PUSH * Math.abs(km) + 1e-5));
  const allow = Math.sqrt(vc * vc + 2 * 24 * Math.max(0, kd - 14));
  let xT = tr.samp(tr.line, c.s + c.v * 0.55) * p.line + p.lane * (1 - Math.min(1, Math.abs(km) * 60)) + p.wob;
  // avoid whoever is ahead, or give cars alongside some room
  let near = 1e9, slot = null;
  for (const o of others) {
    if (o === c) continue; const g = tr.gap(o.s, c.s);
    if (g > -4.5 && g < 5 && Math.abs(o.x - c.x) < 2.6) xT += (c.x >= o.x ? 1 : -1) * 1.6;
    else if (g > 0 && g < 8 + Math.max(0, c.v - o.v) * 1.4 && Math.abs(o.x - xT) < 2.3 && g < near) { near = g; slot = o; }
  }
  if (slot) { const s = slot.x > 0 ? -1 : 1; xT = slot.x + (Math.abs(slot.x) < 3 ? (c.x >= slot.x ? 1 : -1) : s) * 2.9; }
  xT = clamp(xT, -W + 1.3, W - 1.3);
  const push = -kNow * c.v * c.v * PUSH, latMax = c.grip * clamp(c.v / 17, 0.05, 1);
  const need = ((xT - c.x) * 1.7 - push) / latMax;
  const wantDrift = p.drift > 0.1 && Math.abs(need) > (c.drift ? 0.5 : 1.02 - p.drift * 0.1) && Math.abs(kNow) > 0.006 && Math.sign(need) === Math.sign(kNow);
  if (wantDrift && (c.drift || p.can)) { I.drift = true; I.steer = clamp(c.drift ? (Math.abs(need) - 0.8) / 0.75 * c.drift : need, -1, 1); if (!c.drift && I.drift) p.can = r() < p.drift; }
  else { I.drift = false; I.steer = clamp(need, -1, 1); if (Math.abs(kNow) < 0.003) p.can = r() < p.drift; }
  I.brake = c.v > allow * 1.03 ? clamp((c.v - allow) / 8, 0.2, 1) : 0;
  I.gas = I.brake ? 0 : 1;
  const straight = Math.abs(km) < 0.0052;
  I.nitro = c.boosting ? !(vc < c.v * 0.95) : p.go && straight && c.nitro > 0.3;
  c.nitro = Math.min(1, c.nitro + dt * 0.022 * p.nit);
}

// ---------------------------------------------------------------- race
export class Race {
  /** o: { track, mode:'race'|'rush'|'time', car, up, level, skill (0..1), laps, seed, bots } */
  constructor(o) {
    this.o = o; this.tr = o.track; this.mode = o.mode; this.laps = o.laps || 3; this.r = rng(o.seed || 1);
    this.t = 0; this.count = o.count ?? 3.6; this.state = 'grid'; this.ev = []; this.emit = (t, c, a, b) => { this.ev.push(t, c, a, b); };
    this.stats = { near: 0, drift: 0, takedown: 0, coins: 0, air: 0, overtake: 0, wall: 0, hit: 0, off: 0, perfect: 0, topV: 0 };
    this.style = 0; this.combo = 0; this.comboT = 0; this.bestCombo = 0; this.dir = 0; this.lead = 0;
    const st = carStats(o.car, o.up), P = this.p = newCar({ top: st.top, acc: st.acc, grip: st.grip, nitroCap: st.nitro, driftGain: st.drift, mass: st.mass }, { me: true, name: o.name || 'You' });
    this.cars = [P]; this.items = this.tr.items.map((i) => ({ ...i, off: 0 }));
    if (o.mode === 'race') this.grid(o, st);
    else { P.s = o.mode === 'time' ? -60 : 0; if (o.mode === 'rush') this.initRush(); }
    this.rank();
  }

  grid(o, st) {
    const n = o.bots ?? 7, adaptive = o.level === 'adaptive', lvl = adaptive ? o.skill * 4 : LEVEL_OF[o.level] ?? 1, p = levelParams(lvl);
    this.lvl = lvl;
    const names = BOTS.slice().sort(() => this.r() - 0.5).slice(0, n), slots = n + 1;
    for (let i = 0; i < n; i++) {
      const spread = lerp(0.915, 1.015, n > 1 ? i / (n - 1) : 1); // i = n-1 is the pace-setter
      const top = adaptive ? st.top * p.rel : p.fix * 0.45 + st.top * p.rel * 0.55;
      const b = newCar({ top: top * spread, acc: st.acc * lerp(p.rel, 1, 0.3) * spread, grip: lerp(17 + lvl * 1.5, st.grip, adaptive ? 0.8 : 0.5) * spread, nitroCap: 1, driftGain: 1, mass: 1 },
        { name: names[i][0], col: names[i][1], body: CARS[Math.min(CARS.length - 1, Math.floor(this.r() * (3 + lvl * 2.4)))].id });
      b.ai = { ...p, lane: (this.r() * 2 - 1) * 4.5, wob: 0, slack: 1, t: this.r(), go: false, can: true };
      b.slot = n - 1 - i; this.cars.push(b);
    }
    this.p.slot = Math.min(slots - 1, o.start ?? Math.max(4, slots - 3));
    for (const b of this.cars) { if (b !== this.p && b.slot >= this.p.slot) b.slot++; b.s = -9 - b.slot * 7.5; b.x = (b.slot % 2 ? 1 : -1) * 3.6; }
    this.p.rankPrev = this.p.slot + 1;
  }

  initRush() {
    this.time = 26; this.level = 1; this.next = 700; this.traffic = []; this.spawnS = 150; this.lastLane = 0; this.dist = 0; this.score = 0;
    for (let i = 0; i < 16; i++) { const c = newCar({ top: 40, acc: 8, grip: 14, nitroCap: 1, driftGain: 1, mass: 1 }); c.traffic = true; this.traffic.push(c); this.cars.push(c); this.spawn(c); }
  }
  spawn(c) {
    const lanes = [-6.7, -2.25, 2.25, 6.7]; let l = Math.floor(this.r() * 4); if (l === this.lastLane) l = (l + 1 + Math.floor(this.r() * 3)) % 4;
    this.lastLane = l; const dens = lerp(46, 24, clamp((this.level - 1) / 10, 0, 1));
    this.spawnS = Math.max(this.spawnS, this.p.s + 170) + dens * (0.7 + this.r() * 0.7);
    const kind = this.r(); c.type = kind < 0.68 ? 0 : kind < 0.86 ? 1 : 2;
    c.hl = [2.15, 2.6, 5][c.type]; c.hw = [0.95, 1.05, 1.3][c.type];
    c.s = this.spawnS; c.x = c.lx = lanes[l]; c.vx = 0; c.v = c.cv = 20 + this.r() * 8 + (l > 1 ? 0 : 6); c.spinT = 0; c.spinA = 0; c.h = 0; c.vy = 0; c.air = false; c.prevGap = 1; c.near = false;
    c.look = Math.floor(this.r() * 6); c.laneT = 2 + this.r() * 6; c.sig = 0; c.gone = 0;
  }

  stylePts(n, label) {
    this.combo = this.comboT > 0 ? Math.min(this.combo + 1, 20) : 1; this.comboT = 3.6; this.bestCombo = Math.max(this.bestCombo, this.combo);
    const m = 1 + (this.combo - 1) * 0.25; this.style += n * m; if (this.mode === 'rush') this.score += n * m;
    this.emit('style', this.p, label, Math.round(n * m));
  }

  step(dt) {
    const P = this.p;
    if (this.state === 'grid') {
      this.count -= dt;
      if (P.inp.nitro && !this.wasNitro) this.pressAt = this.count;
      this.wasNitro = P.inp.nitro;
      if (this.count <= 0) {
        this.state = 'run'; this.emit('go', P);
        if (this.pressAt != null && this.pressAt < 0.45 && P.inp.nitro) { P.padT = 1.3; this.stats.perfect++; this.stylePts(100, 'Perfect start'); }
      }
      return;
    }
    this.t += dt;
    if (this.mode === 'race') this.director(dt);
    for (const c of this.cars) if (c.ai) think(c, dt, this.tr, this.cars, this.r);
    if (this.traffic) this.moveTraffic(dt);
    const cb = this.emit;
    for (const c of this.cars) if (!c.traffic) stepCar(c, dt, this.tr, c === P || (c.ai && !P.ai) ? cb : null);
    this.collide(dt); this.pickups(dt); this.slipstream(dt); this.rank(); this.track(dt);
  }

  /** Keeps the pack close. Adaptive also nudges pace live while you race. */
  director(dt) {
    const P = this.p; if (P.done) return;
    if (this.o.level === 'adaptive') {
      let ahead = -1e9; for (const c of this.cars) if (c.ai) ahead = Math.max(ahead, c.s);
      this.dir = clamp(this.dir + (P.s > ahead ? clamp((P.s - ahead) / 90, 0, 1) : -clamp((ahead - P.s - 40) / 160, 0, 1)) * 0.004 * dt, -0.05, 0.045);
    }
    for (const c of this.cars) {
      if (!c.ai) continue; const g = P.s - c.s;
      const m = 1 + (g > 0 ? clamp(g / 260, 0, 1) * c.ai.rb : clamp(g / 260, -1, 0) * c.ai.ra) + this.dir;
      c.mul = damp(c.mul, m, 1, dt);
    }
  }

  moveTraffic(dt) {
    const P = this.p, tr = this.tr;
    for (const c of this.traffic) {
      if (c.s < P.s - 45 || c.gone > 2.2) { this.spawn(c); continue; }
      if (c.spinT > 0) { c.gone += dt; c.spinA += dt * 9; c.h = Math.max(0, c.h + c.vy * dt); c.vy -= 24 * dt; c.v = Math.max(0, c.v - 10 * dt); c.x += c.vx * dt; c.s += c.v * dt; continue; }
      if (this.level > 2 && c.type < 2) {
        c.laneT -= dt;
        if (c.laneT < 1 && !c.sig) { c.sig = c.lx > 5 ? -1 : c.lx < -5 ? 1 : this.r() < 0.5 ? -1 : 1; }
        if (c.laneT < 0) {
          const nx = clamp(c.lx + c.sig * 4.45, -6.7, 6.7); let ok = true;
          for (const o of this.cars) if (o !== c && Math.abs(o.x - nx) < 2.6 && Math.abs(tr.gap(o.s, c.s)) < 14) ok = false;
          if (ok) c.lx = nx; c.laneT = 4 + this.r() * 7; c.sig = 0;
        }
      }
      let v = c.cv; for (const o of this.traffic) { const g = o.s - c.s; if (o !== c && g > 0 && g < 18 && Math.abs(o.x - c.x) < 2.2) v = Math.min(v, o.v); }
      c.v = damp(c.v, v, 2, dt); const px = c.x; c.x = damp(c.x, c.lx, 1.6, dt); c.yaw = clamp((c.x - px) / dt * 0.03, -0.2, 0.2); c.s += c.v * dt;
    }
  }

  collide() {
    const cs = this.cars, tr = this.tr, P = this.p;
    for (let i = 0; i < cs.length; i++) {
      const a = cs[i];
      for (let j = i + 1; j < cs.length; j++) {
        const b = cs[j]; if (a.traffic && b.traffic) continue;
        const g = tr.gap(b.s, a.s), hl = a.hl + b.hl;
        if (Math.abs(g) > hl + 12) { if (a === P) b.prevGap = g; continue; }
        const dx = b.x - a.x, hw = a.hw + b.hw, touch = Math.abs(g) < hl && Math.abs(dx) < hw && Math.abs(a.h - b.h) < 1.2 && a.ghostT <= 0 && b.ghostT <= 0 && b.spinT <= 0 && a.spinT <= 0;
        if (a === P) {
          if (b.prevGap > 0 && g <= 0 && Math.abs(dx) < hw + 1.25 && !touch && a.v - b.v > 5 && b.hitT <= 0 && b.spinT <= 0 && !P.ai) {
            this.stats.near++; P.nitro = Math.min(1, P.nitro + 0.1); this.emit('near', P, Math.sign(dx)); this.stylePts(50, 'Near miss');
            if (this.traffic) this.time += 0.25;
          }
          b.prevGap = g;
        }
        if (!touch) continue;
        const px = hw - Math.abs(dx), ps = hl - Math.abs(g), sd = dx >= 0 ? 1 : -1, wa = b.mass / (a.mass + b.mass), wb = 1 - wa;
        const rel = a.v - b.v, first = a.hitT <= 0 && b.hitT <= 0, me = a === P;
        if (me && !P.ai && (P.boosting || P.padT > 0) && first && (rel > 2 || Math.abs(a.vx - b.vx) > 5)) { // takedown
          b.spinT = 1.5; b.spinA = 0; b.hitT = 1.6; b.vx = sd * 9; b.vy = 7; b.ghostT = 2; a.hitT = 0.25; a.v *= this.traffic ? 0.95 : 0.985; if (!this.traffic) b.v *= 0.62;
          else b.v = a.v * 0.9;
          this.stats.takedown++; P.nitro = Math.min(1, P.nitro + 0.15); this.emit('take', b); this.stylePts(200, this.traffic ? 'Smash' : 'Takedown'); continue;
        }
        if (this.traffic && me && ps < px * 2.2 + 1 && rel > 6) { // rear-ended traffic
          a.v = Math.max(14, b.v * 0.7); a.s -= ps + 0.3; b.v += 9; b.spinT = 1.4; b.vx = sd * 5; b.vy = 5; a.hitT = 0.8; a.ghostT = 1.2; a.boosting = false;
          this.time -= 1.5; this.stats.hit++; this.combo = 0; this.comboT = 0; this.emit('crash', a, rel); continue;
        }
        if (px < ps * 0.75) { // side to side
          a.x -= sd * px * wa; b.x += sd * px * wb; const v = a.vx - b.vx;
          if (v * sd > 0) { a.vx -= v * wa * 1.5; b.vx += v * wb * 1.5; }
          if (first && Math.abs(v) > 2) { this.emit('bump', me ? a : b, Math.abs(v), sd); if (me) this.stats.hit++; }
        } else { // nose to tail
          const front = g > 0 ? b : a, back = g > 0 ? a : b, d = back.v - front.v;
          back.s -= ps * 0.6; front.s += ps * 0.4;
          if (d > 0) { back.v -= d * 0.75 * (back === a ? wa : wb) * 1.2; front.v += d * 0.5; if (first && d > 3) { this.emit('bump', me ? a : b, d, 0); if (me) this.stats.hit++; } }
        }
        a.hitT = Math.max(a.hitT, 0.35); b.hitT = Math.max(b.hitT, 0.35);
      }
    }
  }

  pickups(dt) {
    const P = this.p, tr = this.tr;
    for (const o of this.items) {
      if (o.off > 0) { o.off -= dt; continue; }
      const heavy = o.k === 'pad' || o.k === 'ramp';
      for (const c of this.cars) {
        if (c !== P && !(heavy && c.ai)) continue;
        const g = tr.gap(c.s, o.s); if (g < -3 || g > 3.5) continue;
        const dx = Math.abs(c.x - o.x);
        if (o.k === 'coin') { if (dx < 1.9 && c.h < 2.5 && !P.ai) { o.off = 14; this.stats.coins++; P.nitro = Math.min(1, P.nitro + 0.012); this.emit('coin', c); } }
        else if (o.k === 'can') { if (dx < 2 && c.h < 2.5) { o.off = 14; P.nitro = Math.min(1, P.nitro + 0.3); this.emit('can', c); } }
        else if (c.h < 0.4 && !c.air && dx < 2.4 && c.padT < 0.8) {
          if (o.k === 'pad') { c.padT = 1; if (c === P) this.emit('pad', c); }
          else if (c.v > 25 && g > 0) { c.vy = tr.samp(tr.sl, c.s) * c.v + 5.5 + c.v * 0.09; c.air = true; c.airT = 0; c.h = 0.4; if (c === P) this.emit('ramp', c); }
        }
      }
    }
  }

  slipstream(dt) {
    for (const c of this.cars) {
      if (c.traffic) continue; let on = false;
      if (c.v > 38) for (const o of this.cars) { if (o === c) continue; const g = this.tr.gap(o.s, c.s); if (g > 5 && g < 30 && Math.abs(o.x - c.x) < 1.7) { on = true; break; } }
      c.slip = clamp(c.slip + (on ? dt * 1.6 : -dt * 1.2), 0, 1); if (c.slip > 0.5) c.nitro = Math.min(1, c.nitro + dt * 0.07);
    }
  }

  rank() {
    if (this.traffic) return;
    const l = this.order = this.order || this.cars.slice();
    for (let i = 1; i < l.length; i++) for (let j = i; j > 0 && this.ahead(l[j], l[j - 1]); j--) { const t = l[j]; l[j] = l[j - 1]; l[j - 1] = t; }
    for (let i = 0; i < l.length; i++) l[i].rank = i + 1;
    const P = this.p;
    if (this.state === 'run' && !P.done && P.rankPrev) {
      if (P.rank < P.rankPrev) { this.stats.overtake += P.rankPrev - P.rank; this.emit('pass', P, P.rank); if (this.t > 4) this.stylePts(30, 'Overtake'); }
      if (P.rank !== P.rankPrev) P.rankPrev = P.rank;
    }
  }
  ahead(a, b) { if (a.done || b.done) return a.done && (!b.done || a.done < b.done); return a.s > b.s; }

  track(dt) {
    const P = this.p, L = this.tr.L, S = this.stats;
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    if (!P.ai) {
      if (P.drift) { S.drift += dt; this.driftHold = (this.driftHold || 0) + dt; } else if (this.driftHold) { if (this.driftHold > 0.9) this.stylePts(Math.round(this.driftHold * 40), 'Drift'); this.driftHold = 0; }
      if (P.off) S.off += dt; S.topV = Math.max(S.topV, P.v);
      if (P.air) this.airMax = P.airT; else if (this.airMax) { if (this.airMax > 0.5) { S.air++; this.stylePts(Math.round(this.airMax * 90), 'Big air'); P.nitro = Math.min(1, P.nitro + 0.1); } this.airMax = 0; }
      if (P.off && this.combo > 1 && P.v > 20) this.comboT -= dt * 2;
    }
    if (this.mode === 'rush') {
      if (this.over) return;
      this.time -= dt; this.score += P.v * dt * 0.6; this.dist = P.s;
      if (P.s > this.next) { this.level++; const add = Math.max(7.2, 13.4 - this.level * 0.38); this.time = Math.min(40, this.time + add); this.next += 700; this.emit('check', P, add); }
      if (this.time <= 0) { this.time = 0; this.over = true; this.emit('over', P); }
      return;
    }
    for (const c of this.cars) {
      if (c.done) continue;
      const lap = Math.floor(c.s / L);
      if (lap > (c.lap ?? -1)) {
        if (c.lap >= 0) { const lt = this.t - c.lapStart; if (!c.best || lt < c.best) c.best = lt; c.lastLap = lt; if (c === P) this.emit('lap', c, lt, lap); }
        c.lap = lap; c.lapStart = this.t;
        if (this.mode === 'race' && lap >= this.laps) {
          c.done = this.t; if (c === P) { this.finalRank(); this.emit('finish', P, P.rank); }
        }
      }
    }
  }
  finalRank() {
    this.rank(); const P = this.p; this.finalPos = P.rank; const goal = this.laps * this.tr.L;
    this.result = this.order.map((c) => ({ name: c.name, me: c === P, col: c.col, best: c.best, time: c.done || this.t + (goal - c.s) / Math.max(30, (c.s / this.t)) }));
    const others = this.result.filter((x) => !x.me);
    this.margin = others.length ? (P.rank === 1 ? others[0].time - P.done : this.result[0].time - P.done) : 0;
  }
  /** Hand the player's car to the autopilot (finish cinematics, tests, menu demo). */
  autopilot(level) { const p = levelParams(level); this.p.ai = { ...p, rb: 0, ra: 0, lane: 0, wob: 0, slack: 1, t: 0, go: true, can: true }; }
}

/** New adaptive skill (0..1) after a race. Aims for tight races that you win a bit under half the time. */
export function adaptSkill(skill, races, pos, n, margin) {
  const score = 1 - (pos - 1) / (n - 1), step = races < 4 ? 0.16 : 0.09;
  let d = (score - 0.78) * step * 1.3;
  if (pos === 1) d += clamp(margin / 6, 0, 1) * step * 0.8; else d -= clamp((-margin - 3) / 14, 0, 1) * step * 0.5;
  return clamp(skill + d, 0, 1);
}
