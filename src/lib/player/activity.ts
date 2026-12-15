/** "Recent activity" on the profile page: level clears and badges, newest first, read from the times the profile keeps. */
import { gameTitle, localDay, type Profile } from "./profile";
import { BADGES } from "./badges";

export interface Activity {
  key: string;
  at: number;
  text: string;
  /** Shown before the time. */
  detail?: string;
  /** The game, or the badge, it is about. */
  slug?: string;
  badge?: string;
}

interface Group {
  at: number;
  slug?: string;
  badges?: string[];
  levels?: number[];
  stars?: number;
  best?: number;
}

export function recentActivity(p: Profile, count = 5): Activity[] {
  // One line per game and day, and one per day for badges, so a long session doesn't fill the list.
  const groups = new Map<string, Group>();
  for (const [slug, game] of Object.entries(p.games)) {
    for (const [level, [stars, , , at]] of Object.entries(game.l ?? {})) {
      if (!at) continue;
      const key = `${slug}:${localDay(at)}`;
      const g = groups.get(key) ?? { at: 0, slug, levels: [], stars: 0 };
      g.at = Math.max(g.at, at);
      g.levels!.push(Number(level));
      g.stars! += stars;
      groups.set(key, g);
    }
    // Endless games have no levels to list, only when they were last played.
    if (!game.l && game.best && game.p) groups.set(slug, { at: game.p, slug, best: game.best });
  }
  for (const [id, at] of Object.entries(p.badges)) {
    if (!at || !BADGES.some((b) => b.id === id)) continue;
    const key = `badges:${localDay(at)}`;
    const g = groups.get(key) ?? { at: 0, badges: [] };
    g.at = Math.max(g.at, at);
    g.badges!.push(id);
    groups.set(key, g);
  }

  return [...groups]
    .sort(([, a], [, b]) => b.at - a.at)
    .slice(0, count)
    .map(([key, g]) => {
      if (g.badges) {
        const names = g.badges.map((id) => BADGES.find((b) => b.id === id)!.name);
        return names.length === 1
          ? { key, at: g.at, badge: g.badges[0], text: `Earned the ${names[0]} badge` }
          : { key, at: g.at, badge: g.badges[0], text: `Earned ${names.length} badges`, detail: names.length > 2 ? `${names[0]}, ${names[1]} and ${names.length - 2} more` : names.join(" and ") };
      }
      const title = gameTitle(g.slug!);
      if (!g.levels) return { key, at: g.at, slug: g.slug, text: `Played ${title}`, detail: `Best score ${g.best!.toLocaleString("en-US")}` };
      const stars = g.stars ? `${g.stars} ${g.stars === 1 ? "star" : "stars"}` : undefined;
      return { key, at: g.at, slug: g.slug, text: g.levels.length === 1 ? `Cleared ${title} level ${g.levels[0]}` : `Cleared ${g.levels.length} levels in ${title}`, detail: stars };
    });
}
