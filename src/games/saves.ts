/** Where each game keeps its progress in this browser, from what its entry in the list says. */
import { GAMES } from "./registry";

const BY_SLUG = new Map(GAMES.map((g) => [g.slug, g]));

/** React apps under src/games/<slug>/ with a play page of their own. Every other game is framed from public/. */
export const REACT_GAMES = GAMES.filter((g) => g.react).map((g) => g.slug).sort();
export const isReact = (slug: string) => !!BY_SLUG.get(slug)?.react;

/** The localStorage key of a game's own save. */
export const saveKey = (slug: string) => BY_SLUG.get(slug)?.saveKey ?? (isReact(slug) ? `oolo.${slug}.progress.v1` : `${slug}-v1`);

/** The number a game's save uses for its first level. */
export const firstLevel = (slug: string) => (BY_SLUG.get(slug)?.zeroBased ? 0 : 1);

type Json = unknown;
/** Every value a path leads to: "endless", or "stats.*.score" for the score of each of the stats. */
function valuesAt(value: Json, path: string[]): Json[] {
  if (!path.length) return [value];
  const [step, ...rest] = path;
  const inside = value && typeof value === "object" ? (value as Record<string, Json>) : null;
  // Hill Hopper's first saves had one number where there is a list by scene now.
  if (step === "*") return (inside ? Object.values(inside) : [value]).flatMap((v) => valuesAt(v, rest));
  return inside && Object.hasOwn(inside, step) ? valuesAt(inside[step], rest) : [];
}

/** The best score in a game's save, 0 when it has none. */
export function bestIn(slug: string, saved: Json): number {
  const path = BY_SLUG.get(slug)?.best;
  if (!path) return 0;
  return Math.max(0, ...valuesAt(saved, path.split(".")).map((v) => (typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : 0)));
}
