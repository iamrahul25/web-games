/**
 * Veggie Drop world: round bodies fall into a jar. Two touching bodies of the same tier merge into
 * one body of the next tier.
 *
 * Rigid circles with real rotation, friction and a little bounce, solved with small-step
 * position-based dynamics (Müller et al., "Detailed Rigid Body Simulation with Extended
 * Position Based Dynamics"): many short substeps, one contact pass each, then a velocity pass
 * for restitution and sliding friction. Stacks are stiff (no sinking into each other), pieces
 * roll and spin as they settle, and nothing tunnels. No dependencies, and deterministic for a
 * given seed so the level calibration script can run it headless.
 */

export const JAR_H = 640;
/** The dotted line: a body resting wholly above DANGER_Y for too long ends the run. */
export const DANGER_Y = 124;
export const DROP_Y = 54;

export interface TierDef {
  name: string;
  r: number;
  points: number;
}

const NAMES = [
  "Pea", "Radish", "Garlic", "Pattypan squash", "Red onion", "Mushroom", "Tomato", "Turnip", "Bell pepper", "Beetroot",
  "Potato", "Kohlrabi", "Round brinjal", "Lotus root", "Broccoli", "Purple cabbage", "Cauliflower", "Cabbage", "Kabocha", "Pumpkin",
];
const RADII = [25, 28.5, 32.5, 36.5, 40.5, 45, 49.5, 54, 58.5, 63.5, 69, 74.5, 80.5, 87, 94, 101.5, 109.5, 118, 127.5, 138];

/**
 * 20 veggies, Pea to Pumpkin. Small pieces are big next to the jar, so it fills fast; each step
 * grows by about 8-14%, and the Pumpkin spans nearly three quarters of a standard jar.
 */
export const TIERS: TierDef[] = NAMES.map((name, i) => ({ name, r: RADII[i], points: ((i + 1) * (i + 2)) / 2 }));

/** Where a piece of this tier is held and dropped from (big pieces hang a little lower). */
export const dropY = (tier: number) => Math.max(DROP_Y, TIERS[tier].r + 8);

export interface Body {
  id: number;
  tier: number;
  /** Current radius; grows toward TIERS[tier].r after a merge so neighbours are eased aside. */
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  /** Angular velocity (rad/s). */
  w: number;
  // substep scratch: positions and velocities at the start of the substep
  px: number;
  py: number;
  pa: number;
  ovx: number;
  ovy: number;
  ow: number;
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

/** A jar as plain data, to store it and carry on later. */
export type WorldSave = Pick<World, "bodies" | "score" | "made" | "highest" | "danger"> & { nextId: number };

interface Contact {
  a: Body;
  b: Body | null;
  nx: number;
  ny: number;
  rax: number;
  ray: number;
  rbx: number;
  rby: number;
  lambda: number;
  depth: number;
  /** Approach speed before this substep (positive = closing). */
  vn0: number;
}

const G = 1800;
/** Public step used by the bot and calibration script. */
export const STEP = 1 / 120;
const SUB = 6;
const H = STEP / SUB;
const MU_S = 0.55;
const MU_D = 0.32;
const BOUNCE = 0.18;
const MAX_V = 1400;
const ROLL_DAMP = 1.6;
/** Most a contact may push apart per substep beyond what motion explains (world units). */
const MAX_PUSH = 0.35;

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

const im = (b: Body | null) => (b ? 1 / (b.r * b.r) : 0);
const iI = (b: Body | null) => (b ? 2 / (b.r * b.r * b.r * b.r) : 0);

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
  private contacts: Contact[] = [];

  constructor(public width: number) {}

  add(x: number, y: number, tier: number, vx = 0, vy = 0): Body {
    const r = TIERS[tier].r;
    const b: Body = { id: this.nextId++, tier, r, x, y, vx, vy, angle: 0, w: 0, px: x, py: y, pa: 0, ovx: vx, ovy: vy, ow: 0, age: 0, dead: false };
    this.bodies.push(b);
    return b;
  }

  drop(x: number, tier: number) {
    const r = TIERS[tier].r;
    this.add(Math.min(this.width - r, Math.max(r, x)), dropY(tier), tier, 0, 160);
  }

  /** Remove one body (the hammer power-up). */
  remove(id: number) {
    this.bodies = this.bodies.filter((b) => b.id !== id);
  }

  /** Advance by real time `dt` seconds using fixed steps. */
  update(dt: number) {
    this.acc += Math.min(dt, 0.05);
    while (this.acc >= STEP) {
      this.step();
      this.acc -= STEP;
    }
  }

  step() {
    for (let s = 0; s < SUB; s++) this.substep();
    for (const b of this.bodies) b.age += STEP;
    this.merge();
    this.comboTimer -= STEP;
    if (this.comboTimer <= 0) this.combo = 0;

    // Danger: a settled body sitting wholly above the line (touching or crossing it is fine).
    let over = false;
    for (const b of this.bodies) if (b.age > 1.2 && b.y + b.r < DANGER_Y && Math.abs(b.vy) < 60 && Math.abs(b.vx) < 60) over = true;
    this.danger = over ? this.danger + STEP : Math.max(0, this.danger - STEP * 2);
  }

  private substep() {
    const bs = this.bodies;
    const W = this.width;
    for (const b of bs) {
      const full = TIERS[b.tier].r;
      if (b.r < full) b.r = Math.min(full, b.r + Math.max(0.03, (full - b.r) * 0.025));
      b.ovx = b.vx;
      b.ovy = b.vy;
      b.ow = b.w;
      b.vy += G * H;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > MAX_V) {
        b.vx *= MAX_V / sp;
        b.vy *= MAX_V / sp;
      }
      b.px = b.x;
      b.py = b.y;
      b.pa = b.angle;
      b.x += b.vx * H;
      b.y += b.vy * H;
      b.angle += b.w * H;
    }

    // Contacts: sweep along x, then the three walls.
    const cs = this.contacts;
    cs.length = 0;
    const order = bs.slice().sort((p, q) => p.x - p.r - (q.x - q.r));
    for (let i = 0; i < order.length; i++) {
      const a = order[i];
      const right = a.x + a.r;
      for (let j = i + 1; j < order.length; j++) {
        const b = order[j];
        if (b.x - b.r > right) break;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const rr = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const ny = dy / d;
        this.solve(a, b, nx, ny, rr - d, nx * a.r, ny * a.r, -nx * b.r, -ny * b.r);
      }
    }
    for (const b of bs) {
      if (b.x - b.r < 0) this.solve(b, null, -1, 0, b.r - b.x, -b.r, 0, 0, 0);
      if (b.x + b.r > W) this.solve(b, null, 1, 0, b.x + b.r - W, b.r, 0, 0, 0);
      if (b.y + b.r > JAR_H) this.solve(b, null, 0, 1, b.y + b.r - JAR_H, 0, b.r, 0, 0);
    }

    for (const b of bs) {
      b.vx = (b.x - b.px) / H;
      b.vy = (b.y - b.py) / H;
      b.w = (b.angle - b.pa) / H;
    }

    // Velocity pass: bounce and sliding friction.
    for (const c of cs) {
      const { a, b, nx, ny, rax, ray, rbx, rby } = c;
      let vx = a.vx - a.w * ray;
      let vy = a.vy + a.w * rax;
      if (b) {
        vx -= b.vx - b.w * rby;
        vy -= b.vy + b.w * rbx;
      }
      const vn = vx * nx + vy * ny;
      const tx = vx - vn * nx;
      const ty = vy - vn * ny;
      const vt = Math.hypot(tx, ty);
      let dvx = 0;
      let dvy = 0;
      if (vt > 1e-6) {
        const f = Math.min((MU_D * c.depth) / H, vt) / vt;
        dvx -= tx * f;
        dvy -= ty * f;
      }
      const target = c.vn0 > 2 * G * H * 4 ? -BOUNCE * c.vn0 : 0;
      if (vn > target) {
        dvx += (target - vn) * nx;
        dvy += (target - vn) * ny;
      }
      const dv = Math.hypot(dvx, dvy);
      if (dv < 1e-9) continue;
      const ux = dvx / dv;
      const uy = dvy / dv;
      const ca = rax * uy - ray * ux;
      const cb = rbx * uy - rby * ux;
      const wsum = im(a) + iI(a) * ca * ca + (b ? im(b) + iI(b) * cb * cb : 0);
      const p = dv / wsum;
      a.vx += ux * p * im(a);
      a.vy += uy * p * im(a);
      a.w += iI(a) * ca * p;
      if (b) {
        b.vx -= ux * p * im(b);
        b.vy -= uy * p * im(b);
        b.w -= iI(b) * cb * p;
      }
    }
    // Rolling resistance and a touch of air drag, so piles come to rest.
    const k = 1 - ROLL_DAMP * H;
    for (const b of bs) {
      b.w *= k;
      b.vx *= 0.9995;
    }
  }

  /** Positional contact: push apart along n, then cancel slip if static friction holds. */
  private solve(a: Body, b: Body | null, nx: number, ny: number, depth: number, rax: number, ray: number, rbx: number, rby: number) {
    const wa = im(a);
    const wb = im(b);
    // approach speed before the substep, for restitution
    let vx = a.ovx - a.ow * ray;
    let vy = a.ovy + a.ow * rax;
    if (b) {
      vx -= b.ovx - b.ow * rby;
      vy -= b.ovy + b.ow * rbx;
    }
    const vn0 = vx * nx + vy * ny;
    // Overlap that motion explains is removed at once; extra overlap (a freshly merged body
    // growing into its neighbours) is eased out a little per substep, so nothing gets flung.
    depth = Math.min(depth, Math.max(MAX_PUSH, vn0 * H * 1.2));
    const lambda = depth / (wa + wb);

    a.x -= nx * lambda * wa;
    a.y -= ny * lambda * wa;
    if (b) {
      b.x += nx * lambda * wb;
      b.y += ny * lambda * wb;
    }

    // Static friction: relative slip of the contact points during this substep.
    const da = a.angle - a.pa;
    let sx = a.x - a.px - da * ray;
    let sy = a.y - a.py + da * rax;
    if (b) {
      const db = b.angle - b.pa;
      sx -= b.x - b.px - db * rby;
      sy -= b.y - b.py + db * rbx;
    }
    const sn = sx * nx + sy * ny;
    const tx = sx - sn * nx;
    const ty = sy - sn * ny;
    const slip = Math.hypot(tx, ty);
    if (slip > 1e-9) {
      const ux = tx / slip;
      const uy = ty / slip;
      const ca = rax * uy - ray * ux;
      const cb = rbx * uy - rby * ux;
      const wsum = wa + iI(a) * ca * ca + (b ? wb + iI(b) * cb * cb : 0);
      const lt = slip / wsum;
      if (lt < MU_S * lambda) {
        a.x -= ux * lt * wa;
        a.y -= uy * lt * wa;
        a.angle -= iI(a) * ca * lt;
        if (b) {
          b.x += ux * lt * wb;
          b.y += uy * lt * wb;
          b.angle += iI(b) * cb * lt;
        }
      }
    }
    this.contacts.push({ a, b, nx, ny, rax, ray, rbx, rby, lambda, depth, vn0 });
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
          const n = this.add(x, y, t, (a.vx + b.vx) / 2, Math.min(0, (a.vy + b.vy) / 2) - 60);
          n.angle = (a.angle + b.angle) / 2;
          n.w = (a.w + b.w) / 2;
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

  save(): WorldSave {
    return { bodies: this.bodies, score: this.score, made: this.made, highest: this.highest, danger: this.danger, nextId: this.nextId };
  }

  static load(width: number, save: WorldSave): World {
    return Object.assign(new World(width), save);
  }

  /** True when nothing is moving much (used by the bot and for the final check). */
  settled(): boolean {
    return this.bodies.every((b) => Math.abs(b.vx) < 25 && Math.abs(b.vy) < 25);
  }
}

/** Weighted pick of the next piece from minSpawn..maxSpawn: mostly the smaller ones. */
export function nextTier(rand: () => number, maxSpawn: number, minSpawn = 0): number {
  const w = [30, 25, 20, 14, 11, 6, 4].slice(0, Math.max(1, maxSpawn - minSpawn + 1));
  let t = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) {
    t -= w[i];
    if (t <= 0) return minSpawn + i;
  }
  return minSpawn;
}
