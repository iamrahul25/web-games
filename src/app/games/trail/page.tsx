import type { Metadata } from "next";
import Link from "next/link";
import TrailApp from "@/games/trail/TrailApp";
import { SITE } from "@/lib/site";

const TITLE = "Trail: Number Path Puzzle";
const DESCRIPTION =
  "Draw one line that fills every square of the grid and passes through the numbers in order. A free logic puzzle with 20 levels from 4×4 to 8×8, walls, hints and a timer. Play instantly in your browser.";
const SHORT = "Draw one line through every square, hitting the numbers in order. 20 levels, free in your browser.";
const URL = `${SITE.url}/games/trail`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/trail" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/trail",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["trail puzzle", "number path puzzle", "one line puzzle", "connect the numbers", "logic puzzle", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Press on the number 1 and drag to draw your trail. You can only move up, down, left or right.",
  "Pass through the numbers in order: 1, then 2, then 3, and so on.",
  "Fill every square of the grid exactly once. The trail ends on the highest number.",
  "Thick lines are walls. Your trail cannot cross them.",
  "Drag back over your trail, or tap any square on it, to undo part of it. Use Hint if you get stuck.",
  "Solve quickly for up to three stars. Using a hint gives one star for that run.",
];

const FAQ = [
  { q: "Is Trail free?", a: "Yes. Trail is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "How many levels does Trail have?", a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 4×4 up to 8×8 grids. Each level unlocks the next." },
  { q: "Does every Trail level have one answer?", a: "Yes. Every level has exactly one solution, checked by a solver." },
  { q: "Does Trail save my progress?", a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device." },
  { q: "Can I play Trail on my phone?", a: "Yes. It works on phones, tablets and computers. On a computer you can also use the arrow keys." },
];

export default function TrailPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${URL}#game`,
        name: "Trail",
        url: URL,
        description: "A logic puzzle: draw one line that fills every square of the grid and passes through the numbers in order.",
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
          { "@type": "ListItem", position: 2, name: "Trail", item: URL },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to play Trail",
        step: HOW_TO.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <main className="trail min-h-dvh">
      <h1 className="sr-only">Trail: number path puzzle</h1>
      <TrailApp />

      <article className="border-t border-(--t-border) px-5 py-14">
        <div className="mx-auto max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-sm text-(--t-muted)">
            <Link href="/" className="hover:text-(--t-text)">
              {SITE.name}
            </Link>{" "}
            / <span className="text-(--t-text)">Trail</span>
          </nav>

          <h2 className="mt-4 text-3xl font-bold tracking-tight">About Trail</h2>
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
