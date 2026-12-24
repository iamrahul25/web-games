import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 13;

export const game: GameEntry = {
  slug: "kettle-corps",
  title: "Kettle Corps",
  tagline: "Full steam. No lids. Last pot standing.",
  description:
    "A retro jetpack shooter where steam-powered kitchenware fights it out in an abandoned tea factory. Fly on your own steam, dash, smash crates and walls, and bat shots back with a skillet. Pick from 12 weapons, from the Pepper Mill to the Pressure Cooker, and three things to throw. Face 1 to 20 bots on Easy, Medium, Hard, Elite or Adaptive, or mix the levels yourself.",
  tags: ["Action", "Arcade", "Skill"],
  status: "live",
  accent: "from-amber-200 via-orange-500 to-slate-800",
  levels: 5,
};

export const page: GamePage = {
  heading: "Kettle Corps: the retro jetpack shooter",
  title: "Kettle Corps: Free 2D Jetpack Shooter vs Bots",
  description: "Play Kettle Corps free in your browser: a retro 2D jetpack shooter with 12 weapons and up to 20 bots on Easy, Medium, Hard, Elite or Adaptive. Works on phones. No download, no sign-up.",
  short: "Fly on steam, grab a weapon and outlast up to 20 bots in an old tea factory.",
  summary: "Fly on steam, grab a weapon and outlast up to 20 bots in an old tea factory.",
  genre: [
    "Action",
    "Shooter",
    "Arcade"
  ],
  keywords: [
    "kettle corps",
    "jetpack shooter",
    "2d shooter online",
    "arena shooter vs bots",
    "pixel art shooter",
    "retro shooting game",
    "shooting game with bots",
    "twin stick shooter mobile",
    "free browser shooter",
    "Oolo Games"
  ],
  howTo: [
    "Choose how many bots you want and how tough the toughest may be, or build your own mix, then start the match.",
    "On a computer, move with A and D, tap W or Space to hop and hold it to fly. Aim with the mouse and click to fire.",
    "On a phone, the left thumb moves and flies. The right thumb aims, and fires when you push further out.",
    "Steam runs out while you fly. It refills on the ground, and fast over a floor vent.",
    "Throw with the right mouse button or G, dash with Shift, and swing the skillet with F to bat shots back.",
    "Pick up heavy weapons, health and supplies in the arena. The most kills when time runs out wins."
  ],
  faq: [
    {
      q: "Is Kettle Corps free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. The game turns itself on its side, so just hold the phone sideways. You get a stick for each thumb and buttons for dash, throw and skillet."
    },
    {
      q: "Can I play with friends?",
      a: "Not yet. Kettle Corps is for one player against 1 to 20 bots."
    },
    {
      q: "What does Adaptive mean?",
      a: "Adaptive bots follow your form. They get sharper when you score and ease off when you fall, and they remember how you did from match to match."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Your rank, stars, weapons and match settings are kept in your browser on this device."
    }
  ],
  share: {
    alt: "Kettle Corps, a retro jetpack shooter with steam-powered kettles",
    title: "Kettle Corps",
    subtitle: "Full steam. No lids. Last pot standing.",
    badge: "Free 2D shooter"
  }
};

export const seo: GameSeo = {
  kind: "2D jetpack arena shooter for one player against bots",
  intro: [
    "Kettle Corps is a fast side-view shooter in chunky pixel art. You are a small kettle with boots, a steam jet and a short temper, and the Old Teaworks is full of mugs, pots, moka pots and samovars who want the place for themselves. Everybody fights for themselves, and whoever scores most when the clock runs out is the last pot standing.",
    "A match takes three to five minutes, or runs until somebody reaches 15 or 30. You start with two weapons of your choice and find the heavy ones in the arena. Crates, windows and cracked walls break, tea urns explode, and after a while everything grows back. On a phone the game turns itself on its side and puts a stick under each thumb.",
  ],
  features: [
    "12 weapons: from a quick pistol to a rocket launcher, chain lightning and a beam that goes through walls",
    "Egg timers, jam jars and tea bombs to throw, and a skillet that bats shots back",
    "1 to 20 bots, with a random mix up to the level you choose or your own mix",
    "Easy, Medium, Hard and Elite bots, and Adaptive ones that follow your form",
    "Steam flight, dashes, gratings to drop through and vents that throw you upwards",
    "A practice yard with every weapon and endless ammo",
    "Two thumb sticks on phones, keyboard and mouse on a computer",
  ],
  tips: [
    "Tap to hop and hold to fly. Short puffs take you further than one long burst.",
    "Shoot the red tea urns when somebody stands next to one.",
    "Reload when nobody is in sight, not when the magazine is empty.",
    "A jam jar on a narrow walkway stops whoever is chasing you.",
    "Out of steam? Stand on a floor vent.",
  ],
  faq: [
    { q: "How do stars work?", a: "Coming first is worth one star. You get another for a run of five without falling, and a third for doing it against five or more bots. The match counts for the level of its toughest bot, and each level keeps its best result." },
    { q: "Do the bots cheat?", a: "No. They see only what is in view, hear shots that are close, and remember where you were. Higher levels react faster, aim better and judge distance better, but they have the same health, steam and weapons as you." },
    { q: "How do I get better weapons?", a: "Choose two light weapons in the armoury. The six heavy ones lie on stands in the arena and come back after a while. Fallen pots also drop what they were carrying." },
    { q: "What are ranks?", a: "Every match earns steam, more for stronger rivals and for winning. Steam raises your rank from Teaspoon to Grand Samovar. Ranks are only for show and give no advantage." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more matches in Kettle Corps",
  paragraphs: [
    "Steam is worth more than health. With a full tank you can climb away, dash out of a blast or get above somebody; with an empty one you are a pot on the floor. So fly in short puffs, land to refill before a fight rather than during it, and learn where the floor vents are: they lift you and fill the tank in a second or two.",
    "Fight at the distance your weapon likes. A Pepper Mill is deadly at arm's length and useless across the yard, and a Long Needle is the other way round, so carry one for near and one for far and swap before you turn the corner. When somebody fires a rocket at you, don't run in a straight line. Dash sideways, or face it and swing the skillet: a shot you bat back counts as yours.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "shooter shooting shoot gun guns jetpack jet fly arena platform 2d side view run and gun battle fight war deathmatch bots robots soldier weapons rocket sniper shotgun grenade retro pixel landscape twin stick teapot kitchen";
