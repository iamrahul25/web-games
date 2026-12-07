import type { Metadata } from "next";
import Link from "next/link";
import TwofoldApp from "@/games/twofold/TwofoldApp";
import { SITE } from "@/lib/site";

const TITLE = "Twofold: Merge Numbers Puzzle";
const DESCRIPTION =
  "Drag a tile onto a matching neighbour to merge them into one tile of double value. Plan your merges so the whole board folds into a single tile. A free number puzzle with 20 levels from 3×3 to 6×5, hints and a timer. Play instantly in your browser.";
const SHORT = "Merge matching neighbours until one tile remains. 20 levels, free in your browser.";
const URL = `${SITE.url}/games/twofold`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/twofold" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/twofold",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["twofold puzzle", "merge numbers puzzle", "number merge game", "doubling puzzle", "logic puzzle", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Drag a tile onto a neighbour above, below, left or right that shows the same number. You can also tap one tile, then tap its match.",
  "The two tiles merge into one tile of double value on the square you dropped onto. The square you dragged from stays empty.",
  "Tiles never slide into empty squares, so plan the order of your merges carefully.",
  "Win by folding the whole board into a single tile.",
  "Stuck? Undo, restart, or use Hint to see a winning next merge.",
  "Solve quickly for up to three stars. Using a hint gives one star for that run.",
];

const FAQ = [
  { q: "Is Twofold free?", a: "Yes. Twofold is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "How many levels does Twofold have?", a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 3×3 boards up to 6×5 boards with holes. Each level unlocks the next." },
  { q: "Can every Twofold level be solved?", a: "Yes. Every board is built backwards from a single tile, so there is always at least one way to fold it into one tile." },
  { q: "Does Twofold save my progress?", a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device." },
  { q: "Can I play Twofold on my phone?", a: "Yes. It works on phones, tablets and computers with touch or mouse." },
];

export default function TwofoldPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${URL}#game`,
        name: "Twofold",
        url: URL,
        description: "A number puzzle: merge matching neighbouring tiles, doubling their value, until one tile remains.",
        genre: ["Puzzle", "Logic"],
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
          { "@type": "ListItem", position: 2, name: "Twofold", item: URL },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to play Twofold",
        step: HOW_TO.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <main className="puzzle twofold min-h-dvh">
      <h1 className="sr-only">Twofold: merge numbers puzzle</h1>
      <TwofoldApp />

      <article className="border-t border-(--t-border) px-5 py-14">
        <div className="mx-auto max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-sm text-(--t-muted)">
            <Link href="/" className="hover:text-(--t-text)">
              {SITE.name}
            </Link>{" "}
            / <span className="text-(--t-text)">Twofold</span>
          </nav>

          <h2 className="mt-4 text-3xl font-bold tracking-tight">About Twofold</h2>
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
