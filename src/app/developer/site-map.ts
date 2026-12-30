/**
 * The whole website on one page: every route, generated file, redirect and API endpoint, plus a flow diagram of how
 * people and data move through it. The /developer page shows it (#site), and `npm run gen:sitemap` writes it into
 * README.md and docs/site-flow.mmd. Add a node here when you add a page; `npm run check:sitemap` fails until you do.
 */
import { LIVE_GAMES } from "@/games/registry";
import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";
import { gamePath, playPath } from "@/games/links";
import { REACT_GAMES } from "@/games/saves";

export type NodeKind = "group" | "page" | "file" | "hash" | "redirect" | "rewrite" | "static" | "api";
export type Access = "signed-in" | "admin";

export interface SiteNode {
  /** The URL, or a heading for a group. */
  path: string;
  kind: NodeKind;
  note: string;
  /** Source file, from the repository root. */
  file?: string;
  /** A link that opens it on the site. */
  href?: string;
  /** Listed in sitemap.xml for search engines. */
  indexed?: boolean;
  /** Who may use it. Left out: everyone. */
  access?: Access;
  /** For API endpoints. */
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Long generated lists: closed at first, and only counted in the README. */
  folded?: boolean;
  children?: SiteNode[];
}

const api = (method: SiteNode["method"], path: string, note: string, access?: Access): SiteNode => ({ path, kind: "api", method, note, access });

export const SITE_TREE: SiteNode = {
  path: "oolo.live",
  kind: "group",
  note: "The Next.js site (src/app). The API in backend/ runs at oolo.cloud and is reached through /api.",
  children: [
    {
      path: "Pages",
      kind: "group",
      note: "What people open in the browser.",
      children: [
        { path: "/", kind: "page", href: "/", indexed: true, file: "src/app/page.tsx", note: "Home: search, recently played, then a row of games per category (set on /developer#order, originally src/games/categories.json)." },
        { path: "/games", kind: "page", href: "/games", indexed: true, file: "src/app/games/page.tsx", note: "Every game, filtered by tag and sorted." },
        {
          path: "/category/[slug]",
          kind: "page",
          indexed: true,
          file: "src/app/category/[slug]/page.tsx",
          note: "One kind of game: how to choose, and a line on each. Written in src/games/category-pages.ts, apart from the home page's rows.",
          children: CATEGORY_PAGES.map((page) => ({ path: categoryPath(page.slug), kind: "page" as const, href: categoryPath(page.slug), indexed: true, note: page.heading })),
        },
        {
          path: "/game/[slug]",
          kind: "page",
          indexed: true,
          file: "src/app/game/[slug]/page.tsx",
          note: `Guide page of each live game (${LIVE_GAMES.length}): how to play, tips and FAQ. The URL search engines index.`,
          children: [
            {
              path: "/game/[slug]/play",
              kind: "page",
              file: "src/app/game/[slug]/play/page.tsx",
              note: "The game itself, full screen. Standalone games load public/<slug>/index.html in a frame. Not indexed.",
              children: REACT_GAMES.map((slug) => ({
                path: playPath(slug),
                kind: "page" as const,
                href: playPath(slug),
                file: `src/app${playPath(slug)}/page.tsx`,
                note: `React game (src/games/${slug}/), its own play page.`,
              })),
            },
            { path: "/game/[slug]/opengraph-image", kind: "file", file: "src/app/game/[slug]/opengraph-image/route.ts", note: "Share card image of the guide page." },
            { path: "/game/<unknown>", kind: "rewrite", file: "src/proxy.ts", note: "A slug that isn't a live game gets a real 404 status (not-found.tsx)." },
            {
              path: `${LIVE_GAMES.length} live games`,
              kind: "group",
              folded: true,
              note: "Every guide page, from src/games/entries/.",
              children: LIVE_GAMES.toSorted((a, b) => a.title.localeCompare(b.title)).map((g) => ({
                path: gamePath(g.slug),
                kind: "page" as const,
                href: gamePath(g.slug),
                indexed: true,
                note: `${g.title}: ${g.tagline}${REACT_GAMES.includes(g.slug) ? " (React)" : ""}`,
              })),
            },
          ],
        },
        { path: "/leaderboard", kind: "page", href: "/leaderboard", indexed: true, file: "src/app/leaderboard/page.tsx", note: "Top players today, this week, month and all time; streaks; best of every game." },
        { path: "/player/[id]", kind: "page", file: "src/app/player/[id]/page.tsx", note: "A player's public profile: levels, stars, streaks, badges. Not indexed." },
        { path: "/profile", kind: "page", href: "/profile", file: "src/app/profile/page.tsx", note: "Your own profile and settings. Not indexed." },
        { path: "/feedback", kind: "page", href: "/feedback", indexed: true, file: "src/app/feedback/page.tsx", note: "Send a suggestion, bug or game idea; read approved messages and replies." },
        { path: "/privacy", kind: "page", href: "/privacy", indexed: true, file: "src/app/privacy/page.tsx", note: "Privacy policy." },
        { path: "/terms", kind: "page", href: "/terms", indexed: true, file: "src/app/terms/page.tsx", note: "Terms of use." },
        {
          path: "/developer",
          kind: "page",
          href: "/developer",
          access: "admin",
          file: "src/app/developer/page.tsx",
          note: "This dashboard. Everyone else is sent home. Views live in the URL hash.",
          children: [
            { path: "#overview", kind: "hash", href: "/developer#overview", access: "admin", note: "Players, plays and wins over the chosen days." },
            { path: "#games/<slug>", kind: "hash", href: "/developer#games", access: "admin", note: "Every game, then one game's levels and funnels." },
            { path: "#players/<id>", kind: "hash", href: "/developer#players", access: "admin", note: "Players, then one player's history." },
            { path: "#live", kind: "hash", href: "/developer#live", access: "admin", note: "Who is playing right now." },
            { path: "#health", kind: "hash", href: "/developer#health", access: "admin", note: "Database size and data checks." },
            { path: "#order", kind: "hash", href: "/developer#order", access: "admin", note: "Order games: the home page's categories and their games, and which games are hidden there." },
            { path: "#feedback", kind: "hash", href: "/developer#feedback", access: "admin", note: "Approve, answer and delete feedback." },
            { path: "#studio", kind: "hash", href: "/developer#studio", access: "admin", note: "Studio: vertical gameplay videos, played by an autopilot. Records only on a computer running `npm run dev`." },
            { path: "#tools", kind: "hash", href: "/developer#tools", access: "admin", note: "Testing switches for this browser." },
            { path: "#site", kind: "hash", href: "/developer#site", access: "admin", note: "This site map." },
          ],
        },
        { path: "(any other URL)", kind: "page", file: "src/app/not-found.tsx", note: "The 404 page." },
      ],
    },
    {
      path: "Generated files",
      kind: "group",
      note: "Built by Next.js from files in src/app.",
      children: [
        { path: "/sitemap.xml", kind: "file", href: "/sitemap.xml", file: "src/app/sitemap.ts", note: "Home, /games, the category pages, every guide page, leaderboard, feedback, privacy, terms." },
        { path: "/robots.txt", kind: "file", href: "/robots.txt", file: "src/app/robots.ts", note: "Rules for crawlers and the sitemap's address." },
        { path: "/llms.txt", kind: "file", href: "/llms.txt", file: "src/app/llms.txt/route.ts", note: "Plain-text summary of the site for AI assistants." },
        { path: "/developer/studio/[...path]", kind: "file", access: "admin", file: "src/app/developer/studio/[...path]/route.ts", note: "The Studio's recorder. Answers only on a computer running `npm run dev`; a 404 on the live site." },
        { path: "/manifest.webmanifest", kind: "file", href: "/manifest.webmanifest", file: "src/app/manifest.ts", note: "Installable app (PWA) details." },
        { path: "/opengraph-image", kind: "file", href: "/opengraph-image", file: "src/app/opengraph-image.tsx", note: "Share card image of the home page." },
        { path: "/icon.svg · /apple-icon.png · /favicon.ico", kind: "file", file: "src/app/icon.svg", note: "Site icons (`npm run icons` redraws the PNGs)." },
      ],
    },
    {
      path: "Static files (public/)",
      kind: "group",
      note: "Served as they are.",
      children: [
        { path: "/<slug>/index.html", kind: "static", file: "public/<slug>/", note: "Standalone games (plain HTML/JS). Sent with noindex: shown only inside /game/<slug>/play." },
        { path: "/icons/<slug>.svg", kind: "static", file: "public/icons/", note: "Game icons, 64×64." },
        { path: "/sw.js", kind: "static", file: "public/sw.js", note: "Service worker, never cached." },
        { path: "/video-ad", kind: "rewrite", href: "/video-ad", file: "public/video-ad/index.html", note: "Video end-card ad at a clean URL." },
      ],
    },
    {
      path: "Redirects (next.config.ts)",
      kind: "group",
      note: "Old and alternative URLs.",
      children: [
        { path: "www.oolo.live/* → oolo.live/*", kind: "redirect", file: "next.config.ts", note: "308. One host for search engines." },
        { path: "/games/<slug> → /game/<slug>", kind: "redirect", file: "next.config.ts", note: "308. Game pages used to live under /games." },
        { path: "/game/<old name> → /game/<new name>", kind: "redirect", file: "next.config.ts", note: "308. Games that were renamed (src/games/addresses.ts), such as stardrop → veggie-drop." },
        { path: "/game → /games", kind: "redirect", file: "next.config.ts", note: "308." },
        { path: "/suggestion(s) · /bug(s) · /contact → /feedback", kind: "redirect", file: "next.config.ts", note: "307. Names people may type." },
      ],
    },
    {
      path: "Pass-through (next.config.ts)",
      kind: "group",
      note: "Requests the site forwards elsewhere, so the browser only talks to oolo.live.",
      children: [
        { path: "/api/* → oolo.cloud/api/*", kind: "rewrite", file: "next.config.ts", note: "The backend. Keeps the sign-in cookie first-party." },
        { path: "/ingest/* → PostHog", kind: "rewrite", file: "next.config.ts", note: "Analytics and session replay, past ad-blockers." },
      ],
    },
    {
      path: "API (backend/, oolo.cloud)",
      kind: "group",
      note: "Express + MongoDB Atlas. Routers are mounted in backend/src/app.js.",
      children: [
        {
          path: "/api/auth",
          kind: "api",
          file: "backend/src/routes/auth.js",
          note: "Sign-in.",
          children: [
            api("POST", "/api/auth/google", "Sign in with a Google token; starts a session cookie."),
            api("GET", "/api/auth/me", "Who is signed in.", "signed-in"),
            api("POST", "/api/auth/logout", "End the session."),
          ],
        },
        {
          path: "/api/me",
          kind: "api",
          file: "backend/src/routes/me.js",
          note: "Your own account.",
          access: "signed-in",
          children: [api("GET", "/api/me/profile", "Your profile.", "signed-in"), api("PUT", "/api/me/profile", "Save profile changes.", "signed-in")],
        },
        { path: "/api/health", kind: "api", file: "backend/src/app.js", note: "Server status.", children: [api("GET", "/api/health", "Whether the server and its database are up.")] },
        { path: "/api/events", kind: "api", file: "backend/src/routes/events.js", note: "Game telemetry.", children: [api("POST", "/api/events", "Level starts, wins and quits (sendBeacon). Rate-limited.")] },
        { path: "/api/leaderboard", kind: "api", file: "backend/src/routes/leaderboard.js", note: "Leaderboards.", children: [api("GET", "/api/leaderboard", "Top players and streaks.")] },
        { path: "/api/players", kind: "api", file: "backend/src/routes/players.js", note: "Public profiles.", children: [api("GET", "/api/players/:id", "One player's public profile."), api("PUT", "/api/players/:id/hidden", "Hide a player from the leaderboards.", "admin")] },
        {
          path: "/api/ratings",
          kind: "api",
          file: "backend/src/routes/ratings.js",
          note: "Game star ratings.",
          children: [api("GET", "/api/ratings", "Average ratings (and yours)."), api("PUT", "/api/ratings/:game", "Rate a game.", "signed-in")],
        },
        {
          path: "/api/home-layout",
          kind: "group",
          file: "backend/src/routes/home-layout.js",
          note: "The home page's categories and their games.",
          children: [
            api("GET", "/api/home-layout", "Categories and games, in order."),
            api("PUT", "/api/home-layout", "Set them.", "admin"),
            api("DELETE", "/api/home-layout", "Back to the ones in the code.", "admin"),
          ],
        },
        {
          path: "/api/feedback",
          kind: "api",
          file: "backend/src/routes/feedback.js",
          note: "The feedback page.",
          children: [
            api("GET", "/api/feedback", "Approved messages and replies."),
            api("POST", "/api/feedback", "Send a message."),
            api("GET", "/api/feedback/admin", "Every message, with the sender's email.", "admin"),
            api("PATCH", "/api/feedback/admin/:id", "Approve or reply.", "admin"),
            api("DELETE", "/api/feedback/admin/:id", "Delete a message.", "admin"),
          ],
        },
        {
          path: "/api/rooms",
          kind: "api",
          file: "backend/src/routes/rooms.js",
          note: "Games with friends. The games themselves run over a live connection (/api/live).",
          children: [api("POST", "/api/rooms/ticket", "A two-minute pass for the live connection.")],
        },
        {
          path: "/api/bench",
          kind: "api",
          file: "backend/src/routes/bench.js",
          note: "Mind Meter scores.",
          children: [api("GET", "/api/bench", "Score spread and top ten per brain test."), api("POST", "/api/bench", "Save a result.")],
        },
        {
          path: "/api/admin",
          kind: "api",
          file: "backend/src/routes/admin.js",
          access: "admin",
          note: "Data for this dashboard.",
          children: [
            api("GET", "/api/admin/me", "Is this user an admin.", "admin"),
            api("GET", "/api/admin/overview", "Overview numbers and charts.", "admin"),
            api("GET", "/api/admin/games", "Every game's numbers.", "admin"),
            api("GET", "/api/admin/games/:slug", "One game.", "admin"),
            api("GET", "/api/admin/games/:slug/levels/:level", "One level.", "admin"),
            api("GET", "/api/admin/players", "Players.", "admin"),
            api("GET", "/api/admin/players/:id", "One player.", "admin"),
            api("GET", "/api/admin/live", "Playing right now.", "admin"),
            api("GET", "/api/admin/health", "Database checks.", "admin"),
          ],
        },
      ],
    },
  ],
};

/** How people and data move through the site, as a Mermaid flowchart. Written to docs/site-flow.mmd. */
export const SITE_FLOW = `flowchart TD
  player([Player])
  crawler([Search engine])
  admin([Admin])

  subgraph site["Next.js site · oolo.live"]
    home["/<br/>Home"]
    games["/games<br/>All games"]
    guide["/game/[slug]<br/>Guide page"]
    play["/game/[slug]/play<br/>The game"]
    board["/leaderboard"]
    playerPage["/player/[id]<br/>Public profile"]
    profile["/profile<br/>Your profile"]
    feedback["/feedback"]
    dev["/developer<br/>Dashboard"]
    seo["sitemap.xml · robots.txt<br/>llms.txt · share images"]
  end

  subgraph gamecode["Game code"]
    react["React games<br/>src/games/[slug]/"]
    framed["Standalone games<br/>public/[slug]/index.html"]
  end

  subgraph backend["Express API · oolo.cloud"]
    apiNode["/api/*<br/>auth · me · events · leaderboard<br/>players · ratings · home-layout · feedback · bench · admin"]
    db[("MongoDB Atlas")]
  end

  google["Google sign-in"]
  posthog["PostHog<br/>via /ingest"]

  player --> home
  crawler --> seo
  seo --> guide
  admin --> dev
  home --> games
  home --> guide
  home --> board
  home --> profile
  home --> feedback
  games --> guide
  guide -->|Play| play
  board --> playerPage
  play -->|${REACT_GAMES.length} games| react
  play -->|"the rest, in a frame"| framed

  home -.->|sign in| google
  google -.->|token| apiNode
  play -->|"progress, events, scores"| apiNode
  board --> apiNode
  playerPage --> apiNode
  profile --> apiNode
  feedback --> apiNode
  dev -->|"/api/admin"| apiNode
  apiNode --> db
  play -.-> posthog
`;

// ---- Text form, for the README and the copy button -----------------------------------------------------------------

const BADGE: Partial<Record<NodeKind, string>> = { redirect: "redirect", rewrite: "rewrite", static: "static", file: "generated", hash: "view" };

function line(n: SiteNode): string {
  const tags = [n.access, n.indexed ? "indexed" : undefined, BADGE[n.kind]].filter(Boolean).join(", ");
  return `${n.method ? `${n.method} ` : ""}${n.path}${tags ? ` [${tags}]` : ""}  ${n.note}`;
}

/** The tree drawn with box characters. Folded lists show only how long they are. */
export function treeText(root: SiteNode = SITE_TREE): string {
  const out = [`${root.path}  ${root.note}`];
  const walk = (nodes: SiteNode[], prefix: string) => {
    nodes.forEach((n, i) => {
      const last = i === nodes.length - 1;
      out.push(`${prefix}${last ? "└── " : "├── "}${n.folded ? `${n.path}  ${n.note}` : line(n)}`);
      if (n.children && !n.folded) walk(n.children, prefix + (last ? "    " : "│   "));
    });
  };
  walk(root.children ?? [], "");
  return out.join("\n");
}

/** Every node, depth first. */
export function allNodes(root: SiteNode = SITE_TREE): SiteNode[] {
  return [root, ...(root.children ?? []).flatMap((c) => allNodes(c))];
}
