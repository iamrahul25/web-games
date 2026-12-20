"use client";

import { useEffect, useState } from "react";
import { loadMuted, saveMuted } from "@/lib/sound-pref";
import { sfx } from "./audio";
import StardropGame from "./StardropGame";

/** Endless Veggie Drop: one jar, play until it overflows, chase the high score. */
export default function StardropApp() {
  const [muted, setMuted] = useState<boolean | null>(null);

  useEffect(() => {
    const m = loadMuted();
    sfx.muted = m;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setMuted(m);
    return () => sfx.sleep();
  }, []);

  const toggleMute = () => {
    const next = !muted;
    if (next) sfx.stopMusic();
    sfx.muted = next;
    saveMuted(next);
    if (!next) sfx.click();
    setMuted(next);
  };

  if (muted === null) return <div className="gshell gshell-screen" />;
  return <StardropGame muted={muted} onToggleMute={toggleMute} />;
}
