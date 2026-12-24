import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 59;

export const game: GameEntry = {
  slug: "helix-drop",
  title: "Helix Drop",
  tagline: "Spin the tower. Drop the ball.",
  description:
    "A 3D tower-drop arcade game. Spin the helix so your bouncing ball falls through the gaps and never lands on red. Spinning floors, jelly pads, spike traps, blades, ghost and glass floors, fireball smashes, shields and drills. 100 levels plus Endless.",
  tags: ["Arcade", "3D", "Casual"],
  status: "live",
  accent: "from-violet-400 via-fuchsia-400 to-amber-300",
  levels: 100,
  best: "endless",
};

export const page: GamePage = {
  heading: "Helix Drop: spin the tower, drop the ball",
  title: "Helix Drop: 3D Tower Ball Drop Game Online",
  description: "A 3D tower-drop arcade game. Spin the helix tower so your bouncing ball falls through the gaps, floor after floor, and never lands on red. Fall three floors in a row to become a fireball and smash straight through. 100 levels from Easy to Expert, with spinning floors, cracked and glass slabs, jelly pads, spike traps, sweeping blades, ghost floors and sliders, plus shields, drills, gems, ten ball skins and an Endless mode. Free in your browser.",
  short: "Spin the tower and drop the ball through the gaps. Dodge red, smash floors as a fireball. 100 levels plus Endless.",
  summary: "Spin the tower and drop the ball through the gaps. Dodge red, smash floors as a fireball. 100 levels plus Endless.",
  genre: [
    "Arcade",
    "Casual",
    "3D"
  ],
  keywords: [
    "helix tower game",
    "ball drop game",
    "tower ball game",
    "3D arcade game",
    "bouncing ball game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag left and right (or use the arrow keys) to spin the tower. The ball bounces on its own.",
    "Line the ball up with a gap so it falls to the next floor. Reach the glowing floor at the bottom to clear the level.",
    "Never land on a red slab. Watch for spikes that pop up, blades sweeping under floors and red sliders running round a ring.",
    "Fall three floors without bouncing and the ball turns into a fireball that smashes the next floor, red slabs and all.",
    "Grab gems above the gaps to buy ball skins and revives. Shields save you once; drills smash through four floors.",
    "Earn up to three stars a level: finish it, finish without a revive, and collect every gem."
  ],
  faq: [
    {
      q: "Is Helix Drop free?",
      a: "Yes. Helix Drop is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a longer boss tower every tenth level, plus an Endless mode that keeps going down."
    },
    {
      q: "What are the different floors?",
      a: "Plain slabs, red danger slabs, cracked slabs that break, jelly pads that bounce you high, spike traps that rise and fall, ghost floors that fade away, glass floors that shatter, spinning floors, blades and sliders. A new one arrives every few levels."
    },
    {
      q: "Does Helix Drop save my progress?",
      a: "Yes. Unlocked levels, stars, gems, skins and your best Endless depth are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Helix Drop: spin the tower, drop the ball",
    title: "Helix Drop",
    subtitle: "Spin the tower, drop through the gaps, never land on red. 100 levels plus Endless.",
    badge: "Free 3D arcade game"
  }
};

export const seo: GameSeo = {
  kind: "3D helix tower game",
  intro: [
    "Helix Drop is a 3D arcade game about falling. A ball bounces on a spiral tower and you spin the tower underneath it so the ball drops through the gaps, floor after floor. Land on a red slab and the run is over.",
    "Bold play pays off. Fall three floors without bouncing and the ball becomes a fireball that smashes through the next floor, red slabs included. New floor types keep arriving, from jelly pads and spike traps to ghost and glass floors.",
  ],
  features: [
    "100 levels plus an Endless mode",
    "Fireball smashes after a three-floor fall",
    "Spinning floors, jelly pads, spike traps, blades and sliders",
    "Shields, drills, gems and ten ball skins",
    "Drag or arrow-key control",
  ],
  tips: [
    "Look two floors down. A long fall is only worth it if you know where you will land.",
    "Stop spinning and let the ball bounce while you study a tricky floor.",
    "Use a fireball to skip floors that are mostly red.",
    "Save drills for floors with blades or sliders, where waiting is the riskier choice.",
  ],
  faq: [
    { q: "How do I turn the ball into a fireball?", a: "Fall through three floors in a row without bouncing. The next floor it hits is smashed." },
    { q: "How do I get three stars?", a: "Finish the level, finish it without a revive, and collect every gem." },
  ],
};

export const guide: GameGuide = {
  heading: "When to be bold in Helix Drop",
  paragraphs: [
    "Beginners move one floor at a time, which is safe on calm levels. The faster way down is to line up gaps so the ball falls three floors and turns into a fireball. It clears the next floor whatever is on it, which makes a long drop both a shortcut and a shield.",
    "On levels with spike traps, sweeping blades or ghost floors, patience beats speed. Let the ball bounce, watch the pattern repeat once and then spin. Gems sit above the gaps, so three-star runs usually mean choosing the route with the gem rather than the widest hole.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "jump bounce";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 100_000;
