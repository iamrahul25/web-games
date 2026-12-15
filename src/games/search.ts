/**
 * The site's game search. Every word has to match something about a game: its name, tags, tagline, description or the
 * extra words below. Games whose name or tags match come first. Only when nothing matches are typing mistakes allowed.
 */
import { LIVE_GAMES, type GameEntry } from "./registry";

/** Words people add that don't narrow anything down: "free snake games online" means "snake". */
const FILLER = new Set("a an and the of to for in on with my me i free online play playing game fun best new top browser web level oolo".split(" "));

/** Other spellings of the same word. */
const SAME: Record<string, string> = { color: "colour", colored: "coloured", maths: "math", mathematics: "math", jigsaw: "picture" };

/** Words players use that a game's own texts don't have. */
const EXTRA: Record<string, string> = {
  broadside: "battleship warship ship war board two player",
  "mind-meter": "reflex speed",
  "coil-clash": "worm io",
  "snake-fill": "worm retro",
  "knife-toss": "throw throwing target",
  "stack-tower": "block building",
  "helix-drop": "jump bounce",
  "fickle-floor": "platform jump trap",
  "crowd-surge": "run running race",
  "rink-rush": "sport",
  "brick-breach": "breakout block",
  tiltwood: "maze ball balance",
  twofold: "2048",
  trail: "maze",
  "picto-sums": "number fruit",
  "double-take": "find hidden",
  stardrop: "fruit vegetable",
  "critter-crate": "animal",
};

/** Lowercase words without accents, punctuation or a plural "s". */
function words(text: string): string[] {
  return (text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().match(/[a-z0-9]+/g) ?? []).map((w) => {
    const same = SAME[w] ?? w;
    return same.length > 3 && same.endsWith("s") && !same.endsWith("ss") ? same.slice(0, -1) : same;
  });
}

interface Field {
  words: string[];
  score: number;
  /** Letters needed before a word also matches its beginning ("sna" for snake). Long texts need more, or anything fits. */
  prefix: number;
}

const INDEX = LIVE_GAMES.map((game) => ({
  game,
  name: words(game.title).join(""),
  fields: [
    { words: words(game.title), score: 100, prefix: 1 },
    { words: words(game.tags.join(" ")), score: 60, prefix: 2 },
    { words: words(EXTRA[game.slug] ?? ""), score: 45, prefix: 3 },
    { words: words(game.tagline), score: 35, prefix: 4 },
    { words: words(game.description), score: 12, prefix: 4 },
  ] satisfies Field[],
}));

/** Whether two words are within `max` typing mistakes: a wrong, missing, extra or swapped letter. */
function close(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length] <= max;
}

function wordScore(word: string, fields: Field[], typos: boolean): number {
  let best = 0;
  for (const f of fields) {
    if (f.score <= best) continue;
    if (f.words.includes(word)) best = f.score;
    else if (word.length >= f.prefix && f.words.some((w) => w.startsWith(word))) best = Math.max(best, f.score * 0.8);
    // Descriptions are too long to guess in.
    else if (typos && word.length >= 4 && f.score > 12 && f.words.some((w) => w.length >= 4 && close(word, w, word.length >= 8 ? 2 : 1))) best = Math.max(best, f.score * 0.5);
  }
  return best;
}

/** Live games that match, best first. A search of only filler words ("free games") gives every game. */
export function searchGames(query: string): GameEntry[] {
  const typed = words(query);
  const wanted = typed.filter((w) => !FILLER.has(w));
  if (!wanted.length) return typed.length ? LIVE_GAMES : [];
  // "knifetoss" and "dig drop" both find their game by its whole name.
  const joined = wanted.join("");

  const find = (typos: boolean) =>
    INDEX.map(({ game, name, fields }) => {
      const scores = wanted.map((w) => wordScore(w, fields, typos));
      const named = joined.length >= 3 && name.startsWith(joined) ? 200 : 0;
      const score = scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      return { game, score: score + named };
    })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.game);

  const exact = find(false);
  return exact.length ? exact : find(true);
}
