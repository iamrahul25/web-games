import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 58;

export const game: GameEntry = {
  slug: "fickle-floor",
  title: "Fickle Floor",
  tagline: "Reach the door. The room cheats.",
  description:
    "A one-screen troll platformer where the level is out to get you. Floors drop, spikes pop up, doors run away, ceilings crush, gravity flips and controls reverse. 60 hand-made rooms across six worlds, from Meadow to The Void.",
  tags: ["Platformer", "Arcade", "Troll"],
  status: "live",
  accent: "from-emerald-300 via-lime-300 to-orange-400",
  levels: 60,
};

export const page: GamePage = {
  heading: "Fickle Floor: a troll platformer where the level cheats",
  title: "Fickle Floor: Troll Platformer Game Online",
  description: "A one-screen troll platformer where the room is out to get you. Floors drop away, spikes pop up, doors run off, ceilings crush, gravity flips and controls reverse. Sixty hand-made rooms across six worlds, from Meadow to The Void, each with its own nasty surprise. Die, learn the trick, and beat it. Free in your browser.",
  short: "Run, jump and reach the door, while the room drops floors, pops spikes and moves the door. 60 trap-filled rooms.",
  summary: "Run, jump and reach the door, while the room drops floors, pops spikes and moves the door. 60 trap-filled rooms.",
  genre: [
    "Platformer",
    "Arcade",
    "Puzzle"
  ],
  keywords: [
    "troll platformer",
    "trap platformer",
    "troll game",
    "rage platformer",
    "hard platformer",
    "2D platformer online",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Run with the arrow keys or A and D, and jump with Space, W or the up arrow. On a phone, use the buttons on screen.",
    "Reach the door to clear the room. Hold jump for a higher jump, tap it for a short hop.",
    "Every room hides at least one trap: a floor that drops, spikes that pop up, a door that runs away, a ceiling that falls.",
    "When a trap gets you, you restart the room at once. Remember what happened and try a different way.",
    "Some rooms flip gravity, reverse your controls, turn off the lights or make the floor icy. Read the status pill under the top bar.",
    "Press R to restart a room, and Esc to pause."
  ],
  faq: [
    {
      q: "Is Fickle Floor free?",
      a: "Yes. Fickle Floor is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "Sixty rooms in six worlds of ten: Meadow, Dunes, Lilac Caves, Frostbite, Ember and The Void. Each world adds new tricks and gets harder."
    },
    {
      q: "Is every level possible?",
      a: "Yes. Every room has been checked by a solver that plays it with the game's own rules, so there is always a way through once you know the trick."
    },
    {
      q: "Does Fickle Floor save my progress?",
      a: "Yes. Unlocked rooms and your fewest deaths in each are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Fickle Floor: a troll platformer where the level cheats",
    title: "Fickle Floor",
    subtitle: "Floors drop, spikes pop, doors run away. 60 trap-filled rooms in six worlds.",
    badge: "Free troll platformer"
  }
};

export const seo: GameSeo = {
  kind: "troll platformer",
  intro: [
    "Fickle Floor is a one-screen platformer where the room cheats. The door is right there, but the floor drops away, spikes pop up, the ceiling comes down or the door simply runs off. You die, you learn the trick and you try again.",
    "Restarts are instant, which is what makes it fun rather than cruel. Sixty hand-made rooms across six worlds each hide their own surprise, and later worlds flip gravity, reverse your controls, turn off the lights and freeze the floor.",
  ],
  features: [
    "60 rooms in six worlds, from Meadow to The Void",
    "Moving doors, falling floors, pop-up spikes and crushing ceilings",
    "Gravity flips, reversed controls, darkness and ice",
    "Keyboard controls and on-screen buttons for phones",
    "Instant restarts and a fewest-deaths record for every room",
  ],
  tips: [
    "Assume the obvious path is the trap. Step forward, then stop and see what moves.",
    "Tap jump for a short hop. A full jump often carries you straight into a surprise.",
    "Read the status pill under the top bar. It warns you when the rules of a room have changed.",
    "Each death teaches one trap. Change one thing at a time on the next try.",
  ],
  faq: [
    { q: "What is a troll platformer?", a: "A platform game built to surprise you: safe-looking floors and doors turn out to be traps, and the fun is in learning each trick." },
    { q: "Can every room be beaten?", a: "Yes. Each room has been checked by a solver using the game's own rules." },
  ],
};

export const guide: GameGuide = {
  heading: "Why Fickle Floor is fun to lose",
  paragraphs: [
    "A normal platformer tests your jumping. Fickle Floor tests your trust. Each room sets up something that looks familiar and then breaks the rule you were relying on, so the first death is often a laugh and the second is a plan.",
    "Because a room fits on one screen and restarts at once, you can experiment freely. Six worlds, Meadow, Dunes, Lilac Caves, Frostbite, Ember and The Void, introduce new tricks in turn, and your fewest deaths in each room are saved if you want to come back and do it cleanly.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "platform jump trap";
