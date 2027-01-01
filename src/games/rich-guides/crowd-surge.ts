import type { RichGuide } from "./types";

/** Names are those of the tracks in public/crowd-surge. */
export const crowdSurge: RichGuide = {
  art: "/crowd-surge/guide-art.svg",
  hero: ["#b8481a", "#3a2050"],
  screen: "#c26426",
  players: { min: 1, max: 1 },
  types: [
    { name: "3D", href: "/?category=3d#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "art:Lagoon-Run", color: "#1072ed", title: "Run the islands", players: "Five tracks", text: "Lagoon Run first, then Coral Coast, Candy Cove, Frost Bay and Ember Isle." },
    { icon: "art:Fort", color: "#c0262d", title: "Storm the fort", players: "One at each end", text: "Beat the crowd on guard with the runners you have left." },
    { icon: "art:Steps", color: "#b7791f", title: "Climb the steps", players: "Ten multipliers", text: "Each step keeps a few runners and raises your multiplier." },
  ],
  stepIcons: ["mouse", "art:Times", "art:Saw", "art:Idle-runner", "art:Steps"],
  featureIcons: ["art:Lagoon-Run", "art:Plus", "art:Hammer", "art:Fort", "palette"],
  tipIcons: ["chart", "arrow", "art:Idle-runner", "art:Fort"],
  guideLabel: "Winning strategy",
  world: {
    label: "Gates and traps",
    title: "Gates, traps and the five tracks",
    text: "Blue gates help and red gates hurt.",
    groups: [
      { name: "Gates", color: "#2f8fe8", items: [{ art: "Plus", name: "Plus", note: "Best when small" }, { art: "Times", name: "Times", note: "Best when big" }, { art: "Minus", name: "Minus", note: "Avoid" }, { art: "Divide", name: "Divide", note: "Avoid" }] },
      { name: "Traps", color: "#c0262d", items: [{ art: "Spinning-bar", name: "Spinning bar" }, { art: "Saw", name: "Saw" }, { art: "Spike-pad", name: "Spike pad" }, { art: "Hammer", name: "Hammer" }] },
      { name: "Other crowds", color: "#7c3aed", items: [{ art: "Idle-runner", name: "Idle runner", note: "Join you" }, { art: "Rival-crowd", name: "Rival crowd", note: "Bigger one wins" }, { art: "Fort", name: "Fort", note: "Needs a surplus" }, { art: "Steps", name: "Steps", note: "The finish" }] },
      { name: "Tracks", color: "#15803d", items: [{ art: "Lagoon-Run", name: "Lagoon Run" }, { art: "Coral-Coast", name: "Coral Coast" }, { art: "Candy-Cove", name: "Candy Cove" }, { art: "Frost-Bay", name: "Frost Bay" }, { art: "Ember-Isle", name: "Ember Isle" }] },
    ],
  },
};
