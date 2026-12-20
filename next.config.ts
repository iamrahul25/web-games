import type { NextConfig } from "next";

// Where the API (backend/) runs. The site passes /api/* through to it, so the browser only ever talks to oolo.live and
// the sign-in cookie stays first-party. In development the site calls localhost:4000 directly (NEXT_PUBLIC_API_URL).
const API_ORIGIN = process.env.API_ORIGIN ?? "https://oolo.cloud";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // PostHog reverse proxy (keeps analytics + session replay working behind ad-blockers)
  skipTrailingSlashRedirect: true,
  // One canonical host for SEO: www.oolo.live → oolo.live (308, keeps path + query).
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.oolo.live" }],
        destination: "https://oolo.live/:path*",
        permanent: true,
      },
      // Game pages moved from /games/<slug> to /game/<slug> (the guide) and /game/<slug>/play (the game).
      // /games itself is the all-games page.
      { source: "/games/:path+", destination: "/game/:path+", permanent: true },
      { source: "/game", destination: "/games", permanent: true },
      // Other names people may type for the feedback page.
      { source: "/:name(suggestion|suggestions|bug|bugs|contact)", destination: "/feedback", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // The standalone game pages under public/<game>/ are only shown inside /game/<slug>/play. Keep the bare files
        // out of search results: the page to index is the game's guide, /game/<slug>.
        source: "/:dir/index.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // The cards' gameplay videos (scripts/gen-gameplay-videos.mjs). Every URL carries ?v=<content hash>, so a file never
        // changes under the same URL: browsers may keep it for a year without asking again.
        source: "/cards/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The same for the hero's gameplay clips (scripts/gen-hero-clips.mjs).
        source: "/hero/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The service worker must never be served stale, or installed apps keep an old copy.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      // Video end-card ad (plain HTML/CSS/JS in public/video-ad/), served at a clean URL.
      { source: "/video-ad", destination: "/video-ad/index.html" },
      { source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` },
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
