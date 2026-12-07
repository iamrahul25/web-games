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
    this.scale = cssW / this.width;
    this.cache.clear();
  }

  /** world-unit x for a client x */
  toWorldX(clientX: number): number {
    const r = this.canvas.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * this.width;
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
    const n = 10 + e.tier * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 60 + Math.random() * 90 + e.tier * 8;
      this.particles.push({
        x: e.x + Math.cos(a) * r * 0.6,
        y: e.y + Math.sin(a) * r * 0.6,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        life: 0,
        max: 0.6 + Math.random() * 0.5,
        size: 2 + Math.random() * 3 + e.tier * 0.25,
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
  }

  frame(
    dt: number,
    world: World,
    s: { aimX: number | null; cur: number; ready: number; danger: number; playing: boolean },
  ) {
    this.time += dt;
    const ctx = this.ctx;
    const W = this.width;
    const px = this.scale * this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(px, 0, 0, px, 0, 0);

    // jar glass
    const glass = ctx.createLinearGradient(0, 0, 0, JAR_H);
    glass.addColorStop(0, "rgba(255,255,255,0.025)");
    glass.addColorStop(0.15, "rgba(160,150,255,0.07)");
    glass.addColorStop(1, "rgba(120,110,255,0.13)");
    ctx.fillStyle = glass;
    roundRect(ctx, 0, DANGER_Y - 30, W, JAR_H - DANGER_Y + 30, 26);
    ctx.fill();
    ctx.strokeStyle = "rgba(220,215,255,0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();
    // inner reflection on the glass
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, DANGER_Y + 10);
    ctx.lineTo(14, JAR_H - 60);
    ctx.stroke();

    // danger line
    const warn = Math.min(1, s.danger / 1.2);
    const pulse = warn > 0 ? 0.5 + 0.5 * Math.sin(this.time * 12) : 0;
    ctx.setLineDash([10, 10]);
    ctx.lineDashOffset = -this.time * 12;
    ctx.strokeStyle = warn > 0 ? `rgba(255,${120 - pulse * 60},${140 - pulse * 60},${0.5 + pulse * 0.5})` : "rgba(255,255,255,0.16)";
    ctx.lineWidth = warn > 0 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(8, DANGER_Y);
    ctx.lineTo(W - 8, DANGER_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    // aim guide + held piece
    if (s.playing && s.aimX !== null) {
      const r = TIERS[s.cur].r;
      const x = Math.min(W - r, Math.max(r, s.aimX));
      let floor = JAR_H;
      for (const b of world.bodies) if (Math.abs(b.x - x) < b.r) floor = Math.min(floor, b.y - Math.sqrt(b.r * b.r - (b.x - x) ** 2));
      ctx.setLineDash([3, 9]);
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, DROP_Y + r + 6);
      ctx.lineTo(x, floor - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      const k = Math.min(1, s.ready);
      if (k > 0) this.drawBody(s.cur, x, DROP_Y + Math.sin(this.time * 2.4) * 2, 0.6 + 0.4 * easeOut(k), 0, false);
    }

    // bodies
    for (const b of world.bodies) {
      const full = TIERS[b.tier].r;
      const pop = b.age < 0.45 ? 1 + Math.sin((b.age / 0.45) * Math.PI) * 0.12 : 1;
      this.drawBody(b.tier, b.x, b.y, (b.r / full) * pop, b.angle, b.age < 1.3);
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
      ctx.fillRect(0, 0, W, JAR_H);
      this.flash = Math.max(0, this.flash - dt * 0.9);
    }
  }
}

function easeOut(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h - r);
  ctx.quadraticCurveTo(x, y + h, x + r, y + h);
  ctx.lineTo(x + w - r, y + h);
  ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
  ctx.lineTo(x + w, y);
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
