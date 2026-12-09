import { SITE } from "@/lib/site";
import GameAbout from "./GameAbout";
import GameTopBar from "./GameTopBar";
import ThemedFrame from "./ThemedFrame";

/** A game built as a standalone HTML/CSS/JS page under public/<dir>/, shown full-screen in a frame. */
export interface EmbeddedGame {
  slug: string;
  name: string;
  /** Path of the standalone page, e.g. "/glaze/index.html". */
  src: string;
  heading: string;
  description: string;
  short: string;
  genre: string[];
  howTo: string[];
  faq: { q: string; a: string }[];
}

export default function EmbeddedGamePage({ game }: { game: EmbeddedGame }) {
  const url = `${SITE.url}/games/${game.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${url}#game`,
        name: game.name,
        url,
        description: game.short,
        genre: game.genre,
        gamePlatform: ["Web browser", "Mobile", "Desktop"],
        playMode: "SinglePlayer",
        numberOfPlayers: { "@type": "QuantitativeValue", value: 1 },
        applicationCategory: "Game",
        operatingSystem: "Any",
        image: `${url}/opengraph-image`,
        inLanguage: "en",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
        publisher: { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url },
      },
      {
        "@type": "BreadcrumbList",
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
        mainEntity: game.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <main className="min-h-dvh">
      <h1 className="sr-only">{game.heading}</h1>
      <GameTopBar name={game.name} />
      <ThemedFrame src={game.src} title={`${game.name} game`} className="block h-[calc(100dvh-3.5rem)] w-full border-0 bg-(--s-bg)" />

      <GameAbout name={game.name} description={game.description} howTo={game.howTo} faq={game.faq} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
