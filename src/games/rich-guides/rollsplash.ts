import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** What lies on the floor in public/rollsplash. */
export const rollsplash: RichGuide = {
  art: "/rollsplash/guide-art.svg",
  hero: ["#2f7d2a", "#143d22"],
  screen: "#b3f638",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "repeat", color: "#15803d", title: "Keep rolling", players: "Endless levels", text: "A new maze after every one, the same for every player. Boards grow until about level 60." },
    { icon: "trophy", color: "#b7791f", title: "Weekly cup", players: "Monday to Sunday", text: "Finish 5, 15, 30 and 60 levels in a week for coin prizes." },
    { icon: "palette", color: "#7c3aed", title: "Make it yours", players: "Balls, liquids and themes", text: "Unlock balls, liquids, plain colors and themes. They only change the look, never the game." },
  ],
  stepIcons: ["arrow", "art:Dry-tile", "art:Studs", "art:Key", "art:Bulb", "palette"],
  featureIcons: ["repeat", "grid", "palette", "art:Chest", "art:Key", "art:Bulb", "heart"],
  tipIcons: ["target", "map", "art:Studs", "undo", "art:Blaster", "bolt"],
  guideLabel: "How to fill it",
  world: {
    label: "On the floor",
    title: "Keys, studs and helpers",
    text: "Most of a maze is plain floor. These are the things to look out for.",
    groups: [
      { name: "In the maze", color: "#3f7d1e", items: [{ art: "Dry-tile", name: "Dry tile", note: "Still to paint" }, { art: "Studs", name: "Studs", note: "Catch the ball" }, { art: "Key", name: "Key", note: "Three open the room" }] },
      { name: "Helpers", color: "#b7791f", items: [{ art: "Bulb", name: "Bulb", note: "Shows the way" }, { art: "Blaster", name: "Blaster", note: "Paints up to six" }, { art: "Chest", name: "Chest", note: "Pick three of nine" }] },
    ],
  },
};
