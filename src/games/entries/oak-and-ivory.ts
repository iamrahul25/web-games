import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 16;

export const game: GameEntry = {
  slug: "oak-and-ivory",
  title: "Oak & Ivory",
  tagline: "Backgammon on warm wood. Roll, race, bear off.",
  description:
    "Backgammon on a wooden board with ivory and ebony checkers. Play a bot on Easy, Medium, Hard, Elite or Adaptive, which reads how well you move and plays just above you, or pass one device between two players. Matches to 1, 3, 5 or 7 points with gammons and backgammons. Tap or drag checkers, see every legal move, undo, ask for a hint, and pick up a saved match where you left it.",
  tags: ["Board", "Strategy", "Classic"],
  status: "live",
  accent: "from-amber-200 via-orange-700 to-stone-900",
  levels: 5,
};

export const page: GamePage = {
  heading: "Oak & Ivory: backgammon against the computer",
  title: "Backgammon Online vs Computer: Oak & Ivory, Free",
  description: "Play backgammon free against the computer or a friend on one device. Five bots from Easy to Elite plus one that adapts to you, matches to 1, 3, 5 or 7 points, hints and undo on a warm wooden board. No download, no sign-up.",
  short: "Play backgammon against five bots, from Easy to Elite and one that adapts to you.",
  summary: "Play backgammon against five bots, from Easy to Elite and one that adapts to you, or a friend on one device.",
  genre: [
    "Board",
    "Strategy",
    "Classic"
  ],
  keywords: [
    "backgammon",
    "backgammon online",
    "play backgammon",
    "backgammon vs computer",
    "free backgammon game",
    "backgammon two player",
    "tavla",
    "nardy",
    "Oolo Games"
  ],
  howTo: [
    "Choose Play a bot and a level, or Two players, pick a match length and press Play.",
    "Press Roll to start. The higher die moves first and plays both dice.",
    "Tap a glowing checker and then a lit point, or drag it there. Each die is one move, and doubles count four times.",
    "Land on a single enemy checker to hit it to the bar. It must come back in before anything else moves.",
    "Bring all 15 checkers into your home board, then bear them off. Press Done to end your turn.",
    "Bear off every checker first to win the game. Win the match by reaching the points you chose."
  ],
  faq: [
    {
      q: "Is this backgammon game free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can two people play?",
      a: "Yes. Choose Two players and pass the device between turns. Ivory plays from the bottom and Ebony from the top."
    },
    {
      q: "What are a gammon and a backgammon?",
      a: "If you bear off all your checkers before the loser bears off any, it is a gammon and scores 2 points. If the loser also still has a checker on the bar or in your home board, it is a backgammon and scores 3."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bot rates every move you make against the best one available, then plays at a level just above yours. It shows that level, from 1 to 10, and changes it after each game."
    },
    {
      q: "Are the dice fair?",
      a: "Yes. Every roll is random for you and for the bot. The bots never see your next roll and get no lucky dice."
    },
    {
      q: "Is my match saved if I leave?",
      a: "Yes. The match is saved in your browser after every turn, and Continue picks it up where you stopped."
    }
  ],
  share: {
    alt: "Oak & Ivory, a backgammon game against computer bots",
    title: "Oak & Ivory",
    subtitle: "Backgammon on warm wood. Roll, race, bear off.",
    badge: "Free backgammon game"
  }
};

export const seo: GameSeo = {
  kind: "backgammon game against the computer or a friend",
  intro: [
    "Oak & Ivory is backgammon on a wooden board, with 15 ivory checkers for you and 15 ebony ones for the other side. Roll two dice, move a checker for each die and race all of yours home, then bear them off. Land on a lone enemy checker to send it to the bar, and stack two or more on a point to block it.",
    "Play a bot on Easy, Medium, Hard or Elite, or the Adaptive bot, which rates your moves and plays just above your level. Or pass one device between two players. Matches run to 1, 3, 5 or 7 points, with gammons worth 2 and backgammons 3, and are saved after every turn.",
  ],
  features: [
    "Five bots: Easy, Medium, Hard, Elite and an Adaptive one that follows how well you play",
    "Two players on one device, with Ivory at the bottom and Ebony at the top",
    "Matches to 1, 3, 5 or 7 points, with gammons and backgammons",
    "Glowing checkers and lit points that show every legal move",
    "Tap or drag, play both dice in one move, undo until you press Done",
    "Hints from the strongest bot, pip counts and point numbers",
    "A saved match, wins and losses for each level, and sound you can turn off",
  ],
  tips: [
    "Make points in your home board early. Each one makes it harder to come in from the bar.",
    "Avoid leaving single checkers where the bot can hit them with a likely roll.",
    "Six blocked points in a row trap a checker until you break them.",
    "Check the pip count. When you are ahead in the race, stop fighting and run home.",
    "Bear off from the highest point you can, and keep your checkers spread.",
  ],
  faq: [
    { q: "What happens when I roll a double?", a: "You play the number four times instead of twice. A roll of 4 and 4 moves 16 pips." },
    { q: "What if I cannot move?", a: "You lose your turn. If you can play only one die, you must play the higher one when you can." },
    { q: "What do the pips show?", a: "How far each side still has to travel to bear off every checker. The lower number is ahead in the race." },
    { q: "Does the game use the doubling cube?", a: "No. Every game is worth 1, 2 or 3 points, depending on how it ends." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of backgammon",
  paragraphs: [
    "The opening rolls decide a lot. With 3 and 1, 4 and 2, 6 and 1 or 5 and 3, make a new point in or near your home board. Every point you hold there is a wall the bot must get past, and when you hit one of its checkers, a strong home board can keep it on the bar for turns.",
    "Count the race. When your pip count is well below the bot's, stop hitting and simply bring everything home safely. When you are behind, keep two checkers back on a point in the bot's home board and wait for a shot. Leave single checkers only where few rolls can reach them, and never where a 6 and 1 hits them.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "backgammon back gammon tavla nardy nard dice die checkers bear off gammon match points doubles bar blot bot bots computer two player pass and play board wood classic";
