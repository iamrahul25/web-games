"use client";

import { drawBase, drawSurface, drawTop, PAD, PALETTE } from "./art";
import { DANGER_Y, DROP_Y, JAR_H, type MergeEvent, TIERS, type World } from "./physics";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  star: boolean;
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

const WORDS = ["", "", "Lovely!", "Stellar!", "Cosmic!", "Heavenly!", "Supernova!"];

/** Room around the play area for the glass walls, the rim and the dropper rail (world units). */
export const PADX = 22;
export const PADT = 18;
export const PADB = 26;

/** Map a client point over the canvas to world coordinates. */
export function toWorld(clientX: number, clientY: number, rect: DOMRect, width: number) {
  const k = (width + PADX * 2) / rect.width;
  return { x: (clientX - rect.left) * k - PADX, y: (clientY - rect.top) * k - PADT };
}

/** Canvas renderer with per-tier sprite caching and soft merge effects. */
export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private scale = 1;
  private dpr = 1;
  private cache = new Map<string, HTMLCanvasElement>();
  private particles: Particle[] = [];
  private rings: Ring[] = [];
  private floaters: Floater[] = [];
  private flash = 0;
  private shake = 0;
  private time = 0;
  /** Canvas cannot read CSS variables, so resolve the display font family once. */
  private font = "ui-rounded, system-ui, sans-serif";

  constructor(
    private canvas: HTMLCanvasElement,
    private width: number,
  ) {
    this.ctx = canvas.getContext("2d")!;
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-fredoka").trim();
    if (fam) this.font = `${fam}, ${this.font}`;
  }

  resize(cssW: number, cssH: number) {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.scale = cssW / (this.width + PADX * 2);
    this.cache.clear();
  }


  private sprite(kind: "base" | "surf" | "top", tier: number, awake = false): HTMLCanvasElement {
    const key = `${kind}${tier}${awake ? "a" : ""}`;
    let c = this.cache.get(key);
    if (c) return c;
    const r = TIERS[tier].r;
    const half = r * (1 + PAD[tier]);
    const px = this.scale * this.dpr;
    c = document.createElement("canvas");
    c.width = c.height = Math.ceil(half * 2 * px);
    const g = c.getContext("2d")!;
    g.setTransform(px, 0, 0, px, half * px, half * px);
    if (kind === "base") drawBase(g, tier, r);
    else if (kind === "surf") drawSurface(g, tier, r);
    else drawTop(g, tier, r, awake);
    this.cache.set(key, c);
    return c;
  }

  private stamp(c: HTMLCanvasElement, tier: number, k: number) {
    const half = TIERS[tier].r * (1 + PAD[tier]) * k;
    this.ctx.drawImage(c, -half, -half, half * 2, half * 2);
  }

  drawBody(tier: number, x: number, y: number, k: number, angle: number, awake: boolean) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    this.stamp(this.sprite("base", tier), tier, k);
    ctx.rotate(angle);
    this.stamp(this.sprite("surf", tier), tier, k);
    ctx.rotate(-angle);
    this.stamp(this.sprite("top", tier, awake), tier, k);
    ctx.restore();
  }

  burst(e: MergeEvent) {
    const [hi, body] = PALETTE[e.tier];
    const r = TIERS[e.tier].r;
    const n = 16 + e.tier * 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 90 + Math.random() * 140 + e.tier * 12;
      this.particles.push({
        x: e.x + Math.cos(a) * r * 0.6,
        y: e.y + Math.sin(a) * r * 0.6,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        life: 0,
        max: 0.6 + Math.random() * 0.5,
        size: 3 + Math.random() * 4 + e.tier * 0.45,
        color: i % 3 === 0 ? "#fff" : i % 2 ? hi : body,
        star: i % 4 === 0,
      });
    }
    this.rings.push({ x: e.x, y: e.y, r, life: 0, color: body });
    // keep the words inside the jar so they never get clipped at the edge
    const tx = Math.min(this.width - 64, Math.max(64, e.x));
    this.floaters.push({ x: tx, y: e.y - r * 0.3, text: `+${e.points}`, life: 0, size: 16 + Math.min(10, e.tier * 1.2), color: "#fff" });
    if (e.combo >= 2) this.floaters.push({ x: tx, y: e.y - r - 18, text: WORDS[Math.min(WORDS.length - 1, e.combo)], life: -0.05, size: 26, color: "#ffd166" });
    if (e.tier >= 7) this.flash = Math.min(0.35, 0.12 + e.tier * 0.02);
    if (e.tier >= 5) this.shake = Math.min(9, 2 + e.tier * 0.6);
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

    // --- the glass box, seen from a little above ---
    const T = DANGER_Y - 22;
    const B = JAR_H + 10;
    const L = -9;
    const R = W + 9;
    const ix = 20;
    const iy = 26;
    const bl = L + ix;
    const br = R - ix;
    const bt = T - iy;
    const bb = B - 34;
    const back = ctx.createLinearGradient(0, bt, 0, bb);
    back.addColorStop(0, "rgba(150,118,236,0.30)");
    back.addColorStop(1, "rgba(118,84,214,0.46)");
    ctx.fillStyle = back;
    ctx.fillRect(bl, bt, br - bl, bb - bt);
    // floor of the box
    ctx.fillStyle = "rgba(96,64,190,0.42)";
    poly(ctx, [L, B, R, B, br, bb, bl, bb]);
    // side walls
    ctx.fillStyle = "rgba(176,146,246,0.26)";
    poly(ctx, [L, T, bl, bt, bl, bb, L, B]);
    poly(ctx, [R, T, br, bt, br, bb, R, B]);
    // back edges
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bl, bt);
    ctx.lineTo(bl, bb);
    ctx.lineTo(br, bb);
    ctx.lineTo(br, bt);
    ctx.moveTo(L, B);
    ctx.lineTo(bl, bb);
    ctx.moveTo(R, B);
    ctx.lineTo(br, bb);
    ctx.stroke();
    // open top rim
    ctx.fillStyle = "rgba(230,218,255,0.28)";
    poly(ctx, [L, T, R, T, br, bt, bl, bt]);
    ctx.strokeStyle = "#6d4bc4";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(L, T);
    ctx.lineTo(bl, bt);
    ctx.lineTo(br, bt);
    ctx.lineTo(R, T);
    ctx.stroke();

    // danger line
    const warn = Math.min(1, s.danger / 1.2);
    const pulse = warn > 0 ? 0.5 + 0.5 * Math.sin(this.time * 12) : 0;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -this.time * 12;
    ctx.strokeStyle = warn > 0 ? `rgba(255,${70 - pulse * 40},${90 - pulse * 40},${0.75 + pulse * 0.25})` : "rgba(244,63,94,0.55)";
    ctx.lineWidth = warn > 0 ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(2, DANGER_Y);
    ctx.lineTo(W - 2, DANGER_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    // aim guide + held piece
    if (s.playing && s.aimX !== null) {
      const r = TIERS[s.cur].r;
      const x = Math.min(W - r, Math.max(r, s.aimX));
      let floor = JAR_H;
      for (const b of world.bodies) if (Math.abs(b.x - x) < b.r) floor = Math.min(floor, b.y - Math.sqrt(b.r * b.r - (b.x - x) ** 2));
      ctx.setLineDash([2, 12]);
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, DROP_Y + r + 8);
      ctx.lineTo(x, floor - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      // dropper: a golden clasp riding a rail above the box
      ctx.strokeStyle = "rgba(109,75,196,0.55)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-4, -6);
      ctx.lineTo(W + 4, -6);
      ctx.stroke();
      const cy = DROP_Y - r;
      ctx.strokeStyle = "#a07a2a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, -6);
      ctx.lineTo(x, cy + 2);
      ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#a07a2a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x - 16, -15, 32, 18, 9);
      ctx.fill();
      ctx.stroke();
      const k = Math.min(1, s.ready);
      if (k > 0) this.drawBody(s.cur, x, DROP_Y + Math.sin(this.time * 2.4) * 2, 0.6 + 0.4 * easeOut(k), 0, false);
    }

    // bodies
    for (const b of world.bodies) {
      const full = TIERS[b.tier].r;
      const pop = b.age < 0.45 ? 1 + Math.sin((b.age / 0.45) * Math.PI) * 0.12 : 1;
      this.drawBody(b.tier, b.x, b.y, (b.r / full) * pop, b.angle, b.age < 1.3);
    }

    // front glass: gloss streaks and a bold outline
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fillRect(L, T, R - L, B - T);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    poly(ctx, [L + 16, T + 30, L + 34, T + 30, L + 34, B - 70, L + 16, B - 50]);
    poly(ctx, [L + 44, T + 30, L + 50, T + 30, L + 50, B - 90, L + 44, B - 80]);
    ctx.strokeStyle = "#6d4bc4";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(L, T, R - L, B - T, [4, 4, 14, 14]);
    ctx.stroke();
    if (s.hammer) {
      ctx.fillStyle = `rgba(255,209,102,${0.10 + 0.06 * Math.sin(this.time * 6)})`;
      ctx.fillRect(L, T, R - L, B - T);
      for (const b of world.bodies) {
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = this.time * 20;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // rings
    this.rings = this.rings.filter((r) => (r.life += dt) < 0.5);
    for (const r of this.rings) {
      const t = r.life / 0.5;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = (1 - t) * 0.7;
      ctx.lineWidth = 6 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r * (1 + t * 0.7), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // particles
    this.particles = this.particles.filter((p) => (p.life += dt) < p.max);
    for (const p of this.particles) {
      p.vy += 160 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.star) sparkle(ctx, p.x, p.y, p.size * 1.6, p.life * 4);
      else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // floating text
    this.floaters = this.floaters.filter((f) => (f.life += dt) < 1.1);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const f of this.floaters) {
      if (f.life < 0) continue;
      const t = f.life / 1.1;
      const sc = f.life < 0.15 ? 0.6 + (f.life / 0.15) * 0.5 : 1.1 - Math.min(0.1, (f.life - 0.15) * 0.4);
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.font = `700 ${f.size * sc}px ${this.font}`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(30,20,80,0.55)";
      ctx.strokeText(f.text, f.x, f.y - t * 36);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - t * 36);
    }
    ctx.globalAlpha = 1;

    // soft flash for big merges
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,240,200,${this.flash})`;
      ctx.fillRect(L, T, R - L, B - T);
      this.flash = Math.max(0, this.flash - dt * 0.9);
    }
  }
}

function easeOut(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

function poly(ctx: CanvasRenderingContext2D, p: number[]) {
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.closePath();
  ctx.fill();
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
