import type { MetadataRoute } from "next";
import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";
import { gamePath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { SITE } from "@/lib/site";
import PAGE_DATES from "./page-dates.json";

/** When a page's content last changed. `npm run gen:page-dates` keeps the dates. Only a draft, in development, has none. */
const changed = (path: string) => (PAGE_DATES as Record<string, { date: string } | undefined>)[path]?.date;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE.url,
      lastModified: changed("/"),
      changeFrequency: "weekly",
      priority: 1,
      images: [`${SITE.url}/opengraph-image`],
    },
    {
      url: `${SITE.url}/games`,
      lastModified: changed("/games"),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    ...CATEGORY_PAGES.map((page) => ({
      url: `${SITE.url}${categoryPath(page.slug)}`,
      lastModified: changed(categoryPath(page.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    // Guide pages only: the /play pages are noindex.
    ...LIVE_GAMES.map((g) => ({
      url: `${SITE.url}${gamePath(g.slug)}`,
      lastModified: changed(gamePath(g.slug)),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [`${SITE.url}${gamePath(g.slug)}/opengraph-image`],
    })),
    {
      url: `${SITE.url}/leaderboard`,
      lastModified: changed("/leaderboard"),
      changeFrequency: "daily" as const,
      priority: 0.5,
    },
    {
      url: `${SITE.url}/feedback`,
      lastModified: changed("/feedback"),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    },
    ...["privacy", "terms"].map((page) => ({
      url: `${SITE.url}/${page}`,
      lastModified: changed(`/${page}`),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
