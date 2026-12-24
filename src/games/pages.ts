/** What each game's two pages need: the guide at /game/<slug> and the game itself at /game/<slug>/play. */
import { PAGES } from "./generated/pages";
import { GAMES } from "./registry";
import type { GamePage } from "./types";

export interface FullPage extends GamePage {
  slug: string;
  name: string;
  /** The standalone page under public/ shown in a frame. Games without it are React apps with their own play page. */
  src?: string;
}

export const GAME_PAGES: Record<string, FullPage> = Object.fromEntries(
  GAMES.filter((g) => PAGES[g.slug]).map(({ slug, title, react }) => [slug, { ...PAGES[slug], slug, name: title, ...(!react && { src: `/${slug}/index.html` }) }]),
);
