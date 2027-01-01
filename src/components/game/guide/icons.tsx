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
  mouse: <path d="M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6ZM12 7v3.5" />,
  tap: <path d="M9 21.5 5 15.7a1.8 1.8 0 0 1 2.8-2.2L9.5 15V7a1.8 1.8 0 0 1 3.6 0v5l4.4 1a2.5 2.5 0 0 1 2 2.9l-.9 5.6M6 9a5.3 5.3 0 1 1 10.6 0" />,
  keys: <path d="M3.5 6h17A1.5 1.5 0 0 1 22 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 16.5v-9A1.5 1.5 0 0 1 3.5 6ZM6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />,
  undo: <path d="M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" />,
  repeat: <path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" />,
  eye: <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  shield: <path d="M12 3l7.5 2.8v5.4c0 4.6-3.1 8.2-7.5 9.8-4.4-1.6-7.5-5.2-7.5-9.8V5.8Z" />,
  lock: <path d="M6 11h12a1 1 0 0 1 1 1v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1 1 0 0 1 1-1ZM8 11V7.5a4 4 0 0 1 8 0V11M12 15v2" />,
  key: <path d="M8 20a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM11.2 12.3 20 3.5M16 7.5l3 3M8 15.5h.01" />,
  coin: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5v9M14.5 9.5c-.4-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.9 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.5-1.6" />,
  palette: <path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.6-2.2-.5-1.5.4-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10ZM7.5 11h.01M10.5 7.5h.01M15 7.5h.01" />,
  scissors: <path d="M6 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8 8l12 10M8 16 20 6" />,
  loop: <path d="M8 20H6a3 3 0 0 1-3-3v-4h6M6 13V9a6 6 0 0 1 12 0v3a5 5 0 0 1-5 5h-1M15 14l-3 3 3 3" />,
  bomb: <path d="M10.5 21a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15.5 9l2-2M17 4.5c1-1.5 3-1.5 4 0M7 13a3.5 3.5 0 0 1 2.5-2.5" />,
  grid: <path d="M4.5 4h15a.5.5 0 0 1 .5.5v15a.5.5 0 0 1-.5.5h-15a.5.5 0 0 1-.5-.5v-15a.5.5 0 0 1 .5-.5ZM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16" />,
  layers: <path d="m12 3 9 5-9 5-9-5ZM3 12.5l9 5 9-5M3 16.8l9 5 9-5" />,
  ruler: <path d="M3 8h18v8H3ZM7 8v3M11 8v4M15 8v3M19 8v4" />,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  camera: <path d="M4 7.5h3.5L9 5h6l1.5 2.5H20A1.5 1.5 0 0 1 21.5 9v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5ZM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  wheel: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 10.5l6 1M20.5 10.5l-6 1M12 14.5V21" />,
  fuel: <path d="M5 21V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V21M3.5 21h12M5 10.5h9M14 13h2a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 0 3 0V8.5L17.5 5.5" />,
  wrench: <path d="M14.5 6.5a4.5 4.5 0 0 1 6-.5l-3.3 3.3-2-.5-.5-2ZM20.8 5.8a5 5 0 0 1-6.8 6.2L7 19a2.1 2.1 0 0 1-3-3l7-7a5 5 0 0 1 6.2-6.8" />,
  chart: <path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6" />,
  hourglass: <path d="M6 3h12M6 21h12M7 3v3.5c0 2.5 5 4 5 5.5s-5 3-5 5.5V21M17 3v3.5c0 2.5-5 4-5 5.5s5 3 5 5.5V21" />,
  drop: <path d="M12 3c4 4.8 6.5 8 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 11 8 7.8 12 3ZM9 15a3 3 0 0 0 2.5 2.8" />,
  mountain: <path d="M2.5 19.5 9 7l4 7 2.5-4 6 9.5ZM7.2 10.5l2 1.5 1.5-2" />,
  compass: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15.5 8.5l-2 5-5 2 2-5Z" />,
  rocket: <path d="M12 2.5c3.5 2.5 5 6 4.5 11h-9c-.5-5 1-8.5 4.5-11ZM7.5 11 4.5 14.5v3.5l3.5-2M16.5 11l3 3.5v3.5l-3.5-2M10 17l2 4.5 2-4.5M12 9h.01" />,
  wind: <path d="M3 9h11a3 3 0 1 0-3-3M3 13h15.5a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2" />,
  snow: <path d="M12 2.5v19M3.8 7.3l16.4 9.4M20.2 7.3 3.8 16.7M9.5 4 12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5" />,
  ball: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM7.5 9.5A5 5 0 0 1 11 7" />,
  sound: <path d="M11 5 6.5 9H3v6h3.5L11 19ZM15 9.5a3.5 3.5 0 0 1 0 5M17.8 6.7a7.5 7.5 0 0 1 0 10.6" />,
  magnet: <path d="M5 4h4v8a3 3 0 0 0 6 0V4h4v8a7 7 0 0 1-14 0ZM5 8h4M15 8h4" />,
  pencil: <path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.5ZM14.5 6l3.5 3.5" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3.6-3.6a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.6 3.6a4 4 0 0 0 5.7 5.7l1.6-1.6" />,
  qr: <path d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2.5v2.5H14ZM20 14v2M17.5 20H20v-1.5M14 20h.01" />,
  wifi: <path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.8a9 9 0 0 1 12.4 0M9 16.3a4.5 4.5 0 0 1 6 0M12 20h.01" />,
  swap: <path d="M8 3.5v17M8 3.5 4 7.5M8 3.5l4 4M16 20.5v-17M16 20.5l-4-4M16 20.5l4-4" />,
  tilt: <path d="M7 8.5 15 4.5a1 1 0 0 1 1.3.5l4 9a1 1 0 0 1-.5 1.3l-8 4a1 1 0 0 1-1.3-.5l-4-9A1 1 0 0 1 7 8.5ZM3 15v4h4M21 8.5v-4h-4" />,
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
