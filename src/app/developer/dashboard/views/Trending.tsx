"use client";

// The home page's "Trending games" line: which games, in which order. Until a list is saved here, the home page uses the
// one in src/games/trending.ts, which is also what it shows before the saved one arrives.
import Link from "next/link";
import { useState } from "react";
import { LIVE_GAMES } from "@/games/registry";
import { TRENDING, TRENDING_COUNT, trendingGames } from "@/games/trending";
import type { ViewProps } from "../DeveloperApp";
import { Skeleton } from "../charts";
import { GameIcon, gameTitle } from "../meta";
import { ErrorBox } from "./common";
import { ChangedAt, GameTiles, IconButton, SaveBar, useSavedList } from "./order-editor";

const BY_TITLE = LIVE_GAMES.toSorted((a, b) => a.title.localeCompare(b.title));
const toSlugs = (games: string[] | null) => trendingGames(games ?? TRENDING).map((g) => g.slug);

export function TrendingView(props: Pick<ViewProps, "stamp" | "setBusy">) {
  const editor = useSavedList("trending", toSlugs, props);
  const [q, setQ] = useState("");
  const { saved, list, change, saving } = editor;
  if (!saved) return editor.loadError ? <ErrorBox error={editor.loadError} retry={editor.load} /> : <Skeleton className="h-[420px]" />;

  const full = list.length === TRENDING_COUNT;
  const missing = TRENDING_COUNT - list.length;
  const found = BY_TITLE.filter((g) => g.title.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="grid items-start gap-5 xl:grid-cols-12">
      <section className="dash-card min-w-0 xl:col-span-5" aria-label="Trending list">
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold">On the home page</h2>
            <p className="mt-0.5 text-xs text-(--d-sub)">
              <ChangedAt editor={editor} />
            </p>
            <p className="mt-2 text-[13px] text-(--d-sub)">Drag a game to its new place, or type a number and press Enter.</p>
          </div>
          <Link href="/#trending" target="_blank" className="text-[13px] font-medium text-(--d-accent) hover:underline">
            Open the home page ↗
          </Link>
        </header>

        <GameTiles
          editor={editor}
          className="flex flex-col gap-2 border-t border-(--d-line) bg-(--d-hover) p-4"
          action={(slug) => (
            <IconButton label={`Remove ${gameTitle(slug)}`} disabled={saving} onClick={() => change(list.filter((s) => s !== slug))} path="M6 6l12 12M18 6L6 18" />
          )}
        >
          {Array.from({ length: missing }, (_, i) => (
            <li key={`empty-${i}`} style={{ order: TRENDING_COUNT }} className="flex h-[50px] items-center gap-2 rounded-lg border border-dashed border-(--d-line) pl-9 text-sm text-(--d-faint)">
              <span className="tnum w-9 text-center text-[13px]">{list.length + i + 1}</span>
              Add a game
            </li>
          ))}
        </GameTiles>
        <SaveBar editor={editor} blocked={missing > 0 ? `Add ${missing} more ${missing === 1 ? "game" : "games"} to save.` : undefined} />
      </section>

      <section className="dash-card min-w-0 overflow-hidden xl:col-span-7" aria-label="Add a game">
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div>
            <h2 className="text-[15px] font-semibold">All games</h2>
            <p className="mt-0.5 text-xs text-(--d-sub)">{full ? "Remove a game from the list to add another." : "Added games go to the end of the list."}</p>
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
        {found.length === 0 ? (
          <p className="border-t border-(--d-line) p-8 text-center text-sm text-(--d-sub)">No game has that name.</p>
        ) : (
          <ul className="grid gap-px border-t border-(--d-line) bg-(--d-line) sm:grid-cols-2">
            {found.map((g) => {
              const added = list.includes(g.slug);
              return (
                <li key={g.slug} className="flex items-center justify-between gap-3 bg-(--d-card) px-5 py-2.5">
                  <span className="flex min-w-0 items-center gap-3 text-sm font-medium">
                    <GameIcon slug={g.slug} size={28} />
                    <span className="truncate">{g.title}</span>
                  </span>
                  {added ? (
                    <span className="shrink-0 px-2 py-1 text-xs font-medium text-(--d-faint)">In the list</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => change([...list, g.slug])}
                      disabled={saving || full}
                      aria-label={`Add ${g.title}`}
                      className="shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold text-(--d-accent) ring-1 ring-(--d-line) hover:bg-(--d-hover) disabled:opacity-40"
                    >
                      Add
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
