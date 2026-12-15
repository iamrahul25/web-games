"use client";

/** Small pieces the home page's sections share. */
import Link from "next/link";
import { PREVIEWS } from "@/components/home/previews";
import { playPath } from "@/games/links";
import type { GameEntry } from "@/games/registry";
import { toggleSaved } from "@/lib/home-lists";

/** A stroked 24x24 icon. */
export function Icon({ children, width = 2, className = "" }: { children: React.ReactNode; width?: number; className?: string }) {
  return (
    <svg className={`ic ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}
/** A filled 24x24 icon. */
export function Solid({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg className={`ic ${className}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export const HEART = "M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z";
export const FLAME = "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3 0 1.4 1.1 2.5 2.5 2.5z";
export const TROPHY = "M7 3h10v5a5 5 0 0 1-10 0V3zM5 4h2v3H5a1.5 1.5 0 0 1 0-3zM17 4h2a1.5 1.5 0 0 1 0 3h-2V4zM11 13h2v4h-2zM8 18h8a1 1 0 0 1 1 1v2H7v-2a1 1 0 0 1 1-1z";

export const Chevron = ({ className }: { className?: string }) => (
  <Icon width={2.4} className={className}>
    <path d="M9 6l6 6-6 6" />
  </Icon>
);
export const Cross = () => (
  <Icon width={2.2} className="ic-s">
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
export const Dice = () => (
  <Icon>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" />
  </Icon>
);
export const HomeIcon = () => (
  <Icon>
    <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
  </Icon>
);
export const TrendIcon = () => (
  <Icon>
    <path d="M22 7l-8.5 8.5-5-5L2 17" />
    <path d="M16 7h6v6" />
  </Icon>
);

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Oolo home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-l" src="/home/logo-light.svg" alt="" width={89} height={32} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-d" src="/home/logo-dark.svg" alt="" width={89} height={32} />
    </Link>
  );
}

/** The game's animated scene, filling the nearest positioned box. */
export function Scene({ slug }: { slug: string }) {
  const Preview = PREVIEWS[slug];
  return <span className="scene">{Preview && <span><Preview /></span>}</span>;
}

/** A game in the All games grid. */
export function GameCard({ g, saved }: { g: GameEntry; saved: boolean }) {
  return (
    <div className="gc">
      <Link className="gc-l" href={playPath(g.slug)} aria-label={`Play ${g.title}`}>
        <span className="gc-a">
          <Scene slug={g.slug} />
        </span>
        <span className="gc-b">
          <span className="gc-n">{g.title}</span>
          <span className="gc-d">{g.tagline}</span>
          <span className="gc-f">
            <span className="gc-t">
              {g.tags.slice(0, 3).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </span>
            {g.levels && <span className="lv">{g.levels} levels</span>}
          </span>
        </span>
      </Link>
      <button type="button" className="sv" aria-label={`Save ${g.title}`} aria-pressed={saved} onClick={() => toggleSaved(g.slug)}>
        <span>
          <Solid d={HEART} />
        </span>
      </button>
    </div>
  );
}
