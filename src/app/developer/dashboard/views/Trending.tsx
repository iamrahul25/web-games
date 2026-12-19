"use client";

// The home page's "Trending games" line: which games, in which order. Until a list is saved here, the home page uses the
// one in src/games/trending.ts, which is also what it shows before the saved one arrives.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LIVE_GAMES } from "@/games/registry";
import { TRENDING, TRENDING_COUNT, trendingGames } from "@/games/trending";
import { setTrending, type TrendingList } from "@/lib/trending";
import type { ViewProps } from "../DeveloperApp";
import { ApiError, api } from "../api";
import { Skeleton } from "../charts";
import { ago } from "../format";
import { GameIcon, GameName } from "../meta";
import { ErrorBox } from "./common";

const BY_TITLE = LIVE_GAMES.toSorted((a, b) => a.title.localeCompare(b.title));
const slugsOf = (list: string[]) => trendingGames(list).map((g) => g.slug);

export function TrendingView({ stamp, setBusy }: Pick<ViewProps, "stamp" | "setBusy">) {
  const [saved, setSaved] = useState<TrendingList | null>(null);
  /** The list being changed; null while it is the saved one. The refresh button leaves it alone. */
  const [draft, setDraft] = useState<string[] | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setSaved(await api<TrendingList>("/api/trending"));
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof ApiError ? e : new ApiError(0, String(e)));
    } finally {
      setBusy(false);
    }
  }, [setBusy]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the list on open and when the refresh button is pressed
    load();
  }, [load, stamp]);

  if (!saved) return loadError ? <ErrorBox error={loadError} retry={load} /> : <Skeleton className="h-[420px]" />;

  const shown = slugsOf(saved.games ?? TRENDING);
  const list = draft ?? shown;
  const full = list.length === TRENDING_COUNT;
  const missing = TRENDING_COUNT - list.length;

  const change = (next: string[]) => {
    setDraft(next.join() === shown.join() ? null : next);
    setError("");
    setNote("");
  };
  const move = (i: number, by: number) => {
    const next = [...list];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    change(next);
  };

  const send = async (init: RequestInit, done: string) => {
    setSaving(true);
    setError("");
    setNote("");
    try {
      const next = await api<TrendingList>("/api/trending", init);
      setSaved(next);
      setDraft(null);
      setTrending(next);
      setNote(done);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const save = () =>
    send({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ games: list }) }, "Saved. The home page shows this list now.");
  const reset = () => {
    if (!confirm(`Go back to the original list?\n\n${trendingGames(TRENDING).map((g) => g.title).join(", ")}`)) return;
    send({ method: "DELETE" }, "The home page shows the original list again.");
  };

  const found = BY_TITLE.filter((g) => g.title.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="grid items-start gap-5 xl:grid-cols-12">
      <section className="dash-card min-w-0 xl:col-span-5" aria-label="Trending list">
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold">On the home page</h2>
            <p className="mt-0.5 text-xs text-(--d-sub)">
              {saved.games && saved.updatedAt ? (
                <>
                  Changed <time dateTime={saved.updatedAt} title={new Date(saved.updatedAt).toLocaleString()}>{ago(saved.updatedAt)}</time>
                </>
              ) : (
                "The original list"
              )}
            </p>
          </div>
          <Link href="/#trending" target="_blank" className="text-[13px] font-medium text-(--d-accent) hover:underline">
            Open the home page ↗
          </Link>
        </header>

        <ol className="border-t border-(--d-line)">
          {list.map((slug, i) => {
            const title = LIVE_GAMES.find((g) => g.slug === slug)?.title ?? slug;
            return (
              <li key={slug} className="flex items-center gap-3 border-b border-(--d-line) px-5 py-2.5">
                <span className="tnum w-4 shrink-0 text-sm text-(--d-faint)">{i + 1}</span>
                <span className="flex min-w-0 flex-1">
                  <GameName slug={slug} size={32} />
                </span>
                <span className="flex shrink-0 gap-1">
                  <IconButton label={`Move ${title} up`} disabled={saving || i === 0} onClick={() => move(i, -1)} path="M12 19V5M6 11l6-6 6 6" />
                  <IconButton label={`Move ${title} down`} disabled={saving || i === list.length - 1} onClick={() => move(i, 1)} path="M12 5v14M6 13l6 6 6-6" />
                  <IconButton label={`Remove ${title}`} disabled={saving} onClick={() => change(list.filter((s) => s !== slug))} path="M6 6l12 12M18 6L6 18" />
                </span>
              </li>
            );
          })}
          {Array.from({ length: missing }, (_, i) => (
            <li key={`empty-${i}`} className="flex items-center gap-3 border-b border-(--d-line) px-5 py-2.5 text-sm text-(--d-faint)">
              <span className="tnum w-4 shrink-0">{list.length + i + 1}</span>
              <span className="flex h-8 items-center">Add a game</span>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center gap-2 px-5 py-4">
          <button
            type="button"
            onClick={save}
            disabled={saving || !draft || !full}
            className="rounded-lg bg-[#1072ed] px-3.5 py-1.5 text-[13px] font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          {draft && (
            <button type="button" onClick={() => change(shown)} disabled={saving} className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-(--d-sub) hover:bg-(--d-hover)">
              Discard changes
            </button>
          )}
          {saved.games && (
            <button type="button" onClick={reset} disabled={saving} className="ml-auto rounded-lg px-3 py-1.5 text-[13px] font-medium text-(--d-sub) hover:bg-(--d-hover)">
              Use the original list
            </button>
          )}
          <p role="status" className="w-full text-[13px] text-(--d-sub) empty:hidden">
            {missing > 0 ? `Add ${missing} more ${missing === 1 ? "game" : "games"} to save.` : note}
          </p>
          {error && (
            <p role="alert" className="w-full text-sm font-medium text-(--critical)">
              {error}
            </p>
          )}
        </div>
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

function IconButton({ label, path, onClick, disabled }: { label: string; path: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-md text-(--d-sub) ring-1 ring-(--d-line) hover:bg-(--d-hover) hover:text-(--d-ink) disabled:opacity-30"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={path} />
      </svg>
    </button>
  );
}
