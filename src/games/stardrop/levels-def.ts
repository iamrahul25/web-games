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
  { id: 1, name: "First Light", difficulty: "Easy", width: 440, goal: { kind: "make", tier: 6, count: 1 }, maxSpawn: 2, seed: 11 },
  { id: 2, name: "Moonrise", difficulty: "Easy", width: 440, goal: { kind: "score", value: 900 }, maxSpawn: 3, seed: 12 },
  { id: 3, name: "Blue Marbles", difficulty: "Easy", width: 440, goal: { kind: "make", tier: 6, count: 2 }, maxSpawn: 3, seed: 13 },
  { id: 4, name: "Deep Blue", difficulty: "Easy", width: 440, goal: { kind: "make", tier: 7, count: 1 }, maxSpawn: 3, seed: 14 },
  { id: 5, name: "Stargazing", difficulty: "Easy", width: 440, goal: { kind: "score", value: 1800 }, maxSpawn: 3, seed: 15 },
  { id: 6, name: "Ice Giant", difficulty: "Medium", width: 440, goal: { kind: "make", tier: 8, count: 1 }, maxSpawn: 4, seed: 16 },
  { id: 7, name: "Twin Neptunes", difficulty: "Medium", width: 440, goal: { kind: "make", tier: 7, count: 2 }, maxSpawn: 4, seed: 17 },
  { id: 8, name: "Night Sky", difficulty: "Medium", width: 440, goal: { kind: "score", value: 3500 }, maxSpawn: 4, seed: 18 },
  { id: 9, name: "Narrow Window", difficulty: "Medium", width: 400, goal: { kind: "make", tier: 8, count: 1 }, maxSpawn: 4, seed: 19 },
  { id: 10, name: "Ringed Wonder", difficulty: "Medium", width: 450, goal: { kind: "make", tier: 9, count: 1 }, maxSpawn: 4, seed: 20 },
  { id: 11, name: "Two Worlds", difficulty: "Hard", width: 450, goal: { kind: "make", tier: 8, count: 2 }, maxSpawn: 4, seed: 21 },
  { id: 12, name: "Meteor Shower", difficulty: "Hard", width: 450, goal: { kind: "score", value: 6000 }, maxSpawn: 4, seed: 22 },
  { id: 13, name: "Slim Orbit", difficulty: "Hard", width: 425, goal: { kind: "make", tier: 9, count: 1 }, maxSpawn: 4, seed: 23 },
  { id: 14, name: "Rings and Moons", difficulty: "Hard", width: 440, goal: { kind: "make", tier: 9, count: 1 }, maxSpawn: 5, seed: 24 },
  { id: 15, name: "Constellation", difficulty: "Hard", width: 470, goal: { kind: "score", value: 7000 }, maxSpawn: 4, seed: 25 },
  { id: 16, name: "Gas Giant", difficulty: "Expert", width: 480, goal: { kind: "make", tier: 10, count: 1 }, maxSpawn: 4, seed: 26 },
  { id: 17, name: "Tight Squeeze", difficulty: "Expert", width: 405, goal: { kind: "make", tier: 9, count: 1 }, maxSpawn: 4, seed: 27 },
  { id: 18, name: "Starry Night", difficulty: "Expert", width: 480, goal: { kind: "score", value: 9000 }, maxSpawn: 4, seed: 28 },
  { id: 19, name: "King of Planets", difficulty: "Expert", width: 490, goal: { kind: "make", tier: 10, count: 1 }, maxSpawn: 5, seed: 29 },
  { id: 20, name: "Grand Finale", difficulty: "Expert", width: 470, goal: { kind: "make", tier: 10, count: 1 }, maxSpawn: 4, seed: 30 },
];
