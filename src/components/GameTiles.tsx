import Link from "next/link";
import GameRating from "@/components/GameRating";
import { PREVIEWS } from "@/components/home/previews";
import { gamePath } from "@/games/links";
import type { GameEntry } from "@/games/registry";

/** A grid of game cards with their art, each linking to the game's guide page. */
export default function GameTiles({ games }: { games: GameEntry[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-4">
      {games.map((g) => {
        const Preview = PREVIEWS[g.slug];
        return (
          <li key={g.slug} className="home-card home-gamecard group relative flex flex-col overflow-hidden rounded-xl border">
            <div className="relative aspect-[13/10] overflow-hidden">
              <span className="absolute inset-0 block transition duration-500 group-hover:scale-[1.06]">{Preview && <Preview />}</span>
            </div>
            <div className="p-3 sm:p-4">
              <div className="flex items-start justify-between gap-1 sm:gap-2">
                <Link href={gamePath(g.slug)} className="home-cardlink min-w-0 pt-0.5 text-[15px] font-bold sm:pt-0 sm:text-lg">
                  {g.title}
                </Link>
                <GameRating slug={g.slug} title={g.title} />
              </div>
              <p className="home-sub mt-0.5 text-[13px] leading-snug sm:text-[15px]">{g.tagline}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
