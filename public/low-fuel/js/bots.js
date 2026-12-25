// Bot brains. They only press the same buttons a player has: move, jet, aim, fire, throw, punch.
// `skill` runs from 0 to 1 and drives reaction time, aim error, leading, dodging and grenade use.
import { clamp, lerp, angDiff, rand, pick, chance } from './util.js';
import { WEAPONS, NADES } from './data.js';
import { NAV } from './terrain.js';

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.41;
const TASTE = { pip: 1, rattler: 2, brisk: 3, doorbell: 3, tacker: 3.2, judge: 3.2, static: 3.6, lullaby: 3.7, ripsaw: 3.8, toaster: 3.8, longshot: 4, skipper: 4, needle: 4.6, kettle: 5, postman: 5 };

export class Brain {
  constructor(world, f) {
    this.w = world; this.f = f;
    this.offset = rand(-0.07, 0.07);
    this.aggro = rand(0.25, 1); this.nadey = rand(0.3, 1.2); this.hop = rand(0.4, 1.3);
    this.reset();
  }
  reset() {
    this.target = null; this.sees = false; this.seenT = 0; this.last = null; this.path = null; this.goal = null; this.spot = null; this.err = 0; this.lead = 1;
    this.thinkT = rand(0.05, 0.3); this.goalT = 0; this.spotT = 0; this.burstT = 0.4; this.nadeT = rand(2, 5); this.punchT = 0; this.stuckT = 0; this.stuckN = 0; this.bestD = 1e9; this.rest = false; this.evade = 0; this.ex = 0; this.scan = rand(6); this.threat = null; this.threatT = 0; this.jet = false; this.bobT = 0;
  }
  get skill() {
    const w = this.w;
    if (w.demo) return 0.5;
    const extra = w.mode === 'waves' ? Math.min(0.35, w.wave.n * 0.025) - 0.08 : 0;
    // Teammates keep up with the player rather than with the bots they face.
    if (w.teams && w.me && this.f.team === w.me.team) return clamp(lerp(w.skill, 0.5, 0.6) + this.offset, 0, 1);
    return clamp(w.skill + this.offset + extra, 0, 1);
  }
  hit(by) { this.threat = by; this.threatT = 2.5; if (!this.sees) { this.last = { x: by.x + rand(-60, 60), y: by.y + rand(-60, 60), t: this.w.t }; if (!this.target) this.target = by; } }

  update(dt) {
    const f = this.f, I = f.in, w = this.w;
    I.fire = I.melee = I.reload = I.swap = I.grab = I.nadeNext = false; I.jet = 0; I.mx = 0; I.crouch = false;
    if (w.over) return;
    this.threatT -= dt; this.nadeT -= dt; this.punchT -= dt; this.goalT -= dt; this.spotT -= dt; this.evade -= dt;
    if ((this.thinkT -= dt) <= 0) { this.thinkT = rand(0.09, 0.16); this.look(); this.arm(); }
    if (this.sees) this.seenT += dt; else this.seenT = Math.max(0, this.seenT - dt * 2);
    if (this.goalT <= 0) this.plan();
    this.move(dt); this.shootAt(dt);
  }

  // ---------- senses ----------
  look() {
    const f = this.f, w = this.w, sk = this.skill, sight = lerp(720, 1080, sk) * (w.weapon(f).view > 1.6 ? 1.3 : 1);
    let best = null, bv = 1e9;
    for (const e of w.fighters) {
      if (!e.alive || !w.foes(f, e)) continue;
      const d = Math.hypot(e.x - f.x, e.y - f.y);
      if (d > sight || (e.hidden > 0.5 && d > 190) || e.safe > 0.4) continue;
      if (!w.terrain.clear(f.x, f.y - 10, e.x, e.y - 8) && !w.terrain.clear(f.x, f.y - 10, e.x, e.y + 14)) continue;
      let v = d + e.hp * 1.4 - (e === this.target ? 170 : 0) - (e === this.threat && this.threatT > 0 ? 220 : 0) - (e.flagged ? 500 : 0);
      if (e.human && w.mode !== 'waves') {
        // Gentle levels do not gang up on the player.
        let on = 0; for (const o of w.fighters) if (o !== f && o.brain && o.brain.target === e && o.brain.sees) on++;
        if (on >= 1 + sk * 3) v += 520; v += (1 - sk) * 120;
      }
      if (v < bv) { bv = v; best = e; }
    }
    if (best) {
      if (best !== this.target) { this.seenT = 0; this.err = gauss() * lerp(0.3, 0.08, sk); this.lead = lerp(rand(0.2, 1.1), rand(0.85, 1.05), sk); }
      this.target = best; this.sees = true; this.last = { x: best.x, y: best.y, vx: best.vx, vy: best.vy, t: w.t };
    } else {
      this.sees = false;
      if (this.target && (!this.target.alive || !this.last || w.t - this.last.t > 6)) { this.target = null; this.last = null; }
    }
    // Get away from things about to explode.
    if (this.evade <= 0) {
      const danger = (x, y, r) => { const d = Math.hypot(f.x - x, f.y - y); if (d < r && chance(0.12 + sk * 0.75)) { this.evade = 0.45; this.ex = f.x >= x ? 1 : -1; this.eu = y > f.y - 10; } };
      for (const n of w.nades) if ((n.team !== f.team || n.by === f) && n.type !== 'mine' && n.age > 0.25 && this.evade <= 0) danger(n.x, n.y, 150);
      for (const s of w.shots) if (s.team !== f.team && s.kind === 'rocket' && this.evade <= 0) { const t = 0.35; danger(s.x + s.vx * t, s.y + s.vy * t, 130); }
      for (const c of w.clouds) if (c.team !== f.team && this.evade <= 0) danger(c.x, c.y, c.r + 10);
      for (const q of w.fires) if (this.evade <= 0 && Math.abs(q.x - f.x) < 30 && Math.abs(q.y - f.y) < 50) danger(q.x, q.y + 20, 90);
    }
  }
  // One rule for both walking to a gun and picking it up, so a bot never waits beside one it will not take.
  poor() { const c = this.f.slots[1]; return !c || c.mag + c.spare < WEAPONS[c.id].mag * 0.7; }
  wants(i) { const f = this.f, c = f.slots[1]; return this.poor() ? TASTE[i.item] > TASTE[f.own] || (!!c && c.id === i.item) : TASTE[i.item] > TASTE[c.id] + 0.3; }
  arm() {
    const f = this.f, I = f.in, d = this.target ? Math.hypot(this.target.x - f.x, this.target.y - f.y) : 400, a = f.slots[0], b = f.slots[1];
    if (b && f.swapT <= 0) {
      const fit = (s) => { const r = WEAPONS[s.id].range; let v = TASTE[s.id]; if (d < r[0]) v -= 3; if (d > r[2]) v -= 4; if (!s.mag) v -= this.sees ? 2.5 : 0; return v; };
      if (fit(f.cur ? a : b) > fit(f.cur ? b : a) + 0.8) f.in.swap = true;
    }
    const s = f.slots[f.cur];
    if (!this.sees && s.mag < WEAPONS[s.id].mag * 0.55 && (s.own || s.spare > 0)) I.reload = true;
    if (f.near && b && this.wants(f.near) && !(this.sees && d < 260)) I.grab = true;
    if (f.nadeCount[f.nade] <= 0) f.nade = Object.keys(f.nadeCount).find((k) => f.nadeCount[k] > 0) || f.nade;
  }

  // ---------- goals ----------
  plan() {
    const f = this.f, w = this.w, sk = this.skill; this.goalT = rand(0.7, 1.3);
    const hurt = f.hp < f.maxHp * lerp(0.28, 0.45, sk);
    const near = (kind, max, ok) => { let b = null, bd = max; for (const i of w.items) { if (i.kind !== kind || !i.ready || (ok && !ok(i))) continue; const d = Math.hypot(i.x - f.x, (i.y - f.y) * 1.2); if (d < bd) { bd = d; b = i; } } return b; };
    const go = (type, x, y) => { if (!this.goal || this.goal.type !== type || Math.hypot(this.goal.x - x, this.goal.y - y) > 60) { this.goal = { type, x, y }; this.path = null; this.bestD = 1e9; } };
    if (w.mode === 'flag') {
      const theirs = w.flags[1 - f.team], ours = w.flags[f.team];
      if (f.flagged) return go('flag', ours.home.x, ours.home.y - 26);
      if (ours.carrier && (this.f.id % 2 || Math.hypot(ours.x - f.x, ours.y - f.y) < 700)) return go('flag', ours.x, ours.y);
      if (!ours.carrier && ours.away > 0.01 && Math.hypot(ours.x - f.x, ours.y - f.y) < 900) return go('flag', ours.x, ours.y - 20);
      if (theirs.carrier && theirs.carrier !== f && f.id % 3) return go('escort', theirs.x, theirs.y);
      if (f.id % 3 && !hurt && !(this.sees && this.aggro > 0.75)) return go('flag', theirs.x, theirs.y - 26);
      if (!this.sees && !(f.id % 3) && Math.hypot(f.x - ours.home.x, f.y - ours.home.y) > 520) return go('guard', ours.home.x + rand(-200, 200), ours.home.y - 40);
    }
    if (hurt) { const h = near('health', 1300); if (h) return go('heal', h.x, h.y); }
    const p = near('power', lerp(500, 1300, sk)); if (p && !(this.sees && this.aggro > 0.8)) return go('power', p.x, p.y);
    const poor = this.poor();
    if (!this.sees || poor) {
      const it = near('weapon', this.sees ? 320 : poor ? 1500 : 600, (i) => this.wants(i));
      if (it) return go('weapon', it.x, it.y);
    }
    if (this.sees) return go('fight', this.target.x, this.target.y);
    if (this.last) { if (Math.hypot(this.last.x - f.x, this.last.y - f.y) < 70) { this.last = null; this.target = null; } else return go('hunt', this.last.x, this.last.y); }
    if (this.goal && (this.goal.type === 'roam' || this.goal.type === 'hear') && Math.hypot(this.goal.x - f.x, this.goal.y - f.y) > 90) return;
    // Drift towards noise, otherwise wander the arena.
    const foes = w.fighters.filter((e) => e.alive && w.foes(f, e));
    if (foes.length && (w.mode === 'waves' || chance(0.35 + this.aggro * 0.4))) { const e = w.mode === 'waves' ? w.me : pick(foes); const s = w.mode === 'waves' ? 160 : 380; return go('hear', clamp(e.x + rand(-s, s), 60, w.map.w - 60), e.y + rand(-120, 60)); }
    const g = pick(w.terrain.grounds); go('roam', g.x, g.y - 30);
  }

  // ---------- movement ----------
  move(dt) {
    const f = this.f, w = this.w, I = f.in, ter = w.terrain;
    if (f.fuel < 14 && f.tankT <= 0) this.rest = true; else if (f.fuel > (f.onGround ? 55 : 80)) this.rest = false;
    if (this.evade > 0) { I.mx = this.ex; if (!f.onGround || this.eu) I.jet = f.fuel > 10 && f.vy > -300 ? 1 : 0; return; }
    let to = null;
    if (this.sees && this.goal && this.goal.type === 'fight') {
      const W = w.weapon(f), T = this.target, want = W.range[1] * lerp(0.8, 1, this.aggro);
      if (!this.spot || this.spotT <= 0 || Math.hypot(this.spot.x - f.x, this.spot.y - f.y) < 26) {
        let bs = null, bv = -1e9; this.spotT = rand(0.7, 1.5);
        for (let i = 0; i < 9; i++) {
          const a = rand(-Math.PI, Math.PI), r = rand(90, 330), x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * 0.75;
          const c = ter.walk[((y / NAV) | 0) * ter.nw + ((x / NAV) | 0)];
          if (!c || x < 40 || x > w.map.w - 40 || !ter.clear(f.x, f.y, x, y, 18)) continue;
          const d = Math.hypot(T.x - x, T.y - y); let v = -Math.abs(d - want) * 1.1 + rand(170) + clamp(T.y - y, -120, 160) * 0.5;
          if (!ter.clear(x, y - 8, T.x, T.y - 8)) v -= 260;
          if (f.fuel < 40) v += ter.dist(x, y + 40) < 30 ? 140 : 0;
          if (w.map.void && ter.floorBelow(x, y) == null) v -= f.fuel < 60 ? 500 : 160;
          if (v > bv) { bv = v; bs = { x, y }; }
        }
        this.spot = bs;
      }
      to = this.spot;
      if (!to && Math.hypot(T.x - f.x, T.y - f.y) < want * 1.2) to = { x: f.x + (f.x > T.x ? 40 : -40), y: f.y };
    }
    if (!to && this.goal) {
      if (!this.path && (w.pathTick !== w.t || w.pathN < 2)) {
        if (w.pathTick !== w.t) { w.pathTick = w.t; w.pathN = 0; }
        w.pathN++; this.path = ter.path(f.x, f.y, this.goal.x, this.goal.y); this.bestD = 1e9; this.stuckT = 0;
        if (!this.path) { this.goal = null; this.goalT = 0.2; }
      }
      if (this.path) {
        while (this.path.length && Math.hypot(this.path[0].x - f.x, this.path[0].y - f.y) < (this.path.length > 1 ? 34 : 18)) { this.path.shift(); this.bestD = 1e9; this.stuckT = 0; }
        // Cut the corner once the next stretch is open.
        if (this.path.length > 1 && ter.clear(f.x, f.y, this.path[1].x, this.path[1].y, 19)) { this.path.shift(); this.bestD = 1e9; this.stuckT = 0; }
        to = this.path[0];
        if (!to) { this.path = null; if (this.goal.type !== 'fight') this.goal = null; this.goalT = Math.min(this.goalT, 0.1); }
        else {
          const d = Math.hypot(to.x - f.x, to.y - f.y);
          if (d < this.bestD - 12) { this.bestD = d; this.stuckT = 0; } else if (!(this.rest && f.onGround)) this.stuckT += dt;
          if (this.stuckT > 1.1) { this.path = null; if (++this.stuckN > 2) { this.stuckN = 0; const g = pick(ter.grounds); this.goal = { type: 'roam', x: g.x, y: g.y - 30 }; this.goalT = 2.5; } }
        }
      }
    }
    if (to) this.steer(to.x, to.y, dt);
  }
  steer(x, y, dt) {
    const f = this.f, I = f.in, dx = x - f.x, dy = y - f.y, map = this.w.map;
    I.mx = clamp(dx / 38, -1, 1); if (Math.abs(dx) < 7) I.mx = 0;
    const climb = dy < -26;
    if (climb && this.rest && f.onGround) { if (!this.sees) I.mx = 0; return; }      // wait for the tank to fill
    // Bob in the air while fighting, it makes them harder to hit.
    this.bobT -= dt; if (this.bobT <= 0) { this.bobT = rand(0.35, 0.9); this.bob = this.sees ? rand(-110, 110) * this.hop * this.skill : 0; }
    let want = clamp((dy + (f.onGround ? 0 : this.bob || 0)) * 3.1, -440, 640);
    // Brake before the ground, the lava and the drop.
    const under = this.w.terrain.dist(f.x, f.y + 40);
    if (f.vy > 420 && under < 150) want = Math.min(want, 240);
    if (map.void && this.w.terrain.floorBelow(f.x, f.y) == null && f.y > map.h * 0.62) want = -300;
    for (const q of map.liquids || []) if (q.type === 'lava' && f.x > q.x0 && f.x < q.x1 && f.y > q.y - 130 && !f.onGround) want = Math.min(want, -140);
    if (f.onGround && !climb) { if (this.sees && !this.rest && chance(this.hop * this.skill * dt * 1.6)) this.jet = true; else this.jet = Math.abs(dx) > 60 && Math.abs(f.vx) < 14 && Math.abs(I.mx) > 0.5 && f.landT > 0.4; }
    else this.jet = this.jet ? f.vy > want - 45 : f.vy > want + 45;
    if (f.fuel < 5 && f.tankT <= 0 && want > -250) this.jet = false;
    I.jet = this.jet ? 1 : 0;
  }

  // ---------- fighting ----------
  shootAt(dt) {
    const f = this.f, I = f.in, w = this.w, T = this.target, sk = this.skill, W = w.weapon(f), s = w.shoulder(f);
    if (!T || !this.last || (!this.sees && w.t - this.last.t > 1.4)) {
      this.scan += dt; const face = Math.abs(f.vx) > 30 ? Math.sign(f.vx) : f.face, a = Math.atan2(Math.sin(this.scan * 0.9) * 0.4 + clamp(f.vy / 900, -0.4, 0.4), face);
      I.aim = f.aim + angDiff(f.aim, a) * (1 - Math.exp(-6 * dt));
      this.flush(sk); return;
    }
    const tx = this.sees ? T.x : this.last.x, ty = this.sees ? T.y : this.last.y, d = Math.hypot(tx - s.x, ty - s.y) || 1;
    const speed = W.kind === 'beam' || W.kind === 'arc' ? 1e5 : W.kind === 'rocket' ? 1150 : W.speed, lead = this.sees ? this.lead * Math.min(d / speed, 0.7) : 0;
    let ax = tx + T.vx * lead, ay = ty + T.vy * lead + (W.kind === 'rocket' && T.onGround && sk > 0.45 ? 24 : -3);
    if (W.kind === 'lob') ay -= 0.5 * w.g * 0.8 * (d / W.speed) ** 2;
    const ideal = Math.atan2(ay - s.y, ax - s.x);
    const std = lerp(0.17, 0.02, Math.pow(sk, 0.75)) * (1 + 1.5 * Math.exp(-this.seenT * lerp(0.9, 3, sk))) * (1 + Math.min(1, Math.hypot(T.vx - f.vx, T.vy - f.vy) / 900));
    this.err += -this.err * 2.6 * dt + std * Math.sqrt(5.2 * dt) * gauss();
    const aimAt = ideal + this.err, turn = lerp(5, 17, sk);
    I.aim = f.aim + angDiff(f.aim, aimAt) * (1 - Math.exp(-turn * 1.1 * dt));
    const off = Math.abs(angDiff(I.aim, ideal)), react = lerp(0.8, 0.17, sk);
    // punch
    if (this.sees && d < 62 && this.punchT <= 0) { this.punchT = lerp(1.6, 0.5, sk); if (chance(0.35 + sk * 0.5)) { I.aim = ideal; I.melee = true; return; } }
    // trigger discipline
    this.burstT -= dt; if (this.burstT < -lerp(0.75, 0.1, sk) * (W.spin ? 0.3 : 1)) this.burstT = lerp(0.45, 1.5, sk) * rand(0.7, 1.3);
    const near = W.boom && W.kind !== 'orb' && d < W.radius * 0.8;
    if (this.sees && this.seenT > react && this.burstT > 0 && d < W.range[2] * 1.15 && !near && (off < Math.max(0.07, 34 / d) + (1 - sk) * 0.16 || W.kind === 'arc' && off < 0.4)) I.fire = true;
    if (W.charge && f.chargeT > 0 && this.sees) I.fire = true;
    if (this.sees && this.nadeT <= 0 && d > 170 && d < 620 && this.seenT > react) this.toss(T.x + T.vx * 0.5, T.y + 18, sk);
    if (!this.sees) this.flush(sk);
  }
  flush(sk) { if (this.last && this.nadeT <= 0 && this.w.t - this.last.t < 3 && sk > 0.25) this.toss(this.last.x, this.last.y, sk); else if (!this.last && this.nadeT <= 0 && this.f.nade === 'mine' && this.f.onGround) { this.nadeT = rand(6, 12); this.w.throwNade(this.f, Math.PI / 2, 0.1); } }
  toss(x, y, sk) {
    const f = this.f, w = this.w; this.nadeT = lerp(11, 4.5, sk) / this.nadey * rand(0.7, 1.4);
    if (f.nadeCount[f.nade] <= 0 || !NADES[f.nade] || chance(0.35 - sk * 0.3)) return;
    const s = w.shoulder(f), v = lerp(330, 1020, 0.75) * (0.7 + 0.3 * w.map.gravity), dx = x - s.x + rand(-70, 70) * (1 - sk), dy = -(y - s.y), g = w.g, q = v ** 4 - g * (g * dx * dx + 2 * dy * v * v);
    if (q < 0 || Math.abs(dx) < 20) return;
    const a = Math.atan2(v * v - Math.sqrt(q), g * Math.abs(dx)), ang = dx > 0 ? -a : Math.PI + a;
    if (w.terrain.cast(s.x, s.y, Math.cos(ang) * 90, Math.sin(ang) * 90, 8) <= 1) return;
    w.throwNade(f, ang, 0.75);
  }
}
