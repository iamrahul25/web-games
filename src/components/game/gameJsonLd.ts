import { breadcrumbLd, type Crumb } from "@/components/Breadcrumbs";
import { categoryPath, pageOfGame } from "@/games/category-pages";
import { gamePath, playPath } from "@/games/links";
import { GAME_PAGES } from "@/games/pages";
import { GAME_SEO } from "@/games/generated/seo";
import { RICH_GUIDES } from "@/games/rich-guides";
import { SITE } from "@/lib/site";

/** The page's own FAQ followed by the extra questions from GAME_SEO, without duplicates. */
export function fullFaq(slug: string) {
  const own = GAME_PAGES[slug]?.faq ?? [];
  const extra = GAME_SEO[slug]?.faq ?? [];
  const seen = new Set(own.map((f) => f.q));
  return [...own, ...extra.filter((f) => !seen.has(f.q))];
}

export function gameCrumbs(slug: string): Crumb[] {
  const category = pageOfGame(slug);
  return [
    { name: "Home", href: "/" },
    { name: "Games", href: "/games" },
    ...(category ? [{ name: category.name, href: categoryPath(category.slug) }] : []),
    { name: GAME_PAGES[slug].name, href: gamePath(slug) },
  ];
}

/** Structured data for a game's guide page: VideoGame, WebPage, breadcrumbs, how-to and FAQ. Already escaped for a <script>. */
export function gameJsonLd(slug: string): string {
  const game = GAME_PAGES[slug];
  const url = `${SITE.url}${gamePath(slug)}`;
  const seo = GAME_SEO[slug];
  const people = Object.hasOwn(RICH_GUIDES, slug) ? RICH_GUIDES[slug].players : null;
  const players = people && people.max > 1 ? people : null;
  const image = `${url}/opengraph-image`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${url}#game`,
        name: game.name,
        url,
        description: game.summary,
        ...(seo && { abstract: seo.intro[0], alternativeHeadline: `${game.name}: a free ${seo.kind}` }),
        genre: game.genre,
        gamePlatform: ["Web browser", "Mobile", "Desktop"],
        playMode: players ? ["SinglePlayer", "MultiPlayer"] : "SinglePlayer",
        numberOfPlayers: players ? { "@type": "QuantitativeValue", minValue: 1, maxValue: players.max } : { "@type": "QuantitativeValue", value: 1 },
        applicationCategory: "Game",
        operatingSystem: "Any",
        image,
        inLanguage: "en",
        isAccessibleForFree: true,
        ...(seo && { keywords: [seo.kind, ...game.genre].join(", ") }),
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
        potentialAction: { "@type": "PlayAction", target: `${SITE.url}${playPath(slug)}` },
        publisher: { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: game.title,
        description: game.short,
        isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url },
        mainEntity: { "@id": `${url}#game` },
        primaryImageOfPage: image,
        breadcrumb: { "@id": `${url}#breadcrumb` },
        inLanguage: "en",
      },
      breadcrumbLd(`${url}#breadcrumb`, gameCrumbs(slug)),
      {
        "@type": "HowTo",
        name: `How to play ${game.name}`,
        step: game.howTo.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: fullFaq(slug).map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
  // Escape "<" so no string in the data can close the <script> tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
