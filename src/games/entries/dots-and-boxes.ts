import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 15;

export const game: GameEntry = {
  slug: "dots-and-boxes",
  title: "Dots and Boxes",
  tagline: "Draw lines, close boxes and claim the most squares.",
  description:
    "The pencil-and-paper classic for two to four players. Take turns drawing one line between dots, close the fourth side of a box to claim it and go again, and finish with the most squares. Play against computer players on Easy, Medium, Hard, Elite or Adaptive, which follows how well you play, or with friends: online in your own room, or on one device. Boards from 3x3 to 7x7, and unfinished games are saved.",
  tags: ["Board", "Strategy", "Classic", "Multiplayer"],
  status: "live",
  accent: "from-pink-300 via-rose-500 to-fuchsia-700",
  levels: 5,
};

export const page: GamePage = {
  heading: "Dots and Boxes: play with friends online or against the computer",
  title: "Dots and Boxes Online: Play vs Computer or Friends, Free",
  description: "Play Dots and Boxes free in your browser, for 2 to 4 players. Make a room and send friends the link, share one device, or play against bots on five levels. No download, no sign-up.",
  short: "Draw lines, close boxes and claim the most squares. Play friends online, or bots.",
  summary: "Draw lines, close boxes and claim the most squares. Play friends online, or bots.",
  genre: [
    "Board",
    "Strategy",
    "Classic"
  ],
  keywords: [
    "dots and boxes",
    "dots and boxes online",
    "play dots and boxes",
    "dots and boxes vs computer",
    "dots and boxes with friends",
    "dots and boxes multiplayer online",
    "dots and boxes 2 player",
    "dots and boxes 4 player",
    "pen and paper game",
    "free dots and boxes game",
    "Oolo Games"
  ],
  howTo: [
    "Choose how many people and bots play, the bots' level and the size of the board, then press Play.",
    "Take turns drawing one line between two dots that are next to each other. Tap or click a line, or use the arrow keys and Enter.",
    "Draw the fourth side of a box and it is yours, marked with your colour and symbol. Then you draw again.",
    "One line can close two boxes at once.",
    "Avoid drawing the third side of a box: the next player closes it and goes again.",
    "When all boxes are taken, the player with the most wins."
  ],
  faq: [
    {
      q: "Is this Dots and Boxes game free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play Dots and Boxes with friends?",
      a: "Yes, two to four of you. Press \"Play with friends online\", create a room and send them the link; everyone plays on their own phone or computer. Or share one device and pass it round. Bots can take the empty seats."
    },
    {
      q: "Do my friends need an account to join?",
      a: "No. They open your link or type the room code, enter a name and play. If someone loses the connection, a bot plays for them until they are back."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bots follow how you play. They start at Medium, get stronger after you win and gentler after you lose, and they ease off or push harder during a game when one side is far ahead."
    },
    {
      q: "How strong is the Elite bot?",
      a: "Elite counts the chains and loops that will decide the end of the game and solves the last moves exactly, so it is hard to beat. Easy, Medium and Hard are weaker steps on the way."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every line, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Dots and Boxes: draw lines and claim the most squares",
    title: "Dots and Boxes",
    subtitle: "Draw lines, close boxes, claim squares. 2 to 4 players.",
    badge: "Free Dots and Boxes game"
  }
};

export const seo: GameSeo = {
  kind: "pencil-and-paper game for two to four players",
  intro: [
    "Dots and Boxes is the game of a grid of dots and a pencil. Players take turns drawing one line between two dots that are next to each other. Whoever draws the fourth side of a box takes it, and takes another turn. When every box is taken, the player with the most boxes wins.",
    "Here you can play alone against one, two or three computer players, or with up to four people: online, each on their own device in a room you create, or round one phone, tablet or laptop. Bots can join in both. The boxes you win show your colour and a symbol, a heart, a clover, a sun or a diamond, so you can tell the players apart without the colours.",
  ],
  features: [
    "Play with friends online: create a room, send the link, no account needed",
    "Two to four players: people, bots or both at one board",
    "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how well you play",
    "Boards from 3 by 3 to 7 by 7 boxes",
    "Stars for winning against the bots, up to three on each level",
    "Touch, mouse and keyboard controls, light and dark mode",
    "The game is saved after every line, so you can leave and carry on later",
  ],
  tips: [
    "Don't draw the third side of a box early. The next player closes it and gets another turn.",
    "Count the boxes that are still safe to start. When none are left, someone has to open a chain.",
    "A long chain is worth more than a short one. Give away the short ones first.",
    "When a long chain is opened for you, you can take all but the last two boxes and hand those back. You lose two boxes but keep control of what is left.",
    "Look for a line that closes two boxes at once.",
  ],
  faq: [
    { q: "Who goes first?", a: "The first player is picked at random, and the start moves on to the next player in every new game. In an online room the host starts the first game." },
    { q: "What is a chain?", a: "A row of boxes that each have two sides drawn. When somebody draws a line in a chain, the next player can close every box in it, one after another." },
    { q: "What happens when the boxes are tied?", a: "The game ends in a tie. Against bots you then get two stars instead of three." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of Dots and Boxes",
  paragraphs: [
    "Early on, the only rule is not to draw the third side of a box. Each such line gives the next player a free box and another turn. The board slowly fills with boxes that have two sides, and the lines in between join into chains. When every safe line is used up, the player who has to move must open a chain and give it away.",
    "That makes the order of the safe lines the real game. Try to leave your opponent without a safe line, and think about how many long chains the board will have. When a long chain is opened for you, take all of it unless more chains are left. Then take all but the last two boxes and draw the line that hands those two back. You lose two boxes, but your opponent has to open the next chain.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "dots boxes squares pencil paper line grid territory two three four player bots friends party multiplayer online room kids classic chain";

/** Playing with friends online: the files the server needs. See docs/multiplayer.md. */
export const online = { rules: ["engine.js"] };
