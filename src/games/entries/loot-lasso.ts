import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 51;

export const game: GameEntry = {
  slug: "loot-lasso",
  title: "Loot Lasso",
  tagline: "Draw a loop. Haul the loot.",
  description:
    "A rope-drawing treasure puzzle: draw one loop from Rocco the raccoon around the gems he needs, and the rope cinches tight and hauls them up. Leave the junk, rescue Pip the bunny, and dodge thorns, lava, bombs, saws and fire vents. 30 levels.",
  tags: ["Puzzle", "Physics", "Brain"],
  status: "live",
  accent: "from-yellow-300 via-amber-400 to-orange-600",
  levels: 30,
};

export const page: GamePage = {
  heading: "Loot Lasso: draw a rope, haul the treasure",
  title: "Loot Lasso: Draw the Rope, Pull the Treasure",
  description: "A rope-drawing treasure puzzle with 30 levels. Draw one rope from Rocco the raccoon, loop it around the gems he asks for and bring it back to him. The rope cinches tight and hauls everything inside up to the surface, so leave the rocks, boots and bombs outside. Rescue Pip the bunny and steer around bedrock, thorn bushes, lava, saw blades and fire vents. Free in your browser.",
  short: "Draw one loop around the gems Rocco needs. The rope pulls tight and hauls them up. 30 levels.",
  summary: "Draw one loop around the gems Rocco needs. The rope pulls tight and hauls them up. 30 levels.",
  genre: [
    "Puzzle",
    "Drawing",
    "Physics"
  ],
  keywords: [
    "draw puzzle",
    "rope puzzle",
    "lasso game",
    "treasure puzzle",
    "line drawing game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag from Rocco down into the ground. The rope follows your finger and digs a path between the items.",
    "Loop around every gem Rocco asks for (shown top right), then bring the rope back to Rocco to close the loop.",
    "The rope pulls tight and hauls up everything inside the loop. Junk, the wrong gems and bombs must stay outside.",
    "The rope can't go through bedrock. Thorns, lava, saw blades and fire vents cut it, and the cut piece is lost.",
    "Drag back over the rope or tap Undo to rewind. Use less rope for more stars. Hint shows a loop that works (3 per level)."
  ],
  faq: [
    {
      q: "Is Loot Lasso free?",
      a: "Yes. Loot Lasso is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "30 levels across three worlds: Dusty Dunes, Bramble Meadow and Canyon Sunset. A solver checks that every level can be finished."
    },
    {
      q: "Does Loot Lasso save my progress?",
      a: "Yes. Your stars, best rope lengths and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Loot Lasso: draw a rope around the treasure and pull it up",
    title: "Loot Lasso",
    subtitle: "Draw one loop. Pull it tight. Haul up the gems, leave the junk. 30 levels.",
    badge: "Free rope puzzle"
  }
};

export const seo: GameSeo = {
  kind: "rope-drawing treasure puzzle",
  intro: [
    "Loot Lasso is a drawing puzzle about a treasure-hunting raccoon. Drag a rope from Rocco down into the ground, weave it between the buried items, loop it around the gems he asks for and bring it back to him. When the loop closes, the rope pulls tight like a drawstring bag and hauls everything inside up to the surface.",
    "The trick is what to leave behind. Rocks, old boots, bones, tin cans and the wrong gems must stay outside the loop, and a bomb in the bag blows the whole haul. Bedrock blocks the rope, thorn bushes and lava cut it, saw blades slice through rope you already laid, and fire vents flare on a timer. Pip the bunny is trapped in some levels and always comes along.",
  ],
  features: [
    "30 levels across three worlds: Dusty Dunes, Bramble Meadow and Canyon Sunset",
    "A real rope simulation: the loop cinches around the loot and drags it to the surface",
    "8 kinds of treasure and 5 kinds of junk, including bombs",
    "Bedrock, thorn bushes, lava pools, moving saw blades and timed fire vents",
    "A rope budget with star targets for short, neat loops",
    "Undo, drag-back rewind and hints that draw a loop that works",
  ],
  tips: [
    "Plan the loop before you draw. Find the junk that sits between the gems you want: the rope has to make a narrow inlet around each one.",
    "Shorter loops earn more stars. Hug the gems instead of swinging wide.",
    "Rope you have already laid still counts. A saw passing over it later will cut it, so keep your loop away from saw tracks.",
    "Fire vents only reach so far. Cross their line beyond the tip of the flame.",
    "If the rope goes wrong, drag back over it to rewind instead of starting over.",
  ],
  faq: [
    { q: "What kind of game is Loot Lasso?", a: "It is a line-drawing puzzle with physics: you draw one closed loop, and whatever ends up inside it is pulled out of the ground." },
    { q: "Is every Loot Lasso level possible?", a: "Yes. A solver traces a working loop for every level, and the rope budget is set from that loop with room to spare." },
  ],
};

export const guide: GameGuide = {
  heading: "Drawing the perfect loop in Loot Lasso",
  paragraphs: [
    "Think of the rope as the outline of a bag. Everything inside comes up with you, so the shape matters as much as the reach. A neat loop with a few narrow bends beats a wide circle that scoops up boots and tin cans along with the gems.",
    "The three worlds, Dusty Dunes, Bramble Meadow and Canyon Sunset, add hazards that attack the rope rather than Rocco. Check where saws travel and when fire vents flare before you draw, because a loop is only as good as its weakest stretch.",
  ],
};
