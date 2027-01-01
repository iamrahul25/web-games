import type { RichGuide } from "./types";

/** Names and scores are those of public/skyfin. */
export const skyfin: RichGuide = {
  art: "/skyfin/guide-art.svg",
  hero: ["#1f78b8", "#2b2f7a"],
  screen: "#78b6e7",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "repeat", color: "#1072ed", title: "One endless run", players: "One life", text: "Every gap is a point. The gaps shrink and come faster." },
    { icon: "art:Gold", color: "#b7791f", title: "Win the medals", players: "10, 25, 50, 100", text: "Bronze, Silver, Gold and Crystal." },
    { icon: "art:Coral", color: "#c2410c", title: "Unlock the fish", players: "Four to win", text: "Each medal score also opens a new fish on the title screen." },
  ],
  stepIcons: ["tap", "art:Spires", "shield", "art:Bronze", "art:Coral", "play"],
  featureIcons: ["tap", "art:Silver", "art:Nebula", "moon", "play", "sound"],
  tipIcons: ["repeat", "target", "eye", "hourglass", "art:Moving-spire"],
  guideLabel: "Get past 25",
  world: {
    label: "Fish and medals",
    title: "Five fish, four medals",
    text: "Lagoon is yours from the start. Your best score opens the rest.",
    groups: [
      { name: "Fish", color: "#0f766e", items: [{ art: "Lagoon", name: "Lagoon", note: "Free" }, { art: "Coral", name: "Coral", note: "10 points" }, { art: "Sunny", name: "Sunny", note: "25 points" }, { art: "Nebula", name: "Nebula", note: "50 points" }, { art: "Prism", name: "Prism", note: "100 points" }] },
      { name: "Medals", color: "#b7791f", items: [{ art: "Bronze", name: "Bronze", note: "10 points" }, { art: "Silver", name: "Silver", note: "25 points" }, { art: "Gold", name: "Gold", note: "50 points" }, { art: "Crystal", name: "Crystal", note: "100 points" }] },
      { name: "In the way", color: "#7c3aed", items: [{ art: "Spires", name: "Spires", note: "Swim between" }, { art: "Moving-spire", name: "Moving spire", note: "After the first dozen" }] },
    ],
  },
};
