import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { playMetadata } from "@/components/game/metadata";
import PlayPage, { PlayTopBar } from "@/components/game/PlayPage";
import ThemedFrame from "@/components/game/ThemedFrame";
import { GAME_PAGES } from "@/games/pages";

/*
 * The play page of every standalone game under public/, shown full-screen in a frame. The React games have their
 * own folder next to this one (app/game/<slug>/play), which takes precedence.
 */
const framed = (slug: string) => (Object.hasOwn(GAME_PAGES, slug) ? GAME_PAGES[slug].src : undefined);

export function generateStaticParams() {
  return Object.keys(GAME_PAGES)
    .filter(framed)
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/game/[slug]/play">): Promise<Metadata> {
  const { slug } = await params;
  return framed(slug) ? playMetadata(slug) : {};
}

/** The game named in the URL. It is read inside Suspense, so every game shares one prefetched page shell. */
async function Game({ params }: Pick<PageProps<"/game/[slug]/play">, "params">) {
  const { slug } = await params;
  const src = framed(slug);
  if (!src) notFound();
  return (
    <PlayPage slug={slug}>
      <PlayTopBar slug={slug} />
      <ThemedFrame key={slug} src={src} title={`${GAME_PAGES[slug].name} game`} className="block h-[calc(100dvh-3.5rem)] w-full border-0 bg-(--s-bg)" />
    </PlayPage>
  );
}

export default function Page({ params }: PageProps<"/game/[slug]/play">) {
  return (
    <Suspense
      fallback={
        // The game bar and an empty board, the same size as the page that replaces them.
        <div className="min-h-dvh bg-(--s-bg)" aria-busy>
          <div className="gbar h-14 border-b" />
        </div>
      }
    >
      <Game params={params} />
    </Suspense>
  );
}
