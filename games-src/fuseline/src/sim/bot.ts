import type { Actor, Game } from './game';
import { clamp, dirFrom, dist2, dist3, lerp, pitchTo, V3, v3, wrap, yawTo } from './math';
import { Nav } from './nav';
import { WEAPONS } from './weapons';

export type Level = 'easy' | 'medium' | 'hard' | 'elite' | 'adaptive';
export type Personality = 'rusher' | 'sniper' | 'lurker' | 'support' | 'anchor';
export const PERSONALITIES: Personality[] = ['rusher', 'sniper', 'lurker', 'support', 'anchor'];
export const skillFor = (l: Level, adapt: number) => ({ easy: 0.05, medium: 0.35, hard: 0.68, elite: 1, adaptive: adapt })[l];

/** One skill number from 0 to 1 drives everything, so Adaptive can slide smoothly between levels. */
export function params(s: number) {
  return {
    react: lerp(0.8, 0.17, Math.pow(s, 0.8)), err: lerp(0.13, 0.022, s), floor: lerp(0.042, 0.0045, Math.pow(s, 0.8)), settle: lerp(1.3, 5.5, s),
    turn: lerp(5, 17, s), maxTurn: lerp(3.2, 13, s), fov: lerp(0.85, 1.25, s), head: lerp(0.04, 0.62, s), recoil: lerp(0.15, 0.93, s), hear: lerp(0.45, 1, s),
    memory: lerp(1.5, 7, s), stop: lerp(0.15, 0.95, s), nade: lerp(0.05, 0.8, s), cover: lerp(0.1, 0.85, s), smart: s, slop: lerp(3.2, 1.15, s),
  };
}
interface Plan { site: 'A' | 'B'; style: 'rush' | 'split' | 'default' | 'fake'; go: number; alert: Record<'A' | 'B', number>; defuser: number }
const plans = new WeakMap<Game, Plan>();
interface Hold { p: V3; look: V3 }
const holdCache = new WeakMap<Nav, Record<'A' | 'B' | 'mid', Hold[]>>();

/** Find good defensive positions: near the site, beside cover, with a view of an entrance. */
function holds(g: Game) {
  let h = holdCache.get(g.nav); if (h) return h; h = { A: [], B: [], mid: [] };
  for (const s of ['A', 'B', 'mid'] as const) {
    const r = s === 'mid' ? null : g.map.sites[s], c = r ? v3((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2) : v3(44, 0, 12);
    for (const e of g.map.entrances[s]) {
      const cand: (Hold & { s: number })[] = [];
      for (let i = 0; i < g.nav.cells.length; i += 3) {
        const q = g.nav.cells[i], p = g.nav.pos(q), d = dist2(p, c), de = dist2(p, e); if (d > 15 || de < 7 || de > 32 || !g.nav.wall[q]) continue;
        if (!g.world.clear(p.x, p.y + 1.6, p.z, e.x, g.nav.h[g.nav.near(e.x, e.z)] + 1.4, e.z)) continue; cand.push({ p, look: { ...e, y: g.nav.h[g.nav.near(e.x, e.z)] }, s: d * 0.3 + Math.abs(de - 16) * 0.4 });
      }
      cand.sort((a, b) => a.s - b.s); const keep: Hold[] = []; for (const k of cand) if (keep.length < 6 && keep.every((x) => dist2(x.p, k.p) > 3.5)) keep.push(k); h[s].push(...keep);
    }
  }
  holdCache.set(g.nav, h); return h;
}
const center = (g: Game, s: 'A' | 'B') => { const r = g.map.sites[s]; return v3((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2); };

export function planRound(g: Game) {
  const r = g.rng, hum = g.human, h = g.habits, tot = h.A + h.B + 4; let pA = 0.5;
  if (hum && hum.team === 1) pA = 0.5 - ((h.A - h.B) / tot) * 0.45; // attack where the player usually is not
  const T = g.actors.filter((a) => a.team === 0 && a.bot), C = g.actors.filter((a) => a.team === 1 && a.bot), smart = T.length ? g.skill(T[0]) : 0.5;
  const site = r.chance(pA) ? 'A' : 'B', style = r.chance(0.3) ? 'rush' : smart > 0.6 && r.chance(0.3) ? 'fake' : r.chance(0.5) ? 'split' : 'default';
  const plan: Plan = { site, style, go: style === 'rush' ? 0 : r.range(4, 14), alert: { A: 0, B: 0 }, defuser: -1 }; plans.set(g, plan);
  r.shuffle(T).forEach((a, i) => {
    const b = a.bot!, routes = g.map.routes[site]; b.route = [...(style === 'rush' ? routes[0] : routes[i % routes.length])]; b.wait = style === 'default' ? r.range(0, 6) : 0;
    if (style === 'fake' && i === 0 && g.bomb.carrier !== a.id) { b.route = [...g.map.routes[site === 'A' ? 'B' : 'A'][0]]; b.wait = 0; } if (b.personality === 'lurker' && g.bomb.carrier !== a.id) { b.route = [...r.pick(g.map.routes[site])]; b.wait = r.range(4, 12); }
  });
  let wA = 0.5; if (hum && hum.team === 0) wA = 0.5 + ((h.A - h.B) / tot) * 0.4 * g.skill(C[0] ?? hum); // defend where the player usually goes
  const H = holds(g), used = new Set<Hold>(); const posts: ('A' | 'B' | 'mid')[] = ['A', 'B', wA >= 0.5 ? 'A' : 'B', r.chance(0.6) ? 'mid' : wA > 0.5 ? 'A' : 'B', wA >= 0.5 ? 'B' : 'A'];
  C.forEach((a, i) => { const s = posts[i % 5], b = a.bot!, free = H[s].filter((x) => !used.has(x)), k = r.pick(free.length ? free : H[s]); if (k) used.add(k); b.post = s; b.hold = k ?? null; b.wait = 0; });
}

export class Brain {
  personality: Personality = 'support'; route: V3[] = []; wait = 0; post: 'A' | 'B' | 'mid' = 'A'; hold: Hold | null = null;
  target: Actor | null = null; visible = false; private vis = new Map<number, number>(); mem = new Map<number, { p: V3; t: number }>();
  private p = params(0.3); private tSee = 0; private tPlan = 0; private amp = 0.1; private ph: number; private aimHead = false; private path: V3[] = []; private goal: V3 | null = null; private repath = 0; private stuck = 0; private jam = 0; private lastP = v3(); private unstick = 0;
  private strafe = 1; private strafeT = 0; private burst = 0; private rest = 0; private look: V3 | null = null; private lookT = 0; private heard: { p: V3; t: number } | null = null; private cover: V3 | null = null; private coverT = 0; private nadeT = 0; private nade: { type: string; yaw: number; pitch: number; t: number } | null = null; private useNow = false; private run = true; private roam: V3 | null = null; private seenAt = 0; private fl = v3(); private e = v3();
  constructor(private g: Game, private a: Actor) { this.ph = a.id * 1.7; this.tSee = (a.id % 6) / 60; this.tPlan = (a.id % 9) / 30; }
  reset() { this.p = params(clamp(this.g.skill(this.a) + this.g.rng.range(-0.06, 0.06), 0, 1)); this.target = null; this.visible = false; this.vis.clear(); this.mem.clear(); this.path = []; this.goal = this.heard = this.cover = this.nade = this.roam = this.look = null; this.nadeT = this.g.rng.range(2, 8); this.burst = 0; this.useNow = false; }
  favourite(): string { const r = this.g.rng, k: Record<Personality, string[]> = { rusher: ['swift', 'hornet', 'breaker', 'vk7'], sniper: ['longbow', 'scout', 'longbow'], lurker: ['vk7', 'aegis', 'swift'], support: ['aegis', 'vk7'], anchor: ['aegis', 'lancer', 'vk7'] }; return r.pick(k[this.personality]); }
  shop() {
    const g = this.g, a = this.a, r = g.rng, s = this.p.smart; if (g.opt.mode !== 'defuse') return;
    const pistol = g.round === 1 || (g.swapped && a.money <= 800);
    if (pistol) { if (r.chance(0.5)) g.buy(a, 'kestrel'); else { g.buy(a, r.pick(['frag', 'flash', 'smoke'])); g.buy(a, 'flash'); } return; }
    if (!a.primary) {
      const f = this.favourite(), c = WEAPONS[f].price;
      if (a.money >= c + 1000) { g.buy(a, f); g.buy(a, 'armor'); }
      else if (a.money >= 3700) { g.buy(a, r.pick(['vk7', 'aegis'])); g.buy(a, 'armor'); }
      else if (a.money >= 2250 && (a.money < 2900 ? r.chance(1.1 - s) : true)) { g.buy(a, r.pick(['swift', 'swift', 'breaker'])); g.buy(a, 'armor'); }
      else if (a.money > 1500 && r.chance(0.35)) g.buy(a, 'hammer');
    } else g.buy(a, 'armor');
    if (a.team === 1 && a.money > 700 && r.chance(0.5)) g.buy(a, 'kit');
    for (const n of r.shuffle(['smoke', 'flash', 'frag', 'fire'])) if (a.money > 900 && r.chance(0.35 + s * 0.6)) g.buy(a, n);
  }

  hear(p: V3, rel: number, src: Actor | null, loud: boolean) {
    const g = this.g; if (rel > this.p.hear || (!loud && g.rng.chance(0.35 * (1 - this.p.smart)))) return; const j = 1 + rel * 5 * (1.3 - this.p.smart);
    this.heard = { p: v3(p.x + g.rng.range(-j, j), p.y, p.z + g.rng.range(-j, j)), t: g.time }; if (src && rel < 0.5) this.vis.set(src.id, Math.max(this.vis.get(src.id) ?? 0, 0.3)); if (loud) this.alert(p);
  }
  private alert(p: V3) { const pl = plans.get(this.g); if (!pl || this.a.team !== 1) return; for (const s of ['A', 'B'] as const) { const c = center(this.g, s); if (dist2(p, c) < 22) pl.alert[s] += 0.35; } }
  hitBy(by: Actor) { const j = 2.5 * (1.2 - this.p.smart); this.mem.set(by.id, { p: v3(by.p.x + this.g.rng.range(-j, j), by.p.y, by.p.z + this.g.rng.range(-j, j)), t: this.g.time }); this.vis.set(by.id, Math.max(this.vis.get(by.id) ?? 0, 0.45)); this.look = { ...this.mem.get(by.id)!.p }; this.lookT = 1.2; }
  mateDied(v: Actor, by: Actor | null) { if (by && dist2(v.p, this.a.p) < 25) this.heard = { p: { ...by.p }, t: this.g.time }; if (by) this.alert(v.p); }
  bombPlanted() { this.goal = null; this.path = []; this.hold = null; this.route = []; }

  private see(dt: number) {
    const g = this.g, a = this.a, e = g.eye(a, this.e), v = dirFrom(a.yaw, a.pitch, this.fl); let best: Actor | null = null, bs = 1e9; const cosF = Math.cos(this.p.fov), old = this.target;
    for (const b of g.actors) {
      if (!b.alive || !g.enemy(a, b)) { this.vis.delete(b.id); continue; }
      const h = b.p.y + (b.duck > 0.5 ? 1.15 : 1.6), dx = b.p.x - e.x, dy = h - e.y, dz = b.p.z - e.z, d = Math.hypot(dx, dy, dz), c = (dx * v.x + dy * v.y + dz * v.z) / (d || 1); let s = this.vis.get(b.id) ?? 0;
      const see = a.blind < 0.4 && c > (b === old ? cosF - 0.25 : cosF) && (g.world.clear(e.x, e.y, e.z, b.p.x, h, b.p.z) || g.world.clear(e.x, e.y, e.z, b.p.x, b.p.y + 0.95, b.p.z)) && !g.smoked(e, b.p);
      if (see) { s = Math.min(1.6, s + (dt / this.p.react) * (c > 0.85 ? 1.15 : 0.65) * (d < 9 ? 1.4 : d > 38 ? 0.65 : 1)); if (s >= 1) { this.mem.set(b.id, { p: { ...b.p }, t: g.time }); this.alert(b.p); const w = d + (b === old ? -8 : 0) - c * 6; if (w < bs) { bs = w; best = b; } for (const m of g.actors) if (m !== a && m.bot && m.alive && m.team === a.team && dist2(m.p, a.p) < 30) { const q = m.bot.mem.get(b.id); if (!q || g.time - q.t > 1) m.bot.mem.set(b.id, { p: { ...b.p }, t: g.time - 0.5 }); } } }
      else s = Math.max(0, s - dt * 1.3);
      this.vis.set(b.id, s);
    }
    if (best && best !== old) { const was = this.mem.get(best.id); this.amp = this.p.err * (was && g.time - was.t < 3 ? 0.7 : 1) * g.rng.range(0.7, 1.4); this.aimHead = g.rng.chance(this.p.head); this.burst = 0; this.rest = 0; this.seenAt = g.time; }
    if (best) this.target = best; this.visible = !!best; if (!best && old && (!old.alive || g.time - (this.mem.get(old.id)?.t ?? -9) > 1.4)) this.target = null;
  }

  private setGoal(p: V3, dt = 0) { if (this.goal && dist2(this.goal, p) < 1 && this.path.length) return; if (this.g.time < this.repath && this.path.length && !dt) return; this.repath = this.g.time + 0.45; this.goal = { ...p }; this.path = dist2(p, this.a.p) < 0.6 ? [] : this.g.nav.path(this.a.p, p) ?? []; }
  /** Called each 0.7 s spent pushing without moving. Sidestepping usually fixes it; if not, step out of whatever we are in, then go somewhere else. */
  private jammed() {
    const g = this.g, a = this.a; this.jam++; if (this.jam === 3 && g.world.overlaps(a.p.x, a.p.y + 0.01, a.p.z, a.r - 0.01, a.h - 0.02)) { const c = g.nav.near(a.p.x, a.p.z); if (c >= 0) { g.nav.pos(c, a.p); a.vel.x = a.vel.z = 0; } }
    if (this.jam >= 5) { this.jam = 0; this.goal = this.roam = this.cover = this.heard = null; if (this.route.length) this.route.shift(); if (this.hold && g.opt.mode === 'defuse' && a.team === 1 && g.bomb.state !== 'planted') this.hold = g.rng.pick(holds(g)[this.post]) ?? null; else this.hold = null; }
  }
  private freshest(max: number): V3 | null { let b: V3 | null = null, t = max; for (const [id, m] of this.mem) { const age = this.g.time - m.t, x = this.g.byId(id); if (!x?.alive) { this.mem.delete(id); continue; } if (age < t) { t = age; b = m.p; } } return b; }

  private decide() {
    const g = this.g, a = this.a, r = g.rng, m = g.opt.mode, b = g.bomb, live = g.phase === 'live'; this.useNow = false; this.run = true;
    if (!live) { this.goal = null; this.path = []; return; }
    const known = this.freshest(this.p.memory), noise = this.heard && g.time - this.heard.t < 5 ? this.heard.p : null; if (!this.visible) this.tryNade(known, noise);
    if (this.cover && g.time < this.coverT) { this.setGoal(this.cover); return; } this.cover = null;
    if (m !== 'defuse') {
      if (m === 'survival' && a.team === 1 && g.human?.alive) { if (dist2(a.p, g.human.p) > 11 && !known) { this.setGoal(g.human.p); return; } }
      if (m === 'survival' && a.team === 0) { let n: Actor | null = null, d = 1e9; for (const x of g.actors) if (x.alive && x.team === 1) { const q = dist2(x.p, a.p); if (q < d) { d = q; n = x; } } if (n) { this.setGoal(known ?? n.p); return; } }
      const hunt = known ?? (noise && dist2(noise, a.p) < 38 && this.personality !== 'anchor' ? noise : null); if (hunt && dist2(hunt, a.p) > 2) { this.roam = null; this.setGoal(hunt); return; }
      if (!this.roam || dist2(this.roam, a.p) < 1.5) this.roam = g.nav.pos(r.pick(g.nav.cells)); this.setGoal(this.roam); return;
    }
    const plan = plans.get(g)!;
    if (a.team === 0) {
      if (b.state === 'dropped') { let near: Actor | null = null, d = 1e9; for (const x of g.actors) if (x.alive && x.bot && x.team === 0) { const q = dist2(x.p, b.p); if (q < d) { d = q; near = x; } } if (near === a || d > 25) { this.setGoal(b.p); return; } }
      if (b.state === 'planted') { this.guard(b.p, 5, 17); return; }
      const c = center(g, plan.site);
      if (b.carrier === a.id) {
        const others = g.alive(0) > 1; if (g.siteAt(a.p) && (!this.visible || r.chance(0.2)) && (!known || dist2(known, a.p) > 14 || !others || g.clock < 25)) { this.useNow = true; this.path = []; return; }
      }
      if (this.route.length && g.clock > 30) { const n = this.route[0]; if (dist2(n, a.p) < 3.5) this.route.shift(); else { const staged = this.route.length === 1 && 105 - g.clock < plan.go && plan.style !== 'rush'; if (this.wait > 0 || staged) { this.wait -= 0.35; this.run = false; if (staged && dist2(n, a.p) < 9) { this.path = []; return; } } this.setGoal(n); return; } }
      if (b.carrier === a.id) { this.setGoal(v3(c.x + ((a.id * 7) % 5) - 2, 0, c.z + ((a.id * 3) % 3) - 1)); return; }
      if (dist2(a.p, c) > 13) { this.setGoal(c); return; } this.guard(c, 3, 14); return;
    }
    // Defenders
    if (b.state === 'planted') {
      const need = g.useTime(a), d = dist2(a.p, b.p); if (b.t < need + d / 5 - 1 && g.alive(0) > 0 && !(d < 2 && a.useT > 0)) { const far = g.map.ctSpawns[a.id % 10].p; if (dist2(b.p, far) > 24) { this.setGoal(far); return; } }
      let near: Actor | null = null, dd = 1e9; for (const x of g.actors) if (x.alive && x.team === 1 && x.bot) { const q = dist2(x.p, b.p) - (x.kit ? 6 : 0) - (x.useT > 0 ? 50 : 0); if (q < dd) { dd = q; near = x; } }
      if (near === a) { if (d < 1.2) { const danger = this.visible || (known && dist2(known, a.p) < 16 && b.t > need + 6 && g.alive(0) > 0); if (!danger) this.useNow = true; this.path = []; } else this.setGoal(b.p); return; }
      this.guard(b.p, 4, 13); return;
    }
    for (const s of ['A', 'B'] as const) plan.alert[s] *= 0.985;
    const hot = plan.alert.A > plan.alert.B ? 'A' : 'B'; if (plan.alert[hot] > 1.2 + (1 - this.p.smart) * 2 && this.post !== hot && (this.personality !== 'anchor' || plan.alert[hot] > 3) && plan.alert[hot] > plan.alert[hot === 'A' ? 'B' : 'A'] * 2) { this.post = hot; const h = holds(g)[hot]; this.hold = h.length ? r.pick(h) : null; }
    if (known && this.personality === 'rusher' && dist2(known, a.p) < 16) { this.setGoal(known); return; }
    if (this.hold) { if (dist2(this.hold.p, a.p) > 0.8) this.setGoal(this.hold.p); else { this.path = []; if (this.lookT <= 0) this.look = this.hold.look; if (r.chance(0.012)) { const h = holds(g)[this.post]; this.hold = r.pick(h); } } }
  }
  private guard(p: V3, min: number, max: number) {
    const g = this.g, a = this.a; if (this.hold && dist2(this.hold.p, p) < max + 2) { if (dist2(this.hold.p, a.p) > 0.8) this.setGoal(this.hold.p); else { this.path = []; if (this.lookT <= 0) this.look = this.hold.look; } return; }
    let best: V3 | null = null, bs = 1e9; for (let i = 0; i < 40; i++) { const q = g.nav.pos(g.nav.near(p.x + g.rng.range(-max, max), p.z + g.rng.range(-max, max))), d = dist2(q, p); if (d < min || d > max || !g.world.clear(q.x, q.y + 1.5, q.z, p.x, p.y + 0.6, p.z)) continue; const s = dist2(q, a.p) * 0.5 - (g.nav.wall[g.nav.idx(q.x, q.z)] ? 6 : 0); if (s < bs) { bs = s; best = q; } }
    const near = [...g.map.entrances.A, ...g.map.entrances.B].filter((e) => dist2(e, p) < 24); this.hold = { p: best ?? { ...p }, look: near.length ? g.rng.pick(near) : p };
  }
  private tryNade(known: V3 | null, noise: V3 | null) {
    const g = this.g, a = this.a, r = g.rng; if (!a.nades.length || g.time < this.nadeT || this.nade || a.useT > 0) return; const plan = plans.get(g); let at: V3 | null = null, type = '';
    const has = (t: string) => a.nades.includes(t), foe = known ?? (noise && this.p.smart > 0.4 ? noise : null), d = foe ? dist2(foe, a.p) : 0;
    if (foe && d > 7 && d < 24 && r.chance(this.p.nade * 0.35)) { type = has('frag') && r.chance(0.6) ? 'frag' : has('flash') ? 'flash' : has('fire') ? 'fire' : ''; at = foe; }
    else if (plan && g.opt.mode === 'defuse' && a.team === 0 && has('smoke') && g.bomb.state === 'carried') { const c = center(g, plan.site), e = g.map.entrances[plan.site][2]; if (dist2(a.p, c) < 26 && dist2(a.p, e) < 26 && r.chance(this.p.nade * 0.4)) { type = 'smoke'; at = e; } }
    else if (plan && a.team === 1 && this.post !== 'mid' && plan.alert[this.post] > 0.8 && r.chance(this.p.nade * 0.2)) { const e = g.map.entrances[this.post][r.int(0, 1)], q = dist2(a.p, e); if (q > 8 && q < 24) { type = has('fire') ? 'fire' : has('smoke') ? 'smoke' : ''; at = e; } }
    if (!type || !at) return; const yaw = yawTo(a.p, at), D = dist2(a.p, at), f = dirFrom(yaw, 0.35), e = g.eye(a), h = g.world.raycast(e.x, e.y, e.z, f.x, f.y, f.z, Math.min(6, D * 0.6)); this.nadeT = g.time + r.range(4, 10); if (h) return;
    let bp = 0.3, bd = 1e9; for (let p = -0.2; p < 0.8; p += 0.04) { const vy = Math.sin(p + 0.1) * 16 + 0.8, vx = Math.cos(p + 0.1) * 16, t = (vy + Math.sqrt(vy * vy + 2 * 13 * 1.6)) / 13, q = Math.abs(vx * t * 1.12 - D); if (q < bd) { bd = q; bp = p; } }
    this.nade = { type, yaw, pitch: bp, t: 0 };
  }
  private findCover(from: V3): V3 | null { const g = this.g, a = this.a, s = g.nav.near(a.p.x, a.p.z); let b: V3 | null = null, bd = 1e9; for (let i = 0; i < 18; i++) { const c = g.nav.near(a.p.x + g.rng.range(-8, 8), a.p.z + g.rng.range(-8, 8)); if (c < 0 || !g.nav.walk(s, c)) continue; const p = g.nav.pos(c), d = dist2(p, a.p); if (d < bd && d > 1 && !g.world.clear(p.x, p.y + 1.5, p.z, from.x, from.y + 1.5, from.z)) { bd = d; b = p; } } return b; }

  update(dt: number) {
    const g = this.g, a = this.a, c = a.cmd, p = this.p, r = g.rng, gun = g.held(a); this.lookT -= dt;
    if ((this.tSee -= dt) <= 0) { this.tSee += 0.1; this.see(0.1); } if ((this.tPlan -= dt) <= 0) { this.tPlan += 0.35; this.decide(); }
    c.fire = c.jump = c.reload = c.ads = c.walk = false; c.crouch = false; c.use = this.useNow; let mx = 0, mz = 0;
    // Weapon choice
    if (!this.nade && a.slot !== 3) { const want = a.primary && (a.primary.ammo > 0 || a.primary.reserve > 0) ? (this.visible && a.primary.ammo === 0 && a.secondary && a.secondary.ammo > 0 && dist2(a.p, this.target!.p) < 18 ? 1 : a.slot === 1 && this.visible && a.primary.ammo === 0 ? 1 : 0) : a.secondary && a.secondary.ammo + a.secondary.reserve > 0 ? 1 : 2; if (want !== a.slot) c.slot = want; }
    let ty = a.yaw, tp = 0, speed = p.turn, engaged = false;
    if (this.nade) {
      const n = this.nade; n.t += dt; if (a.slot !== 3) { if (n.t > 0.05 && !a.nades.includes(n.type)) this.nade = null; else { c.slot = 3; c.nade = n.type; } } ty = n.yaw; tp = n.pitch; speed = 14; c.fire = n.t > 0.55 && n.t < 0.75; if (n.t > 0.9 || this.visible && n.t < 0.3) { this.nade = null; }
    } else if (this.target) {
      const t = this.target, m = this.mem.get(t.id); const q = this.visible ? t.p : m?.p ?? t.p, d = dist3(a.p, q); engaged = this.visible;
      const e = g.eye(a, this.e), hy = q.y + (this.aimHead || !this.visible ? (t.duck > 0.5 ? 1.22 : 1.63) : t.duck > 0.5 ? 0.85 : 1.1), aim = v3(q.x, hy, q.z), mv = Math.hypot(t.vel.x, t.vel.z) / 5.5;
      this.amp += (p.floor * (1 + mv * 0.9 + (a.blind > 0 ? 5 : 0)) - this.amp) * (1 - Math.exp(-dt * p.settle)); const w = g.time + this.ph, ex = this.amp * (Math.sin(w * 2.3) + 0.6 * Math.sin(w * 5.1 + 1)) / 1.2, ey = this.amp * 0.7 * (Math.sin(w * 2.9 + 2) + 0.6 * Math.sin(w * 4.3)) / 1.2;
      const ry = yawTo(e, aim), rp = pitchTo(e, aim); ty = ry + ex - a.punchX * p.recoil; tp = rp + ey - a.punchY * p.recoil; speed = p.turn;
      if (this.visible) {
        const off = Math.hypot(wrap(a.yaw + a.punchX - ry), a.pitch + a.punchY - rp), tol = Math.atan(0.26 / Math.max(1, d)) * p.slop + 0.006; const sniper = gun.w.scope; if (sniper && d > 6) c.ads = true; else if (d > 20 && p.smart > 0.45 && gun.w.cls !== 'knife') c.ads = true;
        this.rest -= dt; if (this.rest <= 0 && off < tol && (!sniper || a.ads > 0.95 || d < 6) && gun.w.cls !== 'knife') { c.fire = true; if (gun.w.auto) { this.burst += dt; const len = d < 10 ? 1.6 : d < 20 ? 0.55 : 0.28; if (this.burst > len) { this.burst = 0; this.rest = lerp(0.12, 0.3, clamp(d / 35, 0, 1)); } } else if (gun.w.cls === 'pistol') this.rest = d > 14 ? 0.24 : 0.12; }
        // Footwork
        if ((this.strafeT -= dt) <= 0) { this.strafeT = r.range(0.35, 0.95); this.strafe = r.chance(0.5) ? 1 : -1; if (r.chance(0.2)) this.strafe = 0; }
        const s = Math.sin(a.yaw), k = Math.cos(a.yaw); const plant = (c.fire || off < tol * 1.6) && r.next() < p.stop + (gun.w.move < 0.03 ? -0.5 : 0) && d > 5; if (!plant || sniper && a.cool > 0.3) { mx = k * this.strafe; mz = -s * this.strafe; } if (gun.w.cls === 'knife' || (gun.w.cls === 'shotgun' && d > 7) || (this.personality === 'rusher' && gun.w.cls === 'smg' && d > 9)) { mx += -s * 1.2; mz += -k * 1.2; if (gun.w.cls === 'knife' && d < 1.8) c.fire = true; }
        if (plant && d > 16 && p.smart > 0.3 && this.ph % 3 < 1.6) c.crouch = true;
        if (!this.cover && (a.hp < 38 || (gun.ammo === 0 && a.slot === 0)) && r.next() < p.cover * dt * 4) { const h = this.findCover(t.p); if (h) { this.cover = h; this.coverT = g.time + 2.6; this.setGoal(h, 1); } }
      }
    } else {
      const noise = this.heard && g.time - this.heard.t < 2.5 ? this.heard.p : null; const k = this.lookT > 0 && this.look ? this.look : noise && (!this.path.length || dist2(noise, a.p) < 16) ? noise : null;
      if (k) { ty = yawTo(a.p, k); tp = clamp(pitchTo(a.p, k), -0.35, 0.35); }
      else if (this.path.length) { let q = this.path[0]; for (const n of this.path) { q = n; if (dist2(n, a.p) > 5) break; } ty = yawTo(a.p, q) + Math.sin(g.time * 0.9 + this.ph) * 0.14; tp = clamp((q.y - a.p.y) * 0.08, -0.2, 0.2); }
      else if (this.look) { ty = yawTo(a.p, this.look) + Math.sin(g.time * 0.6 + this.ph) * 0.12; tp = clamp(pitchTo(a.p, this.look), -0.3, 0.3); }
      speed = p.turn * 0.55; if (gun.ammo < gun.w.mag * 0.45 && gun.reserve > 0 && a.slot < 2) c.reload = true;
    }
    // Follow the path
    if (this.path.length && (!engaged || this.cover)) {
      const n = this.path[0]; if (dist2(n, a.p) < 0.5) this.path.shift(); const d = Math.hypot(n.x - a.p.x, n.z - a.p.z) || 1; mx = (n.x - a.p.x) / d; mz = (n.z - a.p.z) / d; if (!this.run) c.walk = true;
      if (this.personality === 'lurker' && p.smart > 0.4 && g.opt.mode === 'defuse' && a.team === 0 && a.p.z < 34 && g.bomb.state !== 'planted') c.walk = true;
      this.stuck += dt; if (this.stuck > 0.7) { if (dist2(this.lastP, a.p) < 0.35 && g.phase === 'live') { this.jammed(); this.unstick = 0.35; this.strafe = r.chance(0.5) ? 1 : -1; this.path = this.goal ? g.nav.path(a.p, this.goal) ?? [] : []; } else this.jam = 0; this.stuck = 0; this.lastP = { ...a.p }; }
      if (this.unstick > 0) { this.unstick -= dt; const t = mx; mx = mx * 0.3 - mz * this.strafe; mz = mz * 0.3 + t * this.strafe; if (this.unstick < 0.2) c.jump = true; }
    }
    if (c.use) { mx = mz = 0; tp = -0.7; ty = g.bomb.state === 'planted' ? yawTo(a.p, g.bomb.p) : a.yaw; if (this.visible && a.team === 1 && g.bomb.t > g.useTime(a) + 2) c.use = false; else c.fire = false; }
    // Turn like a person: fast at first, easing in, never instant
    const k = 1 - Math.exp(-dt * speed), dy = clamp(wrap(ty - c.yaw) * k, -p.maxTurn * dt, p.maxTurn * dt), dp = clamp((tp - c.pitch) * k, -p.maxTurn * dt, p.maxTurn * dt); c.yaw = wrap(c.yaw + dy); c.pitch = clamp(c.pitch + dp, -1.4, 1.4);
    const s = Math.sin(c.yaw), q = Math.cos(c.yaw); c.f = -s * mx - q * mz; c.r = q * mx - s * mz;
  }
}
