import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Cars and arenas are those of public/bumper-cup/engine.js. */
export const bumperCup: RichGuide = {
  art: "/bumper-cup/guide-art.svg",
  hero: ["#a8324a", "#2b1638"],
  screen: "#60426a",
  players: { min: 1, max: 2 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "Racing and sports", href: categoryPath("racing-and-sports-games") },
  ],
  modes: [
    { icon: "trophy", color: "#b7791f", title: "The cup", players: "12 rivals", text: "Each a little better than the last, with three stars to earn in every match." },
    { icon: "bot", color: "#1072ed", title: "Quick match", players: "1 v 1 or 2 v 2", text: "Easy, Medium, Hard, Elite or Adaptive rivals, to three, five or seven goals." },
    { icon: "friends", color: "#15803d", title: "Two players", players: "Keyboard or gamepads", text: "Against each other on one screen." },
  ],
  stepIcons: ["keys", "arrow", "art:Firework", "bolt", "ball", "star"],
  featureIcons: ["trophy", "bot", "friends", "art:Moon-Park", "repeat", "art:Big-Marge", "camera", "art:Dodgem", "joystick"],
  tipIcons: ["ball", "shield", "fuel", "coin", "art:Copper-Canyon", "bolt"],
  guideLabel: "Score more",
  world: {
    label: "Garage",
    title: "Six cars and four arenas",
    text: "Cars only change how you look. Every one has the same speed, jump and boost. The arenas do change how you play.",
    groups: [
      { name: "Cars", color: "#c2255c", items: [{ art: "Dodgem", name: "Dodgem" }, { art: "Doorstop", name: "Doorstop" }, { art: "Jellybean", name: "Jellybean" }] },
      { name: "More cars", color: "#7c3aed", items: [{ art: "Big-Marge", name: "Big Marge" }, { art: "Hot-Plate", name: "Hot Plate" }, { art: "Firework", name: "Firework" }] },
      { name: "Arenas", color: "#1072ed", items: [{ art: "Pier-Nine", name: "Pier Nine", note: "Flat boards" }, { art: "Copper-Canyon", name: "Copper Canyon", note: "Rolls to the middle" }, { art: "Frost-Fair", name: "Frost Fair", note: "Hill, no grip" }, { art: "Moon-Park", name: "Moon Park", note: "Half the gravity" }] },
    ],
  },
};
