/* Knuckle Riot: the rules of a fight, sixty steps a second. No drawing and no sound: what happens is put in `events`. Runs in Node too.
   KR.Fight, KR.Brain (the computer's fighter) */
(() => {
  'use strict';
  const KR = globalThis.KR, { clamp, lerp } = KR, HALF = 6.2, DT = 1 / 60, GRAV = 24;
  const STOP = [5, 8, 12, 17], SCALE = [1, 1, .92, .82, .72, .62, .53, .45, .38, .32, .28, .25, .22, .2], BUTTONS = ['p', 'k', 's', 'x', 'g', 'v'], NONE = {};
  const ease = { s: (t) => t * t * (3 - 2 * t), l: (t) => t, i: (t) => t * t * t, o: (t) => 1 - (1 - t) ** 3, cut: () => 0 };
  /** A keyed value at time t: keys are [frame, ...numbers, how it gets there]. `cut` jumps at its frame. */
  const along = (keys, t, n) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], e = typeof b[b.length - 1] === 'string' ? b[b.length - 1] : 's', k = b[0] > a[0] ? ease[e](clamp((t - a[0]) / (b[0] - a[0]))) : 0, o = []; for (let j = 1; j <= n; j++) o.push(lerp(a[j], b[j], k)); return o; };

  const body = (id, x, face) => {
    const D = KR.fighter(id); return { id, D, x, y: 0, vx: 0, vy: 0, face, hp: D.hp, max: D.hp, meter: 0, st: 'stand', t: 0, len: 0, kind: '', mv: null, done: 0, contact: 0, stage: 0, used: null, armor: false, combo: 0, taken: 0, jug: 0, spikes: 0, splat: 0, inv: 0, buf: {}, prev: {}, hold: NONE, fwd: 0, backAt: -99, tapF: -99, tapB: -99, ko: false, wide: D.wide || 0, best: 0, n: 0, air: false, shot: null };
  };

  class Fight {
    constructor(a, b, o = {}) { this.f = [body(a, -1.35, 1), body(b, 1.35, -1)]; this.shots = []; this.events = []; this.tick = 0; this.stop = 0; this.flash = null; this.scr = null; this.time = (o.time || 60) * 60; this.live = false; this.over = null; this.endless = !!o.endless; this.ids = 0; }
    say(k, o) { this.events.push({ k, ...o }); }
    other(f) { return this.f[0] === f ? this.f[1] : this.f[0]; }
    who(f) { return this.f[0] === f ? 0 : 1; }

    /** One step. in: what each player holds, { l, r, u, d, p, k, s, x, g, v }. */
    step(ins) {
      this.tick++; this.f.forEach((f, i) => this.read(f, this.live ? ins[i] || NONE : NONE));
      if (this.flash) { if (++this.flash.t >= this.flash.len) this.flash = null; return; }
      if (this.stop > 0) { this.stop--; return; }
      if (this.live && !this.scr && !this.over && !this.endless) { this.time--; if (this.time <= 0) this.timeUp(); }
      if (this.scr) this.script(); for (const f of this.f) if (!this.scr || !this.scr.bound.includes(f)) this.act(f);
      this.shoot(); this.contacts(); this.bounds();
    }

    read(f, n) {
      const t = this.tick, p = f.prev, b = f.buf; for (const k of BUTTONS) if (n[k] && !p[k]) b[k] = t; const F = f.face > 0 ? n.r : n.l, B = f.face > 0 ? n.l : n.r, F0 = f.face > 0 ? p.r : p.l, B0 = f.face > 0 ? p.l : p.r;
      if (F && !F0) { if (t - f.tapF < 14) b.dash = t; f.tapF = t; } if (B && !B0) { if (t - f.tapB < 14) b.hop = t; f.tapB = t; f.backAt = t; } if (n.u && !p.u) b.u = t; f.hold = n; f.fwd = (F ? 1 : 0) - (B ? 1 : 0); f.prev = { ...n };
    }
    /** Was this pressed a moment ago? Uses it up. */
    got(f, k, win = 9) { if (f.buf[k] !== undefined && this.tick - f.buf[k] <= win) { delete f.buf[k]; return true; } return false; }
    set(f, st, o = {}) { f.st = st; f.t = 0; f.len = o.len || 0; f.kind = o.kind || ''; f.n++; if (st !== 'atk') { f.mv = null; f.stage = 0; } }
    start(f, id) { const m = id === 'x!' ? this.superMove(f) : f.D.M[id]; f.st = 'atk'; f.t = 0; f.mv = m; f.done = 0; f.contact = 0; f.armor = false; f.n++; f.kind = ''; f.shot = null; if (!f.air) { f.vx *= .35; f.face = this.other(f).x >= f.x ? 1 : -1; } if (f.used) f.used.add(id); else f.used = new Set([id]); this.say('swing', { who: this.who(f), m: m.id, w: m.w || 0 }); return true; }
    superMove(f) { const L = f.D.super.lunge; return f.D.xm || (f.D.xm = { id: 'x', s: L.s, a: L.a, r: 28, total: L.s + L.a + 28, dmg: 0, w: 3, box: [-.1, 1.1, 0, 2.1], step: [[2, L.v], [L.s + L.a, 0]], safe: [0, L.s + 2], armor: [0, L.s + L.a], sup: true, unblock: !!f.D.super.grab, keys: null }); }

    /** What a button does right now, given the direction held. */
    pick(f) {
      const air = f.air, d = f.hold.d, fw = f.fwd > 0, M = f.D.M, cur = f.st === 'atk' ? f.mv : null, fresh = !cur;
      if (!air && f.meter >= 100 && this.got(f, 'v', 14) && !(cur && (cur.sup || cur.grab))) { f.meter = 0; this.flash = { t: 0, len: 46, who: this.who(f) }; this.say('super', { who: this.who(f) }); for (const s of this.shots) s.dead = true; return this.start(f, 'x!'); }
      const special = cur && 'ufudu'.includes(cur.id); if (!air && !special && this.got(f, 'x')) return this.start(f, d ? 'du' : fw ? 'fu' : 'u');
      if (fresh && !air && this.got(f, 'g')) return this.start(f, 'grab');
      if (air) { for (const [b, id] of [['p', 'jp'], ['k', 'jk'], ['s', 'js'], ['x', 'js']]) if ((!f.used || !f.used.has(id)) && this.got(f, b)) return this.start(f, id); return false; }
      if (special) return false; const stage = fresh ? 0 : f.stage, can = (id) => fresh || !f.used || !f.used.has(id);
      if ((fresh || stage < 4) && f.buf.s !== undefined) { const id = d ? 'ds' : 's1'; if (can(id) && this.got(f, 's')) { this.start(f, id); f.stage = 4; return true; } }
      if (!fresh && stage >= 3) return false;
      for (const b of ['p', 'k']) { if (f.buf[b] === undefined) continue; const id = d ? 'd' + b : fw && (fresh || stage >= 2) ? 'f' + b : b + (stage + 1); if (!M[id] || !can(id)) continue; if (this.got(f, b)) { this.start(f, id); f.stage = id[0] === 'd' && b === 'p' ? Math.max(1, stage) : id[0] === 'f' || id[0] === 'd' ? 3 : stage + 1; return true; } }
      return false;
    }

    act(f) {
      const o = this.other(f), D = f.D; f.t++; if (f.inv > 0) f.inv--; const face = () => { f.face = o.x >= f.x ? 1 : -1; };
      switch (f.st) {
        case 'stand': case 'crouch': {
          f.combo = f.st === 'stand' || f.combo ? f.combo : 0; f.used = null; face(); if (!this.live || f.ko) { f.vx = 0; if (f.st === 'crouch') this.set(f, 'stand'); break; } if (this.pick(f)) break;
          if (f.hold.u) { this.set(f, 'hop'); f.vx = f.fwd * 3.1; break; } if (this.got(f, 'dash')) { this.set(f, 'dash'); break; } if (this.got(f, 'hop')) { this.set(f, 'back'); break; }
          if (f.hold.d) { if (f.st !== 'crouch') this.set(f, 'crouch'); f.vx = 0; } else { if (f.st !== 'stand') this.set(f, 'stand'); f.vx = f.fwd > 0 ? D.walk * f.face : f.fwd < 0 ? -D.back * f.face : 0; } break;
        }
        case 'hop': if (f.t >= 4) { f.air = true; f.vy = D.jump; f.y = .01; const v = f.vx; this.set(f, 'jump', { kind: v * f.face > 1 ? 'F' : v * f.face < -1 ? 'B' : 'N' }); f.used = null; this.say('jump', { who: this.who(f) }); } break;
        case 'jump': this.fly(f, GRAV); if (this.live && this.pick(f)) break; if (f.y <= 0 && f.vy <= 0) this.land(f, 3); break;
        case 'land': f.vx *= .7; if (f.t >= f.len) { this.set(f, f.hold.d ? 'crouch' : 'stand'); face(); } break;
        case 'dash': f.vx = f.face * (f.t < 12 ? 6.4 : 3); if (f.t > 3 && this.pick(f)) break; if (f.t >= 16) this.set(f, 'stand'); break;
        case 'back': f.vx = -f.face * (f.t < 11 ? 5.4 : 1.5); f.inv = f.t < 6 ? 1 : 0; if (f.t >= 18) this.set(f, 'stand'); break;
        case 'atk': this.attack(f); break;
        case 'guard': f.vx *= .86; if (f.t >= f.len) this.set(f, f.hold.d ? 'crouch' : 'stand'); break;
        case 'hit': f.vx *= .88; if (f.t >= f.len) { if (f.ko) this.set(f, 'fold'); else { this.free(f); this.set(f, 'stand'); face(); } } break;
        case 'fold': f.vx *= .8; break;
        case 'air': this.tumble(f); break;
        case 'splat': f.vx = 0; f.vy = f.t > 14 ? -1.2 : 0; f.y = Math.max(.05, f.y + f.vy * DT); if (f.t >= 24) { f.st = 'air'; f.vx = f.face * 1.1; f.vy = 1.6; } break;
        case 'down': f.vx *= .84; f.inv = 2; if (!f.ko && f.t >= 24) { this.set(f, 'up', { len: 26 }); this.free(f); } break;
        case 'up': f.vx = 0; f.inv = 2; if (f.t === 6) face(); if (f.t >= f.len) { this.set(f, 'stand'); f.inv = 5; } break;
        default: f.vx *= .8; // win, pose
      }
      if (f.st !== 'air' && f.st !== 'splat' && !f.air && f.y > 0) f.y = Math.max(0, f.y - 6 * DT); f.x += f.vx * DT;
    }
    free(f) { f.taken = 0; f.jug = 0; f.spikes = 0; f.splat = 0; const o = this.other(f); if (o.combo > 1) this.say('comboEnd', { who: this.who(o), n: o.combo, dmg: o.run || 0 }); o.combo = 0; o.run = 0; }
    fly(f, g) { f.vy -= g * DT; f.y += f.vy * DT; }
    land(f, len) { f.y = 0; f.vy = 0; f.air = false; this.say('land', { who: this.who(f), x: f.x }); this.set(f, 'land', { len }); }

    attack(f) {
      const m = f.mv, t = f.t; let v = null; for (const [k, s] of m.step || []) if (t >= k) v = s; if (!f.air) f.vx = v === null ? f.vx * .82 : v * f.face;
      if (m.fly) for (const [k, vx, vy, g] of m.fly) if (t === k) { f.air = true; f.vx = vx * f.face; f.vy = vy; f.y = Math.max(f.y, .02); f.g = g || GRAV; this.say('whoosh', { who: this.who(f), w: 2 }); }
      if (f.air) { this.fly(f, m.fly ? f.g || GRAV : GRAV); if (f.y <= 0 && f.vy <= 0) { if (m.fly && t < (m.hits ? m.hits[0] : m.s)) f.y = 0; else return this.land(f, m.land || 4); } }
      if (m.safe && t >= m.safe[0] && t <= m.safe[1]) f.inv = Math.max(f.inv, 1);
      if (m.shot && t === m.s && this.live) { const s = m.shot; for (const q of this.shots) if (q.own === f) q.dead = true; this.shots.push({ id: ++this.ids, own: f, s, kind: s.kind, x: f.x + f.face * .85, y: s.y, v: s.v * f.face, life: s.life || 110, t: 0 }); this.say('shot', { who: this.who(f), kind: s.kind, x: f.x + f.face * .8, y: s.y }); }
      if (f.contact && t > f.contact + 1) { if (m.id === 'ds' && f.hold.u && this.other(f).st === 'air') { f.air = true; f.y = .01; f.vy = f.D.jump * .98; f.vx = f.face * 1.5; this.set(f, 'jump', { kind: 'C' }); f.used = null; this.say('jump', { who: this.who(f) }); return; } if (this.pick(f)) return; }
      else if (!f.air && !f.contact && t >= m.s + m.a + 2 && (f.stage === 1 || f.stage === 2) && (f.buf.p !== undefined || f.buf.k !== undefined) && !'ufudu'.includes(m.id)) { if (this.pick(f)) return; }
      if (t >= m.total) { if (f.air) { this.set(f, 'jump', { kind: 'D' }); return; } this.set(f, m.low && f.hold.d ? 'crouch' : 'stand'); f.face = this.other(f).x >= f.x ? 1 : -1; }
    }

    tumble(f) { // knocked into the air
      f.vy -= (19 + f.jug * 1.5) * f.D.weight ** .3 * DT; f.y += f.vy * DT; const w = HALF - .3;
      if (Math.abs(f.x + f.vx * DT) > w && Math.abs(f.vx) > 3.4 && f.wall && f.splat < 1) { f.splat++; f.y = Math.max(f.y, .05); f.x = Math.sign(f.x) * w; f.face = -Math.sign(f.x); this.set(f, 'splat'); this.stop = 10; this.say('wall', { who: this.who(f), x: f.x, y: f.y + 1, side: Math.sign(f.x) }); return; }
      if (f.y <= 0 && f.vy < 0) {
        f.y = 0; const hard = f.vy < -7.5 || f.bounce; this.say('ground', { who: this.who(f), x: f.x, hard });
        if (f.bounce && f.spikes < 2) { f.spikes++; f.bounce = false; f.vy = 5.4; f.vx *= .6; f.kind = 'bounce'; this.stop = Math.max(this.stop, 5); return; }
        f.air = false; f.vy = 0; f.vx *= .5; this.set(f, 'down');
      }
    }

    contacts() {
      if (this.scr) return; for (const f of this.f) {
        if (f.st !== 'atk' || !f.mv.box || f.mv.shot) continue; const m = f.mv, o = this.other(f), hits = m.hits || [m.s]; let i = -1; for (let k = f.done; k < hits.length; k++) if (f.t >= hits[k] && f.t < hits[k] + (m.hits ? 4 : m.a)) i = k; if (i < 0) continue;
        const R = f.D.range, [x0, x1, y0, y1] = m.box, dx = (o.x - f.x) * f.face, half = .27 + o.wide, air = o.st === 'air' || o.st === 'splat' || o.air, top = o.st === 'crouch' || o.st === 'guard' && o.kind === 'low' ? 1.22 : air ? 1.5 : 1.78;
        if (dx - half > x1 * R || dx + half < x0 || o.y > f.y + y1 || o.y + top < f.y + y0 || o.st === 'down' || o.st === 'up') continue;
        if (m.grab || m.sup && m.unblock) { if (air && !m.sup || o.st === 'hit' && !m.sup || o.inv > 0 || o.ko && !m.sup || o.st === 'hop') continue; if (!m.sup && o.buf.g !== undefined && this.tick - o.buf.g < 14) { delete o.buf.g; for (const q of [f, o]) { this.set(q, 'guard', { len: 18 }); q.vx = -q.face * 5; } this.say('tech', { x: (f.x + o.x) / 2 }); return; } return this.bind(f, o, m.sup ? 'super' : m.grab); }
        f.done = i + 1; const last = m.last && i === hits.length - 1 ? { ...m, ...m.last } : m; if (m.sup) { if (o.inv > 0) continue; if (this.guards(o, f, m)) { this.hurt(f, o, { ...m, dmg: 60, push: 4, hit: 'High' }, o.x); } else return this.bind(f, o, 'super'); } else this.hurt(f, o, last, (f.x + f.face * Math.min(x1 * R, Math.max(dx - half * .4, .3))));
      }
    }
    guards(o, f, m) { const away = o.x >= f.x ? 'r' : 'l'; if (o.air || o.ko || !o.hold[away] || m.unblock) return false; if (!['stand', 'crouch', 'guard', 'land'].includes(o.st)) return false; const low = !!o.hold.d, g = m.guard; return !(g === 'low' && !low || g === 'high' && low); }

    /** A blow lands: blocked, shrugged off, or felt. */
    hurt(f, o, m, x, shot) {
      if (o.inv > 0 || o.st === 'down' || o.st === 'up') return false; const dir = shot ? Math.sign(shot.v) : m.pass ? f.face : o.x >= f.x ? 1 : -1, w = m.w || 0, who = this.who(f), y = shot ? shot.y : clamp(f.y + (m.box[2] + m.box[3]) / 2, o.y + .3, o.y + 1.6);
      if (!shot) f.contact = f.t;
      if (this.guards(o, f, m)) {
        const sharp = this.tick - o.backAt < 7; o.face = -dir; this.set(o, 'guard', { len: sharp ? 5 : 11 + w * 4, kind: o.hold.d ? 'low' : 'high' }); o.vx = dir * (sharp ? .5 : 1.8 + w * 1.1); if (!shot && !f.air && !m.pass) f.vx -= dir * 1.4; this.stop = sharp ? 11 : 4 + w * 2; o.meter = clamp(o.meter + (sharp ? 14 : 4), 0, 100); f.meter = clamp(f.meter + 3, 0, 100);
        if (!sharp && ('ufudu'.includes(m.id || 'u') || m.sup)) o.hp = Math.max(1, o.hp - Math.round((m.dmg || 0) * .16)); this.say(sharp ? 'perfect' : 'block', { who, x, y, w, dir }); return true;
      }
      const om = o.st === 'atk' ? o.mv : null; if (om && om.armor && o.t >= om.armor[0] && o.t <= om.armor[1] && !o.armor && w < 3) { o.armor = !om.sup; o.hp = Math.max(1, o.hp - Math.round(m.dmg * .5)); this.stop = 9; this.say('armor', { who, x, y, w, dir }); return true; }
      const counter = om && o.t < om.s + (om.a || 0) && !om.sup && !o.taken, n = o.taken; let dmg = Math.round(m.dmg * SCALE[Math.min(n, SCALE.length - 1)] * (counter ? 1.25 : 1)); if (this.endless && o.hp - dmg < 1) o.hp = o.max;
      o.hp = Math.max(0, o.hp - dmg); o.taken++; f.combo = o.taken; f.run = (n ? f.run || 0 : 0) + dmg; f.best = Math.max(f.best, o.taken); f.meter = clamp(f.meter + 5 + w * 2.5, 0, 100); o.meter = clamp(o.meter + 2 + w, 0, 100); const dead = o.hp <= 0; if (!m.pass) o.face = -dir;
      const was = o.air || o.st === 'air' || o.st === 'splat'; o.air = false; let launch = m.launch, hit = m.hit || 'High'; if (hit === 'spike2' && !was) { launch = [1.6, 2.4]; } else if (hit === 'spike2') { launch = [2.2, -9]; hit = 'spike'; } if (hit === 'spike' && !was) { launch = [1.6, 3.4]; } if (dead && !launch) launch = w > 0 ? [3.2, 4.0] : null; if (was && !launch) launch = [1.0 + w * .4, 3.5 + w * .4]; if (was && o.jug > 0 && launch[1] > 5) launch = [launch[0], launch[1] * .82];
      if (launch) { o.st = 'air'; o.t = 0; o.n++; o.mv = null; o.kind = hit; const k = 1 / o.D.weight ** .5; o.vx = (m.pass ? f.face : dir) * launch[0] * k; o.vy = launch[1] * (launch[1] > 0 ? k : 1); o.y = Math.max(o.y, .05); o.air = true; o.jug++; o.bounce = hit === 'spike' && was; o.wall = !!m.wall || w > 2; o.spun = hit === 'spin'; if (was && !shot && f.air) { f.vy = Math.max(f.vy, m.up || 2.5); f.vx = f.face * 1.1; } }
      else { this.set(o, 'hit', { len: [15, 18, 22, 30][w] + (hit === 'stagger' ? 7 : 0) + (counter ? 7 : 0), kind: hit }); o.vx = dir * (m.push || 1.2) * 1.6; if (f.air && m.up) f.vy = Math.max(f.vy, 1.2); if (Math.abs(o.x) > HALF - .6 && !shot && !f.air) f.vx -= dir * 2.6; }
      if (dead) { o.ko = true; this.end(f, 'ko'); } const heavy = counter || dead; this.stop = STOP[w] + (counter ? 4 : 0) + (dead ? 10 : 0); if (shot) this.stop = Math.min(this.stop, 8);
      this.say('hit', { who, x, y, w, dir, hit, dmg, counter, dead, n: o.taken, up: launch ? launch[1] : 0, limb: m.limb, heavy, shot: !!shot, m: m.id }); return true;
    }

    shoot() {
      for (const s of this.shots) { if (s.dead) continue; s.t++; s.x += s.v * DT; if (--s.life <= 0 || Math.abs(s.x) > HALF + 1) { s.dead = true; this.say('fizzle', { x: s.x, y: s.y, kind: s.kind, who: this.who(s.own) }); continue; } for (const q of this.shots) if (q !== s && !q.dead && q.own !== s.own && Math.abs(q.x - s.x) < .6) { q.dead = s.dead = true; this.say('clash', { x: (q.x + s.x) / 2, y: Math.max(q.y, s.y) }); } if (s.dead || this.scr) continue; const o = this.other(s.own), r = s.s.r, half = .25 + o.wide, top = o.st === 'crouch' || o.st === 'guard' && o.kind === 'low' ? 1.2 : 1.7; if (Math.abs(o.x - s.x) < r + half && o.y < s.y + r && o.y + top > s.y - r && this.hurt(s.own, o, { ...s.s, id: 'u' }, s.x, s)) { s.dead = true; this.say('burst', { x: s.x, y: s.y, kind: s.kind, who: this.who(s.own) }); } }
      if (this.shots.some((s) => s.dead)) this.shots = this.shots.filter((s) => !s.dead);
    }

    /** A hold or a super has them: both follow the script until it lets go. */
    bind(f, o, key) {
      const d = key === 'super' ? f.D.script : KR.hold(f.id, key), far = Math.max(...d.vp.map((v) => v[1])) + .3, near = Math.min(...d.ap.map((v) => v[1]), 0) - .3; let x = f.x; if (f.face > 0) x = clamp(x, -HALF - near, HALF - far); else x = clamp(x, -HALF + far, HALF + near);
      this.scr = { f, o, d, key, t: 0, x, face: f.face, from: [f.x, o.x, o.y], bound: [f, o], hit: 0, scale: key === 'super' ? Math.max(.5, SCALE[Math.min(o.taken, 13)]) : 1 }; o.taken = Math.max(o.taken, 0); for (const q of [f, o]) { this.set(q, 'script'); q.vx = q.vy = 0; q.air = false; q.inv = 0; } o.face = -f.face; this.say(key === 'super' ? 'rush' : 'grab', { who: this.who(f), x: (f.x + o.x) / 2 });
    }
    script() {
      const s = this.scr, d = s.d, { f, o } = s; s.t++; f.t = s.t; const k = clamp(s.t / 5), a = along(d.ap, s.t, 2); f.x = lerp(s.from[0], s.x + a[0] * s.face, k); f.y = a[1]; if (d.side) { let q = 1; for (const [t, v] of d.side) if (s.t >= t) q = v; f.face = s.face * q; }
      if (s.bound.includes(o)) { const v = along(d.vp, s.t, 2); o.x = lerp(s.from[1], s.x + v[0] * s.face, k); o.y = lerp(s.from[2], v[1], k); o.t = s.t; }
      while (s.hit < d.hits.length && s.t >= d.hits[s.hit][0]) {
        const [, q, kind, limb] = d.hits[s.hit++], last = s.hit === d.hits.length, dmg = Math.round(q * s.scale * (s.key === 'super' ? 1 : f.D.pow)); if (this.endless && o.hp - dmg < 1) o.hp = o.max; o.hp = Math.max(last ? 0 : 1, o.hp - dmg); o.taken++; f.combo = o.taken; f.run = (f.run || 0) + dmg; f.best = Math.max(f.best, o.taken); const big = kind === 'slam' || kind === 'boom' || kind === 'crater', dead = o.hp <= 0; if (dead) { o.ko = true; } this.stop = big ? 14 : kind === 'up' ? 5 : 3; if (dead) this.stop += 8;
        this.say('hit', { who: this.who(f), x: kind === 'crater' || kind === 'slam' ? o.x : (f.x * .35 + o.x * .65), y: kind === 'slam' || kind === 'crater' ? .15 : o.y + (kind === 'mid' ? 1.05 : 1.38), w: big ? 3 : 1, dir: s.face, hit: kind, dmg, n: o.taken, limb: limb || 'hdR', sup: s.key === 'super', dead, scr: true }); if (dead) this.end(f, 'ko');
      }
      const free = d.free || d.hits[d.hits.length - 1][0] + 1; if (s.t >= free && s.bound.includes(o)) { s.bound = [f]; o.st = 'air'; o.t = 0; o.n++; o.kind = d.out.kind; o.vx = s.face * d.out.v[0]; o.vy = d.out.v[1]; o.y = Math.max(o.y, .06); o.air = true; o.jug = 4; o.wall = d.out.kind === 'blast'; o.bounce = false; o.spun = d.out.kind === 'blast'; }
      if (s.t >= d.len) { this.scr = null; f.y = 0; this.set(f, 'stand'); f.face = this.other(f).x >= f.x ? 1 : -1; }
    }

    bounds() {
      const [a, b] = this.f; if (!(this.scr && this.scr.bound.length > 1) && Math.abs(a.y - b.y) < 1.25 && !['down', 'up', 'splat'].includes(a.st) && !['down', 'up', 'splat'].includes(b.st) && !(a.mv && a.mv.pass && a.t > 6 && a.t < 20) && !(b.mv && b.mv.pass && b.t > 6 && b.t < 20)) { const need = .64 + a.wide + b.wide, dx = b.x - a.x, gap = Math.abs(dx); if (gap < need) { const s = dx === 0 ? a.face : Math.sign(dx), p = (need - gap) / 2; a.x -= s * p; b.x += s * p; } }
      for (const f of this.f) if (!(this.scr && this.scr.bound.includes(f))) f.x = clamp(f.x, -HALF, HALF); const gap = Math.abs(a.x - b.x), M = 7.4; if (gap > M && !this.scr) { const p = (gap - M) / 2, s = Math.sign(b.x - a.x); a.x += s * p; b.x -= s * p; } for (const f of this.f) f.x = clamp(f.x, -HALF - .2, HALF + .2);
    }
    end(f, how) { if (this.over) return; this.over = { how, win: f ? this.who(f) : -1, at: this.tick }; this.live = false; for (const s of this.shots) s.dead = true; this.say('over', this.over); }
    timeUp() { const [a, b] = this.f, p = a.hp / a.max, q = b.hp / b.max; this.end(p === q ? null : p > q ? a : b, 'time'); }
  }

  // ---------- the computer ----------
  // a string of buttons it knows; a capital U jumps after a launcher. Presses the next one when the last one touches.
  const ROUTES = [['p', 'p', 'p'], ['p', 'k', 'x>'], ['p', 'p', 'sv', 'U', 'p', 'k', 's'], ['k', 'k', 'k'], ['kv', 'x>'], ['p', 'k', 's'], ['pv', 'sv', 'U', 'p', 'k', 's'], ['k', 'p', 'sv', 'xv'], ['p', 'p', 'x'], ['s'], ['p>'], ['k>']];
  const LEVELS = [{ see: 24, block: .28, act: 30, skill: .30, throw: .05, anti: .08 }, { see: 14, block: .60, act: 15, skill: .68, throw: .12, anti: .4 }, { see: 8, block: .88, act: 6, skill: .96, throw: .18, anti: .8 }];
  class Brain {
    constructor(level = 1, seed = 1) { this.L = LEVELS[level]; this.R = KR.rng(seed); this.q = []; this.wait = 20; this.route = null; this.seen = 0; this.saw = -1; this.last = 0; }
    think(S, i) {
      this.now = S.tick;
      const me = S.f[i], o = S.f[1 - i], L = this.L, R = this.R, f = me.face > 0 ? 'r' : 'l', b = me.face > 0 ? 'l' : 'r', dist = Math.abs(o.x - me.x), press = (k, n = 3) => { const [c, d] = k, h = { [c]: true }; if (d === '>') h[f] = true; if (d === 'v') h.d = true; this.q.push([n, h], [1, d === 'v' ? { d: true } : {}]); };
      if (!S.live || me.ko) { this.q = []; this.route = null; return {}; }
      // keep a combo going
      if (this.route && (me.st === 'atk' || me.st === 'jump')) {
        if (me.st === 'atk' && me.contact && me.n !== this.last) { const hit = o.st === 'hit' || o.st === 'air' || o.st === 'splat'; this.last = me.n; if ((hit || R() < .5) && R() < L.skill + .15) { if (hit && me.meter >= 100 && R() < L.skill * .7) { this.q = []; press('v'); this.route = null; } else if (this.route.length) { const n = this.route.shift(); if (n === 'U') { if (hit) this.q.push([8, { u: true }]); this.fly = 1; } else press(n, 4); } else this.route = null; } else this.route = null; }
        else if (me.st === 'jump' && this.fly && me.t > 4 && this.route.length) { this.fly = 0; press(this.route.shift(), 3); }
      } else if (this.route && me.t > 10 && S.tick - this.began > 16) { this.route = null; this.fly = 0; }
      if (this.q.length) { const h = this.q[0]; if (--h[0] < 0) this.q.shift(); return h[1]; }
      if (!['stand', 'crouch', 'guard'].includes(me.st)) { this.wait = Math.max(this.wait, 2 + R() * L.act * .6); return {}; }
      // a blow or a shot on its way
      if (o.st === 'atk' && o.n !== this.saw) { this.saw = o.n; this.seen = L.see * (.7 + R() * .6); this.will = R() < L.block; } const shot = S.shots.find((s) => s.own === o && Math.sign(me.x - s.x) === Math.sign(s.v) && Math.abs(me.x - s.x) < 2.6), danger = o.st === 'atk' && o.t < (o.mv.hits ? o.mv.hits[o.mv.hits.length - 1] + 4 : o.mv.s + o.mv.a) && dist < (o.mv.box ? o.mv.box[1] : 1) * o.D.range + .75 && !o.mv.shot;
      if (danger && o.t >= this.seen && this.will) return { [b]: true, d: o.mv.guard === 'low' || !o.mv.guard && R() < .01 };
      if (me.st === 'guard') return { [b]: true, d: o.mv && o.mv.guard === 'low' };
      if (shot && shot.t > L.see * .5) { if (shot.id !== this.sid) { this.sid = shot.id; this.sw = R(); } if (this.sw < L.block) { if (this.sw < L.block * .35 && Math.abs(me.x - shot.x) < 2.2) { this.q.push([6, { u: true, [f]: true }]); return {}; } return { [b]: true, d: shot.s.guard === 'low' }; } }
      if (o.air && o.st !== 'air' && dist < 1.7 && o.vy < 1 && this.ah !== o.n) { this.ah = o.n; if (R() < L.anti) { this.route = []; this.began = this.now; press(R() < .6 ? 'xv' : 'sv'); return {}; } }
      const open = o.st === 'atk' && o.t > (o.mv.hits ? o.mv.hits[o.mv.hits.length - 1] + 3 : o.mv.s + o.mv.a) && o.mv.total - o.t > 9; if (open && dist < 1.5 && R() < L.skill * .5) { this.attack(press, 1); return {}; }
      if (--this.wait > 0) return this.walk || {}; this.wait = L.act * (.5 + R()); this.walk = null; const r = R(); if (o.st === 'down' || o.st === 'up') { this.walk = dist < 1.3 ? { [b]: true } : r < .5 ? { [f]: true } : {}; this.wait = 12; return {}; }
      if (me.meter >= 100 && dist < 1.9 && R() < L.skill * .22) { press('v'); return {}; }
      if (dist > 3.2) { if (r < .34) press('x'); else if (r < .62) { this.q.push([2, { [f]: true }], [3, {}], [3, { [f]: true }]); } else if (r < .72) this.q.push([8, { u: true, [f]: true }], [16, {}], [3, R() < .5 ? { k: true } : { p: true }]); else { this.walk = { [f]: true }; this.wait = 14 + R() * 16; } }
      else if (dist > 1.5) { if (r < .46) { this.walk = { [f]: true }; this.wait = 8 + R() * 10; } else if (r < .58) press('x>'); else if (r < .70) this.q.push([8, { u: true, [f]: true }], [13, {}], [3, R() < .6 ? { k: true } : { s: true }]); else if (r < .80) press('k>'); else if (r < .87) press('x'); else { this.walk = { [b]: true }; this.wait = 8 + R() * 14; } }
      else if (r < .70) this.attack(press, 0); else if (r < .70 + L.throw) press('g'); else if (r < .92) { this.walk = { [b]: true }; this.wait = 10 + R() * 14; } else this.q.push([2, { [b]: true }], [3, {}], [3, { [b]: true }]);
      return {};
    }
    attack(press, sure) { const n = Math.floor(this.R() * (sure ? 9 : ROUTES.length)); this.route = ROUTES[n].slice(); this.last = -1; this.began = this.now; press(this.route.shift()); }
  }
  Object.assign(KR, { Fight, Brain, along, HALF });
})();
