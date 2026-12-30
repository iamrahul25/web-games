import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Link from "next/link";
import AllGames from "@/components/AllGames";
import Breadcrumbs, { breadcrumbLd, type Crumb } from "@/components/Breadcrumbs";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";
import { gamePath } from "@/games/links";
import { LIVE_GAMES, type GameEntry } from "@/games/registry";
import { OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const TITLE = "All Free Online Games to Play in Your Browser";
const DESCRIPTION = `Browse all ${LIVE_GAMES.length} free games on ${SITE.name}: arcade, action, sports, strategy, physics, word and puzzle games. No download, no sign-up.`;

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
  { heading: "Arcade, action and sports games", text: "Quick reactions, high scores and one more try.", tags: ["Arcade"] },
  { heading: "Physics games", text: "Dig, draw and pour, then let gravity do the rest.", tags: ["Physics"] },
  { heading: "Word, number and sorting games", text: "Maths brain teasers, word finding, merging and sorting.", tags: ["Numbers", "Math", "Words", "Sorting", "Match 3"] },
  { heading: "Logic and strategy games", text: "Think ahead, plan your moves and work out the answer.", tags: ["Logic"] },
  { heading: "Relaxing and observation games", text: "Slow down, look closely and unwind.", tags: ["Relaxing", "Observation", "Cute"] },
  { heading: "More puzzle and brain games", text: "Puzzles and tests that are a category of their own." },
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
            Arcade, action, sports, strategy, puzzles and more: every game on {SITE.name} is free and runs in your browser on phone, tablet or computer, with no
            download and no sign-up. Pick a game to read how it works, then press Play.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            {CATEGORY_PAGES.map((page) => (
              <li key={page.slug}>
                <Link href={categoryPath(page.slug)} className="home-chip inline-block rounded-full px-3 py-1.5 hover:underline">
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>

          <AllGames groups={grouped()} />
        </div>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
