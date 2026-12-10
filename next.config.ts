import type { NextConfig } from "next";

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
    ];
  },
  async headers() {
    return [
      {
        // The standalone game pages under public/<game>/ are only shown inside /games/<slug>. Keep the bare files out
        // of search results (thin duplicates) while still letting their content count for the page that embeds them.
        source: "/:dir/index.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, indexifembedded" }],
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
