import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 97;

export const game: GameEntry = {
  slug: "handset",
  title: "Handset",
  tagline: "Your phone is the controller.",
  description: "Ten motion games for a big screen, played by moving your phone. Scan the code and the phone turns into a sword, a cricket bat, a fishing rod, a knife, a steering wheel or a bowling ball. Up to four people play at once, and bots fill the empty seats. No app to install.",
  tags: [
    "Arcade",
    "Multiplayer",
    "3D"
  ],
  status: "live",
  accent: "from-teal-900 via-orange-600 to-amber-400",
  levels: 66,
  sideways: true
};

export const page: GamePage = {
  heading: "Handset: phone-controlled party games",
  title: "Handset: Free Motion Games With Your Phone as Controller",
  description: "Play Handset free in your browser: ten motion games on a big screen with your phone as the controller. Scan a code and swing, tilt, steer and point. One to four players, with bots. Cricket, fishing, bowling, racing and more. No app.",
  short: "Scan a code, and your phone is the bat, the rod or the wheel.",
  summary: "A set of ten 3D motion games on a computer or TV, controlled by moving a phone that joins with a code.",
  genre: [
    "Party",
    "Sports",
    "Arcade"
  ],
  keywords: [
    "handset game",
    "phone as controller games",
    "motion games",
    "party games browser",
    "phone controlled games",
    "play on tv with phone",
    "local multiplayer",
    "Oolo Games"
  ],
  howTo: [
    "Open Handset on a computer or a TV, and scan the code with your phone's camera. The link opens the controller, with no app to install.",
    "Tap Connect on the phone and allow motion when it asks. Up to four people play at a time.",
    "Choose one of the ten games on either screen, set bots, levels and rounds, point the phone at the middle of the screen and tap \"I'm ready\".",
    "Move the phone as the picture on it shows: swing the bat, tilt the tray, turn the wheel, flick the rod.",
    "If the aim wanders, tap Center here. Several games can also be played with a thumb instead.",
    "No phone at hand? Every game works with a mouse, and on a phone or tablet alone by touch."
  ],
  faq: [
    {
      q: "Do I need to install an app?",
      a: "No. The phone opens a normal web page from the code on the screen. If the camera doesn't read the code, type the address under it into the phone's browser."
    },
    {
      q: "My phone joins but nothing moves. Why?",
      a: "The browser has to allow motion. When it asks, choose Allow. If you said no, close the tab and scan the code again. Phone test on the big screen shows live what your phone shares."
    },
    {
      q: "Do the phone and the screen need the same Wi-Fi?",
      a: "It is best. On the same Wi-Fi the two can connect straight to each other, which keeps the delay small. Otherwise everything goes through our server: it still works, with more delay."
    },
    {
      q: "How many people can play?",
      a: "Up to four at a time in every game, and up to eight phones can join, taking turns. Bots at three strengths fill the empty seats, with up to eight cars in the race."
    },
    {
      q: "How do I earn stars?",
      a: "Three games have levels with up to three stars each: 30 in Fruit slice, 24 chases in Gully cricket and 12 rivals in Baguette duel. The other seven are played for the win or for a best score."
    }
  ],
  share: {
    alt: "Handset, motion games on a big screen with a phone as the controller",
    title: "Handset",
    subtitle: "Your phone is the controller.",
    badge: "Free, no app"
  }
};

export const seo: GameSeo = {
  kind: "collection of motion games with a phone as the controller",
  intro: [
    "Handset turns the screen in front of you into a small games night. A code appears, everyone scans it, and each phone becomes whatever the game needs: a baguette to fence with, a bat, a ball, a rod that buzzes when a fish bites. The players are cheerful telephones with curly cords, and the games are quick to explain, because you do with the phone what you would do with the real thing.",
    "The phone sends how it turns and how hard it swings, and the picture stays on the big screen, so nobody has to look down. Play together on one team, against each other in split screen, or alone against bots. Fruit slice, Gully cricket and Baguette duel also have ladders of levels to climb by yourself."
  ],
  features: [
    "Ten games: air hockey, a baguette duel, gully cricket, fishing, fruit slicing, a toy car rally, table tennis, bowling, a cork shooting stall and a tilting maze",
    "Joins by scanning a code, with no app and no account",
    "One to four players, with bots at three strengths",
    "66 levels with stars: 30 fruit levels, 24 cricket chases and 12 duel rivals",
    "Six toy car tracks with drifting, boost and trick boxes",
    "24 kinds of fish to collect in three waters",
    "A phone test that shows every sensor live in 3D"
  ],
  tips: [
    "In cricket and table tennis, timing beats strength. Early goes left, late goes right, and a swing upward goes over the fielders.",
    "In the duel, hold the blade across the swing: level against a chop from above, upright against one from the side.",
    "When a fish runs, lean the phone the other way and stop winding, or the line snaps.",
    "In the rally, brake into a bend to slide. Sliding fills the boost.",
    "Cut three or more fruit in one swipe for a combo, then cut the pieces again.",
    "Hold the ball on the phone while you swing your arm, and lift only your thumb. The phone stays in your hand."
  ],
  faq: [
    {
      q: "Which phones work?",
      a: "Any recent iPhone or Android phone with a current browser. A phone without motion sensors can still play with its touch screen."
    },
    {
      q: "Can I play it without a phone?",
      a: "Yes. The mouse works in every game, the arrow keys drive in Carpet rally, and tablets and phones can play by touch on their own."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in the browser on the big screen, and in your account when you are signed in there: stars, best scores and your book of fish."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to get the most out of a phone as a controller",
  paragraphs: [
    "Stand where the phone can point at the middle of the screen, and tap \"I'm ready\" or Center here while it does. That moment decides what the game takes as straight ahead. A phone knows very well how it is turned, but not where it is in the room, so turn your wrist rather than carrying the phone across. If the aim has wandered after a wild swing, push past the edge of the screen or center it again.",
    "For a first evening, begin with Air hockey or Fruit slice, which everyone understands at once, and keep Baguette duel for when people have warmed up. Hold on to the phone in every game, and leave some room around you. If the delay shown at the top of the phone is high, put both devices on the same Wi-Fi and turn off any VPN: guest networks often keep devices apart."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "motion controls, phone controller, party games, wii sports, jackbox, airconsole, fruit ninja, cricket, bowling, table tennis, ping pong, air hockey, fishing, kart racing, sword fight, maze, shooting gallery, tv games";

/** Up to eight friends join the room on the big screen with their phones. The game runs on that screen, so the server needs no rules. */
export const online = { rules: [] };
