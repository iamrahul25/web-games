// The match itself: rules only, no drawing or sound, so it also runs in Node for tests and tuning.
// Anything worth seeing or hearing is pushed to `events`.
import {
  WORLD, PLAYERS, MONSTERS, JAWS, MUTATIONS, MUTATE_AT, PICKUPS, ZOMBIES, THINGS, UPGRADES, ARENAS, COLORS, NAMES,
  monsterById, jawsById, brainFor, ringRadius, ringHurt, sizeFor, radiusFor, noUpgrades,
} from './data.js';
import { Grid, TAU, clamp, damp, dist, lerp, rng, turn, wrap } from './util.js';
import { buildWorld, inFloor, nearest, blocked, ROADS } from './world.js';
import { control, newMind } from './ai.js';

const LUNGE_TIME = 0.24;   // seconds a lunge lasts
const PACE = 1.5;          // walking speed of every monster: raise it for a faster game
const up = (id, level) => UPGRADES.find(u => u.id === id).per * level;

class Monster {
  constructor(match, o) {
    Object.assign(this, { id: o.id, name: o.name, color: o.color, isPlayer: !!o.isPlayer, spec: monsterById(o.monster), jaws: jawsById(o.jaws), gear: o.upgrades });
    const s = this.spec, j = this.jaws, g = o.upgrades;
    this.match = match;
    this.brain = o.brain || null;
    this.ai = o.brain ? newMind(match.rand) : null;
    this.k = {
      dmg: 1 + up('strength', g.strength), hp: 1 + up('hide', g.hide), speed: 1 + up('legs', g.legs),
      lunge: 1 + up('lunge', g.lunge), cool: (s.cool || 1) / (1 + up('lunge', g.lunge)), gut: (s.gut || 1) * (1 + up('gut', g.gut)),
      regen: 0.004 + up('heal', g.heal), bones: 1 + up('nose', g.nose), reach: (1 + up('teeth', g.teeth)) * (j.reach || 1),
      struct: (1 + up('teeth', g.teeth) * 2) * (j.struct || 1), wreck: (s.wreck || 0) + (j.wreck || 0),
      leech: j.leech || 0, thorns: s.thorns || 0, tongue: s.tongue || 1, back: j.back || 1.5,
    };
    this.x = o.x; this.y = o.y; this.vx = this.vy = 0; this.ang = o.ang;
    this.mass = 0; this.size = 1; this.r = radiusFor(1); this.shownR = this.r;
    this.maxHp = this.fullHp(); this.hp = this.maxHp;
    this.load = 0; this.lungeT = 0; this.snapT = 0; this.lungeDir = 0; this.bitten = false;
    this.buffs = { rage: 0, rush: 0, shell: 0 }; this.slowT = 0; this.bleedT = 0; this.bleed = 0; this.bleedBy = null;
    this.hurtT = 0; this.calmT = 9; this.lastBy = null; this.lastT = -9; this.eatT = 0; this.meals = 0;
    this.kills = 0; this.zombies = 0; this.wrecked = 0; this.bones = 0; this.genes = 0; this.dealt = 0;
    this.alive = true; this.place = 0; this.offers = []; this.muts = {};
    this.input = { x: 0, y: 0, aim: this.ang, bite: false };
    this.riseT = 0.9;
  }
  fullHp() { return this.spec.hp * this.k.hp * (this.brain ? this.brain.hp : 1) * (1 + 0.17 * (this.size - 1)); }
  bite() { return this.spec.dmg * this.k.dmg * (this.brain ? this.brain.dmg : 1) * (1 + 0.12 * (this.size - 1)) * (this.buffs.rage > 0 ? 1.5 : 1); }
  pace() {
    return this.spec.speed * PACE * this.k.speed * (this.brain ? this.brain.speed : 1) * (1 + 0.012 * (this.size - 1)) * (this.buffs.rush > 0 ? 1.3 : 1) * (this.slowT > 0 ? 0.65 : 1);
  }
  reach() { return this.r * 1.05 * this.k.reach; }
  lungeLength() { return 170 * this.k.lunge * Math.sqrt(this.r / 21); }
  coolTime() { return 1.15 * this.k.cool; }
  canBreak(t) { return this.size + this.k.wreck >= THINGS[t.kind].size; }
}

export class Match {
  // o: { arena, skill, gear?, adaptive?, seed?, player: {name, monster, jaws, color, upgrades} | null }
  constructor(o) {
    this.seed = o.seed ?? (Math.random() * 2 ** 32) >>> 0;
    this.rand = rng(this.seed);
    this.arena = ARENAS.find(a => a.id === o.arena) || ARENAS[0];
    this.skill = clamp(o.skill, 0, 1); this.adaptive = !!o.adaptive; this.mood = 0;
    this.time = 0; this.tick = 0; this.events = []; this.over = false; this.winner = null;
    this.world = buildWorld(rng(this.seed ^ 0x5bd1e995), this.arena);
    this.zombies = []; this.zgrid = new Grid(WORLD, 120); this.pickups = []; this.spawnT = 0; this.moodT = 0;
    const mid = this.rand.shuffle(ROADS.slice(1, -1));
    this.ringEnd = { x: mid[0], y: this.rand.pick(ROADS.slice(1, -1)) };
    this.ring = { x: WORLD / 2, y: WORLD / 2, r: ringRadius(0) };

    const brain = brainFor(this.skill), holes = this.rand.shuffle([...this.world.holes]), names = this.rand.shuffle([...NAMES]);
    this.palette = COLORS.filter(c => c !== o.player?.color);   // your color is yours alone
    this.monsters = holes.slice(0, PLAYERS).map((h, i) => {
      const p = i === 0 ? o.player : null, pos = { x: h.x, y: h.y, ang: this.rand() * TAU, id: i };
      if (p) return new Monster(this, { ...pos, ...p, isPlayer: true, brain: o.auto != null ? brainFor(o.auto) : null });
      return new Monster(this, { ...pos, ...this.rival(o.gear), name: names[i], brain });
    });
    this.holes = holes;
    this.player = o.player ? this.monsters[0] : null;
    this.alive = this.monsters.length;

    for (const room of this.world.rooms) {
      const n = Math.round(room.w * room.h / 3400 * this.rand.range(0.6, 1.2));
      for (let i = 0; i < n; i++) this.addZombie(room.x + this.rand() * room.w, room.y + this.rand() * room.h, true);
    }
    for (let i = 0, n = 460; i < n; i++) { const p = this.openSpot(12); if (p) this.addZombie(p.x, p.y, false); }
    for (let i = 0; i < 34; i++) { const p = this.openSpot(24); if (p) this.drop(p.x, p.y, this.rand.pick(['haunch', 'haunch', 'rage', 'rush', 'shell', 'bones']), 0); }
    for (let i = 0; i < 4; i++) { const p = this.openSpot(24); if (p) this.drop(p.x, p.y, 'gene', 0); }
  }

  // A rival dressed for this arena and difficulty.
  rival(gear) {
    const r = this.rand, g = gear ?? this.arena.gear + this.skill * 1.6, reachable = clamp(3 + Math.round(g * 0.8 + this.skill * 3), 3, MONSTERS.length);
    const upgrades = noUpgrades();
    for (const u of UPGRADES) upgrades[u.id] = clamp(Math.round(g + r.range(-2, 1.5)), 0, 10);
    return { monster: MONSTERS[r.int(0, reachable - 1)].id, jaws: JAWS[r.chance(0.35 + this.skill * 0.4) ? r.int(0, clamp(1 + Math.round(g), 0, JAWS.length - 1)) : 0].id, color: r.pick(this.palette), upgrades };
  }
  openSpot(r) {
    for (let i = 0; i < 25; i++) {
      const a = this.rand() * TAU, d = Math.sqrt(this.rand()) * Math.min(this.ring.r, 4100);
      const x = this.ring.x + Math.cos(a) * d, y = this.ring.y + Math.sin(a) * d;
      if (x > 30 && y > 30 && x < WORLD - 30 && y < WORLD - 30 && !inFloor(this.world, x, y, 14) && this.world.free(x, y, r)) return { x, y };
    }
    return null;
  }
  addZombie(x, y, inside, rise = 0) {
    const roll = this.rand(), a = this.arena;
    const kind = roll < 0.012 ? 'glower' : roll < 0.012 + a.brute && !inside ? 'brute' : roll < 0.012 + a.brute + a.runner ? 'runner' : 'shambler', d = ZOMBIES[kind];
    const z = { kind, x, y, ang: this.rand() * TAU, r: d.r, hp: d.hp, meat: d.meat, inside, seen: !inside, dead: false, by: null, t: this.rand() * 9, look: this.rand.int(0, 5), turnT: this.rand() * 3, go: this.rand() < 0.6, hitT: 0, rise, pull: 0 };
    this.zombies.push(z); return z;
  }
  drop(x, y, kind, fling = 1) {
    const a = this.rand() * TAU, d = fling * this.rand.range(18, 56);
    this.pickups.push({ kind, x: clamp(x + Math.cos(a) * d, 20, WORLD - 20), y: clamp(y + Math.sin(a) * d, 20, WORLD - 20), fx: x, fy: y, age: 0 });
  }
  say(type, data) { this.events.push({ type, ...data }); }

  step(dt) {
    if (this.over) { this.time += dt; this.moveZombies(dt); return; }
    this.time += dt;
    const R = this.ring; R.r = ringRadius(this.time);
    const t = 1 - R.r / 4300; R.x = lerp(WORLD / 2, this.ringEnd.x, t); R.y = lerp(WORLD / 2, this.ringEnd.y, t);

    // The lookup grid can lag a few steps behind: zombies barely move in that time.
    if (this.tick++ % 4 === 0) { this.zgrid.clear(); for (const z of this.zombies) if (!z.dead) this.zgrid.add(z); }
    if (this.adaptive && this.player) this.feelOut(dt);
    for (const m of this.monsters) if (m.alive) this.moveMonster(m, dt);
    for (const m of this.monsters) if (m.alive) this.bumpMonsters(m);
    this.moveZombies(dt);
    this.takePickups(dt);
    this.respawn(dt);
  }

  /* ---------- Monsters ---------- */
  moveMonster(m, dt) {
    if (m.riseT > 0) { m.riseT -= dt; return; }
    if (m.ai) { control(m, this, dt); }
    const inp = m.input;
    for (const b in m.buffs) if (m.buffs[b] > 0) m.buffs[b] -= dt;
    m.slowT -= dt; m.hurtT -= dt; m.snapT -= dt; m.calmT += dt; m.eatT -= dt;
    if (m.load < 1 && m.lungeT <= 0) { m.load = Math.min(1, m.load + dt / m.coolTime()); if (m.load === 1 && m.isPlayer) this.say('loaded', {}); }

    if (inp.bite && m.load >= 1 && m.lungeT <= 0) {
      m.lungeT = LUNGE_TIME; m.lungeDir = inp.aim; m.ang = inp.aim; m.load = 0; m.bitten = false;
      this.say('lunge', { m });
    }
    if (m.lungeT > 0) {
      const v = m.lungeLength() / LUNGE_TIME;
      m.vx = Math.cos(m.lungeDir) * v; m.vy = Math.sin(m.lungeDir) * v; m.ang = m.lungeDir;
    } else {
      const v = m.pace(), len = Math.hypot(inp.x, inp.y), k = len > 1 ? 1 / len : 1;
      m.vx = damp(m.vx, inp.x * k * v, 11, dt); m.vy = damp(m.vy, inp.y * k * v, 11, dt);
      if (len > 0.08) m.ang = turn(m.ang, Math.atan2(inp.y, inp.x), 9 * dt);
      else if (m.isPlayer && !m.ai) m.ang = turn(m.ang, inp.aim, 9 * dt);
    }
    m.x += m.vx * dt; m.y += m.vy * dt;
    const wall = this.pushOut(m);

    if (m.lungeT > 0) {
      m.lungeT -= dt;
      const foe = this.inJaws(m, 0.75);
      if (foe || wall || m.lungeT <= 0) { m.lungeT = 0; m.vx *= 0.25; m.vy *= 0.25; this.snap(m, foe); }
    }
    this.tongues(m, dt);

    // Healing, wounds, and the dark.
    const out = dist(m, this.ring) > this.ring.r;
    m.outside = out;
    if (m.bleedT > 0) { m.bleedT -= dt; this.hurt(m, m.bleed * dt, m.bleedBy, true); if (!m.alive) return; }
    if (out) { this.hurt(m, m.maxHp * ringHurt(this.time) * dt, null, true); if (!m.alive) return; }
    else if (m.calmT > 2.5) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * m.k.regen * dt);
    m.shownR = damp(m.shownR, m.r, 6, dt);
  }
  pushOut(m) {
    let wall = null;
    for (let pass = 0; pass < 2; pass++) this.world.grid.each(m.x - m.r, m.y - m.r, m.x + m.r, m.y + m.r, t => {
      if (t.dead) return;
      const p = nearest(t, m.x, m.y), r = t.kind === 'desk' || t.kind === 'crate' ? m.r * 0.75 : m.r * 0.92;
      if (p.d < r) { m.x += p.nx * (r - p.d); m.y += p.ny * (r - p.d); if (m.lungeT > 0 && Math.cos(m.lungeDir) * p.nx + Math.sin(m.lungeDir) * p.ny < -0.45) wall = t; }
    });
    m.x = clamp(m.x, m.r, WORLD - m.r); m.y = clamp(m.y, m.r, WORLD - m.r);
    return wall;
  }
  bumpMonsters(m) {
    for (const o of this.monsters) {
      if (!o.alive || o.id <= m.id) continue;
      const dx = o.x - m.x, dy = o.y - m.y, min = (m.r + o.r) * 0.82, d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), push = min - d, a = o.r * o.r / (m.r * m.r + o.r * o.r);
      m.x -= dx / d * push * a; m.y -= dy / d * push * a; o.x += dx / d * push * (1 - a); o.y += dy / d * push * (1 - a);
    }
  }
  inJaws(m, cone) {
    let best = null, bd = 1e9;
    for (const o of this.monsters) {
      if (o === m || !o.alive || o.riseT > 0) continue;
      const d = dist(m, o) - o.r; if (d > m.r + m.reach() * 0.62 || d > bd) continue;
      if (Math.abs(wrap(Math.atan2(o.y - m.y, o.x - m.x) - m.ang)) > cone + o.r / Math.max(30, d + o.r) * 0.5) continue;
      bd = d; best = o;
    }
    return best;
  }

  // The jaws close.
  snap(m, foe) {
    m.snapT = 0.28;
    foe = foe || this.inJaws(m, 1);
    let hitAny = false;
    if (foe && !blocked(this.world, m.x, m.y, foe.x, foe.y)) {
      hitAny = true;
      const behind = !foe.spec.shell && Math.abs(wrap(foe.ang - m.ang)) < 0.95;
      const dmg = m.bite() * (behind ? m.k.back : 1) * (m.isPlayer && foe.brain && this.skill < 0.3 ? 1.15 : 1);
      const a = Math.atan2(foe.y - m.y, foe.x - m.x);
      if (foe.spec.ghost && foe.lungeT > 0) this.say('miss', { m, foe });
      else {
        this.say('bite', { m, foe, behind, dmg, x: foe.x - Math.cos(a) * foe.r * 0.6, y: foe.y - Math.sin(a) * foe.r * 0.6, a });
        const kick = 260 * clamp(m.r / foe.r, 0.5, 1.6); foe.vx += Math.cos(a) * kick; foe.vy += Math.sin(a) * kick;
        if (m.jaws.slow) foe.slowT = 2;
        if (m.jaws.bleed) { foe.bleedT = 3; foe.bleed = dmg * m.jaws.bleed / 3; foe.bleedBy = m; }
        if (m.k.leech) m.hp = Math.min(m.maxHp, m.hp + dmg * m.k.leech);
        if (foe.k.thorns) this.hurt(m, dmg * foe.k.thorns, foe, true);
        this.hurt(foe, dmg, m);
        if (!m.alive) return;
      }
    }
    // Everything breakable in front of the jaws.
    const near = [], R = m.r + m.reach();
    this.world.grid.each(m.x - R, m.y - R, m.x + R, m.y + R, t => {
      if (t.dead || near.some(n => n.t === t)) return;
      const p = nearest(t, m.x, m.y);
      if (p.d < R * 0.96 && (p.d < m.r * 0.5 || Math.abs(wrap(Math.atan2(-p.ny, -p.nx) - m.ang)) < 0.95)) near.push({ t, d: p.d });
    });
    near.sort((a, b) => a.d - b.d);
    let clank = null, struck = 0;
    for (const { t } of near) {
      if (struck >= 2 + Math.floor(m.size / 4)) break;
      if (!m.canBreak(t)) { clank = clank || t; continue; }
      struck++; hitAny = true;
      t.hp -= m.bite() * m.k.struct; t.hitT = 0.15;
      if (t.hp <= 0) this.smash(t, m); else this.say('chip', { t, m });
    }
    if (clank && !struck && !foe) { hitAny = true; this.say('clank', { t: clank, m, need: THINGS[clank.kind].size - m.k.wreck }); }
    // Brutes need biting; everything else in range is swallowed.
    this.zgrid.each(m.x - R, m.y - R, m.x + R, m.y + R, z => {
      if (z.dead || z.by || dist(z, m) > R + z.r || Math.abs(wrap(Math.atan2(z.y - m.y, z.x - m.x) - m.ang)) > 1.1) return;
      if (blocked(this.world, m.x, m.y, z.x, z.y)) return;
      z.hp -= m.bite(); z.hitT = 0.15; hitAny = true;
      if (z.hp <= 0) { z.by = m; z.pull = 0; }
      if (z.kind === 'brute') this.say('chew', { m, x: z.x, y: z.y });
    });
    if (!hitAny) this.say('snap', { m });
  }

  // Short tongues reel in the walking dead without any help.
  tongues(m, dt) {
    if (m.eatT > 0) return;
    const R = m.r + 58 * m.k.tongue + m.r * 0.5; let best = null, bd = R;
    this.zgrid.each(m.x - R, m.y - R, m.x + R, m.y + R, z => {
      if (z.dead || z.by || z.rise > 0 || (z.kind === 'brute' && m.size < 7)) return;
      const d = dist(z, m) + Math.abs(wrap(Math.atan2(z.y - m.y, z.x - m.x) - m.ang)) * 16;
      if (d < bd) { bd = d; best = z; }
    });
    if (best && !blocked(this.world, m.x, m.y, best.x, best.y)) { best.by = m; best.pull = 0; m.eatT = Math.max(0.09, 0.32 - 0.02 * m.size); if (m.isPlayer) this.say('grab', { m }); }
    else m.eatT = 0.08;
  }
  feed(m, meat) {
    m.mass += meat * m.k.gut * (m.brain ? m.brain.eat : 1);
    const size = sizeFor(m.mass);
    while (m.size < size) {
      m.size++; m.r = radiusFor(m.size); this.retune(m, 0.12);
      this.say('grow', { m });
      if (MUTATE_AT.includes(m.size)) this.offer(m);
    }
  }
  retune(m, heal = 0) { const share = m.hp / m.maxHp; m.maxHp = m.fullHp(); m.hp = Math.min(m.maxHp, m.maxHp * (share + heal)); }
  offer(m) {
    const open = this.rand.shuffle(MUTATIONS.filter(u => (m.muts[u.id] || 0) < u.max)).slice(0, 3).map(u => u.id);
    if (m.ai) this.mutate(m, open[0]); else { m.offers.push(open); this.say('offer', { m }); }
  }
  mutate(m, id) {
    const u = MUTATIONS.find(v => v.id === id); if (!u) return;
    m.muts[id] = (m.muts[id] || 0) + 1; u.apply(m); this.retune(m);
    if (m.offers.length) m.offers.shift();
    this.say('mutate', { m, id });
  }

  hurt(m, amount, by, quiet) {
    if (!m.alive || this.over) return;
    if (m.buffs.shell > 0 && by) amount *= 0.5;
    if (by && by !== m) { m.lastBy = by; m.lastT = this.time; by.dealt += amount; }
    m.hp -= amount; m.calmT = 0; if (!quiet) m.hurtT = 0.16;
    if (m.hp <= 0) this.kill(m, by || (this.time - m.lastT < 6 ? m.lastBy : null), !by);
  }
  kill(m, by, dark) {
    if (this.alive <= 1) { m.hp = 1; return; }
    m.alive = false; m.hp = 0; m.place = this.alive--; m.diedAt = this.time; m.killer = by; m.dark = dark;
    if (by && !by.alive) by = null;
    this.say('kill', { m, by, dark });
    if (by) {
      by.kills++; this.feed(by, 9 + m.mass * 0.32);
      by.hp = Math.min(by.maxHp, by.hp + by.maxHp * 0.25);
      this.pay(by, 24 + 11 * m.size, m.x, m.y);
    }
    if (this.rand() < 0.4 + 0.06 * m.size) this.drop(m.x, m.y, 'gene');
    this.drop(m.x, m.y, this.rand.pick(['haunch', 'haunch', 'rage', 'rush', 'shell']));
    this.drop(m.x, m.y, 'bones');
    if (this.alive === 1) {
      this.over = true; this.winner = this.monsters.find(o => o.alive); this.winner.place = 1;
      this.say('over', { m: this.winner });
    }
  }
  pay(m, n, x, y) { n = n * m.k.bones; m.bones += n; if (m.isPlayer && n >= 4) this.say('bones', { n: Math.round(n), x, y }); }

  smash(t, m) {
    const d = THINGS[t.kind]; t.dead = true; t.hp = 0; m.wrecked++;
    this.say('smash', { t, m });
    if (d.meat) this.feed(m, d.meat);
    if (d.bones) this.pay(m, d.bones, t.x, t.y);
    if (d.gene) this.drop(t.x, t.y, 'gene', 0.5);
    if (d.drop && this.rand() < d.drop) this.drop(t.x, t.y, this.rand.pick(['haunch', 'rage', 'rush', 'shell', 'bones', 'bones']), 0.6);
  }

  /* ---------- Zombies ---------- */
  // Those near the player move every step; the rest take a triple step every third one.
  moveZombies(step) {
    const w = this.world, eye = this.watch || this.player, phase = this.tick % 3; let gone = false, i = 0;
    for (const z of this.zombies) {
      if (z.dead) { gone = true; continue; }
      let dt = step;
      if (!z.by && !(eye && Math.abs(z.x - eye.x) < 1300 && Math.abs(z.y - eye.y) < 1100)) { if (i++ % 3 !== phase) continue; dt = step * 3; }
      z.hitT -= dt;
      if (z.rise > 0) { z.rise -= dt; continue; }
      if (z.by) {
        const m = z.by; if (!m.alive) { z.by = null; continue; }
        z.pull += dt;
        const mx = m.x + Math.cos(m.ang) * m.r * 0.8, my = m.y + Math.sin(m.ang) * m.r * 0.8, d = Math.hypot(mx - z.x, my - z.y), v = (240 + z.pull * 2400) * dt;
        if (d <= v + 6 || z.pull > 0.6) {
          z.dead = true; gone = true; m.zombies++; m.meals++;
          this.say('eat', { m, z }); this.feed(m, z.meat); this.pay(m, ZOMBIES[z.kind].bones, z.x, z.y);
          if (m.calmT > 1) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.006);
          if (ZOMBIES[z.kind].gene) this.gain(m, 'gene');
        } else { z.x += (mx - z.x) / d * v; z.y += (my - z.y) / d * v; z.ang += dt * 9; }
        continue;
      }
      z.t += dt; z.turnT -= dt;
      const def = ZOMBIES[z.kind];
      if (z.turnT <= 0) {
        z.turnT = 0.5 + this.rand() * 1.8; let near = null, nd = z.kind === 'shambler' ? 190 : 260;
        for (const m of this.monsters) { if (!m.alive) continue; const dx = m.x - z.x, dy = m.y - z.y; if (dx > nd || dx < -nd || dy > nd || dy < -nd) continue; const d = Math.hypot(dx, dy); if (d < nd) { nd = d; near = m; } }
        z.foe = near;
        if (near) { z.go = true; const a = Math.atan2(near.y - z.y, near.x - z.x); z.want = z.kind === 'runner' || z.kind === 'glower' ? a + Math.PI + this.rand.range(-0.5, 0.5) : a + this.rand.range(-0.6, 0.6); if (z.kind !== 'shambler') z.turnT = 0.25; }
        else if (dist(z, this.ring) > this.ring.r - 60) { z.go = true; z.want = Math.atan2(this.ring.y - z.y, this.ring.x - z.x); }
        else { z.go = this.rand() < 0.65; z.want = this.rand() * TAU; }
      }
      if (!z.go) continue;
      z.ang = turn(z.ang, z.want || 0, 4 * dt);
      const v = def.speed * (z.foe || z.kind === 'shambler' ? 1 : 0.4) * dt;
      z.x += Math.cos(z.ang) * v; z.y += Math.sin(z.ang) * v;
      const r = z.r * 0.8;
      w.grid.each(z.x - r, z.y - r, z.x + r, z.y + r, t => {
        if (t.dead) return; const p = nearest(t, z.x, z.y);
        if (p.d < r) { z.x += p.nx * (r - p.d); z.y += p.ny * (r - p.d); if (z.turnT > 0.4) z.turnT = 0.4; }
      });
      z.x = clamp(z.x, 10, WORLD - 10); z.y = clamp(z.y, 10, WORLD - 10);
      if (z.kind === 'brute' && z.foe && z.foe.alive) {
        z.hitCd = (z.hitCd || 0) - dt; const m = z.foe;
        if (dist(z, m) < m.r + z.r + 4 && z.hitCd <= 0) { z.hitCd = 1.1; this.hurt(m, 13 + m.maxHp * 0.02, null); this.say('slap', { m, z }); }
      }
      if (this.time > 40 && dist(z, this.ring) > this.ring.r + 260) { z.dead = true; gone = true; }
    }
    if (gone) this.zombies = this.zombies.filter(z => !z.dead);
  }
  respawn(dt) {
    this.spawnT -= dt; if (this.spawnT > 0) return; this.spawnT = 0.12;
    const area = Math.min(1, (this.ring.r / 2900) ** 2), want = 80 + 540 * area;
    if (this.zombies.length >= want) return;
    const p = this.openSpot(12); if (!p) return;
    if (this.player && this.player.alive && this.ring.r > 700 && dist(p, this.player) < 520) return;
    this.addZombie(p.x, p.y, false, 0.8);
  }

  /* ---------- Pickups ---------- */
  takePickups(dt) {
    let gone = false;
    for (const p of this.pickups) {
      p.age += dt; if (p.age < 0.35) continue;
      for (const m of this.monsters) if (m.alive && m.riseT <= 0 && Math.abs(m.x - p.x) < m.r + 22 && Math.abs(m.y - p.y) < m.r + 22 && dist(m, p) < m.r + 22) {
        p.gone = gone = true; this.gain(m, p.kind); this.say('pickup', { m, kind: p.kind, x: p.x, y: p.y }); break;
      }
    }
    if (gone) this.pickups = this.pickups.filter(p => !p.gone);
  }
  gain(m, kind) {
    if (kind === 'haunch') { m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.35); this.feed(m, 2); }
    else if (kind === 'bones') this.pay(m, 18, m.x, m.y);
    else if (kind === 'gene') { m.genes++; this.say('gene', { m }); }
    else m.buffs[kind] = PICKUPS[kind].time;
  }

  // Adaptive: watch how the player is doing and lean the rivals' judgement a little either way.
  feelOut(dt) {
    this.moodT -= dt; if (this.moodT > 0) return; this.moodT = 1;
    const p = this.player; if (!p.alive) return;
    const others = this.monsters.filter(m => m.alive && !m.isPlayer); if (!others.length) return;
    const ahead = p.size - others.reduce((s, m) => s + m.size, 0) / others.length;
    const aim = clamp(ahead * 0.07 + (p.hp / p.maxHp - 0.65) * 0.2, -0.25, 0.2);
    this.mood = lerp(this.mood, aim, 0.12);
    const b = brainFor(clamp(this.skill + this.mood, 0, 1));
    for (const m of others) { b.hp = m.brain.hp; m.brain = b; }
  }
}
