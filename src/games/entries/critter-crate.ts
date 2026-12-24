import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 34;

export const game: GameEntry = {
  slug: "critter-crate",
  title: "Critter Crate",
  tagline: "Pack the critters in the box.",
  description:
    "A block-fitting puzzle with squishy animal pieces: drag foxes, pandas, frogs and friends into the cardboard crate until every square is filled. 45 levels with bigger crates and critters you must turn.",
  tags: ["Puzzle", "Block", "Cute"],
  status: "live",
  accent: "from-teal-200 via-amber-300 to-orange-500",
  levels: 45,
};

export const page: GamePage = {
  heading: "Critter Crate: pack the critters into the box",
  title: "Critter Crate: Animal Block Puzzle",
  description: "A block-fitting puzzle starring squishy critters. Drag foxes, pandas, frogs, piggies, penguins, tigers and more off the shelf and into the cardboard crate until every square is filled. They blink, watch your finger, squish when they land and fall asleep once they're settled. 45 levels, from 3 critters to 12, with bigger crates and critters you must turn later on. Free in your browser.",
  short: "Drag the squishy critters into the crate until every square is filled. 45 levels.",
  summary: "Drag the squishy critters into the crate until every square is filled. 45 levels.",
  genre: [
    "Puzzle",
    "Block"
  ],
  keywords: [
    "animal block puzzle",
    "fit the animals in the box",
    "polyomino puzzle",
    "block fitting game",
    "cute puzzle game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag a critter from the shelf onto the crate. It snaps into place if it fits.",
    "Fill every square of the crate to finish the level. Critters can't overlap.",
    "Drag a placed critter to move it again, or drop it back on the shelf.",
    "From level 16 some critters are turned the wrong way. Tap a critter on the shelf to turn it.",
    "Finish quickly without hints for 3 stars. Hint puts one critter in its spot."
  ],
  faq: [
    {
      q: "Is Critter Crate free?",
      a: "Yes. Critter Crate is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Critter Crate have?",
      a: "45 levels, from 3 critters in a small crate to 12 critters in a big one where every piece needs turning."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. Each crate is made by cutting it into critter shapes, so there is always at least one way to fill it. Hint shows that solution piece by piece."
    },
    {
      q: "Does Critter Crate save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Critter Crate: pack the critters into the box",
    title: "Critter Crate",
    subtitle: "Pack every squishy critter into the box. 45 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "cute block-fitting puzzle",
  intro: [
    "Critter Crate is a block-fitting puzzle with a cuddly twist. Every piece is a squishy animal: foxes, pandas, frogs, piggies, penguins, tigers and more. Drag them off the shelf and into the cardboard crate until every square is filled.",
    "The critters blink, watch your finger, squish when they land and fall asleep once they're settled. Puzzles grow from three critters to twelve, with bigger crates and, from level 16, critters you need to turn to fit.",
  ],
  features: [
    "45 levels, from 3 critters up to 12",
    "Animated animal pieces that react as you play",
    "Bigger crates and turnable critters in later levels",
    "Every level checked to be solvable",
    "Hints that place one critter in its spot",
  ],
  tips: [
    "Place the biggest and most awkward critters first. Small ones fill gaps at the end.",
    "Fill corners and edges early. Open space in the middle is easier to work with.",
    "Look for squares only one critter can fit into, and place that critter first.",
    "If a single empty square is left, at least one critter is in the wrong place. Move a neighbour, not just the last piece.",
  ],
  faq: [
    { q: "What kind of puzzle is Critter Crate?", a: "It is a block-fitting or polyomino puzzle, like a jigsaw made of animal-shaped blocks that must fill a box exactly." },
    { q: "Is Critter Crate good for kids?", a: "Yes. The cute animals and simple drag-and-drop controls suit children, while the later levels challenge adults too." },
  ],
};

export const guide: GameGuide = {
  heading: "Packing puzzles with personality",
  paragraphs: [
    "Under the blinking foxes and sleepy pandas is a solid spatial puzzle. You are fitting shapes into a box with no gaps, the same skill used to pack a suitcase or a moving van, only cuter.",
    "It suits children and adults playing together: one can name the critter, the other can find where it goes. Early crates take three pieces, later ones twelve, and from level 16 some critters have to be turned before they fit.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "animal";
