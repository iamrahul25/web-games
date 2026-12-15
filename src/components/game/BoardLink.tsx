"use client";

/** The guide page's way to this game's leaderboard, with the player's own place this week when they are on it. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchBoard, type Board } from "@/lib/player/account";
import { isEndless, scoreOf, unitOf, withUnit } from "@/lib/player/board";
import { useAccount } from "@/lib/player/hooks";

export default function BoardLink({ slug, name }: { slug: string; name: string }) {
  const account = useAccount();
  const signedIn = account.status === "signed-in";
  const [board, setBoard] = useState<Board | null>(null);
  const period = isEndless(slug) ? "all" : "week";

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    fetchBoard(period, slug)
      .then((b) => live && b.game === slug && setBoard(b))
      .catch(() => {}); // the link works without it
    return () => {
      live = false;
    };
  }, [signedIn, period, slug]);

  const you = signedIn ? board?.you : null;
  const unit = unitOf(period, slug);
  return (
    <Link href={`/leaderboard?game=${slug}&period=${period}`} className="home-card mt-4 flex min-h-16 items-center gap-3 rounded-xl border px-4 py-2.5">
      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-[#FDD535] text-[#5A4200]" aria-hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 3h10v5a5 5 0 0 1-10 0V3zM5 4h2v3H5a1.5 1.5 0 0 1 0-3zM17 4h2a1.5 1.5 0 0 1 0 3h-2V4zM11 13h2v4h-2zM8 18h8a1 1 0 0 1 1 1v2H7v-2a1 1 0 0 1 1-1z" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{name} leaderboard</span>
        <span className="home-sub block text-sm">
          {you ? `You're #${you.rank} ${period === "week" ? "this week" : "of all time"} · ${withUnit(scoreOf(unit, you), unit)}` : period === "week" ? "See this week's top players" : "See the best scores"}
        </span>
      </span>
      <span className="text-sm font-bold text-[#1072ED]">Open</span>
    </Link>
  );
}
