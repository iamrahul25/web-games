import type { Metadata } from "next";
import { ACCENTS } from "@/components/game/accents";
import GameAbout from "@/components/game/GameAbout";
import { gameJsonLd } from "@/components/game/gameJsonLd";
import GameTopBar from "@/components/game/GameTopBar";
import WordwindApp from "@/games/wordwind/WordwindApp";
import { SITE } from "@/lib/site";

const TITLE = "Wordwind: Word Path Puzzle";
const DESCRIPTION =
  "Every outlined region of the grid hides one word from the level theme. Trace each word letter by letter so it winds through every square of its region. A free word puzzle with 20 themed levels from 4×4 to 7×7, hints and a timer. Play instantly in your browser.";
const SHORT = "Trace a hidden themed word through every square of each region. 20 levels, free in your browser.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/wordwind" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/wordwind",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["wordwind", "word path puzzle", "hidden word game", "word puzzle", "themed word game", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Each outlined region holds one word that fits the level's theme.",
  "Press the circled first letter of a region and drag to trace the word, moving up, down, left or right.",
  "The word must pass through every square of its region exactly once.",
  "Drag back to erase letters. A wrong word shakes and clears so you can try another route.",
  "On Expert levels the first letters are not circled: work out where each word begins.",
  "Solve quickly for up to three stars. Using a hint gives one star for that run.",
];

const FAQ = [
  { q: "Is Wordwind free?", a: "Yes. Wordwind is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "How many levels does Wordwind have?", a: "There are 20 themed levels in four groups: Easy, Medium, Hard and Expert, from 4×4 up to 7×7 grids. Each level unlocks the next." },
  { q: "What are the Wordwind themes?", a: "Each level has its own theme, such as fruit, animals, weather, space, music, gems and camping. Every word in a level fits its theme." },
  { q: "Does Wordwind save my progress?", a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device." },
  { q: "Can I play Wordwind on my phone?", a: "Yes. It works on phones, tablets and computers with touch or mouse." },
];

export default function WordwindPage() {
  return (
    <main className="min-h-dvh">
      <h1 className="sr-only">Wordwind: word path puzzle</h1>
      <div className="puzzle wordwind">
        <div className="gshell" style={ACCENTS.wordwind}>
          <GameTopBar name="Wordwind" howTo={HOW_TO} />
          <WordwindApp />
        </div>
      </div>
      <GameAbout slug="wordwind" name="Wordwind" description={DESCRIPTION} howTo={HOW_TO} faq={FAQ} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: gameJsonLd({ slug: "wordwind", name: "Wordwind", description: "A word puzzle: trace a hidden themed word through every square of each outlined region of a letter grid.", genre: ["Puzzle", "Word"], howTo: HOW_TO, faq: FAQ }),
        }}
      />
    </main>
  );
}
