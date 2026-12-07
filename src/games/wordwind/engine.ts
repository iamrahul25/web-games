/**
 * Wordwind rules: the grid is split into outlined regions. Each region hides one word that
 * snakes through every square of the region exactly once, moving up, down, left or right.
 * Trace each word from its first letter. On Expert levels the first letters are not marked.
 */
export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

export interface Word {
  word: string;
  /** Cells in spelling order. */
  path: number[];
}

export interface Level {
  id: number;
  name: string;
  difficulty: Difficulty;
  /** Theme shown as the clue for every word in the level. */
  theme: string;
  w: number;
  h: number;
  /** Row-major letters; "." is a blocked square. */
  grid: string;
  words: Word[];
  /** When true, the first letter of each word is not marked. */
  hiddenStart: boolean;
}

export function isAdjacent(a: number, b: number, w: number): boolean {
  return (Math.abs(a - b) === 1 && Math.floor(a / w) === Math.floor(b / w)) || Math.abs(a - b) === w;
}

export function neighbours(i: number, w: number, h: number): number[] {
  const out: number[] = [];
  const x = i % w;
  const y = Math.floor(i / w);
  if (y > 0) out.push(i - w);
  if (x < w - 1) out.push(i + 1);
  if (y < h - 1) out.push(i + w);
  if (x > 0) out.push(i - 1);
  return out;
}

/** Region (word index) per cell, -1 for blocked squares. */
export function regionMap(level: Level): Int16Array {
  const m = new Int16Array(level.w * level.h).fill(-1);
  level.words.forEach((wd, k) => wd.path.forEach((c) => (m[c] = k)));
  return m;
}

export function spell(level: Level, path: number[]): string {
  return path.map((c) => level.grid[c]).join("");
}

/** A traced path solves region k when it covers the whole region and spells its word. */
export function isCorrect(level: Level, k: number, path: number[]): boolean {
  const wd = level.words[k];
  return path.length === wd.path.length && spell(level, path) === wd.word;
}

/** Number of ways to walk through every cell of `cells` from `start` (capped). */
export function countWalks(cells: number[], start: number, w: number, h: number, cap = 50): number {
  const inR = new Set(cells);
  const seen = new Set<number>([start]);
  let n = 0;
  const rec = (c: number) => {
    if (n >= cap) return;
    if (seen.size === cells.length) {
      n++;
      return;
    }
    for (const j of neighbours(c, w, h)) {
      if (!inR.has(j) || seen.has(j)) continue;
      seen.add(j);
      rec(j);
      seen.delete(j);
    }
  };
  rec(start);
  return n;
}
