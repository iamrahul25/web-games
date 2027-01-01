import type { RichGuide } from "./types";

/** Pens, desks and who you win them from are those of public/pen-fight. */
export const penFight: RichGuide = {
  art: "/pen-fight/guide-art.svg",
  hero: ["#a8642e", "#3a2218"],
  screen: "#b4753f",
  players: { min: 1, max: 2 },
  types: [
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "trophy", color: "#b7791f", title: "School Ladder", players: "50 rungs", text: "One bot after another, with bosses and with erasers and geometry boxes in the way. Three stars on every rung." },
    { icon: "bot", color: "#1072ed", title: "One match", players: "5 bot levels", text: "From Chintu, who flicks first and thinks later, to one that gets better when you do." },
    { icon: "heart", color: "#c0262d", title: "Survival", players: "One life", text: "An endless line of pens. How many can you knock off?" },
    { icon: "friends", color: "#15803d", title: "Two players", players: "One screen", text: "Flick in turn, like on the last bench." },
  ],
  stepIcons: ["tap", "target", "art:Old-bench", "repeat", "keys", "star"],
  featureIcons: ["art:Nila-045", "trophy", "bot", "heart", "friends", "art:Ink-Nawab", "art:Canteen-steel", "palette", "phone"],
  tipIcons: ["eye", "swap", "bolt", "art:Old-bench", "art:Four-Color-Jumbo", "sparkle"],
  guideLabel: "Flick smarter",
  world: {
    label: "Pencil box",
    title: "Thirteen pens and four desks",
    text: "Every pen has its own weight, length and grip. Five of them can only be won.",
    groups: [
      { name: "From the pencil box", color: "#1f4fd1", items: [{ art: "Nila-045", name: "Nila 045", note: "Your first" }, { art: "Butter-Glide", name: "Butter Glide", note: "Light, quick" }, { art: "Pencil-2B", name: "Pencil 2B", note: "Not a pen" }, { art: "Rubber-Gripper", name: "Rubber Gripper", note: "Holds on" }] },
      { name: "Worth saving for", color: "#8c3bd1", items: [{ art: "Four-Color-Jumbo", name: "Four-Color Jumbo", note: "Very heavy" }, { art: "Glitter-Gel", name: "Glitter Gel", note: "Bouncy" }, { art: "Tik-Tik-Click", name: "Tik-Tik Click", note: "Long reach" }, { art: "Raat-Raani", name: "Raat Raani", note: "Glows" }] },
      { name: "Won from bosses", color: "#c0262d", items: [{ art: "Mota-Marker", name: "Mota Marker" }, { art: "Steel-Ustad", name: "Steel Ustad" }, { art: "Kalam", name: "Kalam" }, { art: "Ink-Nawab", name: "Ink Nawab" }, { art: "Principals-Red", name: "Principal's Red" }] },
      { name: "Desks", color: "#8a5a2a", items: [{ art: "Old-bench", name: "Old bench", note: "Normal" }, { art: "Teachers-table", name: "Teacher's table", note: "Slow" }, { art: "Lab-sunmica", name: "Lab sunmica", note: "Fast" }, { art: "Canteen-steel", name: "Canteen steel", note: "Slippery" }] },
    ],
  },
};
