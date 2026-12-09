"use client";

import { useEffect, useRef, useState } from "react";

/** Small helpers shared by the React level games. */
export function UndoIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

/** Running clock for a level: starts on first move, freezes when solved. */
export function useClock(running: boolean, startedAt: number | null, frozenMs: number | null): number {
  const [now, setNow] = useState(0);
  useIntervalTick(running && startedAt !== null && frozenMs === null, () => setNow(performance.now()));
  if (frozenMs !== null) return frozenMs;
  return startedAt ? Math.max(0, now - startedAt) : 0;
}

function useIntervalTick(on: boolean, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!on) return;
    ref.current();
    const id = setInterval(() => ref.current(), 250);
    return () => clearInterval(id);
  }, [on]);
}
