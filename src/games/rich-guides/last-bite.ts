import type { RichGuide } from "./types";

/** Names, traits and arenas are those of public/last-bite/js/data.js; the monsters have the outlines from art.js. */
export const lastBite: RichGuide = {
  art: "/last-bite/guide-art.svg",
  hero: ["#a33226", "#2b1b33"],
  screen: "#c4b7ad",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Easy or Medium", players: "49 rivals", text: "Slow rivals that mostly leave you be, or ones that fight back and run when they are losing." },
    { icon: "flame", color: "#c0262d", title: "Hard or Elite", players: "49 rivals", text: "They dodge, go for your back and pick fights. Elite ones are fast, geared up and hunting you." },
    { icon: "chart", color: "#7c3aed", title: "Adaptive", players: "Follows your form", text: "Gets harder when you finish well and easier when you go out early." },
  ],
  stepIcons: ["keys", "art:Gnaw", "bolt", "target", "eye", "swap", "hourglass"],
  featureIcons: ["players", "art:Vesper", "art:Mawler", "sparkle", "arrow", "map", "chart", "art:Dozer"],
  tipIcons: ["chart", "hourglass", "swap", "home", "compass", "shield"],
  guideLabel: "How to win",
  world: {
    label: "Monsters",
    title: "The ten monsters and four arenas",
    text: "Gnaw is yours from the start. The others cost genes, and crowns open the arenas.",
    groups: [
      { name: "Start here", color: "#5c8f26", items: [{ art: "Gnaw", name: "Gnaw", note: "All-rounder" }, { art: "Skitter", name: "Skitter", note: "Quick jaws" }, { art: "Brickback", name: "Brickback", note: "Shell" }, { art: "Slurp", name: "Slurp", note: "Long tongues" }] },
      { name: "Specialists", color: "#c2410c", items: [{ art: "Mawler", name: "Mawler", note: "Big mouth" }, { art: "Dozer", name: "Dozer", note: "Wrecker" }, { art: "Thornet", name: "Thornet", note: "Spines" }] },
      { name: "Worth saving for", color: "#6c4bd0", items: [{ art: "Vesper", name: "Vesper", note: "Ghost lunge" }, { art: "Glutton", name: "Glutton", note: "Bottomless" }, { art: "Sovereign", name: "Sovereign", note: "Apex" }] },
      { name: "Arenas", color: "#1072ed", items: [{ art: "Maple-Street", name: "Maple Street", note: "Open" }, { art: "Dockside", name: "Dockside", note: "1 crown" }, { art: "Frostburg", name: "Frostburg", note: "3 crowns" }, { art: "Night-Market", name: "Night Market", note: "6 crowns" }] },
    ],
  },
};
