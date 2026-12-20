"use client";

// Shared by the two game lists of the home page (Trending.tsx and GameOrder.tsx): loading and saving a list, and the tiles
// that are dragged, numbered or moved with the arrow keys.
import { type PointerEvent as ReactPointerEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { type ListName, type SavedOrder, setGameOrder } from "@/lib/game-order";
import type { ViewProps } from "../DeveloperApp";
import { ApiError, api } from "../api";
import { ago } from "../format";
import { GameName, gameTitle } from "../meta";

/** A copy of the list with one game moved to a place (0 is the first). */
export function placeAt(list: string[], slug: string, to: number): string[] {
  const next = list.filter((s) => s !== slug);
  next.splice(to, 0, slug);
  return next;
}

// ---- Loading and saving ------------------------------------------------------------------------------------------

/** `toSlugs` turns what is saved (null: nothing) into the games as the home page shows them. */
export function useSavedList(name: ListName, toSlugs: (games: string[] | null) => string[], { stamp, setBusy }: Pick<ViewProps, "stamp" | "setBusy">) {
  const [saved, setSaved] = useState<SavedOrder | null>(null);
  /** The list being changed; null while it is the saved one. The refresh button leaves it alone. */
  const [draft, setDraft] = useState<string[] | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setSaved(await api<SavedOrder>("/api/game-order"));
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

  const shown = toSlugs(saved?.[name].games ?? null);
  const list = draft ?? shown;

  const change = (next: string[]) => {
    setDraft(next.join() === shown.join() ? null : next);
    setError("");
    setNote("");
  };

  const send = async (init: RequestInit, done: string) => {
    setSaving(true);
    setError("");
    setNote("");
    try {
      const next = await api<SavedOrder>(`/api/game-order/${name}`, init);
      setSaved(next);
      setDraft(null);
      setGameOrder(next);
      setNote(done);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return {
    /** Null until it has loaded. */
    saved: saved?.[name] ?? null,
    list,
    changed: draft !== null,
    change,
    discard: () => change(shown),
    save: () => send({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ games: list }) }, "Saved. The home page shows this order now."),
    reset: () => {
      if (!confirm("Go back to the original order? The saved one is removed.")) return;
      send({ method: "DELETE" }, "The home page shows the original order again.");
    },
    loadError,
    load,
    saving,
    error,
    note,
  };
}
export type ListEditor = ReturnType<typeof useSavedList>;

/** When the list was saved, and the way back to the one in the code. */
export function ChangedAt({ editor }: { editor: ListEditor }) {
  const { saved, saving, reset } = editor;
  if (!saved?.games || !saved.updatedAt) return "The original order";
  return (
    <>
      Changed <time dateTime={saved.updatedAt} title={new Date(saved.updatedAt).toLocaleString()}>{ago(saved.updatedAt)}</time> ·{" "}
      <button type="button" onClick={reset} disabled={saving} className="font-medium text-(--d-accent) hover:underline disabled:opacity-50">
        Use the original order
      </button>
    </>
  );
}

/** Save and discard. Stays at the bottom of the screen while a long list scrolls behind it. */
export function SaveBar({ editor, blocked, children }: { editor: ListEditor; /** Why this list can't be saved yet. */ blocked?: string; children?: ReactNode }) {
  const { changed, saving, error, note, save, discard } = editor;
  const message = blocked || note || (changed ? "Not saved yet." : "");
  return (
    <div className="sticky bottom-0 z-[5] flex flex-wrap items-center gap-2 rounded-b-[13px] border-t border-(--d-line) bg-(--d-card) px-5 py-3.5">
      <button
        type="button"
        onClick={save}
        disabled={saving || !changed || !!blocked}
        className="rounded-lg bg-[#1072ed] px-3.5 py-1.5 text-[13px] font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save"}
      </button>
      {changed && (
        <button type="button" onClick={discard} disabled={saving} className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-(--d-sub) hover:bg-(--d-hover)">
          Discard changes
        </button>
      )}
      <p role="status" className="text-[13px] text-(--d-sub) empty:hidden">
        {message}
      </p>
      {children}
      {error && (
        <p role="alert" className="w-full text-sm font-medium text-(--critical)">
          {error}
        </p>
      )}
    </div>
  );
}

// ---- Moving the games --------------------------------------------------------------------------------------------

/** Dragging this close to the top or bottom edge scrolls the list. */
const EDGE = 80;

function scrollerOf(el: Element): Element {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return document.scrollingElement ?? document.documentElement;
}

/**
 * Drag to reorder. With a mouse the whole tile can be dragged; on a touch screen only its grip, so the page still
 * scrolls. The tiles are only moved with CSS `order` during the drag, because moving the elements would end it.
 */
function useDrag(list: string[], change: (next: string[]) => void, disabled: boolean) {
  const [drag, setDrag] = useState<{ slug: string; list: string[] } | null>(null);

  const start = (slug: string, e: ReactPointerEvent<HTMLElement>) => {
    const from = e.target as Element;
    const onGrip = from.closest("[data-grip]");
    if (disabled || e.button !== 0 || !e.isPrimary) return;
    if (!onGrip && (e.pointerType !== "mouse" || from.closest("input, button"))) return;

    const tile: HTMLElement = e.currentTarget;
    const scroller = scrollerOf(tile);
    const box = scroller === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
    let order = list;
    let x = e.clientX;
    let y = e.clientY;
    let frame = 0;

    /** Puts the game where the pointer is. */
    const place = () => {
      const over = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-slug]");
      if (!over || over === tile || over.parentElement !== tile.parentElement) return;
      order = placeAt(order, slug, order.indexOf(over.dataset.slug!));
      setDrag({ slug, list: order });
    };
    const scroll = () => {
      const by = y < box.top + EDGE ? y - box.top - EDGE : y > box.bottom - EDGE ? y - box.bottom + EDGE : 0;
      if (by) {
        scroller.scrollBy({ top: Math.max(-EDGE, Math.min(EDGE, by)) / 5, behavior: "instant" });
        place();
      }
      frame = requestAnimationFrame(scroll);
    };
    const stop = new AbortController();
    const end = (keep: boolean) => {
      if (stop.signal.aborted) return;
      stop.abort();
      cancelAnimationFrame(frame);
      setDrag(null);
      if (keep && order !== list) change(order);
    };
    const on = { signal: stop.signal };
    tile.addEventListener("pointermove", (m) => ((x = m.clientX), (y = m.clientY), place()), on);
    tile.addEventListener("pointerup", () => end(true), on);
    tile.addEventListener("pointercancel", () => end(false), on);
    tile.addEventListener("lostpointercapture", () => end(false), on); // also when the view is closed mid-drag
    window.addEventListener("keydown", (k) => k.key === "Escape" && end(false), on);
    tile.setPointerCapture(e.pointerId);
    frame = requestAnimationFrame(scroll);
    setDrag({ slug, list });
  };

  return { drag, start };
}

/** The games in their order. `action` is the button at the end of a tile. */
export function GameTiles({
  editor,
  className,
  dim,
  action,
  children,
}: {
  editor: ListEditor;
  className: string;
  /** Games to fade, such as the ones a search didn't find. */
  dim?: (slug: string) => boolean;
  action: (slug: string, at: number) => ReactNode;
  children?: ReactNode;
}) {
  const { list, change, saving } = editor;
  const { drag, start } = useDrag(list, change, saving);
  const order = drag?.list ?? list;
  const move = (slug: string, to: number) => change(placeAt(list, slug, Math.max(0, Math.min(list.length - 1, to))));

  return (
    <ol className={className}>
      {list.map((slug) => {
        const at = order.indexOf(slug);
        const title = gameTitle(slug);
        return (
          <li
            key={slug}
            data-slug={slug}
            style={{ order: at }}
            onPointerDown={(e) => start(slug, e)}
            onDragStart={(e) => e.preventDefault()}
            className={`flex min-w-0 items-center gap-2 rounded-lg border bg-(--d-card) py-1.5 pr-2 pl-1 select-none ${
              drag?.slug === slug ? "cursor-grabbing border-(--d-accent) shadow-lg ring-2 ring-(--d-accent)" : "cursor-grab border-(--d-line)"
            } ${dim?.(slug) && drag?.slug !== slug ? "opacity-30" : ""}`}
          >
            <button
              type="button"
              data-grip
              disabled={saving}
              aria-label={`${title}, place ${at + 1} of ${list.length}. Drag it, or press the arrow keys to move it.`}
              onKeyDown={(e) => {
                const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
                if (!by) return;
                e.preventDefault();
                move(slug, at + by);
              }}
              className="flex h-9 w-7 shrink-0 cursor-[inherit] touch-none items-center justify-center rounded-md text-(--d-faint) hover:text-(--d-ink)"
            >
              <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden>
                {[3, 9, 15].flatMap((cy) => [4, 10].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" />))}
              </svg>
            </button>
            <Place key={at} at={at} count={list.length} title={title} disabled={saving} onPlace={(to) => move(slug, to)} />
            <span className="flex min-w-0 flex-1 text-sm">
              <GameName slug={slug} size={30} />
            </span>
            {action(slug, at)}
          </li>
        );
      })}
      {children}
    </ol>
  );
}

/** A game's place as a number; typing another one and pressing Enter moves it there. */
function Place({ at, count, title, disabled, onPlace }: { at: number; count: number; title: string; disabled: boolean; onPlace: (to: number) => void }) {
  return (
    <input
      type="text"
      inputMode="numeric"
      defaultValue={at + 1}
      disabled={disabled}
      aria-label={`Place of ${title}`}
      title="Type a number and press Enter to move it there"
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === "Escape") e.currentTarget.value = String(at + 1);
        if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
      }}
      onBlur={(e) => {
        const typed = Number(e.currentTarget.value);
        const to = Number.isInteger(typed) && typed > 0 ? Math.min(typed, count) - 1 : at;
        e.currentTarget.value = String(at + 1);
        if (to !== at) onPlace(to);
      }}
      className="tnum h-7 w-9 shrink-0 cursor-text rounded-md bg-(--d-hover) text-center text-[13px] font-medium text-(--d-sub) outline-none focus:text-(--d-ink) focus:ring-2 focus:ring-(--d-accent)"
    />
  );
}

export function IconButton({ label, path, onClick, disabled }: { label: string; path: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-(--d-sub) hover:bg-(--d-hover) hover:text-(--d-ink) disabled:opacity-30"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={path} />
      </svg>
    </button>
  );
}
