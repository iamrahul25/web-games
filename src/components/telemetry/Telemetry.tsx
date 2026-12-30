"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gameOfPath } from "@/games/addresses";
import { gamePath } from "@/games/links";
import { gameOpen, leave, startTelemetry } from "@/lib/telemetry";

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
    if (before !== undefined && gameOfPath(before)) leave("leave");
    const game = gameOfPath(path);
    const arrived = before === undefined || (before === entry.current && !!game && before === gamePath(game));
    if (game) gameOpen(game, arrived ? (document.referrer ? "external" : "direct") : before === "/" ? "home" : "site");
  }, [path]);

  return null;
}
