import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

const fabric = (art: string, name: string, price: number) => ({ art, name, note: price ? `${price} buttons` : "Free" });

/** Names and prices are those of FABRICS in public/patchlands/game.js. */
export const patchlands: RichGuide = {
  art: "/patchlands/guide-art.svg",
  hero: ["#128076", "#0a3b3a"],
  screen: "#158376",
  players: { min: 1, max: 8 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "With friends", href: categoryPath("two-player-games") },
  ],
  modes: [
    { icon: "bot", color: "#7c3aed", title: "Play against bots", players: "8 to 14 rivals", text: "Easy, Medium, Hard, Elite, or Adaptive, which follows how well you play. Win stars on each of them." },
    { icon: "friends", color: "#c2255c", title: "Play with friends", players: "Up to 8 players", text: "Create a room and send the link. A match lasts two, three or five minutes, and the most land wins." },
    { icon: "eye", color: "#0f766e", title: "Watch a bot", players: "Just for fun", text: "Press Watch, pick how good your bot is and who it faces, and it plays in your place." },
  ],
  stepIcons: ["tap", "loop", "scissors", "art:Spool", "art:Zip", "star", "link"],
  featureIcons: ["friends", "chart", "art:Master", "star", "art:Waxed", "art:Gingham", "ruler", "keys"],
  tipIcons: ["loop", "ruler", "art:Tailor", "eye", "art:Swatch", "map"],
  guideLabel: "How to win land",
  world: {
    label: "Fabrics",
    title: "Power-ups, rivals and fabrics",
    text: "The pips under a rival's name show how good it is. Collect buttons on the mat and spend them on new fabrics.",
    groups: [
      { name: "Power-ups", color: "#d97706", items: [{ art: "Zip", name: "Zip", note: "Speed" }, { art: "Waxed", name: "Waxed", note: "Can't be snipped" }, { art: "Swatch", name: "Free swatch", note: "Instant land" }] },
      { name: "Rivals, by level", color: "#7c50da", items: [{ art: "Rookie", name: "Rookie" }, { art: "Stitcher", name: "Stitcher" }, { art: "Tailor", name: "Tailor" }, { art: "Snipper", name: "Snipper" }, { art: "Master", name: "Master" }] },
      { name: "Yours from the start", color: "#d81f3d", items: [fabric("Gingham", "Cherry gingham", 0), fabric("Dots", "Marigold dots", 0), fabric("Stripe", "Cobalt stripe", 0), fabric("Hearts", "Bubblegum hearts", 0)] },
      { name: "First finds", color: "#6f9f1c", items: [fabric("Stars", "Lilac stars", 25), fabric("Zigzag", "Tangerine zigzag", 25), fabric("Leaf", "Pistachio leaf", 40), fabric("Denim", "Workshop denim", 40)] },
      { name: "Fancy fabrics", color: "#0a93b0", items: [fabric("Floral", "Granny floral", 60), fabric("Argyle", "Plum argyle", 60), fabric("Waves", "Lagoon waves", 90), fabric("Check", "Lumberjack check", 90)] },
      { name: "Rare fabrics", color: "#4d5180", items: [fabric("Tartan", "Highland tartan", 130), fabric("Confetti", "Midnight confetti", 130), fabric("Terrazzo", "Mint terrazzo", 180), fabric("Houndstooth", "Sunday best", 250)] },
    ],
  },
};
