import type { Metadata } from "next";
import Link from "next/link";
import StardropApp from "@/games/stardrop/StardropApp";
import { SITE } from "@/lib/site";

const TITLE = "Stardrop: Cosy Planet Merge Game";
const DESCRIPTION =
  "Drop little stars into a glass jar. When two of the same kind touch they merge into something bigger: stardust becomes a comet, a moon, planets and finally the Sun. A bright, satisfying merge game with big juicy pieces, real physics, Hammer and Swap power-ups, 20 long goal levels, an endless Zen mode and soft ambient sound. Play free in your browser.";
const SHORT = "Drop, merge and grow from stardust to the Sun. 20 levels and an endless Zen mode, free in your browser.";
const URL = `${SITE.url}/games/stardrop`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/stardrop" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/stardrop",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["stardrop", "merge game", "drop and merge game", "planet merge game", "relaxing game", "physics puzzle", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Move your finger or mouse over the jar to aim, then release to drop the piece.",
  "When two pieces of the same kind touch, they merge into the next one in the chain: Stardust, Comet, Moon, Mercury, Mars, Venus, Earth, Neptune, Uranus, Saturn, Jupiter and the Sun.",
  "Each level has a goal, such as making a Saturn or reaching a score, within a set number of drops.",
  "Keep the pile below the dashed line. If it stays over the line, the jar overflows and you can try again.",
  "Stuck? Each level gives you 3 Hammers to smash any piece and 3 Swaps to trade the current piece with the next one.",
  "Finish a level in fewer drops for up to three stars. Levels run from about 50 to several hundred drops, so a good run lasts 5 to 15 minutes.",
  "Zen mode has no goals and no drop limit. Just merge and relax, and try to beat your best score.",
];

const FAQ = [
  { q: "Is Stardrop free?", a: "Yes. Stardrop is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "How many levels does Stardrop have?", a: "There are 20 goal levels in four groups: Easy, Medium, Hard and Expert, plus an endless Zen mode. Each level unlocks the next." },
  { q: "Can every Stardrop level be won?", a: "Yes. Each level's piece order is fixed, and every level was beaten by a computer player using the same physics before the drop limit was set." },
  { q: "What do the Hammer and Swap do?", a: "The Hammer smashes one piece of your choice out of the jar, handy when a small piece is stuck under big ones or the pile is close to the line. Swap trades the piece you are holding with the next one. You get 3 of each per level." },
  { q: "Does Stardrop save my progress?", a: "Yes. Your stars, fewest drops and unlocked levels, plus your Zen best score, are saved in your browser on this device." },
  { q: "Can I play Stardrop on my phone?", a: "Yes. It works on phones, tablets and computers with touch, mouse or keyboard (arrow keys to aim, Space to drop)." },
];

export default function StardropPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${URL}#game`,
        name: "Stardrop",
        url: URL,
        description: "A relaxing drop-and-merge physics game: combine matching stars and planets to grow from stardust to the Sun.",
        genre: ["Puzzle", "Casual"],
        gamePlatform: ["Web browser", "Mobile", "Desktop"],
        playMode: "SinglePlayer",
        numberOfPlayers: { "@type": "QuantitativeValue", value: 1 },
        applicationCategory: "Game",
        operatingSystem: "Any",
        image: `${URL}/opengraph-image`,
        inLanguage: "en",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
        publisher: { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Stardrop", item: URL },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to play Stardrop",
        step: HOW_TO.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <main className="puzzle stardrop min-h-dvh">
      <h1 className="sr-only">Stardrop: cosy planet merge game</h1>
      <StardropApp />

      <article className="border-t border-(--t-border) px-5 py-14">
        <div className="mx-auto max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-sm text-(--t-muted)">
            <Link href="/" className="hover:text-(--t-text)">
              {SITE.name}
            </Link>{" "}
            / <span className="text-(--t-text)">Stardrop</span>
          </nav>

          <h2 className="mt-4 text-3xl font-bold tracking-tight">About Stardrop</h2>
          <p className="mt-3 text-lg text-(--t-muted)">{DESCRIPTION}</p>

          <h2 className="mt-10 text-2xl font-bold tracking-tight">How to play</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-(--t-muted)">
            {HOW_TO.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <h2 className="mt-10 text-2xl font-bold tracking-tight">FAQ</h2>
          <dl className="mt-3 space-y-4">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-(--t-muted)">{f.a}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-10">
            <Link href="/#games" className="font-semibold text-(--t-accent) hover:underline">
              ← More free games on {SITE.name}
            </Link>
          </p>
        </div>
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
