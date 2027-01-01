import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The drawings are those of public/handset/js/art.js. */
export const handset: RichGuide = {
  art: "/handset/guide-art.svg",
  hero: ["#c2361f", "#4a1430"],
  screen: "#8fc26b",
  players: { min: 1, max: 4, faces: ["Coral", "Sun", "Rose", "Sky"] },
  types: [
    { name: "Sports", href: categoryPath("racing-and-sports-games") },
    { name: "With friends", href: categoryPath("two-player-games") },
  ],
  modes: [
    { icon: "phone", color: "#c2410c", title: "Phone as controller", players: "Big screen + phone", text: "Open the game on a computer or TV, scan the code, and your phone becomes the bat, the sword or the wheel." },
    { icon: "friends", color: "#c2255c", title: "Play together", players: "Up to 4 at a time", text: "Everyone scans the same code. Play as a team or against each other, with bots in the empty seats." },
    { icon: "bot", color: "#7c3aed", title: "Play alone", players: "66 levels", text: "Climb the ladders in Fruit slice, Gully cricket and Baguette duel, with up to three stars for each level." },
    { icon: "mouse", color: "#0f766e", title: "Without a phone", players: "Mouse or touch", text: "Every game also works with a mouse, and on a phone or tablet alone by touch." },
  ],
  stepIcons: ["qr", "phone", "games", "tilt", "target", "mouse"],
  featureIcons: ["art:Cricket", "qr", "friends", "star", "art:Rally", "art:Fishing", "phone"],
  tipIcons: ["clock", "art:Duel", "art:Fishing", "art:Rally", "art:Fruit", "art:Bowling"],
  guideLabel: "Set-up",
  world: {
    label: "The 10 games",
    title: "The ten games, and what your phone becomes",
    text: "You do with the phone what you would do with the real thing. Hold on to it in every game.",
    groups: [
      { name: "On the ball", color: "#1b86b5", items: [{ art: "Hockey", name: "Air hockey", note: "A mallet" }, { art: "Tennis", name: "Table tennis", note: "A bat" }, { art: "Cricket", name: "Gully cricket", note: "A cricket bat" }, { art: "Bowling", name: "Ten-pin bowling", note: "A bowling ball" }] },
      { name: "Aim and swing", color: "#e8442a", items: [{ art: "Duel", name: "Baguette duel", note: "A sword" }, { art: "Fruit", name: "Fruit slice", note: "A knife" }, { art: "Corks", name: "Cork shot", note: "A cork gun" }] },
      { name: "Turn and tilt", color: "#1d8a72", items: [{ art: "Rally", name: "Carpet rally", note: "A steering wheel" }, { art: "Maze", name: "Tilt maze", note: "A tray" }, { art: "Fishing", name: "Landline fishing", note: "A fishing rod" }] },
    ],
  },
};
