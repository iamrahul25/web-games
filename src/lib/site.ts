import { LIVE_GAMES } from "@/games/registry";
import { GA_ID } from "@/lib/ga";

export const SITE = {
  name: "Oolo Games",
  /** Other names people search for. Used in structured data so search engines connect them to this site. */
  alternateNames: ["Oolo", "Oolo Live", "oolo.live"],
  url: "https://oolo.live",
  tagline: "Tiny games. Big brain.",
  /** Home page title: the brand first, then what people search for. Keep it under ~60 characters. */
  title: "Oolo Games: Free Online Browser Games · oolo.live",
  /** ~150 chars: used as the meta description and in search snippets. */
  description:
    "Play free online games of every kind on Oolo Games (oolo.live): arcade, action, sports, strategy, puzzle and more. No download, no sign-up.",
  /** One plain sentence that answers "what is oolo.live?" for search and AI answer engines. */
  summary:
    "Oolo Games, at oolo.live, is a free online games website for every type of browser game: arcade, action, platform, sports, strategy, puzzle, word and casual games. Play on your phone, tablet or computer with no download and no sign-up.",
  logo: "/icon-512.png",
  /** Public contact address, shown on the privacy page. Set NEXT_PUBLIC_CONTACT_EMAIL before launch. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Google Analytics 4 measurement ID (public by design). Override with NEXT_PUBLIC_GA_ID. */
  gaId: GA_ID,
  keywords: [
    "Oolo Games",
    "oolo.live",
    "Oolo Live",
    "free online games",
    "browser games",
    "free browser games",
    "web games",
    "no download games",
    "games without sign up",
    "arcade games",
    "action games",
    "casual games",
    "strategy games",
    "puzzle games",
    "brain games",
    "games to play on phone",
    ...LIVE_GAMES.map((g) => g.title),
  ],
};

/** Questions shown on the home page and published as FAQPage structured data. Keep answers short and factual. */
export const FAQ: { q: string; a: string }[] = [
  {
    q: "What is oolo.live?",
    a: "oolo.live is the home of Oolo Games, a website where you play free games of every type directly in your web browser. There is nothing to download and no sign-up needed.",
  },
  {
    q: "Is Oolo only a puzzle games website?",
    a: "No. Oolo Games is for every type of browser game, not just puzzles. You can play arcade, action, platform, running, sports, strategy, physics, word, number, brain, puzzle and relaxing games, and new games of all kinds are added regularly.",
  },
  {
    q: "Is Oolo a video chat or random chat site?",
    a: "No. oolo.live is a games website. It does not offer video chat, random chat or calls with strangers.",
  },
  {
    q: "Are Oolo games free?",
    a: "Yes. Every game on Oolo Games is free to play, with no in-game purchases. You do not need an account to play; signing in is optional.",
  },
  {
    q: "Do I need to download anything?",
    a: "No. The games run in any modern browser on mobile, tablet or desktop. Your level progress is saved on your device.",
  },
  {
    q: "What games can I play?",
    a: `There are ${LIVE_GAMES.length} free games right now: ${LIVE_GAMES.map(
      (g) => `${g.title} (${g.tags.slice(0, 2).join(", ").toLowerCase()}${g.levels ? `, ${g.levels} levels` : ""})`,
    ).join("; ")}. More games are added regularly.`,
  },
];
