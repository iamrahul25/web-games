import { GAME_SEO } from "@/games/seo";
import { SITE } from "@/lib/site";

export interface GameJsonLdInput {
  slug: string;
  name: string;
  /** Short plain description of the game. */
  description: string;
  genre: string[];
  howTo: string[];
  faq: { q: string; a: string }[];
}

/** The page's own FAQ followed by the extra questions from GAME_SEO, without duplicates. */
export function fullFaq(slug: string, faq: { q: string; a: string }[]) {
  const extra = GAME_SEO[slug]?.faq ?? [];
  const seen = new Set(faq.map((f) => f.q));
  return [...faq, ...extra.filter((f) => !seen.has(f.q))];
}

/** Structured data for a game page: VideoGame, WebPage, breadcrumbs, how-to and FAQ. Already escaped for a <script>. */
export function gameJsonLd(game: GameJsonLdInput): string {
  const url = `${SITE.url}/games/${game.slug}`;
  const seo = GAME_SEO[game.slug];
  const image = `${url}/opengraph-image`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${url}#game`,
        name: game.name,
        url,
        description: game.description,
        ...(seo && { abstract: seo.intro[0], alternativeHeadline: `${game.name}: a free ${seo.kind}` }),
        genre: game.genre,
        gamePlatform: ["Web browser", "Mobile", "Desktop"],
        playMode: "SinglePlayer",
        numberOfPlayers: { "@type": "QuantitativeValue", value: 1 },
        applicationCategory: "Game",
        operatingSystem: "Any",
        image,
        inLanguage: "en",
        isAccessibleForFree: true,
        ...(seo && { keywords: [seo.kind, ...game.genre].join(", ") }),
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
        publisher: { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${game.name}: play free online`,
        description: game.description,
        isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url },
        mainEntity: { "@id": `${url}#game` },
        primaryImageOfPage: image,
        breadcrumb: { "@id": `${url}#breadcrumb` },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url },
          { "@type": "ListItem", position: 2, name: game.name, item: url },
        ],
      },
      {
        "@type": "HowTo",
        name: `How to play ${game.name}`,
        step: game.howTo.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: fullFaq(game.slug, game.faq).map((f) => ({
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
