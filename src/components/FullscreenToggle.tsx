"use client";

import { useSyncExternalStore } from "react";
import { canFullscreen, enterFullscreen, exitFullscreen, isFullscreen, onFullscreenChange } from "@/lib/fullscreen";

/**
 * Full-screen switch. Puts the whole page in full screen; because the site moves between pages without a reload,
 * it stays in full screen when a game is opened. Hidden where the browser has no full-screen support (iPhone
 * Safari), so it never shows a button that does nothing.
 */
export default function FullscreenToggle({ className = "", size = 20 }: { className?: string; size?: number }) {
  // "unsupported" on the server and before hydration, so the first render matches.
  const state = useSyncExternalStore(
    onFullscreenChange,
    () => (canFullscreen() ? (isFullscreen() ? "on" : "off") : "unsupported"),
    () => "unsupported",
  );
  if (state === "unsupported") return null;
  const on = state === "on";
  const label = on ? "Exit full screen" : "Full screen";
  return (
    <button type="button" onClick={on ? exitFullscreen : enterFullscreen} aria-label={label} aria-pressed={on} title={label} className={`grid cursor-pointer place-items-center ${className}`}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {on ? (
          // Corners pointing in: leave full screen.
          <path d="M9 3.5V7a2 2 0 0 1-2 2H3.5M20.5 9H17a2 2 0 0 1-2-2V3.5M15 20.5V17a2 2 0 0 1 2-2h3.5M3.5 15H7a2 2 0 0 1 2 2v3.5" />
        ) : (
          // Corners pointing out: go full screen.
          <path d="M3.5 8.5V6a2.5 2.5 0 0 1 2.5-2.5h2.5M15.5 3.5H18A2.5 2.5 0 0 1 20.5 6v2.5M20.5 15.5V18a2.5 2.5 0 0 1-2.5 2.5h-2.5M8.5 20.5H6A2.5 2.5 0 0 1 3.5 18v-2.5" />
        )}
      </svg>
    </button>
  );
}
