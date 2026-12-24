import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 75;

export const game: GameEntry = {
  slug: "fuseline",
  title: "Fuseline",
  tagline: "Plant it. Or stop it.",
  description:
    "A round-based 5v5 shooter against bots that runs right in your browser. Plant the bomb or defuse it, buy your weapons between rounds, and learn a recoil you can master. Five modes from Bomb Defusal to wave Survival, five bot levels up to Elite and one that adapts to you, eleven guns with attachments and finishes, five kinds of grenades, and suits, contracts and ranks to work through.",
  tags: ["Action", "3D", "Arcade"],
  status: "live",
  accent: "from-orange-400 via-stone-600 to-slate-900",
  levels: 5,
};

export const page: GamePage = {
  heading: "Fuseline: the 5v5 bomb-defusal shooter",
  title: "Fuseline: Free Tactical FPS Game Online vs Bots",
  description: "Play Fuseline free in your browser: a tactical 5v5 first-person shooter against bots. Plant or defuse the bomb, buy weapons, master the recoil. Five modes, five bot levels, eleven guns. Works on phones. No download, no sign-up.",
  short: "A tactical 5v5 shooter against bots: plant the bomb, or defuse it in time.",
  summary: "A round-based 5v5 first-person shooter against bots, with bomb defusal, buying, grenades and four more modes.",
  genre: [
    "Action",
    "First-person shooter",
    "Tactical"
  ],
  keywords: [
    "fuseline",
    "fps game",
    "free fps browser game",
    "tactical shooter",
    "bomb defusal game",
    "5v5 shooter",
    "shooting game with bots",
    "offline fps online",
    "no download shooter",
    "Oolo Games"
  ],
  howTo: [
    "Move with W, A, S and D and look around with the mouse. Left click fires, right click aims, and R reloads. On a phone, move with your left thumb, look with your right, and use the buttons.",
    "In Bomb Defusal, attackers carry the bomb to site A or B and hold E to plant it. Defenders hold the sites, or hold E at the bomb to defuse it. The first team to win 7 rounds wins the match.",
    "Press B at your spawn to buy weapons, armor and grenades with the money you earned, or V to let the game pick for you.",
    "Hold Shift to walk without footsteps and C to crouch, which steadies your aim.",
    "Fire in short bursts. Every gun kicks the same way each time, so you can learn to pull against it. The Aim Range is the place to practice.",
    "Pick how good the bots are. Each bot level keeps its own best result, from one to three stars."
  ],
  faq: [
    {
      q: "Is Fuseline free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Credits are earned by playing and are never sold."
    },
    {
      q: "Is it multiplayer?",
      a: "You play with and against bots, so a match starts at once and works at any hour. They use cover, listen for footsteps, throw grenades and trade kills, and the Elite ones are hard to beat."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes, held sideways. There are touch buttons you can move and resize, aim assist, and settings to fire by itself or aim by tilting. The graphics adjust to the phone."
    },
    {
      q: "How do I get three stars?",
      a: "In Bomb Defusal, win the match and lose no more than 2 rounds. In Team Deathmatch, win by 15 or more. In Gun Game, win with at least two kills for each death. In Survival, reach wave 15."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Levels, credits, weapons, suits, ranks and stars are kept in your browser, and in your account when you sign in."
    },
    {
      q: "Can I turn the blood off?",
      a: "Yes. Open Settings, then Display. Camera shake and damage numbers can be turned off there too."
    }
  ],
  share: {
    alt: "Fuseline, a soldier in a gray armored suit aiming a rifle in a sunny depot yard",
    title: "Fuseline",
    subtitle: "Plant it. Or stop it.",
    badge: "Free 5v5 shooter vs bots"
  }
};

export const seo: GameSeo = {
  kind: "tactical first-person shooter",
  intro: [
    "Fuseline is a round-based first-person shooter for the browser. Two teams of five meet in a sunny freight depot: one brings a bomb to site A or B, the other has to stop it. You get one life per round, and the money you earn decides what you can carry into the next one.",
    "Everyone else is a bot, which means no waiting and no strangers. The bots have their own styles, from rushers to snipers, and five levels. Easy ones are slow to react and often miss. Elite ones control their recoil, use smoke and flash grenades and come for you together. Adaptive ones learn how you play and keep the match close.",
  ],
  features: [
    "Bomb Defusal: 5v5, first to 7 rounds, with buying and a change of sides at half time",
    "Four more modes: Team Deathmatch, Gun Game, Survival against growing waves, and an Aim Range",
    "Eleven guns and a knife, each with its own recoil that never changes, so you can learn it",
    "Attachments for sight, muzzle, grip and magazine, each with an upside and a downside",
    "Frag, flash, smoke, incendiary and decoy grenades",
    "Five bot levels, one of them adapting to you",
    "Nine suits, thirteen weapon finishes, charms, gloves and even your own bomb beep, paid with credits you earn",
    "Three contracts a day, weapon levels and eight ranks",
    "Mouse and keyboard, or touch controls you can arrange yourself",
  ],
  tips: [
    "Stop before you shoot. Moving makes every rifle inaccurate.",
    "Aim at head height as you come around a corner. One VK-7 headshot is enough against a player without a helmet.",
    "Walk with Shift near a bomb site. Bots hear footsteps and turn toward them.",
    "Save your money after a lost round and buy a rifle with armor in the next one, rather than two weak loadouts in a row.",
    "Smoke blocks the bots' view as well. Throw one between you and a sniper before you plant.",
    "With no defuse kit, a defuse takes 9 seconds instead of 5. Buy the kit before anything else when you defend with little money.",
  ],
  faq: [
    { q: "Which gun should I start with?", a: "The Aegis M5. It costs a little more than the VK-7 but kicks less, which makes long bursts easier. The Swift-9 is the best cheap choice for a round when you are short of money." },
    { q: "Does Fuseline run on a slow computer?", a: "Yes. The game picks a graphics level for your device and lowers the sharpness when the frame rate drops. You can also choose Low in Settings, and show the frames per second." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more rounds in Fuseline",
  paragraphs: [
    "Most rounds are lost by moving and shooting at once. Walk up to a corner, stop, and only then fire three to five shots at head height. If they miss, step back behind the wall instead of holding the trigger: the first shots of a burst are by far the most accurate. Ten minutes on the Aim Range with one rifle teaches you how far to pull down, and that carries over to every match, because the recoil is always the same.",
    "Then play the clock. As an attacker you only need the bomb down: once it is planted, the defenders have 40 seconds and must come to you, so pick a spot with a clear view of it and wait. As a defender, stay alive. When the time runs out without a plant, the round is yours, so hold one angle, listen, and fall back to your teammates when two attackers show up at once.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "counter strike counterstrike counter-strike cs csgo cs2 cs 1.6 valorant krunker standoff critical ops cod call of duty warzone battlefield rainbow six fps first person shooter shooting gun guns rifle sniper pistol bomb defuse defusal plant bots bot soldier army war tactical team deathmatch tdm gun game survival waves aim trainer recoil pc phone 3d";
