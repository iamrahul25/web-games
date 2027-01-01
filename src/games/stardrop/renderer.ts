"use client";

import { DANGER_Y, dropY, JAR_H, type MergeEvent, TIERS, type World } from "./physics";
import { SPRITES, spriteImages, VB } from "./sprites";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  kind: "drop" | "spark" | "leaf";
  rot: number;
}
interface Ring {
  x: number;
  y: number;
  r: number;
  life: number;
  color: string;
}
interface Floater {
  x: number;
  y: number;
  text: string;
  life: number;
  size: number;
  color: string;
}
interface Squash {
  prevVy: number;
  amp: number;
  t: number;
}

const WORDS = ["", "", "Yum!", "Fresh!", "Crunchy!", "Delicious!", "Veggie-licious!"];
const OUTLINE = "#5a3330";

/** Room around the play area for the glass walls, the rim and the wooden tray (world units). */
export const PADX = 22;
export const PADT = 18;
export const PADB = 34;

/** Map a client point over the canvas to world coordinates. */
export function toWorld(clientX: number, clientY: number, rect: DOMRect, width: number) {
  const k = (width + PADX * 2) / rect.width;
  return { x: (clientX - rect.left) * k - PADX, y: (clientY - rect.top) * k - PADT };
}

/** Canvas renderer: cached veggie sprites, a glass jar on a wooden tray, and juicy merge effects. */
export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private scale = 1;
  private dpr = 1;
  private cache = new Map<number, HTMLCanvasElement>();
  private particles: Particle[] = [];
  private rings: Ring[] = [];
  private floaters: Floater[] = [];
  private squash = new Map<number, Squash>();
  private flash = 0;
  private shake = 0;
  private time = 0;
  private imgs = spriteImages();
  /** Canvas cannot read CSS variables, so resolve the display font family once. */
  private font = "ui-rounded, system-ui, sans-serif";

  constructor(
    private canvas: HTMLCanvasElement,
    private width: number,
  ) {
    this.ctx = canvas.getContext("2d")!;
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-fredoka").trim();
    if (fam) this.font = `${fam}, ${this.font}`;
    canvas.addEventListener("contextrestored", this.redrawSprites);
    document.addEventListener("visibilitychange", this.redrawSprites);
  }

  dispose() {
    this.canvas.removeEventListener("contextrestored", this.redrawSprites);
    document.removeEventListener("visibilitychange", this.redrawSprites);
  }

  /**
   * A phone may take back the graphics memory of a browser in the background. The jar is drawn anew every frame, but
   * the cached sprites come back empty, so every veggie would stay invisible: rasterise them again.
   */
  private redrawSprites = () => this.cache.clear();

  resize(cssW: number, cssH: number) {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.scale = cssW / (this.width + PADX * 2);
    this.cache.clear();
  }

  /** A tier rasterised at the current pixel scale, or null while its SVG is still decoding. */
  private sprite(tier: number): HTMLCanvasElement | null {
    const hit = this.cache.get(tier);
    if (hit) return hit;
    const img = this.imgs[tier];
    if (!img.complete || !img.naturalWidth) return null;
    const k = TIERS[tier].r / SPRITES[tier].R;
    const size = Math.ceil(VB.w * k * this.scale * this.dpr * 1.05);
    const c = document.createElement("canvas");
    c.width = c.height = Math.max(4, size);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    // Only if it is still the one in use: an old sprite must not throw out its replacement.
    const lost = () => this.cache.get(tier) === c && this.cache.delete(tier);
    c.addEventListener("contextlost", lost);
    c.addEventListener("contextrestored", lost);
    this.cache.set(tier, c);
    return c;
  }

  /** Draw a piece with its body centred at x,y; k scales it, sx/sy squash it (unrotated). */
  drawBody(tier: number, x: number, y: number, k: number, angle: number, sx = 1, sy = 1) {
    const ctx = this.ctx;
    const r = TIERS[tier].r * k;
    ctx.save();
    ctx.translate(x, y);
    if (sx !== 1 || sy !== 1) {
      // squash from the bottom of the piece so it looks like it lands on something
      ctx.translate(0, r);
      ctx.scale(sx, sy);
      ctx.translate(0, -r);
    }
    ctx.rotate(angle);
    const c = this.sprite(tier);
    if (c) {
      const s = SPRITES[tier];
      const f = r / s.R;
      ctx.drawImage(c, (VB.x - s.cx) * f, (VB.y - s.cy) * f, VB.w * f, VB.h * f);
    } else {
      ctx.fillStyle = SPRITES[tier].colors[1];
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  burst(e: MergeEvent) {
    const [light, main, dark] = SPRITES[e.tier].colors;
    const r = TIERS[e.tier].r;
    const n = 18 + e.tier * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const sp = 120 + Math.random() * 170 + e.tier * 8;
      const kind = i % 5 === 0 ? "spark" : i % 7 === 3 ? "leaf" : "drop";
      this.particles.push({
        x: e.x + Math.cos(a) * r * 0.55,
        y: e.y + Math.sin(a) * r * 0.55,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120,
        life: 0,
        max: 0.55 + Math.random() * 0.5,
        size: 3.5 + Math.random() * 4 + e.tier * 0.3,
        color: kind === "spark" ? "#fff" : kind === "leaf" ? "#6cc24a" : i % 3 === 0 ? light : i % 3 === 1 ? main : dark,
        kind,
        rot: Math.random() * Math.PI * 2,
      });
    }
    this.rings.push({ x: e.x, y: e.y, r: r * 0.9, life: 0, color: light });
    // keep the words inside the jar so they never get clipped at the edge
    const tx = Math.min(this.width - 70, Math.max(70, e.x));
    this.floaters.push({ x: tx, y: e.y - r * 0.3, text: `+${e.points}`, life: 0, size: 18 + Math.min(10, e.tier * 0.8), color: "#ffffff" });
    if (e.combo >= 2) this.floaters.push({ x: tx, y: e.y - r - 20, text: WORDS[Math.min(WORDS.length - 1, e.combo)], life: -0.05, size: 28, color: "#ffd84a" });
    if (e.tier >= 9) this.flash = Math.min(0.3, 0.08 + e.tier * 0.012);
    if (e.tier >= 6) this.shake = Math.min(8, 2 + e.tier * 0.4);
  }

  /** Smash effect for the hammer power-up. */
  smash(x: number, y: number, tier: number) {
    this.burst({ x, y, tier, points: 0, combo: 0 });
    this.floaters.pop();
    this.shake = 7;
  }

  frame(
    dt: number,
    world: World,
    s: { aimX: number | null; cur: number; ready: number; danger: number; playing: boolean; hammer: boolean },
  ) {
    this.time += dt;
    const ctx = this.ctx;
    const W = this.width;
    const px = this.scale * this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const sh = this.shake > 0.2 ? (Math.random() - 0.5) * this.shake : 0;
    this.shake *= Math.pow(0.02, dt);
    ctx.setTransform(px, 0, 0, px, (PADX + sh) * px, (PADT + sh * 0.6) * px);

    // --- the jar: soft glass on a wooden tray ---
    const T = DANGER_Y - 34;
    const B = JAR_H + 6;
    const L = -10;
    const R = W + 10;
    // tray
    ctx.fillStyle = "#c98a52";
    rr(ctx, L - 12, B + 4, R - L + 24, 22, 11);
    ctx.fill();
    ctx.fillStyle = "#e7ae6f";
    rr(ctx, L - 12, B - 2, R - L + 24, 18, 9);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    rr(ctx, L - 12, B - 2, R - L + 24, 28, 11);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    rr(ctx, L, B + 1, R - L, 4, 2);
    ctx.fill();
    // glass back
    const back = ctx.createLinearGradient(0, T, 0, B);
    back.addColorStop(0, "rgba(255,255,255,0.30)");
    back.addColorStop(1, "rgba(255,236,214,0.70)");
    ctx.fillStyle = back;
    rr(ctx, L, T, R - L, B - T, [8, 8, 26, 26]);
    ctx.fill();
    // danger line
    const warn = Math.min(1, s.danger / 1.2);
    const pulse = warn > 0 ? 0.5 + 0.5 * Math.sin(this.time * 12) : 0;
    ctx.setLineDash([2, 14]);
    ctx.lineCap = "round";
    ctx.lineDashOffset = -this.time * 14;
    ctx.strokeStyle = warn > 0 ? `rgba(255,${80 - pulse * 50},${90 - pulse * 50},${0.8 + pulse * 0.2})` : "rgba(255,120,120,0.6)";
    ctx.lineWidth = warn > 0 ? 7 : 5;
    ctx.beginPath();
    ctx.moveTo(6, DANGER_Y);
    ctx.lineTo(W - 6, DANGER_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    // drop beam + held piece
    if (s.playing && s.aimX !== null) {
      const r = TIERS[s.cur].r;
      const x = Math.min(W - r, Math.max(r, s.aimX));
      const y0 = dropY(s.cur);
      let floor = JAR_H;
      for (const b of world.bodies) if (Math.abs(b.x - x) < b.r) floor = Math.min(floor, b.y - Math.sqrt(b.r * b.r - (b.x - x) ** 2));
      const [light, main] = SPRITES[s.cur].colors;
      const bw = r * 1.5;
      const beam = ctx.createLinearGradient(0, y0, 0, floor);
      beam.addColorStop(0, hexA(main, 0.34));
      beam.addColorStop(0.6, hexA(light, 0.2));
      beam.addColorStop(1, hexA(light, 0.04));
      ctx.fillStyle = beam;
      rr(ctx, x - bw / 2, y0, bw, Math.max(0, floor - y0), [bw / 2, bw / 2, 4, 4]);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      rr(ctx, x - 2, y0 + r, 4, Math.max(0, floor - y0 - r - 4), 2);
      ctx.fill();
      // landing spot
      ctx.fillStyle = hexA(main, 0.35);
      ctx.beginPath();
      ctx.ellipse(x, floor - 2, bw * 0.55, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const k = Math.min(1, s.ready);
      if (k > 0) this.drawBody(s.cur, x, y0 + Math.sin(this.time * 2.6) * 2.5, 0.55 + 0.45 * easeBack(k), Math.sin(this.time * 1.8) * 0.06);
    }

    // bodies, with a little squash when they land
    const seen = new Set<number>();
    for (const b of world.bodies) {
      seen.add(b.id);
      let q = this.squash.get(b.id);
      if (!q) this.squash.set(b.id, (q = { prevVy: b.vy, amp: 0, t: 9 }));
      if (q.prevVy > 230 && b.vy < q.prevVy * 0.35) {
        q.amp = Math.min(0.17, q.prevVy / 2400);
        q.t = 0;
      }
      q.prevVy = b.vy;
      q.t += dt;
      const v = q.t < 0.6 ? q.amp * Math.exp(-7 * q.t) * Math.cos(q.t * 22) : 0;
      const full = TIERS[b.tier].r;
      const pop = b.age < 0.45 ? 1 + Math.sin((b.age / 0.45) * Math.PI) * 0.14 : 1;
      this.drawBody(b.tier, b.x, b.y, (b.r / full) * pop, b.angle, 1 + v, 1 - v);
    }
    for (const id of this.squash.keys()) if (!seen.has(id)) this.squash.delete(id);

    // front glass: gloss streaks and a soft rim
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    rr(ctx, L, T, R - L, B - T, [8, 8, 26, 26]);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    rr(ctx, L + 10, T + 26, 9, (B - T) * 0.55, 5);
    ctx.fill();
    rr(ctx, L + 24, T + 26, 4, (B - T) * 0.3, 2);
    ctx.fill();
    rr(ctx, R - 18, B - 150, 6, 110, 3);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 9;
    rr(ctx, L, T, R - L, B - T, [8, 8, 26, 26]);
    ctx.stroke();
    ctx.strokeStyle = "#e3b98d";
    ctx.lineWidth = 3;
    rr(ctx, L - 4.5, T - 4.5, R - L + 9, B - T + 9, [11, 11, 30, 30]);
    ctx.stroke();
    // rim lip
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#e3b98d";
    ctx.lineWidth = 3;
    rr(ctx, L - 10, T - 8, R - L + 20, 14, 7);
    ctx.fill();
    ctx.stroke();

    if (s.hammer) {
      ctx.fillStyle = `rgba(255,209,102,${0.12 + 0.06 * Math.sin(this.time * 6)})`;
      rr(ctx, L, T, R - L, B - T, [8, 8, 26, 26]);
      ctx.fill();
      for (const b of world.bodies) {
        ctx.strokeStyle = "rgba(255,255,255,0.95)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = this.time * 20;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // splash rings
    this.rings = this.rings.filter((r) => (r.life += dt) < 0.45);
    for (const r of this.rings) {
      const t = r.life / 0.45;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.lineWidth = 9 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r * (1 + easeOut(t) * 0.6), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // juice drops, sparkles and little leaves
    this.particles = this.particles.filter((p) => (p.life += dt) < p.max);
    for (const p of this.particles) {
      p.vy += 620 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 6;
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.fillStyle = p.color;
      if (p.kind === "spark") sparkle(ctx, p.x, p.y, p.size * 1.5, p.rot);
      else if (p.kind === "leaf") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // a falling droplet, stretched along its motion
        const ang = Math.atan2(p.vy, p.vx);
        const sp = Math.min(1.8, 1 + Math.hypot(p.vx, p.vy) / 900);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * sp * (0.6 + a * 0.4), p.size * (0.6 + a * 0.4) * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // floating text
    this.floaters = this.floaters.filter((f) => (f.life += dt) < 1.1);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    for (const f of this.floaters) {
      if (f.life < 0) continue;
      const t = f.life / 1.1;
      const sc = f.life < 0.15 ? 0.6 + (f.life / 0.15) * 0.5 : 1.1 - Math.min(0.1, (f.life - 0.15) * 0.4);
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.font = `700 ${f.size * sc}px ${this.font}`;
      ctx.lineWidth = 6;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText(f.text, f.x, f.y - t * 40);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - t * 40);
    }
    ctx.globalAlpha = 1;

    // soft flash for big merges
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,246,220,${this.flash})`;
      rr(ctx, L, T, R - L, B - T, [8, 8, 26, 26]);
      ctx.fill();
      this.flash = Math.max(0, this.flash - dt * 0.9);
    }
  }
}

function easeOut(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}
/** Overshoots a little, for a springy pop-in. */
function easeBack(t: number) {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** #rrggbb plus alpha as rgba(). */
function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? s : s * 0.3;
    const a = (i / 8) * Math.PI * 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
