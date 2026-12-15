import { LIVE_GAMES } from "@/games/registry";
import { GA_ID } from "@/lib/ga";

export const SITE = {
  name: "Oolo Games",
  /** Other names people search for. Used in structured data so search engines connect them to this site. */
  alternateNames: ["Oolo", "Oolo Live", "oolo.live"],
  url: "https://oolo.live",
  tagline: "Tiny games. Big brain.",
  /** ~150 chars: used as the meta description and in search snippets. */
  description:
    "Oolo Games (oolo.live) is a free online games website. Play brain-teasing puzzle games instantly in your browser. No download, no sign-up.",
  /** One plain sentence that answers "what is oolo.live?" for search and AI answer engines. */
  summary:
    "Oolo Games, at oolo.live, is a website of free puzzle games that you play in your web browser on phone, tablet or computer, with no download or account.",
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
    "free puzzle games",
    "puzzle games",
    "brain games",
    "logic puzzles",
    "browser games",
    "no download games",
    "games to play on phone",
    ...LIVE_GAMES.map((g) => g.title),
  ],
};

/** Questions shown on the home page and published as FAQPage structured data. Keep answers short and factual. */
/** The home page answers this one with a list of links; search engines get the same games as text. */
export const GAMES_QUESTION = "What games can I play?";

export const FAQ: { q: string; a: string }[] = [
  {
    q: "What is oolo.live?",
    a: "oolo.live is the home of Oolo Games, a website of free puzzle and brain games you play directly in your web browser. There is nothing to install and no account to create.",
  },
  {
    q: "Is Oolo a video chat or random chat site?",
    a: "No. oolo.live is a games website. It does not offer video chat, random chat or calls with strangers.",
  },
  {
    q: "Are Oolo games free?",
    a: "Yes. Every game on Oolo Games is free to play, with no sign-up and no in-game purchases.",
  },
  {
    q: "Do I need to download anything?",
    a: "No. The games run in any modern browser on mobile, tablet or desktop. Your level progress is saved on your device.",
  },
  {
    q: GAMES_QUESTION,
    a: `There are ${LIVE_GAMES.length} free games right now: ${LIVE_GAMES.map(
      (g) => `${g.title} (${g.tags.slice(0, 2).join(", ").toLowerCase()}${g.levels ? `, ${g.levels} levels` : ""})`,
    ).join("; ")}. More games are added regularly.`,
  },
  {
    q: "What kinds of games are on Oolo?",
    a: "Mostly puzzle and brain games: logic puzzles, number and maths puzzles, word puzzles, physics puzzles, spot-the-difference and observation games, plus a few relaxing merge and arcade games. Every game has levels that get harder as you go and saves your stars on your device.",
  },
];
