/** Badges: milestones the profile page shows, earned from the profile's numbers. */
import { statsOf, type Profile, type Stats } from "./profile";

export type Tier = "bronze" | "silver" | "gold" | "platinum";
export type Glyph = "spark" | "star" | "stars" | "flame" | "compass" | "trophy" | "crown" | "shield" | "moon" | "sun" | "heart" | "bolt" | "clock" | "medal";

export interface Badge {
  id: string;
  name: string;
  desc: string;
  tier: Tier;
  glyph: Glyph;
  /** [have, need] */
  progress: (s: Stats) => [number, number];
}

export const BADGES: Badge[] = [
  { id: "first-clear", name: "First Win", desc: "Clear your first level", tier: "bronze", glyph: "spark", progress: (s) => [s.clears, 1] },
  { id: "flawless", name: "Flawless", desc: "Earn 3 stars on a level", tier: "bronze", glyph: "star", progress: (s) => [s.threeStars, 1] },
  { id: "explorer", name: "Explorer", desc: "Play 5 different games", tier: "bronze", glyph: "compass", progress: (s) => [s.gamesPlayed, 5] },
  { id: "streak-3", name: "On a Roll", desc: "Play 3 days in a row", tier: "bronze", glyph: "flame", progress: (s) => [s.bestStreak, 3] },
  { id: "levels-10", name: "Warming Up", desc: "Clear 10 levels", tier: "bronze", glyph: "bolt", progress: (s) => [s.clears, 10] },
  { id: "comeback", name: "Never Give Up", desc: "Clear a level after 5 failed tries", tier: "bronze", glyph: "heart", progress: (s) => [s.counters.comebacks, 1] },
  { id: "night-owl", name: "Night Owl", desc: "Clear a level after midnight", tier: "bronze", glyph: "moon", progress: (s) => [s.counters.night, 1] },
  { id: "early-bird", name: "Early Bird", desc: "Clear a level between 5 and 7 am", tier: "bronze", glyph: "sun", progress: (s) => [s.counters.early, 1] },
  { id: "stars-25", name: "Rising Star", desc: "Collect 25 stars", tier: "bronze", glyph: "star", progress: (s) => [s.stars, 25] },
  { id: "levels-50", name: "Puzzle Pro", desc: "Clear 50 levels", tier: "silver", glyph: "medal", progress: (s) => [s.clears, 50] },
  { id: "stars-100", name: "Star Collector", desc: "Collect 100 stars", tier: "silver", glyph: "stars", progress: (s) => [s.stars, 100] },
  { id: "streak-7", name: "Week Warrior", desc: "Play 7 days in a row", tier: "silver", glyph: "flame", progress: (s) => [s.bestStreak, 7] },
  { id: "adventurer", name: "Adventurer", desc: "Play 15 different games", tier: "silver", glyph: "compass", progress: (s) => [s.gamesPlayed, 15] },
  { id: "finisher", name: "Finisher", desc: "Clear every level of a game", tier: "silver", glyph: "trophy", progress: (s) => [s.completedGames, 1] },
  { id: "solo", name: "Solo Solver", desc: "Clear 25 levels without a hint", tier: "silver", glyph: "shield", progress: (s) => [s.counters.hintFree, 25] },
  { id: "marathon", name: "Marathon", desc: "Play for 5 hours in total", tier: "silver", glyph: "clock", progress: (s) => [Math.floor(s.playMs / 60_000), 300] },
  { id: "streak-14", name: "Fortnight", desc: "Play 14 days in a row", tier: "silver", glyph: "flame", progress: (s) => [s.bestStreak, 14] },
  { id: "levels-150", name: "Puzzle Master", desc: "Clear 150 levels", tier: "gold", glyph: "medal", progress: (s) => [s.clears, 150] },
  { id: "stars-500", name: "Constellation", desc: "Collect 500 stars", tier: "gold", glyph: "stars", progress: (s) => [s.stars, 500] },
  { id: "streak-30", name: "Unstoppable", desc: "Play 30 days in a row", tier: "gold", glyph: "flame", progress: (s) => [s.bestStreak, 30] },
  { id: "perfectionist", name: "Perfectionist", desc: "3 stars on every level of a game", tier: "gold", glyph: "crown", progress: (s) => [s.perfectGames, 1] },
  { id: "globetrotter", name: "Globetrotter", desc: "Play every game on Oolo", tier: "gold", glyph: "compass", progress: (s) => [s.gamesPlayed, s.gamesTotal] },
  { id: "triple-crown", name: "Triple Crown", desc: "Clear every level of 3 games", tier: "gold", glyph: "trophy", progress: (s) => [s.completedGames, 3] },
  { id: "levels-400", name: "Legend", desc: "Clear 400 levels", tier: "platinum", glyph: "crown", progress: (s) => [s.clears, 400] },
];

/** Adds badges the profile now qualifies for. Returns the new ones. */
export function evaluateBadges(p: Profile, now = Date.now()): Badge[] {
  const stats = statsOf(p);
  const earned: Badge[] = [];
  for (const b of BADGES) {
    if (p.badges[b.id]) continue;
    const [have, need] = b.progress(stats);
    if (need > 0 && have >= need) {
      p.badges[b.id] = now;
      earned.push(b);
    }
  }
  return earned;
}
