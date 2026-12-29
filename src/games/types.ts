/** What a game's file in src/games/entries/ holds. How to add a game: docs/adding-a-game.md. */

/** `game`: what the lists, cards and the search need. The browser gets this for every game, so long texts go below. */
export interface GameEntry {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  /** "draft": only on your computer (npm run dev), until `npm run publish:game -- <slug>` makes it live. "soon": a card without a game. */
  status: "live" | "draft" | "soon";
  /** Tailwind gradient classes for the card. */
  accent: string;
  /** Left out for a game without levels. */
  levels?: number;
  /**
   * Where the game's save keeps its best score, for a game without levels and for one that also has an endless run: "best",
   * or "stats.*.score", where * stands for each of them and the highest counts.
   */
  best?: string;
  /** Made for a screen on its side. On a phone or tablet held upright its frame is turned, so the player only has to turn the device. */
  sideways?: true;
  /** What the best score of a game without levels is, when it isn't points. */
  counts?: { unit: string; text: string };
  /** Has neither levels nor a score that counts. */
  noScore?: true;
  /** A React app under src/games/<slug>/ with a play page of its own. The other games are framed from public/. */
  react?: true;
  /** The save counts its levels from 0. */
  zeroBased?: true;
  /** The localStorage key of the save, when it isn't the usual one (saves.ts). */
  saveKey?: string;
}

/** `page`: what the guide at /game/<slug> and the game itself at /game/<slug>/play need. */
export interface GamePage {
  /** Screen-reader heading of the play page. */
  heading: string;
  /** Title of the guide page (the site name is added to it). */
  title: string;
  description: string;
  /** One line for search snippets and share cards. */
  short: string;
  /** Plain description for structured data. */
  summary: string;
  genre: string[];
  keywords: string[];
  howTo: string[];
  faq: { q: string; a: string }[];
  /** The Open Graph share card. */
  share: { alt: string; title: string; subtitle: string; badge?: string };
}

/**
 * `seo`: long-form, crawlable content shown on the guide page (and mirrored in its structured data).
 * Keep it factual: describe only what the game really does.
 */
export interface GameSeo {
  /** What kind of game this is, in a few words, e.g. "logic puzzle". Used in headings and structured data. */
  kind: string;
  /** Two or three short paragraphs that go beyond the meta description. */
  intro: string[];
  features: string[];
  tips: string[];
  /** Extra questions, added after the page's own FAQ. */
  faq: { q: string; a: string }[];
}

/** `guide`: the article section of the guide page, one angle that is specific to that game, under its own heading. */
export interface GameGuide {
  heading: string;
  paragraphs: string[];
}

export interface GameFile {
  added: number;
  game: GameEntry;
  page?: GamePage;
  seo?: GameSeo;
  guide?: GameGuide;
  search?: string;
  /**
   * Friends can join a room and play it together, each on their own device (docs/multiplayer.md). It puts the game in the home
   * page's Online category. `rules`: the files in public/<slug>/ that the server runs as well, if there are any.
   * `npm run gen:games` copies them to the backend.
   */
  online?: { rules: string[] };
  bestMax?: number;
  periodBest?: number;
}
