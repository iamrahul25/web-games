import Link from "next/link";
import { SITE } from "@/lib/site";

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
      <div className="flex h-11 items-center justify-between gap-3 border-b border-white/10 bg-[#0c0818] px-4 text-sm">
        <Link href="/#games" className="rounded-lg px-2 py-1 text-white/70 transition hover:bg-white/10 hover:text-white">
          ← {SITE.name}
        </Link>
        <span className="font-display truncate font-bold">{game.name}</span>
        <a href="#about" className="rounded-lg px-2 py-1 text-white/70 transition hover:bg-white/10 hover:text-white">
          How to play
        </a>
      </div>
      <iframe
        src={game.src}
        title={`${game.name} game`}
        className="block h-[calc(100dvh-2.75rem)] w-full border-0 bg-[#0c0818]"
        allow="fullscreen; autoplay"
      />

      <article id="about" className="scroll-mt-4 border-t border-white/10 px-5 py-14">
        <div className="mx-auto max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-sm text-white/60">
            <Link href="/" className="hover:text-white">
              {SITE.name}
            </Link>{" "}
            / <span className="text-white">{game.name}</span>
          </nav>

          <h2 className="mt-4 text-3xl font-bold tracking-tight">About {game.name}</h2>
          <p className="mt-3 text-lg text-white/70">{game.description}</p>

          <h2 className="mt-10 text-2xl font-bold tracking-tight">How to play</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-white/70">
            {game.howTo.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <h2 className="mt-10 text-2xl font-bold tracking-tight">FAQ</h2>
          <dl className="mt-3 space-y-4">
            {game.faq.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-white/70">{f.a}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-10">
            <Link href="/#games" className="font-semibold text-amber-300 hover:underline">
              ← More free games on {SITE.name}
            </Link>
          </p>
        </div>
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
