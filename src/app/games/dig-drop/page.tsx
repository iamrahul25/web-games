import type { Metadata } from "next";
import Link from "next/link";
import DigDropApp from "@/games/dig-drop/DigDropApp";
import { SITE } from "@/lib/site";

const TITLE = "Dig & Drop: Sand Digging Ball Sort Puzzle";
const DESCRIPTION =
  "Dig tunnels through the sand and guide every coloured ball into the matching jar. A free physics puzzle game with 20 levels from very easy to master. Play instantly in your browser.";
const SHORT = "Dig the sand, sort the balls. 20 brain-teasing levels, free in your browser.";
const URL = `${SITE.url}/games/dig-drop`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/dig-drop" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/dig-drop",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["dig and drop", "sand puzzle game", "ball sort puzzle", "physics puzzle", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Pick a level. Coloured balls sit in the sand, and jars of matching colours wait at the bottom.",
  "Drag your finger or mouse across the sand to dig a tunnel.",
  "Balls roll and fall through the tunnels you dig. Guide each ball into the jar of the same colour. A ball in the wrong jar ends the level.",
  "Get every ball into its jar to clear the level. Dig as little sand as possible to earn up to three stars.",
  "Stuck? Tap the hint button to see a path that works, or restart and try a new route.",
];

const FAQ = [
  { q: "Is Dig & Drop free?", a: "Yes. Dig & Drop is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "How many levels does Dig & Drop have?", a: "There are 20 levels, from very easy to master. Each level unlocks the next." },
  { q: "Does Dig & Drop save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  { q: "Can I play Dig & Drop on my phone?", a: "Yes. It works on phones, tablets and computers with touch or mouse." },
];

export default function DigDropPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        "@id": `${URL}#game`,
        name: "Dig & Drop",
        url: URL,
        description: "A physics puzzle game: dig tunnels in the sand so every coloured ball rolls into the matching jar.",
        genre: ["Puzzle", "Physics"],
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
          { "@type": "ListItem", position: 2, name: "Dig & Drop", item: URL },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to play Dig & Drop",
        step: HOW_TO.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <main>
      <h1 className="sr-only">Dig &amp; Drop: sand digging ball sort puzzle</h1>
      <DigDropApp />

      <article className="relative border-t border-(--s-line) bg-(--s-bg) px-5 py-14 text-(--s-text)">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-sm text-(--s-sub)">
            <Link href="/" className="hover:text-(--s-text)">
              {SITE.name}
            </Link>{" "}
            / <span className="text-(--s-text)">Dig &amp; Drop</span>
          </nav>

          <h2 className="font-display mt-4 text-3xl font-bold">About Dig &amp; Drop</h2>
          <p className="mt-3 text-lg text-(--s-sub)">{DESCRIPTION}</p>

          <h2 className="font-display mt-10 text-2xl font-bold">How to play</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-(--s-sub)">
            {HOW_TO.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <h2 className="font-display mt-10 text-2xl font-bold">FAQ</h2>
          <dl className="mt-3 space-y-4">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-(--s-sub)">{f.a}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-10">
            <Link href="/#games" className="font-semibold text-(--s-accent) hover:underline">
              ← More free games on {SITE.name}
            </Link>
          </p>
        </div>
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
