import type { MetadataRoute } from "next";
import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";
import { gamePath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { SITE } from "@/lib/site";

// Bump when site content meaningfully changes (a static lastmod is better than a fake "now").
const LAST_UPDATED = new Date("2026-12-14");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE.url,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 1,
      images: [`${SITE.url}/opengraph-image`],
    },
    {
      url: `${SITE.url}/games`,
      lastModified: LAST_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    ...CATEGORY_PAGES.map((page) => ({
      url: `${SITE.url}${categoryPath(page.slug)}`,
      lastModified: new Date("2026-12-30"),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    // Guide pages only: the /play pages are noindex.
    ...LIVE_GAMES.map((g) => ({
      url: `${SITE.url}${gamePath(g.slug)}`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [`${SITE.url}${gamePath(g.slug)}/opengraph-image`],
    })),
    {
      url: `${SITE.url}/leaderboard`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "daily" as const,
      priority: 0.5,
    },
    {
      url: `${SITE.url}/feedback`,
      lastModified: new Date("2026-12-17"),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    },
    ...["privacy", "terms"].map((page) => ({
      url: `${SITE.url}/${page}`,
      lastModified: new Date("2026-12-12"),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
