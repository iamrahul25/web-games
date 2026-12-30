import Link from "next/link";
import type { ReactNode } from "react";
import GuideIcon from "./icons";

/** The yellow Play button with a play icon that beats and sends out rings. `cover`: the link fills the nearest positioned parent. */
export default function PlayButton({ href, cover = false, className = "", children }: { href: string; cover?: boolean; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={`guide-play ${cover ? "after:absolute after:inset-0 after:z-10" : "relative"} inline-flex items-center justify-center gap-3 rounded-full bg-[#FDD535] py-2.5 pr-7 pl-2.5 text-lg font-extrabold text-[#0B0B0F] ${className}`}>
      <span className="guide-play-icon relative grid h-10 w-10 flex-none place-items-center rounded-full bg-[#0B0B0F] text-[#FDD535]">
        <GuideIcon name="play" size={22} />
      </span>
      {children}
    </Link>
  );
}
