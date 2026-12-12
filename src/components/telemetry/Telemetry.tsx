"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { announceFrames, gameOpen, leave, startTelemetry } from "@/lib/telemetry";

const gameOf = (path: string | null) => path?.match(/^\/games\/([a-z0-9-]+)/)?.[1] ?? null;

/** Starts play telemetry once, and reports opening and leaving game pages. Renders nothing. */
export default function Telemetry() {
  const path = usePathname();
  const prev = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    startTelemetry();
  }, []);

  useEffect(() => {
    const before = prev.current;
    prev.current = path;
    if (before === path) return;
    if (before !== undefined && gameOf(before)) leave("leave");
    const game = gameOf(path);
    if (game) gameOpen(game, before === undefined ? (document.referrer ? "external" : "direct") : before === "/" ? "home" : "site");
    // Back on a game page that was kept alive: its frame is mid-level and would not announce it again by itself.
    if (game && before !== undefined) announceFrames();
  }, [path]);

  return null;
}
