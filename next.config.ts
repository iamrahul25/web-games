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
  async rewrites() {
    return [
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
