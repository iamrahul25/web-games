import type { NextConfig } from "next";
import { RENAMED } from "./src/games/addresses";
import { HIDDEN_DRAFTS } from "./src/games/registry";

// Where the API (backend/) runs. The site passes /api/* through to it, so the browser only ever talks to oolo.live and
// the sign-in cookie stays first-party. In development the site calls localhost:4000 directly (NEXT_PUBLIC_API_URL).
const API_ORIGIN = process.env.API_ORIGIN ?? "https://oolo.cloud";

// Sent with every page and file of the site. There is no full Content-Security-Policy yet: a list of allowed scripts
// has to be tried with Google sign-in, analytics and all games first.
const SECURITY_HEADERS = [
  // Other sites can't show our pages in a frame of theirs. Our own game pages are frames, so not 'none'.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" }, // the same for old browsers
  // A file is only ever used as what we say it is.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites learn that a visitor came from oolo.live, not from which page. Google sign-in needs that much.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  poweredByHeader: false,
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
      // Renamed games. Before the /games rule, so that old links make one jump.
      // Two rules each: with one `:path*` rule, Vercel sends the guide's old address to the new one with a slash at the end.
      ...Object.entries(RENAMED).flatMap(([slug, name]) => [
        { source: `/:base(game|games)/${slug}`, destination: `/game/${name}`, permanent: true },
        { source: `/:base(game|games)/${slug}/:path+`, destination: `/game/${name}/:path+`, permanent: true },
      ]),
      // Game pages moved from /games/<slug> to /game/<slug> (the guide) and /game/<slug>/play (the game).
      // /games itself is the all-games page.
      { source: "/games/:path+", destination: "/game/:path+", permanent: true },
      { source: "/game", destination: "/games", permanent: true },
      { source: "/category", destination: "/games", permanent: true },
      // Other names people may type for the feedback page.
      { source: "/:name(suggestion|suggestions|bug|bugs|contact)", destination: "/feedback", permanent: false },
    ];
  },
  async headers() {
    return [
      // Not what is passed through (rewrites below): the backend and PostHog send their own.
      { source: "/((?!api/|ingest/).*)", headers: SECURITY_HEADERS },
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
    // A draft's files are in public/ like every game's. Without this, its bare page would open on the live site.
    const beforeFiles = HIDDEN_DRAFTS.flatMap((slug) => [`/${slug}/:path*`, `/icons/${slug}.svg`, `/cards/gameplay/${slug}.webp`]).map((source) => ({ source, destination: "/game-not-found" }));
    const afterFiles = [
      // Video end-card ad (plain HTML/CSS/JS in public/video-ad/), served at a clean URL.
      { source: "/video-ad", destination: "/video-ad/index.html" },
      // A phone joins the big screen of Handset at a short address: oolo.live/handset/ABCD.
      { source: "/handset/:code([A-Za-z]{4})", destination: "/handset/phone.html" },
      { source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` },
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
    return { beforeFiles, afterFiles, fallback: [] };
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
