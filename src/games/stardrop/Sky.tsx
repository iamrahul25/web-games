"use client";

import { useEffect, useRef } from "react";

/** Bright cartoon sky: drifting puffy clouds, a soft sun and rising bubbles. */
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let clouds: { x: number; y: number; s: number; v: number }[] = [];
    let bubbles: { x: number; y: number; r: number; v: number; p: number }[] = [];
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      clouds = Array.from({ length: Math.max(4, Math.round(w / 260)) }, (_, i) => ({
        x: Math.random() * w,
        y: 30 + ((i * 137) % Math.max(1, h * 0.55)),
        s: 0.6 + Math.random() * 0.9,
        v: 4 + Math.random() * 8,
      }));
      bubbles = Array.from({ length: Math.round((w * h) / 38000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 3 + Math.random() * 9, v: 8 + Math.random() * 18, p: Math.random() * 6.28 }));
    };
    fit();
    window.addEventListener("resize", fit);

    const cloud = (x: number, y: number, s: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath();
      for (const [cx, cy, r] of [
        [0, 0, 26],
        [28, -12, 32],
        [60, -2, 26],
        [82, 8, 18],
        [-22, 10, 18],
      ]) {
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      ctx.rect(-22, 8, 104, 20);
      ctx.fill();
      ctx.restore();
    };

    let raf = 0;
    let last = performance.now();
    let t = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      // sun glow
      const sun = ctx.createRadialGradient(w * 0.85, h * 0.08, 0, w * 0.85, h * 0.08, Math.max(w, h) * 0.35);
      sun.addColorStop(0, "rgba(255,250,200,0.9)");
      sun.addColorStop(0.25, "rgba(255,240,170,0.35)");
      sun.addColorStop(1, "rgba(255,240,170,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
      // rolling hills at the bottom
      ctx.fillStyle = "rgba(255,170,200,0.35)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h - 70 - Math.sin(x / 140 + 1) * 26);
      ctx.lineTo(w, h);
      ctx.fill();
      ctx.fillStyle = "rgba(255,140,170,0.35)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h - 34 - Math.sin(x / 90) * 16);
      ctx.lineTo(w, h);
      ctx.fill();
      for (const cl of clouds) {
        if (!reduce) cl.x += cl.v * dt;
        if (cl.x > w + 120) cl.x = -140;
        cloud(cl.x, cl.y, cl.s);
      }
      for (const b of bubbles) {
        if (!reduce) b.y -= b.v * dt;
        if (b.y < -20) {
          b.y = h + 20;
          b.x = Math.random() * w;
        }
        const x = b.x + Math.sin(t * 0.8 + b.p) * 10;
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.beginPath();
        ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />;
}
