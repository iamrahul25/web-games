"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { startAccount } from "@/lib/player/account";
import { startEndBoard } from "@/lib/player/end-board";
import { BADGE_EVENT } from "@/lib/player/profile";
import type { Badge } from "@/lib/player/badges";
import BadgeMedal from "./BadgeMedal";
import SignInNudge from "./SignInNudge";
import "./player.css";

/** Starts account sync and the games' end-screen leaderboards once, pops up a badge when one is earned (on any page, games included), and asks guests to sign in. */
export default function PlayerLayer() {
  const [toasts, setToasts] = useState<(Badge & { key: number })[]>([]);

  useEffect(() => {
    startAccount();
    startEndBoard();
    const onBadge = (e: Event) => {
      const badge = (e as CustomEvent<Badge>).detail;
      const key = Date.now() + Math.random();
      setToasts((list) => [...list.slice(-2), { ...badge, key }]);
      setTimeout(() => setToasts((list) => list.filter((t) => t.key !== key)), 5200);
    };
    addEventListener(BADGE_EVENT, onBadge);
    return () => removeEventListener(BADGE_EVENT, onBadge);
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <SignInNudge />
      </Suspense>
      {toasts.length > 0 && (
        <div className="pl-toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <Link key={t.key} href="/profile#badges" className="pl-toast">
              <BadgeMedal tier={t.tier} glyph={t.glyph} size={46} />
              <span className="min-w-0">
                <span className="pl-toast-kicker">Badge unlocked</span>
                <span className="pl-toast-name">{t.name}</span>
                <span className="pl-toast-desc">{t.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
