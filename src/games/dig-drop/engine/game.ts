import {
  BALL_R,
  CELL,
  Cell,
  DIG_R,
  FLOOR_Y,
  GRAVITY,
  GRID_H,
  GRID_W,
  JAR_MOUTH_HALF,
  MAX_SPEED,
  STEP,
  WORLD_W,
  jarSlots,
} from "./constants";
import type { Ball, GameEvent, Jar, LevelDef, Point, RockShape } from "./types";

export type GameStatus = "playing" | "won" | "lost";

/** A dug segment, kept so the renderer can redraw holes at any resolution. */
export interface DigSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  r: number;
}

const RESTITUTION = 0.12;
const BALL_RESTITUTION = 0.08;
const CONTACT_DAMP = 0.996;
const MOUTH_DEPTH = 14;
const AIR_DRAG_X = 0.95;

function pointInPoly(x: number, y: number, pts: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function insideRock(x: number, y: number, rock: RockShape): boolean {
  if (rock.kind === "circle") return (x - rock.x) ** 2 + (y - rock.y) ** 2 <= rock.r * rock.r;
  return pointInPoly(x, y, rock.points);
}

/** Hex-pack `count` ball positions into the smallest circle around (cx, cy), bottom first. */
export function packPocket(cx: number, cy: number, count: number): { r: number; spots: Point[] } {
  const d = BALL_R * 2 + 0.4;
  for (let R = BALL_R + 1; R < 80; R += 0.5) {
    const spots: Point[] = [];
    const rows = Math.ceil(R / (d * 0.866)) + 1;
    for (let row = -rows; row <= rows; row++) {
      const y = cy + row * d * 0.866;
      const off = row % 2 === 0 ? 0 : d / 2;
      for (let col = -rows - 1; col <= rows + 1; col++) {
        const x = cx + col * d + off;
        if (Math.hypot(x - cx, y - cy) <= R - BALL_R - 0.6) spots.push([x, y]);
      }
    }
    if (spots.length >= count) {
      spots.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
      return { r: R, spots: spots.slice(0, count) };
    }
  }
  throw new Error("pocket too large");
}

export class Terrain {
  cells = new Uint8Array(GRID_W * GRID_H);

  constructor(level: LevelDef) {
    const slots = jarSlots(level.jars.length);
    for (let gy = 0; gy < GRID_H; gy++) {
      for (let gx = 0; gx < GRID_W; gx++) {
        const x = (gx + 0.5) * CELL;
        const y = (gy + 0.5) * CELL;
        let v: Cell = Cell.Sand;
        if (x < 4 || x > WORLD_W - 4) v = Cell.Bedrock;
        else if (y >= FLOOR_Y) {
          v = Cell.Bedrock;
          if (y < FLOOR_Y + MOUTH_DEPTH && slots.some((jx) => Math.abs(x - jx) < JAR_MOUTH_HALF)) v = Cell.Empty;
        } else if (level.rocks?.some((r) => insideRock(x, y, r))) v = Cell.Rock;
        this.cells[gy * GRID_W + gx] = v;
      }
    }
  }

  get(gx: number, gy: number): number {
    if (gx < 0 || gy < 0 || gx >= GRID_W || gy >= GRID_H) return Cell.Bedrock;
    return this.cells[gy * GRID_W + gx];
  }

  solidAt(x: number, y: number): boolean {
    return this.get(Math.floor(x / CELL), Math.floor(y / CELL)) !== Cell.Empty;
  }

  /** Remove sand in a disc. Returns how many cells were removed. Stops early once `limit` is reached. */
  stamp(x: number, y: number, r: number, limit = Infinity): number {
    let removed = 0;
    const g0x = Math.max(0, Math.floor((x - r) / CELL));
    const g1x = Math.min(GRID_W - 1, Math.floor((x + r) / CELL));
    const g0y = Math.max(0, Math.floor((y - r) / CELL));
    const g1y = Math.min(GRID_H - 1, Math.floor((y + r) / CELL));
    const r2 = r * r;
    for (let gy = g0y; gy <= g1y; gy++) {
      for (let gx = g0x; gx <= g1x; gx++) {
        const i = gy * GRID_W + gx;
        if (this.cells[i] !== Cell.Sand) continue;
        const cx = (gx + 0.5) * CELL - x;
        const cy = (gy + 0.5) * CELL - y;
        if (cx * cx + cy * cy <= r2) {
          this.cells[i] = Cell.Empty;
          removed++;
          if (removed >= limit) return removed;
        }
      }
    }
    return removed;
  }

  segment(x0: number, y0: number, x1: number, y1: number, r: number, limit = Infinity): { removed: number; x: number; y: number } {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(len / 1.5));
    let removed = 0;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      removed += this.stamp(x, y, r, limit - removed);
      if (removed >= limit) return { removed, x, y };
    }
    return { removed, x: x1, y: y1 };
  }
}

/** Sand cells a list of strokes removes on a fresh copy of the level. */
export function strokeCost(level: LevelDef, strokes: Point[][]): number {
  const t = new Terrain(level);
  carveStatic(t, level);
  let total = 0;
  for (const s of strokes) {
    total += t.stamp(s[0][0], s[0][1], DIG_R);
    for (let i = 1; i < s.length; i++) total += t.segment(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], DIG_R).removed;
  }
  return total;
}

function carveStatic(t: Terrain, level: LevelDef): { pocketR: number[]; segments: DigSegment[] } {
  const pocketR: number[] = [];
  const segments: DigSegment[] = [];
  for (const p of level.pockets) {
    const { r } = packPocket(p.x, p.y, p.count);
    pocketR.push(r);
    t.stamp(p.x, p.y, r);
    segments.push({ x0: p.x, y0: p.y, x1: p.x, y1: p.y, r });
  }
  for (const tun of level.tunnels ?? []) {
    for (let i = 1; i < tun.length; i++) {
      t.segment(tun[i - 1][0], tun[i - 1][1], tun[i][0], tun[i][1], DIG_R);
      segments.push({ x0: tun[i - 1][0], y0: tun[i - 1][1], x1: tun[i][0], y1: tun[i][1], r: DIG_R });
    }
  }
  return { pocketR, segments };
}

export function starsFor(used: number, optimal: number): number {
  const ratio = used / Math.max(1, optimal);
  if (ratio <= 1.15) return 3;
  if (ratio <= 1.5) return 2;
  return 1;
}

export class Game {
  readonly level: LevelDef;
  readonly terrain: Terrain;
  readonly balls: Ball[] = [];
  readonly jars: Jar[];
  readonly segments: DigSegment[];
  /** Grows whenever terrain changes so the renderer knows to redraw. */
  digVersion = 0;
  readonly optimal: number;
  readonly budget: number;
  used = 0;
  status: GameStatus = "playing";
  time = 0;
  events: GameEvent[] = [];
  lostReason: "wrongJar" | "outOfSand" | null = null;

  private acc = 0;
  private endAt = -1;
  /** When the sand budget hit zero (-1 while some is left). */
  private emptyAt = -1;
  /** Free-ball positions at the last "are they stuck?" check, taken once a second after the sand runs out. */
  private stuckCheck: { at: number; pos: number[] } | null = null;
  private lastCaptureAt = -10;
  private combo = 0;
  private grid = new Map<number, Ball[]>();

  constructor(level: LevelDef) {
    this.level = level;
    this.terrain = new Terrain(level);
    const carved = carveStatic(this.terrain, level);
    this.segments = carved.segments;
    const slots = jarSlots(level.jars.length);
    this.jars = level.jars.map((color, i) => ({
      x: slots[i],
      color,
      expected: level.pockets.filter((p) => p.color === color).reduce((a, p) => a + p.count, 0),
      balls: [],
      hitAt: -10,
      wrong: false,
    }));
    let id = 0;
    level.pockets.forEach((p) => {
      for (const [x, y] of packPocket(p.x, p.y, p.count).spots) {
        this.balls.push({ id: id++, color: p.color, x, y, vx: 0, vy: 0, air: 0, jar: -1, slot: 0, t: 0, fromX: x, fromY: y });
      }
    });
    this.optimal = strokeCost(level, level.solution);
    this.budget = Math.ceil(this.optimal * level.slack);
  }

  get remaining(): number {
    return Math.max(0, this.budget - this.used);
  }

  get freeBalls(): number {
    return this.balls.reduce((n, b) => n + (b.jar < 0 ? 1 : 0), 0);
  }

  /** Dig from one point to another. Returns false if out of sand power. */
  dig(x0: number, y0: number, x1: number, y1: number): boolean {
    if (this.status !== "playing") return false;
    const left = this.budget - this.used;
    if (left <= 0) return false;
    const res = this.terrain.segment(x0, y0, x1, y1, DIG_R, left);
    if (res.removed > 0) {
      this.used += res.removed;
      this.segments.push({ x0, y0, x1: res.x, y1: res.y, r: DIG_R });
      this.digVersion++;
      this.events.push({ type: "dig", x: res.x, y: res.y, amount: res.removed });
    } else if (x0 === x1 && y0 === y1) {
      // still record the stamp so the visual matches already-dug ground
    }
    return this.used < this.budget;
  }

  update(dt: number): void {
    this.acc += Math.min(dt, 0.1);
    while (this.acc >= STEP) {
      this.step();
      this.acc -= STEP;
    }
  }

  step(): void {
    const dt = STEP;
    this.time += dt;
    const free: Ball[] = [];
    for (const b of this.balls) {
      if (b.jar >= 0) {
        if (b.t < 1) b.t = Math.min(1, b.t + dt * 3.2);
        continue;
      }
      free.push(b);
      b.vy += GRAVITY * dt;
      // Free-falling balls lose sideways drift so they drop straight through crossings.
      b.vx *= b.air > 3 ? AIR_DRAG_X : 0.9995;
      b.vy *= 0.9995;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > MAX_SPEED) {
        b.vx *= MAX_SPEED / sp;
        b.vy *= MAX_SPEED / sp;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    this.collideBalls(free);
    let maxSpeed = 0;
    for (const b of free) {
      b.air = this.collideTerrain(b) ? 0 : b.air + 1;
      maxSpeed = Math.max(maxSpeed, Math.hypot(b.vx, b.vy));
      this.checkCapture(b);
    }

    if (this.status === "playing") {
      const allIn = this.balls.every((b) => b.jar >= 0);
      if (allIn && this.endAt < 0) this.endAt = this.time + 0.7;
      // Out of sand: end the level as soon as the balls stop getting anywhere. Balls resting in a pocket jiggle,
      // so speed alone never reads as "still"; instead, once a second, check how far each free ball has travelled.
      // Backstop: nothing has landed in a jar for 4 s.
      if (this.endAt < 0 && this.remaining <= 0) {
        if (this.emptyAt < 0) this.emptyAt = this.time;
        const pos = free.flatMap((b) => [b.x, b.y]);
        const prev = this.stuckCheck;
        let stuck = false;
        if (!prev || prev.pos.length !== pos.length) this.stuckCheck = { at: this.time, pos };
        else if (this.time - prev.at >= 1) {
          let moved = 0;
          for (let i = 0; i < pos.length; i += 2) moved = Math.max(moved, Math.hypot(pos[i] - prev.pos[i], pos[i + 1] - prev.pos[i + 1]));
          stuck = moved < 4;
          this.stuckCheck = { at: this.time, pos };
        }
        const quietFor = this.time - Math.max(this.emptyAt, this.lastCaptureAt);
        if (stuck || quietFor > 4) {
          this.status = "lost";
          this.lostReason = "outOfSand";
          this.events.push({ type: "lost", reason: "outOfSand" });
        }
      }
      if (this.endAt >= 0 && this.time >= this.endAt) {
        if (this.lostReason === "wrongJar") {
          this.status = "lost";
          this.events.push({ type: "lost", reason: "wrongJar" });
        } else if (allIn) {
          this.status = "won";
          this.events.push({ type: "won", stars: starsFor(this.used, this.optimal) });
        }
      }
    }
  }

  private collideBalls(free: Ball[]): void {
    const size = BALL_R * 2.2;
    const grid = this.grid;
    grid.clear();
    const key = (x: number, y: number) => Math.floor(x / size) * 4096 + Math.floor(y / size);
    for (const b of free) {
      const k = key(b.x, b.y);
      const list = grid.get(k);
      if (list) list.push(b);
      else grid.set(k, [b]);
    }
    const minD = BALL_R * 2;
    for (let pass = 0; pass < 2; pass++) {
      for (const a of free) {
        const gx = Math.floor(a.x / size);
        const gy = Math.floor(a.y / size);
        for (let ox = -1; ox <= 1; ox++) {
          for (let oy = -1; oy <= 1; oy++) {
            const list = grid.get((gx + ox) * 4096 + gy + oy);
            if (!list) continue;
            for (const b of list) {
              if (b.id <= a.id) continue;
              let dx = b.x - a.x;
              let dy = b.y - a.y;
              const d2 = dx * dx + dy * dy;
              if (d2 >= minD * minD) continue;
              let d = Math.sqrt(d2);
              if (d < 1e-5) {
                dx = 0.01;
                dy = 0;
                d = 0.01;
              }
              const nx = dx / d;
              const ny = dy / d;
              const push = (minD - d) / 2;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
              const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rel < 0) {
                const j = (-(1 + BALL_RESTITUTION) * rel) / 2;
                a.vx -= j * nx;
                a.vy -= j * ny;
                b.vx += j * nx;
                b.vy += j * ny;
              }
            }
          }
        }
      }
    }
  }

  private collideTerrain(b: Ball): boolean {
    const r = BALL_R;
    const t = this.terrain;
    let lastNx = 0;
    let lastNy = 0;
    let touched = false;
    for (let iter = 0; iter < 4; iter++) {
      let nx = 0;
      let ny = 0;
      let maxPen = 0;
      const g0x = Math.floor((b.x - r) / CELL);
      const g1x = Math.floor((b.x + r) / CELL);
      const g0y = Math.floor((b.y - r) / CELL);
      const g1y = Math.floor((b.y + r) / CELL);
      for (let gy = g0y; gy <= g1y; gy++) {
        for (let gx = g0x; gx <= g1x; gx++) {
          if (t.get(gx, gy) === Cell.Empty) continue;
          const left = gx * CELL;
          const top = gy * CELL;
          const px = Math.min(Math.max(b.x, left), left + CELL);
          const py = Math.min(Math.max(b.y, top), top + CELL);
          let dx = b.x - px;
          let dy = b.y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 >= r * r) continue;
          let d = Math.sqrt(d2);
          let pen: number;
          if (d < 1e-4) {
            dx = b.x - (left + CELL / 2);
            dy = b.y - (top + CELL / 2);
            d = Math.hypot(dx, dy) || 1;
            if (dx === 0 && dy === 0) dy = -1;
            pen = r;
          } else pen = r - d;
          nx += (dx / d) * pen;
          ny += (dy / d) * pen;
          if (pen > maxPen) maxPen = pen;
        }
      }
      // Ignore grazing contacts: a near-zero overlap gives a meaningless normal.
      if (maxPen < 1e-3) break;
      const nl = Math.hypot(nx, ny);
      if (nl < 1e-3 * maxPen) {
        nx = 0;
        ny = -1;
      } else {
        nx /= nl;
        ny /= nl;
      }
      b.x += nx * maxPen * 0.75;
      b.y += ny * maxPen * 0.75;
      lastNx = nx;
      lastNy = ny;
      touched = true;
    }
    if (touched) {
      // The grid turns gentle slopes into tiny stairs. Use a smoothed normal from a wider
      // neighbourhood for the bounce so balls feel the real slope instead of a flat step.
      const sm = this.smoothNormal(b.x, b.y, r + 3);
      if (sm && sm[0] * lastNx + sm[1] * lastNy > 0.5) {
        lastNx = sm[0];
        lastNy = sm[1];
      }
      const vn = b.vx * lastNx + b.vy * lastNy;
      if (vn < 0) {
        b.vx -= (1 + RESTITUTION) * vn * lastNx;
        b.vy -= (1 + RESTITUTION) * vn * lastNy;
      }
      b.vx *= CONTACT_DAMP;
      b.vy *= CONTACT_DAMP;
    }
    return touched;
  }

  private smoothNormal(x: number, y: number, R: number): [number, number] | null {
    const t = this.terrain;
    let nx = 0;
    let ny = 0;
    const g0x = Math.floor((x - R) / CELL);
    const g1x = Math.floor((x + R) / CELL);
    const g0y = Math.floor((y - R) / CELL);
    const g1y = Math.floor((y + R) / CELL);
    for (let gy = g0y; gy <= g1y; gy++) {
      for (let gx = g0x; gx <= g1x; gx++) {
        if (t.get(gx, gy) === Cell.Empty) continue;
        const dx = x - (gx + 0.5) * CELL;
        const dy = y - (gy + 0.5) * CELL;
        const d = Math.hypot(dx, dy);
        if (d >= R || d < 1e-4) continue;
        const w = (R - d) / d;
        nx += dx * w;
        ny += dy * w;
      }
    }
    const l = Math.hypot(nx, ny);
    return l < 1e-6 ? null : [nx / l, ny / l];
  }

  private checkCapture(b: Ball): void {
    if (b.y < FLOOR_Y + 2) return;
    const ji = this.jars.findIndex((j) => Math.abs(b.x - j.x) < JAR_MOUTH_HALF);
    if (ji < 0) return;
    const jar = this.jars[ji];
    b.jar = ji;
    b.slot = jar.balls.length;
    b.t = 0;
    b.fromX = b.x;
    b.fromY = b.y;
    jar.balls.push(b);
    jar.hitAt = this.time;
    const correct = b.color === jar.color;
    this.combo = this.time - this.lastCaptureAt < 0.45 ? this.combo + 1 : 0;
    this.lastCaptureAt = this.time;
    this.events.push({ type: "capture", jar: ji, color: b.color, correct, combo: this.combo });
    if (!correct && this.status === "playing") {
      jar.wrong = true;
      this.lostReason = "wrongJar";
      if (this.endAt < 0) this.endAt = this.time + 0.9;
    } else if (correct && jar.balls.length === jar.expected && jar.balls.every((x) => x.color === jar.color)) {
      this.events.push({ type: "jarFull", jar: ji });
    }
  }

  drainEvents(): GameEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }
}
