"use client";

import { useSyncExternalStore } from "react";

/**
 * Full-screen switch. Puts the whole page in full screen; because the site moves between pages without a reload,
 * it stays in full screen when a game is opened. Hidden where the browser has no full-screen support (iPhone
 * Safari), so it never shows a button that does nothing.
 */
type Doc = Document & { webkitFullscreenElement?: Element | null; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => Promise<void> };
type El = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

/**
 * The document to put in full screen: this page's, or, when this page is the game inside the developer recording
 * frame (RatioFrame), the outer page's, so the whole black frame fills the screen and keeps its shape.
 */
function doc(): Doc {
  try {
    const top = window.parent !== window ? window.parent.document : null;
    if (top?.documentElement.hasAttribute("data-oolo-frame")) return top as Doc;
  } catch {
    /* parent not same-origin */
  }
  return document as Doc;
}
const supported = () => !!(doc().fullscreenEnabled || doc().webkitFullscreenEnabled);
const active = () => !!(doc().fullscreenElement || doc().webkitFullscreenElement);

function subscribe(cb: () => void) {
  const d = doc();
  d.addEventListener("fullscreenchange", cb);
  d.addEventListener("webkitfullscreenchange", cb);
  return () => {
    d.removeEventListener("fullscreenchange", cb);
    d.removeEventListener("webkitfullscreenchange", cb);
  };
}

function toggle() {
  const d = doc();
  if (active()) {
    (d.exitFullscreen ?? d.webkitExitFullscreen)?.call(d)?.catch?.(() => {});
  } else {
    const el = d.documentElement as El;
    (el.requestFullscreen ?? el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {});
  }
}

export default function FullscreenToggle({ className = "", size = 20 }: { className?: string; size?: number }) {
  // "unsupported" on the server and before hydration, so the first render matches.
  const state = useSyncExternalStore(
    subscribe,
    () => (supported() ? (active() ? "on" : "off") : "unsupported"),
    () => "unsupported",
  );
  if (state === "unsupported") return null;
  const on = state === "on";
  const label = on ? "Exit full screen" : "Full screen";
  return (
    <button type="button" onClick={toggle} aria-label={label} aria-pressed={on} title={label} className={`grid cursor-pointer place-items-center ${className}`}>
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
