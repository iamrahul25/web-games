/**
 * What the new, visual guide page needs on top of the game's texts (src/games/entries/). A game without one keeps the
 * plain guide (GameGuide.tsx). Only for the server, like the texts.
 */

/** A name from ICONS in components/game/guide/icons.tsx, or "art:<id>" for a drawing in the game's own `art` file. */
export type GuideIconName = string;

export interface RichGuide {
  /** An SVG file with a <symbol> for every drawing. */
  art?: string;
  /** The two background colours of the "Ready to play" banner. */
  hero: [from: string, to: string];
  /** The colour the gameplay picture at the top fades into: the main colour of the game's own screen. */
  screen: string;
  /** People at one game: 1 to 1 for a game that is only played alone. */
  players: { min: number; max: number; /** Drawings of the players. */ faces?: string[] };
  /** The game's kinds, each with a page to go to. */
  types: { name: string; href: string }[];
  /** The ways to play, as cards. */
  modes: { icon: GuideIconName; color: string; title: string; players: string; text: string }[];
  /** An icon for each step, feature and tip, in the order of the texts. */
  stepIcons: GuideIconName[];
  featureIcons: GuideIconName[];
  tipIcons: GuideIconName[];
  /** What the link to the `guide` text says at the top of the page. "Guide" if left out. */
  guideLabel?: string;
  /** A picture of what is in the game: groups of drawings, each in its colour. `label`: its link at the top of the page. */
  world?: { label: string; title: string; text: string; groups: { name: string; color: string; note?: string; items: { art: string; name: string; note?: string }[] }[] };
}
