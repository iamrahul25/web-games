// World is measured in "world units"; the renderer scales it to the screen.
export const WORLD_W = 360;
export const WORLD_H = 640;
/** Top of the jar shelf. Sand lives above it, jars below it. */
export const FLOOR_Y = 540;

/** Terrain grid resolution (world units per cell). */
export const CELL = 2;
export const GRID_W = WORLD_W / CELL;
export const GRID_H = WORLD_H / CELL;

export const BALL_R = 5.5;
export const DIG_R = 13;

export const JAR_MOUTH_HALF = 26;
export const JAR_BODY_H = 84;

export const GRAVITY = 900;
export const STEP = 1 / 120;
export const MAX_SPEED = 340;

export const Cell = {
  Empty: 0,
  Sand: 1,
  Rock: 2,
  Bedrock: 3,
} as const;
export type Cell = (typeof Cell)[keyof typeof Cell];

export type BallColor = "red" | "yellow" | "green" | "blue" | "purple" | "orange";

export const BALL_COLORS: Record<BallColor, { base: string; light: string; dark: string; label: string }> = {
  red: { base: "#ef4444", light: "#fca5a5", dark: "#991b1b", label: "Red" },
  yellow: { base: "#facc15", light: "#fef08a", dark: "#a16207", label: "Yellow" },
  green: { base: "#22c55e", light: "#86efac", dark: "#166534", label: "Green" },
  blue: { base: "#3b82f6", light: "#93c5fd", dark: "#1e3a8a", label: "Blue" },
  purple: { base: "#a855f7", light: "#d8b4fe", dark: "#581c87", label: "Purple" },
  orange: { base: "#f97316", light: "#fdba74", dark: "#9a3412", label: "Orange" },
};

/** Standard jar centre positions for a given jar count. */
export function jarSlots(count: number): number[] {
  switch (count) {
    case 1:
      return [180];
    case 2:
      return [110, 250];
    case 3:
      return [70, 180, 290];
    default:
      return [54, 138, 222, 306];
  }
}
