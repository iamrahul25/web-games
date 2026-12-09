"use client";

import { useEffect, useRef } from "react";

/** Counts the number up from 0 once, on first load. The server renders the final value, so search engines and no-JS visitors see it as-is. */
function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now() + 250;
    const dur = 1400;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = `${Math.round(to * eased)}${t >= 1 ? suffix : ""}`;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    el.textContent = "0";
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = `${to}${suffix}`;
    };
  }, [to, suffix]);
  return (
    <span ref={ref} className="home-count">
      {to}
      {suffix}
    </span>
  );
}

/** One word that slides up out of a mask, with its own delay. */
function Word({ children, d, className = "" }: { children: React.ReactNode; d: number; className?: string }) {
  return (
    <span className="home-word">
      <span className={`home-word-in ${className}`} style={{ "--d": `${d}ms` } as React.CSSProperties}>
        {children}
      </span>
    </span>
  );
}

/**
 * The hero headline.
 * cursorSize: size of the animated cursor next to "click", as a CSS length. Use em so it scales with the headline
 * (0.55em is about half the letter height of the headline).
 */
export default function HeroHeadline({ cursorSize = "0.55em" }: { cursorSize?: string }) {
  return (
    <>
      <p className="home-badge home-rise inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-semibold" style={{ "--d": "0ms" } as React.CSSProperties}>
        <span className="home-live" aria-hidden />
        More games coming soon
      </p>
      <h1
        className="text-[34px] leading-[1.08] font-extrabold tracking-[-0.025em] sm:text-[40px] md:text-[36px] lg:text-[50px] xl:text-[60px]"
        style={{ "--cursor-size": cursorSize } as React.CSSProperties}
        aria-label="100+ free games. One click away."
      >
        <span aria-hidden>
          <Word d={80}>
            <CountUp to={100} suffix="+" />
          </Word>{" "}
          <Word d={160} className="home-marker">
            free
          </Word>{" "}
          <Word d={240}>games.</Word>
          <br />
          <Word d={340}>One</Word>{" "}
          <Word d={420} className="home-click-wrap">
            <span className="home-click">click</span>
            <svg className="home-squiggle" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden>
              <path d="M3 9 C 20 3, 32 13, 50 7 S 82 3, 98 8 S 112 10, 117 6" fill="none" stroke="#FDD535" strokeWidth="5" strokeLinecap="round" pathLength="1" />
            </svg>
            <span className="home-click-fx" aria-hidden>
              <span className="home-ripple" />
              <svg className="home-cursor" viewBox="0 0 24 24" aria-hidden>
                <path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#ffffff" stroke="#0b0b0f" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </span>
          </Word>{" "}
          <Word d={500}>away.</Word>
        </span>
      </h1>
    </>
  );
}
