"use client";

import Link from "next/link";
import GameIcon from "@/components/GameIcon";
import { gamePath } from "@/games/links";
import { useGamePopup } from "./useGamePopup";

/**
 * The "How to play" button in the game bar. It opens the game's rules in a short popup over the game, so a player
 * never has to leave the board to read them. The game waits meanwhile. The full write-up stays one link away on the game's guide page.
 */
export default function HowToPlayButton({ slug, name, steps, className }: { slug: string; name: string; steps: string[]; className: string }) {
  const { dialog, button, show, close, popup } = useGamePopup();

  return (
    <>
      <button ref={button} type="button" onClick={show} aria-label="How to play" title="How to play" className={className}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01" />
        </svg>
        <span className="hidden text-sm font-medium sm:inline">How to play</span>
      </button>

      <dialog
        ref={dialog}
        {...popup}
        aria-labelledby="howto-title"
        // a tap on the dimmed backdrop (the dialog element itself, outside its card) closes it
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto w-[min(440px,calc(100%-32px))] max-h-[calc(100dvh-32px)] overflow-hidden rounded-3xl bg-transparent p-0 text-(--s-text) backdrop:bg-black/50 backdrop:backdrop-blur-[3px]"
      >
        <div className="max-h-[calc(100dvh-32px)] overflow-auto rounded-3xl bg-(--s-bg) p-5 ring-1 ring-(--s-line) sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <GameIcon slug={slug} size={44} />
              <h2 id="howto-title" className="font-display text-[24px] leading-tight font-bold">
                How to play {name}
              </h2>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-xl bg-(--s-surface) ring-1 ring-(--s-line)"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <ol className="grid gap-3">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-[15px] leading-snug">
                <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-(--s-surface) text-[13px] font-bold ring-1 ring-(--s-line)">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link href={`${gamePath(slug)}#how-to-play`} onClick={close} className="text-[14px] font-semibold text-(--s-sub) underline underline-offset-4">
              More about {name}
            </Link>
            <button type="button" onClick={close} className="h-11 cursor-pointer rounded-xl bg-[#FDD535] px-6 text-[15px] font-semibold text-[#0b0b0f]">
              Got it
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
