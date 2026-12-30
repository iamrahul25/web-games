"use client";

// Shows the performance monitor on every page of this tab when it is switched on at /developer → Performance.
// For everyone else this is a localStorage read and nothing more: the monitor's code loads only when it is on.
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { installProbe } from "@/lib/perf/probe";
import { gameOfPath } from "@/games/addresses";
import { isPerfKey, loadPerfSettings, PERF_EVENT, type PerfSettings } from "@/lib/perf/settings";

// Draw counting must be in place before games create their canvases, so it starts as this module loads, ahead of
// any page's effects. A page framed by the developer recording frame is measured from the top page instead.
const framed = typeof window !== "undefined" && window.self !== window.top;
if (typeof window !== "undefined" && !framed) {
  const s = loadPerfSettings();
  if (s.on && s.drawCalls) installProbe();
}

const PerfHud = dynamic(() => import("./PerfHud"), { ssr: false });

export default function PerfGate() {
  const [settings, setSettings] = useState<PerfSettings | null>(null);
  const path = usePathname();

  useEffect(() => {
    if (framed) return;
    const read = () => setSettings(loadPerfSettings());
    const onStorage = (e: StorageEvent) => {
      if (isPerfKey(e.key)) read();
    };
    read();
    window.addEventListener(PERF_EVENT, read);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(PERF_EVENT, read);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  if (!settings?.on) return null;
  return <PerfHud settings={settings} visible={!settings.gamesOnly || !!gameOfPath(path)} />;
}
