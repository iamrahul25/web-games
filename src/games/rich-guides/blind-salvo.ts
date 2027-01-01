import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

const sea = (name: string, size: number) => ({ art: name.replace(/ /g, "-"), name, note: `${size} × ${size}` });
const arm = (name: string, note: string) => ({ art: name.replace(/ /g, "-"), name, note });

/** Names, sizes and areas are those of public/blind-salvo/js/boards.js. */
export const blindSalvo: RichGuide = {
  art: "/blind-salvo/guide-art.svg",
  hero: ["#14808a", "#0a2f3c"],
  screen: "#2ba7a9",
  players: { min: 1, max: 2 },
  types: [
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "2 players", href: categoryPath("two-player-games") },
  ],
  modes: [
    { icon: "bot", color: "#7c3aed", title: "Play against the bot", players: "Single player", text: "Easy, Medium, Hard, Elite, or Adaptive. Beat Hard or Elite on a board for all three stars." },
    { icon: "friends", color: "#c2255c", title: "Play a friend online", players: "2 players", text: "Create a room and send the link. You both play at once, each on your own phone or computer." },
    { icon: "device", color: "#0f766e", title: "Share one device", players: "2 players", text: "Pass it back and forth. A cover screen hides both fleets between turns." },
  ],
  stepIcons: ["map", "repeat", "tap", "flame", "target", "art:Sonar", "question", "keys"],
  featureIcons: ["art:Coral-Keys", "art:Torpedo", "art:Grand-Fleet", "bot", "link", "device", "star", "art:Pack-Ice"],
  tipIcons: ["grid", "target", "art:Sonar", "art:Torpedo", "swap", "shield"],
  guideLabel: "Where to start",
  world: {
    label: "Boards",
    title: "The ten boards and ten weapons",
    text: "Every board has a rule of its own. The weapon pictures show which squares each one reaches: red ones are hit, yellow ones are only looked at.",
    groups: [
      { name: "Boards: easy sailing", color: "#2b7596", items: [sea("Open Water", 10), sea("Back Page", 8), sea("Bath Time", 9)] },
      { name: "Boards: in the way", color: "#149aa4", items: [sea("Coral Keys", 10), sea("Pack Ice", 11), sea("Blackout", 12)] },
      { name: "Boards: strange waters", color: "#7c50da", items: [sea("The Abyss", 11), sea("Cinder Strait", 11), sea("Low Orbit", 12), sea("Grand Fleet", 14)] },
      { name: "Shells", color: "#d8342b", items: [arm("Cannon", "1 square"), arm("Cluster shell", "5 squares"), arm("Artillery", "6 at random")] },
      { name: "Heavy weapons", color: "#c2410c", items: [arm("Depth charge", "3 × 3"), arm("Torpedo", "Runs until it hits"), arm("Broadside", "A whole row"), arm("Seeker", "Nearest ship")] },
      { name: "Scouts", color: "#b7791f", items: [arm("Sonar", "Counts 3 × 3"), arm("Hydrophone", "Counts a row"), arm("Flare", "Shows 5 squares")] },
    ],
  },
};
