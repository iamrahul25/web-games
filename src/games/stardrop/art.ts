"use client";

import { TIERS } from "./physics";

/** [highlight, body, shade] per tier. */
export const PALETTE: [string, string, string][] = [
  ["#fffbe0", "#fde68a", "#f2b33d"], // Stardust
  ["#f0f9ff", "#93d5fb", "#3a9bd9"], // Comet
  ["#ffffff", "#d7dde6", "#8792a3"], // Moon
  ["#f8ebdc", "#cfae8b", "#8a6748"], // Mercury
  ["#ffd9b8", "#f4834a", "#b4482a"], // Mars
  ["#fff4cf", "#f6c55d", "#c2862b"], // Venus
  ["#d4e7ff", "#4f8ff2", "#21459e"], // Earth
  ["#d9dcff", "#5b5cf0", "#2c2a8c"], // Neptune
  ["#dcfbf4", "#6fe0cc", "#1f8f80"], // Uranus
  ["#fff6cf", "#ecc35a", "#a8792a"], // Saturn
  ["#ffeedd", "#f5a066", "#b25a32"], // Jupiter
  ["#fffdf0", "#ffd84d", "#ff8a1f"], // Sun
];

/** Extra room around the circle for rings and glow, as a fraction of r. */
export const PAD = [0.5, 0.25, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.75, 0.15, 0.55];

function seeded(n: number) {
  let s = n * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Rotating surface: drawn inside the circle, centred at 0,0. */
function surface(ctx: CanvasRenderingContext2D, tier: number, r: number) {
  const [hi, body, shade] = PALETTE[tier];
  const rnd = seeded(tier + 3);
  const blob = (x: number, y: number, rx: number, ry: number, color: string, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  const bands = (colors: string[], alpha: number) => {
    colors.forEach((c, i) => {
      const y = -r + ((i + 0.5) * 2 * r) / colors.length;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(0, y, r * 1.2, (r / colors.length) * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  };
  switch (tier) {
    case 0:
      for (let i = 0; i < 5; i++) blob((rnd() - 0.5) * r * 1.2, (rnd() - 0.5) * r * 1.2, r * 0.12, r * 0.12, "#fff", 0.7);
      break;
    case 1:
      for (let i = 0; i < 6; i++) blob((rnd() - 0.5) * r * 1.3, (rnd() - 0.5) * r * 1.3, r * 0.14, r * 0.1, hi, 0.6);
      break;
    case 2:
    case 3:
      for (let i = 0; i < 7; i++) {
        const x = (rnd() - 0.5) * r * 1.5;
        const y = (rnd() - 0.5) * r * 1.5;
        const cr = r * (0.08 + rnd() * 0.12);
        blob(x, y, cr, cr, shade, 0.35);
        blob(x - cr * 0.2, y - cr * 0.25, cr * 0.7, cr * 0.7, hi, 0.35);
      }
      break;
    case 4:
      for (let i = 0; i < 5; i++) blob((rnd() - 0.5) * r * 1.4, (rnd() - 0.3) * r * 1.2, r * (0.15 + rnd() * 0.2), r * 0.12, shade, 0.4);
      blob(0, -r * 0.92, r * 0.45, r * 0.18, "#fff", 0.85);
      break;
    case 5:
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = hi;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = r * 0.09;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc((rnd() - 0.5) * r, (rnd() - 0.5) * r * 1.4, r * (0.35 + rnd() * 0.4), Math.PI * (0.1 + rnd() * 0.3), Math.PI * (0.7 + rnd() * 0.3));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      break;
    case 6: {
      const land = ["#57c27a", "#3fa864", "#6fd08c"];
      for (let i = 0; i < 6; i++) blob((rnd() - 0.5) * r * 1.4, (rnd() - 0.5) * r * 1.4, r * (0.18 + rnd() * 0.22), r * (0.12 + rnd() * 0.18), land[i % 3], 0.95);
      for (let i = 0; i < 4; i++) blob((rnd() - 0.5) * r * 1.5, (rnd() - 0.5) * r * 1.5, r * 0.25, r * 0.07, "#fff", 0.7);
      break;
    }
    case 7:
      bands([body, shade, body, hi, body, shade, body], 0.35);
      blob(r * 0.35, r * 0.3, r * 0.2, r * 0.12, "#1e1b4b", 0.5);
      break;
    case 8:
      bands([hi, body, hi, body, hi], 0.3);
      break;
    case 9:
      bands([hi, shade, body, hi, shade, body, hi, shade], 0.35);
      break;
    case 10:
      bands([hi, shade, hi, body, shade, hi, body, shade, hi], 0.45);
      blob(r * 0.3, r * 0.35, r * 0.24, r * 0.14, "#c2410c", 0.75);
      break;
    case 11:
      for (let i = 0; i < 9; i++) blob((rnd() - 0.5) * r * 1.5, (rnd() - 0.5) * r * 1.5, r * 0.16, r * 0.16, "#fff3b0", 0.45);
      break;
  }
}

function ring(ctx: CanvasRenderingContext2D, r: number, front: boolean) {
  ctx.save();
  ctx.rotate(-0.28);
  ctx.lineCap = "round";
  for (const [w, col, a] of [
    [r * 0.2, "#d6b26a", 0.85],
    [r * 0.07, "#fff3c4", 0.9],
  ] as const) {
    ctx.strokeStyle = col;
    ctx.globalAlpha = a;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.6, r * 0.42, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Static back layer: glow, back half of the ring, and the lit body gradient. */
export function drawBase(ctx: CanvasRenderingContext2D, tier: number, r: number) {
  const [hi, body, shade] = PALETTE[tier];
  if (tier === 0 || tier === 11) {
    const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * (1 + PAD[tier]));
    g.addColorStop(0, tier === 11 ? "rgba(255,200,60,0.55)" : "rgba(255,230,140,0.5)");
    g.addColorStop(1, "rgba(255,200,60,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * (1 + PAD[tier]), 0, Math.PI * 2);
    ctx.fill();
  }
  if (tier === 9) ring(ctx, r, false);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, hi);
  g.addColorStop(0.55, body);
  g.addColorStop(1, shade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Rolling layer: surface details clipped to the circle (rotate this one). */
export function drawSurface(ctx: CanvasRenderingContext2D, tier: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();
  surface(ctx, tier, r);
  ctx.restore();
}

/** Static front layer: terminator shade, gloss, front of the ring, face. */
export function drawTop(ctx: CanvasRenderingContext2D, tier: number, r: number, awake: boolean) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();
  const s = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.5, 0, 0, r * 1.05);
  s.addColorStop(0, "rgba(0,0,0,0)");
  s.addColorStop(1, "rgba(20,10,50,0.32)");
  ctx.fillStyle = s;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.48, r * 0.3, r * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (tier === 9) ring(ctx, r, true);
  face(ctx, tier, r, awake);
}

/** Draw a whole body centred at 0,0 (radius r) with its surface rotated by `angle`. */
export function drawBody(ctx: CanvasRenderingContext2D, tier: number, r: number, angle: number, awake: boolean) {
  drawBase(ctx, tier, r);
  ctx.save();
  ctx.rotate(angle);
  drawSurface(ctx, tier, r);
  ctx.restore();
  drawTop(ctx, tier, r, awake);
}

/** Sleepy, content little face; eyes open briefly when a body is first made. */
function face(ctx: CanvasRenderingContext2D, tier: number, r: number, awake: boolean) {
  const ink = tier === 6 || tier === 7 ? "#14123a" : "#3a2418";
  const ex = r * 0.3;
  const ey = r * 0.05;
  const es = Math.max(1.4, r * 0.085);
  ctx.lineCap = "round";
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = Math.max(1.2, r * 0.065);
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    if (awake) {
      ctx.arc(sx * ex, ey, es, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(sx * ex - es * 0.3, ey - es * 0.35, es * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ink;
    } else {
      // closed, content eyes: gentle downward arcs
      ctx.arc(sx * ex, ey - es * 0.3, es * 1.05, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }
  // blush
  ctx.fillStyle = "rgba(255,120,150,0.35)";
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * r * 0.5, r * 0.25, r * 0.13, r * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // mouth
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.beginPath();
  if (awake) ctx.arc(0, r * 0.2, r * 0.09, Math.PI * 0.05, Math.PI * 0.95);
  else ctx.arc(0, r * 0.18, r * 0.07, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

/** Draw a tier at a given pixel radius into a small standalone canvas (for HUD icons). */
export function paintIcon(canvas: HTMLCanvasElement, tier: number, size: number) {
  const dpr = typeof window === "undefined" ? 1 : Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);
  const r = size / 2 / (1 + Math.max(0.1, PAD[tier] * 0.8));
  drawBody(ctx, tier, r, 0, false);
}

export const tierName = (t: number) => TIERS[t].name;
