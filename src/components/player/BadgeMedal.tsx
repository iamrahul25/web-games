import type { Glyph, Tier } from "@/lib/player/badges";

const GLYPHS: Record<Glyph, React.ReactNode> = {
  spark: <path d="M12 2.5l2.1 6.4 6.4 2.1-6.4 2.1L12 19.5l-2.1-6.4L3.5 11l6.4-2.1z" />,
  star: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" />,
  stars: (
    <>
      <path d="M9 6l1.8 3.9 4.2.5-3.1 2.9.8 4.2L9 15.4l-3.7 2.1.8-4.2L3 10.4l4.2-.5z" />
      <path d="M17.5 3l.9 2 2.1.2-1.6 1.5.4 2.1-1.8-1-1.9 1 .4-2.1-1.6-1.5 2.2-.2z" />
    </>
  ),
  flame: <path d="M12 2.5c.5 3.2 4.5 5.3 4.5 10a4.5 4.5 0 0 1-9 0c0-2.2 1.2-3.7 2.2-4.7.2 1.4.9 2.5 1.9 2.9-.6-2.6-.1-5.7.4-8.2zM12 21.5a6.5 6.5 0 0 0 6.5-6.5" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  trophy: <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />,
  crown: <path d="M3.5 8l4.3 3.5L12 5l4.2 6.5L20.5 8l-1.8 10H5.3zM5.5 19.5h13v1.5h-13z" />,
  shield: <path d="M12 2.8l7.5 3v5.7c0 4.6-3.2 8.3-7.5 9.7-4.3-1.4-7.5-5.1-7.5-9.7V5.8zm-1.2 12.5l5.4-5.4-1.4-1.4-4 4-1.8-1.8-1.4 1.4z" />,
  moon: <path d="M15.5 3.2A8.8 8.8 0 1 0 20.8 15 7 7 0 0 1 15.5 3.2z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  heart: <path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6c0 5.9-8 10.6-8 10.6z" />,
  bolt: <path d="M13.5 2.5L5 13.5h6l-1 8 8.5-11h-6z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5.2l3.5 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  medal: (
    <>
      <path d="M7 2.5h3.5L12 6l1.5-3.5H17l-3 6.2A6 6 0 1 1 10 8.7z" opacity=".55" />
      <circle cx="12" cy="15" r="5" />
    </>
  ),
};

/** A round, tier-coloured medal with the badge's glyph. Locked medals are grey. */
export default function BadgeMedal({ tier, glyph, locked, size = 64 }: { tier: Tier; glyph: Glyph; locked?: boolean; size?: number }) {
  return (
    <span className={`pl-medal pl-tier-${tier}${locked ? " is-locked" : ""}`} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 24 24" width={size * 0.46} height={size * 0.46} fill="currentColor">
        {GLYPHS[glyph]}
      </svg>
    </span>
  );
}

export function FlameIcon({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path fill="#FF7A1A" d="M12 1.8c.6 3.6 5.6 5.8 5.6 11.2a5.6 5.6 0 0 1-11.2 0c0-2.6 1.4-4.4 2.6-5.5.2 1.6 1 2.9 2.2 3.4-.7-3-.1-6.3.8-9.1z" />
      <path fill="#FFD23F" d="M12 12.2c1.6 1.3 2.8 2.6 2.8 4.4a2.8 2.8 0 0 1-5.6 0c0-1.3.9-2.4 2.8-4.4z" />
    </svg>
  );
}
