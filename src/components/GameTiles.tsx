import Link from "next/link";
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
          <li key={g.slug}>
            <Link href={gamePath(g.slug)} className="home-card home-gamecard group flex h-full flex-col overflow-hidden rounded-xl border">
              <span className="relative block aspect-[13/10] overflow-hidden">
                <span className="absolute inset-0 block transition duration-500 group-hover:scale-[1.06]">{Preview && <Preview />}</span>
              </span>
              <span className="block p-3 sm:p-4">
                <span className="block text-base font-bold sm:text-lg">{g.title}</span>
                <span className="home-sub mt-0.5 block text-[13px] leading-snug sm:text-[15px]">{g.tagline}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
