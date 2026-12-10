"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadUnlockAll, saveUnlockAll } from "@/lib/dev-mode";

const GAMES = [
  { slug: "dig-drop", title: "Dig & Drop", key: "oolo.dig-drop.progress.v1" },
  { slug: "trail", title: "Trail", key: "oolo.trail.progress.v1" },
  { slug: "twofold", title: "Twofold", key: "oolo.twofold.progress.v1" },
  { slug: "wordwind", title: "Wordwind", key: "oolo.wordwind.progress.v1" },
  { slug: "parcel", title: "Parcel", key: "oolo.parcel.progress.v1" },
  { slug: "stardrop", title: "Stardrop", key: "oolo.stardrop.progress.v1" },
  { slug: "lumen-board", title: "Lumen Board", key: "lumen-board-v1" },
  { slug: "tumble-brick", title: "Tumble Brick", key: "tumble-brick-v1" },
  { slug: "glaze", title: "Glaze", key: "glaze-v1" },
  { slug: "sprout-splash", title: "Sprout Splash", key: "sprout-splash-v1" },
  { slug: "neon-link", title: "Neon Link", key: "neon-link-v1" },
  { slug: "loop-line", title: "Loop Line", key: "loop-line-v1" },
  { slug: "still-bug", title: "Still Bug", key: "still-bug-v1" },
  { slug: "fair-slice", title: "Fair Slice", key: "fair-slice-v1" },
  { slug: "critter-crate", title: "Critter Crate", key: "critter-crate-v1" },
  { slug: "snip-island", title: "Snip Island", key: "snip-island-v1" },
  { slug: "picto-sums", title: "Picto Sums", key: "picto-sums-v1" },
  { slug: "brick-breach", title: "Brick Breach", key: "brick-breach-v1" },
  { slug: "double-take", title: "Double Take", key: "double-take-v1" },
  { slug: "cable-fix", title: "Cable Fix", key: "cable-fix-v1" },
  { slug: "sizzle-sort", title: "Sizzle Sort", key: "sizzle-sort-v1" },
  { slug: "buzz-off", title: "Buzz Off", key: "buzz-off-v1" },
  { slug: "water-sort", title: "Water Sort", key: "water-sort-v1" },
  { slug: "tile-tales", title: "Tile Tales", key: "tile-tales-v1" },
  { slug: "mowbot", title: "Mowbot", key: "mowbot-v1" },
  { slug: "loot-lasso", title: "Loot Lasso", key: "loot-lasso-v1" },
  { slug: "pipe-bloom", title: "Pipe Bloom", key: "pipe-bloom-v1" },
];

export default function DeveloperPanel() {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setOn(loadUnlockAll());
    setReady(true);
  }, []);

  const toggle = () => {
    const next = !on;
    saveUnlockAll(next);
    setOn(next);
    setNote(next ? "All levels are unlocked in this browser." : "Levels lock again based on your progress.");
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
