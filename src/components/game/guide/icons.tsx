import type { ReactNode } from "react";
import { SYMBOLS } from "@/components/home/CategoryIcon";
import type { GuideIconName } from "@/games/rich-guides/types";

/** Line icons, 24 x 24. The filled ones come from the categories (SYMBOLS). */
const LINES: Record<string, ReactNode> = {
  home: <path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" />,
  games: <path d="M8 7h8a5 5 0 0 1 5 5l.5 4a2.5 2.5 0 0 1-4.5 1.7L15.5 16h-7L7 17.7A2.5 2.5 0 0 1 2.5 16L3 12a5 5 0 0 1 5-5ZM8 10v3M6.5 11.5h3M15.5 10.5h.01M17.5 12.5h.01" />,
  free: <path d="M3.5 12.5V5a1.5 1.5 0 0 1 1.5-1.5h7.5l8 8a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0ZM8 8h.01" />,
  noDownload: <path d="M12 4v6M12 14.5 8 10.7M12 14.5l1.5-1.4M5 19h12M4 4l16 16" />,
  noAds: <path d="M9 6h10a1.5 1.5 0 0 1 1.5 1.5V16M17 18H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 6M4 4l16 16M7 14l2-5 2 5M7.7 12.5h2.6" />,
  noSignup: <path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.4-4 3.3-6 7.5-6 1.2 0 2.3.2 3.3.5M15 19l2 2 4-4.5" />,
  friends: <path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19.5c.3-3.5 2.8-5.5 6.5-5.5s6.2 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.3c2 .8 3.3 2.5 3.5 5.2" />,
  person: <path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.4-4 3.3-6 7.5-6s7.1 2 7.5 6" />,
  bot: <path d="M6.5 8h11A2.5 2.5 0 0 1 20 10.5v6a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-6A2.5 2.5 0 0 1 6.5 8ZM12 8V4.5M12 4h.01M9 12.5v1M15 12.5v1M1.5 12.5v3M22.5 12.5v3" />,
  device: <path d="M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3ZM11 18h2M3.5 8.5v7M20.5 8.5v7" />,
  phone: <path d="M8.5 2.5h7A1.5 1.5 0 0 1 17 4v16a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V4a1.5 1.5 0 0 1 1.5-1.5ZM11 18.5h2" />,
  tablet: <path d="M5.5 3h13A1.5 1.5 0 0 1 20 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3ZM10.5 18h3" />,
  pc: <path d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 16H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 4ZM12 16v4M8 20h8" />,
  hotel: <path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21M3 21h18M10 21v-4h4v4M9 7.5h.01M12 7.5h.01M15 7.5h.01M9 11.5h.01M12 11.5h.01M15 11.5h.01" />,
  trade: <path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" />,
  gavel: <path d="m13.5 3.5 6 6M11 6l6 6M12.3 4.7 10 10l3 3 5.3-2.3M11.5 11.5 4 19M12 21h9" />,
  save: <path d="M5.5 3.5h10l5 5v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM8 3.5V8h6.5V3.5M7.5 20.5v-6.5h9v6.5" />,
  search: <path d="M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15.8 15.8l5 5" />,
  question: <path d="M7.5 8a4.5 4.5 0 1 1 6.8 3.9c-1.5.9-2.3 1.7-2.3 3.3M12 20h.01" strokeWidth="3.2" />,
  info: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.5M12 7.5h.01" />,
  map: <path d="M12 21.5c4.5-4.7 7-8.3 7-11.5a7 7 0 1 0-14 0c0 3.2 2.5 6.8 7 11.5ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  chat: <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 9h8M8 12.5h5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export const PLAY = <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />;

/** An icon by its name. `art` is the game's file of drawings, for names that start with "art:". */
export default function GuideIcon({ name, size = 20, art, className = "" }: { name: GuideIconName; size?: number; art?: string; className?: string }) {
  if (name.startsWith("art:")) {
    return (
      <svg width={size} height={size} className={`flex-none ${className}`} aria-hidden>
        <use href={`${art}#${name.slice(4)}`} />
      </svg>
    );
  }
  const line = LINES[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`flex-none ${className}`}
      {...(line ? { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } : { fill: "currentColor", fillRule: "evenodd" })}
      aria-hidden
    >
      {name === "play" ? PLAY : (line ?? SYMBOLS[name])}
    </svg>
  );
}

/** An icon on a soft square in its own colour. Drawings get a white square, which they are made for. */
export function IconTile({ name, color, art, size = 44 }: { name: GuideIconName; color: string; art?: string; size?: number }) {
  const drawing = name.startsWith("art:");
  return (
    <span className={`guide-tile ${drawing ? "is-art" : ""}`} style={{ "--tone": color, width: size, height: size } as React.CSSProperties}>
      <GuideIcon name={name} art={art} size={Math.round(size * (drawing ? 0.76 : 0.55))} />
    </span>
  );
}
