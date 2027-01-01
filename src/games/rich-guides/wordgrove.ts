import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Bots and squares are those of public/wordgrove. */
export const wordgrove: RichGuide = {
  art: "/wordgrove/guide-art.svg",
  hero: ["#2a7a48", "#3a2416"],
  screen: "#266c40",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Board", href: categoryPath("board-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Levels", players: "100 levels", text: "Score targets, long words and duels, from Easy to Elite. Every 25th is a boss duel." },
    { icon: "bot", color: "#15803d", title: "Quick match", players: "Four bots", text: "A full game on a 15 by 15 board." },
  ],
  stepIcons: ["play", "mouse", "grid", "letters", "art:Triple-word", "star"],
  featureIcons: ["map", "target", "bot", "art:Double-word", "swap", "eye", "search"],
  tipIcons: ["art:Double-word", "art:Triple-letter", "layers", "swap", "hourglass"],
  guideLabel: "Score more per word",
  world: {
    label: "The grove",
    title: "Four bots and four kinds of squares",
    text: "A colored square counts once, in the turn you cover it.",
    groups: [
      { name: "Bots", color: "#15803d", items: [{ art: "Pip", name: "Pip", note: "Easy" }, { art: "Maple", name: "Maple", note: "Medium" }, { art: "Rowan", name: "Rowan", note: "Hard" }, { art: "Sage", name: "Sage", note: "Elite" }] },
      { name: "Squares", color: "#1072ed", items: [{ art: "Double-letter", name: "Double letter", note: "Light blue" }, { art: "Triple-letter", name: "Triple letter", note: "Dark blue" }, { art: "Double-word", name: "Double word", note: "Yellow" }, { art: "Triple-word", name: "Triple word", note: "Red" }] },
    ],
  },
};
