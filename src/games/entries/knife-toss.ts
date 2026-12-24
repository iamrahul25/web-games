import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 61;

export const game: GameEntry = {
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
};

export const page: GamePage = {
  heading: "Knife Toss: aim true, never hit a knife",
  title: "Knife Toss: Knife Throwing Game Online",
  description: "A calm, satisfying knife-throwing game. A target spins in the middle of a dusk-lit stage: tap to throw your knife into it, and never touch a knife that is already there. Hit the gems on the rim, land your last knife and the target bursts apart. 100 levels from Easy to Expert with swinging, stop-and-go, rushing and wild spins, jumpy targets that turn back on every hit, steel plates, orbiting pebbles and smaller targets, plus ten bosses that each drop a new knife. An Endless run, a daily challenge, 22 knives to collect, soft synthesised sound and ambient music. Free in your browser.",
  short: "Tap to throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless and a daily challenge.",
  summary: "Tap to throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless and a daily challenge.",
  genre: [
    "Arcade",
    "Casual",
    "Timing"
  ],
  keywords: [
    "knife throwing game",
    "knife game",
    "throw knives at a spinning target",
    "timing game",
    "tap arcade game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "A target spins in the middle. Tap, click or press Space to throw your knife straight up into it.",
    "Never hit a knife that is already in the target: knife on knife bounces off and ends the try.",
    "Throw every knife in your stack to burst the target. Clear all of a level's targets to win.",
    "Hit the gems on the rim for gems. Hit every gem and finish without a second chance for three stars.",
    "Watch the spin: some targets swing back, rest between spins, rush faster and faster, or turn back every time a knife goes in.",
    "Later levels add steel plates (knives bounce off them) and pebbles that circle the target: throw once a pebble has passed.",
    "Beat the boss on every tenth level to win its knife. Spend gems on more knives or on a second chance.",
    "In Endless you get one log that turns at random and unlimited knives. Fit in as many as you can before you hit one or the log is full."
  ],
  faq: [
    {
      q: "Is Knife Toss free?",
      a: "Yes. Knife Toss is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a boss target every tenth level, plus an Endless run and a new daily challenge every day."
    },
    {
      q: "How do I get new knives?",
      a: "Twelve knives are sold for gems in the Forge, and each of the ten bosses drops its own knife the first time you beat it."
    },
    {
      q: "Does Knife Toss save my progress?",
      a: "Yes. Unlocked levels, stars, gems, knives and your best Endless score are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Knife Toss: aim true, never hit a knife",
    title: "Knife Toss",
    subtitle: "Throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless.",
    badge: "Free arcade game"
  }
};

export const seo: GameSeo = {
  kind: "knife throwing timing game",
  intro: [
    "Knife Toss is a tap-to-throw timing game. A target spins in the middle of the screen and you throw knives into it one at a time. The only rule that matters: never hit a knife that is already there.",
    "Each throw leaves less room for the next one, and the target stops playing fair. It swings back, rests, rushes and turns around when hit. Steel plates and orbiting pebbles arrive later, and every tenth level is a boss that drops a new knife.",
  ],
  features: [
    "100 levels from Easy to Expert",
    "Ten boss targets, each with its own knife to win",
    "Gems on the rim and 22 knives to collect",
    "An Endless log with unlimited knives, and a new daily challenge",
    "One-button control: tap, click or press Space",
  ],
  tips: [
    "Watch one full turn before your first throw on a new target. The rhythm usually repeats.",
    "Space your knives evenly. Clumped knives leave gaps too narrow for the last throws.",
    "On stop-and-go targets, throw while it rests, when you know exactly where the gap will be.",
    "Gems are optional. Clear the level first, then go back for three stars.",
  ],
  faq: [
    { q: "What happens if my knife hits another knife?", a: "It bounces off and ends the try. You can spend gems on a second chance." },
    { q: "Is Knife Toss good for short breaks?", a: "Yes. A level takes well under a minute, and your unlocked levels are saved on your device." },
  ],
};

export const guide: GameGuide = {
  heading: "Reading the spin in Knife Toss",
  paragraphs: [
    "Every target has a personality. Steady ones only ask you to space your throws. Swinging ones change direction, so throw near the turn when they move slowest. Stop-and-go targets give you a clear window, and jumpy ones reverse each time a knife lands, which means your second throw needs a fresh look.",
    "Obstacles change where you can aim rather than when. A steel plate bounces your knife off, and a circling pebble blocks the lane for a moment, so let it pass first. Ten bosses mix these tricks, and beating each one for the first time gives you its knife.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "throw throwing target";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1_000_000;
