/** Every game on the site, newest first. How to add one, and everything else it needs: docs/adding-a-game.md. */
export interface GameEntry {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  /** "draft": only on your computer (npm run dev), until `npm run publish:game -- <slug>` makes it live. "soon": a card without a game. */
  status: "live" | "draft" | "soon";
  /** Tailwind gradient classes for the card. */
  accent: string;
  /** Left out for a game without levels. */
  levels?: number;
  /**
   * Where the game's save keeps its best score, for a game without levels and for one that also has an endless run: "best",
   * or "stats.*.score", where * stands for each of them and the highest counts.
   */
  best?: string;
  /** Has neither levels nor a score that counts. */
  noScore?: true;
  /** A React app under src/games/<slug>/ with a play page of its own. The other games are framed from public/. */
  react?: true;
  /** The save counts its levels from 0. */
  zeroBased?: true;
  /** The localStorage key of the save, when it isn't the usual one (saves.ts). */
  saveKey?: string;
}

export const GAMES: GameEntry[] = [
  {
    slug: "ronin-rush",
    title: "Ronin Rush",
    tagline: "Outrun the rooftops. Outsmart the Oni.",
    description:
      "Sprint across the rooftops of old Japan with a blade in your hand and a scarf in the wind. Jump spikes and gaps, slide under gates, dash straight through walls, and double jump along the blue sky gems. Then a giant Oni mask fills the sky: dodge its attacks, or send its own fireballs back to break it. Five difficulties, three painted landscapes, a boss mode and five outfits to earn.",
    tags: ["Arcade", "Action", "Casual"],
    status: "live",
    accent: "from-amber-200 via-red-500 to-stone-900",
    best: "bests.*", // meters, on each difficulty
  },
  {
    slug: "orbital-pinball",
    title: "Orbital Pinball",
    tagline: "Three balls. One shot at Admiral.",
    description:
      "Fire a steel ball around a neon space station. Hit five star bumpers for multiball, loop the glowing ramp and keep the combo going with two quick flippers.",
    tags: ["Arcade", "3D", "Physics", "Skill"],
    status: "live",
    accent: "from-cyan-400 via-indigo-700 to-pink-600",
    best: "best",
  },
  {
    slug: "pen-fight",
    title: "Pen Fight",
    tagline: "Flick yours. Drop theirs.",
    description:
      "The classroom classic from Indian schools, on your screen. Pull back, let go, and knock the other pen off the desk while yours stays on. Climb a school ladder of fifty rungs with a boss on every fifth, pick bots from Easy to Elite or one that adapts to you, survive an endless line of pens, or share the screen with a friend. Thirteen pens to win and restyle, each with its own weight, reach, grip and bounce.",
    tags: ["Physics", "Arcade", "Skill", "2 Player"],
    status: "live",
    accent: "from-amber-400 via-orange-700 to-emerald-900",
    levels: 50,
    best: "endless",
  },
  {
    slug: "full-send-racing",
    title: "Full Send Racing",
    tagline: "Drift late. Boost early.",
    description:
      "A fast 3D arcade racer against seven bots. Drift through the bends to charge a boost, burn nitro on the straights, and ram rivals off the road. Ten tracks from green hills to a volcano, a new circuit every day, twelve cars to buy, upgrade and paint, bots that adapt to you, time attack against your own ghost, and an endless dash through traffic.",
    tags: ["Racing", "3D", "Arcade"],
    status: "live",
    accent: "from-orange-500 via-red-600 to-slate-900",
    levels: 10,
    best: "endless",
  },
  {
    slug: "fuseline",
    title: "Fuseline",
    tagline: "Plant it. Or stop it.",
    description:
      "A round-based 5v5 shooter against bots that runs right in your browser. Plant the bomb or defuse it, buy your weapons between rounds, and learn a recoil you can master. Five modes from Bomb Defusal to wave Survival, five bot levels up to Elite and one that adapts to you, eleven guns with attachments and finishes, five kinds of grenades, and suits, contracts and ranks to work through.",
    tags: ["Action", "3D", "Arcade"],
    status: "live",
    accent: "from-orange-400 via-stone-600 to-slate-900",
    levels: 5,
  },
  {
    slug: "lumo-leap",
    title: "Lumo Leap",
    tagline: "Look both ways for ladybugs.",
    description:
      "Hop a little light spirit across a world built for giant bugs. Dodge ladybugs and haulers on the roads, ride lily pads and leaf boats over the rivers, and wait for the bells before you cross a millipede track. Don't stop for long: the Gloom creeps up from behind. Four worlds from a spring meadow to a mushroom midnight, five difficulties, power-ups, missions, and twelve Lumos to dress up.",
    tags: ["Arcade", "Action", "Casual", "3D"],
    status: "live",
    accent: "from-emerald-300 via-orange-400 to-indigo-800",
    best: "best.*", // rows, on each difficulty
  },
  {
    slug: "dunefall",
    title: "Dunefall",
    tagline: "Every block lands as sand.",
    description:
      "A falling-block puzzle where nothing stays square. Each block is one color of sand: turn it, slide it and drop it, and when it lands it crumbles, pours and settles into slopes. Join one color in an unbroken band from the left wall to the right wall and the whole band is swept away, letting everything above it pour down, sometimes into the next sweep. A fourth color of sand arrives at level 3 and a fifth at level 6.",
    tags: ["Puzzle", "Block", "Arcade", "Relaxing"],
    status: "live",
    accent: "from-amber-300 via-rose-500 to-violet-800",
    best: "best",
  },
  {
    slug: "gulpington",
    title: "Gulpington",
    tagline: "Please mind the hole.",
    description:
      "You are a hole in a model village, and everything above you is dinner. Start with traffic cones and flower pots, grow with every bite, and work up to cars, buses, houses and the town hall. Something you are almost big enough to swallow is always in sight, with a ring that fills as you get closer. Race seven rival holes for two minutes or clear a whole village on your own, in three villages, with power-ups and eight holes to unlock.",
    tags: ["Arcade", "Action", "Casual", "3D"],
    status: "live",
    accent: "from-violet-400 via-emerald-500 to-amber-300",
    levels: 12,
  },
  {
    slug: "solitaire",
    title: "Solitaire",
    tagline: "Every deal can be won. Can you win it?",
    description:
      "Classic Klondike Solitaire with one promise: every deal is checked before you get it, so each one can be won. Draw one or draw three, tap or drag the cards, and take back as many moves as you like. Hints follow a line that wins, and if you have lost your way the game offers to take you back to where it could still be won. There is a new daily deal for everyone, four tables, large print cards and four suit colours.",
    tags: ["Cards", "Classic", "Relaxing", "Brain"],
    status: "live",
    accent: "from-emerald-400 via-emerald-700 to-rose-600",
    best: "stats.*.score", // draw one and draw three
  },
  {
    slug: "dockfall",
    title: "Dockfall",
    tagline: "Stack the cargo. Send the ship.",
    description:
      "A falling-block puzzle at a container port. The crane lowers cargo into the hold: turn it, slide it and drop it so whole rows fill up. Every full row is lifted onto the ship, ten rows send it to sea, and the next one is faster. Play Endless, race through 40 rows, score all you can in two minutes, or stack in Calm water, where nothing speeds up and you can't lose.",
    tags: ["Puzzle", "Block", "Arcade", "Classic"],
    status: "live",
    accent: "from-amber-300 via-rose-500 to-indigo-700",
    best: "best.endless", // the other modes keep their own bests
  },
  {
    slug: "knuckle-riot",
    title: "Knuckle Riot",
    tagline: "One rooftop. Four fighters. No mercy.",
    description:
      "A 3D fighting game on a rain-soaked rooftop. Pick a fire karate kid, a lightning kicker, a giant wrestler or a steel-armed boxer, and beat the other three. Chain punches and kicks, launch rivals and juggle them in the air, smash them off the wall, throw them when they block, and end it with a super move that takes over the whole screen. Three levels against the computer, two players on one keyboard, and a training mode.",
    tags: ["Action", "Arcade", "3D", "Multiplayer"],
    status: "live",
    accent: "from-yellow-300 via-orange-500 to-red-600",
    levels: 3,
  },
  {
    slug: "farwheel",
    title: "Farwheel",
    tagline: "A car, a full tank and worlds that never end.",
    description:
      "An open-world drive with no edge. Take a small rover anywhere you like: down winding highways, over dunes, through glowing forests and across the sea. Boost, hop and glide on fold-out wings, pick up shards and fuel, scan strange plants and animals, find lost freighters and old monoliths, and wake star gates that lead to new worlds under new skies.",
    tags: ["Racing", "Adventure", "3D", "Relaxing"],
    status: "live",
    accent: "from-teal-400 via-amber-300 to-orange-500",
    best: "best", // points, the most in any journey
  },
  {
    slug: "bumper-cup",
    title: "Bumper Cup",
    tagline: "Dodgem cars. One ball. No brakes.",
    description:
      "Football with dodgem cars at a night funfair. Drive up the walls and over the ceiling, boost, jump and flip into the ball. Good play fills a hype ring, and a full ring turns your next flip into a burning Screamer. Beat twelve rivals to win the cup, or play quick matches, 2 v 2 and two players on one keyboard, in four arenas with their own ground and gravity.",
    tags: ["Sports", "Arcade", "Action", "Physics", "Multiplayer"],
    status: "live",
    accent: "from-red-400 via-amber-300 to-sky-500",
    levels: 12,
  },
  {
    slug: "patchlands",
    title: "Patchlands",
    tagline: "Loop your thread. Claim the quilt.",
    description:
      "A land-grab game on a cutting mat. Steer a spool of thread out of your patch and loop back home to sew everything inside into your land. Cross a rival's loose thread and their whole patch comes apart, but yours can be snipped too. Eight to fourteen rivals at five levels, from sleepy Rookies to Masters, on Easy, Medium, Hard, Elite or Adaptive, with power-ups, sixteen fabrics and three mats.",
    tags: ["Arcade", "Action", "Strategy", "Casual"],
    status: "live",
    accent: "from-rose-300 via-amber-300 to-teal-500",
    levels: 5,
  },
  {
    slug: "broadside",
    title: "Broadside",
    tagline: "Hide your fleet. Sink theirs.",
    description:
      "A one-on-one naval battle. Hide your fleet, then trade shots across the water until one side has nothing left afloat. Four computer ranks from a trigger-happy Recruit to an Admiral that plots every square, grids from 8x8 to 14x14, a Tactical mode with sonar, torpedoes and artillery, and pass-and-play for two people on one device.",
    tags: ["Strategy", "Logic", "Brain"],
    status: "live",
    accent: "from-amber-300 via-sky-500 to-slate-700",
    best: "best",
  },
  {
    slug: "mind-meter",
    title: "Mind Meter",
    tagline: "Nine tests. One brain. Where do you rank?",
    description:
      "Nine quick brain tests: reaction time, aim, sequence memory, digit span, visual memory, word memory, the chimp test, the Stroop colour test and Tap Storm click speed from 10 seconds to 10 minutes. Every result shows the share of people you beat, your rank among players, a brain map and a fact about the brain.",
    tags: ["Brain", "Puzzle", "Casual"],
    status: "live",
    accent: "from-fuchsia-400 via-violet-400 to-sky-400",
    best: "brainBest",
  },
  {
    slug: "coil-clash",
    title: "Coil Clash",
    tagline: "Eat. Grow. Outsmart the bots.",
    description:
      "An endless snake arena. Swallow glowing pellets to grow, boost to cut others off and turn every snake that crashes into you into a feast. Bots come with six brains, from sleepy Noodles to Apex predators that predict your path and coil around you. Ranks without end, power-ups, a live leaderboard and sixteen skins.",
    tags: ["Arcade", "Action", "Casual"],
    status: "live",
    accent: "from-emerald-300 via-sky-400 to-fuchsia-400",
    best: "best",
  },
  {
    slug: "snake-fill",
    title: "Snake Fill",
    tagline: "Grow. Coil. Fill every tile.",
    description:
      "A modern snake game with one big goal: cover every tile of the board. Swipe to steer, chain quick bites into combos, and level up endlessly as the snake speeds up and walls drop in. Five worlds with their own look and rules (Garden, Dunes, Frost, Neon and Inferno), golden fruit, power-ups, fill medals, missions, a daily gift and twelve skins.",
    tags: ["Arcade", "Classic", "Casual"],
    status: "live",
    accent: "from-lime-300 via-emerald-400 to-sky-400",
    best: "best.*.score",
  },
  {
    slug: "knife-toss",
    title: "Knife Toss",
    tagline: "Aim true. Never hit a knife.",
    description:
      "A calm, satisfying knife-throwing game. Tap to throw into a spinning target without touching another knife, hit gems on the rim, and shatter the target with your last throw. Swinging, stop-and-go and jumpy spins, steel plates, orbiting pebbles and ten bosses that each drop a new knife. 100 levels, an Endless run and a daily challenge.",
    tags: ["Arcade", "Casual", "Timing"],
    status: "live",
    accent: "from-indigo-400 via-rose-300 to-amber-300",
    levels: 100,
    best: "endless",
  },
  {
    slug: "stack-tower",
    title: "Stack Tower",
    tagline: "Drop it. Slice it. Build to the clouds.",
    description:
      "A 3D stacking game on a floating island. Tap to drop each sliding slab onto the tower; overhangs are sliced off and perfect drops grow your slab back. Diagonal glides, ice, wind, golden and heavy slabs, crumbling edges, scanner drones and power orbs. 100 levels, an Endless climb and a daily tower.",
    tags: ["Arcade", "3D", "Casual"],
    status: "live",
    accent: "from-sky-300 via-rose-300 to-amber-300",
    levels: 100,
    best: "endless",
  },
  {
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
  },
  {
    slug: "fickle-floor",
    title: "Fickle Floor",
    tagline: "Reach the door. The room cheats.",
    description:
      "A one-screen troll platformer where the level is out to get you. Floors drop, spikes pop up, doors run away, ceilings crush, gravity flips and controls reverse. 60 hand-made rooms across six worlds, from Meadow to The Void.",
    tags: ["Platformer", "Arcade", "Troll"],
    status: "live",
    accent: "from-emerald-300 via-lime-300 to-orange-400",
    levels: 60,
  },
  {
    slug: "crowd-surge",
    title: "Crowd Surge",
    tagline: "Multiply your crowd. Storm the fort.",
    description:
      "A 3D crowd runner over five island tracks. Steer through number gates to multiply your crowd, dodge saws, spike pads and hammers, crush rival crowds, storm the fort and climb ten multiplier steps for coins and skins.",
    tags: ["Arcade", "Runner", "3D"],
    status: "live",
    accent: "from-emerald-300 via-sky-400 to-orange-400",
    levels: 5,
  },
  {
    slug: "rink-rush",
    title: "Rink Rush",
    tagline: "Fast air hockey on ice. Beat the bots.",
    description:
      "Fast air hockey on a glossy ice rink against bots that get sharper tier by tier: Rookie, Pro, Ace, Elite and Legend, from easy to insane. 25 career matches, each first to a target score, plus quick matches at any difficulty. Bank shots, speed readouts and slow-motion match points.",
    tags: ["Arcade", "Sports", "Physics"],
    status: "live",
    accent: "from-sky-300 via-blue-500 to-orange-500",
    levels: 25,
  },
  {
    slug: "sticker-slide",
    title: "Sticker Slide",
    tagline: "Slide the tiles. Collect the stickers.",
    description:
      "A sliding picture puzzle with cute stickers: slide numbered tiles into their slots to finish each picture and add it to your sticker book. Shaped boards, spare parking slots, frozen tiles, rail tiles and tiles without numbers across five chapters. 50 levels from easy to very hard.",
    tags: ["Puzzle", "Brain", "Relaxing"],
    status: "live",
    accent: "from-pink-300 via-rose-400 to-fuchsia-500",
    levels: 50,
  },
  {
    slug: "tiltwood",
    title: "Tiltwood",
    tagline: "Tilt the board. Roll the marble home.",
    description:
      "A 3D wooden labyrinth: tilt the board with your phone, a joystick or the mouse and roll a steel marble past the holes into the glowing cup. Grab keys to lower gates, save checkpoints and glide over frost and moss across five worlds. 30 levels.",
    tags: ["Arcade", "Physics", "Relaxing"],
    status: "live",
    accent: "from-amber-200 via-orange-400 to-rose-500",
    levels: 30,
  },
  {
    slug: "dig-drop",
    title: "Dig & Drop",
    tagline: "Dig the sand. Sort the balls.",
    description:
      "A physics puzzle: dig tunnels through the sand so every coloured ball rolls into the matching jar. 50 levels from very easy to master.",
    tags: ["Puzzle", "Physics", "Brain"],
    status: "live",
    accent: "from-amber-300 via-orange-400 to-rose-500",
    levels: 50,
    react: true,
  },
  {
    slug: "pipe-bloom",
    title: "Pipe Bloom",
    tagline: "Turn the pipes. Make it bloom.",
    description:
      "A pipe-turning water puzzle: tap pipes to join the tap to a dry flower bed and watch the water rush through. Route around rocks, bolted, cracked and one-way pipes, ice and linked gears in as few taps as you can. 50 levels.",
    tags: ["Puzzle", "Brain", "Relaxing"],
    status: "live",
    accent: "from-sky-300 via-cyan-400 to-emerald-500",
    levels: 50,
  },
  {
    slug: "loot-lasso",
    title: "Loot Lasso",
    tagline: "Draw a loop. Haul the loot.",
    description:
      "A rope-drawing treasure puzzle: draw one loop from Rocco the raccoon around the gems he needs, and the rope cinches tight and hauls them up. Leave the junk, rescue Pip the bunny, and dodge thorns, lava, bombs, saws and fire vents. 30 levels.",
    tags: ["Puzzle", "Physics", "Brain"],
    status: "live",
    accent: "from-yellow-300 via-amber-400 to-orange-600",
    levels: 30,
  },
  {
    slug: "mowbot",
    title: "Mowbot",
    tagline: "Swipe to roll. Mow it all.",
    description:
      "A sliding maze puzzle: swipe a little robot mower across the lawn until every patch of grass is cut. Dodge saw blades, ponds, spikes and patrol saws; use mud, arrow pads, portals and gates. 45 levels.",
    tags: ["Puzzle", "Maze", "Brain"],
    status: "live",
    accent: "from-lime-300 via-green-500 to-emerald-600",
    levels: 45,
  },
  {
    slug: "tile-tales",
    title: "Tile Tales",
    tagline: "Swap the tiles. Snap the scene.",
    description:
      "A picture tile puzzle: swap tiles to rebuild 10 illustrated scenes. Tiles that belong together snap into one piece and move as a group. From 20 to 70 tiles.",
    tags: ["Puzzle", "Relaxing", "Brain"],
    status: "live",
    accent: "from-amber-200 via-orange-400 to-rose-500",
    levels: 10,
  },
  {
    slug: "water-sort",
    title: "Water Sort",
    tagline: "Pour, stack, sort every colour.",
    description:
      "A liquid sorting puzzle: pour coloured water between glass tubes until each one holds a single colour. 40 hard levels up to 12 colours, with mystery layers and one-spare-tube challenges.",
    tags: ["Puzzle", "Sorting", "Brain"],
    status: "live",
    accent: "from-sky-300 via-blue-500 to-fuchsia-500",
    levels: 40,
  },
  {
    slug: "buzz-off",
    title: "Buzz Off",
    tagline: "Draw a shield. Survive the swarm.",
    description:
      "A draw-to-save physics puzzle: draw one line to shield a little hamster from angry bees, let go and hold out for 10 seconds while the swarm pushes and searches for gaps. 30 levels with water, lava, spikes, ice, rocks and rafts.",
    tags: ["Puzzle", "Physics", "Cute"],
    status: "live",
    accent: "from-yellow-200 via-amber-400 to-orange-500",
    levels: 30,
  },
  {
    slug: "trail",
    title: "Trail",
    tagline: "One line. Every square. In order.",
    description:
      "A logic puzzle: draw one line that fills every square of the grid and passes through the numbers in order, around the walls. 20 levels from 4×4 to 8×8.",
    tags: ["Puzzle", "Logic", "Brain"],
    status: "live",
    accent: "from-teal-300 via-sky-500 to-violet-600",
    levels: 20,
    react: true,
  },
  {
    slug: "twofold",
    title: "Twofold",
    tagline: "Merge the pairs. Fold it to one.",
    description:
      "A number puzzle: drag a tile onto a matching neighbour to merge them into one tile of double value, until the whole board folds into a single tile. 20 levels from 3×3 to 6×5.",
    tags: ["Puzzle", "Numbers", "Brain"],
    status: "live",
    accent: "from-fuchsia-400 via-violet-500 to-indigo-600",
    levels: 20,
    react: true,
  },
  {
    slug: "wordwind",
    title: "Wordwind",
    tagline: "Find the words. Wind through every square.",
    description:
      "A word puzzle: each outlined region hides one themed word. Trace it so it winds through every square of its region. 20 themed levels from 4×4 to 7×7.",
    tags: ["Puzzle", "Words", "Brain"],
    status: "live",
    accent: "from-emerald-300 via-teal-500 to-cyan-600",
    levels: 20,
    react: true,
  },
  {
    slug: "parcel",
    title: "Parcel",
    tagline: "Split the grid. One clue per patch.",
    description:
      "A logic puzzle: split the grid into rectangles so each holds exactly one clue, matching the clue's shape and size. 20 levels from 5×5 to 9×10.",
    tags: ["Puzzle", "Logic", "Brain"],
    status: "live",
    accent: "from-amber-300 via-orange-500 to-rose-500",
    levels: 20,
    react: true,
  },
  {
    slug: "lumen-board",
    title: "Lumen Board",
    tagline: "Turn the wires. Light every bulb.",
    description:
      "A circuit puzzle: tap tiles to turn the copper wires and carry power from the plug to every light bulb. 20 levels from 3×3 to 8×9.",
    tags: ["Puzzle", "Logic", "Circuit"],
    status: "live",
    accent: "from-emerald-400 via-teal-600 to-emerald-900",
    levels: 20,
    zeroBased: true,
  },
  {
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
  },
  {
    slug: "glaze",
    title: "Glaze",
    tagline: "Turn the tiles. Close every loop.",
    description:
      "A relaxing loop puzzle: rotate tiles of curved lines until every end meets another and the pattern closes, then watch it fire into gold. 25 levels with pinned, double-turn and twin tiles.",
    tags: ["Puzzle", "Relaxing", "Brain"],
    status: "live",
    accent: "from-sky-200 via-blue-400 to-blue-800",
    levels: 25,
    zeroBased: true,
  },
  {
    slug: "sprout-splash",
    title: "Sprout Splash",
    tagline: "Dig the dirt. Guide the water.",
    description:
      "A water physics puzzle: dig tunnels so the flowing water reaches a thirsty sprout, collecting flowers on the way, past moss, toxic ooze, gates and lava. 30 levels.",
    tags: ["Puzzle", "Physics", "Brain"],
    status: "live",
    accent: "from-sky-300 via-blue-500 to-orange-400",
    levels: 30,
  },
  {
    slug: "neon-link",
    title: "Neon Link",
    tagline: "Link every pair. Fill every cell.",
    description:
      "A connect-the-dots line puzzle: join each pair of matching dots with a glowing line, never cross, and fill the whole board. 30 levels up to 12×12 with walls, bridges and colour gates.",
    tags: ["Puzzle", "Logic", "Brain"],
    status: "live",
    accent: "from-fuchsia-500 via-violet-600 to-cyan-400",
    levels: 30,
  },
  {
    slug: "loop-line",
    title: "Loop Line",
    tagline: "Draw the rails. Time the trains.",
    description:
      "A train timing puzzle: draw rails between matching stations, press Go and get every train home without a crash, drawing loops to make one wait. 25 levels with obstacles, express trains and patrols.",
    tags: ["Puzzle", "Timing", "Brain"],
    status: "live",
    accent: "from-teal-200 via-sky-400 to-red-400",
    levels: 25,
  },
  {
    slug: "still-bug",
    title: "Still Bug",
    tagline: "Every bug twitches. Except one.",
    description:
      "An observation game: a board full of detailed, twitching insects, and one that never moves. Find it before the clock runs out. 30 levels with decoys, tiny bugs, a drifting camera and crawling insects.",
    tags: ["Puzzle", "Observation", "Brain"],
    status: "live",
    accent: "from-stone-200 via-amber-300 to-red-500",
    levels: 30,
  },
  {
    slug: "fair-slice",
    title: "Fair Slice",
    tagline: "Tap to cut. Make it fair.",
    description:
      "A cutting game: a knife circles the cake, pizza or roti and you tap to slice. Every piece must be the same size. 45 levels with 14 foods, reversing knives, spinning plates, off-centre cuts and candles to avoid.",
    tags: ["Puzzle", "Timing", "Casual"],
    status: "live",
    accent: "from-amber-100 via-rose-300 to-red-500",
    levels: 45,
  },
  {
    slug: "critter-crate",
    title: "Critter Crate",
    tagline: "Pack the critters in the box.",
    description:
      "A block-fitting puzzle with squishy animal pieces: drag foxes, pandas, frogs and friends into the cardboard crate until every square is filled. 45 levels with bigger crates and critters you must turn.",
    tags: ["Puzzle", "Block", "Cute"],
    status: "live",
    accent: "from-teal-200 via-amber-300 to-orange-500",
    levels: 45,
  },
  {
    slug: "picto-sums",
    title: "Picto Sums",
    tagline: "What is each picture worth?",
    description:
      "Picture maths brain teasers: work out what each fruit, sweet or critter is worth, then solve the last line. Count carefully and do × first. 100 levels from Easy to Genius.",
    tags: ["Puzzle", "Math", "Brain"],
    status: "live",
    accent: "from-amber-200 via-rose-400 to-violet-500",
    levels: 100,
  },
  {
    slug: "brick-breach",
    title: "Brick Breach",
    tagline: "Hit the gap, carve the wall.",
    description:
      "A satisfying brick-breaker: bounce the ball through a narrow gap into a channel carved in a giant wall, slip past the yellow keys and watch it carve through every brick. 30 levels.",
    tags: ["Arcade", "Brick breaker", "Satisfying"],
    status: "live",
    accent: "from-teal-300 via-rose-500 to-fuchsia-700",
    levels: 30,
  },
  {
    slug: "double-take",
    title: "Double Take",
    tagline: "Spot every difference.",
    description:
      "A relaxing spot-the-difference game with 40 levels across 14 storybook scenes, from 3 differences to 10: missing things, new colours and tiny details.",
    tags: ["Puzzle", "Relaxing", "Cute"],
    status: "live",
    accent: "from-orange-200 via-pink-300 to-sky-300",
    levels: 40,
  },
  {
    slug: "sizzle-sort",
    title: "Sizzle Sort",
    tagline: "Three on the grill. Order up!",
    description:
      "A night-market grill-sorting puzzle: drag skewers between grills and line up three of a kind to serve them before the clock runs out. Covered grills, ice, charcoal and foil surprises. 60 levels.",
    tags: ["Puzzle", "Match 3", "Sorting"],
    status: "live",
    accent: "from-orange-400 via-rose-500 to-fuchsia-700",
    levels: 60,
  },
  {
    slug: "stardrop",
    title: "Veggie Drop",
    tagline: "Drop, merge, grow a pumpkin.",
    description:
      "A cute drop-and-merge game: two of a kind become something bigger, from a tiny pea to a crowned pumpkin. 20 kawaii veggies, endless play: fill the jar to the brim and beat your high score.",
    tags: ["Casual", "Physics", "Relaxing"],
    status: "live",
    accent: "from-amber-400 via-orange-500 to-rose-500",
    best: "*.score",
    react: true,
    saveKey: "oolo.stardrop.scores.v1",
  },
  {
    slug: "snapfit",
    title: "Snapfit",
    tagline: "Slide the blocks. Snap the pictures.",
    description:
      "A sliding picture puzzle: every picture is cut into pieces and scattered across colourful blocks. Slide the blocks through the gaps, line the pieces up and watch each picture snap together. Plan around arrow, bolted and frozen blocks before the timer runs out. 30 levels.",
    tags: ["Puzzle", "Brain", "Relaxing"],
    status: "live",
    accent: "from-violet-400 via-indigo-500 to-sky-500",
    levels: 30,
  },
  {
    slug: "2048",
    title: "2048",
    tagline: "Slide. Merge. Reach the sun.",
    description:
      "The classic number merging puzzle. Slide every tile at once, join matching numbers and double your way from 2 to 2048 and beyond. Each new highest tile lifts the scene from the sea floor past islands and clouds to the sun at 2048, each merge sends a ripple across the board, and every number plays its own soft mallet note. Three undos per game, and your board is saved when you leave.",
    tags: ["Puzzle", "Numbers", "Relaxing"],
    status: "live",
    accent: "from-amber-300 via-rose-500 to-indigo-600",
    best: "best",
  },
  {
    slug: "sunpane",
    title: "Sunpane",
    tagline: "Fill a line. Let the light in.",
    description:
      "An endless block puzzle. Drag glossy blocks onto an 8 by 8 board and fill a row or column to burst it into light and tumbling cubes. Streaks multiply your score, and the sky behind the board moves from first light to the northern lights. No timer: the run goes on as long as you can make room.",
    tags: ["Puzzle", "Block", "Relaxing"],
    status: "live",
    accent: "from-amber-300 via-rose-500 to-violet-600",
    best: "best",
  },
  {
    slug: "jigsaw",
    title: "Jigsaw Puzzle",
    tagline: "Pick a photo. Pick your pieces.",
    description:
      "Jigsaw puzzles made from beautiful photos of animals, places and flowers. Choose one of 20 pictures and how hard it should be, from 12 big pieces to 300 small ones. Pieces click together on the table or in the picture, and an unfinished puzzle waits until you come back.",
    tags: ["Puzzle", "Picture", "Relaxing"],
    status: "live",
    accent: "from-teal-300 via-emerald-500 to-cyan-700",
    levels: 20,
  },
  {
    slug: "last-card",
    title: "Last Card",
    tagline: "Match it. Stack it. Call it.",
    description:
      "The classic colour and number card game, for you and three or four bots. Match the top card, hit the next player with a Skip, a Reverse or a +4, and stack draw cards until someone has to take them all. Call your last card before a bot notices, and catch the bots when they forget. Three bot levels, quick rounds, and a table that takes on the colour in play.",
    tags: ["Cards", "Strategy", "Casual"],
    status: "live",
    accent: "from-rose-400 via-amber-400 to-blue-600",
    best: "best",
  },
  {
    slug: "chess",
    title: "Chess",
    tagline: "Seven bots. One ladder. Your move.",
    description:
      "Classic chess against seven bots with their own faces, words and style, from Pip the beginner (400) to Octavia the grandmaster (2450). Choose your colour and a clock from 1 to 15 minutes, score points for fast wins and spare time, earn three stars per bot, and go through every game afterwards with a move-by-move review.",
    tags: ["Strategy", "Board", "Brain"],
    status: "live",
    accent: "from-lime-300 via-green-600 to-stone-800",
    levels: 7,
  },
  {
    slug: "carrom",
    title: "Carrom",
    tagline: "Pull back. Let go. Pocket the lot.",
    description:
      "The board game of flicked coins, for two to four players. Slide the striker along your base line, pull back and let go, and send your coins into the corner pockets. Cover the queen before anyone can finish. Real sliding, knocking and spin, wooden sounds, and bots on Easy, Medium, Hard, Elite or Adaptive, which follows your play shot by shot. Classic white against black, or a game for points. Earn new strikers, and carry on with an unfinished board later.",
    tags: ["Board", "Physics", "Multiplayer"],
    status: "live",
    accent: "from-amber-200 via-orange-500 to-teal-700",
    levels: 5,
  },
  {
    slug: "business-tycoon",
    title: "Business Tycoon",
    tagline: "Buy cities. Build hotels. Own the map.",
    description:
      "The Indian business board game for two to four players. Roll the dice round 20 cities from Patna to Mumbai, buy what you land on or bid for it, and collect rent in rupees. Complete a region to build houses and hotels, trade with the others, and take your chances with Kismat and Khazana cards. Play with friends on one device or with bots on Easy, Medium, Hard, Elite or Adaptive, which follows how you play. Choose a quick game, a normal one, or play until one is left.",
    tags: ["Board", "Strategy", "Multiplayer"],
    status: "live",
    accent: "from-amber-300 via-pink-600 to-rose-950",
    levels: 5,
  },
  {
    slug: "deedhaven",
    title: "Deedhaven",
    tagline: "Buy plots. Build up. Catch the wind.",
    description:
      "A property trading game in a little harbour town, for two to four players. Sail round 28 squares, buy plots from Eel Alley to Admiral's Folly, and build houses floor by floor to raise the rent. Spend wind tokens to choose where you land, seal a secret bid in auctions, hang the lanterns over your best district and trade with the others. Play with friends on one device or with bots on Easy, Medium, Hard, Elite or Adaptive, which follows how you play. Choose from five colour themes.",
    tags: ["Board", "Strategy", "Multiplayer"],
    status: "live",
    accent: "from-amber-200 via-teal-500 to-cyan-950",
    levels: 5,
  },
  {
    slug: "moon-market",
    title: "Moon Market",
    tagline: "Open stalls. Collect fees. Mind the raccoon.",
    description:
      "A fast card game about property at a night bazaar, for you and one to three bots. Open stalls from Moss Tea to Wishing Crystals and be the first with three full lanes. Collect fees, fill your till, sneak and swap single stalls or move a rival's whole lane away overnight, and chase off what they play against you with a loud Shoo! The moon grows every round, and when it is full, the fee of every lane goes up. Bots play on Easy, Medium, Hard, Elite or Adaptive, which follows how you play.",
    tags: ["Cards", "Strategy"],
    status: "live",
    accent: "from-amber-200 via-violet-500 to-indigo-950",
    levels: 5,
  },
  {
    slug: "ludo",
    title: "Ludo",
    tagline: "Roll a six. Run for home.",
    description:
      "The classic board game for two to four players. Play against computer players on three levels, or pass one device round with friends. Roll a six to leave the yard, capture whoever is in your way, rest on the stars and bring all four tokens home. One fair die for everyone, a quick game for short breaks, and unfinished games are saved.",
    tags: ["Board", "Classic", "Casual"],
    status: "live",
    accent: "from-red-400 via-amber-300 to-blue-500",
    levels: 3,
  },
  {
    slug: "hop-and-crown",
    title: "Hop & Crown",
    tagline: "Checkers. Jump them all. Wear the crown.",
    description:
      "Checkers, also called draughts, against five bots: Easy, Medium, Hard, Elite and Echo, who adapts to how well you play. Jumps are compulsory and chain into multi-jumps, and a piece that reaches the far row is crowned a king. Choose classic or flying kings and one of six boards, from plum to classic black and white. Undo, hints, a move book and saved games included.",
    tags: ["Board", "Strategy", "Classic"],
    status: "live",
    accent: "from-rose-200 via-pink-700 to-amber-500",
    levels: 5,
  },
  {
    slug: "oak-and-ivory",
    title: "Oak & Ivory",
    tagline: "Backgammon on warm wood. Roll, race, bear off.",
    description:
      "Backgammon on a wooden board with ivory and ebony checkers. Play a bot on Easy, Medium, Hard, Elite or Adaptive, which reads how well you move and plays just above you, or pass one device between two players. Matches to 1, 3, 5 or 7 points with gammons and backgammons. Tap or drag checkers, see every legal move, undo, ask for a hint, and pick up a saved match where you left it.",
    tags: ["Board", "Strategy", "Classic"],
    status: "live",
    accent: "from-amber-200 via-orange-700 to-stone-900",
    levels: 5,
  },
  {
    slug: "dots-and-boxes",
    title: "Dots and Boxes",
    tagline: "Draw lines, close boxes and claim the most squares.",
    description:
      "The pencil-and-paper classic for two to four players. Take turns drawing one line between dots, close the fourth side of a box to claim it and go again, and finish with the most squares. Play against computer players on Easy, Medium, Hard, Elite or Adaptive, which follows how well you play, or pass one device round with friends. Boards from 3x3 to 7x7, and unfinished games are saved.",
    tags: ["Board", "Strategy", "Classic"],
    status: "live",
    accent: "from-pink-300 via-rose-500 to-fuchsia-700",
    levels: 5,
  },
  {
    slug: "crater-duel",
    title: "Crater Duel",
    tagline: "Aim. Power up. Bury your rival.",
    description:
      "A tank artillery duel. Set your angle and power, drive to a better spot and pick from 20 weapons: bouncing shells, rollers, burrowers, air strikes, seekers, dirt to bury your rival and jump jets to escape. Play bots from Easy to Elite, an Adaptive bot that learns how you play, a friend on one device, or practise on a target. Wind, five landscapes and craters that really change the ground.",
    tags: ["Action", "Strategy", "Multiplayer"],
    status: "live",
    accent: "from-sky-300 via-emerald-400 to-amber-600",
    levels: 5,
  },
  {
    slug: "kettle-corps",
    title: "Kettle Corps",
    tagline: "Full steam. No lids. Last pot standing.",
    description:
      "A retro jetpack shooter where steam-powered kitchenware fights it out in an abandoned tea factory. Fly on your own steam, dash, smash crates and walls, and bat shots back with a skillet. Pick from 12 weapons, from the Pepper Mill to the Pressure Cooker, and three things to throw. Face 1 to 20 bots on Easy, Medium, Hard, Elite or Adaptive, or mix the levels yourself.",
    tags: ["Action", "Arcade", "Skill"],
    status: "live",
    accent: "from-amber-200 via-orange-500 to-slate-800",
    levels: 5,
  },
  {
    slug: "hill-hopper",
    title: "Hill Hopper",
    tagline: "Two pedals. One tank. How far can you go?",
    description:
      "A hill climb driving game with real bounce. Balance gas and brake over dunes, ice and moon craters, tilt in the air to land on your wheels, and reach the next fuel can before the tank runs dry. Earn coins for flips, wheelies and distance. Unlock four scenes and four vehicles, upgrade engine, suspension, tyres and tank, and set the springs the way you like them.",
    tags: ["Racing", "Physics", "Arcade", "Skill"],
    status: "live",
    accent: "from-sky-300 via-lime-400 to-orange-600",
    best: "best.*", // the furthest in each scene
  },
  {
    slug: "ninefold",
    title: "Ninefold",
    tagline: "Sudoku, one calm world at a time.",
    description:
      "A colourful Sudoku with 60 puzzles in six worlds, from gentle Daybreak to masterful Aurora. Fill every row, column and 3x3 box with the numbers 1 to 9. Pencil in notes, take back moves, and ask for hints that explain the next step instead of just giving the answer. Every puzzle has exactly one solution.",
    tags: ["Puzzle", "Logic", "Brain"],
    status: "live",
    accent: "from-orange-300 via-rose-400 to-violet-600",
    levels: 60,
  },
  {
    slug: "hangman",
    title: "Hangman",
    tagline: "Guess the word before the drawing is done.",
    description:
      "The classic word guessing game with 1,000 words, sorted from Easy to Hard. Read the category and the one-word hint, guess one letter at a time and solve the word before six mistakes finish the stick figure. Then see what the word means. Earn up to three stars per level, ask for a letter when you are stuck, or play endless random words in the word generator and build a streak.",
    tags: ["Puzzle", "Words", "Casual"],
    status: "live",
    accent: "from-amber-200 via-orange-400 to-rose-500",
    levels: 1000,
  },
  {
    slug: "wordgrove",
    title: "Wordgrove",
    tagline: "Grow words. Score big. Climb 100 levels.",
    description:
      "A crossword tile game on a 15 by 15 board with bonus squares. Lay letter tiles from your rack to build words that cross the ones already there, land on double and triple squares and use all seven tiles for a 40-point bonus. Climb 100 levels from Easy to Elite: reach a score in a few turns, play one long word, or beat a grove bot. Or play a full quick match against a bot on four levels.",
    tags: ["Puzzle", "Words", "Board"],
    status: "live",
    accent: "from-amber-200 via-emerald-600 to-green-900",
    levels: 100,
  },
  {
    slug: "guesswork",
    title: "Guesswork",
    tagline: "Five letters. Six tries. Crack the word.",
    description:
      "Find the hidden five-letter word in six guesses. Every guess colours its tiles: green for a letter in the right spot, gold for one that belongs somewhere else and grey for one that is not in the word. Play the daily word, the same for everyone, and keep a day streak, or play endless free rounds. Hard mode, high-contrast colours, a result grid to share, and an on-screen keyboard you can hide when you type on your own.",
    tags: ["Puzzle", "Words", "Brain"],
    status: "live",
    accent: "from-emerald-300 via-teal-500 to-amber-400",
    noScore: true, // it keeps a streak
  },
  {
    slug: "marble-mosaic",
    title: "Marble Mosaic",
    tagline: "Roll the marble. Paint every tile.",
    description:
      "A roll-and-paint puzzle. Swipe and the glass marble rolls until it hits a wall, colouring every tile on its way. Paint the whole board to finish the mosaic, in as few moves as you can. 60 levels in six colourful worlds, with undo, hints and a warning when there is no way left to finish.",
    tags: ["Puzzle", "Brain", "Relaxing"],
    status: "live",
    accent: "from-orange-200 via-rose-400 to-teal-500",
    levels: 60,
  },
  {
    slug: "skyfin",
    title: "Skyfin",
    tagline: "Swim the sky. Slip between the spires.",
    description:
      "A one-tap flying game about a little fish that swims through the sky. Tap to swim up, let go to sink, and slip through the gaps between floating rock spires. The gaps get tighter, some spires start to move, and the sky turns from day to dusk to a night full of stars. Win four medals and unlock new fish.",
    tags: ["Arcade", "Skill", "Casual"],
    status: "live",
    accent: "from-sky-300 via-cyan-500 to-indigo-700",
    best: "best",
  },
  {
    slug: "hedgerow-run",
    title: "Hedgerow Run",
    tagline: "Three lanes. One hare. Mind the geese.",
    description:
      "An endless runner down a country lane. Switch lanes, jump hay bales and wandering geese, roll under the bunting, run up ramps onto the hay carts and dodge tractors coming the other way. The lane goes from morning meadows to golden fields to a firefly-lit dusk. Grab magnets, spring boots and double coins, finish missions to raise your score multiplier, and spend your coins on new runners, scarves and longer power-ups.",
    tags: ["Arcade", "Action", "Skill", "Casual"],
    status: "live",
    accent: "from-sky-300 via-lime-400 to-amber-500",
    best: "best",
  },
  {
    slug: "snakes-and-ladders",
    title: "Snakes & Ladders",
    tagline: "Climb the ladders. Dodge the snakes. Reach 100.",
    description:
      "The classic race to square 100 for up to five players: you and friends on one device against one to four bots. Roll the die, climb ladders of every length and slide down long and short snakes. Three boards, from a gentle Meadow full of ladders to a Volcano of long snakes, an Exact roll or Bounce back finish, a roll again on every six and stars for winning in few rolls. Unfinished games are saved.",
    tags: ["Board", "Classic", "Casual"],
    status: "live",
    accent: "from-lime-300 via-emerald-500 to-amber-500",
    levels: 3,
  },
  {
    slug: "corner-pocket",
    title: "Corner Pocket",
    tagline: "Line it up. Pull back. Sink it.",
    description:
      "Pool with real ball physics for two to four players. Play 8 Ball, alone or two against two, 9 Ball, or Cutthroat for three. Pull the cue back, put spin on the cue ball and watch the balls roll, knock and drop into the tray. Take on bots from Easy to Elite, an Adaptive bot that follows how you play, or friends on one device.",
    tags: ["Sports", "Skill", "Multiplayer"],
    status: "live",
    accent: "from-emerald-300 via-green-600 to-amber-800",
    levels: 5,
  },
  {
    slug: "beasts-vs-aliens",
    title: "Beasts vs Aliens",
    tagline: "Plant the farm. Hold the lanes. Save the barn.",
    description:
      "A lane defense game on a farm. Purple space aliens march out of the woods towards the barn, and you plant farm animals on a five-lane field to stop them: hens and cows for energy, porcupines, owls and llamas that shoot, bees that hunt, tortoises and bears that hold the line, and skunks, moles, goats, roosters and glowbugs with tricks of their own. Ten levels on a sunny farm, a night farm and a stormy moor, with rocks, mud, lightning, fog and a Mothership at the end.",
    tags: ["Strategy", "Action", "Casual"],
    status: "live",
    accent: "from-lime-300 via-green-500 to-violet-700",
    levels: 10,
  },
  {
    slug: "coming-soon-2",
    title: "Coming soon",
    tagline: "More games every month.",
    description: "",
    tags: ["Arcade"],
    status: "soon",
    accent: "from-slate-400 via-slate-500 to-slate-700",
  },
];

/** Drafts show in `npm run dev`, and in a build made with NEXT_PUBLIC_SHOW_DRAFTS=1. Never set that one on Vercel. */
const SHOW_DRAFTS = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_SHOW_DRAFTS === "1";

/** The games of the site. Every list, page and address is made from this one, so a draft is nowhere on the live site. */
export const LIVE_GAMES = GAMES.filter((g) => g.status === "live" || (SHOW_DRAFTS && g.status === "draft"));

/** Drafts that must not be seen here: next.config.ts also refuses their files in public/. */
export const HIDDEN_DRAFTS = SHOW_DRAFTS ? [] : GAMES.filter((g) => g.status === "draft").map((g) => g.slug);
