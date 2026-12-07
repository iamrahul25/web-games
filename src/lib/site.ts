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
  /** Google Analytics 4 measurement ID (public by design). Override with NEXT_PUBLIC_GA_ID. */
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? "G-Y2LK545JSN",
  keywords: [
    "Oolo Games",
    "oolo.live",
    "Oolo Live",
    "free online games",
    "puzzle games",
    "brain games",
    "browser games",
    "no download games",
    "physics puzzle",
    "Dig & Drop",
    "Trail",
    "number path puzzle",
    "logic puzzle",
    "Twofold",
    "merge numbers puzzle",
    "Wordwind",
    "word puzzle",
    "Parcel",
    "rectangle puzzle",
    "Stardrop",
    "merge game",
  ],
};

/** Questions shown on the home page and published as FAQPage structured data. Keep answers short and factual. */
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
    q: "What games can I play?",
    a: "Right now you can play Dig & Drop, a physics puzzle where you dig tunnels through sand so coloured balls roll into matching jars (20 levels), Trail, a logic puzzle where you draw one line through every square of a grid, hitting the numbers in order (20 levels), Twofold, a number puzzle where you merge matching neighbours until one tile remains (20 levels), Wordwind, a word puzzle where you trace hidden themed words through every square of each region (20 levels), Parcel, a logic puzzle where you split the grid into rectangles that each hold one clue (20 levels), and Stardrop, a cosy drop-and-merge game where matching stars and planets grow all the way to the Sun (20 levels plus an endless Zen mode). More games are added regularly.",
  },
];
