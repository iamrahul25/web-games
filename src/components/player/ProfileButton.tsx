"use client";

import Link from "next/link";
import { useAccount, useStats } from "@/lib/player/hooks";
import { FlameIcon } from "./BadgeMedal";

/** Header shortcut to the profile: the player's picture (or a person icon) and the current streak. */
export default function ProfileButton({ className = "", streakClassName = "" }: { className?: string; streakClassName?: string }) {
  const account = useAccount();
  const { stats } = useStats();
  const user = account.status === "signed-in" ? account.user : null;
  const streak = stats?.streak ?? 0;

  return (
    <Link href="/profile" aria-label={streak ? `Your profile, ${streak} day streak` : "Your profile"} title="Your profile" className={`pl-profile-btn ${className}`}>
      {streak > 0 && (
        <span className={`pl-profile-streak ${streakClassName}`}>
          <FlameIcon size={16} />
          {streak}
        </span>
      )}
      <span className="pl-profile-avatar">
        {user?.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.picture} alt="" referrerPolicy="no-referrer" width={28} height={28} />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden>
            <circle cx="12" cy="8.5" r="3.8" />
            <path d="M4.5 20.2c1.2-3.6 4.1-5.4 7.5-5.4s6.3 1.8 7.5 5.4" />
          </svg>
        )}
      </span>
    </Link>
  );
}
