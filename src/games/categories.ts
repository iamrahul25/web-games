/**
 * The rows of the home page: which categories there are, which games are in them and in what order. Admins arrange them on
 * /developer#order; categories.json is the original, used until something is saved there. home-saved.json is a copy of what
 * was saved, for when the API can't be reached (see home-layout.ts).
 */
import data from "./categories.json";
import { LIVE_GAMES, type GameEntry } from "./registry";

/** A category as it is saved. */
export interface CategoryData {
  /** In the address (/?category=puzzle) and as the row's anchor (/#trending). */
  id: string;
  title: string;
  /** The filter button's shorter name. */
  label?: string;
  /** A symbol from CategoryIcon.tsx, or the slug of a game to use its icon. */
  icon: string;
  /** Of the icon. */
  color: string;
  /** Slugs. */
  games: string[];
}

export interface HomeLayout {
  categories: CategoryData[];
  /** Games without a category on purpose. A game that is neither here nor in a category is newer than the layout. */
  unplaced: string[];
}

export interface Category extends Omit<CategoryData, "label" | "games"> {
  label: string;
  games: GameEntry[];
}

/** Lists of the moment: a game in them still has a category that says what it is. */
export const PASSING = new Set(["trending", "new"]);

/** Parts of the home page that already use these names in its links. Same as in backend/src/routes/home-layout.js. */
export const TAKEN_IDS = new Set(["games", "categories", "recent", "about"]);

export const ORIGINAL_LAYOUT: HomeLayout = { categories: data.categories, unplaced: [] };

const bySlug = new Map(LIVE_GAMES.map((g) => [g.slug, g]));

/**
 * A saved layout made to fit the games there are now: ones that left the site are gone, and new ones are where
 * categories.json puts them, or without a category if theirs was removed.
 */
export function upToDate(saved: HomeLayout | null): HomeLayout {
  if (!saved) return ORIGINAL_LAYOUT;
  const known = new Set([...saved.categories.flatMap((c) => c.games), ...saved.unplaced]);
  const categories = saved.categories.map((c) => ({ ...c, games: c.games.filter((slug) => bySlug.has(slug)) }));
  const unplaced = saved.unplaced.filter((slug) => bySlug.has(slug));
  // The oldest first, so the newest ends up in front.
  for (const { slug } of LIVE_GAMES.toReversed()) {
    if (known.has(slug)) continue;
    let placed = false;
    for (const from of ORIGINAL_LAYOUT.categories) {
      const at = from.games.indexOf(slug);
      const to = at < 0 ? undefined : categories.find((c) => c.id === from.id);
      if (!to) continue;
      const size = to.games.length;
      to.games.splice(at, 0, slug);
      // "New" keeps its length: the oldest one makes room.
      if (to.id === "new" && size > 0) to.games.length = size;
      if (!PASSING.has(to.id)) placed = true;
    }
    if (!placed) unplaced.push(slug);
  }
  return { categories, unplaced };
}

/** The categories as the home page shows them. One without games is left out. */
export const toCategories = (layout: HomeLayout): Category[] =>
  layout.categories.map((c) => ({ ...c, label: c.label ?? c.title, games: c.games.flatMap((slug) => bySlug.get(slug) ?? []) })).filter((c) => c.games.length > 0);

/** Every live game once, in the order the home page shows them. */
export const inHomeOrder = (categories: Category[]): GameEntry[] => [...new Set([...categories.flatMap((c) => c.games), ...LIVE_GAMES])];
