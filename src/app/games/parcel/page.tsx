import type { Metadata } from "next";
import Link from "next/link";
import ParcelApp from "@/games/parcel/ParcelApp";
import { SITE } from "@/lib/site";

const TITLE = "Parcel: Rectangle Split Puzzle";
const DESCRIPTION =
  "Split the grid into rectangles so each one holds exactly one clue. Clues show the shape (square, tall, wide or any) and sometimes the size. A free logic puzzle with 20 levels from 5×5 to 9×10, hints and a timer. Play instantly in your browser.";
const SHORT = "Split the grid into rectangles, one clue in each. 20 levels, free in your browser.";
const URL = `${SITE.url}/games/parcel`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/parcel" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/parcel",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["parcel puzzle", "rectangle puzzle", "divide the grid puzzle", "area puzzle", "logic puzzle", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Each clue sits inside one patch. Press a square and drag to draw a rectangle around a clue.",
  "A clue's outline shows the patch shape: a square, a tall rectangle, a wide rectangle, or a dashed outline for any shape.",
  "If the clue shows a number, the patch must cover exactly that many squares.",
  "Every patch holds exactly one clue, and the patches must fill the whole grid without overlapping.",
  "Tap a patch to remove it. Drawing over patches replaces them. Use Hint if you get stuck.",
  "Solve quickly for up to three stars. Using a hint gives one star for that run.",
];

const FAQ = [
  { q: "Is Parcel free?", a: "Yes. Parcel is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "How many levels does Parcel have?", a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 5×5 up to 9×10 grids. Each level unlocks the next." },
  { q: "Does every Parcel level have one answer?", a: "Yes. Every level has exactly one solution, checked by a solver." },
  { q: "Does Parcel save my progress?", a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device." },
  { q: "Can I play Parcel on my phone?", a: "Yes. It works on phones, tablets and computers with touch or mouse." },
];

export default function ParcelPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${URL}#game`,
        name: "Parcel",
        url: URL,
        description: "A logic puzzle: split the grid into rectangles so each holds exactly one clue matching its shape and size.",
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
          { "@type": "ListItem", position: 2, name: "Parcel", item: URL },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to play Parcel",
        step: HOW_TO.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <main className="puzzle parcel min-h-dvh">
      <h1 className="sr-only">Parcel: rectangle split puzzle</h1>
      <ParcelApp />

      <article className="border-t border-(--t-border) px-5 py-14">
        <div className="mx-auto max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-sm text-(--t-muted)">
            <Link href="/" className="hover:text-(--t-text)">
              {SITE.name}
            </Link>{" "}
            / <span className="text-(--t-text)">Parcel</span>
          </nav>

          <h2 className="mt-4 text-3xl font-bold tracking-tight">About Parcel</h2>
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
