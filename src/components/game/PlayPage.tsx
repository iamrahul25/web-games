import Link from "next/link";
import type { ReactNode } from "react";
import GameIcon from "@/components/GameIcon";
import { gamePath, relatedGames } from "@/games/links";
import { GAME_PAGES } from "@/games/pages";
import GameTopBar from "./GameTopBar";
import { ImmersiveExit } from "./Immersive";
import { ClosePopupsOnLeave } from "./leave";
import RatioFrame from "./RatioFrame";
import RememberGame from "./RememberGame";

/**
 * The /game/<slug>/play page around a game: the game fills the screen, with a short way back to its guide and on to
 * other games underneath. It can be shown in the developer recording frame (see /developer).
 *
 * The game bar is drawn here, outside the game, so it is the same on every game. Only the part under it scrolls: the
 * bar stays where it is, with no scrollbar beside it. Immersive mode hides the bar and the links under the game.
 */
export default function PlayPage({ slug, children }: { slug: string; children: ReactNode }) {
  const page = GAME_PAGES[slug];
  return (
    <RatioFrame>
      <main className="flex h-dvh flex-col overflow-hidden bg-(--s-bg)">
        <h1 className="sr-only">{page.heading}</h1>
        <GameTopBar slug={slug} name={page.name} howTo={page.howTo} />
        <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:none]">
          {children}
          <section aria-labelledby="more-heading" className="play-more ui-zoom border-t border-(--s-line) bg-(--s-bg) px-5 py-10 text-(--s-text)">
            <div className="mx-auto max-w-2xl">
              <h2 id="more-heading" className="font-display text-2xl font-bold tracking-tight">
                More about {page.name}
              </h2>
              <p className="mt-2 text-(--s-sub)">{page.short}</p>
              <Link href={gamePath(slug)} className="mt-3 inline-block font-semibold text-(--s-accent) hover:underline">
                {page.name} guide: how to play, tips and FAQ →
              </Link>
              <h2 className="font-display mt-8 text-xl font-bold tracking-tight">Games like {page.name}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {relatedGames(slug).map((g) => (
                  <li key={g.slug}>
                    <Link href={gamePath(g.slug)} className="flex h-full items-center gap-3.5 rounded-xl bg-(--s-surface) px-4 py-3 ring-1 ring-(--s-line) transition hover:ring-(--s-accent)">
                      <GameIcon slug={g.slug} size={48} />
                      <span className="min-w-0">
                        <span className="font-display font-bold">{g.title}</span>
                        <span className="mt-0.5 block text-sm text-(--s-sub)">{g.tagline}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
        <ImmersiveExit />
        <RememberGame slug={slug} />
        <ClosePopupsOnLeave />
      </main>
    </RatioFrame>
  );
}
