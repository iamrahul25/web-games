import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Search engines and AI answer engines we explicitly welcome. "*" already allows them;
// naming them makes the intent clear and survives any future tightening of the "*" rule.
const ANSWER_ENGINE_BOTS = [
  "Googlebot",
  "Bingbot",
  "DuckDuckBot",
  "Applebot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
];

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/ingest/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: ANSWER_ENGINE_BOTS, allow: "/", disallow },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
