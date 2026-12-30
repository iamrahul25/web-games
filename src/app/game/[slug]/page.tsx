import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import GameGuide from "@/components/game/GameGuide";
import { gameJsonLd } from "@/components/game/gameJsonLd";
import { guideMetadata } from "@/components/game/metadata";
import RichGameGuide from "@/components/game/guide/RichGameGuide";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import { addressOf, slugOf } from "@/games/addresses";
import { GAME_PAGES } from "@/games/pages";
import { LIVE_GAMES } from "@/games/registry";
import { RICH_GUIDES } from "@/games/rich-guides";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export function generateStaticParams() {
  return LIVE_GAMES.map((g) => ({ slug: addressOf(g.slug) }));
}

export async function generateMetadata({ params }: PageProps<"/game/[slug]">): Promise<Metadata> {
  const slug = slugOf((await params).slug);
  return Object.hasOwn(GAME_PAGES, slug) ? guideMetadata(slug) : {};
}

/**
 * The guide for the game named in the URL. It is read inside Suspense, so every guide shares one prefetched page
 * shell (header and footer). Each guide is still prerendered whole, so search engines get the full article.
 */
async function Guide({ params }: Pick<PageProps<"/game/[slug]">, "params">) {
  const slug = slugOf((await params).slug);
  if (!Object.hasOwn(GAME_PAGES, slug)) notFound();
  return (
    <>
      {Object.hasOwn(RICH_GUIDES, slug) ? <RichGameGuide slug={slug} rich={RICH_GUIDES[slug]} /> : <GameGuide slug={slug} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: gameJsonLd(slug) }} />
    </>
  );
}

export default function Page({ params }: PageProps<"/game/[slug]">) {
  return (
    <div className={`home ${figtree.className} min-h-dvh pb-20 sm:pb-0`}>
      <HomeHeader />
      <Suspense fallback={<main className="mx-auto min-h-dvh w-full max-w-[1120px] px-4 pt-6 sm:px-8" aria-busy />}>
        <Guide params={params} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
