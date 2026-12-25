// The whole match, with no drawing or sound in it. It pushes events that the effects and audio read,
// so the same code runs in the browser and in the tests.
import { TAU, clamp, lerp, damp, approach, angDiff, rand, irand, pick, chance, segCircle } from './util.js';
import { WEAPONS, DROPS, NADES, NADE_IDS, SUITS, PAINTS, HELMETS, TRAILS, POWERS, MODES, DIFFS, BOT_NAMES, MEDALS, OWN_WEAPONS } from './data.js';
import { Brain } from './bots.js';

const GRAV = 1150, THRUST = 2300;
export const HEAD_Y = -15, BODY_Y = 8, SHOULDER_Y = -4;
const N = { x: 0, y: 0 };

let uid = 1;

export class World {
  constructor(o) {
    Object.assign(this, { mode: 'ffa', diff: 'medium', bots: 5, target: 20, minutes: 5, skill: 0.35, demo: false }, o);
    this.map = this.terrain.map;
    this.modeData = MODES[this.mode];
    this.teams = !!this.modeData.teams;
    if (this.diff !== 'adaptive') this.skill = DIFFS[this.diff].skill;
    this.g = GRAV * this.map.gravity;
    this.ev = []; this.fighters = []; this.shots = []; this.nades = []; this.fires = []; this.clouds = []; this.items = []; this.drums = [];
    this.t = 0; this.clock = this.mode === 'waves' ? 0 : this.minutes * 60; this.over = false; this.score = [0, 0]; this.firstBlood = false;
    const ter = this.terrain;
    this.spawns = ter.spread(16, this.map.seed + 5);
    this.bases = this.map.bases.map(([x, y]) => ({ x, y: ter.floorBelow(x, y, 600) ?? y }));
    this.makeItems();
    this.makeFighters();
    if (this.mode === 'flag') this.flags = this.bases.map((b, team) => ({ team, home: b, x: b.x, y: b.y, carrier: null, away: 0 }));
    if (this.mode === 'waves') this.wave = { n: 0, phase: 'rest', timer: 3, lives: 3, left: 0, queue: 0 };
  }
  emit(t, d = {}) { d.t = t; this.ev.push(d); if (this.ev.length > 600) this.ev.splice(0, 300); }

  // ---------- setup ----------
  makeItems() {
    const ter = this.terrain, taken = this.bases.map((b) => ({ x: b.x, y: b.y }));
    const [px, py] = this.map.power, pp = { x: px, y: ter.floorBelow(px, py) ?? py };
    const add = (kind, p, item, wait = 0) => this.items.push({ id: uid++, pad: true, kind, item, x: p.x, y: p.y - 20, ready: wait <= 0, timer: wait });
    add('power', pp, pick(Object.keys(POWERS)), 12);
    const spots = ter.spread(19, this.map.seed + 77, [...taken, pp]);
    spots.forEach((p, i) => {
      if (i < 10) add('weapon', p, this.rollWeapon()); else if (i < 14) add('health', p); else if (i < 17) add('nade', p); else add('weapon', p, this.rollWeapon());
    });
    for (const p of ter.spread(7, this.map.seed + 311, [...spots, ...taken])) this.drums.push({ id: uid++, x: p.x, y: p.y - 18, hx: p.x, hy: p.y - 18, vx: 0, vy: 0, rot: 0, hp: 34, alive: true, timer: 0, burn: 0 });
  }
  rollWeapon() {
    const used = new Set(this.items.filter((i) => i.kind === 'weapon' && i.ready).map((i) => i.item));
    let sum = 0; const e = Object.entries(DROPS).map(([k, v]) => [k, used.has(k) ? v * 0.25 : v]);
    for (const x of e) sum += x[1];
    let r = rand(sum);
    for (const [k, v] of e) if ((r -= v) <= 0) return k;
    return 'brisk';
  }
  makeFighters() {
    const names = [...BOT_NAMES].sort(() => rand() - 0.5);
    if (!this.demo) {
      const p = this.player;
      this.me = this.addFighter({ name: p.name || 'You', look: p.look, suit: p.suit, own: p.weapon, nade: p.nade, team: 0, human: true });
    }
    const n = this.mode === 'waves' ? 0 : this.bots;
    for (let i = 0; i < n; i++) this.addBot(names[i % names.length], this.teams ? (i + (this.demo ? 0 : 1)) % 2 : i + 1);
    for (const f of this.fighters) this.spawn(f, true);
  }
  addBot(name, team, extra = {}) {
    const look = { paint: pick(Object.keys(PAINTS).filter((k) => k !== 'gold')), helmet: pick(Object.keys(HELMETS)), trail: pick(Object.keys(TRAILS)) };
    const f = this.addFighter({ name, look, suit: pick(Object.keys(SUITS)), own: pick(OWN_WEAPONS), nade: pick(NADE_IDS), team, ...extra });
    f.brain = new Brain(this, f);
    return f;
  }
  addFighter(o) {
    const s = SUITS[o.suit] || SUITS.courier;
    const f = {
      id: uid++, scale: 1, hpMul: 1, ...o, suitData: s, x: 0, y: 0, vx: 0, vy: 0, aim: 0, face: 1, alive: false, deadT: 0,
      kills: 0, deaths: 0, dmg: 0, caps: 0, shotsFired: 0, shotsHit: 0, heads: 0, streak: 0, best: 0, combo: 0, comboT: 0, scrap: 0,
      in: { mx: 0, jet: 0, crouch: false, aim: 0, fire: false, melee: false, reload: false, swap: false, grab: false, nadeNext: false, nade: false }, prev: {},
      walk: 0, nemesis: null, lastBy: null, lastByT: 0,
    };
    f.maxHp = Math.round(s.hp * f.hpMul);
    this.fighters.push(f);
    return f;
  }
  spawn(f, first) {
    let best = null, bv = -1e9;
    const base = this.teams && this.mode !== 'waves' ? this.bases[f.team] : null;
    for (const p of this.spawns) {
      let near = 1500;
      for (const e of this.fighters) if (e !== f && e.alive) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (this.foes(e, f)) near = Math.min(near, d); else if (d < 60) near = Math.min(near, 100);
      }
      let v = Math.min(near, 1100) + rand(260);
      if (base) v -= Math.hypot(p.x - base.x, p.y - base.y) * 0.9;
      if (v > bv) { bv = v; best = p; }
    }
    best = best || { x: this.map.w / 2, y: 200 };
    const s = f.suitData;
    Object.assign(f, {
      x: best.x, y: best.y - 27 * f.scale, vx: 0, vy: 0, hp: f.maxHp, fuel: 100, alive: true, deadT: 0, onGround: true, air: 0, crouch: false, thrust: 0, jetting: false, jetLock: false,
      slots: [this.newSlot(f.own, true), f.found ? this.newSlot(f.found) : null], cur: f.found ? 1 : 0, fireT: 0, reloadT: 0, bloom: 0, spinT: 0, chargeT: 0, burst: 0, burstT: 0, recoil: 0, hand: 0, swapT: 0, meleeT: 0, meleeHit: false,
      nadeCount: Object.fromEntries(NADE_IDS.map((k) => [k, NADES[k].start + (s.extraNades || 0)])), nadeCharge: 0, nadeT: 0, regenT: 0, safe: first ? 1 : 1.8, burnT: 0, burnBy: null, jam: 0, shield: 0, shieldT: 0, powerT: 0, tankT: 0, ghostT: 0, still: 0, hidden: 0, hurtT: 9, wet: false, wasWet: false, near: null, lastBy: null, streak: 0, pushT: 0, landT: 9, age: 0,
    });
    f.aim = f.in.aim = best.x < this.map.w / 2 ? 0 : Math.PI; f.face = Math.cos(f.aim) >= 0 ? 1 : -1;
    if (f.brain) f.brain.reset();
    this.emit('spawn', { f });
  }
  newSlot(id, own = false, frac = 1) {
    const w = WEAPONS[id];
    return { id, own, mag: w.mag, spare: Math.round(w.spare * frac), dual: false };
  }
  foes(a, b) { return a !== b && a.team !== b.team; }
  weapon(f) { return WEAPONS[f.slots[f.cur].id]; }
  liquidAt(x, y) { for (const q of this.map.liquids || []) if (x > q.x0 && x < q.x1 && y > q.y) return q; return null; }

  // ---------- main step ----------
  update(dt) {
    this.t += dt;
    if (!this.over) this.updateMode(dt);
    for (const f of this.fighters) if (f.brain && f.alive) f.brain.update(dt);
    for (const f of this.fighters) this.updateFighter(f, dt);
    if (this.fighters.some((f) => f.gone)) this.fighters = this.fighters.filter((f) => !f.gone);
    this.updateShots(dt); this.updateNades(dt); this.updateHazards(dt); this.updateItems(dt); this.updateDrums(dt);
  }

  updateFighter(f, dt) {
    if (!f.alive) {
      f.deadT += dt;
      if (this.over) return;
      if (this.mode === 'waves') { if (!f.human) { if (f.deadT > 4) f.gone = true; } else if (this.wave.lives > 0 && f.deadT > 2.6) this.spawn(f); return; }
      if (f.deadT > (f.human ? 2.6 : 3) || (f.human && f.deadT > 0.9 && f.in.fire && !f.prev.fire)) this.spawn(f);
      f.prev.fire = f.in.fire;
      return;
    }
    const I = f.in, s = f.suitData, w = this.weapon(f);
    f.age += dt; f.hurtT += dt; f.landT += dt; f.pushT = Math.max(0, f.pushT - dt);
    for (const k of ['safe', 'jam', 'powerT', 'tankT', 'ghostT', 'swapT', 'nadeT']) if (f[k] > 0) f[k] -= dt;
    if (f.shieldT > 0 && (f.shieldT -= dt) <= 0) f.shield = 0;
    if (f.comboT > 0 && (f.comboT -= dt) <= 0) f.combo = 0;
    f.lastByT += dt;

    // aim
    f.aim = I.aim;
    const c = Math.cos(f.aim); if (Math.abs(c) > 0.08) f.face = c > 0 ? 1 : -1;

    // --- movement ---
    f.crouch = !!I.crouch && f.onGround;
    const slow = (w.slow && (f.spinT > 0.1 || I.fire) ? w.slow : 1) * (f.flagged ? 0.88 : 1), top = 285 * s.speed * slow * (f.scale > 1 ? 0.85 : 1);
    const mx = clamp(I.mx, -1, 1), ice = this.map.ice;
    if (f.onGround) {
      const to = mx * top * (f.crouch ? 0.45 : 1), acc = Math.abs(mx) > 0.05 ? (ice ? 1000 : 2700) : (ice ? 420 : 2500);
      f.vx = approach(f.vx, to, (Math.abs(f.vx) > top * 1.15 ? acc * 0.5 : acc) * dt);
    } else {
      const to = mx * 345 * s.speed * slow;
      if (Math.abs(mx) > 0.05) { if (Math.sign(to) === Math.sign(f.vx) && Math.abs(f.vx) > Math.abs(to)) f.vx = approach(f.vx, to, 330 * dt); else f.vx = approach(f.vx, to, 1450 * dt); }
      else f.vx = approach(f.vx, 0, 300 * dt);
    }
    const liq = this.liquidAt(f.x, f.y + 4), wet = !!liq;
    let want = f.jam > 0 || this.over ? 0 : clamp(I.jet, 0, 1);
    if (want < 0.1) { want = 0; f.jetLock = false; }
    if (f.fuel <= 0 && want) { if (!f.jetLock) this.emit('dry', { f }); f.jetLock = true; }
    if (f.jetLock) want = 0;
    if (want && f.onGround && f.thrust < 0.15 && f.vy > -60) { f.vy = -250; f.onGround = false; f.air = 1; this.emit('hop', { f }); }
    f.thrust = damp(f.thrust, want, want ? 16 : 11, dt);
    f.jetting = want > 0;
    if (f.jetting) { f.refillT = 0.22; if (f.tankT <= 0) f.fuel = Math.max(0, f.fuel - (36 / s.fuel) * want * dt); }
    else if ((f.refillT = (f.refillT || 0) - dt) <= 0) f.fuel = Math.min(100, f.fuel + (f.onGround ? 58 : 25) * s.refill * (f.jam > 0 ? 0 : 1) * dt);
    if (f.tankT > 0) f.fuel = 100;
    let ay = this.g - THRUST * (0.35 + 0.65 * this.map.gravity) * f.thrust * (wet ? 0.6 : 1);
    if (I.crouch && !f.onGround) ay += 650;
    if (wet) { ay -= this.g * 0.72; f.vx = damp(f.vx, 0, 1.5, dt); f.vy = damp(f.vy, 0, 2.2, dt); }
    f.vy += ay * dt;
    if (f.vy < -470 && f.pushT <= 0) f.vy = damp(f.vy, -470, 7, dt);
    if (f.vy > 840) f.vy = 840;
    if (wet !== f.wasWet) { f.wasWet = wet; this.emit('splash', { x: f.x, y: (liq || this.map.liquids.find((q) => f.x > q.x0 - 50 && f.x < q.x1 + 50) || { y: f.y }).y, v: f.vy, lava: (liq || this.map.liquids[0]).type === 'lava' }); }
    f.wet = wet && liq.type === 'water';
    if (f.wet) f.burnT = 0;
    if (wet && liq.type === 'lava') { this.hurt(f, 70 * dt + 6, { by: f.lastByT < 5 ? f.lastBy : null, how: 'lava', quiet: true }); if (!f.alive) return; f.vy = Math.min(f.vy, -420); f.burnT = Math.max(f.burnT, 1); }
    this.moveBody(f, dt);
    if (!f.alive) return;
    if (this.map.void && f.y > this.H()) { this.hurt(f, 9999, { by: f.lastByT < 6 ? f.lastBy : null, how: 'fall', pierce: true }); return; }
    if (f.onGround) f.walk += (Math.abs(f.vx) * dt) / 24;

    // --- health ---
    f.regenT += dt;
    if (f.regenT > 4.5 / (s.regen || 1) && f.hp < f.maxHp && f.hpMul === 1) f.hp = Math.min(f.maxHp, f.hp + 13 * (s.regen ? 1.6 : 1) * dt);
    if (f.burnT > 0) { f.burnT -= dt; this.hurt(f, 9 * dt, { by: f.burnBy, how: 'toaster', fire: true, quiet: true }); if (!f.alive) return; }
    f.still = Math.hypot(f.vx, f.vy) < 25 && !I.fire && f.hurtT > 0.6 ? f.still + dt : 0;
    const hide = f.ghostT > 0 ? (f.fireT > 0 ? 0.55 : 0.92) : s.cloak && f.still > 1.1 ? 0.88 : 0;
    f.hidden = damp(f.hidden, hide, hide > f.hidden ? 3 : 9, dt);

    this.updateArms(f, dt);
    f.grabbing = I.grab && !f.prev.grab;   // pickups run later in the step, after prev has moved on
    for (const k of ['fire', 'melee', 'reload', 'swap', 'grab', 'nade', 'nadeNext']) f.prev[k] = I[k];
  }
  H() { return this.map.h + 60; }

  moveBody(f, dt) {
    const sc = f.scale, dist = Math.hypot(f.vx, f.vy) * dt, steps = Math.max(1, Math.ceil(dist / 9)), h = dt / steps, was = f.onGround, vyIn = f.vy, ter = this.terrain;
    let ground = false;
    for (let k = 0; k < steps; k++) {
      f.x += f.vx * h; f.y += f.vy * h;
      for (let it = 0; it < 3; it++) {
        let touched = false;
        for (let q = 0; q < 2; q++) {
          const r = (q ? 13 : 14) * sc, cy = f.y + (q ? (f.crouch ? 1 : -13) : 12) * sc, d = ter.dist(f.x, cy);
          if (d >= r) continue;
          touched = true; ter.normal(f.x, cy, N);
          const nx = N.x, ny = N.y, vn = f.vx * nx + f.vy * ny;
          if (!q && ny < -0.62) { f.y -= Math.min((r - d) / -ny, 14); ground = true; if (vn < 0 && f.vy > 0) f.vy = 0; }
          else { f.x += nx * (r - d); f.y += ny * (r - d); if (vn < 0) { f.vx -= nx * vn; f.vy -= ny * vn; } }
        }
        if (!touched) break;
      }
    }
    // Follow gentle slopes down instead of skipping off them.
    if (!ground && was && f.thrust < 0.1 && f.vy >= -20 && f.pushT <= 0) {
      const d = ter.dist(f.x, f.y + 12 * sc) - 14 * sc;
      if (d > 0 && d < 10) { f.y += d; ground = true; f.vy = Math.max(0, f.vy); }
    }
    if (ground && !was && f.thrust < 0.4) { f.landT = 0; if (vyIn > 260) this.emit('land', { f, v: vyIn }); }
    f.onGround = ground && f.vy > -90; f.air = f.onGround ? 0 : f.air + dt;
    const m = 18;
    if (f.x < m) { f.x = m; f.vx = Math.max(0, f.vx); } if (f.x > this.map.w - m) { f.x = this.map.w - m; f.vx = Math.min(0, f.vx); }
    if (f.y < 34) { f.y = 34; f.vy = Math.max(0, f.vy); }
    if (!this.map.void && f.y > this.map.h - 20) { f.y = this.map.h - 20; f.vy = Math.min(0, f.vy); }
  }

  // ---------- weapons ----------
  shoulder(f) { return { x: f.x + f.face * 1.5 * f.scale, y: f.y + (f.crouch ? 6 : SHOULDER_Y) * f.scale }; }
  muzzle(f, len) {
    const s = this.shoulder(f), l = (len + 9) * f.scale, dx = Math.cos(f.aim) * l, dy = Math.sin(f.aim) * l, t = this.terrain.cast(s.x, s.y, dx, dy, 1);
    const k = t > 1 ? 1 : Math.max(0, t - 0.15);
    return { x: s.x + dx * k, y: s.y + dy * k };
  }
  updateArms(f, dt) {
    const I = f.in, P = f.prev; let slot = f.slots[f.cur], w = WEAPONS[slot.id];
    f.recoil = damp(f.recoil, 0, 13, dt); f.bloom = damp(f.bloom, 0, 5.5, dt); f.fireT -= dt; f.meleeT -= dt;
    if (I.swap && !P.swap && f.slots[1]) this.equip(f, 1 - f.cur);
    if (I.nadeNext && !P.nadeNext) { f.nade = NADE_IDS[(NADE_IDS.indexOf(f.nade) + 1) % NADE_IDS.length]; this.emit('ui', { f, k: 'tick' }); }
    // punch
    if (I.melee && !P.melee && f.meleeT <= 0) { f.meleeT = 0.46; f.meleeHit = false; this.emit('swing', { f }); }
    if (f.meleeT > 0 && f.meleeT < 0.4 && !f.meleeHit) { f.meleeHit = true; this.punch(f); }
    // grenades: hold to wind up, let go to throw
    if (f.human) {
      if (I.nade && f.nadeCount[f.nade] > 0 && f.nadeT <= 0) { f.nadeCharge = Math.min(1, (f.nadeCharge || 0.3) + dt * 1.15); if (I.nadePow) f.nadeCharge = I.nadePow; }
      else if (f.nadeCharge > 0) { if (!I.nadeCancel) this.throwNade(f, f.aim, f.nadeCharge); f.nadeCharge = 0; }
      else if (I.nade && !P.nade && f.nadeCount[f.nade] <= 0) this.emit('ui', { f, k: 'no' });
    }
    slot = f.slots[f.cur]; w = WEAPONS[slot.id];
    // reload
    if (f.reloadT > 0) {
      f.reloadT -= dt;
      if (f.reloadT <= 0) { const cap = w.mag * (slot.dual ? 2 : 1), n = Math.min(cap - slot.mag, slot.own ? 1e9 : slot.spare); slot.mag += n; if (!slot.own) slot.spare -= n; this.emit('loaded', { f }); }
    }
    if (I.reload && !P.reload) this.reload(f);
    if (slot.mag <= 0 && f.reloadT <= 0 && !f.burst) {
      if (slot.own || slot.spare > 0) this.reload(f);
      else { f.slots[f.cur] = null; f.cur = 0; f.swapT = 0.25; this.emit('spent', { f }); return; }
    }
    const ready = f.swapT <= 0 && f.reloadT <= 0 && f.meleeT <= 0 && !this.over && f.nadeCharge <= 0;
    let trig = I.fire && ready && slot.mag > 0;
    if (I.fire) f.safe = Math.min(f.safe, 0);
    if (w.spin) { f.spinT = clamp(f.spinT + (trig ? dt / w.spin : -dt * 1.6), 0, 1); if (f.spinT < 1) trig = false; } else f.spinT = 0;
    if (w.charge) {
      if (trig && f.fireT <= 0) { if (f.chargeT === 0) this.emit('charge', { f }); f.chargeT += dt; if (f.chargeT < w.charge) trig = false; } else { trig = false; f.chargeT = 0; }
    } else f.chargeT = 0;
    if (f.burst > 0) { f.burstT -= dt; while (f.burst > 0 && f.burstT <= 0) { f.burst--; f.burstT += w.burstGap || 0.05; if (slot.mag > 0) this.shoot(f, slot, w); } return; }
    if (!trig) { if (f.fireT < 0) f.fireT = 0; return; }
    let guard = 4;
    while (f.fireT <= 0 && slot.mag > 0 && guard--) {
      f.fireT += w.rate * (slot.dual ? 0.56 : 1);
      if (w.burst) { f.burst = w.burst - 1; f.burstT = w.burstGap; }
      this.shoot(f, slot, w); f.chargeT = 0;
    }
  }
  equip(f, i) { if (!f.slots[i] || i === f.cur) return; f.cur = i; f.reloadT = 0; f.swapT = 0.22; f.burst = 0; f.spinT = 0; f.chargeT = 0; this.emit('swap', { f }); }
  reload(f) {
    const s = f.slots[f.cur], w = WEAPONS[s.id];
    if (f.reloadT > 0 || s.mag >= w.mag * (s.dual ? 2 : 1) || (!s.own && s.spare <= 0)) return;
    f.reloadT = w.reload * (s.dual ? 1.25 : 1); f.reloadFull = f.reloadT; f.burst = 0; this.emit('reload', { f, w });
  }
  shoot(f, slot, w) {
    slot.mag--; f.shotsFired++;
    f.recoil = 1; f.hand ^= 1; f.regenT = Math.min(f.regenT, 3);
    const spread = (w.spread * (f.onGround ? 1 : 1.25) + f.bloom) * (f.crouch ? 0.65 : 1) * (slot.dual ? 1.35 : 1);
    f.bloom = Math.min(f.bloom + w.bloom, 0.16);
    const m = this.muzzle(f, w.len), ca = Math.cos(f.aim), sa = Math.sin(f.aim);
    f.vx -= ca * w.kick; f.vy -= sa * w.kick * (f.onGround && sa > 0 ? 0.4 : 1);
    if (w.kick > 100) { f.pushT = 0.12; if (sa > 0.4) f.onGround = false; }
    this.emit('shot', { f, w, x: m.x, y: m.y, a: f.aim, dual: slot.dual });
    if (w.kind === 'beam') return this.beam(f, w, m);
    if (w.kind === 'arc') return this.arc(f, w, m);
    const n = w.pellets || 1;
    for (let i = 0; i < n; i++) {
      const a = f.aim + (n > 1 ? lerp(-1, 1, (i + rand()) / n) * spread : (rand() + rand() - 1) * spread), sp = w.speed * (n > 1 ? rand(0.86, 1.08) : w.kind === 'flame' ? rand(0.85, 1.1) : 1), carry = w.kind === 'flame' || w.kind === 'lob' ? 0.6 : 0;
      this.shots.push({ id: uid++, x: m.x, y: m.y, vx: Math.cos(a) * sp + f.vx * carry, vy: Math.sin(a) * sp + f.vy * carry, by: f, team: f.team, w, kind: w.kind, age: 0, life: (w.life || 1.6) * (n > 1 || w.kind === 'flame' ? rand(0.85, 1.1) : 1), bounces: w.bounces || 0, hot: f.powerT > 0, sx: m.x, sy: m.y, spin: 0, seen: null });
    }
  }
  beam(f, w, m) {
    const ca = Math.cos(f.aim), sa = Math.sin(f.aim), R = 2600, t = Math.min(1, this.terrain.cast(m.x, m.y, ca * R, sa * R)), dx = ca * R * t, dy = sa * R * t;
    this.emit('beam', { x: m.x, y: m.y, x2: m.x + dx, y2: m.y + dy, by: f });
    for (const e of this.fighters) if (e.alive && this.foes(f, e)) {
      const h = this.hitBody(e, m.x, m.y, dx, dy, 5);
      if (h) { f.shotsHit++; this.hurt(e, w.dmg * (h.head ? w.head : 1), { by: f, how: w.id, head: h.head, x: m.x + dx * h.t, y: m.y + dy * h.t, px: ca * w.push, py: sa * w.push, from: m }); }
    }
    for (const d of this.drums) if (d.alive && segCircle(m.x, m.y, dx, dy, d.x, d.y, 20) <= 1) this.hitDrum(d, 99, f);
  }
  arc(f, w, m) {
    let best = null, bv = 1e9;
    for (const e of this.fighters) if (e.alive && this.foes(f, e)) {
      const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy);
      if (d > w.reach) continue;
      const off = Math.abs(angDiff(f.aim, Math.atan2(dy, dx)));
      if (off < 0.5 + 20 / (d + 1) && this.terrain.clear(m.x, m.y, e.x, e.y) && d + off * 200 < bv) { bv = d + off * 200; best = e; }
    }
    const pts = [[m.x, m.y]];
    if (!best) {
      const a = f.aim + rand(-0.3, 0.3), l = w.reach * rand(0.45, 0.8), t = Math.min(1, this.terrain.cast(m.x, m.y, Math.cos(a) * l, Math.sin(a) * l));
      pts.push([m.x + Math.cos(a) * l * t, m.y + Math.sin(a) * l * t]);
    } else {
      const done = new Set(); let cur = best, dmg = w.dmg;
      for (let i = 0; i < 3 && cur; i++) {
        done.add(cur); pts.push([cur.x + rand(-6, 6), cur.y + rand(-12, 12)]); f.shotsHit += i ? 0 : 1;
        this.hurt(cur, dmg, { by: f, how: w.id, x: cur.x, y: cur.y, px: Math.cos(f.aim) * w.push, py: -w.push * 0.6, from: m }); dmg *= 0.7;
        const from = cur; cur = null; let bd = 200;
        for (const e of this.fighters) if (e.alive && !done.has(e) && this.foes(f, e)) { const d = Math.hypot(e.x - from.x, e.y - from.y); if (d < bd && this.terrain.clear(from.x, from.y, e.x, e.y)) { bd = d; cur = e; } }
      }
    }
    this.emit('arc', { pts, hit: !!best });
    for (const d of this.drums) if (d.alive && Math.hypot(d.x - pts[1][0], d.y - pts[1][1]) < 50) this.hitDrum(d, w.dmg, f);
  }
  punch(f) {
    const s = this.shoulder(f), ca = Math.cos(f.aim), sa = Math.sin(f.aim), R = 66 * f.scale; let any = false;
    f.vx += ca * 90; f.vy += sa * 60;
    for (const e of this.fighters) if (e.alive && this.foes(f, e)) {
      const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy);
      if (d < R + 8 && Math.abs(angDiff(f.aim, Math.atan2(dy, dx))) < 1.15 && this.terrain.clear(s.x, s.y, e.x, e.y)) { any = true; this.hurt(e, 52, { by: f, how: 'punch', x: e.x - ca * 10, y: e.y - sa * 10, px: ca * 520, py: sa * 420 - 170, from: s }); }
    }
    // Punching something in flight sends it back.
    for (const q of [...this.shots, ...this.nades]) {
      if (q.kind && !['rocket', 'lob', 'orb', 'saw'].includes(q.kind)) continue;
      if (q.by === f && q.age < 0.3) continue;
      if (Math.hypot(q.x - s.x, q.y - s.y) < R + 22) { const sp = Math.max(700, Math.hypot(q.vx, q.vy) * 1.1); q.vx = ca * sp; q.vy = sa * sp; q.by = f; q.team = f.team; q.stuck = null; q.rest = false; q.age = 0; any = true; this.emit('parry', { x: q.x, y: q.y, f }); }
    }
    for (const d of this.drums) if (d.alive && Math.hypot(d.x - s.x, d.y - s.y) < R + 16) { d.vx += ca * 520; d.vy += sa * 420 - 120; any = true; }
    this.emit('punch', { f, hit: any, x: s.x + ca * 34, y: s.y + sa * 34 });
  }
  nadeVelocity(f, a, pow) { const v = lerp(330, 1020, pow) * (0.7 + 0.3 * this.map.gravity); return [Math.cos(a) * v + f.vx * 0.45, Math.sin(a) * v + f.vy * 0.45]; }
  throwNade(f, a, pow) {
    if (f.nadeCount[f.nade] <= 0 || f.nadeT > 0) return false;
    f.nadeCount[f.nade]--; f.nadeT = 0.45; f.safe = 0;
    const s = this.shoulder(f), n = NADES[f.nade], [vx, vy] = this.nadeVelocity(f, a, pow);
    this.nades.push({ id: uid++, type: f.nade, x: s.x, y: s.y - 6, vx, vy, by: f, team: f.team, fuse: n.fuse, age: 0, rot: 0, stuck: null, rest: false });
    f.throwT = this.t; this.emit('throw', { f, type: f.nade });
    if (f.nade === 'mine') { const mine = this.nades.filter((q) => q.type === 'mine' && q.by === f); if (mine.length > 3) mine[0].fuse = 0; }
    return true;
  }

  // Returns {t, head} when the moving point touches the fighter.
  hitBody(e, x, y, dx, dy, r = 0) {
    const sc = e.scale;
    if (Math.abs(e.x - x - dx / 2) > Math.abs(dx) / 2 + 40 * sc || Math.abs(e.y - y - dy / 2) > Math.abs(dy) / 2 + 50 * sc) return null;
    const th = segCircle(x, y, dx, dy, e.x + e.face * 1.5, e.y + (e.crouch ? -2 : HEAD_Y) * sc, 12.5 * sc + r), tb = segCircle(x, y, dx, dy, e.x, e.y + (e.crouch ? 12 : BODY_Y) * sc, 16 * sc + r);
    if (th > 1 && tb > 1) return null;
    return th < tb || (th <= 1 && Math.abs(th - tb) < 0.004 && y < e.y - 14 * sc) ? { t: th, head: true } : { t: tb, head: false };
  }
  updateShots(dt) {
    const ter = this.terrain, keep = [];
    for (const s of this.shots) {
      const w = s.w; s.age += dt;
      let dead = false;
      if (s.kind === 'rocket') { const v = Math.hypot(s.vx, s.vy), k = Math.min(1500, v + w.accel * dt) / v; s.vx *= k; s.vy *= k; }
      if (s.kind === 'lob') s.vy += this.g * 0.8 * dt;
      if (s.kind === 'saw') { s.spin += dt * 30; if (s.age > 0.35) s.vy += 200 * dt; }
      if (s.kind === 'flame') { const k = Math.exp(-2.6 * dt); s.vx *= k; s.vy = s.vy * k - 240 * dt; }
      if (s.kind === 'orb') {
        let tgt = null, bd = 430;
        for (const e of this.fighters) if (e.alive && e.team !== s.team && e.hidden < 0.6) { const d = Math.hypot(e.x - s.x, e.y - s.y); if (d < bd && Math.abs(angDiff(Math.atan2(s.vy, s.vx), Math.atan2(e.y - s.y, e.x - s.x))) < 1.5) { bd = d; tgt = e; } }
        if (tgt) { const a = Math.atan2(s.vy, s.vx), v = Math.hypot(s.vx, s.vy), na = a + clamp(angDiff(a, Math.atan2(tgt.y - s.y, tgt.x - s.x)), -w.homing * dt, w.homing * dt); s.vx = Math.cos(na) * v; s.vy = Math.sin(na) * v; }
      }
      let left = 1, guard = 3;
      while (left > 0 && !dead && guard--) {
        const dx = s.vx * dt * left, dy = s.vy * dt * left;
        const fat = s.kind === 'flame' ? 7 + s.age * 30 : s.kind === 'orb' ? 9 : s.kind === 'saw' ? 8 : s.kind === 'rocket' ? 5 : 2;
        let tt = ter.cast(s.x, s.y, dx, dy, s.kind === 'saw' || s.kind === 'lob' ? 5 : 0), hit = null, ht = 2, drum = null;
        for (const e of this.fighters) {
          if (!e.alive || (e.team === s.team && !(e === s.by && s.age > 0.35 && s.kind === 'saw' && s.bounced)) || (s.seen && s.seen.includes(e))) continue;
          const h = this.hitBody(e, s.x, s.y, dx, dy, fat);
          if (h && h.t < ht) { ht = h.t; hit = { e, ...h }; }
        }
        for (const d of this.drums) if (d.alive) { const t = segCircle(s.x, s.y, dx, dy, d.x, d.y, 18 + fat * 0.5); if (t <= 1 && t < ht) { ht = t; hit = null; drum = d; } }
        const liq = this.map.liquids && this.liquidAt(s.x + dx, s.y + dy);
        if (liq && !s.wet) { s.wet = true; this.emit('plop', { x: s.x + dx, y: liq.y, lava: liq.type === 'lava', small: true }); if (s.kind === 'flame' || liq.type === 'lava') { dead = true; break; } s.vx *= 0.6; s.vy *= 0.6; }
        if (ht <= 1 && ht <= tt) {
          s.x += dx * ht; s.y += dy * ht;
          if (drum) { this.hitDrum(drum, w.dmg * (w.boom ? 3 : 1), s.by, s.vx * 0.05, s.vy * 0.05); if (s.kind !== 'flame') dead = true; if (w.boom) this.boom(s.x, s.y, w.radius, w.boom, s.by, w.id); break; }
          const e = hit.e, v = Math.hypot(s.vx, s.vy) || 1, head = hit.head && !['flame', 'orb', 'lob', 'rocket'].includes(s.kind);
          const far = s.kind === 'bullet' && w.pellets ? clamp(1.25 - s.age * 2.6, 0.45, 1) : 1;
          if (s.by && s.kind !== 'flame' && !(w.pellets && s.by.lastPellet === this.t)) { s.by.shotsHit++; s.by.lastPellet = this.t; }
          this.hurt(e, w.dmg * far * (head ? w.head || 1.5 : 1), { by: s.by, how: w.id, head, x: s.x, y: s.y, px: (s.vx / v) * w.push, py: (s.vy / v) * w.push, fire: s.kind === 'flame', bounced: s.bounced, from: { x: s.sx, y: s.sy } });
          if (s.kind === 'flame') { (s.seen = s.seen || []).push(e); break; }
          if (s.kind === 'saw') { (s.seen = s.seen || []).push(e); left *= 1 - ht; continue; }
          if (w.boom) this.boom(s.x, s.y, w.radius, w.boom, s.by, w.id, e);
          dead = true;
        } else if (tt <= 1) {
          s.x += dx * tt; s.y += dy * tt; ter.normal(s.x, s.y, N);
          const nx = N.x, ny = N.y, vn = s.vx * nx + s.vy * ny;
          if (s.kind === 'flame') {
            // Flames hug whatever they touch and sometimes leave a burning patch.
            s.vx -= nx * vn * 1.05; s.vy -= ny * vn * 1.05; s.x += nx * 2; s.y += ny * 2; s.slid = true;
            if (chance(0.11)) this.addFire(s.x, s.y, s.by, 2.2, nx, ny);
            break;
          }
          if ((s.kind === 'saw' && s.bounces-- > 0) || (s.kind === 'lob' && s.age < s.life)) {
            const k = s.kind === 'saw' ? 1 : w.bounce;
            s.vx = (s.vx - 2 * vn * nx) * (s.kind === 'saw' ? 0.94 : 0.8); s.vy = (s.vy - vn * ny - vn * ny * k) * (s.kind === 'saw' ? 0.94 : 0.95);
            s.x += nx * 1.5; s.y += ny * 1.5; s.bounced = true; s.seen = null;
            this.emit('bounce', { x: s.x, y: s.y, nx, ny, kind: s.kind, v: Math.abs(vn) }); left *= 1 - tt; if (Math.abs(vn) < 30) break; continue;
          }
          if (w.boom) this.boom(s.x + nx * 4, s.y + ny * 4, w.radius, w.boom, s.by, w.id);
          else this.emit('wall', { x: s.x, y: s.y, nx, ny, w, a: Math.atan2(s.vy, s.vx) });
          dead = true;
        } else { s.x += dx; s.y += dy; left = 0; }
      }
      if (!dead && s.age > s.life) { dead = true; if (w.boom) this.boom(s.x, s.y, w.radius, w.boom, s.by, w.id); else if (s.kind === 'saw') this.emit('wall', { x: s.x, y: s.y, nx: 0, ny: -1, w, a: 0 }); }
      if (s.x < -200 || s.x > this.map.w + 200 || s.y < -600 || s.y > this.map.h + 200) dead = true;
      if (!dead) keep.push(s);
    }
    this.shots = keep;
  }

  // ---------- grenades and hazards ----------
  updateNades(dt) {
    const ter = this.terrain, keep = [];
    for (const n of this.nades) {
      const d = NADES[n.type]; n.age += dt; n.fuse -= dt; let go = n.fuse <= 0;
      if (n.stuck) { if (n.stuck.f) { if (!n.stuck.f.alive) n.stuck = null; else { n.x = n.stuck.f.x + n.stuck.ox; n.y = n.stuck.f.y + n.stuck.oy; } } }
      else if (!n.rest) {
        n.vy += this.g * dt; n.rot += n.vx * dt * 0.03;
        const liq = this.liquidAt(n.x, n.y); if (liq) { if (!n.wet) { n.wet = true; this.emit('plop', { x: n.x, y: liq.y, lava: liq.type === 'lava' }); } if (liq.type === 'lava') go = true; n.vx *= 1 - 2.5 * dt; n.vy *= 1 - 3 * dt; }
        let left = 1;
        for (let k = 0; k < 3 && left > 0; k++) {
          const dx = n.vx * dt * left, dy = n.vy * dt * left, t = ter.cast(n.x, n.y, dx, dy, 6);
          let hit = null, ht = 2;
          if (n.type !== 'mine') for (const e of this.fighters) if (e.alive && e.team !== n.team) { const h = this.hitBody(e, n.x, n.y, dx, dy, 6); if (h && h.t < ht) { ht = h.t; hit = e; } }
          if (hit && ht < t) {
            n.x += dx * ht; n.y += dy * ht;
            if (n.type === 'fire') go = true;
            else if (n.type === 'stick') { n.stuck = { f: hit, ox: n.x - hit.x, oy: n.y - hit.y }; this.emit('stick', { x: n.x, y: n.y }); }
            else { n.vx *= -0.3; n.vy *= 0.3; }
            break;
          }
          if (t > 1) { n.x += dx; n.y += dy; break; }
          n.x += dx * t; n.y += dy * t; ter.normal(n.x, n.y, N);
          const nx = N.x, ny = N.y, vn = n.vx * nx + n.vy * ny;
          if (n.type === 'fire') { go = true; break; }
          if (n.type === 'stick') { n.stuck = { f: null }; n.fuse = Math.min(n.fuse, 1.1); this.emit('stick', { x: n.x, y: n.y }); break; }
          if (n.type === 'mine' && ny < -0.5) { n.rest = true; n.vx = n.vy = 0; n.nx = nx; n.ny = ny; n.armed = this.t + 0.7; this.emit('stick', { x: n.x, y: n.y }); break; }
          const b = 0.46, tx = n.vx - vn * nx, ty = n.vy - vn * ny;
          n.vx = tx * 0.78 - vn * nx * b; n.vy = ty * 0.78 - vn * ny * b; n.x += nx * 0.8; n.y += ny * 0.8;
          if (Math.abs(vn) > 70) this.emit('bounce', { x: n.x, y: n.y, nx, ny, kind: 'nade', v: Math.abs(vn) });
          if (Math.abs(vn) < 40 && Math.hypot(n.vx, n.vy) < 40 && ny < -0.7) { n.vx = 0; n.vy = 0; if (n.age > 0.5) n.rest = true; }
          left *= 1 - t;
        }
      }
      if (n.type === 'mine' && n.rest && this.t > n.armed) for (const e of this.fighters) if (e.alive && e.team !== n.team && Math.hypot(e.x - n.x, e.y - n.y) < 78) { if (!n.trip) { n.trip = true; n.fuse = 0.16; this.emit('trip', { x: n.x, y: n.y }); } }
      if (n.y > this.map.h + 100) continue;
      if (go) this.pop(n, d); else keep.push(n);
    }
    this.nades = keep;
  }
  pop(n, d) {
    if (n.type === 'gas') { this.clouds.push({ x: n.x, y: n.y - 14, r: 30, max: d.radius, t: 0, life: 7.5, by: n.by, team: n.team }); this.emit('gas', { x: n.x, y: n.y }); return; }
    if (n.type === 'pulse') {
      this.emit('pulse', { x: n.x, y: n.y, r: d.radius });
      for (const e of this.fighters) if (e.alive && (e.team !== n.team || e === n.by) && Math.hypot(e.x - n.x, e.y - n.y) < d.radius && this.terrain.cast(n.x, n.y - 4, e.x - n.x, e.y - n.y + 4) > 0.8) { e.fuel = 0; e.jam = 2.6; e.shield = 0; this.hurt(e, e === n.by ? 0 : d.dmg, { by: n.by, how: 'pulse', x: e.x, y: e.y }); }
      return;
    }
    this.boom(n.x, n.y, d.radius, d.dmg, n.by, n.type, n.stuck && n.stuck.f);
    if (n.type === 'fire') for (let i = 0; i < 11; i++) {
      const a = -Math.PI * rand(0, 1), v = rand(90, 360), dx = Math.cos(a) * v * 0.35, dy = -20;
      const t = Math.min(1, this.terrain.cast(n.x, n.y - 8, dx, dy, 3) * 0.9), x = n.x + dx * t, y = this.terrain.floorBelow(x, n.y - 8 + dy * t, 160);
      if (y != null) this.addFire(x, y - 3, n.by, rand(4.2, 6), 0, -1);
    }
  }
  addFire(x, y, by, life, nx, ny) {
    if (this.liquidAt(x, y)) return;
    for (const q of this.fires) if (Math.abs(q.x - x) < 15 && Math.abs(q.y - y) < 15) { q.life = Math.max(q.life, life * 0.9); return; }
    if (this.fires.length > 70) this.fires.shift();
    this.fires.push({ x, y, by, team: by ? by.team : -1, life, full: life, nx, ny, seed: rand(100) });
  }
  updateHazards(dt) {
    for (const q of this.fires) {
      q.life -= dt;
      for (const e of this.fighters) if (e.alive && (e.team !== q.team || e === q.by) && Math.abs(e.x - q.x) < 24 && e.y + 26 > q.y - 34 && e.y - 10 < q.y + 8) { e.burnT = Math.max(e.burnT, 1.3); e.burnBy = q.by; this.hurt(e, 13 * dt * (e === q.by ? 0.5 : 1), { by: q.by, how: 'fire', fire: true, quiet: true }); }
      for (const d of this.drums) if (d.alive && Math.hypot(d.x - q.x, d.y - q.y) < 34) this.hitDrum(d, 14 * dt, q.by);
    }
    if (this.fires.length) this.fires = this.fires.filter((q) => q.life > 0);
    for (const c of this.clouds) {
      c.t += dt; c.r = lerp(30, c.max, Math.min(1, c.t * 1.4));
      if (c.t < c.life) for (const e of this.fighters) if (e.alive && (e.team !== c.team || e === c.by) && Math.hypot(e.x - c.x, e.y - c.y) < c.r + 6) this.hurt(e, 17 * dt * (e === c.by ? 0.4 : 1), { by: c.by, how: 'gas', quiet: true });
    }
    if (this.clouds.length) this.clouds = this.clouds.filter((c) => c.t < c.life + 1);
  }
  boom(x, y, r, dmg, by, how, direct) {
    this.emit('boom', { x, y, r, how, dmg });
    const ter = this.terrain; let count = 0;
    for (const e of this.fighters) {
      if (!e.alive) continue;
      const own = e === by; if (!own && by && !this.foes(e, by)) continue;
      const dx = e.x - x, dy = e.y - 2 - y, d = Math.max(0, Math.hypot(dx, dy) - 16 * e.scale);
      if (d > r) continue;
      const open = ter.cast(x, y, dx, dy) > 0.85 || ter.cast(x, y, dx, dy - 14) > 0.85, k = 1 - (d / r) ** 1.3, m = Math.hypot(dx, dy) || 1;
      const amt = dmg * (e === direct ? 1 : clamp(k * 1.15, 0.12, 1)) * (open ? 1 : 0.22) * (own ? 0.42 : 1);
      const push = (how === 'lullaby' ? 160 : 620) * k * (open ? 1 : 0.4);
      const was = e.alive; this.hurt(e, amt, { by: by || null, how, blast: true, x: e.x - (dx / m) * 12, y: e.y - (dy / m) * 12, px: (dx / m) * push, py: (dy / m) * push - 130 * k, from: { x, y } });
      if (was && !e.alive && !own) count++;
    }
    if (count > 1 && by) this.medal(by, 'boom');
    for (const q of this.drums) if (q.alive) { const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy) || 1; if (d < r + 20) { q.vx += (dx / d) * 380 * (1 - d / (r + 30)); q.vy += (dy / d) * 380 * (1 - d / (r + 30)) - 90; this.hitDrum(q, 45 * (1 - d / (r + 40)) + 8, by); } }
    for (const n of this.nades) if (Math.hypot(n.x - x, n.y - y) < r * 0.75 && n.age > 0.05) { if (n.type === 'mine') n.fuse = Math.min(n.fuse, 0.1); else if (!n.stuck) { const d = Math.hypot(n.x - x, n.y - y) || 1; n.rest = false; n.vx += ((n.x - x) / d) * 300; n.vy += ((n.y - y) / d) * 300 - 80; } }
  }
  hitDrum(d, dmg, by, vx = 0, vy = 0) {
    if (!d.alive) return;
    d.hp -= dmg; d.vx += vx; d.vy += vy; if (by) d.by = by;
    if (d.hp <= 0 && !d.fuse) d.fuse = 0.09; else if (d.hp < 18) d.burn = Math.max(d.burn, 0.01);
  }
  updateDrums(dt) {
    const ter = this.terrain;
    for (const d of this.drums) {
      if (!d.alive) { if ((d.timer -= dt) <= 0) Object.assign(d, { alive: true, x: d.hx, y: d.hy, vx: 0, vy: 0, hp: 34, burn: 0, fuse: 0, by: null, sleep: false }); continue; }
      if (d.burn > 0) { d.burn += dt; d.hp -= 6 * dt; if (d.hp <= 0 && !d.fuse) d.fuse = 0.05; }
      if (d.fuse > 0 && (d.fuse -= dt) <= 0) {
        d.alive = false; d.timer = 22; this.boom(d.x, d.y, 165, 90, d.by || null, 'drum');
        for (let i = 0; i < 5; i++) { const x = d.x + rand(-80, 80), y = ter.floorBelow(x, d.y - 6, 120); if (y != null && ter.dist(x, d.y - 6) > 0) this.addFire(x, y - 3, d.by, rand(2, 4), 0, -1); }
        continue;
      }
      if (d.sleep && Math.abs(d.vx) + Math.abs(d.vy) < 12) { d.vx = d.vy = 0; continue; }
      d.sleep = false; d.vy = Math.min(d.vy + this.g * dt, 900); d.x += d.vx * dt; d.y += d.vy * dt; d.rot += (d.vx * dt) / 17;
      const k = ter.dist(d.x, d.y); let still = false;
      if (k < 17) { ter.normal(d.x, d.y, N); d.x += N.x * (17 - k); d.y += N.y * (17 - k); const vn = d.vx * N.x + d.vy * N.y; if (vn < 0) { if (vn < -160) this.emit('bounce', { x: d.x, y: d.y + 17, nx: N.x, ny: N.y, kind: 'drum', v: -vn }); d.vx -= N.x * vn * 1.25; d.vy -= N.y * vn * 1.25; } d.vx *= 1 - 0.9 * dt; still = N.y < -0.96; }
      if (still && Math.hypot(d.vx, d.vy) < 14) { d.sleep = true; d.vx = d.vy = 0; }
      if (d.x < 20 || d.x > this.map.w - 20) { d.x = clamp(d.x, 20, this.map.w - 20); d.vx *= -0.4; }
      const liq = this.liquidAt(d.x, d.y); if (liq && liq.type === 'lava') d.hp = 0, d.fuse = d.fuse || 0.1; else if (liq) { d.vy -= this.g * 1.25 * dt; d.vy *= 1 - 2 * dt; d.vx *= 1 - dt; d.sleep = false; }
      if (d.y > this.map.h + 100) { d.alive = false; d.timer = 15; }
    }
  }

  // ---------- damage ----------
  hurt(e, amt, o = {}) {
    if (!e.alive || this.over || amt <= 0) return;
    if (e.safe > 0 && !o.pierce && o.by !== e) return;
    const by = o.by, s = e.suitData;
    if (o.blast && s.blast) amt *= s.blast;
    if (by && by !== e) {
      if (by.powerT > 0) amt *= 1.7;
      if (by.brain && e.human) amt *= DIFFS[this.diff].dmg ?? lerp(0.52, 0.84, this.skill);
      e.lastBy = by; e.lastByT = 0;
    }
    if (o.px) { const k = (o.blast ? 1 : 0.8) / e.scale; e.vx += o.px * k; e.vy += (o.py || 0) * k; if (Math.abs(o.px) + Math.abs(o.py || 0) > 180) { e.pushT = 0.3; if ((o.py || 0) < -60) e.onGround = false; } }
    if (o.fire && !o.quiet) { e.burnT = Math.max(e.burnT, 1.6); e.burnBy = by; }
    let soaked = 0;
    if (e.shield > 0 && !o.pierce) { soaked = Math.min(e.shield, amt); e.shield -= soaked; amt -= soaked; if (e.shield <= 0) this.emit('shieldBreak', { f: e }); }
    e.hp -= amt; e.regenT = 0; if (!o.quiet) e.hurtT = 0;
    if (by && by !== e) by.dmg += Math.min(amt, amt + e.hp);
    if (e.brain && by && by !== e) e.brain.hit(by, amt);
    this.emit('hurt', { e, by, amt: amt + soaked, head: o.head, x: o.x ?? e.x, y: o.y ?? e.y, px: o.px || 0, py: o.py || 0, quiet: o.quiet, how: o.how, shield: soaked > 0, from: o.from, dead: e.hp <= 0 });
    if (e.hp <= 0) this.kill(e, o);
  }
  kill(e, o) {
    const by = o.by && o.by !== e ? o.by : null;
    e.alive = false; e.deadT = 0; e.deaths++; e.killer = by; e.jetting = false; e.thrust = 0; e.nadeCharge = 0; e.streak = 0; e.nemesis = by; e.fallSpot = { x: e.x, y: e.y };
    if (e.slots[1] && e.slots[1].mag + e.slots[1].spare > 0) this.items.push({ id: uid++, kind: 'weapon', item: e.slots[1].id, slot: e.slots[1], x: e.x, y: e.y, vx: e.vx * 0.4 + rand(-60, 60), vy: -200, ready: true, life: 14 });
    this.emit('die', { e, by, how: o.how, head: o.head, px: o.px || 0, py: o.py || 0, blast: o.blast });
    if (e.flagged) this.dropFlag(e);
    if (by) {
      by.kills++; by.streak++; by.best = Math.max(by.best, by.streak); by.combo++; by.comboT = 4.2; if (o.head) by.heads++;
      if (!this.firstBlood) { this.firstBlood = true; this.medal(by, 'first'); }
      if (o.head) this.medal(by, 'head');
      if (by.combo === 2) this.medal(by, 'double'); if (by.combo === 3) this.medal(by, 'triple'); if (by.combo === 4) this.medal(by, 'quad');
      if (by.streak === 5) this.medal(by, 'streak5'); if (by.streak === 10) this.medal(by, 'streak10');
      if (by.nemesis === e) { this.medal(by, 'revenge'); by.nemesis = null; }
      if (by.alive && by.fuel < 6 && !by.onGround) this.medal(by, 'fumes');
      if (o.how === 'punch') this.medal(by, 'punch'); if (o.how === 'drum') this.medal(by, 'drum');
      if (o.how === 'postman' && !e.onGround) this.medal(by, 'air');
      if (o.bounced) this.medal(by, 'bounce');
      if (o.from && WEAPONS[o.how] && Math.hypot(o.from.x - e.x, o.from.y - e.y) > 950) this.medal(by, 'far');
      if (by.human) { by.scrap += 6; const w = WEAPONS[o.how]; this.emit('goal', { ids: ['kills', o.head && 'head', o.how === 'punch' && 'punch', NADES[o.how] && 'nade', !by.onGround && 'air', (o.how === 'toaster' || o.how === 'fire') && 'fire', w && o.how !== by.own && 'found'].filter(Boolean), streak: by.streak }); }
      if (this.mode === 'team') this.score[by.team]++;
    }
    if (this.diff === 'adaptive' && !this.demo) {
      // Settles near three knockouts for every two losses.
      if (by && by.human) this.skill = clamp(this.skill + 0.022 + (by.streak > 3 ? 0.012 : 0), 0, 1);
      if (e.human) this.skill = clamp(this.skill - 0.034, 0, 1);
    }
    if (this.mode === 'waves' && e.human) this.wave.lives--;
  }
  medal(f, id) { if (!f.human) return; const m = MEDALS[id]; f.scrap += m[1]; this.emit('medal', { id, name: m[0], pay: m[1] }); }

  // ---------- pickups ----------
  updateItems(dt) {
    const ter = this.terrain;
    for (const f of this.fighters) f.near = null;
    for (const it of this.items) {
      if (it.pad && !it.ready) { if ((it.timer -= dt) <= 0) { it.ready = true; if (it.kind === 'weapon') it.item = this.rollWeapon(); if (it.kind === 'power') { it.item = pick(Object.keys(POWERS)); } this.emit('itemUp', { it }); } continue; }
      if (!it.pad) {
        it.life -= dt; it.vy += this.g * dt; it.x += it.vx * dt; it.y += it.vy * dt;
        const d = ter.dist(it.x, it.y); if (d < 12) { ter.normal(it.x, it.y, N); it.x += N.x * (12 - d); it.y += N.y * (12 - d); it.vx *= 0.8; it.vy = Math.min(it.vy, 0) * 0.3; }
      }
      for (const f of this.fighters) {
        if (!f.alive || Math.abs(f.x - it.x) > 90 || Math.abs(f.y - it.y) > 90) continue;
        if (Math.hypot(f.x - it.x, (f.y - it.y) * 0.8) < 40 * (f.suitData.reach || 1) && this.take(f, it)) { if (it.pad) { it.ready = false; it.timer = { weapon: 11, health: 14, nade: 14, power: 28 }[it.kind]; } else it.life = 0; break; }
      }
    }
    this.items = this.items.filter((i) => i.pad || i.life > 0);
  }
  take(f, it) {
    const got = (label) => { this.emit('take', { f, it, label }); return true; };
    if (it.kind === 'health') { if (f.hp >= f.maxHp) return false; f.hp = Math.min(f.maxHp, f.hp + 55); f.burnT = 0; return got('+55'); }
    if (it.kind === 'nade') {
      const x = f.suitData.extraNades || 0; let any = false;
      for (const k of NADE_IDS) if (f.nadeCount[k] < NADES[k].max + x) { f.nadeCount[k]++; any = true; }
      return any && got('Grenades');
    }
    if (it.kind === 'power') {
      const p = POWERS[it.item];
      if (it.item === 'shield') { f.shield = 75; f.shieldT = p.time; } else f[it.item + 'T'] = p.time;
      if (f.human) { this.emit('goal', { ids: ['power'] }); }
      return got(p.name);
    }
    const w = WEAPONS[it.item], ammo = f.suitData.ammo || 1;
    if (f.slots[0].id === it.item) { if (!w.dual || f.slots[0].dual) return false; f.slots[0].dual = true; f.slots[0].mag += w.mag; return got('Two at once'); }
    const s = f.slots[1];
    if (s && s.id === it.item) {
      if (w.dual && !s.dual) { s.dual = true; s.mag += w.mag; s.spare += w.spare; return got('Two at once'); }
      const max = w.spare * 1.5 * ammo; if (s.spare >= max) return false; s.spare = Math.min(max, s.spare + w.spare); return got('Ammo');
    }
    if (s && !f.grabbing) { if (!f.near) f.near = it; return false; }
    if (s) this.items.push({ id: uid++, kind: 'weapon', item: s.id, slot: s, x: f.x, y: f.y - 10, vx: -f.face * 130, vy: -210, ready: true, life: 12 });
    f.slots[1] = it.slot || this.newSlot(it.item, false, ammo); f.cur = 1; f.reloadT = 0; f.swapT = 0.2; f.burst = 0; f.chargeT = 0; f.spinT = 0; f.grabbing = false;
    return got(w.name);
  }

  // ---------- modes ----------
  updateMode(dt) {
    if (this.demo) return;
    if (this.mode === 'waves') return this.updateWaves(dt);
    const was = this.clock; this.clock = Math.max(0, this.clock - dt);
    if (was > 30 && this.clock <= 30) this.emit('note', { text: '30 seconds left' });
    if (this.mode === 'flag') this.updateFlags(dt);
    const top = this.mode === 'ffa' ? Math.max(...this.fighters.map((f) => f.kills)) : Math.max(...this.score);
    if (top >= this.target || this.clock <= 0) this.finish();
  }
  ranking() { return [...this.fighters].sort((a, b) => b.kills + b.caps * 3 - (a.kills + a.caps * 3) || a.deaths - b.deaths); }
  finish() {
    this.over = true; const r = this.ranking();
    this.won = this.mode === 'ffa' ? r[0] === this.me : this.mode === 'waves' ? this.wave.n > 5 : this.score[0] > this.score[1];
    this.draw = this.mode !== 'ffa' && this.mode !== 'waves' && this.score[0] === this.score[1];
    if (this.won) this.emit('goal', { ids: ['win'] });
    this.emit('over', { won: this.won });
  }
  dropFlag(f) { const g = this.flags[1 - f.team]; g.carrier = null; g.away = 14; g.vy = 0; f.flagged = false; g.x = f.x; g.y = f.y; this.emit('note', { text: (g.team === 0 ? 'Your' : 'Their') + ' flag was dropped' }); }
  updateFlags(dt) {
    for (const g of this.flags) {
      if (g.carrier) {
        const c = g.carrier; g.x = c.x; g.y = c.y;
        const mine = this.flags[c.team], home = mine.home;
        if (!mine.carrier && mine.away === 0 && Math.hypot(c.x - home.x, c.y + 20 - home.y) < 60) {
          this.score[c.team]++; c.caps++; c.flagged = false; g.carrier = null; g.away = 0; g.x = g.home.x; g.y = g.home.y; this.medal(c, 'capture'); this.emit('flag', { k: 'cap', team: c.team, f: c });
        }
        continue;
      }
      if (g.away > 0) {
        g.away = Math.max(0, g.away - dt); g.vy = Math.min((g.vy || 0) + this.g * dt, 500);
        const t = this.terrain.cast(g.x, g.y, 0, g.vy * dt, 4); g.y += g.vy * dt * Math.min(1, t); if (t <= 1) g.vy = 0;
        if (g.away === 0 || g.y > this.map.h || (this.liquidAt(g.x, g.y) || {}).type === 'lava') { g.away = 0; g.x = g.home.x; g.y = g.home.y; this.emit('flag', { k: 'back', team: g.team }); }
      }
      for (const f of this.fighters) if (f.alive && Math.hypot(f.x - g.x, f.y + 14 - g.y) < 48) {
        if (f.team !== g.team && !f.flagged) { g.carrier = f; g.away = 0.001; f.flagged = true; this.emit('flag', { k: 'take', team: g.team, f }); break; }
        if (f.team === g.team && g.away > 0.01) { g.away = 0; g.x = g.home.x; g.y = g.home.y; this.medal(f, 'save'); this.emit('flag', { k: 'back', team: g.team, f }); break; }
      }
    }
  }
  updateWaves(dt) {
    const w = this.wave; this.clock += dt;
    if (w.lives <= 0 && !this.me.alive && this.me.deadT > 1.4) { this.finish(); return; }
    const foes = this.fighters.filter((f) => !f.human && f.alive); w.left = foes.length + w.queue;
    if (w.phase === 'rest') {
      if ((w.timer -= dt) <= 0) {
        w.n++; w.phase = 'fight'; w.boss = w.n % 5 === 0; w.queue = w.boss ? 2 + Math.floor(w.n / 5) : Math.min(2 + w.n, 12); w.timer = 0; w.bossDue = w.boss;
        this.emit('wave', { n: w.n, boss: w.boss });
      }
      return;
    }
    if ((w.queue > 0 || w.bossDue) && (w.timer -= dt) <= 0 && foes.length < 8) {
      w.timer = 0.7;
      if (w.bossDue) {
        w.bossDue = false;
        const b = this.addBot('Big ' + pick(BOT_NAMES), 1, { scale: 1.55, hpMul: 4 + w.n * 0.5, suit: 'bulwark', own: 'judge', found: pick(['kettle', 'postman', 'toaster', 'skipper']), nade: 'frag', boss: true }); this.spawn(b);
      } else {
        w.queue--; const pool = w.n < 3 ? ['pip', 'rattler'] : w.n < 6 ? ['rattler', 'brisk', 'doorbell'] : OWN_WEAPONS;
        const b = this.addBot(pick(BOT_NAMES), 1, { hpMul: Math.min(0.55 + w.n * 0.05, 1.2), own: pick(pool), found: w.n > 6 && chance(0.25) ? this.rollWeapon() : null }); this.spawn(b);
      }
    } else if (!foes.length && !w.queue && !w.bossDue) {
      w.phase = 'rest'; w.timer = 5; this.me.scrap += 10 + w.n * 4;
      if (w.n % 5 === 0) w.lives++;
      if (this.me.alive) this.me.hp = this.me.maxHp;
      this.emit('cleared', { n: w.n, pay: 10 + w.n * 4, life: w.n % 5 === 0 });
    }
  }
}
export { GRAV, irand, TAU };
