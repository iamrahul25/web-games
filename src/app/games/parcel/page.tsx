import type { Metadata } from "next";
import { ACCENTS } from "@/components/game/accents";
import GameAbout from "@/components/game/GameAbout";
import GameTopBar from "@/components/game/GameTopBar";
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
    <main className="min-h-dvh">
      <h1 className="sr-only">Parcel: rectangle split puzzle</h1>
      <div className="puzzle parcel">
        <div className="gshell" style={ACCENTS.parcel}>
          <GameTopBar name="Parcel" />
          <ParcelApp />
        </div>
      </div>
      <GameAbout name="Parcel" description={DESCRIPTION} howTo={HOW_TO} faq={FAQ} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
