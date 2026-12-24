import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 4;

export const game: GameEntry = {
  slug: "snakes-and-ladders",
  title: "Snakes & Ladders",
  tagline: "Climb the ladders. Dodge the snakes. Reach 100.",
  description:
    "The classic race to square 100 for up to five players: you and friends on one device against one to four bots. Roll the die, climb ladders of every length and slide down long and short snakes. Three boards, from a gentle Meadow full of ladders to a Volcano of long snakes, an Exact roll or Bounce back finish, a roll again on every six and stars for winning in few rolls. Unfinished games are saved.",
  tags: ["Board", "Classic", "Casual"],
  status: "live",
  accent: "from-lime-300 via-emerald-500 to-amber-500",
  levels: 3,
};

export const page: GamePage = {
  heading: "Snakes & Ladders: play with friends and bots, up to five players",
  title: "Snakes and Ladders Online: Free, vs Bots or Friends",
  description: "Play Snakes and Ladders free in your browser for up to five players: you and friends on one device against one to four bots. Three boards, snakes and ladders of every length, saved games. No download, no sign-up.",
  short: "The classic race to 100 for up to five players, with friends and bots.",
  summary: "The classic race to 100 for up to five players, with friends and bots on one device.",
  genre: [
    "Board",
    "Family",
    "Classic"
  ],
  keywords: [
    "snakes and ladders",
    "snake and ladder game",
    "snakes and ladders online",
    "snakes and ladders vs computer",
    "snakes and ladders multiplayer",
    "chutes and ladders online",
    "free board game",
    "Oolo Games"
  ],
  howTo: [
    "Choose a board, how many people play and one to four bots. Up to five can play.",
    "On your turn, tap the die or press Space, and your token moves that many squares.",
    "Stop at the foot of a ladder to climb to its top.",
    "Stop on a snake's head to slide down to its tail.",
    "Roll a six and you roll again.",
    "Reach square 100 first to win. Pick Exact roll or Bounce back for the finish."
  ],
  faq: [
    {
      q: "Is Snakes & Ladders free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many can play?",
      a: "Up to five: one to four people on one device, and one to four bots."
    },
    {
      q: "Are the dice fair?",
      a: "Yes. People and bots roll the same random die, and each number comes up one time in six."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every turn, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Snakes & Ladders: race to 100 against bots or with friends",
    title: "Snakes & Ladders",
    subtitle: "Climb the ladders, dodge the snakes. Up to 5 players.",
    badge: "Free board game"
  }
};

export const seo: GameSeo = {
  kind: "board game for up to five players",
  intro: [
    "Snakes & Ladders is the race to square 100. Everyone starts off the board and takes turns rolling one die. Stop at the foot of a ladder and you climb to its top; stop on a snake's head and you slide down to its tail. The first to reach 100 wins.",
    "Here you can play with up to five at one board: one to four people passing one phone, tablet or laptop round, and one to four bots. Choose from three boards with snakes and ladders of every length, and decide whether you need the exact number to finish or bounce back from 100.",
  ],
  features: [
    "Up to five players: one to four people and one to four bots",
    "Three boards: Meadow, Jungle and Volcano, each with its own snakes and ladders",
    "Snakes and ladders of every length, from a hop of a row to most of the board",
    "Exact roll or Bounce back finish",
    "Roll again on a six",
    "Stars for winning in few rolls on each board",
    "A Fast button, sound effects, light and dark mode",
    "The game is saved after every turn",
  ],
  tips: [
    "Meadow is the gentlest board, Volcano the swingiest.",
    "Bounce back keeps everyone moving near the end; Exact roll makes the last row a nail-biter.",
    "Press Space to roll on a keyboard.",
    "Turn on Fast to speed up the bots' turns.",
  ],
  faq: [
    { q: "Are the bots' rolls the same as mine?", a: "Yes. Everyone rolls the same fair die, and a bot can't choose anything you can't. Snakes & Ladders is a game of pure luck." },
    { q: "What happens if I roll past 100?", a: "With Exact roll you stay where you are and wait for the right number. With Bounce back you walk to 100 and back the extra steps." },
  ],
};

export const guide: GameGuide = {
  heading: "How to get the most out of Snakes & Ladders",
  paragraphs: [
    "Every roll is pure luck, so the choices that matter are made before the game starts. Pick Meadow for a quick, friendly game with lots of ladders, Jungle for the classic mix and Volcano when you want long snakes and big swings. With Exact roll you must hit 100 exactly, which makes the last row tense; Bounce back keeps everyone moving but can drop you onto the snakes near the top.",
    "Stars come from how few rolls you need to win alone against the bots. A six lets you roll again but still counts as a roll, so a lucky streak of sixes is the fastest way to three stars. The Fast button halves the waiting while the bots play, and a game left halfway is saved, so you can come back to it later.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "snakes and ladders snake ladder chutes and ladders chutes moksha patam saanp seedi sap sidi dice die roll board race 100 kids family bots friends two three four five player party multiplayer";
