/** Power-ups per level run (also used by the calibration bot). */
export const HAMMERS = 3;
export const SWAPS = 3;

export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

export type Goal = { kind: "make"; tier: number; count: number } | { kind: "score"; value: number };

export interface Level {
  id: number;
  name: string;
  difficulty: Difficulty;
  /** Jar width in world units (height is fixed). Narrower is harder. */
  width: number;
  goal: Goal;
  /** Largest tier that can appear as a dropped piece. */
  maxSpawn: number;
  /** Smallest tier that can appear (later levels skip the tiny veggies). Default 0. */
  minSpawn?: number;
  /** Seed for the piece sequence, so every attempt gets the same pieces. */
  seed: number;
  /** Drops allowed. Every level also gives HAMMERS hammers and SWAPS swaps. */
  drops: number;
  /** Finish within this many drops for 3 stars / 2 stars. */
  par3: number;
  par2: number;
}

/** Hand-written goals. Drop limits and pars are filled in by scripts/gen-stardrop-levels.ts. */
export const SPECS: Omit<Level, "drops" | "par3" | "par2">[] = [
  { id: 1, name: "First Sprouts", difficulty: "Easy", width: 400, goal: { kind: "make", tier: 5, count: 1 }, maxSpawn: 2, seed: 11 },
  { id: 2, name: "Little Seedlings", difficulty: "Easy", width: 400, goal: { kind: "score", value: 400 }, maxSpawn: 3, seed: 12 },
  { id: 3, name: "Tomato Twins", difficulty: "Easy", width: 400, goal: { kind: "make", tier: 6, count: 2 }, maxSpawn: 3, seed: 13 },
  { id: 4, name: "Turnip Time", difficulty: "Easy", width: 400, goal: { kind: "make", tier: 7, count: 1 }, maxSpawn: 3, seed: 14 },
  { id: 5, name: "Market Morning", difficulty: "Easy", width: 390, goal: { kind: "score", value: 1000 }, maxSpawn: 4, seed: 15 },
  { id: 6, name: "Pepper Patch", difficulty: "Medium", width: 390, goal: { kind: "make", tier: 8, count: 1 }, maxSpawn: 4, seed: 16 },
  { id: 7, name: "Turnip Twins", difficulty: "Medium", width: 390, goal: { kind: "make", tier: 7, count: 2 }, maxSpawn: 4, seed: 17 },
  { id: 8, name: "Farmers Market", difficulty: "Medium", width: 390, goal: { kind: "score", value: 2500 }, maxSpawn: 5, minSpawn: 1, seed: 18 },
  { id: 9, name: "Narrow Row", difficulty: "Medium", width: 360, goal: { kind: "make", tier: 8, count: 1 }, maxSpawn: 5, minSpawn: 1, seed: 19 },
  { id: 10, name: "Beet It", difficulty: "Medium", width: 390, goal: { kind: "make", tier: 9, count: 1 }, maxSpawn: 5, minSpawn: 1, seed: 20 },
  { id: 11, name: "Potato Party", difficulty: "Hard", width: 390, goal: { kind: "make", tier: 10, count: 1 }, maxSpawn: 6, minSpawn: 2, seed: 21 },
  { id: 12, name: "Harvest Rush", difficulty: "Hard", width: 390, goal: { kind: "score", value: 5000 }, maxSpawn: 6, minSpawn: 2, seed: 22 },
  { id: 13, name: "Slim Planter", difficulty: "Hard", width: 360, goal: { kind: "make", tier: 10, count: 1 }, maxSpawn: 6, minSpawn: 2, seed: 23 },
  { id: 14, name: "Kohlrabi Crown", difficulty: "Hard", width: 400, goal: { kind: "make", tier: 11, count: 1 }, maxSpawn: 7, minSpawn: 3, seed: 24 },
  { id: 15, name: "Double Spud", difficulty: "Hard", width: 400, goal: { kind: "make", tier: 10, count: 2 }, maxSpawn: 7, minSpawn: 3, seed: 25 },
  { id: 16, name: "Brinjal Bonanza", difficulty: "Expert", width: 440, goal: { kind: "make", tier: 12, count: 1 }, maxSpawn: 8, minSpawn: 4, seed: 26 },
  { id: 17, name: "Tight Greenhouse", difficulty: "Expert", width: 370, goal: { kind: "make", tier: 11, count: 1 }, maxSpawn: 8, minSpawn: 4, seed: 27 },
  { id: 18, name: "Lotus Pond", difficulty: "Expert", width: 460, goal: { kind: "make", tier: 13, count: 1 }, maxSpawn: 9, minSpawn: 5, seed: 28 },
  { id: 19, name: "Big Harvest", difficulty: "Expert", width: 440, goal: { kind: "score", value: 8000 }, maxSpawn: 8, minSpawn: 4, seed: 29 },
  { id: 20, name: "Broccoli Summit", difficulty: "Expert", width: 470, goal: { kind: "make", tier: 14, count: 1 }, maxSpawn: 9, minSpawn: 6, seed: 30 },
];
