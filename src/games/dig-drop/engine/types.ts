import type { BallColor } from "./constants";

export type Point = [number, number];

export type RockShape =
  | { kind: "circle"; x: number; y: number; r: number }
  | { kind: "poly"; points: Point[] };

export interface PocketDef {
  x: number;
  y: number;
  color: BallColor;
  count: number;
}

export interface LevelDef {
  id: number;
  name: string;
  difficulty: "Very Easy" | "Easy" | "Medium" | "Hard" | "Very Hard" | "Insane" | "Master";
  tip: string;
  /** Jar colours from left to right. Positions come from jarSlots(). */
  jars: BallColor[];
  pockets: PocketDef[];
  rocks?: RockShape[];
  /** Tunnels that are already dug when the level starts. */
  tunnels?: Point[][];
  /** A known solution: strokes dug in order, waiting for balls to settle between them. */
  solution: Point[][];
  /** Dig budget = solution cost x slack. Lower = harder. */
  slack: number;
}

export interface Ball {
  id: number;
  color: BallColor;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Steps since last terrain contact. */
  air: number;
  /** -1 while free, otherwise the jar index it fell into. */
  jar: number;
  /** Slot inside the jar (for stacking) and animation progress 0..1. */
  slot: number;
  t: number;
  fromX: number;
  fromY: number;
}

export interface Jar {
  x: number;
  color: BallColor;
  expected: number;
  balls: Ball[];
  /** Time of last capture, for wobble animation. */
  hitAt: number;
  wrong: boolean;
}

export type GameEvent =
  | { type: "dig"; x: number; y: number; amount: number }
  | { type: "capture"; jar: number; color: BallColor; correct: boolean; combo: number }
  | { type: "jarFull"; jar: number }
  | { type: "won"; stars: number }
  | { type: "lost"; reason: "wrongJar" | "outOfSand" };
