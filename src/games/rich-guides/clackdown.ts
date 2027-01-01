import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Chapters and kinds of items are those of public/clackdown. */
export const clackdown: RichGuide = {
  art: "/clackdown/guide-art.svg",
  hero: ["#c2611a", "#2a1a1c"],
  screen: "#f9aa37",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Levels", players: "30 in five chapters", text: "96% accuracy at the speed a level asks for earns all three stars." },
    { icon: "clock", color: "#c2410c", title: "Rush and Crush", players: "60 seconds, or until the press wins", text: "Smash as many words as you can." },
    { icon: "sparkle", color: "#b7791f", title: "Daily words", players: "25 words", text: "The same for everybody, with a streak." },
    { icon: "leaf", color: "#15803d", title: "Zen and Tune", players: "No pressure", text: "Slow sentences without a score, or practice for the keys you miss." },
  ],
  stepIcons: ["keys", "bulb", "phone", "flame", "shield", "coin"],
  featureIcons: ["map", "shield", "clock", "sparkle", "leaf", "art:Keyboards", "trophy", "phone"],
  tipIcons: ["target", "eye", "hourglass", "coin", "art:Keyboards", "search"],
  guideLabel: "Type cleaner",
  world: {
    label: "Chapters",
    title: "Five chapters and six kinds of items",
    text: "Coins from every run buy new looks and sounds: 57 items in all.",
    groups: [
      { name: "Chapters", color: "#c2410c", items: [{ art: "Warm-Up", name: "Warm Up" }, { art: "Showtime", name: "Showtime" }, { art: "Wrong-Way-Up", name: "Wrong Way Up" }, { art: "After-Dark", name: "After Dark" }, { art: "Meltdown", name: "Meltdown" }] },
      { name: "In the shop", color: "#1072ed", items: [{ art: "Keyboards", name: "Keyboards", note: "What you hit" }, { art: "Worlds", name: "Worlds", note: "Where it happens" }, { art: "Switches", name: "Switches", note: "How it clacks" }] },
      { name: "And for the words", color: "#7c3aed", items: [{ art: "Strikes", name: "Strikes", note: "How letters fly" }, { art: "Finishers", name: "Finishers", note: "How words end" }, { art: "Letters", name: "Letters", note: "What you break" }] },
    ],
  },
};
