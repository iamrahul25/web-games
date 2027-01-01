import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Rivals, animals and venues are those of public/river-rats. */
export const riverRats: RichGuide = {
  art: "/river-rats/guide-art.svg",
  hero: ["#a3402c", "#1c2c38"],
  screen: "#b4cdc0",
  players: { min: 1, max: 1 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Cards", href: "/?category=cards-games#games" },
    { name: "Strategy", href: "/?category=strategy#games" },
  ],
  modes: [
    { icon: "trophy", color: "#c2410c", title: "Tournament", players: "Six players", text: "The blinds climb every 6 hands and the top three are paid. Win one to open the next venue." },
    { icon: "coin", color: "#15803d", title: "Cash table", players: "Come and go", text: "Your chips are what you brought. Take them home whenever you like." },
    { icon: "chart", color: "#7c3aed", title: "Rivals", players: "Easy, normal or hard", text: "Winning a tournament is worth one, two or three stars at each venue." },
  ],
  stepIcons: ["art:The-Bait-Shop", "star", "swap", "trophy", "eye", "keys"],
  featureIcons: ["players", "trophy", "chart", "search", "palette", "save", "coin"],
  tipIcons: ["shield", "clock", "art:Marlow", "eye", "coin", "chart"],
  guideLabel: "Read the table",
  world: {
    label: "At the river",
    title: "Ten rivals and four venues",
    text: "Play chips only. Every rival has a habit that shows when they bluff.",
    groups: [
      { name: "Rivals", color: "#15803d", items: [{ art: "Marlow", name: "Marlow", note: "Otter" }, { art: "Dilys", name: "Dilys", note: "Frog" }, { art: "Mr-Crumb", name: "Mr Crumb", note: "Duck" }, { art: "Fenn", name: "Fenn", note: "Turtle" }, { art: "Nan", name: "Nan", note: "Rat" }] },
      { name: "More rivals", color: "#7c3aed", items: [{ art: "Tuck", name: "Tuck", note: "Beaver" }, { art: "Lady-Ash", name: "Lady Ash", note: "Heron" }, { art: "Quill", name: "Quill", note: "Hedgehog" }, { art: "Warden", name: "Warden", note: "Badger" }, { art: "Slim", name: "Slim", note: "Pike" }] },
      { name: "Venues", color: "#c2410c", items: [{ art: "The-Bait-Shop", name: "The Bait Shop", note: "500 to sit down" }, { art: "The-Houseboat", name: "The Houseboat", note: "2,500" }, { art: "The-Paddle-Steamer", name: "The Paddle Steamer", note: "10,000" }, { art: "The-Lighthouse", name: "The Lighthouse", note: "50,000" }] },
    ],
  },
};
