import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 87;

export const game: GameEntry = {
  slug: "blind-salvo",
  title: "Blind Salvo",
  tagline: "Ten seas. Find their fleet first.",
  description: "Hide your fleet, then hunt the one you can't see. Ten boards, each with its own look and its own rule: islands that stop torpedoes, ice that takes the first shell, hidden mines, a volcano, a rubber duck decoy. Ten weapons, five bot levels, or a friend: online in your own room, or on one device.",
  tags: [
    "Strategy",
    "Logic",
    "Multiplayer",
    "Board"
  ],
  status: "live",
  accent: "from-sky-400 via-cyan-600 to-red-500",
  levels: 10
};

export const page: GamePage = {
  heading: "Blind Salvo: hunt a hidden fleet on ten seas",
  title: "Blind Salvo: Free Naval Strategy Game Online",
  description: "Play Blind Salvo free in your browser. Hide your ships and sink a hidden fleet on ten boards with their own rules, from pack ice to low orbit. Play a friend online with a link, share one device, or face five bot levels. No download.",
  short: "A hidden-fleet battle on ten themed boards, each with a rule of its own.",
  summary: "A turn-based hidden-fleet game: place your ships on a grid, fire at squares you cannot see into, and sink the other fleet first on ten boards with different rules.",
  genre: [
    "Strategy",
    "Board",
    "Logic"
  ],
  keywords: [
    "blind salvo",
    "naval strategy game",
    "hidden fleet game",
    "sink the ships game",
    "sea battle online",
    "2 player ship game",
    "sea battle with friends online",
    "turn based naval game",
    "grid guessing game",
    "Oolo Games"
  ],
  howTo: [
    "Pick one of the ten boards and an opponent, then press Play.",
    "Place your fleet: drag a ship to move it and tap it to turn it. Or press Shuffle ships.",
    "Pick a weapon and tap a square on the enemy sea: one tap or click fires.",
    "Hit a ship and you fire again, until you miss.",
    "A red square is a hit and a white dot is a miss. Follow your hits until the ship goes down.",
    "Special weapons sit below the boards. Some hit many squares, and some only look.",
    "Every board has its own rule. The question mark explains it.",
    "On a keyboard, aim with the arrow keys, fire with Enter, change weapon with the number keys and turn it with R."
  ],
  faq: [
    {
      q: "Is Blind Salvo free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can two people play?",
      a: "Yes. Choose Friends online, create a room and send the link: you both play at once, each on your own phone or computer. Or choose Two players and pass one device back and forth, with a screen that hides both fleets between turns."
    },
    {
      q: "Does my friend need an account?",
      a: "No. They open your link or type the room code, enter a name and place their fleet. If someone loses the connection, a bot plays for them until they are back."
    },
    {
      q: "Can my friend see my ships by cheating?",
      a: "Not in an online room. Our server keeps both fleets and only sends each player what their own shots and scans have found."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. Upright, the sea being shot at fills the screen. Sideways, both seas sit side by side."
    },
    {
      q: "How do I get three stars on a board?",
      a: "Beat the bot there on Hard or Elite. A win on Medium gives two stars, and a win on Easy gives one."
    },
    {
      q: "Does the bot cheat?",
      a: "No. It gets the same view of your sea as a player would: hits, misses and what its own sonar found."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Your wins and stars are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Blind Salvo, a sea grid with small warships, one of them on fire",
    title: "Blind Salvo",
    subtitle: "Ten seas. Find their fleet first.",
    badge: "Free, 10 boards and 2 players"
  }
};

export const seo: GameSeo = {
  kind: "naval strategy game",
  intro: [
    "Blind Salvo is a turn-based hunt for a fleet you cannot see. Both sides hide their ships on a grid and take turns firing at the other. A hit gives you a trail to follow and another shot, a miss rules out a square and ends your turn, and the first to sink everything wins.",
    "What changes is the sea. There are ten boards, from an 8 × 8 page in a notebook to a 14 × 14 grand battle, and each has one rule that makes you play differently. Coral Keys has islands that stop torpedoes. On Pack Ice a shell must crack the floe first. In The Abyss nobody tells you when a ship has sunk. Ships are not only straight lines either: many are bent, and some look like a T, a U or a cross."
  ],
  features: [
    "Ten boards, each with its own look, fleet and house rule",
    "Ten weapons, such as torpedoes, depth charges, sonar and flares",
    "Straight ships and odd ones, in 14 different shapes",
    "Bots on Easy, Medium, Hard and Elite, and an adaptive one that settles at your level",
    "Play a friend online: create a room, send the link, no account needed",
    "Two players on one device, with a cover screen between turns",
    "Three stars to earn on every board",
    "Islands, ice floes and asteroids that move with every new map"
  ],
  tips: [
    "Fire in a checkerboard pattern while you search. Even the smallest ship covers two squares, so it cannot slip between.",
    "After a hit, try the squares beside it. On boards with bent ships, a trail that ends may still turn a corner.",
    "Use sonar on a patch you have not touched. If it counts zero, the whole patch is clear.",
    "Send torpedoes along rows with no islands in them. On Pack Ice they run below the floes, which shells cannot do.",
    "Do not hide your ships in a neat row. One lucky find should not lead to the next.",
    "On Grand Fleet you get one shot for each ship still afloat, five at most, and hits are free. Protect the count, not only the big ships."
  ],
  faq: [
    {
      q: "Are the maps the same every time?",
      a: "No. Islands, ice and asteroids are placed anew for each match, and before a battle you can ask for a new map."
    },
    {
      q: "What does the adaptive bot do?",
      a: "It gets better when you win and eases off when you lose, both during a match and from one match to the next. It remembers where it was."
    }
  ]
};

export const guide: GameGuide = {
  heading: "Which sea to sail first in Blind Salvo",
  paragraphs: [
    "Start on Open Water, which is the plain game: five straight ships, a clear sea and no tricks. Back Page is the quickest, with four ships on a small grid. Then try Coral Keys. The islands take away places where a ship could be, and your two torpedoes and two sonar pings teach you when a special weapon is worth more than a plain shell.",
    "The later boards each ask for a different habit. In Blackout, six mines lie in each sea and hitting one costs you a turn, so a flare before a guess pays off. In The Abyss you have to work out for yourself which submarines are gone, so count hits against the shapes in the enemy fleet. In Low Orbit the special weapons recharge, and holding one back for later is a waste. For three stars, beat Hard: it works out where your ships could still fit, so an odd, scattered layout holds out longest."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "battleship battle ship battleships sea battle warship navy naval fleet submarine torpedo sonar radar salvo guess grid two player 2 player hotseat pass and play same screen friend online room local multiplayer board turn based war ocean boats sink";

/** Playing with friends online: the files the server needs. See docs/multiplayer.md. */
export const online = { rules: ["js/boards.js", "js/util.js", "js/engine.js", "js/brain.js", "js/pack.js"] };
