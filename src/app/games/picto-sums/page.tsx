import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Picto Sums",
  src: "/picto-sums/index.html",
  slug: "picto-sums",
  heading: "Picto Sums: picture maths puzzles",
  description:
    "A picture maths puzzle in the style of the viral brain teasers. Each fruit, sweet, critter, toy or plant stands for a number. Use the equations to work out what each picture is worth, then solve the last line. Watch for the tricks: a picture of two bananas is worth twice as much as one, and × comes before +. 100 levels from Easy to Genius. Free in your browser.",
  short: "Work out what each picture is worth, then solve the last line. 100 levels from Easy to Genius.",
  genre: ["Puzzle", "Math"],
  howTo: [
    "Each kind of picture stands for a number. Start with the line that uses only one kind of picture.",
    "Use what you know to work out the next picture, line by line.",
    "Count carefully: a picture showing two of something is worth twice as much as one.",
    "Do × before + and −, just like real maths.",
    "Type your answer on the number pad and press Check. Solve it in one or two tries without hints for 3 stars.",
  ],
  faq: [
    { q: "Is Picto Sums free?", a: "Yes. Picto Sums is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Picto Sums have?", a: "100 levels in five groups: Easy, Medium, Hard, Expert and Genius. Each group adds a new trick." },
    { q: "Does every puzzle have one answer?", a: "Yes. Every puzzle can be solved one picture at a time, so there is exactly one answer. Hint reveals the value of a picture if you get stuck." },
    { q: "Does Picto Sums save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Picto Sums: Picture Maths Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/picto-sums" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/picto-sums", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["picture maths puzzle", "emoji math puzzle", "fruit math puzzle", "IQ test puzzle", "brain teaser", "free browser game", "Oolo Games"],
};

export default function PictoSumsPage() {
  return <EmbeddedGamePage game={GAME} />;
}
