"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { loadFrameRatio, type FrameRatio } from "@/lib/dev-mode";
import GameFrame from "./GameFrame";

/** Set on the top page's <html> while it shows a game in the recording frame. FullscreenToggle looks for it. */
export const FRAME_ATTR = "data-oolo-frame";

const SIZE: Record<Exclude<FrameRatio, "off">, [number, number]> = { "9x16": [9, 16], "16x9": [16, 9] };

/**
 * Developer recording frame (set on /developer). When a ratio is chosen, the game page shows itself in an iframe of
 * that shape, centred on black and as large as the window allows, so the game lays out exactly as it would on such
 * a screen. Inside the iframe the page renders normally. With the setting off, this does nothing.
 */
export default function RatioFrame({ children }: { children: ReactNode }) {
  const [ratio, setRatio] = useState<FrameRatio>("off");
  const [src, setSrc] = useState("");
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (window.self !== window.top) return; // already the framed copy
    const r = loadFrameRatio();
    if (r === "off") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the per-browser setting once
    setSrc(location.pathname + location.search + location.hash);
    setRatio(r);
  }, []);

  useEffect(() => {
    if (ratio === "off") return;
    const root = document.documentElement;
    root.setAttribute(FRAME_ATTR, ratio);
    const prev = root.style.overflow;
    root.style.overflow = "hidden";

    // Follow links taken inside the frame (home, another game) with the whole page.
    const frame = ref.current;
    const onLoad = () => {
      try {
        const inner = frame?.contentWindow?.location;
        if (inner && inner.pathname !== location.pathname) location.assign(inner.href);
      } catch {
        /* not same-origin */
      }
    };
    frame?.addEventListener("load", onLoad);
    return () => {
      root.removeAttribute(FRAME_ATTR);
      root.style.overflow = prev;
      frame?.removeEventListener("load", onLoad);
    };
  }, [ratio]);

  if (ratio === "off") return <>{children}</>;
  const [w, h] = SIZE[ratio];
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-black">
      <GameFrame
        ref={ref}
        src={src}
        title="Game"
        allow="fullscreen; autoplay"
        className="block border-0 bg-black"
        style={{ width: `min(100vw, calc(100dvh * ${w} / ${h}))`, height: `min(100dvh, calc(100vw * ${h} / ${w}))` }}
      />
    </div>
  );
}
