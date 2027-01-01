import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

const set = (title: string, level: string, icon: string, color: string, text: string) => ({ icon, color, title, players: `${level}, 50 levels`, text });

/** Names and effects are those of MEET in public/trickle/app.js. */
export const trickle: RichGuide = {
  art: "/trickle/guide-art.svg",
  hero: ["#b04a30", "#3c1a3b"],
  screen: "#d07a58",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    set("Shore", "Easy", "drop", "#0f766e", "Learn to dig, one trick at a time."),
    set("Dune", "Medium", "wind", "#c2410c", "Paths cross, so mind the order."),
    set("Canyon", "Hard", "mountain", "#b04a30", "Dynamite, boulders and less digging."),
    set("Moonlight", "Very hard", "moon", "#6c5cd0", "Coal, sliding doors and tall silos."),
    set("Ember", "Elite", "flame", "#c0362c", "Everything at once. The first level of every set is open from the start."),
  ],
  stepIcons: ["tap", "art:Jar", "star", "undo", "bulb", "keys"],
  featureIcons: ["layers", "art:Dynamite", "repeat", "undo", "eye", "phone", "lock"],
  tipIcons: ["art:Jar", "arrow", "mountain", "link", "art:Urchin", "art:Coal"],
  guideLabel: "How to dig",
  world: {
    label: "Tools and traps",
    title: "The 18 tools and traps",
    text: "Each one is explained the first time it turns up in a level.",
    groups: [
      { name: "Walls and slides", color: "#6d7b7c", items: [{ art: "Stone", name: "Stone", note: "Go around it" }, { art: "Plank", name: "Plank", note: "Marbles roll along" }, { art: "Bouncer", name: "Bouncer", note: "Flings them away" }] },
      { name: "Gates and doors", color: "#c98d0c", items: [{ art: "Gate", name: "Key and gate", note: "Roll over the key" }, { art: "Latch", name: "Latch", note: "Tap to pull" }, { art: "Door", name: "Sliding door", note: "Opens by itself" }] },
      { name: "Magic rings", color: "#9b51e0", items: [{ art: "Dye", name: "Dye ring", note: "Changes the color" }, { art: "Twin", name: "Twin ring", note: "One becomes two" }, { art: "Portal", name: "Portal", note: "In here, out there" }] },
      { name: "Movers", color: "#2387ea", items: [{ art: "Fan", name: "Fan", note: "Sand blocks it" }, { art: "Belt", name: "Belt", note: "One way only" }, { art: "Wheel", name: "Paddle wheel", note: "Throws marbles" }] },
      { name: "Handle with care", color: "#d6303c", items: [{ art: "Urchin", name: "Sea urchin", note: "Pops marbles" }, { art: "Coal", name: "Coal", note: "Spoils a jar" }, { art: "Dynamite", name: "Dynamite", note: "Blows sand open" }] },
      { name: "Special cases", color: "#2a8f4e", items: [{ art: "Pearl", name: "Pearls", note: "Take a color" }, { art: "Boulder", name: "Boulder", note: "Drops when dug out" }, { art: "Limit", name: "Limited digging", note: "Only so much sand" }] },
    ],
  },
};
