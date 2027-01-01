import Link from "next/link";
import type { CSSProperties } from "react";
import type { RichGuide } from "@/games/rich-guides/types";
import GuideIcon, { IconTile } from "./icons";
import { cardWidth } from "./widths";

/** The ways to play, each a card that opens the game. */
export default function GuideModes({ modes, play, art }: { modes: RichGuide["modes"]; play: string; art?: string }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {modes.map((m) => (
        <li key={m.title} className={`home-card guide-card home-gamecard relative flex grow basis-full flex-col rounded-2xl border p-4 ${cardWidth(modes.length)}`} style={{ "--tone": m.color } as CSSProperties}>
          <div className="flex items-center gap-3">
            <IconTile name={m.icon} color={m.color} art={art} />
            <div className="min-w-0">
              <h3 className="text-lg leading-tight font-bold">
                <Link href={play} className="home-cardlink">
                  {m.title}
                </Link>
              </h3>
              <p className="guide-title text-sm font-bold">{m.players}</p>
            </div>
            <span className="guide-title ml-auto">
              <GuideIcon name="play" size={26} />
            </span>
          </div>
          <p className="home-sub mt-3 text-[15px] leading-snug">{m.text}</p>
        </li>
      ))}
    </ul>
  );
}
