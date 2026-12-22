import { Box, buildMap, GameMap, Spot, Surface } from './map';
import { Body, World } from './collision';
import { Nav } from './nav';
import { clamp, dirFrom, dist2, dist3, lerp, Rng, V3, v3 } from './math';
import { GUN_ORDER, NADE_MAX, Parts, pattern, tuned, Weapon, WEAPONS } from './weapons';
import { Brain, Level, Personality, PERSONALITIES, planRound, skillFor } from './bot';

export type Mode = 'defuse' | 'tdm' | 'gungame' | 'survival' | 'range';
export const T = 0, CT = 1;
export interface Cmd { f: number; r: number; yaw: number; pitch: number; fire: boolean; ads: boolean; jump: boolean; crouch: boolean; walk: boolean; reload: boolean; use: boolean; slot: number; nade: string; drop: boolean }
export const newCmd = (): Cmd => ({ f: 0, r: 0, yaw: 0, pitch: 0, fire: false, ads: false, jump: false, crouch: false, walk: false, reload: false, use: false, slot: -1, nade: '', drop: false });
export interface Gun { id: string; w: Weapon; ammo: number; reserve: number; parts?: Parts; skin?: string; owner?: number }
export interface Actor extends Body { squad: number;
  id: number; name: string; team: number; bot: Brain | null; dummy: boolean; cmd: Cmd; prev: V3; vel: V3; yaw: number; pitch: number;
  hp: number; armor: number; helmet: boolean; kit: boolean; alive: boolean; duck: number; money: number;
  primary: Gun | null; secondary: Gun | null; knife: Gun; nades: string[]; slot: number; last: number; nade: string;
  cool: number; drawT: number; reloadT: number; shots: number; bloom: number; punchX: number; punchY: number; ads: number; held: boolean; pulled: boolean;
  k: number; d: number; a: number; score: number; mvps: number; dmgBy: Map<number, number>; blind: number; blindMax: number; useT: number; respawn: number; stepD: number; airT: number; spawnT: number; lastShot: number;
  shotsFired: number; shotsHit: number; heads: number; damage: number; loss: number; stage: number; diedAt: number; deadFor(g: Game): number; roundK: number; planted: number; defused: number; lastHurt: number;
}
export interface Nade { id: number; type: string; p: V3; prev: V3; v: V3; t: number; owner: number; rest: boolean; pulse: number }
export interface Zone { type: 'smoke' | 'fire'; p: V3; r: number; t: number; life: number; owner: number }
export interface Item { id: number; gun: Gun | null; bomb: boolean; p: V3; vy: number }
export type Ev =
  | { e: 'shot'; who: number; gun: string; from: V3; to: V3; supp: boolean; mat: Surface | 'flesh' | null; n: V3; first: boolean }
  | { e: 'hurt'; who: number; by: number; dmg: number; head: boolean; p: V3; armor: boolean }
  | { e: 'kill'; who: number; by: number; gun: string; head: boolean; wall: boolean; smoke: boolean; assist: number; p: V3 }
  | { e: 'boom'; p: V3; big: boolean; by: number } | { e: 'flash'; p: V3 } | { e: 'smoke'; p: V3 } | { e: 'fire'; p: V3 }
  | { e: 'sound'; s: 'reload' | 'draw' | 'dry' | 'step' | 'jump' | 'land' | 'bounce' | 'throw' | 'pin' | 'plant' | 'defuse' | 'planted' | 'defused' | 'pickup' | 'beep' | 'knife' | 'buy' | 'zoom' | 'decoy'; p: V3; who: number; m?: Surface; v?: number; gun?: string }
  | { e: 'round'; kind: 'freeze' | 'live' | 'end' | 'half' | 'match' | 'wave'; winner: number; why: string; mvp: number }
  | { e: 'spawn'; who: number } | { e: 'stage'; who: number } | { e: 'info'; text: string };

export interface Options { mode: Mode; level: Level; seed?: number; humanTeam?: number; human?: boolean; adapt?: number; roundsToWin?: number; habits?: { A: number; B: number }; primary?: string; secondary?: string; parts?: Record<string, Parts>; perTeam?: number; levels?: [Level, Level]; allies?: number }

const NAMES = ['Vega', 'Kato', 'Rook', 'Nyx', 'Osei', 'Brandt', 'Ilya', 'Sable', 'Marek', 'Juno', 'Cruz', 'Tamsin', 'Dax', 'Ferro', 'Tarn', 'Okoro', 'Lund', 'Pike', 'Zaid', 'Hale', 'Mori', 'Quill', 'Bishop', 'Raze', 'Soren', 'Tala'];
const EYE = 1.62, GRAV = 14, JUMP = 5.6, RUN = 5.5;
export const BOMB_TIME = 40, PLANT = 3.2, DEFUSE = 9, DEFUSE_KIT = 5, ROUND = 105, FREEZE = 5, READY = 4, RESPAWN = 4, BUY_TIME = 20;

const maps = new Map<string, { map: GameMap; world: World; nav: Nav }>();
/** Nobody may start inside a barrier or crate: a player in there can never walk out. Move such a spot to the nearest free floor. */
function clearSpawns(m: { map: GameMap; world: World; nav: Nav }) { for (const l of [m.map.tSpawns, m.map.ctSpawns]) for (const s of l) if (m.world.overlaps(s.p.x, s.p.y + 0.01, s.p.z, 0.36, 1.78)) { const c = m.nav.near(s.p.x, s.p.z); if (c >= 0) m.nav.pos(c, s.p); } }
export function loadMap(id: string) {
  let m = maps.get(id); if (!m) { const map = buildMap(id), world = new World(map); m = { map, world, nav: new Nav(world, map.spawnHint) }; maps.set(id, m); clearSpawns(m); }
  return m;
}
export const surfaceOf = (b: Box | null): Surface => (!b ? 'stone' : b.mat === 'metal' || b.mat === 'container' ? 'metal' : b.mat === 'wood' ? 'wood' : 'stone');

export class Game {
  map: GameMap; world: World; nav: Nav; rng: Rng; actors: Actor[] = []; events: Ev[] = []; nades: Nade[] = []; zones: Zone[] = []; items: Item[] = [];
  time = 0; clock = 0; phase: 'freeze' | 'live' | 'end' | 'over' = 'freeze'; phaseT = 0; round = 0; score = [0, 0]; swapped = false; winner = -1;
  bomb = { state: 'none' as 'none' | 'carried' | 'dropped' | 'planted' | 'defused' | 'done', p: v3(), carrier: -1, t: 0, beep: 0, site: '' as '' | 'A' | 'B', by: -1 };
  human: Actor | null = null; toWin: number; wave = 0; waveLeft = 0; adapt: number; habits: { A: number; B: number }; limit = 40; nextId = 1; ffa: boolean;
  history: { win: number; why: string }[] = []; private seenPlayerSite = false; private plantBonus = false; lastKill = -1;
  constructor(public opt: Options) {
    const m = loadMap(opt.mode === 'range' ? 'range' : 'depot'); this.map = m.map; this.world = m.world; this.nav = m.nav; this.nav.heat.fill(0);
    this.rng = new Rng(opt.seed ?? 1); this.toWin = opt.roundsToWin ?? 7; this.adapt = opt.adapt ?? 0.35; this.habits = opt.habits ?? { A: 0, B: 0 }; this.ffa = opt.mode === 'gungame';
    const names = this.rng.shuffle([...NAMES]), per = opt.perTeam ?? 5, human = opt.human !== false, ht = opt.humanTeam ?? CT;
    const add = (team: number, bot: boolean, dummy = false) => { const a = this.make(bot ? names.pop() ?? 'Bot' : 'You', team, bot, dummy); this.actors.push(a); if (!bot) this.human = a; return a; };
    if (opt.mode === 'range') { add(CT, false); (this.map.targets ?? []).length; for (let i = 0; i < 6; i++) add(T, true, true); }
    else if (opt.mode === 'survival') { if (human) add(CT, false); for (let i = 0; i < (opt.allies ?? 2); i++) add(CT, true); for (let i = 0; i < 8; i++) add(T, true); }
    else if (this.ffa) { if (human) add(100, false); for (let i = human ? 1 : 0; i < 8; i++) add(100 + i, true); }
    else for (const t of [T, CT]) for (let i = 0; i < per; i++) add(t, !(human && t === ht && i === 0));
    const pers: Personality[] = [...PERSONALITIES];
    for (const t of [T, CT]) { this.rng.shuffle(pers); this.actors.filter((a) => a.team === t && a.bot).forEach((a, i) => (a.bot!.personality = pers[i % 5])); }
    if (this.ffa) for (const a of this.actors) if (a.bot) a.bot.personality = this.rng.pick(PERSONALITIES);
    if (opt.mode === 'defuse') this.startRound(); else this.startFree();
  }
  gun(id: string, a?: Actor): Gun { const parts = a && !a.bot ? this.opt.parts?.[id] : undefined, w = tuned(id, parts); return { id, w, ammo: w.mag, reserve: w.reserve, parts, owner: a?.id }; }
  private make(name: string, team: number, bot: boolean, dummy: boolean): Actor {
    const a: Actor = { id: this.nextId++, squad: team, name, team, bot: null, dummy, cmd: newCmd(), p: v3(), prev: v3(), vel: v3(), yaw: 0, pitch: 0, h: 1.8, r: 0.35, ground: true, hp: 100, armor: 0, helmet: false, kit: false, alive: false, duck: 0, money: 800,
      primary: null, secondary: null, knife: null!, nades: [], slot: 1, last: 2, nade: '', cool: 0, drawT: 0, reloadT: 0, shots: 0, bloom: 0, punchX: 0, punchY: 0, ads: 0, held: false, pulled: false, k: 0, d: 0, a: 0, score: 0, mvps: 0, dmgBy: new Map(), blind: 0, blindMax: 1, useT: 0, respawn: 0, stepD: 0, airT: 0, spawnT: 0, lastShot: -9,
      shotsFired: 0, shotsHit: 0, heads: 0, damage: 0, loss: 0, stage: 0, diedAt: -99, deadFor(g) { return g.time - this.diedAt; }, roundK: 0, planted: 0, defused: 0, lastHurt: -9 };
    a.knife = this.gun('talon', a); if (bot && !dummy) a.bot = new Brain(this, a); return a;
  }
  enemy(a: Actor, b: Actor) { return a.team !== b.team; }
  byId(id: number) { return this.actors.find((a) => a.id === id); }
  eye(a: Actor, o = v3()): V3 { o.x = a.p.x; o.y = a.p.y + lerp(EYE, 1.14, a.duck); o.z = a.p.z; return o; }
  held(a: Actor): Gun { return (a.slot === 0 ? a.primary : a.slot === 1 ? a.secondary : null) ?? a.knife; }
  skill(a: Actor): number {
    const o = this.opt; if (o.levels && a.team < 2) return skillFor(o.levels[a.squad], this.adapt);
    if (o.mode === 'survival' && a.team === T) return clamp(skillFor(o.level, this.adapt) * 0.7 + this.wave * 0.045, 0, 1);
    if (this.human && a.team === this.human.team) return clamp(skillFor(o.level, this.adapt), 0.3, 0.7); // team-mates stay useful without stealing the show
    return skillFor(o.level, this.adapt);
  }

  // ---------- Rounds ----------
  private place(a: Actor, s: Spot) { a.p.x = s.p.x; a.p.y = s.p.y; a.p.z = s.p.z; a.prev = { ...a.p }; a.vel = v3(); a.yaw = a.cmd.yaw = s.yaw; a.pitch = a.cmd.pitch = 0; a.h = 1.8; a.duck = 0; a.ground = true; }
  private revive(a: Actor) {
    a.alive = true; a.hp = 100; a.dmgBy.clear(); a.blind = 0; a.useT = 0; a.cool = a.reloadT = 0; a.shots = 0; a.bloom = a.punchX = a.punchY = 0; a.ads = 0; a.held = a.pulled = false; a.spawnT = this.time;
    if (!a.secondary) a.secondary = this.gun('wren', a);
    for (const g of [a.primary, a.secondary]) if (g) { g.ammo = g.w.mag; g.reserve = g.w.reserve; }
    a.slot = a.primary ? 0 : 1; a.last = 1; a.drawT = 0.3; a.bot?.reset(); this.events.push({ e: 'spawn', who: a.id });
  }
  startRound() {
    const half = this.toWin - 1;
    if (this.round === half && !this.swapped) { // switch sides
      this.swapped = true; for (const a of this.actors) { a.team = 1 - a.team; a.money = 800; a.primary = null; a.secondary = null; a.armor = 0; a.helmet = a.kit = false; a.nades = []; a.alive = false; a.loss = 0; }
      this.score.reverse(); this.events.push({ e: 'round', kind: 'half', winner: -1, why: 'Switching sides', mvp: -1 });
    }
    this.round++; this.phase = 'freeze'; this.phaseT = FREEZE; this.clock = ROUND; this.nades = []; this.zones = []; this.items = []; this.plantBonus = false; this.seenPlayerSite = false;
    for (let i = 0; i < this.nav.heat.length; i++) this.nav.heat[i] *= 0.6;
    for (const t of [T, CT]) {
      const sp = this.rng.shuffle([...(t === T ? this.map.tSpawns : this.map.ctSpawns)]);
      this.actors.filter((a) => a.team === t).forEach((a, i) => { if (!a.alive) { a.primary = null; a.secondary = null; a.armor = 0; a.helmet = a.kit = false; a.nades = []; } this.place(a, sp[i]); this.revive(a); a.roundK = 0; });
    }
    const ts = this.actors.filter((a) => a.team === T), carrier = ts.length ? this.rng.pick(ts) : null;
    this.bomb = { state: carrier ? 'carried' : 'none', p: v3(), carrier: carrier?.id ?? -1, t: 0, beep: 0, site: '', by: -1 };
    for (const a of this.actors) a.bot?.shop();
    planRound(this); this.events.push({ e: 'round', kind: 'freeze', winner: -1, why: '', mvp: -1 });
  }
  private startFree() {
    const m = this.opt.mode; this.clock = m === 'range' ? 0 : m === 'survival' ? 0 : 360; this.limit = m === 'tdm' ? 40 : 0; this.round = 1;
    for (const a of this.actors) if (m === 'survival' && a.team === T) a.alive = false; else this.freeSpawn(a);
    // Everyone stands ready for a short countdown; the range starts straight away.
    this.phase = m === 'range' ? 'live' : 'freeze'; this.phaseT = READY;
    this.events.push({ e: 'round', kind: m === 'range' ? 'live' : 'freeze', winner: -1, why: '', mvp: -1 });
  }
  private nextWave() {
    this.wave++; this.waveLeft = 4 + this.wave * 2; this.phase = 'live';
    for (const a of this.actors) if (a.team === CT) { if (!a.alive) this.freeSpawn(a); else { a.hp = Math.min(100, a.hp + 50); a.armor = 100; a.helmet = true; for (const g of [a.primary, a.secondary]) if (g) g.reserve = g.w.reserve; } } else { a.alive = false; a.respawn = this.rng.range(1, 6); }
    this.events.push({ e: 'round', kind: 'wave', winner: -1, why: `Wave ${this.wave}`, mvp: -1 });
  }
  private freeSpawn(a: Actor) {
    const m = this.opt.mode, r = this.rng;
    if (m === 'range') {
      if (a.dummy) this.place(a, { p: v3(r.range(4, 24), 0, r.range(5, 31)), yaw: Math.PI }); else this.place(a, this.map.ctSpawns[0]);
      if (a.dummy && this.world.overlaps(a.p.x, a.p.y + 0.01, a.p.z, 0.4, 1.8)) a.p.x = 14;
    } else {
      let best: V3 | null = null, bs = -1e9;
      for (let i = 0; i < 24; i++) {
        const p = this.nav.pos(r.pick(this.nav.cells)); let s = r.next() * 4;
        if (this.wave < 2 && m === 'survival' && a.team === CT) s -= dist2(p, v3(44, 0, 30)) * 0.5;
        for (const b of this.actors) if (b.alive && b !== a) { const d = dist2(p, b.p); if (this.enemy(a, b)) { s += Math.min(d, 34) * 0.5; if (d < 45 && this.world.clear(p.x, p.y + 1.5, p.z, b.p.x, b.p.y + 1.5, b.p.z)) s -= 30; } else s -= d * 0.12; }
        if (s > bs) { bs = s; best = p; }
      }
      this.place(a, { p: best!, yaw: r.range(-3, 3) }); a.yaw = a.cmd.yaw = this.openYaw(a.p);
    }
    const o = this.opt;
    if (m === 'gungame') { const id = GUN_ORDER[Math.min(a.stage, GUN_ORDER.length - 1)], w = WEAPONS[id]; a.primary = w.cls === 'pistol' || w.cls === 'knife' ? null : this.gun(id, a); a.secondary = w.cls === 'pistol' ? this.gun(id, a) : null; a.nades = []; }
    else if (!a.bot && !a.dummy) { a.primary = a.primary ?? this.gun(o.primary ?? 'vk7', a); a.secondary = a.secondary ?? this.gun(o.secondary ?? 'wren', a); a.nades = ['frag', 'flash', 'smoke', 'fire']; }
    else if (a.bot) { a.primary = this.gun(a.bot.favourite(), a); a.nades = r.chance(0.5) ? ['frag'] : ['flash']; }
    a.armor = 100; a.helmet = !(m === 'survival' && a.team === T && this.wave < 3); const sec = a.secondary; this.revive(a); if (m === 'gungame') { a.secondary = sec; a.armor = 50; a.slot = a.primary ? 0 : sec ? 1 : 2; }
  }
  private openYaw(p: V3) { let best = 0, bd = 0; for (let i = 0; i < 12; i++) { const y = (i / 12) * Math.PI * 2, d = dirFrom(y, 0), h = this.world.raycast(p.x, p.y + 1.5, p.z, d.x, 0, d.z, 50), t = h ? h.t : 50; if (t > bd) { bd = t; best = y; } } return best; }
  private endRound(win: number, why: string) {
    if (this.phase !== 'live') return;
    this.phase = 'end'; this.phaseT = 5; this.score[win]++; this.history.push({ win, why });
    let mvp = -1, bs = -1;
    for (const a of this.actors) {
      const won = a.team === win; let pay = 0;
      if (won) { pay = 3250; a.loss = Math.max(0, a.loss - 1); } else { pay = Math.min(3400, 1400 + a.loss * 500); a.loss = Math.min(4, a.loss + 1); if (a.team === T && this.plantBonus) pay += 800; }
      a.money = Math.min(16000, a.money + pay);
      const s = a.roundK * 10 + (a.id === this.bomb.by && ((win === T && why.startsWith('Bomb')) || (win === CT && why.startsWith('Bomb'))) ? 25 : 0);
      if (won && s > bs) { bs = s; mvp = a.id; }
    }
    const m = this.byId(mvp); if (m) { m.mvps++; m.score += 2; }
    if (this.human && this.opt.level === 'adaptive') this.nudge((this.human.team === win ? 0.03 : -0.045) + (this.human.roundK - 1) * 0.015);
    this.events.push({ e: 'round', kind: 'end', winner: win, why, mvp });
  }
  /** Adaptive difficulty: small steps, so matches drift toward even rather than swinging. */
  nudge(d: number) { this.adapt = clamp(this.adapt + d, 0, 1); }
  private finish(win: number, why: string) { if (this.phase === 'over') return; this.phase = 'over'; this.winner = win; this.events.push({ e: 'round', kind: 'match', winner: win, why, mvp: -1 }); }
  alive(team: number) { let n = 0; for (const a of this.actors) if (a.alive && a.team === team) n++; return n; }
  siteAt(p: V3): 'A' | 'B' | '' { for (const k of ['A', 'B'] as const) { const s = this.map.sites[k]; if (p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1) return k; } return ''; }
  canBuy(a: Actor) {
    const m = this.opt.mode; if (m === 'gungame') return false; if (m !== 'defuse') return true;
    if (!a.alive || !(this.phase === 'freeze' || (this.phase === 'live' && ROUND - this.clock < BUY_TIME))) return false;
    const z = a.team === T ? this.map.tZone : this.map.ctZone; return a.p.x > z.x0 && a.p.x < z.x1 && a.p.z > z.z0 && a.p.z < z.z1;
  }
  buy(a: Actor, id: string): boolean {
    if (!this.canBuy(a)) return false; const free = this.opt.mode !== 'defuse';
    const pay = (n: number) => { if (free) return true; if (a.money < n) return false; a.money -= n; return true; };
    let ok = false;
    if (id === 'armor') ok = (a.armor < 100 || !a.helmet) && pay(a.armor >= 100 ? 350 : 1000); 
    else if (id === 'kit') ok = a.team === CT && !a.kit && pay(400);
    else { const w = WEAPONS[id]; if (!w) return false;
      if (w.cls === 'nade') ok = a.nades.length < 4 && a.nades.filter((n) => n === id).length < NADE_MAX[id] && pay(w.price);
      else { const cur = w.cls === 'pistol' ? a.secondary : a.primary; ok = cur?.id !== id && pay(w.price); } }
    if (!ok) return false;
    if (id === 'armor') { a.armor = 100; a.helmet = true; } else if (id === 'kit') a.kit = true;
    else { const w = WEAPONS[id]; if (w.cls === 'nade') a.nades.push(id); else { const g = this.gun(id, a), sec = w.cls === 'pistol'; if (sec) a.secondary = g; else { if (a.primary && !free) this.dropGun(a, a.primary); a.primary = g; } a.slot = sec ? 1 : 0; a.drawT = g.w.draw; a.reloadT = 0; } }
    this.events.push({ e: 'sound', s: 'buy', p: a.p, who: a.id }); return true;
  }
  private dropGun(a: Actor, gun: Gun) { this.items.push({ id: this.nextId++, gun, bomb: false, p: { x: a.p.x + this.rng.range(-0.4, 0.4), y: a.p.y + 0.8, z: a.p.z + this.rng.range(-0.4, 0.4) }, vy: 1 }); if (this.items.length > 24) this.items.splice(this.items.findIndex((i) => !i.bomb), 1); }

  // ---------- Tick ----------
  tick(dt: number) {
    this.time += dt;
    for (const a of this.actors) { a.prev.x = a.p.x; a.prev.y = a.p.y; a.prev.z = a.p.z; }
    for (const n of this.nades) { n.prev.x = n.p.x; n.prev.y = n.p.y; n.prev.z = n.p.z; }
    if (this.phase === 'over') return;
    const mode = this.opt.mode;
    if (this.phase === 'freeze') { this.phaseT -= dt; if (this.phaseT <= 0) { this.phase = 'live'; for (const a of this.actors) a.spawnT = this.time; this.events.push({ e: 'round', kind: 'live', winner: -1, why: '', mvp: -1 }); if (mode === 'survival') this.nextWave(); } }
    else if (this.phase === 'end') { this.phaseT -= dt; if (this.phaseT <= 0) { if (this.score[0] >= this.toWin || this.score[1] >= this.toWin) { this.finish(this.score[0] >= this.toWin ? 0 : 1, 'Match complete'); return; } this.startRound(); } }
    else if (mode === 'defuse') { if (this.bomb.state !== 'planted') { this.clock -= dt; if (this.clock <= 0) this.endRound(CT, 'Time ran out'); } }
    else if (mode === 'tdm' || mode === 'gungame') { this.clock -= dt; if (this.clock <= 0) { if (mode === 'tdm') this.finish(this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1, 'Time ran out'); else this.finish([...this.actors].sort((a, b) => b.stage - a.stage)[0].team, 'Time ran out'); return; } }
    else this.clock += dt;
    for (const a of this.actors) {
      if (!a.alive) { if (mode !== 'defuse' && this.phase === 'live') this.respawns(a, dt); continue; }
      if (a.dummy) { a.cmd.r = Math.sin(this.time * 0.9 + a.id * 2) * (a.id % 2 ? 0.55 : 0); } else if (a.bot) a.bot.update(dt);
      this.stepActor(a, dt);
    }
    this.separate(); this.stepNades(dt); this.stepItems(dt); this.stepBomb(dt);
    if (mode === 'defuse' && this.phase === 'live') {
      const t = this.alive(T), c = this.alive(CT);
      if (!c && this.actors.some((a) => a.team === CT)) this.endRound(T, 'Defenders eliminated'); else if (!t && this.bomb.state !== 'planted' && this.actors.some((a) => a.team === T)) this.endRound(CT, 'Attackers eliminated');
      if (this.human?.alive && !this.seenPlayerSite) { const s = this.near(this.human.p); if (s) { this.habits[s]++; this.seenPlayerSite = true; } }
    }
  }
  private near(p: V3): 'A' | 'B' | '' { return p.z < 24 && p.x > 62 ? 'A' : p.z < 24 && p.x < 26 ? 'B' : ''; }
  private respawns(a: Actor, dt: number) {
    a.respawn -= dt; if (a.respawn > 0) return;
    if (this.opt.mode === 'survival') {
      if (a.team === CT) return; const up = this.alive(T);
      if (this.waveLeft > up && up < Math.min(8, 3 + this.wave)) this.freeSpawn(a); else a.respawn = 1; return;
    }
    this.freeSpawn(a);
  }

  private stepActor(a: Actor, dt: number) {
    const c = a.cmd, g = this.held(a), frozen = this.phase === 'freeze';
    a.yaw = c.yaw; a.pitch = clamp(c.pitch, -1.53, 1.53);
    a.cool -= dt; a.drawT -= dt; a.blind = Math.max(0, a.blind - dt);
    // Crouch
    const want = c.crouch ? 1 : 0;
    if (want || !this.world.overlaps(a.p.x, a.p.y + 0.01, a.p.z, a.r - 0.02, 1.8)) a.duck = clamp(a.duck + (want ? dt * 7 : -dt * 7), 0, 1);
    a.h = lerp(1.8, 1.32, a.duck);
    // Horizontal movement
    let f = c.f, r = c.r; const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
    const using = a.useT > 0; let sp = RUN * g.w.speed * (c.walk ? 0.5 : 1) * lerp(1, 0.42, a.duck) * lerp(1, g.w.scope ? 0.5 : 0.65, a.ads);
    if (this.time - a.lastHurt < 0.25) sp *= 0.65; if (frozen || using) sp = 0; if (a.dummy) sp = 2.2;
    const s = Math.sin(a.yaw), k = Math.cos(a.yaw), tx = (-s * f + k * r) * sp, tz = (-k * f - s * r) * sp, acc = a.ground ? 1 - Math.exp(-dt * (l > 0.05 ? 11 : 15)) : 1 - Math.exp(-dt * 1.6);
    a.vel.x += (tx - a.vel.x) * acc; a.vel.z += (tz - a.vel.z) * acc;
    if (c.jump && a.ground && !frozen && !using && a.duck < 0.6) { a.vel.y = JUMP; a.ground = false; this.sound('jump', a, 8); }
    const air = !a.ground; if (air) { a.vel.y -= GRAV * dt; a.airT += dt; } else a.vel.y = 0;
    const vy = a.vel.y; if (this.world.move(a, a.vel.x * dt, a.vel.y * dt, a.vel.z * dt)) a.vel.y = 0;
    if (a.ground) { if (a.airT > 0.25) { this.sound('land', a, 12); if (vy < -9) this.hurt(a, null, (-vy - 9) * 11, 'fall', false, false, false); } a.airT = 0; }
    // Footsteps: walking and crouching are silent
    const v = Math.hypot(a.vel.x, a.vel.z);
    if (a.ground && v > 3.1) { a.stepD += v * dt; if (a.stepD > 2.1) { a.stepD = 0; this.sound('step', a, 17); } }
    // Recoil returns to rest
    const idle = this.time - a.lastShot; const rec = 1 - Math.exp(-dt * (idle > 60 / g.w.rpm * 1.4 ? 11 : 0.6));
    a.punchX -= a.punchX * rec; a.punchY -= a.punchY * rec; if (idle > 60 / g.w.rpm * 1.4) a.shots = Math.max(0, a.shots - dt * 14); a.bloom = Math.max(0, a.bloom - dt * 0.05);
    // Weapon switching
    if (c.slot >= 0 && c.slot !== a.slot) this.swap(a, c.slot, c.nade); else if (c.slot === 3 && c.nade && c.nade !== a.nade) this.swap(a, 3, c.nade);
    c.slot = -1;
    if (c.drop && a.slot === 0 && a.primary) { this.dropGun(a, a.primary); a.primary = null; this.swap(a, a.secondary ? 1 : 2, ''); } c.drop = false;
    // Aim down sights
    const canAds = c.ads && a.drawT <= 0 && a.reloadT <= 0 && a.slot < 2 && !using; a.ads = clamp(a.ads + (canAds ? dt * (g.w.scope ? 4 : 6.5) : -dt * 8), 0, 1);
    // Reload
    if (a.reloadT > 0) { a.reloadT -= dt; if (a.reloadT <= 0) { const n = Math.min(g.w.mag - g.ammo, g.reserve); g.ammo += n; if (this.opt.mode === 'defuse' || this.opt.mode === 'survival') g.reserve -= n; } }
    else if (a.slot < 2 && g.w.cls !== 'knife' && a.drawT <= 0 && !using && g.reserve > 0 && ((c.reload && g.ammo < g.w.mag) || (g.ammo === 0 && !c.fire))) { a.reloadT = g.w.reload; this.sound('reload', a, 11, g.id); }
    if (this.phase !== 'freeze' && !using) this.trigger(a, g, c, dt); if (using) a.held = c.fire;
    this.interact(a, c, dt, l);
  }
  swap(a: Actor, slot: number, nade: string) {
    if (slot === 0 && !a.primary) return; if (slot === 1 && !a.secondary) return;
    if (slot === 3) { const n = nade && a.nades.includes(nade) ? nade : a.nades[0]; if (!n) return; a.nade = n; }
    if (slot !== 3 && a.slot !== 3) a.last = a.slot; a.slot = slot; a.reloadT = 0; a.pulled = false; a.ads = 0; a.shots = 0; a.drawT = slot === 3 ? 0.35 : this.held(a).w.draw; this.sound('draw', a, 6);
  }
  private sound(s: Extract<Ev, { e: 'sound' }>['s'], a: Actor, radius: number, gun?: string) {
    const h = s === 'step' || s === 'land' ? this.world.raycast(a.p.x, a.p.y + 0.3, a.p.z, 0, -1, 0, 1) : null;
    this.events.push({ e: 'sound', s, p: { ...a.p }, who: a.id, m: surfaceOf(h ? h.box : null), gun }); this.noise(a, a.p, radius);
  }
  /** Let bots hear something. */
  noise(src: Actor | null, p: V3, radius: number, loud = false) { for (const b of this.actors) if (b.bot && b.alive && b !== src && (!src || this.enemy(src, b))) { const d = dist3(b.p, p); if (d < radius) b.bot.hear(p, d / radius, src, loud); } }

  spread(a: Actor, g: Gun): number {
    const w = g.w, v = Math.hypot(a.vel.x, a.vel.z) / RUN; let s = lerp(w.spread, w.spread * w.adsSpread, a.ads > 0.9 ? 1 : 0) * lerp(1, 0.72, a.duck);
    const m = Math.max(0, v - 0.3) / 0.7; s += w.move * m * m * (a.ads > 0.9 ? 0.8 : 1); if (!a.ground) s += 0.07 + w.move; return s + a.bloom;
  }
  private trigger(a: Actor, g: Gun, c: Cmd, _dt: number) {
    const press = c.fire && !a.held; a.held = c.fire;
    if (a.slot === 3) {
      if (press && a.drawT <= 0) { a.pulled = true; this.sound('pin', a, 5); }
      if (a.pulled && !c.fire) { a.pulled = false; this.throwNade(a, a.nade, c.ads ? 8 : 16); } return;
    }
    if (a.drawT > 0 || a.cool > 0 || !c.fire || (!g.w.auto && !press && !(a.bot && a.cool < -0.12)) ) return;
    if (g.w.cls === 'knife') { a.cool = 60 / g.w.rpm; this.sound('knife', a, 6); this.stab(a, g); return; }
    if (a.reloadT > 0) { if (g.ammo > 0 && press) a.reloadT = 0; else return; }
    if (g.ammo <= 0) { if (press) this.sound('dry', a, 3); return; }
    g.ammo--; a.cool = 60 / g.w.rpm; a.lastShot = this.time; a.shotsFired++;
    const e = this.eye(a), sp = this.spread(a, g), supp = g.parts?.muzzle === 'supp'; let hit = false;
    for (let i = 0; i < g.w.pellets; i++) {
      const q = Math.sqrt(this.rng.next()) * sp, t = this.rng.next() * 6.283;
      hit = this.bullet(a, g, e, dirFrom(a.yaw + a.punchX + Math.cos(t) * q, a.pitch + a.punchY + Math.sin(t) * q), supp, i === 0) || hit;
    }
    if (hit) a.shotsHit++;
    // Recoil follows a fixed pattern so players can learn it
    const P = pattern(g.id), i = Math.min(P.length - 2, Math.floor(a.shots)), duck = lerp(1, 0.8, a.duck) * lerp(1, 0.88, a.ads);
    a.punchX += (P[i + 1][0] - P[i][0]) * g.w.side * duck + this.rng.range(-0.1, 0.1) * g.w.side; a.punchY += (P[i + 1][1] - P[i][1]) * g.w.kick * duck; a.shots++; a.bloom = Math.min(0.012, a.bloom + g.w.spread * 0.12);
    this.noise(a, a.p, g.w.loud, true);
  }

  /** Ray against a character. Returns distance and zone, or null. */
  rayActor(b: Actor, o: V3, d: V3, max: number): { t: number; zone: 'head' | 'body' | 'legs' } | null {
    const lx = b.p.x - o.x, lz = b.p.z - o.z, near = lx * d.x + (b.p.y + 0.9 - o.y) * d.y + lz * d.z; if (near < -1 || near > max + 1) return null;
    const cx = lx - d.x * near, cz = lz - d.z * near; if (cx * cx + cz * cz > 1.6) return null;
    const s = lerp(1, 0.74, b.duck), fx = -Math.sin(b.yaw) * 0.07, fz = -Math.cos(b.yaw) * 0.07; let best: ReturnType<Game['rayActor']> = null;
    const sphere = (x: number, y: number, z: number, r: number, zone: 'head' | 'body' | 'legs') => { const a = x - o.x, e = y - o.y, f = z - o.z, t = a * d.x + e * d.y + f * d.z, q = a * a + e * e + f * f - t * t; if (q > r * r) return; const h = t - Math.sqrt(r * r - q); if (h > 0 && h < max && (!best || h < best.t)) best = { t: h, zone }; };
    sphere(b.p.x + fx, b.p.y + 1.63 * s, b.p.z + fz, 0.145, 'head');
    for (const y of [1.36, 1.18, 1.0]) sphere(b.p.x, b.p.y + y * s, b.p.z, 0.235, 'body');
    for (const y of [0.78, 0.55, 0.32, 0.12]) sphere(b.p.x, b.p.y + y * s, b.p.z, 0.17, 'legs');
    return best;
  }
  private bullet(a: Actor, g: Gun, o0: V3, d: V3, supp: boolean, first: boolean): boolean {
    let o = { ...o0 }, left = 120, power = 1, pen = g.w.pen, wall = false, got = false, ignore: Box | null = null, travelled = 0; const passed = new Set<number>([a.id]);
    for (let step = 0; step < 4; step++) {
      const h = this.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, left, ignore); let max = h ? h.t : left; const box = h?.box ?? null, n = h ? v3(h.nx, h.ny, h.nz) : v3();
      let vic: Actor | null = null, vz: 'head' | 'body' | 'legs' = 'body';
      for (const b of this.actors) if (b.alive && this.enemy(a, b) && !passed.has(b.id)) { const r = this.rayActor(b, o, d, max); if (r) { max = r.t; vic = b; vz = r.zone; } }
      const to = v3(o.x + d.x * max, o.y + d.y * max, o.z + d.z * max); travelled += max;
      this.events.push({ e: 'shot', who: a.id, gun: g.id, from: { ...o }, to, supp, mat: vic ? 'flesh' : box ? surfaceOf(box) : null, n: vic ? v3(-d.x, -d.y, -d.z) : n, first: first && step === 0 });
      if (vic) {
        const smoke = this.zones.some((z) => z.type === 'smoke' && segSphere(o0, to, z.p, z.r)); let dmg = g.w.dmg * power * Math.pow(g.w.falloff, travelled / 10);
        dmg *= vz === 'head' ? g.w.head : vz === 'legs' ? 0.75 : 1; this.hurt(vic, a, dmg, g.id, vz === 'head', wall, smoke, g.w.armor, to); got = true;
        if (vz === 'head') a.heads++; passed.add(vic.id); power *= 0.5; if (g.w.pen < 1) break; o = { ...to }; left -= max; ignore = null; continue;
      }
      if (!box || !box.pen || pen <= 0) break;
      // Thin cover: come out of the far side with less power
      const ex = d.x > 0 ? (box.x1 - to.x) / d.x : d.x < 0 ? (box.x0 - to.x) / d.x : 1e9, ey = d.y > 0 ? (box.y1 - to.y) / d.y : d.y < 0 ? (box.y0 - to.y) / d.y : 1e9, ez = d.z > 0 ? (box.z1 - to.z) / d.z : d.z < 0 ? (box.z0 - to.z) / d.z : 1e9, th = Math.min(ex, ey, ez), cost = th * (box.mat === 'wood' ? 0.45 : 1);
      if (cost > pen) break; pen -= cost; power *= 1 - 0.5 * clamp(cost / g.w.pen, 0.15, 1); wall = true; o = v3(to.x + d.x * (th + 0.01), to.y + d.y * (th + 0.01), to.z + d.z * (th + 0.01)); left -= max + th; travelled += th; ignore = box; if (left <= 0) break;
    }
    return got;
  }
  private stab(a: Actor, g: Gun) {
    const e = this.eye(a), d = dirFrom(a.yaw, a.pitch); let v: Actor | null = null, bd = 1.9;
    for (const b of this.actors) if (b.alive && this.enemy(a, b)) { const x = b.p.x - e.x, z = b.p.z - e.z, l = Math.hypot(x, z); if (l < bd && Math.abs(b.p.y - a.p.y) < 1.4 && (x * d.x + z * d.z) / (l || 1) > 0.75 && this.world.clear(e.x, e.y, e.z, b.p.x, b.p.y + 1.2, b.p.z)) { bd = l; v = b; } }
    if (!v) return; const bk = dirFrom(v.yaw, 0), back = bk.x * d.x + bk.z * d.z > 0.4; this.hurt(v, a, back ? 180 : g.w.dmg, g.id, false, false, false, g.w.armor, v3(v.p.x, v.p.y + 1.2, v.p.z));
  }
  hurt(v: Actor, by: Actor | null, dmg: number, gun: string, head: boolean, wall: boolean, smoke: boolean, armor = 1, p?: V3) {
    if (!v.alive || (this.opt.mode !== 'defuse' && !v.dummy && this.time - v.spawnT < 1.2) || this.phase === 'over') return;
    const covered = v.armor > 0 && gun !== 'fall' && gun !== 'fire' && (!head || v.helmet);
    if (covered) { const t = dmg * armor; v.armor = Math.max(0, v.armor - (dmg - t) * 0.5); dmg = t; }
    dmg = Math.max(1, Math.round(dmg)); const real = Math.min(v.hp, dmg); v.hp -= dmg; v.lastHurt = this.time; if (v.pulled && v.hp <= 0) v.pulled = false;
    if (by) { v.dmgBy.set(by.id, (v.dmgBy.get(by.id) ?? 0) + real); by.damage += real; }
    this.events.push({ e: 'hurt', who: v.id, by: by?.id ?? -1, dmg: real, head, p: p ?? v3(v.p.x, v.p.y + 1.2, v.p.z), armor: covered });
    if (by) v.bot?.hitBy(by); if (v.hp <= 0) this.die(v, by, gun, head, wall, smoke);
  }
  private die(v: Actor, by: Actor | null, gun: string, head: boolean, wall: boolean, smoke: boolean) {
    v.alive = false; v.diedAt = this.time; v.hp = 0; v.d++; v.respawn = v.dummy ? 1.5 : RESPAWN; v.useT = 0; let assist = -1, bd = 39; const mode = this.opt.mode;
    for (const [id, d] of v.dmgBy) if (id !== by?.id && d > bd) { bd = d; assist = id; }
    const as = this.byId(assist); if (as) { as.a++; as.score++; }
    if (by && by !== v) {
      by.k++; by.roundK++; by.score += 2; if (mode === 'defuse') by.money = Math.min(16000, by.money + (WEAPONS[gun]?.kill ?? 300)); this.lastKill = by.id;
      if (mode === 'tdm') { this.score[by.team]++; if (this.score[by.team] >= this.limit) this.finish(by.team, 'Score limit reached'); }
      if (mode === 'gungame') { if (WEAPONS[gun]?.cls === 'knife' && GUN_ORDER[by.stage] !== 'talon') v.stage = Math.max(0, v.stage - 1); if (by.stage >= GUN_ORDER.length - 1) this.finish(by.team, 'Finished the weapon ladder'); else { by.stage++; const id = GUN_ORDER[by.stage], w = WEAPONS[id]; by.primary = w.cls === 'pistol' || w.cls === 'knife' ? null : this.gun(id, by); by.secondary = w.cls === 'pistol' ? this.gun(id, by) : null; by.slot = by.primary ? 0 : by.secondary ? 1 : 2; by.drawT = 0.5; by.reloadT = 0; this.events.push({ e: 'stage', who: by.id }); } }
      if (this.human && this.opt.level === 'adaptive') { if (by === this.human) this.nudge(mode === 'defuse' ? 0.012 : 0.02); else if (v === this.human) this.nudge(mode === 'defuse' ? -0.018 : -0.025); }
    }
    if (mode === 'defuse') { if (v.primary) this.dropGun(v, v.primary); v.primary = null; if (v.bot) this.nav.addHeat(v.p, 1.2); if (this.bomb.carrier === v.id) this.dropBomb(v); }
    if (mode === 'survival') { if (v.team === T) this.waveLeft--; if (v === this.human || (!this.human && !this.alive(CT))) this.finish(T, `Survived to wave ${this.wave}`); else if (this.waveLeft <= 0) { this.score[1] = this.wave; this.nextWave(); } }
    this.events.push({ e: 'kill', who: v.id, by: by?.id ?? -1, gun, head, wall, smoke, assist, p: { ...v.p } });
    for (const b of this.actors) if (b.bot && b.alive && b.team === v.team) b.bot.mateDied(v, by);
  }

  // ---------- Bomb ----------
  private dropBomb(a: Actor) { this.bomb.state = 'dropped'; this.bomb.carrier = -1; this.items.push({ id: this.nextId++, gun: null, bomb: true, p: { x: a.p.x, y: a.p.y + 0.6, z: a.p.z }, vy: 0 }); this.bomb.p = { ...a.p }; }
  needUse(a: Actor): '' | 'plant' | 'defuse' | 'pickup' {
    const b = this.bomb; if (!a.alive || this.phase !== 'live') return '';
    if (b.carrier === a.id && this.siteAt(a.p) && a.ground) return 'plant';
    if (a.team === CT && b.state === 'planted' && dist3(a.p, b.p) < 1.5) return 'defuse';
    if (this.opt.mode === 'defuse' && this.items.some((i) => i.gun && dist2(i.p, a.p) < 1.6 && Math.abs(i.p.y - a.p.y) < 1.2)) return 'pickup'; return '';
  }
  useTime(a: Actor) { return a.team === T ? PLANT : a.kit ? DEFUSE_KIT : DEFUSE; }
  private interact(a: Actor, c: Cmd, dt: number, moving: number) {
    const w = c.use ? this.needUse(a) : '';
    if (w === 'plant' || w === 'defuse') {
      if (!a.useT) { if (moving > 0.3 || !a.ground) return; this.sound(w === 'plant' ? 'plant' : 'defuse', a, 14); } a.useT += dt;
      if (a.useT >= this.useTime(a)) {
        a.useT = 0; const b = this.bomb; b.by = a.id;
        if (w === 'plant') { b.state = 'planted'; b.site = this.siteAt(a.p); const d = dirFrom(a.yaw, 0); b.p = v3(a.p.x + d.x * 0.4, a.p.y, a.p.z + d.z * 0.4); b.carrier = -1; b.t = BOMB_TIME; b.beep = 0; a.money = Math.min(16000, a.money + 300); a.planted++; a.score += 2; this.plantBonus = true; this.events.push({ e: 'sound', s: 'planted', p: b.p, who: a.id }); for (const x of this.actors) x.bot?.bombPlanted(); }
        else { b.state = 'defused'; a.money = Math.min(16000, a.money + 300); a.defused++; a.score += 3; this.events.push({ e: 'sound', s: 'defused', p: b.p, who: a.id }); this.endRound(CT, 'Bomb defused'); }
      }
      return;
    }
    a.useT = 0;
    if (w === 'pickup' && !a.bot) { c.use = false; const i = this.items.findIndex((x) => x.gun && dist2(x.p, a.p) < 1.6 && Math.abs(x.p.y - a.p.y) < 1.2); if (i >= 0) this.take(a, i, true); }
  }
  private take(a: Actor, i: number, swap: boolean) { const it = this.items[i]; if (!it.gun) return; if (a.primary) { if (!swap) return; this.dropGun(a, a.primary); } a.primary = it.gun; this.items.splice(this.items.indexOf(it), 1); a.slot = 0; a.drawT = it.gun.w.draw; a.reloadT = 0; this.events.push({ e: 'sound', s: 'pickup', p: a.p, who: a.id }); }
  private stepItems(dt: number) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i]; const y = this.world.ground(it.p.x, it.p.z, 0.05, it.p.y + 0.05); if (it.p.y > y + 0.03) { it.vy -= 14 * dt; it.p.y = Math.max(y + 0.03, it.p.y + it.vy * dt); }
      for (const a of this.actors) if (a.alive && dist2(a.p, it.p) < 1 && Math.abs(a.p.y - it.p.y) < 1.2) {
        if (it.bomb) { if (a.team === T && this.phase === 'live') { this.bomb.state = 'carried'; this.bomb.carrier = a.id; this.items.splice(i, 1); this.events.push({ e: 'sound', s: 'pickup', p: a.p, who: a.id }); break; } }
        else if (!a.primary && (a.bot || a.slot !== 3) && this.opt.mode === 'defuse') { this.take(a, i, false); break; }
      }
    }
  }
  private stepBomb(dt: number) {
    const b = this.bomb; if (b.state !== 'planted') return; b.t -= dt; b.beep -= dt;
    if (b.beep <= 0) { b.beep = clamp(0.1 + (b.t / BOMB_TIME) * 0.95, 0.12, 1); this.events.push({ e: 'sound', s: 'beep', p: b.p, who: -1, v: 1 - b.t / BOMB_TIME }); }
    if (b.t <= 0) { b.state = 'done'; this.endRound(T, 'Bomb detonated'); this.events.push({ e: 'boom', p: { ...b.p }, big: true, by: b.by }); const by = this.byId(b.by) ?? null; for (const a of this.actors) { const d = dist3(a.p, b.p); if (a.alive && d < 24) this.hurt(a, null, 480 * Math.pow(1 - d / 24, 1.6), 'bomb', false, false, false); } void by; }
  }

  // ---------- Grenades ----------
  throwNade(a: Actor, type: string, speed: number) {
    const i = a.nades.indexOf(type); if (i < 0) return; a.nades.splice(i, 1); const e = this.eye(a), d = dirFrom(a.yaw, a.pitch + 0.1);
    this.nades.push({ id: this.nextId++, type, p: v3(e.x + d.x * 0.3, e.y + d.y * 0.3, e.z + d.z * 0.3), prev: { ...e }, v: v3(d.x * speed + a.vel.x * 0.4, d.y * speed + 0.8, d.z * speed + a.vel.z * 0.4), t: type === 'flash' ? 1.5 : type === 'frag' ? 1.8 : 6, owner: a.id, rest: false, pulse: 0 });
    this.sound('throw', a, 6); a.last = a.primary ? 0 : 1; if (this.opt.mode === 'range') a.nades.push(type); this.swap(a, a.last, '');
  }
  private stepNades(dt: number) {
    for (let i = this.nades.length - 1; i >= 0; i--) {
      const n = this.nades[i]; n.t -= dt;
      if (!n.rest) {
        n.v.y -= 13 * dt; let l = Math.hypot(n.v.x, n.v.y, n.v.z), left = l * dt;
        for (let k = 0; k < 3 && left > 1e-4 && l > 1e-4; k++) {
          const dx = n.v.x / l, dy = n.v.y / l, dz = n.v.z / l, h = this.world.raycast(n.p.x, n.p.y, n.p.z, dx, dy, dz, left + 0.06);
          if (!h || h.t > left + 0.05) { n.p.x += dx * left; n.p.y += dy * left; n.p.z += dz * left; break; }
          const m = Math.max(0, h.t - 0.06); n.p.x += dx * m; n.p.y += dy * m; n.p.z += dz * m; left -= m; const dot = n.v.x * h.nx + n.v.y * h.ny + n.v.z * h.nz;
          n.v.x = (n.v.x - 1.5 * dot * h.nx) * 0.72; n.v.y = (n.v.y - 1.45 * dot * h.ny) * 0.72; n.v.z = (n.v.z - 1.5 * dot * h.nz) * 0.72; l = Math.hypot(n.v.x, n.v.y, n.v.z);
          if (l > 1.4) this.events.push({ e: 'sound', s: 'bounce', p: { ...n.p }, who: n.owner });
          if (h.ny > 0.5) { if (n.type === 'fire') { n.t = 0; break; } if (l < 1.3) { n.rest = true; if (n.type === 'smoke') n.t = 0.15; if (n.type === 'decoy') n.t = 9; break; } }
        }
      } else if (n.type === 'decoy' && (n.pulse -= dt) <= 0) { n.pulse = this.rng.range(0.12, 1.3); this.events.push({ e: 'sound', s: 'decoy', p: { ...n.p }, who: n.owner }); this.noise(this.byId(n.owner) ?? null, n.p, 45, true); }
      if (n.t <= 0) { this.nades.splice(i, 1); this.burst(n); }
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]; z.t += dt; if (z.t > z.life) { this.zones.splice(i, 1); continue; }
      if (z.type === 'smoke') z.r = 3.5 * clamp(z.t * 1.6, 0.2, 1) * clamp((z.life - z.t) / 2, 0, 1);
      else { if (this.zones.some((s) => s.type === 'smoke' && dist2(s.p, z.p) < s.r)) { z.t = z.life; continue; } const k = Math.floor(z.t * 5) !== Math.floor((z.t - dt) * 5); if (k) for (const a of this.actors) if (a.alive && dist2(a.p, z.p) < z.r && Math.abs(a.p.y - z.p.y) < 1.5) { const o = this.byId(z.owner); if (!o || o === a || this.enemy(o, a)) this.hurt(a, o === a ? null : o ?? null, 7, 'fire', false, false, false); } }
    }
  }
  private burst(n: Nade) {
    const o = this.byId(n.owner) ?? null, y = this.world.ground(n.p.x, n.p.z, 0.05, n.p.y + 0.1), p = v3(n.p.x, Math.max(y, n.p.y - 1.5), n.p.z);
    if (n.type === 'frag') {
      this.events.push({ e: 'boom', p: { ...n.p }, big: false, by: n.owner }); this.noise(o, n.p, 50, true);
      for (const a of this.actors) if (a.alive) { const d = dist3(v3(a.p.x, a.p.y + 0.9, a.p.z), n.p); if (d < 7.5 && (a === o || !o || this.enemy(a, o)) && this.world.clear(n.p.x, n.p.y + 0.15, n.p.z, a.p.x, a.p.y + 1, a.p.z)) this.hurt(a, a === o ? null : o, 108 * Math.pow(1 - d / 7.5, 1.1), 'frag', false, false, false, 0.6); }
    } else if (n.type === 'flash') {
      this.events.push({ e: 'flash', p: { ...n.p } }); this.noise(o, n.p, 30);
      for (const a of this.actors) if (a.alive && !a.dummy) { const e = this.eye(a), d = dist3(e, n.p); if (d > 32 || !this.world.clear(n.p.x, n.p.y + 0.1, n.p.z, e.x, e.y, e.z) || this.smoked(e, n.p)) continue; const v = dirFrom(a.yaw, a.pitch), c = ((n.p.x - e.x) * v.x + (n.p.y - e.y) * v.y + (n.p.z - e.z) * v.z) / (d || 1); let t = (c > 0.5 ? 3.2 : c > 0 ? 1.8 : 0.5) * clamp(1.25 - d / 32, 0.15, 1); if (o && a !== o && !this.enemy(a, o)) t *= 0.4; if (t > a.blind) { a.blind = t; a.blindMax = t; } }
    } else if (n.type === 'smoke') { this.zones.push({ type: 'smoke', p, r: 0.5, t: 0, life: 15, owner: n.owner }); this.events.push({ e: 'smoke', p }); }
    else if (n.type === 'fire') { this.zones.push({ type: 'fire', p, r: 2.9, t: 0, life: 7, owner: n.owner }); this.events.push({ e: 'fire', p }); }
  }
  smoked(a: V3, b: V3) { for (const z of this.zones) if (z.type === 'smoke' && z.r > 1 && segSphere(a, b, z.p, z.r * 0.92)) return true; return false; }
  private separate() {
    const A = this.actors; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const a = A[i], b = A[j]; if (!a.alive || !b.alive || Math.abs(a.p.y - b.p.y) > 1.6) continue; const x = b.p.x - a.p.x, z = b.p.z - a.p.z, d = Math.hypot(x, z); if (d > 0.7 || d < 1e-4) continue; const m = Math.min(0.03, (0.7 - d) * 0.25), nx = x / d * m, nz = z / d * m; this.world.move(a, -nx, 0, -nz); this.world.move(b, nx, 0, nz);
    }
  }
}
export function segSphere(a: V3, b: V3, c: V3, r: number) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, cy = c.y + 1.2, l = dx * dx + dy * dy + dz * dz || 1, t = clamp(((c.x - a.x) * dx + (cy - a.y) * dy + (c.z - a.z) * dz) / l, 0, 1); const x = a.x + dx * t - c.x, y = a.y + dy * t - cy, z = a.z + dz * t - c.z; return x * x + y * y + z * z < r * r;
}
