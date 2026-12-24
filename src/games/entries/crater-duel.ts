import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 14;

export const game: GameEntry = {
  slug: "crater-duel",
  title: "Crater Duel",
  tagline: "Aim. Power up. Bury your rival.",
  description:
    "A tank artillery duel. Set your angle and power, drive to a better spot and pick from 20 weapons: bouncing shells, rollers, burrowers, air strikes, seekers, dirt to bury your rival and jump jets to escape. Play bots from Easy to Elite, an Adaptive bot that learns how you play, a friend on one device, or practise on a target. Wind, five landscapes and craters that really change the ground.",
  tags: ["Action", "Strategy", "Multiplayer"],
  status: "live",
  accent: "from-sky-300 via-emerald-400 to-amber-600",
  levels: 5,
};

export const page: GamePage = {
  heading: "Crater Duel: a free tank artillery game with 20 weapons",
  title: "Crater Duel: Free Tank Artillery Game vs Bots or Friends",
  description: "Play Crater Duel free in your browser. Set angle and power, drive your tank, pick from 20 weapons and blast a rival. Bots on Easy, Medium, Hard, Elite and Adaptive levels, two players on one device, wind and diggable land. No download, no sign-up.",
  short: "A tank artillery duel with 20 weapons. Bots from Easy to Elite, an Adaptive bot, or a friend.",
  summary: "A tank artillery duel with 20 weapons. Bots from Easy to Elite, an Adaptive bot, or a friend.",
  genre: [
    "Action",
    "Strategy",
    "Multiplayer"
  ],
  keywords: [
    "crater duel",
    "tank game",
    "artillery game",
    "tank artillery game online",
    "tank battle vs computer",
    "two player tank game",
    "free tank game",
    "angle and power game",
    "Oolo Games"
  ],
  howTo: [
    "Choose your opponent: a bot on Easy, Medium, Hard, Elite or Adaptive, a friend on the same device, or a practice target.",
    "Set the angle and power. Drag from your tank on the field, use the sliders, or press the arrow keys.",
    "Pick a weapon. There are 20, from the Pebble that never runs out to the Colossus that you can fire once.",
    "Drive left or right before you shoot. You get 100 fuel a turn and steep hills use more of it.",
    "Press Fire. Check the wind arrow first: it pushes light shells sideways.",
    "Craters drop whoever stands near them and dirt can bury a tank. Jump Jets fly yours out.",
    "Bring the other tank to zero health. Win the rounds the match needs, in one round, best of 3 or best of 5."
  ],
  faq: [
    {
      q: "Is Crater Duel free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "What do the bot levels do differently?",
      a: "Easy aims loosely and ignores the wind. Medium aims well and half allows for the wind. Hard reads the wind, picks good weapons and drives to better spots. Elite weighs every weapon from every spot and rarely misses by much. Adaptive starts in the middle and gets sharper when you win and gentler when you lose."
    },
    {
      q: "Can I play with a friend?",
      a: "Yes. Choose Two players and pass the device after each shot. There is also a Practice mode with a target that never shoots and every weapon without limit."
    },
    {
      q: "Do the bots cheat?",
      a: "No. They use the same physics, the same wind and the same ammunition as you. The harder ones just choose their angle, power, weapon and position better."
    },
    {
      q: "Can I play on a phone?",
      a: "Yes. Drag from your tank to aim, or use the sliders and buttons. The layout fits upright and sideways phones, tablets and computers."
    }
  ],
  share: {
    alt: "Crater Duel: a tank artillery game with 20 weapons",
    title: "Crater Duel",
    subtitle: "Aim, power up and bury your rival. 20 weapons.",
    badge: "Free tank game"
  }
};

export const seo: GameSeo = {
  kind: "tank artillery game for one or two players",
  intro: [
    "Crater Duel is a one-on-one tank battle fought with lobbed shells. Each turn you drive a little, set the angle of your barrel and the power of the shot, pick one of 20 weapons and fire. Wind pushes the shell, hills block it, and every blast takes a bite out of the ground, so the field is different after every shot.",
    "You can play against a bot on Easy, Medium, Hard or Elite, against an Adaptive bot that learns how well you play, or with a friend on one device. A practice mode gives you a target that never shoots and every weapon without limit, so you can learn what each one does.",
  ],
  features: [
    "20 weapons: shells, twin and triple shots, bomblets, bouncing and rolling bombs, burrowers, flames, a sniper shell, air strikes, a seeker and a leech",
    "Dirt to bury a rival, a trench digger to drop them, Jump Jets to escape and repair kits and force fields to stay alive",
    "Angle and power by dragging on the field, sliders, buttons or the keyboard, and a Last button that brings back your previous shot",
    "Move before you shoot, with a fuel limit that hills use up faster",
    "Five landscapes and five land shapes, and wind that changes every turn: off, light or strong",
    "Easy, Medium, Hard, Elite and Adaptive bots, up to three stars for each",
    "Two players on one device, a practice target and matches of one round, best of 3 or best of 5",
    "Sounds and effects made in code, dark mode, and controls for touch, mouse and keyboard",
  ],
  tips: [
    "Fire a first shot just to see where it lands. The cross on the ground marks the spot, and Last brings back the angle and power.",
    "Check the wind before every shot. A sniper shell feels it much less than a heavy Boomer.",
    "Dig under a tank with a trench or a Burrower and it drops, which hurts. Pile dirt on it and it is buried and has to dig its way out.",
    "Keep the Colossus for a kill. It is your only one.",
    "Drive out of the way before a big shot lands. Fuel you don't use is worth nothing.",
  ],
  faq: [
    { q: "How is the damage worked out?", a: "A blast does full damage at its centre and less the further a tank is from it, down to nothing at the edge. Your own blasts can hurt you too." },
    { q: "What happens when my tank is buried?", a: "Your barrel is inside the dirt, so shots that start in it blow up on the spot. Fire a shot to dig out, use Jump Jets to fly away, or aim high enough to clear the heap." },
    { q: "What is the Adaptive bot?", a: "It keeps a skill level for you. Win a round and it gets sharper, lose one and it eases off, and during a round it relaxes when it is far ahead. The level is saved in your browser." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more rounds of Crater Duel",
  paragraphs: [
    "Treat the first shot as a measurement, not an attack. Choose a middle angle, fire, and look at the cross where it landed. Then change only one thing, the power, and use Last to bring the angle back. Two or three shots like that put you on target, and each one costs you the least, because the Pebble never runs out. Check the wind arrow before each shot, and give a shell more or less power when the wind is strong.",
    "Then use the ground. A trench or a Burrower under a tank makes it fall, and a hill of dirt buries it, so its next shots blow up inside the heap. Keep the strong weapons for the moments they matter: a Colossus when a tank is low, a Seeker over a hill, a Roller down a slope towards a tank in a valley. When your health is low, a force field or repair kit is worth a whole turn.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "tank tanks artillery cannon shoot shooter war battle bots angle power wind weapons bomb crater two player multiplayer friends";
