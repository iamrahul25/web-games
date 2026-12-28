import type { ReactNode } from "react";
import GameIcon from "@/components/GameIcon";

/** The symbols a category can have as its "icon". White, 24 x 24, on a square in the category's color. */
export const SYMBOLS: Record<string, ReactNode> = {
  flame: <path d="M12 2.5c.6 3.4 5.7 5.7 5.7 11.2a5.7 5.7 0 0 1-11.4 0c0-2.3 1-3.9 2.3-5.2.2 1.5.9 2.4 1.7 2.7-.1-3.2.3-6.4 1.7-8.7Z" />,
  sparkle: <path d="m10.5 3 2.1 6.4 6.4 2.1-6.4 2.1-2.1 6.4-2.1-6.4L2 11.5l6.4-2.1ZM19 2l.9 2.6 2.6.9-2.6.9L19 9l-.9-2.6-2.6-.9 2.6-.9Z" />,
  trophy: <path d="M7 3.5h10V5h3.2v2.5a4 4 0 0 1-3.7 4 5 5 0 0 1-3.2 2.9V17H16v3.3H8V17h2.7v-2.6a5 5 0 0 1-3.2-2.9 4 4 0 0 1-3.7-4V5H7Zm0 3.2H5.6v.8c0 .9.6 1.7 1.4 2.1Zm10 0v2.9c.8-.4 1.4-1.2 1.4-2.1v-.8Z" />,
  dice: <path d="M6.5 3.3h11a3.2 3.2 0 0 1 3.2 3.2v11a3.2 3.2 0 0 1-3.2 3.2h-11a3.2 3.2 0 0 1-3.2-3.2v-11a3.2 3.2 0 0 1 3.2-3.2Zm1.7 3.2a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7.6 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM12 10.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm-3.8 3.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7.6 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z" />,
  rook: <path d="M5.5 3.3h3v2.2h2V3.3h3v2.2h2V3.3h3v5.9l-2.1 1.8.7 5.5H6.9l.7-5.5-2.1-1.8ZM4.8 18h14.4v2.7H4.8Z" />,
  cube: <path d="m12 2.3 8.2 4.5L12 11.3 3.8 6.8ZM3 8.5l8.1 4.5v8.6L3 17.1Zm18 0v8.6l-8.1 4.5V13Z" />,
  jigsaw: <path d="M20.2 11.2H19V7.3A1.9 1.9 0 0 0 17.1 5.4H13V4a2.3 2.3 0 0 0-4.6 0v1.4H4.5a1.9 1.9 0 0 0-1.9 1.9v3.6h1.3a2.5 2.5 0 0 1 0 5H2.6v3.7a1.9 1.9 0 0 0 1.9 1.9h3.7v-1.3a2.5 2.5 0 0 1 5 0v1.3h3.9a1.9 1.9 0 0 0 1.9-1.9v-3.8h1.2a2.3 2.3 0 0 0 0-4.6Z" />,
  bolt: <path d="M14 2 4.7 13.7h5.9L9 22l10.3-12.4h-6.2Z" />,
  flag: <path d="M3.5 2.5h2.2v19H3.5ZM7 3.5h4.5v3.8H7Zm9 0h4.5v3.8H16Zm-4.5 3.8H16v3.8h-4.5ZM7 11.1h4.5v3.8H7Zm9 0h4.5v3.8H16Z" />,
  players: <path d="M7.8 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm8.6 0a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM1.7 19.7c0-3.9 2.5-6.6 6.1-6.6s6.1 2.7 6.1 6.6Zm14 0c.1-2.5-.7-4.7-2-6.1.8-.3 1.7-.5 2.7-.5 3.5 0 5.9 2.7 5.9 6.6Z" />,
  globe: <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19ZM3 12h18M12 2.9c2.7 2.6 4 5.6 4 9.1s-1.3 6.5-4 9.1c-2.7-2.6-4-5.6-4-9.1s1.3-6.5 4-9.1Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />,
  joystick: <path d="M12 2.3a4.2 4.2 0 0 1 1.3 8.2v4.3H19a2.2 2.2 0 0 1 2.2 2.2v4H2.8v-4A2.2 2.2 0 0 1 5 14.8h5.7v-4.3A4.2 4.2 0 0 1 12 2.3Z" />,
  letters: <path d="M2.5 18.5 7.3 6l4.8 12.5M4.2 14.5h6.2M15.3 9.2 19 6.2v12.3" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />,
  bulb: <path d="M12 2.2a7.2 7.2 0 0 0-4 13.2v2.1h8v-2.1a7.2 7.2 0 0 0-4-13.2ZM8.3 19h7.4v.9a2 2 0 0 1-2 2h-3.4a2 2 0 0 1-2-2Z" />,
  leaf: <path d="M20.8 3.2C10.8 3.2 4.2 6.9 4.2 13.6c0 1.2.3 2.3.8 3.2L3 20.2l1.9 1.1 1.9-3.1c1 .5 2.2.8 3.6.8 7.4 0 10.4-6.7 10.4-15.8Zm-4.3 4.3c-3 2.9-5.4 5-9.3 9.3l-.9-.8c3-4 6.1-6.5 10.2-8.5Z" />,
  star: <path d="m12 2.3 2.9 6.3 6.8.8-5 4.7 1.3 6.8-6-3.4-6 3.4 1.3-6.8-5-4.7 6.8-.8Z" />,
  heart: <path d="M12 21C5.6 16.6 2.3 13 2.3 8.9A5.2 5.2 0 0 1 12 6.3a5.2 5.2 0 0 1 9.7 2.6C21.7 13 18.4 16.6 12 21Z" />,
  crown: <path d="M2.5 6.5 7.3 10 12 3.5 16.7 10l4.8-3.5-1.9 10.5H4.4ZM4.7 18.5h14.6v2.5H4.7Z" />,
  target: <path d="M12 2.3a9.7 9.7 0 1 1 0 19.4 9.7 9.7 0 0 1 0-19.4Zm0 3a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4Zm0 3.2a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z" />,
  clock: <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19Zm-1.3 4.3v5.9l4.2 2.6 1.3-2.1-2.9-1.8V6.8Z" />,
};

/** A category's icon: one of the symbols, or a game's own icon if `icon` is the slug of a game. */
export default function CategoryIcon({ icon, color, size }: { icon: string; color: string; size: number }) {
  const symbol = SYMBOLS[icon];
  if (!symbol) return <GameIcon slug={icon} size={size} className="flex-none rounded-lg" />;
  return (
    <span aria-hidden className="grid flex-none place-items-center text-white" style={{ width: size, height: size, borderRadius: size * 0.3, background: color }}>
      <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd">
        {symbol}
      </svg>
    </span>
  );
}
