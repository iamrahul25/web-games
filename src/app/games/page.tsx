import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Breadcrumbs, { breadcrumbLd, type Crumb } from "@/components/Breadcrumbs";
import GameTiles from "@/components/GameTiles";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import { groupedGames } from "@/games/groups";
import { gamePath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const TITLE = "All Free Online Puzzle and Brain Games";
const DESCRIPTION = `Browse all ${LIVE_GAMES.length} free games on ${SITE.name}: logic, physics, word, number and arcade games. Play in your browser with no download.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games" },
  openGraph: { siteName: SITE.name, locale: "en_US", type: "website", title: TITLE, description: DESCRIPTION, url: "/games", images: [{ url: "/opengraph-image", ...OG_SIZE, alt: SITE.name }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const CRUMBS: Crumb[] = [
  { name: "Home", href: "/" },
  { name: "Games", href: "/games" },
];

export default function AllGamesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE.url}/games#webpage`,
        url: `${SITE.url}/games`,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url },
        breadcrumb: { "@id": `${SITE.url}/games#breadcrumb` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: LIVE_GAMES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: `${SITE.url}${gamePath(g.slug)}` })),
        },
        inLanguage: "en",
      },
      breadcrumbLd(`${SITE.url}/games#breadcrumb`, CRUMBS),
    ],
  };

  return (
    <div className={`home ${figtree.className}`}>
      <HomeHeader />
      <main className="px-4 pt-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Breadcrumbs items={CRUMBS} />
          <h1 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">{TITLE}</h1>
          <p className="home-sub mt-3 max-w-3xl text-lg">
            Every game on {SITE.name} is free and runs in your browser on phone, tablet or computer, with no download and no account. Pick a game to read how it
            works, then press Play.
          </p>

          {groupedGames().map((group) => (
            <section key={group.heading} className="mt-10">
              <h2 className="text-[26px] font-bold">{group.heading}</h2>
              <p className="home-sub mt-1 mb-4">{group.text}</p>
              <GameTiles games={group.games} />
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
