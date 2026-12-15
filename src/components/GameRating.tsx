"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import GameIcon from "@/components/GameIcon";
import GoogleSignIn, { canSignIn } from "@/components/player/GoogleSignIn";
import { useAccount } from "@/lib/player/hooks";
import { rateGame, useRatings } from "@/lib/player/ratings";

const STARS = [1, 2, 3, 4, 5];
const people = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "rating" : "ratings"}`;

function Star({ size, filled }: { size: number; filled: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#F5B301" : "none"} stroke={filled ? "#F5B301" : "currentColor"} strokeWidth="1.8" strokeLinejoin="round" className="flex-none" aria-hidden>
      <path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1-5.4-3-5.4 3 1.1-6.1-4.5-4.3 6.1-.8z" />
    </svg>
  );
}

/** A game card's rating ("★ 4.6"), which opens the box to rate it. It sits above the card's own link. */
export default function GameRating({ slug, title }: { slug: string; title: string }) {
  const { status, games } = useRatings();
  // The page's .home element, where the box goes: outside the card, so sorting the cards cannot close it.
  const [host, setHost] = useState<Element | null>(null);
  const rating = games[slug];

  if (status === "unavailable") return null;
  return (
    <>
      <button
        type="button"
        onClick={(e) => setHost(e.currentTarget.closest(".home") ?? document.body)}
        aria-label={rating ? `${title}: rated ${rating.avg.toFixed(1)} out of 5 from ${people(rating.count)}. Rate it` : `Rate ${title}`}
        title="Rate this game"
        className={`home-rating ${status === "loading" ? "invisible" : ""}`}
      >
        <Star size={15} filled={!!rating} />
        {rating ? (
          <>
            <span className="home-rating-avg">{rating.avg.toFixed(1)}</span>
            <span className="max-sm:hidden">({rating.count.toLocaleString("en-US")})</span>
          </>
        ) : (
          <span className="max-sm:hidden">Rate</span>
        )}
      </button>
      {host && createPortal(<RateBox slug={slug} title={title} onClose={() => setHost(null)} />, host)}
    </>
  );
}

function RateBox({ slug, title, onClose }: { slug: string; title: string; onClose: () => void }) {
  const account = useAccount();
  const { games, mine } = useRatings();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [hover, setHover] = useState(0);
  const [saving, setSaving] = useState(0);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const rating = games[slug];
  const own = saving || mine[slug] || 0;
  const shown = hover || own;

  useEffect(() => {
    const box = dialog.current;
    box?.showModal();
    return () => box?.close();
  }, []);

  // Once saved, the box has nothing more to say: it closes after a moment.
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => dialog.current?.close(), 1100);
    return () => clearTimeout(t);
  }, [saved]);

  const rate = async (stars: number) => {
    if (saving) return;
    setSaved(false);
    setError("");
    setSaving(stars);
    try {
      await rateGame(slug, stars);
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    }
    setSaving(0);
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={heading}
      // Ignored when it is open again already: React's development mode closes and reopens it on arrival.
      onClose={() => !dialog.current?.open && onClose()}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      className="m-auto w-[min(340px,calc(100%-32px))] rounded-2xl border border-(--h-line) bg-(--h-card) p-0 text-(--h-text) shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-[3px]"
    >
      <div className="relative flex flex-col items-center px-6 pt-7 pb-6 text-center">
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="home-iconbtn absolute top-2.5 right-2.5 grid h-9 w-9 cursor-pointer place-items-center rounded-lg">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <GameIcon slug={slug} size={52} />
        <h2 id={heading} className="mt-3 text-xl font-bold">
          Rate {title}
        </h2>

        {account.status === "signed-in" ? (
          <>
            <div role="group" aria-label="Your rating" onPointerLeave={() => setHover(0)} className="home-sub mt-3 flex">
              {STARS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => rate(n)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n)}
                  aria-label={n === 1 ? "1 star" : `${n} stars`}
                  aria-pressed={own === n}
                  className="cursor-pointer rounded-lg p-1.5 transition-transform duration-150 hover:scale-110 active:scale-95"
                >
                  <Star size={36} filled={n <= shown} />
                </button>
              ))}
            </div>
            <p role="status" className={`mt-2 min-h-5 text-sm ${error ? "text-[#e5484d]" : "home-sub"}`}>
              {error || (saved ? "Thanks for rating!" : saving ? "Saving…" : own ? `You rated it ${own} out of 5` : rating ? `${rating.avg.toFixed(1)} from ${people(rating.count)}` : "Be the first to rate it")}
            </p>
          </>
        ) : (
          <>
            <p className="home-sub mt-1 mb-4 text-sm">{canSignIn(account) ? "Sign in to rate this game." : "Ratings aren't available right now."}</p>
            {canSignIn(account) && <GoogleSignIn width={240} />}
          </>
        )}
      </div>
    </dialog>
  );
}
