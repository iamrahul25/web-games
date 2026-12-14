"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { announceFrames, gameOpen, leave, startTelemetry } from "@/lib/telemetry";

const gameOf = (path: string | null) => path?.match(/^\/game\/([a-z0-9-]+)\/play/)?.[1] ?? null;

/** Starts play telemetry once, and reports opening and leaving play pages. Renders nothing. */
export default function Telemetry() {
  const path = usePathname();
  const prev = useRef<string | null | undefined>(undefined);
  // The first page of this visit: a player who arrived on a game's guide and pressed Play still counts as arriving.
  const entry = useRef<string | null>(null);

  useEffect(() => {
    startTelemetry();
  }, []);

  useEffect(() => {
    const before = prev.current;
    prev.current = path;
    if (before === path) return;
    if (before === undefined) entry.current = path;
    if (before !== undefined && gameOf(before)) leave("leave");
    const game = gameOf(path);
    const arrived = before === undefined || (before === entry.current && before === `/game/${game}`);
    if (game) gameOpen(game, arrived ? (document.referrer ? "external" : "direct") : before === "/" ? "home" : "site");
    // Back on a game page that was kept alive: its frame is mid-level and would not announce it again by itself.
    if (game && before !== undefined) announceFrames();
  }, [path]);

  return null;
}
