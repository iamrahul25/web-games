import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Breadcrumbs, { breadcrumbLd, type Crumb } from "@/components/Breadcrumbs";
import GameTiles from "@/components/GameTiles";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import { gamePath } from "@/games/links";
import { LIVE_GAMES, type GameEntry } from "@/games/registry";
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

/** Each game is listed once, in the first group whose tags it carries; the last group takes the rest. */
const GROUPS: { heading: string; text: string; tags?: string[] }[] = [
  { heading: "Arcade and action games", text: "Quick reactions, high scores and one more try.", tags: ["Arcade"] },
  { heading: "Physics puzzle games", text: "Dig, draw and pour, then let gravity do the rest.", tags: ["Physics"] },
  { heading: "Word, number and sorting puzzles", text: "Maths brain teasers, word finding, merging and sorting.", tags: ["Numbers", "Math", "Words", "Sorting", "Match 3"] },
  { heading: "Logic puzzle games", text: "No guessing: work out the one answer that fits.", tags: ["Logic"] },
  { heading: "Relaxing and observation games", text: "Slow down, look closely and unwind.", tags: ["Relaxing", "Observation", "Cute"] },
  { heading: "More brain games", text: "Puzzles and tests that are a category of their own." },
];

function grouped() {
  let left: GameEntry[] = LIVE_GAMES;
  return GROUPS.map((group) => {
    const games = group.tags ? left.filter((g) => g.tags.some((t) => group.tags!.includes(t))) : left;
    left = left.filter((g) => !games.includes(g));
    return { ...group, games };
  }).filter((g) => g.games.length > 0);
}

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
    <div className={`home ${figtree.className} min-h-dvh`}>
      <HomeHeader />
      <main className="px-4 pt-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Breadcrumbs items={CRUMBS} />
          <h1 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">{TITLE}</h1>
          <p className="home-sub mt-3 max-w-3xl text-lg">
            Every game on {SITE.name} is free and runs in your browser on phone, tablet or computer, with no download and no account. Pick a game to read how it
            works, then press Play.
          </p>

          {grouped().map((group) => (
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
