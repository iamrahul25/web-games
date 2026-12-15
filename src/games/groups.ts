import { LIVE_GAMES, type GameEntry } from "./registry";

/** Each game is listed once, in the first group whose tags it carries; the last group takes the rest. */
const GROUPS: { heading: string; text: string; tags?: string[] }[] = [
  { heading: "Arcade and action games", text: "Quick reactions, high scores and one more try.", tags: ["Arcade"] },
  { heading: "Physics puzzle games", text: "Dig, draw and pour, then let gravity do the rest.", tags: ["Physics"] },
  { heading: "Word, number and sorting puzzles", text: "Maths brain teasers, word finding, merging and sorting.", tags: ["Numbers", "Math", "Words", "Sorting", "Match 3"] },
  { heading: "Logic puzzle games", text: "No guessing: work out the one answer that fits.", tags: ["Logic"] },
  { heading: "Relaxing and observation games", text: "Slow down, look closely and unwind.", tags: ["Relaxing", "Observation", "Cute"] },
  { heading: "More brain games", text: "Puzzles and tests that are a category of their own." },
];

/** Every live game under its heading, for the All games page and the home page's questions. */
export function groupedGames() {
  let left: GameEntry[] = LIVE_GAMES;
  return GROUPS.map((group) => {
    const games = group.tags ? left.filter((g) => g.tags.some((t) => group.tags!.includes(t))) : left;
    left = left.filter((g) => !games.includes(g));
    return { ...group, games };
  }).filter((g) => g.games.length > 0);
}
