/**
 * A game's name in its URL. It is the slug, except for a game that was renamed after people had played it: accounts,
 * leaderboards and play statistics are kept under the slug, so the slug stays and only the address changes.
 * next.config.ts sends the old address on to the new one.
 */
export const RENAMED: Record<string, string> = {
  stardrop: "veggie-drop",
};

const SLUGS = Object.fromEntries(Object.entries(RENAMED).map(([slug, name]) => [name, slug]));

/** "stardrop" → "veggie-drop" */
export const addressOf = (slug: string) => (Object.hasOwn(RENAMED, slug) ? RENAMED[slug] : slug);

/** "veggie-drop" → "stardrop" */
export const slugOf = (address: string) => (Object.hasOwn(SLUGS, address) ? SLUGS[address] : address);

/** The game whose play page this path is: /game/veggie-drop/play → "stardrop". Other pages → null. */
export function gameOfPath(path: string | null | undefined): string | null {
  const address = path?.match(/^\/game\/([a-z0-9-]+)\/play/)?.[1];
  return address ? slugOf(address) : null;
}
