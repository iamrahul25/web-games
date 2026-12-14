import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { notFound } from "next/navigation";
import GameGuide from "@/components/game/GameGuide";
import { gameJsonLd } from "@/components/game/gameJsonLd";
import { guideMetadata } from "@/components/game/metadata";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import { GAME_PAGES } from "@/games/pages";
import { LIVE_GAMES } from "@/games/registry";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export function generateStaticParams() {
  return LIVE_GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/game/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return Object.hasOwn(GAME_PAGES, slug) ? guideMetadata(slug) : {};
}

export default async function Page({ params }: PageProps<"/game/[slug]">) {
  const { slug } = await params;
  if (!Object.hasOwn(GAME_PAGES, slug)) notFound();
  return (
    <div className={`home ${figtree.className} min-h-dvh pb-20 sm:pb-0`}>
      <HomeHeader />
      <GameGuide slug={slug} />
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: gameJsonLd(slug) }} />
    </div>
  );
}
