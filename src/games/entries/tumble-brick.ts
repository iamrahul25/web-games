import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 41;

export const game: GameEntry = {
  slug: "tumble-brick",
  title: "Tumble Brick",
  tagline: "Roll it. Stand it up. Drop it in.",
  description:
    "A 3D block-rolling puzzle: roll a tall brick across floating tiles and drop it upright into the hole, past fragile tiles, lava, switches, crumbling floors and portals. 25 levels.",
  tags: ["Puzzle", "3D", "Logic"],
  status: "live",
  accent: "from-orange-200 via-orange-300 to-rose-400",
  levels: 25,
  zeroBased: true,
};

export const page: GamePage = {
  heading: "Tumble Brick: 3D block rolling puzzle",
  title: "Tumble Brick: 3D Block Rolling Puzzle",
  description: "Roll a tall brick across floating tiles and drop it standing upright into the glowing hole. Dodge fragile tiles, lava, crumbling floors and one-way arrows, flip bridges with switches and jump through portals. A free 3D block puzzle with 25 levels. Play instantly in your browser.",
  short: "Roll the brick and drop it upright into the hole. 25 levels with lava, switches and portals.",
  summary: "Roll the brick and drop it upright into the hole. 25 levels with lava, switches and portals.",
  genre: [
    "Puzzle",
    "3D",
    "Logic"
  ],
  keywords: [
    "block rolling puzzle",
    "roll the block game",
    "block escape",
    "3D puzzle game",
    "bloxorz style puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Roll the brick with the arrow keys, WASD, a swipe or the on-screen pad. Each roll tips it onto its next side.",
    "Standing up, the brick covers one tile. Lying down, it covers two.",
    "Drop the brick standing upright into the glowing hole to clear the level.",
    "Cracked orange tiles break under a standing brick. Lava burns on touch. Sandy tiles crumble once you roll off them.",
    "Arrow tiles only let you roll onto them in the arrow's direction. Round switches flip the plank bridges when any part of the brick lands on them; X switches need the brick standing up.",
    "Stand on a portal to jump to its twin. Falling off only takes you back one step."
  ],
  faq: [
    {
      q: "Is Tumble Brick free?",
      a: "Yes. Tumble Brick is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Tumble Brick have?",
      a: "There are 25 levels. New obstacles arrive every few levels: fragile tiles, lava, switches and bridges, crumbling tiles, one-way arrows and portals."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. Every level was checked by a solver, and par is its shortest solution."
    },
    {
      q: "Can I play Tumble Brick on my phone?",
      a: "Yes. Swipe on the board or use the on-screen pad."
    }
  ],
  share: {
    alt: "Tumble Brick: 3D block rolling puzzle",
    title: "Tumble Brick",
    subtitle: "Roll the brick. Stand it up. Drop it in the hole. 25 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "3D block-rolling puzzle",
  intro: [
    "Tumble Brick is a 3D block-rolling puzzle. You control a tall brick on a floating path of tiles. Each move tips it over onto its next side, so it alternates between standing up on one tile and lying down across two. Drop it into the glowing hole standing upright to clear the level.",
    "That simple tipping rule makes every move count. You need to arrive at the hole in exactly the right orientation, and later levels add fragile tiles that crack under a standing brick, lava, crumbling sand, one-way arrows, switches that flip bridges and portals.",
  ],
  features: [
    "25 levels of rolling, tipping and planning in 3D",
    "Fragile tiles, lava, crumbling floors, one-way arrows, switches and portals",
    "Falling off only takes you back one step, so mistakes are cheap",
    "Arrow keys, WASD, swipes or an on-screen pad",
    "Plays on phone, tablet and computer",
  ],
  tips: [
    "Work backwards from the hole. Ask which tile and which orientation you need to be on one move before.",
    "Rolling a lying brick along its long side keeps it lying down. Use that to adjust your position without standing up.",
    "Stay lying down on cracked orange tiles. Only a standing brick breaks them.",
    "Before stepping on a switch, check which bridges it flips, and remember X switches only work when the brick lands standing up.",
  ],
  faq: [
    { q: "What kind of game is Tumble Brick?", a: "It is a 3D block-rolling puzzle: you tip a tall brick across tiles and drop it upright into a hole." },
    { q: "What controls does Tumble Brick use?", a: "Use the arrow keys or WASD on a keyboard, swipe on a touch screen, or tap the on-screen pad." },
  ],
};

export const guide: GameGuide = {
  heading: "Understanding how the brick rolls",
  paragraphs: [
    "The brick is two squares long. Standing, it covers one tile and moves to cover two. Lying, a roll along its length stands it up again, two tiles further on, while a roll sideways keeps it lying. Once that pattern clicks, you can plan whole routes in your head.",
    "Switches, fragile tiles and portals then become part of the plan. Some need the brick standing and some are only safe to cross lying down, so note the order: which bridge do you need open, and in what position will you arrive?",
  ],
};
