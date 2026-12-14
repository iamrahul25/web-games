"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fetchBoard, type Board, type BoardRow } from "@/lib/player/account";
import { colorFor, fmt, isEndless, valueOf } from "@/lib/player/board";
import { useAccount } from "@/lib/player/hooks";
import GoogleSignIn from "./GoogleSignIn";

const SHOWN = 10;

/**
 * Freezes a standalone game in its frame while the popup covers it, and returns the way to carry on. Its animation
 * frames are held back, which stops the action games (they all cap the time step, so nothing jumps afterwards), and
 * it is told its tab is hidden, which many games answer by pausing their timers and sound.
 */
function freezeGame(frame: HTMLIFrameElement | null): () => void {
  try {
    const win = frame?.contentWindow;
    const doc = frame?.contentDocument;
    if (!win || !doc) return () => {};
    const request = win.requestAnimationFrame;
    const cancel = win.cancelAnimationFrame;
    const held = new Map<number, FrameRequestCallback>();
    // Ids far above the browser's own, so cancelling a held frame can't cancel a real one.
    let id = 1e9;
    win.requestAnimationFrame = (cb) => {
      held.set(++id, cb);
      return id;
    };
    win.cancelAnimationFrame = (n) => {
      if (!held.delete(n)) cancel.call(win, n);
    };
    Object.defineProperty(doc, "hidden", { configurable: true, get: () => true });
    doc.dispatchEvent(new Event("visibilitychange"));
    return () => {
      win.requestAnimationFrame = request;
      win.cancelAnimationFrame = cancel;
      held.forEach((cb) => request.call(win, cb));
      delete (doc as { hidden?: boolean }).hidden;
      doc.dispatchEvent(new Event("visibilitychange"));
    };
  } catch {
    return () => {}; // not ours
  }
}

/** The "Leaderboard" button in the game bar: this game's board in a popup, so the player never leaves the game. */
export default function GameLeaderboard({ slug, name, className }: { slug: string; name: string; className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const resume = useRef<(() => void) | null>(null);
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<{ key: string; data?: Board; error?: string } | null>(null);
  const syncedAt = account.status === "signed-in" ? account.syncedAt : 0;
  const key = `${slug}:${account.status}:${syncedAt}`;

  useEffect(() => {
    if (!open || account.status === "loading") return;
    let live = true;
    fetchBoard("game", slug)
      .then((data) => live && setState({ key, data }))
      .catch((e) => live && setState({ key, error: (e as Error).message || "Couldn't load the leaderboard." }));
    return () => {
      live = false;
    };
  }, [open, slug, key, account.status]);

  const frame = () => button.current?.closest("main")?.querySelector<HTMLIFrameElement>('iframe[title$=" game"]') ?? null;

  const show = () => {
    setOpen(true);
    resume.current ??= freezeGame(frame());
    dialog.current?.showModal();
  };

  // Runs however the dialog closes (button, backdrop or Escape).
  const closed = () => {
    setOpen(false);
    resume.current?.();
    resume.current = null;
    // Hand the keyboard back to the game, so Space doesn't press this button again.
    button.current?.blur();
    frame()?.contentWindow?.focus();
  };

  const close = () => dialog.current?.close();

  const board = state?.key === key ? state.data : undefined;
  const error = state?.key === key ? state.error : undefined;
  const rows = board?.rows.slice(0, SHOWN) ?? [];
  const you = board?.you && !rows.some((r) => r.you) ? board.you : null;

  return (
    <>
      <button ref={button} type="button" onClick={show} aria-label={`${name} leaderboard`} title="Leaderboard" className={className}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-[#E0A800]" aria-hidden>
          <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />
        </svg>
        <span className="hidden text-sm font-medium md:inline">Leaderboard</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="board-title"
        onClose={closed}
        onClick={(e) => e.target === dialog.current && close()}
        // Keys pressed in here must not reach the game's own shortcuts.
        onKeyDown={(e) => e.stopPropagation()}
        className="m-auto w-[min(440px,calc(100%-32px))] max-h-[calc(100dvh-32px)] overflow-hidden rounded-3xl bg-transparent p-0 text-(--s-text) backdrop:bg-black/50 backdrop:backdrop-blur-[3px]"
      >
        {open && (
          <div className="max-h-[calc(100dvh-32px)] overflow-auto rounded-3xl bg-(--s-bg) p-5 ring-1 ring-(--s-line) sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="board-title" className="font-display text-[24px] leading-tight font-bold">
                  {name} leaderboard
                </h2>
                <p className="mt-1 text-[13px] text-(--s-sub)">{isEndless(slug) ? "Best score in one game." : "Most stars in this game, then most levels cleared."}</p>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-xl bg-(--s-surface) ring-1 ring-(--s-line)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="mt-4" aria-live="polite">
              {error ? (
                <p className="rounded-xl bg-(--s-surface) px-4 py-6 text-center text-[14px] text-(--s-sub)">{error}</p>
              ) : !board ? (
                <div className="grid gap-2" aria-busy>
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="h-12 animate-pulse rounded-xl bg-(--s-surface)" />
                  ))}
                </div>
              ) : rows.length === 0 ? (
                <p className="rounded-xl bg-(--s-surface) px-4 py-6 text-center text-[14px] text-(--s-sub)">
                  No one here yet. {isEndless(slug) ? "Finish a run" : "Clear a level"} while signed in to take first place.
                </p>
              ) : (
                <ol className="grid gap-1.5">
                  {rows.map((r) => (
                    <Entry key={r.id} row={r} slug={slug} />
                  ))}
                  {you && <Entry row={you} slug={slug} />}
                </ol>
              )}
              {board && board.total > 0 && (
                <p className="mt-3 text-center text-[13px] text-(--s-sub)">
                  {fmt(board.total)} {board.total === 1 ? "player" : "players"} on this board
                </p>
              )}
            </div>

            {account.status === "signed-out" && (
              <div className="mt-4 flex flex-col items-center gap-2 border-t border-(--s-line) pt-4 text-center">
                <p className="text-[14px] text-(--s-sub)">Sign in with Google to get your name on the board. Your progress comes with you.</p>
                <GoogleSignIn width={230} />
              </div>
            )}

            {/* Stays in view while a long board scrolls, so the way back is always there. */}
            <div className="sticky -bottom-5 -mx-5 -mb-5 mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-(--s-line) bg-(--s-bg) px-5 py-3 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6">
              <Link href={`/leaderboard?game=${slug}`} onClick={close} className="text-[14px] font-semibold text-(--s-sub) underline underline-offset-4">
                All leaderboards
              </Link>
              <button type="button" onClick={close} className="h-11 cursor-pointer rounded-xl bg-[#FDD535] px-6 text-[15px] font-semibold text-[#0b0b0f]">
                Back to game
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function Entry({ row, slug }: { row: BoardRow; slug: string }) {
  const v = valueOf("game", slug, row);
  return (
    <li className={`flex items-center gap-3 rounded-xl px-3 py-2 ring-1 ${row.you ? "bg-(--s-surface) ring-[#1072ED]" : "ring-(--s-line)"}`}>
      <span className="w-6 flex-none text-center text-[14px] font-bold tabular-nums">{row.rank}</span>
      <span aria-hidden className="grid h-8 w-8 flex-none place-items-center rounded-full text-[14px] font-bold text-white" style={{ background: colorFor(row.name) }}>
        {row.name.trim()[0]?.toUpperCase() ?? "?"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-bold">
          {row.name}
          {row.you && <span className="ml-1.5 text-[11px] font-bold text-[#1072ED]">You</span>}
        </span>
        {v.sub && <span className="block text-[12px] text-(--s-sub)">{v.sub}</span>}
      </span>
      <span className="text-[15px] font-extrabold tabular-nums">
        {v.big} <span className="text-[12px] font-semibold opacity-70">{v.unit}</span>
      </span>
    </li>
  );
}
