"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadFrameRatio, loadUnlockAll, saveFrameRatio, saveUnlockAll, type FrameRatio } from "@/lib/dev-mode";
import { GAMES } from "./games";

const FRAME_OPTIONS: [FrameRatio, string][] = [
  ["off", "Off"],
  ["9x16", "9:16"],
  ["16x9", "16:9"],
];

export default function DeveloperPanel() {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [ratio, setRatio] = useState<FrameRatio>("off");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setOn(loadUnlockAll());
    setRatio(loadFrameRatio());
    setReady(true);
  }, []);

  const toggle = () => {
    const next = !on;
    saveUnlockAll(next);
    setOn(next);
    setNote(next ? "All levels are unlocked in this browser." : "Levels lock again based on your progress.");
  };

  const pickRatio = (r: FrameRatio) => {
    saveFrameRatio(r);
    setRatio(r);
    setNote(r === "off" ? "Games show normally again." : `Games now show in a ${r.replace("x", ":")} frame in this browser.`);
  };

  const reset = (g: (typeof GAMES)[number]) => {
    if (!window.confirm(`Erase all saved ${g.title} stars and times in this browser? This can't be undone.`)) return;
    try {
      localStorage.removeItem(g.key);
      setNote(`${g.title} progress was reset.`);
    } catch {
      setNote("Browser storage is not available.");
    }
  };

  return (
    <div className="mt-8 space-y-4">
      <section className="rounded-3xl bg-(--s-surface) p-5 ring-1 ring-(--s-line)">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Unlock all levels</h2>
            <p className="mt-1 text-sm text-(--s-sub)">Every level in every game can be opened, without beating the ones before it. Stars and times are kept.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Unlock all levels"
            disabled={!ready}
            onClick={toggle}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-40 ${on ? "bg-emerald-500" : "bg-(--s-line)"}`}
          >
            <span className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${on ? "translate-x-6" : ""}`} />
          </button>
        </div>
        <p className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-emerald-500/15 text-emerald-600" : "bg-(--s-line) text-(--s-sub)"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-emerald-400" : "bg-(--s-sub)"}`} />
          Developer mode {on ? "on" : "off"}
        </p>
      </section>

      <section className="rounded-3xl bg-(--s-surface) p-5 ring-1 ring-(--s-line)">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Recording frame</h2>
            <p className="mt-1 text-sm text-(--s-sub)">Show every game in a frame of this shape, centred on black and as large as the window allows. The game&apos;s full-screen button makes the frame as big as the screen.</p>
          </div>
          <div role="radiogroup" aria-label="Recording frame" className="flex shrink-0 rounded-xl bg-(--s-line) p-1">
            {FRAME_OPTIONS.map(([r, label]) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={ratio === r}
                disabled={!ready}
                onClick={() => pickRatio(r)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition disabled:opacity-40 ${ratio === r ? "bg-(--s-surface) text-(--s-text) shadow" : "text-(--s-sub) hover:text-(--s-text)"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-(--s-surface) p-5 ring-1 ring-(--s-line)">
        <h2 className="text-lg font-semibold">Games</h2>
        <ul className="mt-3 divide-y divide-(--s-line)">
          {GAMES.map((g) => (
            <li key={g.slug} className="flex items-center justify-between gap-3 py-3">
              <Link href={`/games/${g.slug}`} className="font-medium text-(--s-accent) hover:underline">
                {g.title} →
              </Link>
              <button
                type="button"
                onClick={() => reset(g)}
                className="rounded-xl px-3 py-1.5 text-sm font-medium text-rose-600 ring-1 ring-rose-400/40 transition hover:bg-rose-500/15"
              >
                Reset progress
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="h-5 text-sm text-(--s-sub)" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
