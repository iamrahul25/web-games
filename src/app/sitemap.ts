import type { MetadataRoute } from "next";
import { LIVE_GAMES } from "@/games/registry";
import { SITE } from "@/lib/site";

// Bump when game content meaningfully changes (static lastmod is better than a fake "now").
const LAST_UPDATED = new Date("2026-12-06");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, lastModified: LAST_UPDATED, changeFrequency: "weekly", priority: 1 },
    ...LIVE_GAMES.map((g) => ({
      url: `${SITE.url}/games/${g.slug}`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
