import type { MetadataRoute } from "next";
import { LIVE_GAMES } from "@/games/registry";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    ...LIVE_GAMES.map((g) => ({ url: `${SITE.url}/games/${g.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
