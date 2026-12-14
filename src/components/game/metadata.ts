import type { Metadata } from "next";
import { gamePath } from "@/games/links";
import { GAME_PAGES } from "@/games/pages";
import { OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

function social(slug: string, description: string) {
  const page = GAME_PAGES[slug];
  const images = [{ url: `${gamePath(slug)}/opengraph-image`, ...OG_SIZE, alt: page.share.alt }];
  return {
    // Shared links of either page point people (and link value) at the guide page.
    openGraph: { siteName: SITE.name, locale: "en_US", type: "website" as const, title: page.title, description, url: gamePath(slug), images },
    twitter: { card: "summary_large_image" as const, title: page.title, description, images },
  };
}

/** Search snippet: the one-line pitch, plus "free, no download" when there is room for it. */
function snippet(short: string) {
  const full = `${short} Play free online, no download.`;
  return full.length <= 160 ? full : short;
}

export function guideMetadata(slug: string): Metadata {
  const page = GAME_PAGES[slug];
  return {
    title: page.title,
    description: snippet(page.short),
    keywords: page.keywords,
    alternates: { canonical: gamePath(slug) },
    ...social(slug, page.short),
  };
}

/** The play page stays out of search results, so it never competes with the game's guide page. */
export function playMetadata(slug: string): Metadata {
  const page = GAME_PAGES[slug];
  return {
    title: `Play ${page.name}`,
    description: page.short,
    robots: { index: false, follow: true },
    // Without this the root layout's canonical (the home page) would be inherited.
    alternates: { canonical: null },
    ...social(slug, page.short),
  };
}
