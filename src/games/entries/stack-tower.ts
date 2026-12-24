import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 60;

export const game: GameEntry = {
  slug: "stack-tower",
  title: "Stack Tower",
  tagline: "Drop it. Slice it. Build to the clouds.",
  description:
    "A 3D stacking game on a floating island. Tap to drop each sliding slab onto the tower; overhangs are sliced off and perfect drops grow your slab back. Diagonal glides, ice, wind, golden and heavy slabs, crumbling edges, scanner drones and power orbs. 100 levels, an Endless climb and a daily tower.",
  tags: ["Arcade", "3D", "Casual"],
  status: "live",
  accent: "from-sky-300 via-rose-300 to-amber-300",
  levels: 100,
  best: "endless",
};

export const page: GamePage = {
  heading: "Stack Tower: drop it, slice it, build to the clouds",
  title: "Stack Tower: 3D Block Stacking Game Online",
  description: "A 3D stacking game on a floating island. A slab slides back and forth over your tower: tap to drop it. Whatever hangs over the edge is sliced off and tumbles away, so every slab is only as big as your last drop. Land three perfect drops in a row and the slab grows back. 100 levels from Easy to Expert with a boss tower every tenth level, diagonal glides, rush, ice, golden, heavy and crumbling slabs, surging and stretchy slabs, wind, scanner drones and power orbs, plus an Endless climb, a daily tower, gem-bought block skins and skies. Free in your browser.",
  short: "Tap to drop each sliding slab. Overhangs get sliced off, perfect drops grow it back. 100 levels, Endless and a daily tower.",
  summary: "Tap to drop each sliding slab. Overhangs get sliced off, perfect drops grow it back. 100 levels, Endless and a daily tower.",
  genre: [
    "Arcade",
    "Casual",
    "3D"
  ],
  keywords: [
    "stacking game",
    "stack blocks game",
    "tower building game",
    "3D arcade game",
    "tap timing game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "A slab slides back and forth over the top of the tower. Tap, click or press Space to drop it.",
    "Any part that hangs over the edge is sliced off, and the next slab is only as big as what is left.",
    "Drop it right on top for a perfect. Three perfects in a row and your slab starts growing back.",
    "Reach the golden goal frame to clear a level. Perfect drops earn the second and third stars.",
    "Watch the chips under your height: ice slides on after the drop, wind changes the speed, crumbling slabs lose their ends unless perfect, and never drop while a drone's beam is on the tower.",
    "Keep gem slabs' gem end on the tower and land golden slabs perfectly for gems. Spend them on revives, block skins and skies."
  ],
  faq: [
    {
      q: "Is Stack Tower free?",
      a: "Yes. Stack Tower is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a taller boss tower every tenth level, plus an Endless climb and a new daily tower every day."
    },
    {
      q: "What are the special slabs?",
      a: "Rush slabs move fast, golden slabs pay gems for a perfect drop, ice slabs slide on after you tap, heavy slabs count as two floors, crumbling slabs lose their ends unless perfect, and some slabs glide diagonally, surge, stretch, blink or turn back early. Scanner drones and wind join later, and power orbs give Slow-mo, Auto-perfect or Widen."
    },
    {
      q: "Does Stack Tower save my progress?",
      a: "Yes. Unlocked levels, stars, gems, skins, skies and your best Endless height are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Stack Tower: drop it, slice it, build to the clouds",
    title: "Stack Tower",
    subtitle: "Tap to drop each slab, slice off the overhang, build to the clouds. 100 levels plus Endless.",
    badge: "Free 3D arcade game"
  }
};

export const seo: GameSeo = {
  kind: "3D stacking game",
  intro: [
    "Stack Tower is a 3D stacking game set on a floating island. A slab slides back and forth over your tower and you tap to drop it. Whatever hangs over the edge is sliced off, so every slab is only as big as your last drop.",
    "The pressure builds on its own: sloppy drops shrink the landing space, which makes the next drop harder. Three perfect drops in a row grow the slab back, so steady timing can rescue a tower that looked finished.",
  ],
  features: [
    "100 levels with a boss tower every tenth level",
    "Endless climb and a daily tower",
    "Ice, golden, heavy and crumbling slabs, wind and scanner drones",
    "Power orbs: Slow-mo, Auto-perfect and Widen",
    "Block skins and skies to unlock with gems",
  ],
  tips: [
    "Tap slightly before the slab lines up if you keep landing late. Then hold that rhythm.",
    "Chase perfects when your slab gets small. Three in a row is the only way to win space back.",
    "Read the chips under your height before you drop, so wind or ice does not surprise you.",
    "Wait for a drone's beam to leave the tower. There is no rush while it is scanning.",
  ],
  faq: [
    { q: "How do I get a perfect drop?", a: "Drop the slab so it lines up exactly with the one below. Three perfects in a row make your slab start growing back." },
    { q: "Does Stack Tower need a powerful phone?", a: "It is a light 3D game that runs in the browser, with nothing to install." },
  ],
};

export const guide: GameGuide = {
  heading: "Building a taller tower in Stack Tower",
  paragraphs: [
    "Height comes from protecting your slab's size. A small overhang on each drop feels harmless, but it adds up until there is barely anything to land on. Slow down your eyes, not your finger: watch the edge of the moving slab rather than its middle and tap as it meets the edge below.",
    "Special slabs ask for a second look. Ice keeps sliding after the drop, crumbling slabs lose their ends unless the drop is perfect, and heavy slabs count as two floors. Golden slabs pay gems for a perfect, and gems buy revives, block skins and skies.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "block building";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 20_000;
