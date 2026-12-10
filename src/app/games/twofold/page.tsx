import type { Metadata } from "next";
import { ACCENTS } from "@/components/game/accents";
import GameAbout from "@/components/game/GameAbout";
import { gameJsonLd } from "@/components/game/gameJsonLd";
import GameTopBar from "@/components/game/GameTopBar";
import TwofoldApp from "@/games/twofold/TwofoldApp";
import { SITE } from "@/lib/site";

const TITLE = "Twofold: Merge Numbers Puzzle";
const DESCRIPTION =
  "Drag a tile onto a matching neighbour to merge them into one tile of double value. Plan your merges so the whole board folds into a single tile. A free number puzzle with 20 levels from 3×3 to 6×5, hints and a timer. Play instantly in your browser.";
const SHORT = "Merge matching neighbours until one tile remains. 20 levels, free in your browser.";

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
  return (
    <main className="min-h-dvh">
      <h1 className="sr-only">Twofold: merge numbers puzzle</h1>
      <div className="puzzle twofold">
        <div className="gshell" style={ACCENTS.twofold}>
          <GameTopBar name="Twofold" howTo={HOW_TO} />
          <TwofoldApp />
        </div>
      </div>
      <GameAbout slug="twofold" name="Twofold" description={DESCRIPTION} howTo={HOW_TO} faq={FAQ} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: gameJsonLd({ slug: "twofold", name: "Twofold", description: "A number puzzle: merge matching neighbouring tiles, doubling their value, until one tile remains.", genre: ["Puzzle", "Logic"], howTo: HOW_TO, faq: FAQ }),
        }}
      />
    </main>
  );
}
