import type { MetadataRoute } from "next";
import { LIVE_GAMES } from "@/games/registry";
import { SITE } from "@/lib/site";

// Bump when site content meaningfully changes (a static lastmod is better than a fake "now").
const LAST_UPDATED = new Date("2026-12-10");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE.url,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 1,
      images: [`${SITE.url}/opengraph-image`],
    },
    ...LIVE_GAMES.map((g) => ({
      url: `${SITE.url}/games/${g.slug}`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [`${SITE.url}/games/${g.slug}/opengraph-image`],
    })),
    {
      url: `${SITE.url}/leaderboard`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "daily" as const,
      priority: 0.5,
    },
    ...["privacy", "terms"].map((page) => ({
      url: `${SITE.url}/${page}`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
