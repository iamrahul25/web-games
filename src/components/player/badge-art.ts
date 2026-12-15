/** Drawings for the profile page: filled 24x24 icons, the badge seal, and each badge's colour and icon. */
import { FLAME, TROPHY } from "@/components/home/parts";

export const ART = {
  trophy: TROPHY,
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  ring: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zm0 5a4 4 0 1 1 0 8a4 4 0 1 1 0-8z",
  star: "M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z",
  spark: "M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z",
  heart: "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z",
  eye: "M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 3.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7z",
  target: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zm0 4a6 6 0 1 1 0 12a6 6 0 1 1 0-12zm0 3a3 3 0 1 0 0 6a3 3 0 1 0 0-6z",
  diamond: "M12 2l9 10-9 10-9-10z",
  clock: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zm-1 5h2v5.4l3.6 2.1-1 1.7L11 13.6z",
  flag: "M5 3h2v18H5zM8 4h11l-3 4.5L19 13H8z",
  moon: "M14 2a10 10 0 1 0 8 15A8 8 0 0 1 14 2z",
  crown: "M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z",
  check: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zm-1.2 13.6L6.4 11.2l1.6-1.6 2.8 2.8 5.2-5.2 1.6 1.6z",
};

export const SEAL =
  "M28.6 4.2Q32.0 2.0 35.4 4.2Q38.9 6.4 42.9 6.2Q47.0 6.0 48.9 9.6Q50.7 13.3 54.4 15.1Q58.0 17.0 57.8 21.1Q57.6 25.1 59.8 28.6Q62.0 32.0 59.8 35.4Q57.6 38.9 57.8 42.9Q58.0 47.0 54.4 48.9Q50.7 50.7 48.9 54.4Q47.0 58.0 42.9 57.8Q38.9 57.6 35.4 59.8Q32.0 62.0 28.6 59.8Q25.1 57.6 21.1 57.8Q17.0 58.0 15.1 54.4Q13.3 50.7 9.6 48.9Q6.0 47.0 6.2 42.9Q6.4 38.9 4.2 35.4Q2.0 32.0 4.2 28.6Q6.4 25.1 6.2 21.1Q6.0 17.0 9.6 15.1Q13.3 13.3 15.1 9.6Q17.0 6.0 21.1 6.2Q25.1 6.4 28.6 4.2Z";

/** By badge id (src/lib/player/badges.ts): [mood colour class from home.css, icon]. */
export const BADGE_ART: Record<string, [string, string]> = {
  "first-clear": ["md1", ART.flag],
  flawless: ["md5", ART.star],
  explorer: ["md3", ART.diamond],
  "streak-3": ["md2", FLAME],
  "levels-10": ["md1", ART.bolt],
  comeback: ["md6", ART.heart],
  "night-owl": ["md6", ART.moon],
  "early-bird": ["md6", ART.spark],
  "stars-25": ["md5", ART.star],
  "levels-50": ["md1", ART.grid],
  "stars-100": ["md5", ART.star],
  "streak-7": ["md2", FLAME],
  adventurer: ["md3", ART.diamond],
  finisher: ["md1", ART.check],
  solo: ["md6", ART.eye],
  marathon: ["md4", ART.clock],
  "streak-14": ["md2", FLAME],
  "levels-150": ["md1", ART.grid],
  "stars-500": ["md5", ART.star],
  "streak-30": ["md2", FLAME],
  perfectionist: ["md5", ART.ring],
  globetrotter: ["md3", ART.diamond],
  "triple-crown": ["md1", ART.crown],
  "levels-400": ["md6", ART.target],
};
