"use client";

import { useEffect, useSyncExternalStore } from "react";
import { canFullscreen, enterFullscreen, exitFullscreen, isFullscreen, isImmersive, onFullscreenChange, onImmersiveChange, setImmersive } from "@/lib/fullscreen";

/** Hands the keyboard back to a game in a frame: the button that was pressed is gone, and the frame had lost the keys to it. */
const focusGame = () => document.querySelector<HTMLIFrameElement>("main iframe")?.focus();

function enter() {
  enterFullscreen();
  setImmersive(true);
  focusGame();
}

function leave() {
  setImmersive(false);
  exitFullscreen();
  focusGame();
}

/** Immersive mode, in the game bar: full screen and no bar. On iPhones, which have no full screen, it hides the bar. */
export function ImmersiveButton({ className = "", size = 20 }: { className?: string; size?: number }) {
  const full = useSyncExternalStore(onFullscreenChange, canFullscreen, () => true);
  const label = full ? "Immersive mode: full screen without this bar" : "Immersive mode: hide this bar";
  return (
    <button type="button" onClick={enter} aria-label={label} title={label} className={`cursor-pointer ${className}`}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M14.5 3.5h6v6M9.5 20.5h-6v-6M20.5 3.5l-7 7M3.5 20.5l7-7" />
      </svg>
    </button>
  );
}

/** The tab on the top edge that ends immersive mode. Leaving full screen (Esc, the back gesture) or the page ends it too. */
export function ImmersiveExit() {
  const on = useSyncExternalStore(onImmersiveChange, isImmersive, () => false);

  useEffect(() => {
    const off = onFullscreenChange(() => {
      if (!isFullscreen()) setImmersive(false);
    });
    return () => {
      off();
      setImmersive(false);
    };
  }, []);

  if (!on) return null;
  return (
    <button type="button" onClick={leave} aria-label="Exit immersive mode" title="Exit immersive mode" className="immersive-exit">
      <span className="immersive-exit-label">Show top bar</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
}
