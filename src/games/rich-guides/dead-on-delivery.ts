import type { RichGuide } from "./types";

/** Names, waves and bosses are those of public/dead-on-delivery/game.js. */
export const deadOnDelivery: RichGuide = {
  art: "/dead-on-delivery/guide-art.svg",
  hero: ["#c2551f", "#2e2352"],
  screen: "#c49a77",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "3D", href: "/?category=3d#games" },
  ],
  modes: [
    { icon: "art:Maple-Street", color: "#c2410c", title: "Run a route", players: "8 to 15 waves and a boss", text: "Ten routes with their own crowd and danger. Beat the boss to open the next one." },
    { icon: "clock", color: "#7c3aed", title: "Overtime", players: "Endless", text: "Stay after the boss. The waves keep coming, and a boss joins every fifth one." },
    { icon: "globe", color: "#1072ed", title: "Daily parcel", players: "New every day", text: "Something to open each day, and 14 missions to work on as you play." },
  ],
  stepIcons: ["map", "keys", "phone", "sparkle", "repeat", "coin"],
  featureIcons: ["map", "target", "sparkle", "art:Golden-Tipper", "hotel", "clock", "person", "joystick"],
  tipIcons: ["art:Loose-Hand", "bomb", "repeat", "bolt", "rocket", "star"],
  guideLabel: "How to survive",
  world: {
    label: "Routes",
    title: "The ten routes, and who is waiting there",
    text: "Each route ends with a boss of its own. The last one is the Regional Manager.",
    groups: [
      { name: "First rounds", color: "#c2410c", items: [{ art: "Maple-Street", name: "Maple Street", note: "Grill Dad Gary" }, { art: "MegaSaver", name: "MegaSaver", note: "Checkout Chuck" }, { art: "Last-Gas", name: "Last Gas", note: "Diesel" }] },
      { name: "Busy places", color: "#1072ed", items: [{ art: "Splash-Valley", name: "Splash Valley", note: "Lifeguard Larry" }, { art: "Night-Metro", name: "Night Metro", note: "The Conductor" }, { art: "Funland", name: "Funland", note: "Giggles" }] },
      { name: "Cold and quiet", color: "#0f766e", items: [{ art: "Pine-Ridge", name: "Pine Ridge", note: "Big Frosty" }, { art: "St-Mortis", name: "St. Mortis", note: "Dr. Stitches" }] },
      { name: "Last stops", color: "#7c3aed", items: [{ art: "Pier-13", name: "Pier 13", note: "Captain Barnacle" }, { art: "The-Sorting-Hub", name: "The Sorting Hub", note: "Regional Manager" }] },
      { name: "Some of the customers", color: "#4f7a1e", items: [{ art: "Loose-Hand", name: "Loose Hand", note: "Small, quick" }, { art: "Carrion-Crow", name: "Carrion Crow", note: "Flies" }, { art: "Bloater", name: "Bloater", note: "Bursts" }, { art: "Riot-Guard", name: "Riot Guard", note: "Has a shield" }, { art: "Golden-Tipper", name: "Golden Tipper", note: "Runs off" }] },
    ],
  },
};
