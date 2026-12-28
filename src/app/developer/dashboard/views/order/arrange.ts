// What the Order games page can do with the home page's rows. Every function returns a changed copy.
import { ONLINE, PASSING, TAKEN_IDS, type CategoryData } from "@/games/categories";
import { LIVE_GAMES, ONLINE_GAMES } from "@/games/registry";

export type Board = CategoryData[];

/** "Without a category", at the end of the page. */
export const POOL = "";

/** One tile: a game in a category. The same game can also be in Trending, New or Online. */
export type TileKey = `${string}/${string}`;
export const tileKey = (category: string, slug: string): TileKey => `${category}/${slug}`;
export const partsOf = (key: TileKey) => {
  const cut = key.indexOf("/");
  return { category: key.slice(0, cut), slug: key.slice(cut + 1) };
};

/** Live games that no category describes: being in Trending, New or Online is not enough. */
export function poolOf(board: Board): string[] {
  const placed = new Set(board.filter((c) => !PASSING.has(c.id)).flatMap((c) => c.games));
  return LIVE_GAMES.map((g) => g.slug).filter((slug) => !placed.has(slug));
}

/** Every tile from top to bottom. */
export const tilesOf = (board: Board): TileKey[] => [...board.flatMap((c) => c.games.map((slug) => tileKey(c.id, slug))), ...poolOf(board).map((slug) => tileKey(POOL, slug))];

/**
 * Puts games in a category, at a place (0 is the first) or at its end. They leave the category they came from, except that
 * Trending, New and Online only borrow a game: it also stays where it was. `copy` leaves it everywhere it was.
 * Online takes only games with rooms, and never loses one.
 */
export function placeGames(board: Board, keys: TileKey[], to: string, at: number | null = null, copy = false): Board {
  const wanted = new Set(keys);
  const moving = tilesOf(board).filter((k) => wanted.has(k)).map(partsOf);
  const slugs = [...new Set(moving.map((m) => m.slug))].filter((slug) => to !== ONLINE || ONLINE_GAMES.has(slug));
  const target = board.find((c) => c.id === to);
  if (to !== POOL && !target) return board;
  const borrowed = PASSING.has(to);
  const leaves = (category: string, slug: string) =>
    !copy &&
    (category !== ONLINE || to === ONLINE) &&
    moving.some((m) => {
      if (m.slug !== slug) return false;
      if (m.category === category) return !(borrowed && !PASSING.has(category));
      // From Trending, New or Online to another category: that one becomes its category, instead of the one it had.
      return to !== POOL && !borrowed && PASSING.has(m.category) && !PASSING.has(category);
    });
  return board.map((c) => {
    if (c.id !== to) return { ...c, games: c.games.filter((slug) => !leaves(c.id, slug)) };
    const cut = at ?? c.games.length;
    const stay = (slug: string) => !slugs.includes(slug);
    return { ...c, games: [...c.games.slice(0, cut).filter(stay), ...slugs, ...c.games.slice(cut).filter(stay)] };
  });
}

/** Moves a category to a place, counted before it is taken out. */
export function placeCategory(board: Board, id: string, at: number): Board {
  const moved = board.find((c) => c.id === id);
  if (!moved) return board;
  const stay = (c: CategoryData) => c.id !== id;
  return [...board.slice(0, at).filter(stay), moved, ...board.slice(at).filter(stay)];
}

/** An id for a new category, from its name: "Card games" is card-games in the page's address. */
export function newId(board: Board, title: string): string {
  const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim().replaceAll(" ", "-").slice(0, 32).replace(/-$/, "") || "category";
  const free = (id: string) => !TAKEN_IDS.has(id) && !board.some((c) => c.id === id);
  let id = base;
  for (let n = 2; !free(id); n++) id = `${base}-${n}`;
  return id;
}
