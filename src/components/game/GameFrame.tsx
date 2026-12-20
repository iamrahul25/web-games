"use client";

import { useLayoutEffect, useRef, type ComponentProps, type RefObject } from "react";
import { freezeGame } from "./freeze";

/**
 * An iframe that is closed when the player leaves its page, and opened again when they come back.
 *
 * The site keeps the last few pages in the document, hidden with display: none (Next's cacheComponents), so that going
 * back is instant. That does not stop an iframe: the game in it would play on, with its sound, timers and graphics
 * memory, and phones that run short of memory then show it black. React runs this effect's cleanup when the page is
 * hidden, so the frame is taken out of the document there, which ends everything in it. Putting it back loads its
 * src again. (Pointing the frame at about:blank instead would add a step to the player's Back button.)
 */
export default function GameFrame({ ref, ...props }: ComponentProps<"iframe"> & { ref: RefObject<HTMLIFrameElement | null> }) {
  // React removes this box, never the frame itself, so it does not mind that the frame is already gone.
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const home = box.current;
    const frame = ref.current;
    if (!home || !frame) return;
    if (frame.parentNode !== home) home.append(frame);
    return () => {
      // Tells the game it is hidden first: that is when many games save.
      freezeGame(frame);
      frame.remove();
    };
  }, [ref]);

  return (
    <div ref={box} className="contents">
      <iframe ref={ref} {...props} />
    </div>
  );
}
