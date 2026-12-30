"use client";

// Testing switches that only affect this browser: unlock every level, show games in a recording frame, and wipe a
// game's saved progress. They work without signing in.
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadFrameRatio, loadUnlockAll, saveFrameRatio, saveUnlockAll, type FrameRatio } from "@/lib/dev-mode";
import { playPath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { saveKey } from "@/games/saves";
import { GameIcon } from "../meta";

const FRAME_OPTIONS: [FrameRatio, string][] = [
  ["off", "Off"],
  ["9x16", "9:16"],
  ["16x9", "16:9"],
];

export function ToolsView() {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [ratio, setRatio] = useState<FrameRatio>("off");
  const [q, setQ] = useState("");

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

  const reset = (g: (typeof LIVE_GAMES)[number]) => {
    if (!window.confirm(`Erase all saved ${g.title} stars and times in this browser? This can't be undone.`)) return;
    try {
      localStorage.removeItem(saveKey(g.slug));
      setNote(`${g.title} progress was reset.`);
    } catch {
      setNote("Browser storage is not available.");
    }
  };

  const games = LIVE_GAMES.filter((g) => g.title.toLowerCase().includes(q.toLowerCase())).toSorted((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-4">
        <p className="text-sm text-(--d-sub)">These switches only change this browser on this device. Play with them on is marked as developer play and left out of analytics.</p>
        <section className="dash-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-semibold">Unlock all levels</h2>
              <p className="mt-1 text-sm text-(--d-sub)">Every level in every game can be opened without beating the ones before it. Stars and times are kept, and your play is still recorded on this dashboard.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label="Unlock all levels"
              disabled={!ready}
              onClick={toggle}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-40 ${on ? "bg-emerald-500" : "bg-(--d-line)"}`}
            >
              <span className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
            </button>
          </div>
          <p className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-emerald-500/15 text-emerald-600" : "bg-(--d-hover) text-(--d-sub)"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-emerald-400" : "bg-(--d-faint)"}`} />
            Developer mode {on ? "on" : "off"}
          </p>
        </section>

        <section className="dash-card p-5">
          <h2 className="text-[15px] font-semibold">Recording frame</h2>
          <p className="mt-1 text-sm text-(--d-sub)">Show every game in a frame of this shape, centred on black and as large as the window allows. The game&apos;s full-screen button makes the frame as big as the screen.</p>
          <div role="radiogroup" aria-label="Recording frame" className="mt-4 inline-flex rounded-lg bg-(--d-hover) p-0.5 ring-1 ring-(--d-line)">
            {FRAME_OPTIONS.map(([r, label]) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={ratio === r}
                disabled={!ready}
                onClick={() => pickRatio(r)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition disabled:opacity-40 ${ratio === r ? "bg-(--d-card) text-(--d-ink) shadow-sm ring-1 ring-(--d-line)" : "text-(--d-sub) hover:text-(--d-ink)"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <p className="min-h-5 text-sm font-medium text-(--d-ink)" aria-live="polite">
          {note}
        </p>
      </div>

      <section className="dash-card min-w-0 xl:col-span-8">
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div>
            <h2 className="text-[15px] font-semibold">Games</h2>
            <p className="mt-0.5 text-xs text-(--d-sub)">Open a game, or erase its saved stars and times in this browser.</p>
          </div>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a game"
            aria-label="Find a game"
            className="h-9 w-48 rounded-lg bg-(--d-hover) px-3 text-sm ring-1 ring-(--d-line) outline-none focus:ring-(--d-accent)"
          />
        </header>
        <ul className="grid gap-px border-t border-(--d-line) bg-(--d-line) sm:grid-cols-2">
          {games.map((g) => (
            <li key={g.slug} className="flex items-center justify-between gap-3 bg-(--d-card) px-5 py-3">
              <Link href={playPath(g.slug)} className="flex min-w-0 items-center gap-3 font-medium hover:text-(--d-accent)">
                <GameIcon slug={g.slug} size={28} />
                <span className="truncate">{g.title}</span>
              </Link>
              <span className="flex shrink-0 items-center gap-2">
                <a href={`#games/${g.slug}`} className="rounded-md px-2 py-1 text-xs font-medium text-(--d-sub) hover:bg-(--d-hover) hover:text-(--d-ink)">
                  Stats
                </a>
                <button type="button" onClick={() => reset(g)} className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 ring-1 ring-rose-400/40 transition hover:bg-rose-500/15">
                  Reset progress
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
