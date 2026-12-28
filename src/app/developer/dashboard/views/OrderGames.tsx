"use client";

// The rows of the home page: categories and their games, arranged by dragging or by ticking games and picking a category.
// The eye on a game hides it on the home page.
// Nothing changes on the site until it is saved.
import Link from "next/link";
import { type KeyboardEvent, type MouseEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import CardPreview from "@/components/home/CardPreview";
import CategoryIcon from "@/components/home/CategoryIcon";
import { inListOrder, ONLINE, PASSING, type CategoryData, type SavedLayout, upToDate } from "@/games/categories";
import { refreshHomePage } from "../../home-actions";
import type { ViewProps } from "../DeveloperApp";
import { ApiError, api } from "../api";
import { Skeleton } from "../charts";
import { ago } from "../format";
import { GameIcon, gameTitle } from "../meta";
import { ErrorBox } from "./common";
import { ONLINE_GAMES } from "@/games/registry";
import { type Board, newId, partsOf, placeCategory, placeGames, POOL, poolOf, type TileKey, tileKey, tilesOf } from "./order/arrange";
import { CategoryDialog, type CategoryLook } from "./order/CategoryDialog";
import { type Held, type Target, useDrag } from "./order/useDrag";

interface Saved {
  layout: SavedLayout | null;
  updatedAt: string | null;
}
/** What is arranged here. */
interface Step {
  board: Board;
  /** Slugs of the games the home page doesn't show, in the order of the registry. */
  hidden: string[];
}
/** Every state since the page was opened, for undo and redo. */
interface History {
  steps: Step[];
  at: number;
}

/** A line of the home page on a computer. */
const LINE = 5;
const PLACE = "“Without a category”";
/** Categories that can't be deleted, and why. */
const KEPT: Record<string, string> = { trending: "Trending has to stay: the site's menu links to it", [ONLINE]: "Online has to stay: it fills itself with every game that has rooms" };
const count = (n: number) => `${n} ${n === 1 ? "game" : "games"}`;
const same = (a: Step, b: Step) => JSON.stringify(a) === JSON.stringify(b);

/** How the games are shown: small with their icon, or with the picture they have on the home page. */
type View = "icons" | "cards";
const VIEW_KEY = "oolo.dash.order-view";
/** Pixels at the top of the screen that the header covers, at least. */
const HEADER = 110;

/** Unsaved changes, so they are still there after a look at another view of the dashboard. */
let kept: History | null = null;

const BUTTON = "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap ring-1 ring-(--d-line) hover:bg-(--d-hover) disabled:opacity-40";

export function OrderGamesView({ stamp, setBusy }: Pick<ViewProps, "stamp" | "setBusy">) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [history, setHistory] = useState<History | null>(kept);
  const [ticks, setTicks] = useState<Set<TileKey>>(new Set());
  /** The tiles that just moved light up for a moment. */
  const [moved, setMoved] = useState<Set<TileKey>>(new Set());
  const [q, setQ] = useState("");
  // Read here because nothing that depends on it is shown until the layout is loaded.
  const [view, setView] = useState<View>(() => (typeof window !== "undefined" && localStorage.getItem(VIEW_KEY) === "cards" ? "cards" : "icons"));
  /** The category being changed, or "new". */
  const [dialog, setDialog] = useState<CategoryData | "new" | null>(null);
  const [saving, setSaving] = useState(false);
  /** Saved, but the home page itself could not be rebuilt yet. */
  const [behind, setBehind] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const lastTick = useRef<TileKey | null>(null);

  const base = useMemo<Step>(() => {
    if (!saved) return { board: [], hidden: [] };
    const { categories, hidden } = upToDate(saved.layout);
    return { board: categories, hidden };
  }, [saved]);
  const now = history?.steps[history.at] ?? base;
  const { board, hidden } = now;
  const isHidden = useMemo(() => new Set(hidden), [hidden]);
  const changed = saved !== null && !same(now, base);
  const pool = useMemo(() => poolOf(board), [board]);
  const tiles = useMemo(() => tilesOf(board), [board]);
  const ticked = tiles.filter((k) => ticks.has(k));

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setSaved(await api<Saved>("/api/home-layout"));
      if (!kept) setHistory(null);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof ApiError ? e : new ApiError(0, String(e)));
    } finally {
      setBusy(false);
    }
  }, [setBusy]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the layout on open and when the refresh button is pressed
    load();
  }, [load, stamp]);

  useEffect(() => {
    // Until the saved layout is here, nobody knows whether the kept steps change anything.
    if (!saved) return;
    kept = changed ? history : null;
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved, changed, history]);

  // ---- Changes ----------------------------------------------------------------------------------------------------

  const go = (next: Step, message: string, lit: TileKey[] = []) => {
    setError("");
    if (same(next, now)) return;
    const steps = history ? history.steps.slice(0, history.at + 1) : [now];
    setHistory({ steps: [...steps, next], at: steps.length });
    setNote(message);
    setMoved(new Set(lit));
  };
  const change = (next: Board, message: string, lit?: TileKey[]) => go({ board: next, hidden }, message, lit);
  /** On the home page only: a hidden game keeps its place here. */
  const hide = (slugs: string[], on: boolean) => {
    if (saving) return;
    const next = new Set(hidden);
    for (const slug of slugs) if (on) next.add(slug);
    else next.delete(slug);
    const what = slugs.length === 1 ? gameTitle(slugs[0]) : count(slugs.length);
    go({ board, hidden: inListOrder(next) }, on ? `Hid ${what} on the home page.` : `The home page shows ${what} again.`);
  };
  const step = (by: 1 | -1) => {
    if (saving || !history?.steps[history.at + by]) return;
    setHistory({ ...history, at: history.at + by });
    setNote(by < 0 ? "Undone." : "Done again.");
    setMoved(new Set());
  };

  const nameOf = (id: string) => (id === POOL ? PLACE : (board.find((c) => c.id === id)?.title ?? ""));
  const place = (keys: TileKey[], to: string, at: number | null = null, copy = false) => {
    if (saving || !keys.length) return;
    const slugs = [...new Set(keys.map((k) => partsOf(k).slug))].filter((slug) => to !== ONLINE || ONLINE_GAMES.has(slug));
    const refuse = (why: string) => {
      setTicks(new Set());
      setNote(why);
    };
    if (!slugs.length) return refuse(`${nameOf(ONLINE)} is only for games with rooms that friends can join.`);
    if (to === POOL && keys.every((k) => partsOf(k).category === ONLINE)) return refuse(`${nameOf(ONLINE)} always has every game with rooms. To take one off the home page, hide it.`);
    const what = slugs.length === 1 ? gameTitle(slugs[0]) : count(slugs.length);
    const stayed = keys.every((k) => partsOf(k).category === to);
    const added = copy || (PASSING.has(to) && keys.some((k) => !PASSING.has(partsOf(k).category)));
    const message = stayed ? `Moved ${what} in ${nameOf(to)}.` : to === POOL ? `Took ${what} out.` : `${added ? "Added" : "Moved"} ${what} to ${nameOf(to)}.`;
    change(placeGames(board, keys, to, at, copy), message, slugs.map((slug) => tileKey(to, slug)));
    setTicks(new Set());
  };
  const placeRow = (id: string, at: number) => change(placeCategory(board, id, at), `Moved ${nameOf(id)}.`);

  const { drag, start, ghost, wasDrag } = useDrag((held: Held, target: Target) => {
    if (held.kind === "category") placeRow(held.id, target.at ?? board.length);
    else place(held.keys, target.category, target.at);
  });

  const tick = (key: TileKey, range: boolean) => {
    if (wasDrag()) return;
    const next = new Set(ticked);
    const from = range && lastTick.current ? tiles.indexOf(lastTick.current) : -1;
    if (from >= 0) {
      const to = tiles.indexOf(key);
      for (const k of tiles.slice(Math.min(from, to), Math.max(from, to) + 1)) next.add(k);
    } else if (!next.delete(key)) next.add(key);
    lastTick.current = key;
    setTicks(next);
  };
  const tickAll = (keys: TileKey[], on: boolean) => {
    const next = new Set(ticked);
    for (const k of keys) if (on) next.add(k);
    else next.delete(k);
    setTicks(next);
  };

  /** Arrow keys on a tile's tick box move that game one place. */
  const onTileKey = (e: KeyboardEvent, category: string, slug: string, at: number) => {
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!by || category === POOL) return;
    e.preventDefault();
    const box = e.currentTarget as HTMLElement;
    const size = board.find((c) => c.id === category)!.games.length;
    if (saving || at + by < 0 || at + by >= size) return;
    flushSync(() => change(placeGames(board, [tileKey(category, slug)], category, by < 0 ? at - 1 : at + 2), `${gameTitle(slug)}: place ${at + by + 1} of ${size}.`));
    box.focus();
  };

  /** Makes a change with this element staying where it is on the screen. */
  const holding = (el: Element, act: () => void) => {
    const top = el.getBoundingClientRect().top;
    flushSync(act);
    const main = el.closest("main");
    (main && main.scrollHeight > main.clientHeight ? main : window).scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
  };

  /** One place up or down, with the button staying under the pointer. */
  const shiftRow = (e: MouseEvent<HTMLElement>, id: string, by: 1 | -1) => {
    const button = e.currentTarget;
    const at = board.findIndex((c) => c.id === id);
    holding(button, () => placeRow(id, by < 0 ? at - 1 : at + 2));
    button.focus();
  };

  /** Icons or cards, with the category that is being looked at staying in view. */
  const showAs = (next: View) => {
    localStorage.setItem(VIEW_KEY, next);
    // The first category that starts on screen, below the header; when none does, the one that fills it.
    const rows = [...document.querySelectorAll("[data-drop]")].map((el) => ({ el, top: el.getBoundingClientRect().top }));
    const seen = (rows.find((r) => r.top >= HEADER && r.top < innerHeight * 0.7) ?? rows.findLast((r) => r.top < HEADER))?.el;
    if (seen) holding(seen, () => setView(next));
    else setView(next);
  };

  const showRow = (id: string) => document.querySelector(`[data-drop="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const saveLook = (look: CategoryLook) => {
    if (dialog === "new") {
      const id = newId(board, look.title);
      const made: Board = [...board, { id, ...look, games: [] }];
      const slugs = [...new Set(ticked.map((k) => partsOf(k).slug))];
      change(placeGames(made, ticked, id), `Created ${look.title}${slugs.length ? ` with ${count(slugs.length)}` : ""}. It is at the end: drag it to its place.`, slugs.map((slug) => tileKey(id, slug)));
      setTicks(new Set());
      setTimeout(() => showRow(id), 60);
    } else if (dialog) {
      const { id } = dialog;
      change(board.map((c) => (c.id === id ? { id, ...look, games: c.games } : c)), `Changed ${look.title}.`);
    }
    setDialog(null);
  };
  const removeRow = (c: CategoryData) => {
    const next = board.filter((x) => x.id !== c.id);
    const loose = poolOf(next).filter((slug) => c.games.includes(slug)).length;
    change(next, `Deleted ${c.title}.${loose && !PASSING.has(c.id) ? ` ${count(loose)} now in ${PLACE}, at the end.` : ""}`);
  };

  // ---- Saving -----------------------------------------------------------------------------------------------------

  const send = async (init: RequestInit | null, done: string) => {
    setSaving(true);
    setError("");
    setNote("");
    try {
      if (init) {
        const next = await api<Saved>("/api/home-layout", init);
        setSaved(next);
        if (init.method === "DELETE") setHistory(null);
      }
      const fresh = await refreshHomePage().catch(() => false);
      setBehind(!fresh);
      if (fresh) setNote(done);
      else setError("Saved, but the home page still shows the order from before. Press Save again in a moment.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const save = () =>
    send(
      changed ? { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categories: board, unplaced: pool, hidden }) } : null,
      "Saved. The home page shows this now.",
    );
  const reset = () => {
    if (confirm("Go back to the original categories and order? What you saved here is removed, and hidden games show again.")) send({ method: "DELETE" }, "The home page shows the original order again.");
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (dialog || (e.target as Element).matches?.('input:not([type="checkbox"]), textarea, select')) return;
      if (e.key === "Escape" && !drag) return setTicks(new Set());
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      e.preventDefault();
      step(key === "y" || e.shiftKey ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!saved) return loadError ? <ErrorBox error={loadError} retry={load} /> : <Skeleton className="h-[600px]" />;

  // ---- The page ---------------------------------------------------------------------------------------------------

  const wanted = q.trim().toLowerCase();
  const isFound = (slug: string) => gameTitle(slug).toLowerCase().includes(wanted);
  const found = wanted ? tiles.filter((k) => isFound(partsOf(k).slug)) : [];
  const search = (text: string) => {
    setQ(text);
    const first = text.trim() && tiles.find((k) => gameTitle(partsOf(k).slug).toLowerCase().includes(text.trim().toLowerCase()));
    if (first) document.querySelector(`[data-tile="${CSS.escape(first)}"]`)?.scrollIntoView({ block: "center" });
  };

  /** Each hidden game once, also when it is in more than one category. */
  const tickHidden = () => {
    const keys = hidden.map((slug) => tiles.find((k) => partsOf(k).slug === slug)!);
    setTicks(new Set(keys));
    const first = tiles.find((k) => keys.includes(k))!;
    document.querySelector(`[data-tile="${CSS.escape(first)}"]`)?.scrollIntoView({ block: "center" });
  };
  const tickedSlugs = [...new Set(ticked.map((k) => partsOf(k).slug))];
  const allHidden = tickedSlugs.every((slug) => isHidden.has(slug));

  const heldKeys = new Set(drag?.held.kind === "games" ? drag.held.keys : []);
  const target = drag?.target;
  const grid = (category: string, games: string[], empty: string) => {
    const here = drag?.held.kind === "games" && target?.category === category;
    return games.length === 0 ? (
      <p className={`rounded-lg border border-dashed px-3 py-3 text-[13px] ${here ? "border-(--d-accent) bg-(--d-accent-wash) text-(--d-accent)" : "border-(--d-line) text-(--d-faint)"}`}>{empty}</p>
    ) : (
      // Five to a line on wide screens, like the home page.
      <ol className={`grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 ${view === "cards" ? "gap-2" : "gap-1.5"}`}>
        {games.map((slug, at) => {
          const key = tileKey(category, slug);
          const on = ticks.has(key);
          const off = isHidden.has(slug);
          const eye = (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!wasDrag()) hide([slug], !off);
              }}
              disabled={saving}
              aria-pressed={off}
              aria-label={`Hide ${gameTitle(slug)} on the home page`}
              title={off ? "Hidden on the home page. Click to show it" : "Hide on the home page"}
              className={`-mr-1 flex h-7 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-(--d-hover) hover:text-(--d-ink) ${off ? "text-(--d-ink)" : "text-(--d-faint) pointer-coarse:hidden"}`}
            >
              <Mark path={off ? EYE_OFF : EYE} />
            </button>
          );
          const box = (
            <input
              type="checkbox"
              checked={on}
              readOnly
              onKeyDown={(e) => onTileKey(e, category, slug, at)}
              aria-label={`${gameTitle(slug)}, place ${at + 1} of ${games.length}`}
              className={`shrink-0 cursor-pointer accent-[#1072ed] ${view === "cards" ? "block h-4 w-4" : "h-3.5 w-3.5"}`}
            />
          );
          return (
            <li
              key={slug}
              data-tile={key}
              onPointerDown={(e) => !saving && start(e, { kind: "games", keys: on ? ticked : [key] })}
              onDragStart={(e) => e.preventDefault()}
              onClick={(e) => tick(key, e.shiftKey)}
              title={gameTitle(slug)}
              className={`relative min-w-0 cursor-grab rounded-lg border select-none ${view === "cards" ? "p-1" : "flex h-11 items-center gap-1.5 px-1.5 sm:gap-2 sm:px-2"} ${on ? "border-(--d-accent) bg-(--d-accent-wash)" : `${off ? "border-dashed border-(--d-axis) bg-(--d-page)" : "border-(--d-line) bg-(--d-card)"} hover:border-(--d-axis)`} ${heldKeys.has(key) ? "opacity-35" : wanted && !isFound(slug) ? "opacity-30" : ""} ${moved.has(key) ? "dash-moved" : ""}`}
            >
              {here && target.mark === key && <span aria-hidden className={`absolute -inset-y-0.5 w-[3px] rounded-full bg-(--d-accent) ${target.after ? "-right-[5px]" : "-left-[5px]"}`} />}
              {view === "cards" ? (
                <>
                  <span className="relative block aspect-[13/10] overflow-hidden rounded-md bg-(--d-hover)">
                    <span className={`block h-full ${off ? "opacity-35 grayscale" : ""}`}>
                      <CardPreview slug={slug} />
                    </span>
                    <span className="absolute top-1.5 left-1.5 rounded-md bg-(--d-card) p-1 shadow-sm">{box}</span>
                  </span>
                  <span className="flex h-8 items-center gap-1 px-1">
                    <span className={`min-w-0 flex-1 truncate text-[13px] font-medium ${off ? "text-(--d-faint)" : ""}`}>{gameTitle(slug)}</span>
                    {eye}
                    <Grip />
                  </span>
                </>
              ) : (
                <>
                  {box}
                  <span className={`shrink-0 ${off ? "opacity-40 grayscale" : ""}`}>
                    <GameIcon slug={slug} size={26} />
                  </span>
                  <span className={`line-clamp-2 min-w-0 flex-1 text-[12.5px] leading-[1.2] font-medium ${off ? "text-(--d-faint)" : ""}`}>{gameTitle(slug)}</span>
                  {eye}
                  <Grip />
                </>
              )}
            </li>
          );
        })}
      </ol>
    );
  };

  const options = board.map((c) => (
    <option key={c.id} value={c.id}>
      {c.title}
    </option>
  ));

  return (
    <div>
      {/* Search and "New category" stay in reach while the categories scroll. */}
      <div className="z-[6] -mt-2 mb-1 flex flex-wrap items-center gap-2 bg-(--d-page) py-2 lg:sticky lg:top-0">
        <p className="mr-auto text-[13px] text-(--d-sub)">
          {saved.layout && saved.updatedAt ? (
            <>
              Changed <time dateTime={saved.updatedAt} title={new Date(saved.updatedAt).toLocaleString()}>{ago(saved.updatedAt)}</time> ·{" "}
              <button type="button" onClick={reset} disabled={saving} className="font-medium text-(--d-accent) hover:underline disabled:opacity-50">
                Use the original order
              </button>
            </>
          ) : (
            "The original order"
          )}{" "}
          ·{" "}
          <Link href="/#games" target="_blank" className="font-medium text-(--d-accent) hover:underline">
            Open the home page ↗
          </Link>
        </p>
        {hidden.length > 0 && (
          <button type="button" onClick={tickHidden} title="Tick the hidden games" className={BUTTON}>
            <Mark path={EYE_OFF} /> {hidden.length} hidden
          </button>
        )}
        {wanted && (
          <>
            <span role="status" className="text-xs text-(--d-sub)">
              {found.length} found
            </span>
            {found.length > 0 && (
              <button type="button" onClick={() => tickAll(found, true)} className={BUTTON}>
                Tick {found.length === 1 ? "it" : "them"}
              </button>
            )}
          </>
        )}
        <div role="group" aria-label="Show games as" className="flex h-8 shrink-0 rounded-lg bg-(--d-card) p-0.5 ring-1 ring-(--d-line)">
          {(["icons", "cards"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => showAs(v)}
              aria-pressed={view === v}
              title={v === "icons" ? "Small, with icons" : "Large, with the picture from the home page"}
              className={`flex items-center gap-1.5 rounded-md px-2 text-[13px] font-medium ${view === v ? "bg-(--d-accent-wash) text-(--d-accent)" : "text-(--d-sub) hover:text-(--d-ink)"}`}
            >
              <Mark path={v === "icons" ? "M4 6h3v3H4zM11 7.5h9M4 15h3v3H4zM11 16.5h9" : "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"} />
              <span className="max-sm:sr-only">{v === "icons" ? "Icons" : "Cards"}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Find a game"
          aria-label="Find a game"
          className="h-8 w-40 min-w-28 rounded-lg bg-(--d-card) max-sm:w-28 max-sm:flex-1 px-2.5 text-[13px] ring-1 ring-(--d-line) outline-none focus:ring-(--d-accent)"
        />
        <button type="button" onClick={() => setDialog("new")} disabled={saving} className={`${BUTTON} bg-(--d-card)`}>
          <Mark path="M12 5v14M5 12h14" /> New category
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[208px_minmax(0,1fr)]">
        {/* The categories in their order. While games are ticked or dragged, a category here takes them. */}
        <nav data-list aria-label="Categories" className="dash-card sticky top-12 hidden max-h-[calc(100dvh-256px)] overflow-y-auto p-1.5 lg:block">
          <p className={`px-2 pt-1 pb-1.5 text-xs font-semibold ${ticked.length ? "text-(--d-accent)" : "text-(--d-sub)"}`}>{ticked.length ? `Move ${count(ticked.length)} to:` : "Drag to reorder"}</p>
          <ol>
            {board.map((c, i) => {
              const line = drag?.held.kind === "category" && target ? (target.at === i ? "top" : target.at === board.length && i === board.length - 1 ? "bottom" : null) : null;
              const takes = drag?.held.kind === "games" && target?.category === c.id;
              return (
                <li key={c.id} data-row={c.id} onPointerDown={(e) => !saving && start(e, { kind: "category", id: c.id })} className={`relative ${drag?.held.kind === "category" && drag.held.id === c.id ? "opacity-35" : ""}`}>
                  {line && <span aria-hidden className={`absolute inset-x-1 z-[1] h-[3px] rounded-full bg-(--d-accent) ${line === "top" ? "-top-[1.5px]" : "-bottom-[1.5px]"}`} />}
                  <button
                    type="button"
                    onClick={() => {
                      if (wasDrag()) return;
                      if (ticked.length) place(ticked, c.id);
                      else showRow(c.id);
                    }}
                    aria-label={ticked.length ? `Move ${count(ticked.length)} to ${c.title}` : `Show ${c.title}`}
                    className={`flex h-8 w-full items-center gap-2 rounded-lg px-1.5 text-left text-[13px] font-medium select-none ${ticked.length ? "cursor-pointer" : "cursor-grab"} ${takes ? "bg-(--d-accent-wash) text-(--d-accent) ring-2 ring-(--d-accent)" : "hover:bg-(--d-hover)"}`}
                  >
                    <CategoryIcon icon={c.icon} color={c.color} size={22} />
                    <span className="min-w-0 flex-1 truncate">{c.title}</span>
                    <span className="tnum text-xs text-(--d-faint)">{c.games.length}</span>
                    <Grip />
                  </button>
                </li>
              );
            })}
            <li data-row={POOL}>
              <button
                type="button"
                onClick={() => (ticked.length ? place(ticked, POOL) : showRow(POOL))}
                className={`mt-1 flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-[13px] text-(--d-sub) ${drag?.held.kind === "games" && target?.category === POOL ? "bg-(--d-accent-wash) ring-2 ring-(--d-accent)" : "hover:bg-(--d-hover)"}`}
              >
                <span className="min-w-0 flex-1 truncate">Without a category</span>
                <span className="tnum text-xs text-(--d-faint)">{pool.length}</span>
              </button>
            </li>
          </ol>
        </nav>

        <div className="flex min-w-0 flex-col gap-2.5">
          {board.map((c, i) => {
            const keys = c.games.map((slug) => tileKey(c.id, slug));
            const on = keys.filter((k) => ticks.has(k)).length;
            const shown = c.games.filter((slug) => !isHidden.has(slug)).length;
            return (
              <section key={c.id} data-drop={c.id} aria-label={c.title} className={`dash-card scroll-mt-32 lg:scroll-mt-12 px-3 pt-2 pb-3 ${drag?.held.kind === "games" && target?.category === c.id ? "ring-2 ring-(--d-accent)" : ""}`}>
                <header className="mb-1.5 flex min-h-8 items-center gap-2">
                  <input
                    type="checkbox"
                    ref={(el) => {
                      if (el) el.indeterminate = on > 0 && on < keys.length;
                    }}
                    checked={on > 0 && on === keys.length}
                    disabled={!keys.length}
                    onChange={() => tickAll(keys, on < keys.length)}
                    aria-label={`Tick every game in ${c.title}`}
                    title="Tick all"
                    className="mx-1 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#1072ed]"
                  />
                  <CategoryIcon icon={c.icon} color={c.color} size={24} />
                  <h2 className="min-w-0 truncate text-sm font-semibold">{c.title}</h2>
                  <span className="shrink-0 truncate text-xs text-(--d-faint)">
                    {c.games.length === 0 ? "empty, not on the home page" : shown === 0 ? "all hidden, not on the home page" : shown}
                    {shown > 0 && shown < c.games.length && ` · ${c.games.length - shown} hidden`}
                    {shown > 0 && shown < LINE && <span className="max-sm:hidden"> · {LINE - shown} more fill the line</span>}
                  </span>
                  <div className="ml-auto flex shrink-0 items-center">
                    <IconButton label={`Move ${c.title} up`} disabled={saving || i === 0} onClick={(e) => shiftRow(e, c.id, -1)} path="M12 19V5M6 11l6-6 6 6" />
                    <IconButton label={`Move ${c.title} down`} disabled={saving || i === board.length - 1} onClick={(e) => shiftRow(e, c.id, 1)} path="M12 5v14M6 13l6 6 6-6" />
                    <IconButton label={`Change the name, icon or color of ${c.title}`} disabled={saving} onClick={() => setDialog(c)} path="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
                    {/* The site's menu has a link to Trending, and Online comes back by itself. */}
                    <IconButton label={KEPT[c.id] ?? `Delete ${c.title}`} disabled={saving || c.id in KEPT} onClick={() => removeRow(c)} path="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />
                  </div>
                </header>
                {grid(c.id, c.games, "Drag games here, or tick some and pick this category.")}
              </section>
            );
          })}
          <section data-drop={POOL} aria-label="Without a category" className={`scroll-mt-32 lg:scroll-mt-12 rounded-[14px] border border-dashed border-(--d-axis) px-3 pt-2 pb-3 ${drag?.held.kind === "games" && target?.category === POOL ? "ring-2 ring-(--d-accent)" : ""}`}>
            <header className="mb-1.5 flex min-h-8 items-center gap-2 px-1">
              <h2 className="text-sm font-semibold">Without a category</h2>
              <span className="text-xs text-(--d-faint)">{pool.length || ""}</span>
            </header>
            {grid(POOL, pool, "Every game has a category. Games you take out land here; players still find them with search and under All games.")}
          </section>
        </div>
      </div>

      {/* Stays at the bottom of the screen. */}
      <div className="dash-card sticky bottom-0 z-[5] mt-3 flex flex-wrap items-center gap-2 px-3 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        {ticked.length > 0 ? (
          <>
            <span role="status" className="text-[13px] font-semibold text-(--d-accent)">
              {ticked.length} ticked
            </span>
            <Pick label="Move to…" onPick={(id) => place(ticked, id)} disabled={saving}>
              {options}
              <option value="-">Without a category</option>
            </Pick>
            <Pick label="Also show in…" title="They stay in their own category too" onPick={(id) => place(ticked, id, null, true)} disabled={saving}>
              {options}
            </Pick>
            <button type="button" onClick={() => setDialog("new")} disabled={saving} className={BUTTON}>
              New category
            </button>
            <button type="button" onClick={() => place(ticked, POOL)} disabled={saving} className={BUTTON}>
              Take out
            </button>
            <button
              type="button"
              onClick={() => {
                hide(tickedSlugs, !allHidden);
                setTicks(new Set());
              }}
              disabled={saving}
              title={allHidden ? "Show them on the home page again" : "On the home page only: players still find them under All games and in search"}
              className={BUTTON}
            >
              <Mark path={allHidden ? EYE : EYE_OFF} /> {allHidden ? "Show on home" : "Hide on home"}
            </button>
            <button type="button" onClick={() => setTicks(new Set())} className={`${BUTTON} ring-0!`}>
              Clear
            </button>
          </>
        ) : (
          <p role="status" className="min-w-0 text-[13px] text-(--d-sub)">
            {note || (changed ? "Not saved yet." : "Drag games and categories, or tick games and pick a category.")}
          </p>
        )}
        <div className={`ml-auto flex items-center gap-1.5 ${ticked.length ? "max-sm:hidden" : ""}`}>
          <IconButton label="Undo (Ctrl+Z)" disabled={saving || !history || history.at === 0} onClick={() => step(-1)} path="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
          <IconButton label="Redo (Ctrl+Y)" disabled={saving || !history || history.at === history.steps.length - 1} onClick={() => step(1)} path="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
          {changed && (
            <button type="button" onClick={() => go(base, "Back to what is saved. Undo brings your changes back.")} disabled={saving} className={`${BUTTON} ring-0!`}>
              Discard
            </button>
          )}
          <button type="button" onClick={save} disabled={saving || !(changed || behind)} className="h-8 rounded-lg bg-[#1072ed] px-4 text-[13px] font-semibold text-white transition hover:brightness-110 disabled:opacity-50">
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
        {(error || loadError) && (
          <p role="alert" className="w-full text-[13px] font-medium text-(--critical)">
            {error || loadError?.message}
          </p>
        )}
      </div>

      {drag && (
        <div ref={ghost} aria-hidden className="pointer-events-none fixed top-0 left-0 z-50 flex items-center gap-2 rounded-lg border border-(--d-accent) bg-(--d-card) px-2 py-1.5 text-[13px] font-medium shadow-xl">
          <Ghost held={drag.held} board={board} />
        </div>
      )}
      {dialog && (
        <CategoryDialog
          category={dialog === "new" ? null : dialog}
          used={new Set(board.map((c) => c.color.toUpperCase()))}
          games={dialog === "new" ? new Set(ticked.map((k) => partsOf(k).slug)).size : 0}
          onSave={saveLook}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

function Ghost({ held, board }: { held: Held; board: Board }) {
  if (held.kind === "category") {
    const c = board.find((x) => x.id === held.id);
    return c ? <><CategoryIcon icon={c.icon} color={c.color} size={22} />{c.title}</> : null;
  }
  const { slug } = partsOf(held.keys[0]);
  return (
    <>
      <GameIcon slug={slug} size={24} />
      {held.keys.length > 1 ? count(held.keys.length) : gameTitle(slug)}
    </>
  );
}

/** What a finger drags by. A mouse can drag the whole tile, so it only shows on touch screens. */
const Grip = () => (
  <span data-grip aria-hidden className="-mr-1 hidden h-full w-5 shrink-0 touch-none items-center justify-center text-(--d-faint) pointer-coarse:flex">
    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
      {[2, 8, 14].flatMap((cy) => [2, 8].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" />))}
    </svg>
  </span>
);

const EYE = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z";
const EYE_OFF = "M10 5.7a9 9 0 0 1 2-.2c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.6 7.4A16.5 16.5 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.7-1.3M10 10a3 3 0 0 0 4.1 4.1M4 4l16 16";

const Mark = ({ path }: { path: string }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={path} />
  </svg>
);

function IconButton({ label, path, onClick, disabled }: { label: string; path: string; onClick: (e: MouseEvent<HTMLButtonElement>) => void; disabled: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={label} aria-label={label} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-(--d-sub) hover:bg-(--d-hover) hover:text-(--d-ink) disabled:opacity-30">
      <Mark path={path} />
    </button>
  );
}

/** A menu of categories that acts at once. */
function Pick({ label, title, onPick, disabled, children }: { label: string; title?: string; onPick: (id: string) => void; disabled: boolean; children: ReactNode }) {
  return (
    <select value="" disabled={disabled} aria-label={label} title={title} onChange={(e) => onPick(e.target.value === "-" ? POOL : e.target.value)} className={`${BUTTON} max-w-36 cursor-pointer max-sm:max-w-[118px] bg-(--d-card)`}>
      <option value="" disabled>
        {label}
      </option>
      {children}
    </select>
  );
}
