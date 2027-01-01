import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Boards are those of public/snakes-and-ladders. */
export const snakesAndLadders: RichGuide = {
  art: "/snakes-and-ladders/guide-art.svg",
  hero: ["#2a9a62", "#12382a"],
  screen: "#c7e9da",
  players: { min: 1, max: 4 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "target", color: "#c2410c", title: "Exact roll", players: "Nail-biter", text: "Stop exactly on 100. If you roll too much, you stay where you are." },
    { icon: "undo", color: "#1072ed", title: "Bounce back", players: "Keeps moving", text: "Walk to 100 and take the extra steps back." },
    { icon: "friends", color: "#15803d", title: "People and bots", players: "Up to five players", text: "One to four people on one device, with one to four bots." },
  ],
  stepIcons: ["art:Meadow", "dice", "art:Ladder", "art:Snake", "art:Six", "trophy"],
  featureIcons: ["friends", "art:Jungle", "art:Ladder", "undo", "art:Six", "star", "bolt", "save"],
  tipIcons: ["art:Volcano", "undo", "keys", "bolt"],
  guideLabel: "Set up a good game",
  world: {
    label: "Boards",
    title: "Three boards",
    text: "Each has its own snakes and ladders, and keeps its own stars.",
    groups: [
      { name: "Boards", color: "#15803d", items: [{ art: "Meadow", name: "Meadow", note: "Easy" }, { art: "Jungle", name: "Jungle", note: "Normal" }, { art: "Volcano", name: "Volcano", note: "Tricky" }] },
      { name: "On the way", color: "#c2410c", items: [{ art: "Ladder", name: "Ladder", note: "Up you go" }, { art: "Snake", name: "Snake", note: "Down you slide" }, { art: "Six", name: "A six", note: "Roll again" }] },
    ],
  },
};
