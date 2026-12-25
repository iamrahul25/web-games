import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 80;

export const game: GameEntry = {
  slug: "potshot",
  title: "Potshot",
  tagline: "Two tin tanks. Ten shots each.",
  description: "Wind-up tin tanks trade shots over hills that crumble. Take turns picking crates, set the angle and the power, and score the most points in ten volleys. There are 66 odd weapons, from Egg Timers to Cartoon Anvils, a tour of ten rivals, eight landscapes, a practice range and two players on one screen.",
  tags: [
    "Strategy",
    "Physics",
    "Multiplayer",
    "Arcade"
  ],
  status: "live",
  accent: "from-sky-400 via-amber-400 to-red-600",
  levels: 10
};

export const page: GamePage = {
  heading: "Potshot: the tin tank artillery game",
  title: "Potshot: Free Tank Artillery Game Online",
  description: "Play Potshot free in your browser. Lob 66 odd weapons over crumbling hills, beat a tour of ten rivals, or duel a friend on the same screen. Set angle and power, mind the wind, score the most in ten volleys. Works on phones. No download.",
  short: "A turn-based tank artillery duel with 66 odd weapons and ground that crumbles.",
  summary: "A turn-based 2D artillery game: two tin tanks fire ten shots each over destructible hills, and the most points wins.",
  genre: [
    "Strategy",
    "Arcade",
    "Physics"
  ],
  keywords: [
    "potshot",
    "tank artillery game",
    "artillery game online",
    "tank game",
    "2 player tank game",
    "turn based tank game",
    "destructible terrain game",
    "angle and power game",
    "Oolo Games"
  ],
  howTo: [
    "Take turns with your rival to pick ten crates each. Every crate is one shot.",
    "Drag anywhere on the field to aim: the direction is the angle and the distance is the power. The sliders and their buttons do the same in small steps.",
    "Tap the crate at the bottom to choose which weapon to fire next, then press Fire.",
    "The closer the hit, the more points. Hitting yourself gives points to the other side.",
    "You can drive four short moves a match with the arrow buttons. Buried in dirt? Drive out, or use a digging weapon.",
    "On a keyboard, aim with the arrow keys, fire with Space, change weapon with Q and E, and drive with A and D."
  ],
  faq: [
    {
      q: "Is Potshot free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can two people play?",
      a: "Yes. Choose Two players and take turns on the same phone, tablet or computer. Both of you can enter a name and paint your tank."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. The controls move to fit. Sideways gives you a bigger view of the field."
    },
    {
      q: "How do I get three stars?",
      a: "Beat a tour rival by 100 points or more. A win by 40 points gives two stars, and any other win gives one."
    },
    {
      q: "How do I win new paints?",
      a: "Each of the ten tour rivals hands over their paint when you beat them for the first time. Four paints are yours from the start."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Rivals beaten, stars and paints are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Potshot, a red tin tank firing a shell over a green hill at a blue tin tank",
    title: "Potshot",
    subtitle: "Two tin tanks. Ten shots each.",
    badge: "Free, 66 weapons and 2 players"
  }
};

export const seo: GameSeo = {
  kind: "tank artillery game",
  intro: [
    "Potshot is a turn-based artillery duel between two wind-up tin tanks. You set an angle and a power, watch the shell fly, and correct the next one. After ten volleys the tank with the most points wins, so a match never drags on and a bad shot is never the end.",
    "The weapons are the fun part. There are 66 of them in ten families: shells, diggers, splitters, bouncers, fire, sky, sparks, seekers, dirt and tricks. Some roll into a dip and tick, some tunnel through a hill, some swap the two tanks around. The ground crumbles under all of them, and loose dirt falls."
  ],
  features: [
    "66 weapons in ten families, each with its own behavior",
    "Ground that crumbles, falls and can bury a tank",
    "A tour of ten rivals, each with a paint to win and three stars to earn",
    "Quick matches against the computer on Easy, Medium, Hard or Ace",
    "Two players on one screen",
    "Eight landscapes and eight ground shapes, one of them with low gravity",
    "Settings for wind, volleys, how the weapons are dealt and what the side edges do",
    "A practice range where every weapon is free to try"
  ],
  tips: [
    "White dots show where your last shot went. Change only the power or only the angle, and you will find the range in two or three shots.",
    "Keep one digging weapon for the moment you get buried. An ordinary shell goes off in your face.",
    "Weapons that roll, like the Egg Timer and the Bag of Marbles, end up in dips. Use them when your rival sits low.",
    "Beam weapons such as the Straight Answer ignore wind and gravity, but need a clear line.",
    "Try new weapons on the practice range first. A few of them do the opposite of what you expect.",
    "Save big weapons for when you have found the range."
  ],
  faq: [
    {
      q: "What happens at the edges of the field?",
      a: "On the tour shells fly off, except against Reedy, whose walls bounce them back. In a quick match you can also let them wrap around to the other side."
    },
    {
      q: "Are the matches the same every time?",
      a: "No. The hills and the crates are new in every match."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to win at Potshot",
  paragraphs: [
    "Finding the range is worth more than any weapon. Start with a cheap shell at around 55 degrees, look at the white dots it leaves behind, and move the power by a few points until you land next to the other tank. Then stay where you are. Each move you make, and each hole that drops your rival, starts the search again, so spend your four drives only when you are buried or when a hill blocks every angle.",
    "The draft decides close matches. You pick in turns, so take the weapon you would hate to be hit by, not only the one you like. A good hand has two or three plain shells for finding the range, a couple of splitters for points, one seeker for when the wind blows, and one digger as insurance. Against the last rivals on the tour, a strong wind changes every volley: read the arrow first, and use beams and heavy shells when it is at its worst."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "pocket tanks scorched earth worms shellshock live tank stars gunbound artillery ballistic cannon tanks war battle duel two player 2 player hotseat same screen friend local multiplayer angle power wind weapons explosion destructible terrain turn based tin toy";
