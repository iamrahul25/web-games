/**
 * Every game on the site. To add a game: build it under src/games/<slug>/,
 * add a page at src/app/games/<slug>/page.tsx, then add an entry here.
 */
export interface GameEntry {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  status: "live" | "soon";
  /** Tailwind gradient classes for the card. */
  accent: string;
  levels?: number;
}

export const GAMES: GameEntry[] = [
  {
    slug: "dig-drop",
    title: "Dig & Drop",
    tagline: "Dig the sand. Sort the balls.",
    description:
      "A physics puzzle: dig tunnels through the sand so every coloured ball rolls into the matching jar. 10 levels from very easy to insane.",
    tags: ["Puzzle", "Physics", "Brain"],
    status: "live",
    accent: "from-amber-300 via-orange-400 to-rose-500",
    levels: 10,
  },
  {
    slug: "trail",
    title: "Trail",
    tagline: "One line. Every square. In order.",
    description:
      "A logic puzzle: draw one line that fills every square of the grid and passes through the numbers in order, around the walls. 20 levels from 4×4 to 8×8.",
    tags: ["Puzzle", "Logic", "Brain"],
    status: "live",
    accent: "from-teal-300 via-sky-500 to-violet-600",
    levels: 20,
  },
  {
    slug: "coming-soon-2",
    title: "Coming soon",
    tagline: "More games every month.",
    description: "",
    tags: ["Arcade"],
    status: "soon",
    accent: "from-emerald-300 via-teal-500 to-cyan-600",
  },
];

export const LIVE_GAMES = GAMES.filter((g) => g.status === "live");
