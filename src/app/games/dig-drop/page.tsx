import type { Metadata } from "next";
import GameAbout from "@/components/game/GameAbout";
import GameTopBar from "@/components/game/GameTopBar";
import DigDropApp from "@/games/dig-drop/DigDropApp";
import { DIG_DROP_ACCENT } from "@/games/dig-drop/theme";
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
    <main className="min-h-dvh">
      <h1 className="sr-only">Dig &amp; Drop: sand digging ball sort puzzle</h1>
      <div className="gshell" style={DIG_DROP_ACCENT}>
        <GameTopBar name="Dig & Drop" />
        <DigDropApp />
      </div>
      <GameAbout name="Dig & Drop" description={DESCRIPTION} howTo={HOW_TO} faq={FAQ} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
