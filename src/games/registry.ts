/** Every game on the site, newest first. Each is a file in entries/. How to add one: docs/adding-a-game.md. */
import { GAMES, ONLINE_GAMES } from "./generated/games";

export { GAMES, ONLINE_GAMES };
export type { GameEntry } from "./types";

/** Drafts show in `npm run dev`, and in a build made with NEXT_PUBLIC_SHOW_DRAFTS=1. Never set that one on Vercel. */
const SHOW_DRAFTS = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_SHOW_DRAFTS === "1";

/** The games of the site. Every list, page and address is made from this one, so a draft is nowhere on the live site. */
export const LIVE_GAMES = GAMES.filter((g) => g.status === "live" || (SHOW_DRAFTS && g.status === "draft"));

/** Drafts that must not be seen here: next.config.ts also refuses their files in public/. */
export const HIDDEN_DRAFTS = SHOW_DRAFTS ? [] : GAMES.filter((g) => g.status === "draft").map((g) => g.slug);
