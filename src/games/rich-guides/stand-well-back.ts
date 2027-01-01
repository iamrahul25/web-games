import type { RichGuide } from "./types";

/** Names and recipes are those of public/stand-well-back/js/shells.js and data.js. */
export const standWellBack: RichGuide = {
  art: "/stand-well-back/guide-art.svg",
  hero: ["#8a2433", "#171b47"],
  screen: "#1a2152",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
  ],
  modes: [
    { icon: "flame", color: "#c2410c", title: "Put on a show", players: "4 venues", text: "Pack stars, launch shells and fill the quay. Harbor is open from the start, the other venues open with your rank." },
    { icon: "globe", color: "#1072ed", title: "Tonight's show", players: "New every day", text: "The same table for everyone. Pick your kits and see how big a crowd you draw." },
    { icon: "camera", color: "#7c3aed", title: "Keep the pictures", players: "Album and photos", text: "Collect all 24 fireworks, and keep up to twelve long-exposure photos of your finales." },
  ],
  stepIcons: ["rocket", "keys", "star", "art:Chrysanthemum", "players", "wrench"],
  featureIcons: ["art:Rainbow", "wrench", "art:Harbor", "trophy", "globe", "camera", "ball"],
  tipIcons: ["ball", "star", "bolt", "arrow", "players", "bomb"],
  guideLabel: "Pack or launch",
  world: {
    label: "Fireworks",
    title: "13 of the 24 fireworks, and the four venues",
    text: "A shell holds five stars. Which ones you pack decides what goes up, a bit like a poker hand.",
    groups: [
      { name: "Quick shells", color: "#1072ed", items: [{ art: "Squib", name: "Squib", note: "One star" }, { art: "Posy", name: "Posy", note: "Two colors" }, { art: "Twin-Comet", name: "Twin Comet", note: "Two of a color" }, { art: "Bouquet", name: "Bouquet", note: "Three colors" }] },
      { name: "Worth packing for", color: "#b7791f", items: [{ art: "Chrysanthemum", name: "Chrysanthemum", note: "Three of a color" }, { art: "Palm-Tree", name: "Palm Tree", note: "Four of a color" }, { art: "Royal-Peony", name: "Royal Peony", note: "Three and two" }] },
      { name: "Five stars that pay", color: "#c2255c", items: [{ art: "Rainbow", name: "Rainbow", note: "All five colors" }, { art: "Sweetheart", name: "Sweetheart", note: "Five red" }, { art: "Brocade-Crown", name: "Brocade Crown", note: "Five gold" }] },
      { name: "More fives", color: "#0f8a84", items: [{ art: "Lucky-Clover", name: "Lucky Clover", note: "Five green" }, { art: "Blue-Moon", name: "Blue Moon", note: "Five blue" }, { art: "Snowflake", name: "Snowflake", note: "Five white" }] },
      { name: "Venues", color: "#7c3aed", items: [{ art: "Harbor", name: "Harbor", note: "No house rules" }, { art: "Winter-Fair", name: "Winter Fair", note: "Slower ball" }, { art: "Carnival", name: "Carnival", note: "Faster barrages" }, { art: "Palace-Lake", name: "Palace Lake", note: "Double pay" }] },
    ],
  },
};
