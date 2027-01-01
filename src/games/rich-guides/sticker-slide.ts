import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Chapters are those of public/sticker-slide/levels.js. */
export const stickerSlide: RichGuide = {
  art: "/sticker-slide/guide-art.svg",
  hero: ["#d8588f", "#7a2a5a"],
  screen: "#f5a0cd",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "map", color: "#c2255c", title: "Five chapters", players: "50 levels", text: "Every finished level puts a sticker in your book." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Near the best count", text: "A computer solved every level to find the best move count. Three stars also earn a hint." },
  ],
  stepIcons: ["tap", "art:Number-tile", "art:Spare-slot", "art:Frozen-tile", "art:Mystery-tile", "star"],
  featureIcons: ["map", "heart", "mouse", "art:Rail-tile", "undo", "sound"],
  tipIcons: ["grid", "art:Spare-slot", "art:Rail-tile", "eye", "bulb"],
  guideLabel: "Slide smarter",
  world: {
    label: "Sticker book",
    title: "Tiles and chapters",
    text: "Every board is a sticker cut into tiles. Some tiles have rules of their own.",
    groups: [
      { name: "Tiles", color: "#1072ed", items: [{ art: "Number-tile", name: "Number tile", note: "Find its slot" }, { art: "Spare-slot", name: "Spare slot", note: "Park here" }, { art: "Frozen-tile", name: "Frozen tile", note: "Never moves" }, { art: "Rail-tile", name: "Rail tile", note: "Along its arrows" }, { art: "Mystery-tile", name: "Mystery tile", note: "No number" }] },
      { name: "Chapters", color: "#c2255c", items: [{ art: "Cozy-Critters", name: "Cozy Critters" }, { art: "Sweet-Treats", name: "Sweet Treats" }, { art: "Garden-Party", name: "Garden Party" }, { art: "Ocean-Dreams", name: "Ocean Dreams" }, { art: "Dreamland", name: "Dreamland" }] },
    ],
  },
};
