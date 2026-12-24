import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 2;

export const game: GameEntry = {
  slug: "beasts-vs-aliens",
  title: "Beasts vs Aliens",
  tagline: "Plant the farm. Hold the lanes. Save the barn.",
  description:
    "A lane defense game on a farm. Purple space aliens march out of the woods towards the barn, and you plant farm animals on a five-lane field to stop them: hens and cows for energy, porcupines, owls and llamas that shoot, bees that hunt, tortoises and bears that hold the line, and skunks, moles, goats, roosters and glowbugs with tricks of their own. Ten levels on a sunny farm, a night farm and a stormy moor, with rocks, mud, lightning, fog and a Mothership at the end.",
  tags: ["Strategy", "Action", "Casual"],
  status: "live",
  accent: "from-lime-300 via-green-500 to-violet-700",
  levels: 10,
};

export const page: GamePage = {
  heading: "Beasts vs Aliens: the farm lane defense game",
  title: "Beasts vs Aliens: Free Lane Defense Game",
  description: "Play Beasts vs Aliens free in your browser: a lane defense game where farm animals guard the barn from space aliens. Pick your animals, plant them on the field and stop every wave across ten levels, night and storm included. Works on phones. No download, no sign-up.",
  short: "Plant farm animals in five lanes and stop the space aliens before they reach the barn.",
  summary: "A lane defense game: plant hens, porcupines, owls, bears and more in five lanes to stop space aliens reaching the barn.",
  genre: [
    "Strategy",
    "Tower defense",
    "Casual"
  ],
  keywords: [
    "beasts vs aliens",
    "lane defense game",
    "tower defense game",
    "farm defense game",
    "animals vs aliens game",
    "strategy game for kids",
    "free tower defense online",
    "defend the barn game",
    "free browser strategy game",
    "Oolo Games"
  ],
  howTo: [
    "Before each level, choose up to eight animals for your tray.",
    "Tap an animal card, then a tile on the field, to plant it. Each animal costs energy and needs a moment to recharge.",
    "Tap the golden eggs and milk churns to collect energy. Hens lay eggs, cows give churns, and by day eggs fall from the sky.",
    "Aliens walk in from the woods on the right. Shooters fire down their own lane, so cover every lane.",
    "If an alien gets past everything, that lane's hay roller flattens it once. A second alien in that lane reaches the barn and the level is lost.",
    "Win a level to unlock the next one and a new animal. On a computer, keys 1 to 8 pick a card and P pauses."
  ],
  faq: [
    {
      q: "Is Beasts vs Aliens free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. It is best with the phone sideways, so the field is bigger."
    },
    {
      q: "How many levels are there?",
      a: "Ten, across three places: four on a sunny farm, three on a night farm and three on a stormy moor. The last one ends with the Mothership."
    },
    {
      q: "How do I get three stars?",
      a: "Win without using any of the hay rollers. Using one or two gives two stars, and more than that gives one."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Unlocked levels, stars and your last choice of animals are kept in your browser, and with your account when you sign in."
    }
  ],
  share: {
    alt: "Beasts vs Aliens, a lane defense game with farm animals and purple space aliens",
    title: "Beasts vs Aliens",
    subtitle: "Plant the farm. Hold the lanes. Save the barn.",
    badge: "Free lane defense"
  }
};

export const seo: GameSeo = {
  kind: "farm lane defense game",
  intro: [
    "Beasts vs Aliens is a lane defense game. A five-lane field lies between a red barn and a wood full of space aliens, and the aliens walk, hop, fly and teleport towards the barn door. You stop them with farm animals: plant one on a tile and it gets to work, laying eggs, firing quills, spitting, buzzing, butting or simply standing in the way.",
    "There are thirteen animals and fourteen kinds of alien. Each level brings in a new animal and new aliens, so the field keeps asking for a different mix. Domeheads wear glass helmets, Shieldbearers block straight shots, Cloakers hide until a Glowbug lights them up, Saucers fly over everything but owls and bees, and Gobblers swallow animals whole.",
  ],
  features: [
    "Ten levels on a sunny farm, a night farm and a stormy moor",
    "Thirteen animals: hen, cow, porcupine, snowy owl, llama, beehive, tortoise, bear, skunk, mole, rooster, goat and glowbug",
    "Fourteen aliens, from the shaggy Blorp to the Mothership boss",
    "Choose up to eight animals before every level",
    "Rocks, mud, craters, lightning and fog change each field",
    "A hay roller in every lane as a last line of defence",
    "Up to three stars per level, and progress saved to your account when you sign in",
  ],
  tips: [
    "Plant hens first. Energy early pays for everything later.",
    "Put walls like the tortoise in front of your shooters, not behind them.",
    "Llama spit sails over shields. Porcupine quills do not.",
    "At night no eggs fall, so bring a cow and a few hens.",
    "One glowbug reveals Cloakers in its own lane and the lanes next to it.",
    "Keep an owl or a beehive ready for Saucers.",
  ],
  faq: [
    { q: "What does the hay roller do?", a: "Each lane has one. The first alien to reach the left edge of a lane sets it rolling, and it flattens every alien in that lane. It only works once per level." },
    { q: "Which animals hit flying aliens?", a: "Only the snowy owl and the beehive's bees. Everything else shoots under a Saucer." },
  ],
};

export const guide: GameGuide = {
  heading: "How to hold the lanes in Beasts vs Aliens",
  paragraphs: [
    "Spend the quiet start on energy. Two or three hens in the back column before the first alien arrives pay for every shooter you need later, and at night, when nothing falls from the sky, a cow is worth her price. Collect every egg as soon as it lands: energy left on the field fades away.",
    "Then read the alien list before the level. Shields mean llamas, Saucers mean owls or bees, Cloakers mean a glowbug in the middle lanes, and a Gobbler means a bear or a lot of firepower. Put tortoises a few tiles in front of your shooters so aliens stop where every quill can reach them, and keep the hay rollers for emergencies: a level won without them is worth three stars.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "tower defense defence lane lanes td farm animals aliens ufo barn hen chicken cow porcupine owl llama bee bear tortoise skunk mole rooster goat strategy waves boss mothership";
