import type { RichGuide } from "./types";

/** Names are those of the boss knives in public/knife-toss/game.js and the bosses in gen.js. */
export const knifeToss: RichGuide = {
  art: "/knife-toss/guide-art.svg",
  hero: ["#6a3fa0", "#241a45"],
  screen: "#5a3f70",
  players: { min: 1, max: 1 },
  types: [
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Action", href: "/?category=action#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "target", color: "#7c3aed", title: "100 levels", players: "Easy to Expert", text: "One to three targets each, and a boss on every tenth level." },
    { icon: "repeat", color: "#c2410c", title: "Endless", players: "One log", text: "Unlimited knives and a log that turns at random. Fit in as many as you can." },
    { icon: "globe", color: "#1072ed", title: "Daily challenge", players: "New every day", text: "Five targets, the last one a boss." },
  ],
  stepIcons: ["tap", "shield", "trophy", "star", "eye", "art:Copper-Tanto", "crown", "repeat"],
  featureIcons: ["chart", "crown", "art:Sunblade", "repeat", "tap"],
  tipIcons: ["eye", "ruler", "hourglass", "star"],
  guideLabel: "Read the spin",
  world: {
    label: "Knives",
    title: "The ten boss knives",
    text: "Twelve more are sold for gems. These ten can only be won, one from each boss.",
    groups: [
      { name: "Levels 10 to 30", color: "#b7791f", items: [{ art: "Sunblade", name: "Sunblade", note: "Sunwheel" }, { art: "Honey-Kunai", name: "Honey Kunai", note: "Amber Comb" }, { art: "Icicle", name: "Icicle", note: "Frost Disc" }] },
      { name: "Levels 40 to 60", color: "#c2410c", items: [{ art: "Copper-Tanto", name: "Copper Tanto", note: "Copper Gear" }, { art: "Moonlight", name: "Moonlight", note: "Moonstone" }, { art: "Coral-Leaf", name: "Coral Leaf", note: "Coral Shell" }] },
      { name: "Levels 70 to 100", color: "#7c3aed", items: [{ art: "Jade-Dagger", name: "Jade Dagger", note: "Jade Coin" }, { art: "Ember-Fang", name: "Ember Fang", note: "Ember Core" }, { art: "Brass-Hand", name: "Brass Hand", note: "Clockwork" }, { art: "Eclipse", name: "Eclipse", note: "Eclipse" }] },
    ],
  },
};
