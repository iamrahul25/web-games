import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Mind Meter",
  src: "/mind-meter/index.html",
  slug: "mind-meter",
  heading: "Mind Meter: nine brain tests for speed, memory and focus",
  description:
    "Nine quick brain tests in your browser, each with a clear picture of how it works. Lightning Reflex measures your reaction time, Target Rush your aim, Echo Pads your sequence memory, Digit Span how many numbers you can hold, Flash Grid your visual memory and Word Vault your memory for words. Chimp Challenge pits you against the famous chimpanzee number test, Color Clash tests your focus with the Stroop effect, and Tap Storm counts your taps in 10 seconds, 30 seconds, 1 minute or a 10 minute marathon. Every result shows the share of people you beat, where you sit on the curve of typical human scores, your rank among Mind Meter players and a fact about the brain. Your best scores build a brain map and a brain score. Free, no download, no sign-up.",
  short: "Nine quick brain tests: reaction time, aim, memory, focus and tap speed. See how you rank against everyone else.",
  genre: ["Puzzle", "Brain", "Casual"],
  howTo: [
    "Pick a test card. Each one shows an animated how-to before you start.",
    "Lightning Reflex: tap the moment the screen turns green. Target Rush: hit 25 targets as fast as you can.",
    "Echo Pads, Digit Span, Flash Grid, Word Vault and Chimp Challenge test your memory: watch, then repeat.",
    "Color Clash: tap the colour of the ink, not the word it spells.",
    "Tap Storm: tap the big button as fast as you can for 10 seconds, 30 seconds, 1 minute or 10 minutes.",
    "After each test, see the share of people you beat, your rank among players and your personal best.",
  ],
  faq: [
    { q: "Is Mind Meter free?", a: "Yes. Mind Meter is free to play in your browser on oolo.live, with no download and no sign-up." },
    {
      q: "How is my score compared with other people?",
      a: "Two ways. Each result is placed on a curve of typical human results for that kind of test, which gives the share of people you beat. When the live board is online it also shows your rank among everyone who played Mind Meter, using each player's best score.",
    },
    { q: "Does my name appear on the leaderboard?", a: "Only an anonymous nickname, such as Swift Otter 42, that the game picks for you. You can roll a new one on the Leaderboards page." },
    { q: "Is this an IQ test?", a: "No. Mind Meter measures specific skills, such as reaction time and short-term memory. Scores change with sleep, practice and focus, so treat them as a fun snapshot." },
  ],
};

const TITLE = "Mind Meter: Brain Tests for Reaction Time and Memory";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.short,
  alternates: { canonical: "/games/mind-meter" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/mind-meter", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["reaction time test", "memory test", "brain test online", "click speed test", "chimp test", "stroop test", "number memory test", "Oolo Games"],
};

export default function MindMeterPage() {
  return <EmbeddedGamePage game={GAME} />;
}
