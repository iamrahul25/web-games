import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 88;

export const game: GameEntry = {
  slug: "last-bite",
  title: "Last Bite",
  tagline: "Fifty monsters. One winner.",
  description: "Fifty monsters climb out of the manholes of one city. Eat zombies to grow, smash through walls and cars, and lunge at the others before the dark closes in. Pick mutations as you get bigger, spend bones on upgrades, and unlock ten monsters and seven sets of teeth.",
  tags: [
    "Action",
    "Arcade",
    "Survival"
  ],
  status: "live",
  accent: "from-emerald-500 via-amber-400 to-red-500",
  levels: 5
};

export const page: GamePage = {
  heading: "Last Bite: the monster battle royale",
  title: "Last Bite: Free Monster Battle Royale Game Online",
  description: "Play Last Bite free in your browser. Fifty monsters, one city and a closing ring: eat zombies, grow, smash walls and bite everyone else. Ten monsters, four arenas and five difficulties. Works on phones, tablets and computers. No download.",
  short: "Eat, grow and bite until you are the last of fifty monsters.",
  summary: "A top-down survival action game: you are one of fifty monsters in a city, you grow by eating zombies and rivals, and the last one alive wins.",
  genre: [
    "Action",
    "Survival",
    "Arcade"
  ],
  keywords: [
    "last bite",
    "monster battle royale",
    "monster game online",
    "eat and grow game",
    "last one standing game",
    "battle royale browser game",
    "zombie eating game",
    "top down action game",
    "Oolo Games"
  ],
  howTo: [
    "Move with the mouse, with W A S D or the arrow keys, or by dragging a thumb on the left of the screen.",
    "Get close to zombies. Your tongues pull them in, and every meal makes you grow.",
    "Click, press Space or tap the bite button to lunge. Your jaws need a moment to recharge between bites.",
    "Bite rivals from behind: it hurts them half as much again.",
    "A green edge means you are big enough to break something. A red edge means you have to grow first.",
    "At sizes 2, 4, 6, 8 and 10 you pick one of three mutations.",
    "Stay inside the ring. The dark outside it hurts more the longer the match goes on."
  ],
  faq: [
    {
      q: "Is Last Bite free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Am I playing against real people?",
      a: "No. The other 49 monsters are played by the computer, so a match starts at once and you can pause it."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. Drag on the left to move and tap the bite button on the right."
    },
    {
      q: "How long is a match?",
      a: "Under four minutes. The ring closes completely after 232 seconds, and most matches are decided before that."
    },
    {
      q: "How do I earn three stars?",
      a: "Win. Reaching the last five gives two stars and reaching the last fifteen gives one. Every difficulty has its own stars."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Bones, genes, wins, upgrades and unlocked monsters are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Last Bite, a blue monster with open jaws on a city street full of zombies",
    title: "Last Bite",
    subtitle: "Fifty monsters. One winner.",
    badge: "Free, 10 monsters and 4 arenas"
  }
};

export const seo: GameSeo = {
  kind: "monster survival game",
  intro: [
    "Last Bite is a battle royale seen from above, with teeth instead of guns. Fifty monsters come out of the manholes at the same time. Everyone starts small, everyone is hungry, and a ring of darkness slowly pushes them all together until one is left.",
    "Eating is how you get strong. Zombies are easy meals, crates and cars hide more, and a rival is the best meal of all. The bigger you are, the more of the city you can break: doors and crates at first, then trees and cars, then the walls themselves. Behind a wall you are safe from small monsters, but not from big ones."
  ],
  features: [
    "Fifty monsters in every match, and a city that is built anew each time",
    "Ten monsters to unlock, each with a trait of its own",
    "Seven sets of teeth, from bleeding bites to ones that heal you",
    "Eleven mutations to pick from while you grow",
    "Eight upgrades with ten levels each, kept from match to match",
    "Four arenas: a suburb, a dockyard, a snowed-in town and a market at night",
    "Easy, Medium, Hard, Elite, and Adaptive, which follows how well you play",
    "Walls, cars, trees and containers that break when you are big enough"
  ],
  tips: [
    "Eat first and fight later. Two or three sizes make a bigger difference than any lucky bite.",
    "Lunge only when your jaws are full, and step back while they recharge. Rivals who have just bitten are easy targets.",
    "Go for monsters that are busy with each other. The last bite gets the meal.",
    "Go inside buildings early. The rooms are full of zombies, and the walls keep out everyone who is still small.",
    "Leave for the middle before the ring moves. Running through the dark costs more than a lost fight.",
    "Spend your first bones on Hide and Appetite. Staying alive longer pays for everything else."
  ],
  faq: [
    {
      q: "What are bones, genes and crowns for?",
      a: "Bones buy upgrades, genes buy monsters and teeth, and each win gives a crown. Crowns open the next arenas: one for Dockside, three for Frostburg and six for Night Market."
    },
    {
      q: "What does Adaptive do?",
      a: "It gets harder when you finish well and easier when you go out early. During a match it also leans a little either way, and it remembers your level for next time."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to outlast 49 other monsters",
  paragraphs: [
    "The first half minute is for eating. The ring is still far away, and rivals are as small as you are. Clear the street around your manhole, then a house or two, and take the desks and crates with you. At size 2 comes your first mutation. Early on, anything that makes you grow or live longer beats a stronger bite, because you will need both later.",
    "In the middle of a match, let others do the work. Watch the health bars: when two monsters fight, one of them ends up weak and with empty jaws, and that is the moment to lunge, from behind if you can. When the ring gets tight there is nowhere left to hide, so break the walls that box you in and keep one side free to step back. On Hard and Elite the rivals dodge and circle just like you do, so come with a few upgrades, and with teeth that suit how you play."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "you monster battle royale last man standing zombies eat grow io hole hungry shark agar agario evolution bite teeth smash city kaiju rampage survival ring zone upgrade creature solo offline single player";
