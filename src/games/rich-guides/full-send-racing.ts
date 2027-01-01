import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Tracks, driver levels and cars are those of public/full-send-racing. */
export const fullSendRacing: RichGuide = {
  art: "/full-send-racing/guide-art.svg",
  hero: ["#b8481f", "#2a1a2e"],
  screen: "#917362",
  players: { min: 1, max: 1 },
  types: [
    { name: "Racing and sports", href: categoryPath("racing-and-sports-games") },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "trophy", color: "#c2410c", title: "Race", players: "5 bot levels", text: "Win for three stars on a track. Races pay coins and XP." },
    { icon: "clock", color: "#1072ed", title: "Time attack", players: "You and your ghost", text: "Chase the ghost of your own best lap." },
    { icon: "repeat", color: "#7c3aed", title: "Traffic Rush", players: "Endless", text: "Dodge traffic against the clock, from day into night." },
    { icon: "map", color: "#15803d", title: "Daily Circuit", players: "New every day", text: "A new track every day." },
  ],
  stepIcons: ["keys", "wheel", "bolt", "arrow", "star", "coin"],
  featureIcons: ["map", "wheel", "bot", "art:Kestrel", "palette", "clock", "repeat", "trophy", "joystick"],
  tipIcons: ["bolt", "wheel", "arrow", "wind", "wrench", "coin"],
  guideLabel: "Win your first races",
  world: {
    label: "Tracks and cars",
    title: "Ten tracks and twelve cars",
    text: "Your driver level opens the tracks, coins buy the cars.",
    groups: [
      { name: "First tracks", color: "#15803d", items: [{ art: "Green-Valley", name: "Green Valley", note: "Level 1" }, { art: "Sunset-Coast", name: "Sunset Coast", note: "Level 1" }, { art: "Thunder-Eight", name: "Thunder Eight", note: "Level 2" }, { art: "Red-Canyon", name: "Red Canyon", note: "Level 2" }, { art: "Blossom-Ring", name: "Blossom Ring", note: "Level 3" }] },
      { name: "Later tracks", color: "#c2410c", items: [{ art: "Night-City", name: "Night City", note: "Level 3" }, { art: "Golden-Dunes", name: "Golden Dunes", note: "Level 4" }, { art: "Alpine-Pass", name: "Alpine Pass", note: "Level 5" }, { art: "Aurora-Bends", name: "Aurora Bends", note: "Level 6" }, { art: "Ember-Ridge", name: "Ember Ridge", note: "Level 7" }] },
      { name: "To start with", color: "#1072ed", items: [{ art: "Comet", name: "Comet", note: "Hot hatch" }, { art: "Ronin", name: "Ronin", note: "Drift coupe" }, { art: "Brawler", name: "Brawler", note: "Muscle" }, { art: "Vento", name: "Vento", note: "Grand tourer" }] },
      { name: "Faster", color: "#7c3aed", items: [{ art: "Kestrel", name: "Kestrel", note: "Supercar" }, { art: "Falcon", name: "Falcon", note: "Supercar" }, { art: "Stiletto", name: "Stiletto", note: "Supercar" }, { art: "Zenith", name: "Zenith", note: "Hypercar" }] },
      { name: "Fastest", color: "#c0262d", items: [{ art: "Nightjar", name: "Nightjar", note: "Track special" }, { art: "Monsoon", name: "Monsoon", note: "Electric" }, { art: "Sovereign", name: "Sovereign", note: "Hypercar" }, { art: "Tachyon", name: "Tachyon", note: "Prototype" }] },
    ],
  },
};
