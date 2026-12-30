/**
 * What the new, visual guide page needs on top of the game's texts (src/games/entries/). A game without one keeps the
 * plain guide (GameGuide.tsx). Only for the server, like the texts.
 */

/** A name from ICONS in components/game/guide/icons.tsx, or "art:<id>" for a drawing in the game's own `art` file. */
export type GuideIconName = string;

export interface RichGuide {
  /** An SVG file with a <symbol> for every drawing. */
  art?: string;
  /** The hero's two background colours. */
  hero: [from: string, to: string];
  players: { min: number; max: number; /** Drawings of the players. */ faces?: string[]; note: string };
  /** What the facts row says about playing alone and together. */
  single: string;
  multi: string;
  /** Replaces "Levels" in the facts row. */
  levels?: { label: string; value: string; note?: string };
  /** The game's kinds, each with a page to go to. */
  types: { name: string; href: string }[];
  /** The ways to play, as cards. */
  modes: { icon: GuideIconName; color: string; title: string; players: string; text: string }[];
  /** An icon for each step, feature and tip, in the order of the texts. */
  stepIcons: GuideIconName[];
  featureIcons: GuideIconName[];
  tipIcons: GuideIconName[];
  /** A picture of what is in the game: groups of drawings, each in its colour. */
  world?: { title: string; text: string; groups: { name: string; color: string; note?: string; items: { art: string; name: string; note?: string }[] }[] };
}
