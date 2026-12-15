/** How the home page groups and picks games. */
import { LIVE_GAMES, type GameEntry } from "@/games/registry";

export interface Group {
  id: string;
  name: string;
  /** A game belongs when it carries any of these tags. */
  tags: string[];
  /** Icon drawn in a 24x24 box: filled for moods, stroked for categories. */
  path: string;
}

/** The coloured tiles under the heading. */
export const MOODS: Group[] = [
  { id: "brain", name: "Train your brain", tags: ["Brain"], path: "M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" },
  { id: "quick", name: "Quick 5-minute fun", tags: ["Arcade", "Timing"], path: "M13 2L4 14h7l-1 8 9-12h-7z" },
  { id: "calm", name: "Calm and cozy", tags: ["Relaxing"], path: "M20 4C10 4 4 9 4 16c0 1.5.3 2.8.8 4C7 14 11 11 16 9c-4 3-7 6-9 11 1 .4 2.2.6 3.5.6C16 20.6 20 14 20 4z" },
  { id: "satisfying", name: "Oddly satisfying", tags: ["Satisfying", "Physics", "Sorting"], path: "M12 2C8 8 5 11.5 5 15a7 7 0 0 0 14 0c0-3.5-3-7-7-13z" },
  { id: "cute", name: "Cute critters", tags: ["Cute"], path: "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" },
  { id: "numbers", name: "Numbers and words", tags: ["Numbers", "Math", "Words"], path: "M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" },
];

/** The side menu's categories. */
export const CATEGORIES: Group[] = [
  { id: "puzzle", name: "Puzzle", tags: ["Puzzle"], path: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { id: "brain", name: "Brain", tags: ["Brain"], path: "M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" },
  { id: "logic", name: "Logic", tags: ["Logic"], path: "M3 12h4l2.5-6 5 12 2.5-6h4" },
  { id: "physics", name: "Physics", tags: ["Physics"], path: "M10 14a5 5 0 1 0 10 0a5 5 0 1 0-10 0M3 8h7M2 12h5M4 16h3" },
  {
    id: "arcade",
    name: "Arcade",
    tags: ["Arcade"],
    path: "M6 12h4M8 10v4M15 13h.01M18 11h.01M17.3 6H6.7a4 4 0 0 0-4 3.6l-.8 7.1A2.5 2.5 0 0 0 4.4 19.5c.9 0 1.7-.5 2.2-1.3L8 16h8l1.4 2.2c.5.8 1.3 1.3 2.2 1.3a2.5 2.5 0 0 0 2.5-2.8l-.8-7.1a4 4 0 0 0-4-3.6z",
  },
  { id: "relaxing", name: "Relaxing", tags: ["Relaxing"], path: "M20 4C11 4 4 9 4 16c0 1.4.3 2.7.8 4M20 4c0 9-5 16-12 16M4.8 20C8 14 12 11 16 9" },
  { id: "cute", name: "Cute", tags: ["Cute"], path: "M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z" },
  { id: "numbers", name: "Numbers and words", tags: ["Numbers", "Math", "Words"], path: "M5 9h14M5 15h14M10 4l-2 16M16 4l-2 16" },
];

export const inGroup = (g: GameEntry, group: Group) => g.tags.some((t) => group.tags.includes(t));
export const pick = (slugs: string[]) => slugs.map((s) => LIVE_GAMES.find((g) => g.slug === s)).filter((g): g is GameEntry => !!g);

/**
 * "Trending games", best first. Hand-picked: there is no public play count to rank by yet. The first and last are
 * the two big tiles.
 */
export const TOP_GAMES: { game: GameEntry; big?: "big" | "big big2"; blurb?: string }[] = [
  { slug: "water-sort", big: "big" as const, blurb: "Pour liquids so each colour sits in its own tube." },
  { slug: "lumen-board" },
  { slug: "critter-crate" },
  { slug: "helix-drop" },
  { slug: "picto-sums" },
  { slug: "sizzle-sort", big: "big big2" as const, blurb: "Match three items to order food from the grill." },
].flatMap(({ slug, ...tile }) => pick([slug]).map((game) => ({ game, ...tile })));

/** The registry lists the newest games first. */
export const NEW_GAMES = LIVE_GAMES.slice(0, 12);

export const FOOTER_GAMES = pick(["water-sort", "lumen-board", "critter-crate", "mind-meter", "broadside"]);
