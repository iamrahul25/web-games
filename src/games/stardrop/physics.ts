/**
 * Stardrop world: round bodies fall into a jar. Two touching bodies of the same tier merge into
 * one body of the next tier. Position-based (Verlet) physics with a fixed step, no dependencies,
 * deterministic for a given seed, so the level calibration script can run it headless.
 */

export const JAR_H = 660;
/** Top of the jar's open area; bodies resting above DANGER_Y for too long end the run. */
export const DANGER_Y = 110;
export const DROP_Y = 46;

export interface TierDef {
  name: string;
  r: number;
  points: number;
}

export const TIERS: TierDef[] = [
  { name: "Stardust", r: 14, points: 1 },
  { name: "Comet", r: 19, points: 3 },
  { name: "Moon", r: 25, points: 6 },
  { name: "Mercury", r: 31, points: 10 },
  { name: "Mars", r: 38, points: 15 },
  { name: "Venus", r: 45, points: 21 },
  { name: "Earth", r: 53, points: 28 },
  { name: "Neptune", r: 61, points: 36 },
  { name: "Uranus", r: 67, points: 45 },
  { name: "Saturn", r: 74, points: 55 },
  { name: "Jupiter", r: 82, points: 66 },
  { name: "Sun", r: 92, points: 100 },
];

export interface Body {
  id: number;
  tier: number;
  /** Current radius; grows toward TIERS[tier].r after a merge so neighbours are eased aside. */
  r: number;
  x: number;
  y: number;
  px: number;
  py: number;
  angle: number;
  /** Seconds since this body appeared (for pop-in and the danger grace period). */
  age: number;
  dead: boolean;
}

export interface MergeEvent {
  x: number;
  y: number;
  tier: number;
  points: number;
  combo: number;
}

const G = 1500;
const STEP = 1 / 120;
const ITER = 8;
const MAX_V = 9;

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  bodies: Body[] = [];
  score = 0;
  made: number[] = new Array(TIERS.length).fill(0);
  highest = 0;
  /** How long something has been resting above the danger line. */
  danger = 0;
  private nextId = 1;
  private acc = 0;
  private combo = 0;
  private comboTimer = 0;
  events: MergeEvent[] = [];

  constructor(public width: number) {}

  add(x: number, y: number, tier: number, vx = 0, vy = 0): Body {
    const r = TIERS[tier].r;
    const b: Body = { id: this.nextId++, tier, r, x, y, px: x - vx * STEP, py: y - vy * STEP, angle: 0, age: 0, dead: false };
    this.bodies.push(b);
    return b;
  }

  drop(x: number, tier: number) {
    const r = TIERS[tier].r;
    this.add(Math.min(this.width - r, Math.max(r, x)), DROP_Y, tier, 0, 120);
  }

  /** Advance by real time `dt` seconds using fixed sub-steps. */
  update(dt: number) {
    this.acc += Math.min(dt, 0.05);
    while (this.acc >= STEP) {
      this.step();
      this.acc -= STEP;
    }
  }

  step() {
    const bs = this.bodies;
    const W = this.width;
    for (const b of bs) {
      let vx = (b.x - b.px) * 0.996;
      let vy = (b.y - b.py) * 0.996;
      // Cap speed so a crowded merge can never fling anything out of the jar.
      const sp = Math.hypot(vx, vy);
      if (sp > MAX_V) {
        vx *= MAX_V / sp;
        vy *= MAX_V / sp;
      }
      const full = TIERS[b.tier].r;
      if (b.r < full) b.r = Math.min(full, b.r + Math.max(0.15, (full - b.r) * 0.08));
      b.px = b.x;
      b.py = b.y;
      b.x += vx;
      b.y += vy + G * STEP * STEP;
      b.angle += vx / b.r;
      b.age += STEP;
    }
    for (let it = 0; it < ITER; it++) {
      for (let i = 0; i < bs.length; i++) {
        const a = bs[i];
        for (let j = i + 1; j < bs.length; j++) {
          const b = bs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const rr = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= rr * rr || d2 === 0) continue;
          const d = Math.sqrt(d2);
          const over = (rr - d) / d;
          const ma = a.r * a.r;
          const mb = b.r * b.r;
          const ka = (mb / (ma + mb)) * over * 0.5;
          const kb = (ma / (ma + mb)) * over * 0.5;
          a.x -= dx * ka;
          a.y -= dy * ka;
          b.x += dx * kb;
          b.y += dy * kb;
        }
      }
      for (const b of bs) {
        if (b.x < b.r) {
          b.x = b.r;
          b.px = b.x + (b.x - b.px) * 0.3;
        } else if (b.x > W - b.r) {
          b.x = W - b.r;
          b.px = b.x + (b.x - b.px) * 0.3;
        }
        if (b.y > JAR_H - b.r) {
          b.y = JAR_H - b.r;
          // floor friction
          b.px = b.x - (b.x - b.px) * 0.85;
          b.py = b.y;
        }
      }
    }
    this.merge();
    this.comboTimer -= STEP;
    if (this.comboTimer <= 0) this.combo = 0;

    // Danger: a settled body poking above the line.
    let over = false;
    for (const b of bs) if (b.age > 1.2 && b.y - b.r < DANGER_Y && Math.abs(b.y - b.py) < 1.5) over = true;
    this.danger = over ? this.danger + STEP : Math.max(0, this.danger - STEP * 2);
  }

  private merge() {
    const bs = this.bodies;
    for (let i = 0; i < bs.length; i++) {
      const a = bs[i];
      if (a.dead) continue;
      for (let j = i + 1; j < bs.length; j++) {
        const b = bs[j];
        if (b.dead || b.tier !== a.tier) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const rr = a.r + b.r + 1.5;
        if (dx * dx + dy * dy > rr * rr) continue;
        a.dead = b.dead = true;
        const x = (a.x + b.x) / 2;
        const y = (a.y + b.y) / 2;
        if (a.tier < TIERS.length - 1) {
          const t = a.tier + 1;
          const n = this.add(x, y, t, ((a.x - a.px + b.x - b.px) / 2) / STEP, Math.min(0, (a.y - a.py + b.y - b.py) / 2 / STEP));
          n.angle = (a.angle + b.angle) / 2;
          n.r = TIERS[a.tier].r * 1.05;
          this.made[t]++;
          this.highest = Math.max(this.highest, t);
        }
        this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
        this.comboTimer = 1.1;
        const pts = TIERS[Math.min(TIERS.length - 1, a.tier + 1)].points * (a.tier === TIERS.length - 1 ? 3 : 1) * Math.min(4, this.combo);
        this.score += pts;
        this.events.push({ x, y, tier: Math.min(TIERS.length - 1, a.tier + 1), points: pts, combo: this.combo });
        break;
      }
    }
    if (bs.some((b) => b.dead)) this.bodies = bs.filter((b) => !b.dead);
  }

  /** Deep copy (used by the level calibration bot to try moves). */
  clone(): World {
    const w = new World(this.width);
    w.bodies = this.bodies.map((b) => ({ ...b }));
    w.score = this.score;
    w.made = this.made.slice();
    w.highest = this.highest;
    w.danger = this.danger;
    w.nextId = this.nextId;
    return w;
  }

  /** True when nothing is moving much (used by the bot and for the final check). */
  settled(): boolean {
    return this.bodies.every((b) => Math.abs(b.x - b.px) < 0.4 && Math.abs(b.y - b.py) < 0.4);
  }
}

/** Weighted pick of the next piece: mostly small ones. */
export function nextTier(rand: () => number, maxSpawn: number): number {
  const w = [30, 25, 20, 14, 11, 6].slice(0, maxSpawn + 1);
  let t = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) {
    t -= w[i];
    if (t <= 0) return i;
  }
  return 0;
}
