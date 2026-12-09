import type { Metadata } from "next";
import { ACCENTS } from "@/components/game/accents";
import GameAbout from "@/components/game/GameAbout";
import GameTopBar from "@/components/game/GameTopBar";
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
    <main className="min-h-dvh">
      <h1 className="sr-only">Trail: number path puzzle</h1>
      <div className="trail">
        <div className="gshell" style={ACCENTS.trail}>
          <GameTopBar name="Trail" />
          <TrailApp />
        </div>
      </div>
      <GameAbout name="Trail" description={DESCRIPTION} howTo={HOW_TO} faq={FAQ} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
