"use client";

import { useEffect, useRef } from "react";

/** Calm full-screen night sky: slowly twinkling stars and the odd shooting star. */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let stars: { x: number; y: number; r: number; p: number; s: number }[] = [];
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 5200);
      stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6.28, s: 0.4 + Math.random() * 1.2 }));
    };
    fit();
    window.addEventListener("resize", fit);
    let shoot: { x: number; y: number; life: number } | null = null;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = reduce ? 0.6 : 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(now / 1000 * s.s + s.p));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) {
        if (!shoot && Math.random() < dt * 0.06) shoot = { x: Math.random() * w * 0.8, y: Math.random() * h * 0.4, life: 0 };
        if (shoot) {
          shoot.life += dt;
          const t = shoot.life / 0.9;
          const x = shoot.x + t * 260;
          const y = shoot.y + t * 110;
          const grad = ctx.createLinearGradient(x - 80, y - 34, x, y);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(1, `rgba(255,255,255,${0.8 * (1 - t)})`);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x - 80, y - 34);
          ctx.lineTo(x, y);
          ctx.stroke();
          if (t >= 1) shoot = null;
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-0 h-full w-full" />;
}
