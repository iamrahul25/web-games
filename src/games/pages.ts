/**
 * What each game's two pages need: the guide at /game/<slug> and the game itself at /game/<slug>/play.
 * The longer article copy is in seo.ts and guides.ts.
 */
export interface GamePage {
  slug: string;
  name: string;
  /** Screen-reader heading of the play page. */
  heading: string;
  /** Title of the guide page (the site name is added to it). */
  title: string;
  description: string;
  /** One line for search snippets and share cards. */
  short: string;
  /** Plain description for structured data. */
  summary: string;
  genre: string[];
  keywords: string[];
  /** The standalone page under public/ shown in a frame. Games without it are React apps with their own play page. */
  src?: string;
  howTo: string[];
  faq: { q: string; a: string }[];
  /** The Open Graph share card. */
  share: { alt: string; title: string; subtitle: string; badge?: string };
}

export const GAME_PAGES: Record<string, GamePage> = {
  "2048": {
    slug: "2048",
    name: "2048",
    heading: "2048: slide the tiles and join the numbers",
    title: "2048: Play the Number Merging Puzzle Online",
    description: "Play 2048 free in your browser. Swipe or use the arrow keys to slide every tile on a 4 by 4 board. Two tiles with the same number join into one tile worth double, so 2 and 2 make 4, 4 and 4 make 8, all the way up to 2048. After each move a new tile appears, and the game ends when the board is full and nothing matches. Each merge ripples across the board and plays a soft mallet note that climbs as the numbers grow. You get three undos per game, you can keep going past 2048, and your board and best score are saved on your device. Free, no download, no sign-up.",
    short: "Slide the tiles, join matching numbers and double your way to 2048, with rippling merges and soft mallet notes.",
    summary: "Slide the tiles, join matching numbers and double your way to 2048, with rippling merges and soft mallet notes.",
    genre: [
      "Puzzle",
      "Number puzzle",
      "Casual"
    ],
    keywords: [
      "2048",
      "2048 game",
      "play 2048 online",
      "number merge game",
      "sliding tile puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/2048/index.html",
    howTo: [
      "Swipe on the board, or press the arrow keys or WASD. Every tile slides as far as it can that way.",
      "Two tiles with the same number join into one worth double. A tile can join only once per move.",
      "After every move a new 2 appears on an empty square, or now and then a 4.",
      "Each merge adds the new tile's number to your score.",
      "Reach 2048 to win, then keep going for 4096 and more. The game ends when no tile can move.",
      "Made a mistake? Undo takes back a move, three times per game."
    ],
    faq: [
      {
        q: "Is 2048 free to play here?",
        a: "Yes. 2048 is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I keep playing after 2048?",
        a: "Yes. When you make the 2048 tile you can keep going on the same board and aim for 4096, 8192 and higher."
      },
      {
        q: "Does 2048 save my game?",
        a: "Yes. The board, your score, your best score and the undos you have left are saved in your browser, so you can close the page and carry on later."
      },
      {
        q: "Can I turn the sound off?",
        a: "Yes. The Sound button mutes everything, and the game remembers your choice."
      },
      {
        q: "Can I change how 2048 looks?",
        a: "Yes. The Look button switches between the climb, where the scene rises from the sea floor to the sun, and the classic board. You can switch in the middle of a game without losing anything."
      }
    ],
    share: {
      alt: "2048: slide the tiles and join the numbers",
      title: "2048",
      subtitle: "Slide the tiles, join matching numbers and double your way to the golden 2048.",
      badge: "Free number puzzle"
    }
  },
  "last-card": {
    slug: "last-card",
    name: "Last Card",
    heading: "Last Card: the colour and number card game for 4 or 5 players",
    title: "Last Card: Free Online Card Game With Bots, 4 or 5 Players",
    description: "Play Last Card free in your browser, the classic card game of matching colours and numbers, with three or four bots at the table. Skip, reverse, stack +2 and +4 cards, choose the colour with a wild, and call your last card before someone catches you. Three bot levels, quick rounds, no download, no sign-up.",
    short: "Match colours and numbers, stack draw cards and empty your hand before three or four bots do.",
    summary: "Match colours and numbers, stack draw cards and empty your hand before three or four bots do.",
    genre: [
      "Card game",
      "Strategy",
      "Family"
    ],
    keywords: [
      "card game online",
      "colour matching card game",
      "card game with bots",
      "play cards against computer",
      "4 player card game",
      "5 player card game",
      "games like UNO",
      "crazy eights online",
      "free browser game",
      "Oolo Games"
    ],
    src: "/last-card/index.html",
    howTo: [
      "Choose a table of 4 or 5 players and how good the bots are, then tap Deal. Everyone gets seven cards.",
      "On your turn, tap a raised card to play it, or pull it up to the pile. It must match the colour, number or symbol of the top card.",
      "Nothing fits? Tap the deck to draw a card. If that one fits, you can play it straight away.",
      "Skip makes the next player miss a turn, Reverse turns play around, and +2 and Wild +4 make the next player draw. A Wild lets you choose the colour.",
      "With stacking on, answer a draw card with one of your own and the next player has to deal with the total.",
      "Want more chaos? Switch on two extra rules when you start a new game. With 7 swaps hands, whoever plays a 7 swaps all their cards with a player they choose. With 0 rotates hands, a 0 passes every hand on to the next player in the direction of play.",
      "Tap Last card! when you play down to one card. Forget it and a bot may catch you for two cards. When a bot forgets, tap Catch!",
      "On a keyboard, choose a card with the left and right arrow keys and press Enter. D draws, K keeps the drawn card, 1 to 4 pick a colour or a player to swap with, L calls your last card and C catches a bot."
    ],
    faq: [
      {
        q: "Is Last Card free?",
        a: "Yes. Last Card is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many people can play?",
        a: "You play against three or four bots, so there are four or five players at the table. There is no online play with other people."
      },
      {
        q: "Do the bots cheat?",
        a: "No. They see their own cards and what is on the table, the same as you. Harder bots save their wild cards, remember who had to draw on which colour and stop players who are about to win."
      },
      {
        q: "How is my score worked out?",
        a: "When you win, you score the cards the others still hold: numbers count their own value, Skip, Reverse and +2 count 20, and wild cards count 50. The total is doubled against Normal bots and tripled against Hard ones."
      }
    ],
    share: {
      alt: "Last Card: the colour and number card game for 4 or 5 players",
      title: "Last Card",
      subtitle: "Match it, stack it, and call your last card before the bots catch you.",
      badge: "Free card game"
    }
  },
  sunpane: {
    slug: "sunpane",
    name: "Sunpane",
    heading: "Sunpane: the endless block puzzle under seven skies",
    title: "Sunpane: Free Online Block Puzzle, Endless Play",
    description: "Play Sunpane free in your browser. Drag glossy blocks onto an 8 by 8 board. Fill a whole row or column and it bursts into light and tumbling cubes, making room for more. Fill several lines at once or keep a streak going to multiply your points, up to ten times. Every few lines the sky behind the board changes, from first light through golden hour to the northern lights, and brings a Reglaze that swaps your pieces for three new ones. There is no timer and no last level: the run goes on until nothing fits. Prefer something calmer? Switch to the stained glass look in Settings. Your run and best score are saved on your device. Free, no download, no sign-up.",
    short: "Drag glossy blocks onto the board, fill rows and columns, and chase your best score through seven skies.",
    summary: "Drag glossy blocks onto the board, fill rows and columns, and chase your best score through seven skies.",
    genre: [
      "Puzzle",
      "Block puzzle",
      "Casual"
    ],
    keywords: [
      "block puzzle",
      "endless block puzzle",
      "stained glass game",
      "line clearing puzzle",
      "high score puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/sunpane/index.html",
    howTo: [
      "Drag one of the three pieces onto the board. Pieces can't be turned.",
      "Fill a whole row or column and it bursts, leaving those squares empty again.",
      "Fill two or more lines with one piece for far more points.",
      "Keep a streak going: each piece that fills a line raises your multiplier. The three lights show how many pieces you have left before it goes out.",
      "Reach a new sky to earn a Reglaze, which swaps your pieces for three new ones.",
      "On a keyboard, press 1, 2 or 3 to pick up a piece, the arrow keys to move it and Enter to set it. R is Reglaze."
    ],
    faq: [
      {
        q: "Is Sunpane free?",
        a: "Yes. Sunpane is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Does Sunpane ever end?",
        a: "There is no last level and no timer. A run ends only when none of your pieces fit and you have no Reglaze left."
      },
      {
        q: "Does Sunpane save my game?",
        a: "Yes. The board, your pieces, your score and your best score are saved in your browser, so you can close the page and carry on later."
      },
      {
        q: "Can I turn the sound off?",
        a: "Yes. Open Settings in the game to switch the music or all sound off. The game remembers your choice."
      },
      {
        q: "Can I change how Sunpane looks?",
        a: "Yes. Settings has two looks: glossy blocks and stained glass. You can switch in the middle of a run without losing anything."
      }
    ],
    share: {
      alt: "Sunpane: the endless block puzzle under seven skies",
      title: "Sunpane",
      subtitle: "Fill rows and columns with glossy blocks and let the light burst through.",
      badge: "Free block puzzle"
    }
  },
  jigsaw: {
    slug: "jigsaw",
    name: "Jigsaw Puzzle",
    heading: "Jigsaw Puzzle: free online jigsaws from 12 to 300 pieces",
    title: "Jigsaw Puzzle: Free Online Jigsaws, 12 to 300 Pieces",
    description: "Play jigsaw puzzles free in your browser. Choose from 20 photos of animals, places and flowers, and set the difficulty with the number of pieces: 12, 24, 48, 108, 192 or 300. Pieces click into place, join each other on the table and wait for you when you leave. No download, no sign-up.",
    short: "Pick one of 20 photos, choose from 12 to 300 pieces and put the picture together.",
    summary: "Pick one of 20 photos, choose from 12 to 300 pieces and put the picture together.",
    genre: [
      "Puzzle",
      "Jigsaw",
      "Relaxing"
    ],
    keywords: [
      "jigsaw puzzle",
      "online jigsaw puzzle",
      "free jigsaw puzzles",
      "picture puzzle",
      "photo jigsaw",
      "300 piece jigsaw",
      "jigsaw for kids",
      "free browser game",
      "Oolo Games"
    ],
    src: "/jigsaw/index.html",
    howTo: [
      "Tap Puzzles to choose a picture and the number of pieces. More pieces make it harder and earn more stars.",
      "Drag a piece from the tray into the picture. It clicks and stays when it is in the right place.",
      "Pieces that belong together also join outside the picture. Drag one and the rest come along.",
      "Edges shows only the border pieces, Picture shows the whole photo, and Guide shows or hides a faded picture under the board. It starts hidden; turn it on for an easier puzzle.",
      "Hint lights up a piece and the place where it belongs. Hints are free.",
      "Zoom with two fingers or the mouse wheel, and drag an empty spot to move around.",
      "On a keyboard, choose a piece with the left and right arrow keys, pick it up with Enter, move it with the arrow keys and press Enter to place it."
    ],
    faq: [
      {
        q: "Is Jigsaw Puzzle free?",
        a: "Yes. Every picture and every size is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many pieces do the puzzles have?",
        a: "You choose: 12, 24, 48, 108, 192 or 300 pieces. All 20 pictures can be played at every size."
      },
      {
        q: "Can I leave a puzzle and finish it later?",
        a: "Yes. Your pieces and your time are saved in your browser, for up to 12 unfinished puzzles."
      },
      {
        q: "Can I play on a phone?",
        a: "Yes. Drag the pieces with your finger and pinch to zoom in. 12 to 108 pieces are the most comfortable on a small screen."
      }
    ],
    share: {
      alt: "Jigsaw Puzzle: free online jigsaws from 12 to 300 pieces",
      title: "Jigsaw Puzzle",
      subtitle: "20 beautiful photos. 12 to 300 pieces. Find where each one fits.",
      badge: "Free jigsaw puzzle"
    }
  },
  chess: {
    slug: "chess",
    name: "Chess",
    heading: "Chess: play against seven computer bots rated 400 to 2450",
    title: "Chess vs Computer: 7 Bots Rated 400 to 2450, Free",
    description: "Play chess free against the computer. Seven bots from a 400-rated beginner to a 2450-rated grandmaster, clocks from 1 to 15 minutes or none, a score and stars for every bot you beat, and a review that shows your mistakes after the game. No download, no sign-up.",
    short: "Play chess against seven bots rated 400 to 2450, on the clock, and climb the ladder.",
    summary: "Play chess against seven bots rated 400 to 2450, on the clock, and climb the ladder.",
    genre: [
      "Strategy",
      "Board",
      "Classic"
    ],
    keywords: [
      "chess",
      "play chess online",
      "chess vs computer",
      "chess bots",
      "chess against computer",
      "free chess game",
      "blitz chess",
      "chess with clock",
      "Oolo Games"
    ],
    src: "/chess/index.html",
    howTo: [
      "Choose a bot, your colour and the time for each player, then press Play.",
      "Drag a piece, or tap it and then tap a marked square. You win by checkmate: attack the king so that it cannot escape.",
      "During the bot's turn you can already plan your next move. It is played at once if it is still allowed.",
      "On a clock, your time runs while you think. If it runs out, you lose.",
      "Every win scores points: more for stronger bots, faster clocks, time left and short games.",
      "Win without hints or undo for two stars, and do it on a clock for all three.",
      "After the game, Review marks your mistakes and shows the better move."
    ],
    faq: [
      {
        q: "Is this chess game free?",
        a: "Yes. All seven bots are free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How strong are the chess bots?",
        a: "They are rated about 400, 800, 1200, 1500, 1800, 2100 and 2450, from a beginner who leaves pieces hanging to a grandmaster."
      },
      {
        q: "Can I play without a clock?",
        a: "Yes. Choose the ∞ setting to think as long as you like. Clocks of 1, 3, 5, 10 and 15 minutes are there when you want pressure."
      },
      {
        q: "Can I take a move back or get a hint?",
        a: "Yes, as often as you like. Each one costs points, and a win with help earns one star and doesn't change your rating."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. An unfinished game waits in your browser with its clocks stopped, and you can carry on when you come back."
      }
    ],
    share: {
      alt: "Chess: play against seven bots rated 400 to 2450",
      title: "Chess",
      subtitle: "Seven bots from 400 to 2450. Beat them on the clock.",
      badge: "Free chess game"
    }
  },
  carrom: {
    slug: "carrom",
    name: "Carrom",
    heading: "Carrom: play against the computer or with friends",
    title: "Carrom Online: Play vs Computer or Friends, Free",
    description: "Play Carrom free in your browser, for 2 to 4 players. Flick the striker, pocket your coins and cover the queen against computer players on Easy, Medium, Hard, Elite or Adaptive, or with friends on one device. No download, no sign-up.",
    short: "Flick the striker, pocket your coins, cover the queen. 2 to 4 players, bots or friends.",
    summary: "Flick the striker, pocket your coins, cover the queen. 2 to 4 players, bots or friends.",
    genre: [
      "Board",
      "Physics",
      "Sports"
    ],
    keywords: [
      "carrom",
      "carrom online",
      "play carrom",
      "carrom board game",
      "carrom vs computer",
      "carrom with friends",
      "carrom 2 player",
      "carrom 4 player",
      "free carrom game",
      "Oolo Games"
    ],
    src: "/carrom/index.html",
    howTo: [
      "Choose how many people and bots play, the bots' level and the kind of game, then press Play.",
      "Slide the striker along your base line with the rail under the board, or drag it sideways.",
      "Press anywhere on the board, pull back and let go. The further you pull, the harder the stroke. Let go near where you started to cancel.",
      "On a keyboard, A and D place the striker, the left and right arrows aim, up and down set the power and Enter shoots.",
      "Pocket one of your own coins and you go again. One of the other side's coins counts for them.",
      "Pocket the queen and then one of your coins to cover it. Pocket all nine of your coins, with the queen covered, to win the board."
    ],
    faq: [
      {
        q: "Is this Carrom game free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play Carrom with friends?",
        a: "Yes, with up to four people on one device. The board turns to whoever plays. Bots can take the empty seats, and four players make two pairs in a classic game."
      },
      {
        q: "What does Adaptive mean?",
        a: "The Adaptive bots follow how you play. They remember how strong you are from board to board, aim less steadily when you fall behind and better when you run away with it, so most boards stay open until the last coins."
      },
      {
        q: "What is the difference between Classic and Points?",
        a: "In Classic one side plays white and the other black, and the first to pocket all nine coins with the queen covered wins. In Points everyone takes any coin: white is 20, black is 10 and the queen is 50. Three players always play for points."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The board is saved in your browser after every stroke, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Carrom: flick the striker and pocket your coins",
      title: "Carrom",
      subtitle: "Flick, pocket, cover the queen. 2 to 4 players.",
      badge: "Free Carrom game"
    }
  },
  "business-tycoon": {
    slug: "business-tycoon",
    name: "Business Tycoon",
    heading: "Business Tycoon: the Indian business board game",
    title: "Business Game Online: Play Business Tycoon India, Free",
    description: "Play the Indian business board game free in your browser, for 2 to 4 players. Buy cities from Patna to Mumbai, collect rent, trade and build hotels against bots on Easy, Medium, Hard, Elite or Adaptive, or with friends on one device. No download, no sign-up.",
    short: "Buy Indian cities, collect rent, build hotels. 2 to 4 players, bots or friends.",
    summary: "Buy Indian cities, collect rent, build hotels. 2 to 4 players, bots or friends.",
    genre: [
      "Board",
      "Strategy"
    ],
    keywords: [
      "business game",
      "business game online",
      "business tycoon",
      "indian business game",
      "business board game",
      "business game india",
      "play business game with friends",
      "business game vs computer",
      "property trading board game",
      "vyapar game",
      "Oolo Games"
    ],
    src: "/business-tycoon/index.html",
    howTo: [
      "Choose how many people and bots play, the bots' level and how long the game lasts, then press Play.",
      "Roll the dice. You get ₹1,500 each time you pass Start, and a double lets you roll again.",
      "Buy the city you land on, or leave it and everyone bids for it. Others who land on your cities pay you rent.",
      "Own every city of a region to double its rent, then press Cities to build up to three houses and a hotel.",
      "Press Trade on your turn to swap cities and money with another player.",
      "If you can't pay, sell buildings or take loans on your cities. The last player left wins, or the richest one when the rounds are over."
    ],
    faq: [
      {
        q: "Is Business Tycoon free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. The rupees in it are only play money."
      },
      {
        q: "Can I play it with friends?",
        a: "Yes, with up to four people on one device. The board shows whose turn it is, and bots can take the empty seats."
      },
      {
        q: "What does Adaptive mean?",
        a: "The Adaptive bots follow how you play. They remember how strong you are from game to game, and play better or worse as you pull ahead or fall behind, so the game stays open. The dice are the same for everyone on every level."
      },
      {
        q: "How long does a game take?",
        a: "A quick game is 15 rounds, about 5 to 10 minutes. A normal one is 30 rounds, about 10 to 20 minutes. A full game goes on until one player is left. Rents go up from round 20, so it does come to an end."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Business Tycoon: buy Indian cities and build hotels",
      title: "Business Tycoon",
      subtitle: "Buy cities, build hotels, own the map. 2 to 4 players.",
      badge: "Free Indian business game"
    }
  },
  deedhaven: {
    slug: "deedhaven",
    name: "Deedhaven",
    heading: "Deedhaven: the harbour property trading game",
    title: "Deedhaven: Property Trading Board Game Online, Free",
    description: "Play Deedhaven, a free property trading board game for 2 to 4 players, in your browser. Buy plots, build up floor by floor, bid in secret and trade against bots on Easy, Medium, Hard, Elite or Adaptive, or with friends on one device. No download, no sign-up.",
    short: "Buy harbour plots, build up, collect rent. 2 to 4 players, bots or friends.",
    summary: "Buy harbour plots, build up, collect rent. 2 to 4 players, bots or friends.",
    genre: [
      "Board",
      "Strategy"
    ],
    keywords: [
      "deedhaven",
      "property trading game",
      "property board game online",
      "property trading board game",
      "buy and rent board game",
      "real estate board game",
      "board game vs computer",
      "board game with friends on one device",
      "auction board game",
      "Oolo Games"
    ],
    src: "/deedhaven/index.html",
    howTo: [
      "Choose how many people and bots play, the bots' level, the length of the game and your colours, then press Play.",
      "Roll the dice and sail on. With a wind token you can go one square more or less than you rolled.",
      "Buy the plot you land on, or send it to auction, where everyone seals one secret bid. Others who land on your plots pay you rent.",
      "Own two plots of a district to build two floors on each, and all three to build four. Press Plots to build.",
      "Press Trade on your turn to swap plots and clams with another player.",
      "If you can't pay, pawn plots or sell floors. The last player left wins, or the richest one when the rounds are over."
    ],
    faq: [
      {
        q: "Is Deedhaven free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. The clams in it are only play money."
      },
      {
        q: "Can I play it with friends?",
        a: "Yes, with up to four people on one device. The board shows whose turn it is, and bots can take the empty seats. In an auction the game asks you to hand the device on, so the bids stay secret."
      },
      {
        q: "What does Adaptive mean?",
        a: "The Adaptive bots follow how you play. They remember how strong you are from game to game, and play better or worse as you pull ahead or fall behind, so the game stays open. The dice are the same for everyone on every level."
      },
      {
        q: "Can I change the colours?",
        a: "Yes. There are five themes: Lagoon, Ember, Meadow, Midnight and Sherbet. Pick one before the game or press Colours at any time. Each one has a light and a dark version."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Deedhaven: buy plots and build up in a harbour town",
      title: "Deedhaven",
      subtitle: "Buy plots, build up, catch the wind. 2 to 4 players.",
      badge: "Free property trading game"
    }
  },
  "moon-market": {
    slug: "moon-market",
    name: "Moon Market",
    heading: "Moon Market: the night bazaar property card game",
    title: "Moon Market: Property Card Game vs Bots Online, Free",
    description: "Play Moon Market, a free property card game, in your browser. Collect sets of stalls, charge fees, steal, swap and block against 1 to 3 bots on Easy, Medium, Hard, Elite or Adaptive. No download, no sign-up.",
    short: "Collect full lanes of stalls, charge fees, steal and block. You against 1 to 3 bots.",
    summary: "Collect full lanes of stalls, charge fees, steal and block. You against 1 to 3 bots.",
    genre: [
      "Card",
      "Strategy"
    ],
    keywords: [
      "moon market",
      "property card game",
      "property card game online",
      "set collection card game",
      "card game vs computer",
      "rent and steal card game",
      "fast card game online",
      "strategy card game",
      "free card game no download",
      "Oolo Games"
    ],
    src: "/moon-market/index.html",
    howTo: [
      "Choose how many rivals you want, their level and the length of the game, then deal the cards.",
      "On your turn you draw two cards, or five if your hand is empty, and play up to three.",
      "Open stalls in their lanes, and put coins or spare action cards into your till. Tap a card to see what it can do, or drag it where it belongs.",
      "Play Rush Hour and other cards to collect fees. Rivals pay from their till, or with stalls if the till is too small.",
      "Take stalls with Sneak and Odd Swap, or a whole lane with Moonlight Flit. Keep a Shoo! to chase off what is played against you.",
      "The first player with three full lanes wins, or with two in a quick game."
    ],
    faq: [
      {
        q: "Is Moon Market free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. The moons in it are only play money."
      },
      {
        q: "How many players can play?",
        a: "You play against one, two or three bots. Because everybody's cards are secret, it is a game for one person on one device."
      },
      {
        q: "What is the difference between the bot levels?",
        a: "Easy bots play their cards as they come. Medium bots plan a little, and Hard bots weigh every card and pay cleverly. Elite bots play the next turns out in their heads before they choose. No bot looks at your hand, and the deck is the same for everyone."
      },
      {
        q: "What does Adaptive mean?",
        a: "The Adaptive bots follow how you play. They remember how strong you are from game to game, and play better or worse as you pull ahead or fall behind, so the game stays open."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The game is saved in your browser after every card, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Moon Market: open stalls and collect full lanes at a night bazaar",
      title: "Moon Market",
      subtitle: "Open stalls, collect fees, chase off the raccoon.",
      badge: "Free property card game"
    }
  },
  ludo: {
    slug: "ludo",
    name: "Ludo",
    heading: "Ludo: play against the computer or with friends on one device",
    title: "Ludo Online: Play vs Computer or Friends, Free",
    description: "Play Ludo free in your browser, for 2 to 4 players. Race against computer players on three levels or pass one device round with friends. Fair dice, captures, safe stars, a quick game and saved games. No download, no sign-up.",
    short: "The classic race for 2 to 4 players, against bots or with friends on one device.",
    summary: "The classic race for 2 to 4 players, against bots or with friends on one device.",
    genre: [
      "Board",
      "Family",
      "Classic"
    ],
    keywords: [
      "ludo",
      "ludo online",
      "play ludo",
      "ludo vs computer",
      "ludo with friends",
      "ludo 2 player",
      "ludo 4 player",
      "free ludo game",
      "Oolo Games"
    ],
    src: "/ludo/index.html",
    howTo: [
      "Choose how many people and bots play, then press Play. Two to four can sit at the board.",
      "Tap the die to roll. A 6 brings a token out of your yard onto its start square.",
      "Move one token clockwise by the number you rolled. If only one token can move, it moves by itself.",
      "Land on another colour to send its tokens back to their yard. On the eight star squares everyone is safe.",
      "You roll again after a 6, after a capture and when a token gets home. A third 6 in a row loses the turn.",
      "After one lap, a token turns into its own coloured column. It needs the exact number to reach the middle.",
      "All four tokens home wins. In a quick game, one token starts on the board and two home are enough."
    ],
    faq: [
      {
        q: "Is this Ludo game free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play Ludo with friends?",
        a: "Yes, with up to four people on one device. Set how many people play and pass the phone or tablet round. Bots can take the empty seats."
      },
      {
        q: "Are the dice fair?",
        a: "Yes. People and bots use the same random die, and each number comes up one time in six. After the game you can see how many sixes everyone rolled."
      },
      {
        q: "How long does a game take?",
        a: "About 5 minutes for two players and 15 for four. A quick game takes about half as long, and the Fast button speeds up the bots."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The game is saved in your browser after every roll, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Ludo: the classic board game against bots or with friends",
      title: "Ludo",
      subtitle: "Roll a six, capture and race home. 2 to 4 players.",
      badge: "Free Ludo game"
    }
  },
  "kettle-corps": {
    slug: "kettle-corps",
    name: "Kettle Corps",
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
    src: "/kettle-corps/index.html",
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
  },
  "hill-hopper": {
    slug: "hill-hopper",
    name: "Hill Hopper",
    heading: "Hill Hopper: the hill climb driving game",
    title: "Hill Hopper: Free Hill Climb Driving Game",
    description: "Play Hill Hopper free in your browser: a hill climb driving game with springy car physics, four scenes, four vehicles, upgrades and suspension tuning. Works on phones. No download, no sign-up.",
    short: "Balance gas and brake over steep hills, flip for coins and reach the next fuel can.",
    summary: "Balance gas and brake over steep hills, flip for coins and reach the next fuel can.",
    genre: [
      "Racing",
      "Driving",
      "Arcade"
    ],
    keywords: [
      "hill hopper",
      "hill climb game",
      "hill climb driving game",
      "games like hill climb racing",
      "physics driving game",
      "monster truck hill game",
      "uphill bike game",
      "car upgrade game",
      "free browser racing game",
      "Oolo Games"
    ],
    src: "/hill-hopper/index.html",
    howTo: [
      "Press the right pedal, the right arrow or D for gas. Press the left pedal, the left arrow or A to brake and reverse.",
      "Keep the car balanced. If the driver's head touches the ground, the run is over.",
      "In the air, gas lifts the nose and the brake drops it. Land on both wheels.",
      "Pick up fuel cans before the tank is empty.",
      "Collect coins, and earn more with flips, wheelies, long jumps and every 250 metres.",
      "Spend coins in the garage on upgrades and vehicles, and open new scenes from the title screen."
    ],
    faq: [
      {
        q: "Is Hill Hopper free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. There is a pedal under each thumb, and it works with the phone upright or sideways."
      },
      {
        q: "How do I unlock the other scenes and vehicles?",
        a: "With the coins you earn while driving. Scenes cost from 3,000 to 15,000 coins and vehicles from 4,000 to 20,000."
      },
      {
        q: "Does it have levels?",
        a: "No. Every run is endless and gets harder as you go. Your furthest distance in each scene is what counts."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Coins, vehicles, upgrades and best distances are kept in your browser on this device."
      }
    ],
    share: {
      alt: "Hill Hopper, a hill climb driving game with a dog in a jeep",
      title: "Hill Hopper",
      subtitle: "Two pedals. One tank. How far can you go?",
      badge: "Free driving game"
    }
  },
  ninefold: {
    slug: "ninefold",
    name: "Ninefold",
    heading: "Ninefold: Sudoku in six worlds",
    title: "Ninefold: Free Online Sudoku with 60 Levels",
    description: "Play Sudoku free in your browser. Ninefold has 60 puzzles from beginner to master, with pencil notes, undo, a timer, stars and hints that explain the logic. No download, no sign-up.",
    short: "Sudoku with 60 puzzles from beginner to master, pencil notes and hints that explain the logic.",
    summary: "Sudoku with 60 puzzles from beginner to master, pencil notes and hints that explain the logic.",
    genre: [
      "Puzzle",
      "Number puzzle",
      "Logic"
    ],
    keywords: [
      "sudoku",
      "sudoku online",
      "free sudoku",
      "play sudoku",
      "easy sudoku",
      "hard sudoku",
      "sudoku with hints",
      "sudoku with notes",
      "sudoku for beginners",
      "ninefold",
      "Oolo Games"
    ],
    src: "/ninefold/index.html",
    howTo: [
      "Fill the grid so that every row, every column and every 3x3 box has the numbers 1 to 9, once each.",
      "Tap a cell, then tap a number. Tap the same number again to clear it.",
      "Switch on Notes to pencil in the numbers a cell could be. Placing a number tidies the notes around it.",
      "A wrong number turns red and counts as a mistake. Erase it or try another.",
      "Hint fills in one cell and tells you why the number belongs there.",
      "No mistakes and no hints earn three stars, one or two earn two, and more earn one.",
      "Solve three levels in a world to open the next one."
    ],
    faq: [
      {
        q: "Is Ninefold free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Is Ninefold the same as Sudoku?",
        a: "Yes. It follows the classic Sudoku rules on a 9x9 grid. The six worlds set the difficulty: Beginner, Easy, Medium, Hard, Expert and Master."
      },
      {
        q: "Does every puzzle have one solution?",
        a: "Yes. All 60 puzzles have exactly one solution, so you never have to choose between two right answers."
      },
      {
        q: "How do the hints work?",
        a: "A hint looks for the next simple step, fills it in and explains it, for example that a 7 fits only one cell in a box. If the puzzle needs an advanced pattern at that point, it says so and fills in a cell for you."
      },
      {
        q: "Can I stop and carry on later?",
        a: "Yes. The puzzle, your notes and the time are saved in your browser, and Continue brings you back to it."
      }
    ],
    share: {
      alt: "Ninefold, a Sudoku game with 60 puzzles in six worlds",
      title: "Ninefold",
      subtitle: "Sudoku, one calm world at a time",
      badge: "60 levels"
    }
  },
  wordgrove: {
    slug: "wordgrove",
    name: "Wordgrove",
    heading: "Wordgrove: a crossword tile game with 100 levels",
    title: "Crossword Tile Word Game Online: Wordgrove, Free",
    description: "Build crossing words from seven letter tiles on a 15 by 15 board with double and triple squares. 100 levels from Easy to Elite and quick matches against four word bots. Free in your browser, no sign-up.",
    short: "Build crossing words from letter tiles and climb 100 levels.",
    summary: "Build crossing words from seven letter tiles on a board with bonus squares, climb 100 levels or beat a word bot.",
    genre: [
      "Puzzle",
      "Words",
      "Board"
    ],
    keywords: [
      "word game",
      "crossword tile game",
      "word board game",
      "letter tile game",
      "word game vs computer",
      "free word game",
      "spelling game",
      "word puzzle levels",
      "Oolo Games"
    ],
    src: "/wordgrove/index.html",
    howTo: [
      "Press Play levels and pick a level, or Quick match for a full game against a bot.",
      "Drag tiles from your rack onto the board, or tap a tile and then a square.",
      "Place tiles in one line, touching the tiles already on the board. The first word covers the centre square.",
      "Every new word you make must be in the word list. Press Play to score it, or Recall to take the tiles back.",
      "Coloured squares double or triple a letter or the whole word. Using all seven tiles adds 40 points.",
      "Meet the level's goal within its turns to win and earn up to three stars."
    ],
    faq: [
      {
        q: "Is Wordgrove free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "What kinds of levels are there?",
        a: "Three. In a score level you reach a target score within a few turns. In a long-word level you play one word of the length asked. In a duel you finish ahead of a grove bot. Every 25th level is a boss duel."
      },
      {
        q: "What do the coloured squares do?",
        a: "Light blue doubles a letter and dark blue triples it. Yellow doubles the whole word and red triples it. A square only counts in the turn you cover it."
      },
      {
        q: "What are the blank tiles?",
        a: "There are two wild tiles. When you place one, choose any letter for it. It is worth no points."
      },
      {
        q: "Can I swap my tiles?",
        a: "Yes. Swap trades the tiles you choose for new ones from the bag, but it uses your turn."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Your stars and unlocked levels are saved in your browser."
      }
    ],
    share: {
      alt: "Wordgrove, a crossword tile word game with 100 levels",
      title: "Wordgrove",
      subtitle: "Grow words. Score big. Climb 100 levels.",
      badge: "Free word game"
    }
  },
  guesswork: {
    slug: "guesswork",
    name: "Guesswork",
    heading: "Guesswork: guess the five-letter word in six tries",
    title: "Guesswork: Daily Five-Letter Word Guessing Game, Free",
    description: "Guess the hidden five-letter word in six tries. Coloured tiles show which letters are in the right spot, in the wrong spot or not in the word. A new daily word, endless free play and hard mode. Free, no sign-up.",
    short: "Find the hidden five-letter word in six guesses. A new daily word, or endless free play.",
    summary: "Find the hidden five-letter word in six guesses. A new daily word, or endless free play.",
    genre: [
      "Word",
      "Puzzle",
      "Brain"
    ],
    keywords: [
      "five letter word game",
      "5 letter word game",
      "word guessing game",
      "daily word game",
      "daily word puzzle",
      "guess the word",
      "unlimited word game",
      "free word game online",
      "Oolo Games"
    ],
    src: "/guesswork/index.html",
    howTo: [
      "Press Daily word for today's puzzle, or Free play for a new word every round.",
      "Type any five-letter word, with the on-screen keys or your own keyboard, and press Enter.",
      "A green tile means the letter is in the word, in that spot.",
      "A gold tile means the letter is in the word, but in another spot.",
      "A grey tile means the letter is not in the word. The keyboard keeps the colours, so you can see which letters are left.",
      "Find the word within six guesses to win and keep your streak going."
    ],
    faq: [
      {
        q: "Is Guesswork free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "When does the daily word change?",
        a: "At midnight in your own time zone. Everyone gets the same daily word on the same day. Free play has no limit: press Next word for another one."
      },
      {
        q: "What is hard mode?",
        a: "In hard mode a green letter has to stay in its spot and a gold letter has to be used in every later guess. Turn it on in Settings. It starts with your next new round."
      },
      {
        q: "Can I hide the on-screen keyboard?",
        a: "Yes. Press the keyboard button at the top of the game, or switch it off in Settings, and type on your own keyboard. Press the button or Show keyboard to bring it back."
      },
      {
        q: "What happens when a letter appears twice?",
        a: "Each tile is coloured on its own. If you use a letter twice and the word has it once, only one of your tiles turns green or gold and the other turns grey."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Your statistics, streaks and the round you are playing are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Guesswork, a five-letter word guessing game",
      title: "Guesswork",
      subtitle: "Five letters. Six tries. Crack the word.",
      badge: "New word daily"
    }
  },
  hangman: {
    slug: "hangman",
    name: "Hangman",
    heading: "Hangman: guess the word one letter at a time",
    title: "Hangman Online: 1,000 Free Word Levels",
    description: "Play Hangman free in your browser. 1,000 words in 35 categories, from short and easy to long and hard, each with a hint and its meaning, plus an endless word generator. No sign-up.",
    short: "Guess the hidden word before the stick figure is finished. 1,000 words, or endless random ones.",
    summary: "Guess the hidden word before the stick figure is finished. 1,000 words, or endless random ones.",
    genre: [
      "Word",
      "Puzzle",
      "Classic"
    ],
    keywords: [
      "hangman",
      "hangman online",
      "play hangman",
      "hangman game free",
      "word guessing game",
      "hangman word generator",
      "hangman with hints",
      "guess the word",
      "Oolo Games"
    ],
    src: "/hangman/index.html",
    howTo: [
      "Press Play for your next level, or open Levels and choose Easy, Medium or Hard.",
      "Look at the category, the one-word hint and the number of letters, then tap a letter or type it on your keyboard.",
      "A right letter shows up everywhere it is in the word. A wrong one adds a part to the drawing.",
      "Six mistakes and the figure is finished. Solve the word before that.",
      "Show letter fills in one letter of the word, but costs you one of the six tries.",
      "Up to one lost try earns three stars, two or three earn two, and more earn one."
    ],
    faq: [
      {
        q: "Is this Hangman game free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many wrong guesses do I get?",
        a: "Six. Every wrong letter draws one part of the figure: the head, the body, two arms and two legs. Show letter uses up one try as well."
      },
      {
        q: "How long are the words?",
        a: "Easy words have 3 or 4 letters, Medium words 5 or 6, and Hard words 7 or more. You can start with any of the three."
      },
      {
        q: "What is the word generator?",
        a: "It gives you one random word after another from the same 1,000 words, at the difficulty you pick or mixed. It counts how many you solve in a row."
      },
      {
        q: "What happens when I don't solve a word?",
        a: "You see the word with its meaning and can try the level again. The next level opens either way, so one hard word never blocks you."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Your stars, missed levels and best streaks are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Hangman, a word guessing game with 1,000 levels",
      title: "Hangman",
      subtitle: "Guess the word before the drawing is done",
      badge: "1,000 levels"
    }
  },
  "marble-mosaic": {
    slug: "marble-mosaic",
    name: "Marble Mosaic",
    heading: "Marble Mosaic: roll the marble and paint every tile",
    title: "Marble Mosaic: Roll and Paint Maze Puzzle",
    description: "Play Marble Mosaic free in your browser. Swipe to roll a glass marble until it hits a wall and paint every tile it crosses. 60 levels with stars, undo and hints. No download, no sign-up.",
    short: "Roll a glass marble from wall to wall and paint every tile of the mosaic. 60 levels.",
    summary: "Roll a glass marble from wall to wall and paint every tile of the mosaic. 60 levels.",
    genre: [
      "Puzzle",
      "Maze",
      "Casual"
    ],
    keywords: [
      "marble mosaic",
      "roll and paint game",
      "paint the maze",
      "marble puzzle game",
      "ball maze painting game",
      "sliding ball puzzle",
      "swipe puzzle",
      "free puzzle game",
      "Oolo Games"
    ],
    src: "/marble-mosaic/index.html",
    howTo: [
      "Swipe, or press an arrow key, to roll the marble. It keeps going until it hits a wall.",
      "Every tile it crosses gets painted.",
      "Paint all the tiles to finish the level.",
      "Match the goal, the fewest moves possible, for three stars.",
      "Undo takes back a move, Restart clears the board and Hint shows the next roll."
    ],
    faq: [
      {
        q: "Is Marble Mosaic free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "There are 60, in six worlds of ten. The first takes a single move and the last takes 18."
      },
      {
        q: "Can I get stuck?",
        a: "On some boards, yes. If there is no way left to paint every tile, the game tells you and the Undo button starts to pulse."
      },
      {
        q: "What if a level is too hard?",
        a: "Skip it. The three levels after the last one you solved are open, so you can come back to it later."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Your stars are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Marble Mosaic, a roll-and-paint puzzle with 60 levels",
      title: "Marble Mosaic",
      subtitle: "Roll the marble. Paint every tile",
      badge: "60 levels"
    }
  },
  "beasts-vs-aliens": {
    slug: "beasts-vs-aliens",
    name: "Beasts vs Aliens",
    heading: "Beasts vs Aliens: the farm lane defense game",
    title: "Beasts vs Aliens: Free Lane Defense Game",
    description: "Play Beasts vs Aliens free in your browser: a lane defense game where farm animals guard the barn from space aliens. Pick your animals, plant them on the field and stop every wave across ten levels, night and storm included. Works on phones. No download, no sign-up.",
    short: "Plant farm animals in five lanes and stop the space aliens before they reach the barn.",
    summary: "A lane defense game: plant hens, porcupines, owls, bears and more in five lanes to stop space aliens reaching the barn.",
    genre: [
      "Strategy",
      "Tower defense",
      "Casual"
    ],
    keywords: [
      "beasts vs aliens",
      "lane defense game",
      "tower defense game",
      "farm defense game",
      "animals vs aliens game",
      "strategy game for kids",
      "free tower defense online",
      "defend the barn game",
      "free browser strategy game",
      "Oolo Games"
    ],
    src: "/beasts-vs-aliens/index.html",
    howTo: [
      "Before each level, choose up to eight animals for your tray.",
      "Tap an animal card, then a tile on the field, to plant it. Each animal costs energy and needs a moment to recharge.",
      "Tap the golden eggs and milk churns to collect energy. Hens lay eggs, cows give churns, and by day eggs fall from the sky.",
      "Aliens walk in from the woods on the right. Shooters fire down their own lane, so cover every lane.",
      "If an alien gets past everything, that lane's hay roller flattens it once. A second alien in that lane reaches the barn and the level is lost.",
      "Win a level to unlock the next one and a new animal. On a computer, keys 1 to 8 pick a card and P pauses."
    ],
    faq: [
      {
        q: "Is Beasts vs Aliens free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. It is best with the phone sideways, so the field is bigger."
      },
      {
        q: "How many levels are there?",
        a: "Ten, across three places: four on a sunny farm, three on a night farm and three on a stormy moor. The last one ends with the Mothership."
      },
      {
        q: "How do I get three stars?",
        a: "Win without using any of the hay rollers. Using one or two gives two stars, and more than that gives one."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Unlocked levels, stars and your last choice of animals are kept in your browser, and with your account when you sign in."
      }
    ],
    share: {
      alt: "Beasts vs Aliens, a lane defense game with farm animals and purple space aliens",
      title: "Beasts vs Aliens",
      subtitle: "Plant the farm. Hold the lanes. Save the barn.",
      badge: "Free lane defense"
    }
  },
  "snakes-and-ladders": {
    slug: "snakes-and-ladders",
    name: "Snakes & Ladders",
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
    src: "/snakes-and-ladders/index.html",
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
  },
  "corner-pocket": {
    slug: "corner-pocket",
    name: "Corner Pocket",
    heading: "Corner Pocket: 8 Ball and 9 Ball pool against bots or friends",
    title: "Corner Pocket: Free 8 Ball Pool Game Online vs Bots or Friends",
    description: "Play pool free in your browser. 8 Ball, 9 Ball and Cutthroat for 2 to 4 players with real ball physics and spin, bots from Easy to Elite, an Adaptive level, or friends on one device. No download, no sign-up.",
    short: "8 Ball, 9 Ball and Cutthroat with real ball physics. 2 to 4 players, bots or friends.",
    summary: "8 Ball, 9 Ball and Cutthroat with real ball physics. 2 to 4 players, bots or friends.",
    genre: [
      "Sports",
      "Skill",
      "Multiplayer"
    ],
    keywords: [
      "pool game",
      "pool game online",
      "8 ball pool",
      "9 ball pool",
      "billiards online",
      "pool vs computer",
      "2 player pool game",
      "4 player pool game",
      "cutthroat pool",
      "free pool game",
      "Oolo Games"
    ],
    src: "/corner-pocket/index.html",
    howTo: [
      "Choose two, three or four players, the game, how many of them are people and how strong the bots are, then press Play.",
      "Aim by moving the mouse over the table, or by dragging on it with a finger. The thin ring shows where the cue ball will hit.",
      "Pull the cue on the left down and let go to shoot. The further you pull, the harder the shot. Push it back up to cancel.",
      "Tap the white ball on the right to choose where the cue hits it: high to run on, low to come back, left or right for side spin.",
      "In 8 Ball, pot all your solids or stripes and then the 8. In 9 Ball, hit the lowest ball first and pot the 9. In Cutthroat, pot the others' balls and keep yours.",
      "After a foul, the next player may put the cue ball anywhere on the table."
    ],
    faq: [
      {
        q: "Is Corner Pocket free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play pool with friends?",
        a: "Yes, with up to four people on one device. Set how many people play and take turns at the table. Bots can take the empty seats."
      },
      {
        q: "How good are the bots?",
        a: "Easy bots miss most of their shots. Medium bots make the simple ones. Hard bots plan one shot ahead, and Elite bots use spin, banks and combinations and can clear the table. The Adaptive level gets sharper when you win and gentler when you lose."
      },
      {
        q: "Do the bots cheat?",
        a: "No. They play with the same physics and the same cue as you. The stronger ones try more shots in their head and have a steadier hand."
      },
      {
        q: "How do I play on a phone?",
        a: "Hold the phone sideways. When the screen stays upright, the table turns itself, so it always fills the screen."
      }
    ],
    share: {
      alt: "Corner Pocket: 8 Ball and 9 Ball pool against bots or friends",
      title: "Corner Pocket",
      subtitle: "8 Ball, 9 Ball and Cutthroat. 2 to 4 players.",
      badge: "Free pool game"
    }
  },
  skyfin: {
    slug: "skyfin",
    name: "Skyfin",
    heading: "Skyfin: tap to fly through the gaps",
    title: "Skyfin: Free One-Tap Flying Game",
    description: "Play Skyfin free in your browser. Tap to help a sky-fish swim up and slip through the gaps between floating spires. Win medals, unlock new fish and beat your best score. No download, no sign-up.",
    short: "Tap to swim up and slip through the gaps between floating rock spires. One life, one button.",
    summary: "Tap to swim up and slip through the gaps between floating rock spires. One life, one button.",
    genre: [
      "Arcade",
      "Skill",
      "Casual"
    ],
    keywords: [
      "skyfin",
      "one tap game",
      "tap to fly game",
      "flying fish game",
      "one button game",
      "games like flappy bird",
      "endless arcade game",
      "high score game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/skyfin/index.html",
    howTo: [
      "Tap, click or press Space to swim up. Between taps the fish sinks.",
      "Steer through the gap between the upper and the lower spire. Every gap is one point.",
      "Touch a spire or fall into the clouds and the run is over.",
      "Reach 10, 25, 50 and 100 points for the Bronze, Silver, Gold and Crystal medals.",
      "Each of those scores also unlocks a new fish on the title screen.",
      "Press P or Escape to pause and M to switch the sound off."
    ],
    faq: [
      {
        q: "Is Skyfin free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Does Skyfin have levels?",
        a: "No. It is one endless run that slowly gets harder. Your best score is what counts."
      },
      {
        q: "How do I unlock the other fish?",
        a: "With your best score. Coral opens at 10 points, Sunny at 25, Nebula at 50 and Prism at 100."
      },
      {
        q: "Does it get harder?",
        a: "Yes. The gaps shrink and come faster, and after the first dozen some spires move up and down."
      },
      {
        q: "Is my best score saved?",
        a: "Yes, in your browser on this device, together with the number of runs and the fish you chose."
      }
    ],
    share: {
      alt: "Skyfin, a one-tap flying game with a sky-fish",
      title: "Skyfin",
      subtitle: "Swim the sky. Slip between the spires",
      badge: "One tap"
    }
  },
  "hedgerow-run": {
    slug: "hedgerow-run",
    name: "Hedgerow Run",
    heading: "Hedgerow Run: the endless lane runner",
    title: "Hedgerow Run: Free Endless Runner Game",
    description: "Play Hedgerow Run free in your browser: an endless three-lane runner down a country lane. Jump bales, roll under bunting, ride the hay carts, finish missions and unlock new runners. Works on phones. No download, no sign-up.",
    short: "Switch lanes, jump, roll and ride the hay carts down an endless country lane.",
    summary: "An endless three-lane runner: switch lanes, jump, roll and ride the hay carts down a country lane.",
    genre: [
      "Arcade",
      "Action",
      "Runner"
    ],
    keywords: [
      "hedgerow run",
      "endless runner game",
      "lane runner game",
      "3 lane runner",
      "games like subway surfers",
      "games like temple run",
      "running game online",
      "swipe runner game",
      "free browser runner game",
      "Oolo Games"
    ],
    src: "/hedgerow-run/index.html",
    howTo: [
      "Swipe left or right, or press the arrow keys or A and D, to switch lanes.",
      "Swipe up, or press the up arrow, W or Space, to jump over hay bales, hurdles and geese.",
      "Swipe down, or press the down arrow or S, to roll under the bunting. In the air it drops you straight down.",
      "Run up a ramp onto the hay carts and along the tops. Carts and tractors can't be jumped from the lane.",
      "Pick up coins and power-ups: a coin magnet, spring boots, double coins and a shield that saves you once.",
      "Finish all three missions to raise your score multiplier, and spend coins in the shop."
    ],
    faq: [
      {
        q: "Is Hedgerow Run free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Swipe to switch lanes, jump and roll. It works upright or sideways."
      },
      {
        q: "Does it have levels?",
        a: "No. Every run is endless and gets faster as you go, through three stretches of the lane: Clover Lane, Golden Fields and Firefly Hollow."
      },
      {
        q: "What does the score multiplier do?",
        a: "Your distance counts that many times towards your score. It starts at x1 and goes up by one each time you finish a set of three missions, up to x30."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Coins, runners, scarves, upgrades, missions and best scores are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Hedgerow Run, an endless lane runner with a hare in a red scarf",
      title: "Hedgerow Run",
      subtitle: "Three lanes. One hare. Mind the geese.",
      badge: "Endless runner"
    }
  },
  "hop-and-crown": {
    slug: "hop-and-crown",
    name: "Hop & Crown",
    heading: "Hop & Crown: checkers against the computer",
    title: "Checkers Online vs Computer: Hop & Crown, Free",
    description: "Play checkers (draughts) free against the computer. Five bots from Easy to Elite plus one that adapts to you, classic or flying kings, hints, undo and six boards including classic black and white. No download, no sign-up.",
    short: "Play checkers against five bots, from Easy to Elite and one that adapts to you.",
    summary: "Play checkers against five bots, from Easy to Elite and one that adapts to you.",
    genre: [
      "Board",
      "Strategy",
      "Classic"
    ],
    keywords: [
      "checkers",
      "checkers online",
      "play checkers",
      "checkers vs computer",
      "draughts",
      "draughts online",
      "free checkers game",
      "flying kings checkers",
      "black and white checkers",
      "Oolo Games"
    ],
    src: "/hop-and-crown/index.html",
    howTo: [
      "Choose a bot, the rule for kings, who moves first and a board, then press Play.",
      "Tap a piece and then a glowing square, or drag the piece there. Pieces move one square diagonally forward.",
      "Jump over an enemy piece to the empty square behind it to capture it. If you can jump, you must.",
      "If the same piece can jump again from where it lands, keep going.",
      "Reach the far row and your piece becomes a king, which also moves and jumps backward.",
      "Take all of the bot's pieces, or leave it without a move, to win."
    ],
    faq: [
      {
        q: "Is this checkers game free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Are checkers and draughts the same game?",
        a: "Yes. Checkers is the American name and draughts the British one. The classic setting follows those rules, on 8 by 8 squares with 12 pieces each."
      },
      {
        q: "Do I have to capture?",
        a: "Yes. When a jump is possible you must take one, and the pieces that can jump are marked with a ring. If there are several jumps, you choose."
      },
      {
        q: "What does Adaptive mean?",
        a: "The Adaptive bot, Echo, watches how good your moves are and who wins. It starts gently, gets stronger as you do and eases off after losses."
      },
      {
        q: "Can I play on a black and white board?",
        a: "Yes. Pick the last board in the New game window or in Settings for classic black and white. There are five colour boards too."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Hop & Crown, a checkers game against computer bots",
      title: "Hop & Crown",
      subtitle: "Checkers. Jump them all. Wear the crown.",
      badge: "Free checkers game"
    }
  },
  "oak-and-ivory": {
    slug: "oak-and-ivory",
    name: "Oak & Ivory",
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
    src: "/oak-and-ivory/index.html",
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
  },
  "dots-and-boxes": {
    slug: "dots-and-boxes",
    name: "Dots and Boxes",
    heading: "Dots and Boxes: play against the computer or with friends",
    title: "Dots and Boxes Online: Play vs Computer or Friends, Free",
    description: "Play Dots and Boxes free in your browser, for 2 to 4 players. Draw lines, close boxes and claim the most squares against computer players on Easy, Medium, Hard, Elite or Adaptive, or pass one device round with friends. No download, no sign-up.",
    short: "Draw lines, close boxes and claim the most squares. 2 to 4 players, bots or friends.",
    summary: "Draw lines, close boxes and claim the most squares. 2 to 4 players, bots or friends.",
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
      "dots and boxes 2 player",
      "dots and boxes 4 player",
      "pen and paper game",
      "free dots and boxes game",
      "Oolo Games"
    ],
    src: "/dots-and-boxes/index.html",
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
        a: "Yes, with up to four people on one device. Set how many people play and pass the phone or tablet round. Bots can take the empty seats."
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
  },
  "crater-duel": {
    slug: "crater-duel",
    name: "Crater Duel",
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
    src: "/crater-duel/index.html",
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
  },
  "brick-breach": {
    slug: "brick-breach",
    name: "Brick Breach",
    heading: "Brick Breach: get the ball through the gap",
    title: "Brick Breach: Brick Breaker Through the Gap",
    description: "A brick-breaker with a twist. A giant wall of tiny bricks has a channel carved into it, shaped like a letter or number, with a narrow gap at the door. Bounce the ball through the gap, slip past the yellow key bricks and watch it carve lines through the whole wall. Split it with ×2 and ×3 boosters. 30 levels with narrower doors, roof hatches and trickier shapes. Free in your browser.",
    short: "Bounce the ball through a narrow gap into the wall and watch it carve through every brick. 30 levels.",
    summary: "Bounce the ball through a narrow gap into the wall and watch it carve through every brick. 30 levels.",
    genre: [
      "Arcade",
      "Brick breaker"
    ],
    keywords: [
      "brick breaker",
      "breakout game",
      "satisfying brick game",
      "ball through the gap",
      "arcade game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/brick-breach/index.html",
    howTo: [
      "Slide your finger (or mouse) to move the paddle, then tap to launch the ball.",
      "Aim for the narrow gap in the grey wall. The edge of the paddle sends the ball at a sharper angle.",
      "Follow the channel to the yellow key bricks. Once the ball is through, it smashes every brick it passes.",
      "Tap ×2 or ×3 to split every ball. They work best once a ball is inside the wall.",
      "Clear the whole wall without dropping a ball for 3 stars."
    ],
    faq: [
      {
        q: "Is Brick Breach free?",
        a: "Yes. Brick Breach is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Brick Breach have?",
        a: "30 levels. The doors get narrower, some open on the roof, and the channels take the shape of letters and numbers."
      },
      {
        q: "Why doesn't the ball bounce off the coloured bricks?",
        a: "In Brick Breach only the grey walls bounce the ball. Coloured bricks break as the ball passes through, so once it gets inside the wall it carves lines until everything is gone."
      },
      {
        q: "Does Brick Breach save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Brick Breach: get the ball through the gap",
      title: "Brick Breach",
      subtitle: "Bounce the ball through the gap and carve up the wall. 30 levels.",
      badge: "Free arcade game"
    }
  },
  broadside: {
    slug: "broadside",
    name: "Broadside",
    heading: "Broadside: a one-on-one naval battle game",
    title: "Broadside: Free Online Naval Battle Game",
    description: "Broadside is the classic sea battle for two: each side hides a fleet on its own grid, then you take turns calling squares on the enemy's grid until one fleet is gone. Play the computer at four ranks. The Recruit fires at random, the Officer sweeps a checkerboard and finishes what it finds, the Captain plots every place your ships could still be, and the Admiral adds sonar reads, well-timed heavy weapons and a fleet hidden to be hard to find. Pick a grid from 8x8 with four ships up to 14x14 with eight, decide whether ships may touch and whether a hit earns another shot, and switch on Tactical mode to charge up sonar, torpedoes and artillery. Two people can also play on one device, passing it between turns. Free, no download, no sign-up.",
    short: "The classic sea battle: hide your fleet, hunt theirs. Four computer ranks, grids up to 14x14, sonar, torpedoes and artillery.",
    summary: "The classic sea battle: hide your fleet, hunt theirs. Four computer ranks, grids up to 14x14, sonar, torpedoes and artillery.",
    genre: [
      "Strategy",
      "Board",
      "Classic"
    ],
    keywords: [
      "sea battle game",
      "naval battle game",
      "battleship game online",
      "fleet strategy game",
      "two player board game",
      "Oolo Games"
    ],
    src: "/broadside/index.html",
    howTo: [
      "Choose an opponent: the computer at one of four ranks, or a friend on the same device.",
      "Deploy your fleet: drag each ship onto your grid, tap a ship to turn it, or press Random.",
      "Take turns firing at the enemy grid. A white peg is a miss, a red ring is a hit.",
      "When every square of a ship is hit it sinks. Sink the whole enemy fleet before they sink yours.",
      "In Tactical mode, hits fill your charge: spend it on sonar to count hidden hull squares, a torpedo that runs down a line, or a five-shell artillery strike."
    ],
    faq: [
      {
        q: "Is Broadside free?",
        a: "Yes. Broadside is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Does the computer cheat?",
        a: "No. Every rank sees only what you would see: its own shots, the hits, the misses and the ships it has sunk. The stronger ranks simply reason better about where your ships can still be."
      },
      {
        q: "Can two people play?",
        a: "Yes. Choose Two players. Each player deploys in turn, and a cover screen hides the boards while you pass the device."
      },
      {
        q: "How is my score worked out?",
        a: "Beating the computer scores more at higher ranks, and more again for good accuracy and for ships you kept afloat."
      }
    ],
    share: {
      alt: "Broadside: a one-on-one naval battle",
      title: "Broadside",
      subtitle: "Hide your fleet. Hunt theirs. Four computer ranks, sonar, torpedoes and artillery.",
      badge: "Free strategy game"
    }
  },
  "buzz-off": {
    slug: "buzz-off",
    name: "Buzz Off",
    heading: "Buzz Off: draw to save the hamster from the bees",
    title: "Buzz Off: Draw to Save the Hamster from the Bees",
    description: "A draw-to-save physics puzzle. Draw one line to shield a little hamster from a swarm of angry bees, then let go: your line drops with real physics and the bees attack for 10 seconds, pushing on your shield and searching for any gap. Use less ink for three stars. 30 levels with water, lava, spikes, ice, falling rocks, no-draw zones and drifting rafts. Free in your browser.",
    short: "Draw one line to shield the hamster, then survive the swarm for 10 seconds. 30 physics levels.",
    summary: "Draw one line to shield the hamster, then survive the swarm for 10 seconds. 30 physics levels.",
    genre: [
      "Puzzle",
      "Physics",
      "Casual"
    ],
    keywords: [
      "draw to save",
      "save the hamster",
      "bee game",
      "draw a line game",
      "physics drawing puzzle",
      "protect from bees",
      "free browser game",
      "Oolo Games"
    ],
    src: "/buzz-off/index.html",
    howTo: [
      "Press and drag on the picture to draw one line. Let go and the line becomes solid and drops with gravity.",
      "As soon as you let go, the bees leave the hive and attack the hamster for 10 seconds. Keep every bee off it until the clock runs out.",
      "Bees fly around walls and search your shield for gaps, and the swarm pushes on it, so lean it on the ground or a wall and close every opening.",
      "You can't draw through rocks, the hive, the hamster or red no-draw zones. Watch out for water, lava and spikes: don't let your shield shove the hamster in.",
      "Ink is limited. Keep at least half of it for 3 stars and a quarter for 2. Stuck? Tap Hint to see a shield that works."
    ],
    faq: [
      {
        q: "Is Buzz Off free?",
        a: "Yes. Buzz Off is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Buzz Off have?",
        a: "30 levels in four groups: Easy, Medium, Hard and Expert. Each one unlocks the next."
      },
      {
        q: "Can every level be beaten?",
        a: "Yes. Every level has a known shield that survives the swarm, checked by a computer player over many bee flights before release. The Hint button shows it."
      },
      {
        q: "Does Buzz Off save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Buzz Off: draw a line to save the hamster from the bees",
      title: "Buzz Off",
      subtitle: "Draw one line. Shield the hamster. Survive the swarm. 30 levels.",
      badge: "Free physics puzzle"
    }
  },
  "knuckle-riot": {
    slug: "knuckle-riot",
    name: "Knuckle Riot",
    heading: "Knuckle Riot: a 3D rooftop fighting game",
    title: "Knuckle Riot: Free 3D Fighting Game Online",
    description: "Play Knuckle Riot free in your browser: a 3D fighting game with four fighters, combos, juggles, throws and cinematic supers. Fight the computer or a friend on one keyboard. No download, no sign-up.",
    short: "Four fighters, huge combos and supers on a rooftop.",
    summary: "Pick one of four fighters and chain punches, kicks, throws and supers on a rooftop, against the computer or a friend.",
    genre: [
      "Fighting",
      "Action",
      "Arcade"
    ],
    keywords: [
      "knuckle riot",
      "fighting game online",
      "free fighting game",
      "3d fighting game",
      "browser fighting game",
      "2 player fighting game",
      "combo fighting game",
      "street fighting game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/knuckle-riot/index.html",
    howTo: [
      "Move with A and D or the arrow keys, jump with W and crouch with S. Tap a direction twice to dash.",
      "Press J to punch, K to kick and L for a slow, heavy smash. Tap them in a row to chain hits.",
      "Press U for a special. Hold forward or down for two more.",
      "Hold away from your rival to block. Press I to throw someone who keeps blocking.",
      "Hits fill the super meter at the bottom. When it is full, press O.",
      "Win two rounds to win the fight, then beat all three rivals. On a phone, use the stick and the six buttons."
    ],
    faq: [
      {
        q: "Is Knuckle Riot free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can two people play?",
        a: "Yes, on one keyboard. The left player uses W, A, S and D with F, G, H, R, T and Y. The right player uses the arrow keys with J, K, L, U, I and O. Gamepads work too."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. It works best sideways, with a stick on the left and six buttons on the right."
      },
      {
        q: "Can I turn off the flashes?",
        a: "Yes. Pause a fight and tap Flashes. They are off from the start if your device asks for less motion."
      },
      {
        q: "It runs slowly. What can I do?",
        a: "The game lowers its picture quality by itself when it runs slow. Closing other tabs and turning on hardware acceleration in the browser also help."
      }
    ],
    share: {
      alt: "Knuckle Riot, a 3D fighting game on a rooftop at sunset",
      title: "Knuckle Riot",
      subtitle: "One rooftop. Four fighters. No mercy.",
      badge: "Free 3D fighting"
    }
  },
  farwheel: {
    slug: "farwheel",
    name: "Farwheel",
    heading: "Farwheel: an endless open-world drive",
    title: "Farwheel: Free Endless Open-World Driving Game in 3D",
    description: "Play Farwheel free in your browser: drive anywhere on worlds that never end. Boost, glide on fold-out wings, find landmarks, scan strange life and cross star gates. Works on phones, upright or sideways. No download, no sign-up.",
    short: "Drive anywhere on worlds that never end. Boost, glide, explore.",
    summary: "Drive a small rover anywhere on worlds that never end: boost, glide on fold-out wings, find landmarks and cross star gates.",
    genre: [
      "Racing",
      "Adventure",
      "Simulation"
    ],
    keywords: [
      "farwheel",
      "open world driving game",
      "endless driving game",
      "exploration game",
      "car exploration game",
      "3d driving game online",
      "browser driving game",
      "space driving game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/farwheel/index.html",
    howTo: [
      "Drive with W, A, S and D or the arrow keys. On a phone, use the stick on the left.",
      "Hold Shift to boost. The blue ring is your charge: drifting with X refills it.",
      "Press Space to hop, then hold it in the air to open the wings and glide. S climbs and X dives.",
      "Press F to scan. Places near you show up on the map, and new plants and animals go in your journal.",
      "Stop at waystations to fill the tank, save a checkpoint and buy parts. Press B to make a camp anywhere.",
      "Find three relics at monoliths and sky runs, then drive through a star gate to reach another world."
    ],
    faq: [
      {
        q: "Is Farwheel free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes, upright or sideways. Turn the phone, or tap Play sideways on the title screen if its screen is locked upright. Phones start on Low graphics, which you can change in Settings."
      },
      {
        q: "It runs slowly. What can I do?",
        a: "Open Settings and pick a lower graphics level. Low is made for phones and older computers, and Ultra needs a strong graphics card. The game also lowers the level by itself when it runs slow, unless you turn that off."
      },
      {
        q: "Is my journey saved?",
        a: "Yes. Your place, parts, camps and finds are saved in your browser every few seconds. Your best points are also kept in your account when you sign in."
      },
      {
        q: "Is there a goal?",
        a: "Only if you want one. A small goal in the corner always suggests something to do next, and points move you up nine ranks. You can also ignore all of it and drive."
      },
      {
        q: "How do I reach another world?",
        a: "Carry three relics to a star gate. It wakes up, and driving through it takes you to a new world. You can return to worlds you know from the journal."
      }
    ],
    share: {
      alt: "Farwheel, an endless open-world driving game with a rover under a ringed planet",
      title: "Farwheel",
      subtitle: "A car, a full tank and worlds that never end.",
      badge: "Free open-world driving"
    }
  },
  "bumper-cup": {
    slug: "bumper-cup",
    name: "Bumper Cup",
    heading: "Bumper Cup: football with dodgem cars",
    title: "Bumper Cup: Free Car Football Game, 1 or 2 Players",
    description: "Play Bumper Cup free in your browser: car football with dodgems. Boost, drive up the walls, flip into the ball and beat twelve rivals to the cup. Quick matches, 2 v 2 and two players on one keyboard. Works on phones. No download, no sign-up.",
    short: "Football with dodgem cars: boost, flip and drive up the walls.",
    summary: "Boost, flip and drive up the walls to score with a dodgem car, in four funfair arenas and a twelve-match cup.",
    genre: [
      "Sports",
      "Arcade",
      "Action"
    ],
    keywords: [
      "bumper cup",
      "car football game",
      "car soccer game",
      "rocket car football",
      "2 player car football",
      "2d car soccer",
      "dodgem car game",
      "bumper car game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/bumper-cup/index.html",
    howTo: [
      "Drive with the left and right arrow keys, or A and D. Keep holding one way to drive up the wall and across the ceiling. On a phone, steer with your left thumb.",
      "Press Space to jump. Press it again in the air while steering to flip, which hits the ball about twice as hard as driving into it.",
      "Hold Shift to boost. In the air, all four arrows point the car's nose, so boosting lets you fly. Yellow pads refill your boost.",
      "Touches, shots and saves fill the pink hype ring. When it is full, your next flip into the ball is a Screamer.",
      "Score more than your rival in two minutes, or be first to five goals. A draw goes to a golden goal.",
      "Win a cup match by one goal for one star, by two for two stars and by four for three."
    ],
    faq: [
      {
        q: "Is Bumper Cup free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can two people play?",
        a: "Yes, on one keyboard. The left player uses A and D to drive, Space to jump and Left Shift to boost. The right player uses the arrow keys, Enter and Right Shift. Two gamepads work too."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Steer with your left thumb and use the Jump and Boost buttons on the right. Turn the phone sideways to see more of the pitch. The two-player mode needs a keyboard or gamepads."
      },
      {
        q: "Do some cars drive better than others?",
        a: "No. Cars, paints, boost trails and goal explosions only change how you look and what happens when you score. Every car has the same speed, jump and boost."
      },
      {
        q: "How hard are the rivals?",
        a: "The twelve cup rivals start gentle and get better one by one. In a quick match you choose Easy, Medium, Hard, Elite or Adaptive, which follows your results."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Stars, your level and everything you unlock are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Bumper Cup, a car football game with dodgem cars at a night funfair",
      title: "Bumper Cup",
      subtitle: "Dodgem cars. One ball. No brakes.",
      badge: "Free car football game"
    }
  },
  gulpington: {
    slug: "gulpington",
    name: "Gulpington",
    heading: "Gulpington: the hole game in a model village",
    title: "Gulpington: Free Hole Game, Swallow the Town",
    description: "Play Gulpington free in your browser: move a hole around a model village, swallow cones, then cars, then whole buildings, and outgrow seven rival holes in two minutes. Works on phones. No download, no sign-up.",
    short: "Move a hole around a village and swallow cones, cars and buildings.",
    summary: "Move a hole around a model village. Swallow cones, then cars, then buildings, and outgrow seven rival holes.",
    genre: [
      "Arcade",
      "Action",
      "Casual"
    ],
    keywords: [
      "gulpington",
      "hole game",
      "hole game online",
      "black hole game",
      "swallow the city game",
      "eat everything game",
      "grow bigger game",
      "hole game with bots",
      "free browser game",
      "Oolo Games"
    ],
    src: "/gulpington/index.html",
    howTo: [
      "Move with the mouse, the arrow keys or WASD. On a phone, drag anywhere.",
      "Slide under anything narrower than you and it drops in. Every bite makes you wider.",
      "Follow the dotted ring: it marks your next bite and fills as you grow. The yellow sign shows how wide you need to be.",
      "Pick up the blue signs: Magnet pulls things in, Speed makes you faster and Big mouth makes you a size bigger for a few seconds.",
      "Swallow rival holes that are clearly smaller than you, and keep away from bigger ones. If you are swallowed, you are back in three seconds, a bit smaller.",
      "In Town rush, finish in the top five for one star, the top three for two and first for three. In Clean sweep, empty the village: the faster, the more stars."
    ],
    faq: [
      {
        q: "Is Gulpington free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Drag anywhere on the screen to steer. It works upright or sideways."
      },
      {
        q: "Am I playing against real people?",
        a: "No. The seven rivals are bots, so a round starts at once and you can pause whenever you like."
      },
      {
        q: "Can I play without rivals?",
        a: "Yes. Clean sweep gives you the whole village to yourself. There is no time limit, but a faster sweep earns more stars."
      },
      {
        q: "Why won't something fall in?",
        a: "You are still too narrow for it. It shakes and leans when you are under it, so come back a size bigger."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Stars, best results and the holes you unlock are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Gulpington, a game where a hole swallows a model village",
      title: "Gulpington",
      subtitle: "Cones first. Then cars. Then the town hall.",
      badge: "Free hole game"
    }
  },
  solitaire: {
    slug: "solitaire",
    name: "Solitaire",
    heading: "Solitaire: classic Klondike where every deal can be won",
    title: "Solitaire: Free Online Klondike, Every Deal Winnable",
    description: "Play classic Klondike Solitaire free in your browser. Every deal can be won. Draw one or draw three, a new daily deal, unlimited undo and hints that show a winning line. Works on phones. No download, no sign-up.",
    short: "Classic Klondike Solitaire where every deal can be won.",
    summary: "Classic Klondike Solitaire. Every deal is checked so it can be won, with draw one or draw three and a new daily deal.",
    genre: [
      "Card",
      "Solitaire",
      "Classic"
    ],
    keywords: [
      "solitaire",
      "klondike solitaire",
      "free solitaire",
      "solitaire online",
      "winnable solitaire",
      "draw three solitaire",
      "daily solitaire",
      "patience card game",
      "free card game",
      "Oolo Games"
    ],
    src: "/solitaire/index.html",
    howTo: [
      "Build each suit from ace to king on the four places at the top. Move all 52 cards there to win.",
      "In the columns, build down in turns of red and black: a red 6 goes on a black 7.",
      "Tap a card to send it to the best place, or drag it where you want it. Cards in order move together.",
      "Tap the stock to draw one or three cards. When it runs out, tap the empty place to go through it again.",
      "Only a king, with any cards on it, can start an empty column.",
      "Stuck? Undo as far as you like, or ask for a hint."
    ],
    faq: [
      {
        q: "Is Solitaire free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can every deal really be won?",
        a: "Yes. A solver plays each deal to the end before you get it, and only deals with a winning line are dealt. A wrong move can still lose one, and then you can undo."
      },
      {
        q: "What is the difference between draw one and draw three?",
        a: "Draw one turns over one stock card at a time, so you can reach them all. Draw three turns over three and you can only play the top one, which takes more planning."
      },
      {
        q: "Is my game saved if I leave?",
        a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
      }
    ],
    share: {
      alt: "Solitaire: classic Klondike where every deal can be won",
      title: "Solitaire",
      subtitle: "Every deal can be won. Can you win it?",
      badge: "Free card game"
    }
  },
  "ronin-rush": {
    slug: "ronin-rush",
    name: "Ronin Rush",
    heading: "Ronin Rush: the endless rooftop runner",
    title: "Ronin Rush: Free Endless Ninja Runner Game Online",
    description: "Play Ronin Rush free in your browser: jump, slide and dash across the rooftops of old Japan, chain perfect coin trails and turn an Oni's fireballs back on it. Five difficulties and a boss mode. Works on phones. No download, no sign-up.",
    short: "Jump, slide and dash across the rooftops of old Japan and beat the Oni in your way.",
    summary: "An endless rooftop runner: jump, slide and dash past traps, follow the coins and reflect the fireballs of the Oni.",
    genre: [
      "Arcade",
      "Action",
      "Endless"
    ],
    keywords: [
      "ronin rush",
      "ninja runner game",
      "endless runner",
      "samurai game",
      "rooftop running game",
      "side scrolling runner",
      "jump and slide game",
      "boss battle runner",
      "free browser game",
      "Oolo Games"
    ],
    src: "/ronin-rush/index.html",
    howTo: [
      "Pick one of five difficulties and press Start run. Your ronin runs by itself, and the mark above each obstacle shows the move it needs.",
      "Jump with Space, W or the up arrow, or tap the screen. Jump again in the air to cross wide gaps and reach the blue sky gems.",
      "Slide with S or the down arrow, or the Slide button, to pass under gates and high blades. In the air it makes you dive.",
      "Dash with Shift, D or the right arrow, or the Dash button, to smash walls, wheels, spikes and blades.",
      "When the Oni appears, dash into its red fireballs to send them back, and slide under its blue attacks. Every diamond beside its name is one more hit.",
      "Press F or tap Focus to slow time for a moment. Coins, gems and reflected fireballs charge it again."
    ],
    faq: [
      {
        q: "Is Ronin Rush free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Every outfit is earned by playing."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Tap anywhere to jump, and use the buttons for Slide, Dash and Focus. It works upright or sideways."
      },
      {
        q: "Which difficulty should I pick?",
        a: "Easiest is the slowest and starts you with a shield. Each step up runs faster and puts the obstacles closer together in time, up to Difficult."
      },
      {
        q: "What counts as my score?",
        a: "The meters you ran. Each difficulty keeps its own best, and your longest normal run on any of them is the one on your profile. Oni Rush has bests of its own."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Best runs, coins, gems and outfits are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Ronin Rush, a ronin with a red scarf sprinting over the rooftops of old Japan",
      title: "Ronin Rush",
      subtitle: "Outrun the rooftops. Outsmart the Oni.",
      badge: "Free endless runner"
    }
  },
  "orbital-pinball": {
    slug: "orbital-pinball",
    name: "Orbital Pinball",
    heading: "Orbital Pinball, a 3D arcade game in space",
    title: "Orbital Pinball | Free 3D Space Pinball Online",
    description: "Play Orbital Pinball online. Flip a steel ball through the orbit ramp, finish missions for multiball and chase your high score on a 3D arcade table.",
    short: "Ride the orbit ramp and start multiball on a 3D space pinball table.",
    summary: "A space pinball game with three balls, two flippers and a ramp that works in both directions.",
    genre: [
      "Arcade",
      "Physics"
    ],
    keywords: [
      "orbital pinball",
      "3d pinball online",
      "space pinball",
      "arcade game"
    ],
    src: "/orbital-pinball/index.html",
    howTo: [
      "Hold Space or the Launch ball button to pull the spring back. Release to fire.",
      "Press A and D or the left and right arrows to flip. On touchscreens, tap either side.",
      "Hit the star bumpers five times to bring two more balls into play.",
      "Aim for the A, B and C lanes to raise your multiplier. Follow the active mission to keep scoring bonuses.",
      "Press P to pause. Your run ends when you drain your last ball."
    ],
    faq: [
      {
        q: "How do I earn extra balls?",
        a: "Score 30,000 points for the first extra ball and 125,000 for the second."
      },
      {
        q: "Can I play on my phone?",
        a: "Yes. Hold the launch button, then release it and use both thumbs to flip."
      },
      {
        q: "How does multiball work?",
        a: "The first mission and every other mission after it can add two balls. Your stock only drops when the last ball on the table drains."
      },
      {
        q: "Can I turn off the music?",
        a: "Yes. Open Settings to switch music and sound effects on or off independently."
      }
    ],
    share: {
      alt: "A silver pinball between star bumpers and a curved neon ramp",
      title: "Orbital Pinball",
      subtitle: "Three balls. One shot at Admiral.",
      badge: "3D arcade game"
    }
  },
  "pen-fight": {
    slug: "pen-fight",
    name: "Pen Fight",
    heading: "Pen Fight: the classroom desk battle",
    title: "Pen Fight: Free Online Pen Flicking Game",
    description: "Play Pen Fight free in your browser. Flick your pen and knock the other one off the desk, like in the back row at school. 50 ladder rungs, five bot levels, Survival and two players on one screen. Works on phones. No download.",
    short: "Flick your pen and knock the other one off the school desk.",
    summary: "A turn-based pen flicking game with real physics: knock the other pen off the desk, on a 50-rung school ladder or against a friend.",
    genre: [
      "Physics",
      "Skill",
      "Arcade"
    ],
    keywords: [
      "pen fight",
      "pen fighting game",
      "pen flick game",
      "pen fight online",
      "indian school games",
      "physics game",
      "two player game",
      "desk game",
      "flick game",
      "Oolo Games"
    ],
    src: "/pen-fight/index.html",
    howTo: [
      "Pull back anywhere on the screen and let go, like a slingshot. The further you pull, the harder the flick.",
      "Tap your pen first to choose where the finger hits it. The middle sends it straight, the ends make it spin.",
      "Knock the other pen off the desk to win the round. A pen falls when its balance point crosses the edge, so yours can fall too.",
      "If both pens fall, the round is played again. The first to win two rounds wins a ladder match.",
      "On a keyboard, aim with the left and right arrows, set the power with up and down, move the hit point with A and D, and flick with Space.",
      "A ladder win gives one star. Losing no round gives another, and so does winning in 7 flicks or fewer."
    ],
    faq: [
      {
        q: "What is a pen fight?",
        a: "A game played on school desks, above all in India. Two players take turns to flick their pens at each other, and the pen that falls off the desk loses."
      },
      {
        q: "Is Pen Fight free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Coins are earned by playing and are never sold."
      },
      {
        q: "Can two people play?",
        a: "Yes. Choose 2 players and take turns on the same phone, tablet or computer."
      },
      {
        q: "How do I win the special pens?",
        a: "Beat the bosses on rungs 5, 10, 15, 20 and 25 of the School Ladder. Each one hands over their own pen, from a thick marker to the red pen of the principal."
      },
      {
        q: "What does the cap do?",
        a: "It changes the balance. On the tail, the tip whips around and spins better. On the tip, the pen hits straight and hard. With the cap lost, the pen is lighter and faster, but easier to push off."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Pens, coins, rungs and stars are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Pen Fight, a blue-capped pen knocking a red-capped pen off a carved wooden school desk",
      title: "Pen Fight",
      subtitle: "Flick yours. Drop theirs.",
      badge: "Free, 50 rungs and 2 players"
    }
  },
  "full-send-racing": {
    slug: "full-send-racing",
    name: "Full Send Racing",
    heading: "Full Send Racing: 3D arcade car racing",
    title: "Full Send Racing: Free 3D Car Racing Game Online",
    description: "Play Full Send Racing free in your browser: a fast 3D car racing game with drifting, nitro, takedowns, 10 tracks and 12 cars to upgrade and paint. Five bot levels, time attack and traffic mode. Works on phones. No download.",
    short: "Drift, boost and ram your way past seven bots on ten 3D tracks.",
    summary: "A 3D arcade racer against seven bots, with drifting, nitro, takedowns, ten tracks and twelve cars to upgrade.",
    genre: [
      "Racing",
      "Arcade",
      "Driving"
    ],
    keywords: [
      "full send racing",
      "car racing game",
      "3d racing game",
      "drift game",
      "free racing game online",
      "racing game with bots",
      "time attack",
      "traffic racing",
      "no download racing game",
      "Oolo Games"
    ],
    src: "/full-send-racing/index.html",
    howTo: [
      "Drive with W or the up arrow and steer with A and D or the left and right arrows. S brakes. On a phone the car speeds up by itself, and you steer with your left thumb.",
      "Hold Space in a bend to drift. The longer you hold it, the stronger the boost you get when you let go.",
      "Press Shift for nitro. The tank fills from drifts, near misses, coins and cans on the road.",
      "Ram a rival while you boost to take them out. Blue arrows on the road give you a free push.",
      "Win for three stars on a track. Second place gives two and third place gives one.",
      "Races pay coins and XP. XP opens new tracks. Coins buy cars, upgrades and new looks in the garage."
    ],
    faq: [
      {
        q: "Is Full Send Racing free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Coins are earned by racing and are never sold."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes, sideways or upright. You can steer with buttons, by sliding your thumb or by tilting the phone, and the graphics adjust to it."
      },
      {
        q: "How do I open more tracks?",
        a: "Tracks open as your driver level goes up. Every race gives XP, more of it for good places, more laps and harder bots."
      },
      {
        q: "How strong are the bots?",
        a: "You choose: Easy, Medium, Hard or Elite. Adaptive bots learn from your results and keep the races close."
      },
      {
        q: "What is Traffic Rush?",
        a: "An endless drive against the clock through traffic. Every stage you reach adds time, and near misses raise your score. It ends when the time runs out."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Cars, coins, upgrades, stars and best laps are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Full Send Racing, an orange car with white stripes boosting past rivals on a coast road at sunset",
      title: "Full Send Racing",
      subtitle: "Drift late. Boost early.",
      badge: "Free 3D racing, 10 tracks"
    }
  },
  fuseline: {
    slug: "fuseline",
    name: "Fuseline",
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
    src: "/fuseline/index.html",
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
  },
  "lumo-leap": {
    slug: "lumo-leap",
    name: "Lumo Leap",
    heading: "Lumo Leap: the endless road-crossing game",
    title: "Lumo Leap: Free 3D Road Crossing Game Online",
    description: "Play Lumo Leap free in your browser: hop across bug highways, drifting rivers and express millipede tracks before the Gloom catches up. Five difficulties, four worlds, twelve characters. Works on phones. No download, no sign-up.",
    short: "Hop across bug roads, rivers and millipede tracks before the Gloom catches up.",
    summary: "An endless 3D road-crossing game: hop past giant bugs, ride lily pads and keep ahead of the Gloom.",
    genre: [
      "Arcade",
      "Action",
      "Endless"
    ],
    keywords: [
      "lumo leap",
      "road crossing game",
      "cross the road game",
      "endless hopping game",
      "lane crossing game",
      "3d arcade game",
      "river crossing game",
      "one tap game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/lumo-leap/index.html",
    howTo: [
      "Tap the screen, or press the up arrow, W or Space, to hop forward.",
      "Swipe left, right or down, or use the arrow keys or A, S and D, to hop any other way.",
      "On a road, hop through the gaps between the bugs. On a river, land on the lily pads and leaf boats, and hop off before they drift out of the picture.",
      "When the bells beside a track glow, the Millipede Express is coming. Wait for it to pass.",
      "Keep moving. The Gloom follows you up the screen and ends the run when it reaches you.",
      "Pick up sparks to spend on Lumos, hats, colors and trails, and grab the bubble shield, spark magnet and slow time when you see them."
    ],
    faq: [
      {
        q: "Is Lumo Leap free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Sparks are earned by playing and are never sold."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Tap to hop forward and swipe to hop any other way. You can also turn on direction buttons in the settings. It works upright or sideways."
      },
      {
        q: "Which difficulty should I pick?",
        a: "Start on Easy, where the bugs are slow and the gaps are wide. Adaptive watches how you play and gets harder or gentler with you."
      },
      {
        q: "What counts as my score?",
        a: "The number of rows you crossed. Each difficulty keeps its own best, and your highest run on any of them is the one on your profile."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Sparks, Lumos, outfits, worlds and best scores are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Lumo Leap, a small green light spirit hopping between giant ladybugs on a road",
      title: "Lumo Leap",
      subtitle: "Look both ways for ladybugs.",
      badge: "Free road-crossing game"
    }
  },
  dunefall: {
    slug: "dunefall",
    name: "Dunefall",
    heading: "Dunefall: the falling-block puzzle made of sand",
    title: "Dunefall: Free Falling Sand Block Puzzle Online",
    description: "Play Dunefall free in your browser: drop colored blocks that crumble into sand, and join one color from wall to wall to sweep it away. Chains, five colors of sand and faster levels. Works on phones with swipes or buttons. No download, no sign-up.",
    short: "Drop blocks that crumble into colored sand, and join one color from wall to wall.",
    summary: "Turn and drop colored blocks that land as sand. A band of one color from the left wall to the right wall is swept away.",
    genre: [
      "Puzzle",
      "Block puzzle",
      "Arcade"
    ],
    keywords: [
      "dunefall",
      "falling sand game",
      "sand block puzzle",
      "falling block puzzle",
      "sand physics game",
      "color matching puzzle",
      "block stacking game",
      "relaxing puzzle game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/dunefall/index.html",
    howTo: [
      "Move the falling block with the left and right arrow keys. On a phone, drag it with your finger or use the arrow buttons.",
      "Press the up arrow or X to turn it, and Z to turn it back. On a phone, tap the glass or the turn button.",
      "Hold the down arrow to lower it faster, or press Space to drop it at once. On a phone, drag down, flick down or use the drop button.",
      "When a block lands it crumbles into sand, which pours down every slope and settles.",
      "Join one color in an unbroken band from the left wall to the right wall and it is swept away. Grains touching at a corner count.",
      "Sweeps that follow from the same landing make a chain and score more. The game ends when the sand piles up to the top."
    ],
    faq: [
      {
        q: "Is Dunefall free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Drag the block with your finger, tap to turn it and flick down to drop it, or use the buttons under the glass."
      },
      {
        q: "Do I have to fill a whole row?",
        a: "No. The sand of one color only has to reach from the left wall to the right wall without a break. The band can be thin, crooked or climb up a slope."
      },
      {
        q: "How many colors are there?",
        a: "Three to start with: clay, saffron and jade. Lapis joins at level 3 and plum at level 6, which makes bands harder to build."
      },
      {
        q: "Which score counts on my profile?",
        a: "Your best score from any game. It is also kept on the title screen."
      }
    ],
    share: {
      alt: "Dunefall, a falling-block puzzle where colored blocks crumble into layers of sand in a glass at sunset",
      title: "Dunefall",
      subtitle: "Every block lands as sand.",
      badge: "Free falling-sand puzzle"
    }
  },
  dockfall: {
    slug: "dockfall",
    name: "Dockfall",
    heading: "Dockfall: the falling-block puzzle at the docks",
    title: "Dockfall: Free Falling Block Puzzle Online",
    description: "Play Dockfall free in your browser: turn and drop falling cargo, fill whole rows and load the ship. Endless, a 40-row race, a two-minute score run and a calm mode you can't lose. Works on phones with swipes or buttons. No download, no sign-up.",
    short: "Turn and drop falling cargo, fill whole rows and load the ship.",
    summary: "Turn and drop falling cargo to fill whole rows. Every row is lifted onto the ship, and ten rows send it to sea.",
    genre: [
      "Puzzle",
      "Block puzzle",
      "Arcade"
    ],
    keywords: [
      "dockfall",
      "falling block game",
      "falling block puzzle",
      "block stacking game",
      "line clearing game",
      "classic block game online",
      "40 line sprint",
      "relaxing block puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/dockfall/index.html",
    howTo: [
      "Move the falling piece with the left and right arrow keys. On a phone, slide your finger left or right.",
      "Press the up arrow or X to turn it right, and Z to turn it left. On a phone, tap.",
      "Hold the down arrow to lower it faster, or press Space to drop it at once. On a phone, slide down or flick down.",
      "Press C or Shift to put a piece in Hold and take it back later. On a phone, flick up.",
      "Fill a row from wall to wall and it is lifted onto the ship. Fill up to four at once for far more points.",
      "Ten rows fill a ship and take you to the next level. The run ends when the cargo piles up over the top."
    ],
    faq: [
      {
        q: "Is Dockfall free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes, upright or sideways. Play with swipes, or switch to on-screen buttons in Settings."
      },
      {
        q: "What modes are there?",
        a: "Endless gets faster with every ship. Rush order is a race through 40 rows. High tide gives you two minutes for your best score. Calm water never speeds up, and when the hold is full it makes room instead of ending the run."
      },
      {
        q: "Can I stop and carry on later?",
        a: "Yes. Endless and Calm water runs are saved in your browser after every piece. Choose Continue on the title screen."
      },
      {
        q: "Which score counts on my profile?",
        a: "Your best Endless score. Rush order, High tide and Calm water keep their own bests on the title screen."
      },
      {
        q: "The keys feel too slow or too fast. Can I change that?",
        a: "Yes. Settings has the delay before a held key repeats and how fast it repeats after that."
      }
    ],
    share: {
      alt: "Dockfall, a falling-block puzzle where cargo containers fill the hold of a ship at sunset",
      title: "Dockfall",
      subtitle: "Stack the cargo. Send the ship.",
      badge: "Free falling-block puzzle"
    }
  },
  patchlands: {
    slug: "patchlands",
    name: "Patchlands",
    heading: "Patchlands: the land-grab game on a cutting mat",
    title: "Patchlands: Free Land Grab Game vs Bots",
    description: "Play Patchlands free in your browser: loop your thread to claim land, snip rivals before they get home and cover the mat in your fabric. Easy, Medium, Hard, Elite and Adaptive bots. Works on phones. No download, no sign-up.",
    short: "Loop your thread to claim land and snip rivals before they get home.",
    summary: "Loop your thread to claim land on a cutting mat, and snip rivals' threads before they get home.",
    genre: [
      "Arcade",
      "Action",
      "Strategy"
    ],
    keywords: [
      "patchlands",
      "land grab game",
      "territory game online",
      "games like paper io",
      "area capture game",
      "conquer land game",
      "io game with bots",
      "territory io game offline",
      "free browser game",
      "Oolo Games"
    ],
    src: "/patchlands/index.html",
    howTo: [
      "Steer with the mouse, the arrow keys or WASD. On a phone, drag anywhere. Your spool never stops moving.",
      "Leave your patch and thread trails behind you. Get back to your own land and everything inside the loop is yours.",
      "Cross a rival's thread while they are out and they come apart. Watch your own thread: they can do the same to you.",
      "Don't cross your own thread. Only on Easy is that safe.",
      "Pick up Zip for speed, Waxed thread that can't be snipped and Free swatches of instant land. Buttons unlock new fabrics.",
      "Hold 10% of the mat for one star, 20% for two and 40% for three, on each of the five difficulties."
    ],
    faq: [
      {
        q: "Is Patchlands free?",
        a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play it on a phone?",
        a: "Yes. Drag anywhere on the screen to steer. It works upright or sideways."
      },
      {
        q: "Am I playing against real people?",
        a: "No. The rivals are bots, so a game starts at once and you can pause whenever you like."
      },
      {
        q: "How do the difficulties differ?",
        a: "Easy has eight slow rivals, mostly Rookies. Medium has ten and Hard twelve quicker ones. Elite has fourteen, most of them Snippers and Masters who hunt your thread. The pips under a name show that rival's level, from one to five."
      },
      {
        q: "What does Adaptive mean?",
        a: "Adaptive rivals follow how you play. They remember how well you did from run to run, and new ones come in sharper while you are doing well or gentler after a bad run."
      },
      {
        q: "Can I just watch the bots play?",
        a: "Yes. Press Watch next to Play, pick how good your bot is and who it faces, and it plays in your place. Watched runs are only for fun: they earn no stars or buttons and don't count in your scores or stats."
      },
      {
        q: "Is my progress saved?",
        a: "Yes. Stars, best results, buttons and fabrics are kept in your browser, and in your account when you sign in."
      }
    ],
    share: {
      alt: "Patchlands, a land-grab game where spools of thread claim fabric on a cutting mat",
      title: "Patchlands",
      subtitle: "Loop your thread. Claim the quilt.",
      badge: "Free land-grab game"
    }
  },
  "coil-clash": {
    slug: "coil-clash",
    name: "Coil Clash",
    heading: "Coil Clash: an endless snake arena against smart bots",
    title: "Coil Clash: Snake Arena Game Online",
    description: "An endless snake arena in your browser. Steer a glowing snake around a huge hexagon arena, swallow pellets to grow longer and boost to cut other snakes off. Any snake whose head touches your body bursts into a feast of pellets. You share the arena with bots that have six different brains: Noodles barely look where they go, Wigglers chase the nearest snack, Sliders sniff out feasts, Hunters predict your path and try to cut you off, Elites boost out of trouble and coil around smaller snakes, and Apex predators hunt you first. Fallen bots keep coming back, so a run lasts as long as you survive. Level up through ranks from Hatchling to Eternal, grab Magnet, Turbo and Double power-ups, climb the live leaderboard and unlock sixteen skins. Pick Chill, Classic or Brutal to choose how sharp the bots are. Free, no download, no sign-up.",
    short: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from sleepy Noodles to Apex predators.",
    summary: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from sleepy Noodles to Apex predators.",
    genre: [
      "Arcade",
      "Action",
      "Casual"
    ],
    keywords: [
      "snake io game",
      "snake arena game",
      "slither game online",
      "worm game",
      "snake game with bots",
      "free browser game",
      "Oolo Games"
    ],
    src: "/coil-clash/index.html",
    howTo: [
      "Move your mouse to steer, or drag anywhere on a touch screen. The arrow keys or A and D also turn.",
      "Eat glowing pellets to grow. Big pellets from fallen snakes are worth much more.",
      "Hold click, Space or the bolt button to boost. Boosting burns a little length and leaves a trail of pellets.",
      "If your head touches another snake's body you crash. Make them crash into you instead and eat what they drop.",
      "In a head-on bump the bigger snake wins. Watch the dots under each bot's name: more dots means a smarter brain.",
      "Grab power-ups: Magnet pulls pellets in from afar, Turbo makes boosting free and faster, Double counts every bite twice."
    ],
    faq: [
      {
        q: "Is Coil Clash free?",
        a: "Yes. Coil Clash is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Am I playing against real people?",
        a: "No. Every other snake is a bot, so you can play any time, even offline. Bots come with six brain levels, and the arena mode you pick (Chill, Classic or Brutal) sets how many of the smart ones you meet."
      },
      {
        q: "How long does a game last?",
        a: "As long as you survive. The arena is endless: bots that crash come back as new snakes, and your rank keeps climbing the longer you grow."
      },
      {
        q: "Does Coil Clash save my progress?",
        a: "Yes. Your best length, most kills, top level, unlocked skins and settings are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Coil Clash: an endless snake arena against smart bots",
      title: "Coil Clash",
      subtitle: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from Noodle to Apex.",
      badge: "Free arcade game"
    }
  },
  "critter-crate": {
    slug: "critter-crate",
    name: "Critter Crate",
    heading: "Critter Crate: pack the critters into the box",
    title: "Critter Crate: Animal Block Puzzle",
    description: "A block-fitting puzzle starring squishy critters. Drag foxes, pandas, frogs, piggies, penguins, tigers and more off the shelf and into the cardboard crate until every square is filled. They blink, watch your finger, squish when they land and fall asleep once they're settled. 45 levels, from 3 critters to 12, with bigger crates and critters you must turn later on. Free in your browser.",
    short: "Drag the squishy critters into the crate until every square is filled. 45 levels.",
    summary: "Drag the squishy critters into the crate until every square is filled. 45 levels.",
    genre: [
      "Puzzle",
      "Block"
    ],
    keywords: [
      "animal block puzzle",
      "fit the animals in the box",
      "polyomino puzzle",
      "block fitting game",
      "cute puzzle game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/critter-crate/index.html",
    howTo: [
      "Drag a critter from the shelf onto the crate. It snaps into place if it fits.",
      "Fill every square of the crate to finish the level. Critters can't overlap.",
      "Drag a placed critter to move it again, or drop it back on the shelf.",
      "From level 16 some critters are turned the wrong way. Tap a critter on the shelf to turn it.",
      "Finish quickly without hints for 3 stars. Hint puts one critter in its spot."
    ],
    faq: [
      {
        q: "Is Critter Crate free?",
        a: "Yes. Critter Crate is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Critter Crate have?",
        a: "45 levels, from 3 critters in a small crate to 12 critters in a big one where every piece needs turning."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. Each crate is made by cutting it into critter shapes, so there is always at least one way to fill it. Hint shows that solution piece by piece."
      },
      {
        q: "Does Critter Crate save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Critter Crate: pack the critters into the box",
      title: "Critter Crate",
      subtitle: "Pack every squishy critter into the box. 45 levels.",
      badge: "Free puzzle game"
    }
  },
  "crowd-surge": {
    slug: "crowd-surge",
    name: "Crowd Surge",
    heading: "Crowd Surge: a 3D crowd runner with number gates",
    title: "Crowd Surge: 3D Crowd Runner Game Online",
    description: "A 3D crowd runner across five island tracks. Steer your crowd through number gates that add, subtract, multiply or divide it, dodge spinning bars, saws, spike pads and giant hammers, recruit idle runners, crush rival crowds, storm the fort and climb ten multiplier steps for coins. Spend coins on crowd skins. Free in your browser.",
    short: "Multiply your crowd through number gates, dodge traps, crush rival crowds and climb the multiplier steps.",
    summary: "Multiply your crowd through number gates, dodge traps, crush rival crowds and climb the multiplier steps.",
    genre: [
      "Arcade",
      "Runner",
      "Action"
    ],
    keywords: [
      "crowd runner",
      "crowd runner game",
      "multiplier gate game",
      "count runner",
      "3D runner game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/crowd-surge/index.html",
    howTo: [
      "Drag left and right (or use the arrow keys) to steer your crowd.",
      "Run through the gate that grows your crowd most: + and × are blue, − and ÷ are red.",
      "Dodge spinning bars, saws, spike pads and hammers; each one picks off runners it touches.",
      "Touch grey idle runners to recruit them. Run into a red crowd and the bigger crowd wins.",
      "Beat the crowd guarding the fort, then climb the steps: each step keeps a few runners and raises your multiplier."
    ],
    faq: [
      {
        q: "Is Crowd Surge free?",
        a: "Yes. Crowd Surge is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "Five island tracks for now: Lagoon Run, Coral Coast, Candy Cove, Frost Bay and Ember Isle. More are on the way."
      },
      {
        q: "Does Crowd Surge save my progress?",
        a: "Yes. Unlocked levels, stars, coins and skins are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Crowd Surge: a 3D crowd runner with number gates",
      title: "Crowd Surge",
      subtitle: "Multiply your crowd through number gates, dodge traps, storm the fort and climb the multiplier steps.",
      badge: "Free 3D crowd runner"
    }
  },
  "dig-drop": {
    slug: "dig-drop",
    name: "Dig & Drop",
    heading: "Dig & Drop: sand digging ball sort puzzle",
    title: "Dig & Drop: Sand Digging Ball Sort Puzzle",
    description: "Dig tunnels through the sand and guide every coloured ball into the matching jar. A free physics puzzle game with 50 levels from very easy to master. Play instantly in your browser.",
    short: "Dig the sand, sort the balls. 50 brain-teasing levels, free in your browser.",
    summary: "A physics puzzle game: dig tunnels in the sand so every coloured ball rolls into the matching jar.",
    genre: [
      "Puzzle",
      "Physics"
    ],
    keywords: [
      "dig and drop",
      "sand puzzle game",
      "ball sort puzzle",
      "physics puzzle",
      "free browser game",
      "Oolo Games"
    ],
    howTo: [
      "Pick a level. Coloured balls sit in the sand, and jars of matching colours wait at the bottom.",
      "Drag your finger or mouse across the sand to dig a tunnel.",
      "Balls roll and fall through the tunnels you dig. Guide each ball into the jar of the same colour. A ball in the wrong jar ends the level.",
      "Get every ball into its jar to clear the level. Dig as little sand as possible to earn up to three stars.",
      "Stuck? Tap the hint button to see a path that works, or restart and try a new route."
    ],
    faq: [
      {
        q: "Is Dig & Drop free?",
        a: "Yes. Dig & Drop is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Dig & Drop have?",
        a: "There are 50 levels, from very easy to master. Each level unlocks the next."
      },
      {
        q: "Does Dig & Drop save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      },
      {
        q: "Can I play Dig & Drop on my phone?",
        a: "Yes. It works on phones, tablets and computers with touch or mouse."
      }
    ],
    share: {
      alt: "Dig & Drop — sand digging ball sort puzzle game",
      title: "Dig & Drop",
      subtitle: "Dig the sand. Sort the balls. 50 brain-teasing levels.",
      badge: "Free puzzle game"
    }
  },
  "double-take": {
    slug: "double-take",
    name: "Double Take",
    heading: "Double Take: spot the difference",
    title: "Double Take: Spot the Difference Game",
    description: "A relaxing spot-the-difference game with 40 levels across 14 storybook scenes: a sunny park, a cosy kitchen, candy land, the beach, a moon base, a farm, a picnic, under the sea, a bedroom, a main street, a night desk, a train station, a toy shop and a night market. Find 3 differences in the first pictures and up to 10 in the last: missing things, new colours and tiny details. Free in your browser.",
    short: "Find the differences between two cute pictures. 40 levels, from 3 differences to 10.",
    summary: "Find the differences between two cute pictures. 40 levels, from 3 differences to 10.",
    genre: [
      "Puzzle",
      "Spot the difference"
    ],
    keywords: [
      "spot the difference",
      "find the differences",
      "find 5 differences",
      "picture puzzle",
      "relaxing game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/double-take/index.html",
    howTo: [
      "Compare the two pictures. A few things are different between them.",
      "Tap a difference on either picture to circle it in both.",
      "Differences can be missing or extra things, new colours or small details. From level 9 they can be in either picture.",
      "Stuck? The magnifier circles one difference for a few seconds. You get 3 per level.",
      "Find them all without hints and with 2 misses or fewer for 3 stars."
    ],
    faq: [
      {
        q: "Is Double Take free?",
        a: "Yes. Double Take is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Double Take have?",
        a: "40 levels across 14 scenes. The first have 3 differences and the last have 10, in busier pictures with smaller changes as you go."
      },
      {
        q: "Is there a time limit?",
        a: "No. A timer shows how long you took, but there is no rush. Stars only depend on misses and hints."
      },
      {
        q: "Does Double Take save my progress?",
        a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Double Take: spot the difference",
      title: "Double Take",
      subtitle: "Spot the differences in 40 cute levels. From 3 to 10.",
      badge: "Free puzzle game"
    }
  },
  "fair-slice": {
    slug: "fair-slice",
    name: "Fair Slice",
    heading: "Fair Slice: cut the cake into equal pieces",
    title: "Fair Slice: Cut the Cake Into Equal Pieces",
    description: "A knife circles the cake, pizza or roti. Tap to cut and try to make every slice exactly the same size. Each piece shows its share when you finish. 45 levels with 14 foods, from 2 slices to 10. Later levels add reversing and speeding knives, spinning plates, off-centre cuts, cut lines that disappear, candles you must not cut, and shapes like a heart cake and a cheese wedge. Free in your browser.",
    short: "Tap to cut. Make every slice the same size. Cakes, pizzas, rotis and more, 45 levels.",
    summary: "Tap to cut. Make every slice the same size. Cakes, pizzas, rotis and more, 45 levels.",
    genre: [
      "Puzzle",
      "Timing"
    ],
    keywords: [
      "cut the cake equally",
      "cake cutting game",
      "pizza slicing game",
      "equal slices puzzle",
      "timing game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/fair-slice/index.html",
    howTo: [
      "Tap Start. The knife moves around the food (or slides along it).",
      "Tap anywhere to cut where the knife is. Round foods need one cut per slice. Long foods need one cut fewer.",
      "When you finish, every piece shows its share. Each one must be close to a fair share to pass.",
      "The closer every slice is to equal, the more stars you get.",
      "Off-centre levels cut from a silver pin, so equal slices need different angles. On wedges, equal pieces are not equally wide.",
      "Guide shows dashed lines where the cuts should go, but limits you to 1 star."
    ],
    faq: [
      {
        q: "Is Fair Slice free?",
        a: "Yes. Fair Slice is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Fair Slice have?",
        a: "45 levels and 14 foods: cake, pizza, roti, pie, cookie, donut, orange, burger, heart cake, chocolate bar, baguette, Swiss roll, cheese wedge and sub sandwich."
      },
      {
        q: "How is a fair slice measured?",
        a: "By area, not by angle. The game measures the exact area of every piece, which is why off-centre cuts and wedge shapes need unequal angles or widths."
      },
      {
        q: "Does Fair Slice save my progress?",
        a: "Yes. Your stars, best accuracy and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Fair Slice: cut the cake into equal pieces",
      title: "Fair Slice",
      subtitle: "Tap to cut. Make every slice equal. 45 levels.",
      badge: "Free puzzle game"
    }
  },
  "fickle-floor": {
    slug: "fickle-floor",
    name: "Fickle Floor",
    heading: "Fickle Floor: a troll platformer where the level cheats",
    title: "Fickle Floor: Troll Platformer Game Online",
    description: "A one-screen troll platformer where the room is out to get you. Floors drop away, spikes pop up, doors run off, ceilings crush, gravity flips and controls reverse. Sixty hand-made rooms across six worlds, from Meadow to The Void, each with its own nasty surprise. Die, learn the trick, and beat it. Free in your browser.",
    short: "Run, jump and reach the door, while the room drops floors, pops spikes and moves the door. 60 trap-filled rooms.",
    summary: "Run, jump and reach the door, while the room drops floors, pops spikes and moves the door. 60 trap-filled rooms.",
    genre: [
      "Platformer",
      "Arcade",
      "Puzzle"
    ],
    keywords: [
      "troll platformer",
      "trap platformer",
      "troll game",
      "rage platformer",
      "hard platformer",
      "2D platformer online",
      "free browser game",
      "Oolo Games"
    ],
    src: "/fickle-floor/index.html",
    howTo: [
      "Run with the arrow keys or A and D, and jump with Space, W or the up arrow. On a phone, use the buttons on screen.",
      "Reach the door to clear the room. Hold jump for a higher jump, tap it for a short hop.",
      "Every room hides at least one trap: a floor that drops, spikes that pop up, a door that runs away, a ceiling that falls.",
      "When a trap gets you, you restart the room at once. Remember what happened and try a different way.",
      "Some rooms flip gravity, reverse your controls, turn off the lights or make the floor icy. Read the status pill under the top bar.",
      "Press R to restart a room, and Esc to pause."
    ],
    faq: [
      {
        q: "Is Fickle Floor free?",
        a: "Yes. Fickle Floor is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "Sixty rooms in six worlds of ten: Meadow, Dunes, Lilac Caves, Frostbite, Ember and The Void. Each world adds new tricks and gets harder."
      },
      {
        q: "Is every level possible?",
        a: "Yes. Every room has been checked by a solver that plays it with the game's own rules, so there is always a way through once you know the trick."
      },
      {
        q: "Does Fickle Floor save my progress?",
        a: "Yes. Unlocked rooms and your fewest deaths in each are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Fickle Floor: a troll platformer where the level cheats",
      title: "Fickle Floor",
      subtitle: "Floors drop, spikes pop, doors run away. 60 trap-filled rooms in six worlds.",
      badge: "Free troll platformer"
    }
  },
  glaze: {
    slug: "glaze",
    name: "Glaze",
    heading: "Glaze: close every loop puzzle",
    title: "Glaze: Close Every Loop Puzzle",
    description: "Tap tiles to rotate curved cobalt lines until every end meets another and the pattern forms closed loops, like painting a blue-and-white porcelain plate. Finished plates fire into gold. A free, relaxing loop puzzle with 25 levels, plus pinned, double-turn and twin tiles. Play instantly in your browser.",
    short: "Rotate the tiles until every line joins into closed loops. 25 levels, free in your browser.",
    summary: "Rotate the tiles until every line joins into closed loops. 25 levels, free in your browser.",
    genre: [
      "Puzzle",
      "Relaxing"
    ],
    keywords: [
      "loop puzzle",
      "infinity loop style game",
      "rotate tiles puzzle",
      "connect the lines puzzle",
      "relaxing puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/glaze/index.html",
    howTo: [
      "Tap a tile to turn it a quarter turn clockwise. Right-click turns it the other way.",
      "Every line end must meet a line end on the next tile. Lines that still have a loose end look lighter.",
      "When nothing is left loose, every loop is closed and the plate turns gold.",
      "Pinned tiles can't turn. Tiles marked 2 spin half a circle per tap. Twin tiles share a colour and turn together.",
      "Match the par move count without hints for three stars."
    ],
    faq: [
      {
        q: "Is Glaze free?",
        a: "Yes. Glaze is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Glaze have?",
        a: "There are 25 levels, from a 3×4 grid to 8×12, with pinned, double-turn and twin tiles in later levels."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. Every level is built from a finished pattern of closed loops and then scrambled."
      },
      {
        q: "Does Glaze save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Glaze: close every loop puzzle",
      title: "Glaze",
      subtitle: "Turn the tiles. Close every loop. 25 levels.",
      badge: "Free puzzle game"
    }
  },
  "helix-drop": {
    slug: "helix-drop",
    name: "Helix Drop",
    heading: "Helix Drop: spin the tower, drop the ball",
    title: "Helix Drop: 3D Tower Ball Drop Game Online",
    description: "A 3D tower-drop arcade game. Spin the helix tower so your bouncing ball falls through the gaps, floor after floor, and never lands on red. Fall three floors in a row to become a fireball and smash straight through. 100 levels from Easy to Expert, with spinning floors, cracked and glass slabs, jelly pads, spike traps, sweeping blades, ghost floors and sliders, plus shields, drills, gems, ten ball skins and an Endless mode. Free in your browser.",
    short: "Spin the tower and drop the ball through the gaps. Dodge red, smash floors as a fireball. 100 levels plus Endless.",
    summary: "Spin the tower and drop the ball through the gaps. Dodge red, smash floors as a fireball. 100 levels plus Endless.",
    genre: [
      "Arcade",
      "Casual",
      "3D"
    ],
    keywords: [
      "helix tower game",
      "ball drop game",
      "tower ball game",
      "3D arcade game",
      "bouncing ball game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/helix-drop/index.html",
    howTo: [
      "Drag left and right (or use the arrow keys) to spin the tower. The ball bounces on its own.",
      "Line the ball up with a gap so it falls to the next floor. Reach the glowing floor at the bottom to clear the level.",
      "Never land on a red slab. Watch for spikes that pop up, blades sweeping under floors and red sliders running round a ring.",
      "Fall three floors without bouncing and the ball turns into a fireball that smashes the next floor, red slabs and all.",
      "Grab gems above the gaps to buy ball skins and revives. Shields save you once; drills smash through four floors.",
      "Earn up to three stars a level: finish it, finish without a revive, and collect every gem."
    ],
    faq: [
      {
        q: "Is Helix Drop free?",
        a: "Yes. Helix Drop is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a longer boss tower every tenth level, plus an Endless mode that keeps going down."
      },
      {
        q: "What are the different floors?",
        a: "Plain slabs, red danger slabs, cracked slabs that break, jelly pads that bounce you high, spike traps that rise and fall, ghost floors that fade away, glass floors that shatter, spinning floors, blades and sliders. A new one arrives every few levels."
      },
      {
        q: "Does Helix Drop save my progress?",
        a: "Yes. Unlocked levels, stars, gems, skins and your best Endless depth are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Helix Drop: spin the tower, drop the ball",
      title: "Helix Drop",
      subtitle: "Spin the tower, drop through the gaps, never land on red. 100 levels plus Endless.",
      badge: "Free 3D arcade game"
    }
  },
  "knife-toss": {
    slug: "knife-toss",
    name: "Knife Toss",
    heading: "Knife Toss: aim true, never hit a knife",
    title: "Knife Toss: Knife Throwing Game Online",
    description: "A calm, satisfying knife-throwing game. A target spins in the middle of a dusk-lit stage: tap to throw your knife into it, and never touch a knife that is already there. Hit the gems on the rim, land your last knife and the target bursts apart. 100 levels from Easy to Expert with swinging, stop-and-go, rushing and wild spins, jumpy targets that turn back on every hit, steel plates, orbiting pebbles and smaller targets, plus ten bosses that each drop a new knife. An Endless run, a daily challenge, 22 knives to collect, soft synthesised sound and ambient music. Free in your browser.",
    short: "Tap to throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless and a daily challenge.",
    summary: "Tap to throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless and a daily challenge.",
    genre: [
      "Arcade",
      "Casual",
      "Timing"
    ],
    keywords: [
      "knife throwing game",
      "knife game",
      "throw knives at a spinning target",
      "timing game",
      "tap arcade game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/knife-toss/index.html",
    howTo: [
      "A target spins in the middle. Tap, click or press Space to throw your knife straight up into it.",
      "Never hit a knife that is already in the target: knife on knife bounces off and ends the try.",
      "Throw every knife in your stack to burst the target. Clear all of a level's targets to win.",
      "Hit the gems on the rim for gems. Hit every gem and finish without a second chance for three stars.",
      "Watch the spin: some targets swing back, rest between spins, rush faster and faster, or turn back every time a knife goes in.",
      "Later levels add steel plates (knives bounce off them) and pebbles that circle the target: throw once a pebble has passed.",
      "Beat the boss on every tenth level to win its knife. Spend gems on more knives or on a second chance.",
      "In Endless you get one log that turns at random and unlimited knives. Fit in as many as you can before you hit one or the log is full."
    ],
    faq: [
      {
        q: "Is Knife Toss free?",
        a: "Yes. Knife Toss is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a boss target every tenth level, plus an Endless run and a new daily challenge every day."
      },
      {
        q: "How do I get new knives?",
        a: "Twelve knives are sold for gems in the Forge, and each of the ten bosses drops its own knife the first time you beat it."
      },
      {
        q: "Does Knife Toss save my progress?",
        a: "Yes. Unlocked levels, stars, gems, knives and your best Endless score are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Knife Toss: aim true, never hit a knife",
      title: "Knife Toss",
      subtitle: "Throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless.",
      badge: "Free arcade game"
    }
  },
  "loop-line": {
    slug: "loop-line",
    name: "Loop Line",
    heading: "Loop Line: draw the rails, time the trains",
    title: "Loop Line: Train Timing Puzzle",
    description: "Draw rails from each numbered station to the station of the same colour, then press Go. Every train leaves at the same moment, and none of them may crash. Draw loops and detours to make a train wait while another one passes. Later levels add rocks, trees and ponds, express and slow trains, and grey patrol trains that circle forever. 25 levels, free in your browser.",
    short: "Draw the rails, press Go, and get every train home without a crash. Loops make a train wait. 25 levels.",
    summary: "Draw the rails, press Go, and get every train home without a crash. Loops make a train wait. 25 levels.",
    genre: [
      "Puzzle",
      "Timing"
    ],
    keywords: [
      "train puzzle",
      "draw the rails game",
      "train track game",
      "train collision puzzle",
      "timing puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/loop-line/index.html",
    howTo: [
      "Drag from a numbered station to the station of the same colour to lay a track.",
      "When every train has a track, press Go. All trains leave at the same time and at the same speed, unless marked express (⚡) or slow (🐢).",
      "Trains may cross each other's rails, but two trains must never touch. Draw a loop or a longer route to make a train wait.",
      "The number on a station is the train's length. Long trains take longer to clear a crossing.",
      "The time next to each destination shows when that train will be fully home.",
      "Use less track for more stars. Hint shows one working track, and a crash just sends you back to edit your rails."
    ],
    faq: [
      {
        q: "Is Loop Line free?",
        a: "Yes. Loop Line is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Loop Line have?",
        a: "25 levels, from a single train to five trains with obstacles, express and slow trains and patrol trains."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. For every level a program confirmed that the direct routes would crash, then found a working set of tracks with loops and ran the trains in the same simulation the game uses. The hint button shows those tracks."
      },
      {
        q: "Does Loop Line save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Loop Line: draw the rails, time the trains",
      title: "Loop Line",
      subtitle: "Draw the rails. Loop to wait. No crashes. 25 levels.",
      badge: "Free puzzle game"
    }
  },
  "loot-lasso": {
    slug: "loot-lasso",
    name: "Loot Lasso",
    heading: "Loot Lasso: draw a rope, haul the treasure",
    title: "Loot Lasso: Draw the Rope, Pull the Treasure",
    description: "A rope-drawing treasure puzzle with 30 levels. Draw one rope from Rocco the raccoon, loop it around the gems he asks for and bring it back to him. The rope cinches tight and hauls everything inside up to the surface, so leave the rocks, boots and bombs outside. Rescue Pip the bunny and steer around bedrock, thorn bushes, lava, saw blades and fire vents. Free in your browser.",
    short: "Draw one loop around the gems Rocco needs. The rope pulls tight and hauls them up. 30 levels.",
    summary: "Draw one loop around the gems Rocco needs. The rope pulls tight and hauls them up. 30 levels.",
    genre: [
      "Puzzle",
      "Drawing",
      "Physics"
    ],
    keywords: [
      "draw puzzle",
      "rope puzzle",
      "lasso game",
      "treasure puzzle",
      "line drawing game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/loot-lasso/index.html",
    howTo: [
      "Drag from Rocco down into the ground. The rope follows your finger and digs a path between the items.",
      "Loop around every gem Rocco asks for (shown top right), then bring the rope back to Rocco to close the loop.",
      "The rope pulls tight and hauls up everything inside the loop. Junk, the wrong gems and bombs must stay outside.",
      "The rope can't go through bedrock. Thorns, lava, saw blades and fire vents cut it, and the cut piece is lost.",
      "Drag back over the rope or tap Undo to rewind. Use less rope for more stars. Hint shows a loop that works (3 per level)."
    ],
    faq: [
      {
        q: "Is Loot Lasso free?",
        a: "Yes. Loot Lasso is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "30 levels across three worlds: Dusty Dunes, Bramble Meadow and Canyon Sunset. A solver checks that every level can be finished."
      },
      {
        q: "Does Loot Lasso save my progress?",
        a: "Yes. Your stars, best rope lengths and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Loot Lasso: draw a rope around the treasure and pull it up",
      title: "Loot Lasso",
      subtitle: "Draw one loop. Pull it tight. Haul up the gems, leave the junk. 30 levels.",
      badge: "Free rope puzzle"
    }
  },
  "lumen-board": {
    slug: "lumen-board",
    name: "Lumen Board",
    heading: "Lumen Board: light every bulb circuit puzzle",
    title: "Lumen Board: Light Every Bulb Puzzle",
    description: "Tap tiles on a circuit board to turn the copper wires and carry power from the plug to every light bulb. Powered traces glow with flowing current and bulbs light up with sparks. A free connect-the-wires puzzle with 20 levels from 3×3 to 8×9, hints and undo. Play instantly in your browser.",
    short: "Turn the wires to carry power from the plug to every bulb. 20 levels, free in your browser.",
    summary: "Turn the wires to carry power from the plug to every bulb. 20 levels, free in your browser.",
    genre: [
      "Puzzle",
      "Logic"
    ],
    keywords: [
      "light all bulbs puzzle",
      "connect the wires game",
      "circuit puzzle",
      "rotate pipes puzzle",
      "logic puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/lumen-board/index.html",
    howTo: [
      "Tap a tile to turn its wire a quarter turn clockwise. Right-click turns it the other way.",
      "Power flows from the plug through every wire that touches the next one.",
      "Light every bulb on the board to clear the level. Spare wires that lead nowhere are only there to mislead you.",
      "Use Undo to take a move back, or Hint to turn one wrong tile into place.",
      "Match the par move count without hints for three stars."
    ],
    faq: [
      {
        q: "Is Lumen Board free?",
        a: "Yes. Lumen Board is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Lumen Board have?",
        a: "There are 20 levels, from a 3×3 board with one bulb to an 8×9 board with ten bulbs. Each level unlocks the next."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. Every level is built from a working circuit and then scrambled, so a solution always exists."
      },
      {
        q: "Does Lumen Board save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Lumen Board: light every bulb circuit puzzle",
      title: "Lumen Board",
      subtitle: "Turn the wires. Carry the power. Light every bulb. 20 levels.",
      badge: "Free puzzle game"
    }
  },
  "mind-meter": {
    slug: "mind-meter",
    name: "Mind Meter",
    heading: "Mind Meter: nine brain tests for speed, memory and focus",
    title: "Mind Meter: Reaction Time and Memory Tests",
    description: "Nine quick brain tests in your browser, each with a clear picture of how it works. Lightning Reflex measures your reaction time, Target Rush your aim, Echo Pads your sequence memory, Digit Span how many numbers you can hold, Flash Grid your visual memory and Word Vault your memory for words. Chimp Challenge pits you against the famous chimpanzee number test, Color Clash tests your focus with the Stroop effect, and Tap Storm counts your taps in 10 seconds, 30 seconds, 1 minute or a 10 minute marathon. Every result shows the share of people you beat, where you sit on the curve of typical human scores, your rank among Mind Meter players and a fact about the brain. Your best scores build a brain map and a brain score. Free, no download, no sign-up.",
    short: "Nine quick brain tests: reaction time, aim, memory, focus and tap speed. See how you rank against everyone else.",
    summary: "Nine quick brain tests: reaction time, aim, memory, focus and tap speed. See how you rank against everyone else.",
    genre: [
      "Puzzle",
      "Brain",
      "Casual"
    ],
    keywords: [
      "reaction time test",
      "memory test",
      "brain test online",
      "click speed test",
      "chimp test",
      "stroop test",
      "number memory test",
      "Oolo Games"
    ],
    src: "/mind-meter/index.html",
    howTo: [
      "Pick a test card. Each one shows an animated how-to before you start.",
      "Lightning Reflex: tap the moment the screen turns green. Target Rush: hit 25 targets as fast as you can.",
      "Echo Pads, Digit Span, Flash Grid, Word Vault and Chimp Challenge test your memory: watch, then repeat.",
      "Color Clash: tap the colour of the ink, not the word it spells.",
      "Tap Storm: tap the big button as fast as you can for 10 seconds, 30 seconds, 1 minute or 10 minutes.",
      "After each test, see the share of people you beat, your rank among players and your personal best."
    ],
    faq: [
      {
        q: "Is Mind Meter free?",
        a: "Yes. Mind Meter is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How is my score compared with other people?",
        a: "Two ways. Each result is placed on a curve of typical human results for that kind of test, which gives the share of people you beat. When the live board is online it also shows your rank among everyone who played Mind Meter, using each player's best score."
      },
      {
        q: "Does my name appear on the leaderboard?",
        a: "If you are signed in, your first name and last initial appear, as on every oolo leaderboard. Your email is never shown. If you are not signed in, you appear as a guest with a short id, such as Guest 3f2b8c."
      },
      {
        q: "Is this an IQ test?",
        a: "No. Mind Meter measures specific skills, such as reaction time and short-term memory. Scores change with sleep, practice and focus, so treat them as a fun snapshot."
      }
    ],
    share: {
      alt: "Mind Meter: nine brain tests for speed, memory and focus",
      title: "Mind Meter",
      subtitle: "Nine quick brain tests: reaction, aim, memory, focus and tap speed. How do you rank?",
      badge: "Free brain game"
    }
  },
  mowbot: {
    slug: "mowbot",
    name: "Mowbot",
    heading: "Mowbot: mow every patch of grass",
    title: "Mowbot: Sliding Lawn Mower Maze Puzzle",
    description: "A sliding lawn-mowing puzzle with 45 levels. Swipe and Mowbot, a little robot mower, rolls until something stops it. Mow every patch of grass while you dodge saw blades, ponds, spike traps and patrol saws, and use mud, arrow pads, portals and garden gates to steer. Free in your browser.",
    short: "Swipe a robot mower through 45 garden mazes. Mow all the grass, dodge the saws.",
    summary: "Swipe a robot mower through 45 garden mazes. Mow all the grass, dodge the saws.",
    genre: [
      "Puzzle",
      "Maze",
      "Brain"
    ],
    keywords: [
      "maze puzzle",
      "sliding puzzle",
      "lawn mower game",
      "fill the maze",
      "ice slide puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/mowbot/index.html",
    howTo: [
      "Swipe, or use the arrow keys or WASD. Mowbot rolls in that direction until it hits a hedge.",
      "Every grass tile Mowbot rolls over gets mowed. Mow all of it to finish the level.",
      "Saw blades, ponds and raised spikes break Mowbot. Spikes flip up and down after every move, and patrol saws step along their track.",
      "Mud stops Mowbot on the spot. Arrow pads turn it, portals warp it, and the button opens and closes the wooden gates. Tall grass needs two passes.",
      "Finish within par moves for 3 stars. Undo is free, and Hint shows the next move (3 per level)."
    ],
    faq: [
      {
        q: "Is Mowbot free?",
        a: "Yes. Mowbot is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "45 levels, from Medium to Expert. Every level was checked by a solver, so each one can be finished."
      },
      {
        q: "Does Mowbot save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Mowbot: swipe a robot mower through garden mazes",
      title: "Mowbot",
      subtitle: "Swipe to roll. Mow every patch. Dodge the saws. 45 garden mazes.",
      badge: "Free maze puzzle"
    }
  },
  "neon-link": {
    slug: "neon-link",
    name: "Neon Link",
    heading: "Neon Link: connect the dots line puzzle",
    title: "Neon Link: Connect the Dots Line Puzzle",
    description: "Draw a glowing line between each pair of matching dots. Lines can't cross, and every cell on the board must be filled. Boards grow from 5×5 to 12×12, with blocked cells, walls between cells, bridges where two lines cross and colour gates only one line may pass. 30 levels, free in your browser.",
    short: "Connect every pair of dots, never cross, fill every cell. 30 levels with walls, bridges and colour gates.",
    summary: "Connect every pair of dots, never cross, fill every cell. 30 levels with walls, bridges and colour gates.",
    genre: [
      "Puzzle",
      "Logic"
    ],
    keywords: [
      "connect the dots",
      "dot connect puzzle",
      "line puzzle",
      "numberlink",
      "pipe puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/neon-link/index.html",
    howTo: [
      "Drag from a dot to the other dot of the same colour to draw a line.",
      "Lines can't cross or share a cell. Drawing over another line cuts it back.",
      "Finish when every pair is linked and every cell is filled.",
      "Dark holes can't be used, and glowing walls block a line from passing between two cells.",
      "On a bridge, one line goes over and one goes under, and both must be used. A colour gate only lets its own colour through.",
      "Tap a line to remove it. Draw each line once, with no hints, for three stars."
    ],
    faq: [
      {
        q: "Is Neon Link free?",
        a: "Yes. Neon Link is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Neon Link have?",
        a: "30 levels, from a 5×5 board with three pairs to 12×12 boards with 14 pairs, walls, bridges and colour gates."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. Every level is built from a finished board, and the hint button shows one line of that solution."
      },
      {
        q: "Does Neon Link save my progress?",
        a: "Yes. Your stars, best moves and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Neon Link: connect the dots line puzzle",
      title: "Neon Link",
      subtitle: "Link every pair. Never cross. Fill the board. 30 levels.",
      badge: "Free puzzle game"
    }
  },
  parcel: {
    slug: "parcel",
    name: "Parcel",
    heading: "Parcel: rectangle split puzzle",
    title: "Parcel: Rectangle Split Puzzle",
    description: "Split the grid into rectangles so each one holds exactly one clue. Clues show the shape (square, tall, wide or any) and sometimes the size. A free logic puzzle with 20 levels from 5×5 to 9×10, hints and a timer. Play instantly in your browser.",
    short: "Split the grid into rectangles, one clue in each. 20 levels, free in your browser.",
    summary: "A logic puzzle: split the grid into rectangles so each holds exactly one clue matching its shape and size.",
    genre: [
      "Puzzle",
      "Logic"
    ],
    keywords: [
      "parcel puzzle",
      "rectangle puzzle",
      "divide the grid puzzle",
      "area puzzle",
      "logic puzzle",
      "free browser game",
      "Oolo Games"
    ],
    howTo: [
      "Each clue sits inside one patch. Press a square and drag to draw a rectangle around a clue.",
      "A clue's outline shows the patch shape: a square, a tall rectangle, a wide rectangle, or a dashed outline for any shape.",
      "If the clue shows a number, the patch must cover exactly that many squares.",
      "Every patch holds exactly one clue, and the patches must fill the whole grid without overlapping.",
      "Tap a patch to remove it. Drawing over patches replaces them. Use Hint if you get stuck.",
      "Solve quickly for up to three stars. Using a hint gives one star for that run."
    ],
    faq: [
      {
        q: "Is Parcel free?",
        a: "Yes. Parcel is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Parcel have?",
        a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 5×5 up to 9×10 grids. Each level unlocks the next."
      },
      {
        q: "Does every Parcel level have one answer?",
        a: "Yes. Every level has exactly one solution, checked by a solver."
      },
      {
        q: "Does Parcel save my progress?",
        a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
      },
      {
        q: "Can I play Parcel on my phone?",
        a: "Yes. It works on phones, tablets and computers with touch or mouse."
      }
    ],
    share: {
      alt: "Parcel: rectangle split puzzle game",
      title: "Parcel",
      subtitle: "Split the grid into rectangles. One clue in each. 20 levels.",
      badge: "Free puzzle game"
    }
  },
  "picto-sums": {
    slug: "picto-sums",
    name: "Picto Sums",
    heading: "Picto Sums: picture maths puzzles",
    title: "Picto Sums: Picture Maths Puzzle",
    description: "A picture maths puzzle in the style of the viral brain teasers. Each fruit, sweet, critter, toy or plant stands for a number. Use the equations to work out what each picture is worth, then solve the last line. Watch for the tricks: a picture of two bananas is worth twice as much as one, and × comes before +. 100 levels from Easy to Genius. Free in your browser.",
    short: "Work out what each picture is worth, then solve the last line. 100 levels from Easy to Genius.",
    summary: "Work out what each picture is worth, then solve the last line. 100 levels from Easy to Genius.",
    genre: [
      "Puzzle",
      "Math"
    ],
    keywords: [
      "picture maths puzzle",
      "emoji math puzzle",
      "fruit math puzzle",
      "IQ test puzzle",
      "brain teaser",
      "free browser game",
      "Oolo Games"
    ],
    src: "/picto-sums/index.html",
    howTo: [
      "Each kind of picture stands for a number. Start with the line that uses only one kind of picture.",
      "Use what you know to work out the next picture, line by line.",
      "Count carefully: a picture showing two of something is worth twice as much as one.",
      "Do × before + and −, just like real maths.",
      "Type your answer on the number pad and press Check. Solve it in one or two tries without hints for 3 stars."
    ],
    faq: [
      {
        q: "Is Picto Sums free?",
        a: "Yes. Picto Sums is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Picto Sums have?",
        a: "100 levels in five groups: Easy, Medium, Hard, Expert and Genius. Each group adds a new trick."
      },
      {
        q: "Does every puzzle have one answer?",
        a: "Yes. Every puzzle can be solved one picture at a time, so there is exactly one answer. Hint reveals the value of a picture if you get stuck."
      },
      {
        q: "Does Picto Sums save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Picto Sums: picture maths puzzles",
      title: "Picto Sums",
      subtitle: "What is each picture worth? 100 picture maths puzzles.",
      badge: "Free puzzle game"
    }
  },
  "pipe-bloom": {
    slug: "pipe-bloom",
    name: "Pipe Bloom",
    heading: "Pipe Bloom: turn the pipes, water the garden",
    title: "Pipe Bloom: Pipe-Turning Water Puzzle",
    description: "A pipe-turning water puzzle with 50 levels. Tap pipes to turn them, join the water tank to the dry flower bed and watch the water rush through. Route around rocks, bolted pipes, cracked pipes, one-way pipes, ice and linked gears in as few taps as you can. Free in your browser.",
    short: "Turn the pipes, join the tap to the flower bed, and make the garden bloom. 50 levels.",
    summary: "Turn the pipes, join the tap to the flower bed, and make the garden bloom. 50 levels.",
    genre: [
      "Puzzle",
      "Brain",
      "Relaxing"
    ],
    keywords: [
      "pipe puzzle",
      "water flow puzzle",
      "connect the pipes",
      "plumber game",
      "rotate pipes",
      "free browser game",
      "Oolo Games"
    ],
    src: "/pipe-bloom/index.html",
    howTo: [
      "Tap a pipe to give it a quarter turn clockwise. On a keyboard, move with the arrow keys and press Space.",
      "Join the water tank to the dry flower bed. Water flows the moment the pipes connect, and the level ends when it reaches the bed.",
      "You do not need every pipe. Most boards have several routes: the fewest taps earns 3 stars.",
      "Rocks block the way, bolted pipes do not turn, cracked pipes burst, arrow pipes flow one way, frozen pipes need a tap to break the ice, and gear pipes of one colour turn together.",
      "Undo is free, and Hint shows the next pipe to turn (3 per level)."
    ],
    faq: [
      {
        q: "Is Pipe Bloom free?",
        a: "Yes. Pipe Bloom is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "50 levels, from Easy to Expert. Every level was checked by a solver, so each one can be finished."
      },
      {
        q: "Does Pipe Bloom save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Pipe Bloom: turn the pipes and water the garden",
      title: "Pipe Bloom",
      subtitle: "Turn the pipes. Let the water flow. Make the garden bloom. 50 levels.",
      badge: "Free pipe puzzle"
    }
  },
  "rink-rush": {
    slug: "rink-rush",
    name: "Rink Rush",
    heading: "Rink Rush: fast air hockey on ice against bots",
    title: "Rink Rush: Air Hockey Game Online vs Bots",
    description: "A fast air hockey game on a glossy ice rink. Take on 25 bot opponents in a career across five tiers, Rookie, Pro, Ace, Elite and Legend, from easy to insane, each match played first to a target score. Or set up a quick match at any difficulty, first to 3, 5, 7 or 10. Bank shots, speed readouts, slow-motion match points and an On Fire streak. Free in your browser.",
    short: "Fast air hockey on ice. Beat 25 bots across five tiers from Rookie to Legend, or play a quick match.",
    summary: "Fast air hockey on ice. Beat 25 bots across five tiers from Rookie to Legend, or play a quick match.",
    genre: [
      "Arcade",
      "Sports",
      "Action"
    ],
    keywords: [
      "air hockey",
      "air hockey game",
      "hockey game online",
      "ice hockey game",
      "air hockey vs computer",
      "2D sports game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/rink-rush/index.html",
    howTo: [
      "Move your mallet with the mouse, your finger or the arrow keys. It stays on your half of the table, the left side (the bottom when you play upright).",
      "Hit the puck into the goal on the far side. The first to reach the match's target score wins.",
      "Swing through the puck for a hard shot. The faster your mallet moves, the faster the puck flies; your speed shows in km/h.",
      "Bounce shots off the side rails to get past the bot's mallet, and stay between the puck and your goal when you defend.",
      "Career: five tiers of five bots, Easy, Medium, Hard, Very hard and Insane. Win a match to unlock the next one. Let in fewer goals for more stars.",
      "On a phone, turn it sideways: the game goes full screen in landscape. You can also choose to play upright."
    ],
    faq: [
      {
        q: "Is Rink Rush free?",
        a: "Yes. Rink Rush is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many difficulty levels are there?",
        a: "Five: Easy (Rookie), Medium (Pro), Hard (Ace), Very hard (Elite) and Insane (Legend). Each career tier has five bots that get a little sharper, and each match has its own target score, from first to 3 up to first to 7."
      },
      {
        q: "Can I play on my phone?",
        a: "Yes. Turn your phone sideways and the game fills the screen in landscape. If you prefer, you can play upright with your goal at the bottom."
      },
      {
        q: "Does Rink Rush save my progress?",
        a: "Yes. Your unlocked matches, stars, wins and hardest shot are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Rink Rush: fast air hockey on ice against bots",
      title: "Rink Rush",
      subtitle: "Fast air hockey on ice. Beat 25 bots across five tiers, from Rookie to Legend.",
      badge: "Free air hockey game"
    }
  },
  "sizzle-sort": {
    slug: "sizzle-sort",
    name: "Sizzle Sort",
    heading: "Sizzle Sort: the night market grill-sorting puzzle",
    title: "Sizzle Sort: Grill Sorting Match 3 Puzzle Game",
    description: "A grill-sorting puzzle set in a night market. Drag skewers from grill to grill and line up three of a kind to serve them before the clock runs out. When a grill is cleared, the next plate of food slides up. 60 levels with covered grills, frozen skewers, charcoal and foil-wrapped surprises, plus helpers like tongs, a side grill and iced tea to freeze the clock. Free in your browser.",
    short: "Sort skewers on the grill: three of a kind are served. 60 levels against the clock.",
    summary: "Sort skewers on the grill: three of a kind are served. 60 levels against the clock.",
    genre: [
      "Puzzle",
      "Sorting",
      "Match 3"
    ],
    keywords: [
      "grill sort",
      "food sort game",
      "match 3 sorting",
      "triple match puzzle",
      "skewer puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/sizzle-sort/index.html",
    howTo: [
      "Drag a skewer onto another grill with a free spot, or tap a skewer and then tap a grill.",
      "Three of the same food on one grill are served. Serve them all before the clock runs out.",
      "When a grill is empty, the plate under it moves up onto the grill. The plate shows what's coming next.",
      "Covered grills open when you serve the food on the tag. Ice, charcoal and foil break when you serve a match on the same grill or the one next to it.",
      "Serve matches quickly in a row for combos, and use helpers when the grills get crowded."
    ],
    faq: [
      {
        q: "Is Sizzle Sort free?",
        a: "Yes. Sizzle Sort is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Sizzle Sort have?",
        a: "60 levels. They start with four grills and two foods and build up to fifteen grills, sixteen foods and every obstacle, with a hard level every few stages."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. Every level was played through by a solver before it was added, so there is always a way to serve everything without helpers."
      },
      {
        q: "What if I run out of room?",
        a: "If every grill fills up, you can add a side grill, use the tongs or toss the grills, or just try the level again."
      },
      {
        q: "Does Sizzle Sort save my progress?",
        a: "Yes. Your stars, unlocked levels and helpers are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Sizzle Sort: the night market grill-sorting puzzle",
      title: "Sizzle Sort",
      subtitle: "Line up three skewers on the grill and serve them before time runs out!",
      badge: "Free puzzle game"
    }
  },
  "snake-fill": {
    slug: "snake-fill",
    name: "Snake Fill",
    heading: "Snake Fill: grow, coil and fill every tile",
    title: "Snake Fill: Snake Game Online",
    description: "A modern take on the classic snake game. Swipe or use the arrow keys to steer, eat fruit to grow and chain quick bites into combos for bigger points. Every run is endless: your score raises your level, the snake speeds up and, in the harder worlds, new walls drop onto the board. The ultimate goal is to cover every single tile. Five worlds with their own look, music and rules: Garden (walls wrap around), Dunes (solid walls), Frost (ice blocks fall every level), Neon (a glowing maze that grows) and Inferno (blazing speed and lava rocks). Golden fruit, coins, slow-mo, ghost and double-points power-ups, fill medals, missions, a daily gift and twelve skins. Free in your browser.",
    short: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds from Garden to Inferno.",
    summary: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds from Garden to Inferno.",
    genre: [
      "Arcade",
      "Classic",
      "Casual"
    ],
    keywords: [
      "snake game",
      "snake game online",
      "classic snake",
      "fill the board snake",
      "swipe snake game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/snake-fill/index.html",
    howTo: [
      "Swipe anywhere, or use the arrow keys or WASD, to steer the snake. Quick double swipes are queued, so tight turns work.",
      "Eat fruit to grow. Eat the next fruit before the ring around it runs out to build a combo worth up to five times the points.",
      "Don't run into a wall, a block or your own body. In Garden the edges wrap around instead.",
      "Your score raises your level: the snake speeds up, and in Frost, Neon and Inferno new walls drop in. Levels never end.",
      "Grab golden fruit for five times the points, coins for skins, and power-ups: Slow calms the pace, Ghost passes through anything, ×2 doubles your points.",
      "Fill 25%, 50% and 75% of the board for bronze, silver and gold medals. Cover every tile for the crown."
    ],
    faq: [
      {
        q: "Is Snake Fill free?",
        a: "Yes. Snake Fill is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "Levels are endless. Each of the five worlds is one long run where your score raises your level, the speed climbs and walls keep arriving until you crash or fill the board."
      },
      {
        q: "Can you actually fill the whole board?",
        a: "Yes. When your snake covers every open tile you win the run, earn a big bonus and the crown medal for that world. Garden is the friendliest place to try."
      },
      {
        q: "Does Snake Fill save my progress?",
        a: "Yes. Best scores, fill medals, coins, skins, missions and your daily streak are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Snake Fill: grow, coil and fill every tile",
      title: "Snake Fill",
      subtitle: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds.",
      badge: "Free arcade game"
    }
  },
  snapfit: {
    slug: "snapfit",
    name: "Snapfit",
    heading: "Snapfit: slide the blocks, snap the pictures",
    title: "Snapfit: Sliding Picture Block Puzzle",
    description: "A sliding picture puzzle with 30 levels. Every picture is cut into pieces and scattered across colourful blocks. Slide the blocks through the gaps, line the pieces up and watch each picture snap together: cows and pigs, burgers, cupcakes, octopuses, rockets, dragons and more. Plan around arrow blocks, bolted blocks and frozen blocks before the timer runs out. Free in your browser.",
    short: "Slide the blocks, line up the pieces and snap every picture back together. 30 levels.",
    summary: "Slide the blocks, line up the pieces and snap every picture back together. 30 levels.",
    genre: [
      "Puzzle",
      "Brain",
      "Relaxing"
    ],
    keywords: [
      "picture puzzle",
      "sliding block puzzle",
      "slide puzzle",
      "picture slide game",
      "brain teaser",
      "free browser game",
      "Oolo Games"
    ],
    src: "/snapfit/index.html",
    howTo: [
      "Drag a block to slide it. Blocks slide only through empty space, but they can go around corners.",
      "Each picture at the top is cut into pieces spread over several blocks. Line the pieces up in the right formation and the picture snaps together and clears.",
      "The formation can be anywhere on the board. Only how the pieces sit next to each other matters.",
      "One block can carry pieces of two pictures. When one of them snaps, the block breaks into smaller blocks.",
      "Arrow blocks slide only the way the arrows point, bolted blocks never move, and frozen blocks thaw after the number of pictures on them have snapped.",
      "Rebuild every picture before the timer runs out. Finish in par moves for 3 stars. Undo is free and Hint shows a good next move (3 per level)."
    ],
    faq: [
      {
        q: "Is Snapfit free?",
        a: "Yes. Snapfit is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "30 levels across ten picture themes, from a sunny farm to a magic realm. Every level was cleared by a computer solver, so each one can be finished."
      },
      {
        q: "Does Snapfit save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Snapfit: slide the blocks, snap the pictures",
      title: "Snapfit",
      subtitle: "Slide the blocks. Line up the pieces. Snap every picture together. 30 levels.",
      badge: "Free picture puzzle"
    }
  },
  "sprout-splash": {
    slug: "sprout-splash",
    name: "Sprout Splash",
    heading: "Sprout Splash: dig a path for the water",
    title: "Sprout Splash: Dig the Water Puzzle",
    description: "Drag your finger to dig tunnels through the dirt and guide flowing water down to a thirsty sprout in its pot. Water only runs down and sideways, so plan your route around rocks, collect the golden flowers on the way and keep the pot filling. Later levels add water-eating moss, toxic ooze, gates to tap open and lava that turns water to stone. 30 levels of increasing difficulty, free in your browser.",
    short: "Dig tunnels and guide the water to a thirsty sprout. 30 levels with moss, ooze, gates and lava.",
    summary: "Dig tunnels and guide the water to a thirsty sprout. 30 levels with moss, ooze, gates and lava.",
    genre: [
      "Puzzle",
      "Physics"
    ],
    keywords: [
      "water puzzle",
      "dig the dirt game",
      "guide the water",
      "physics puzzle",
      "water flow game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/sprout-splash/index.html",
    howTo: [
      "Drag over the dirt to dig. The water starts flowing as soon as your tunnel reaches it.",
      "Water only runs down and sideways, never uphill, and it can't pass through rock.",
      "Fill the sprout's pot to 100% to finish the level. Lead the water past the golden flowers to collect up to three.",
      "Empty caves and dead ends swallow water. Moss soaks it up and grows, so keep your tunnel away from it.",
      "Purple ooze turns water toxic and wilts the sprout. Lava turns water into stone, which can block your tunnel.",
      "Tap a gate to open it and tap again to close it."
    ],
    faq: [
      {
        q: "Is Sprout Splash free?",
        a: "Yes. Sprout Splash is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Sprout Splash have?",
        a: "There are 30 levels. New obstacles arrive as you go: rocks and caves first, then moss, toxic ooze, gates and lava, and finally all of them together."
      },
      {
        q: "Can every level be finished?",
        a: "Yes. Every level was checked by a program that dug a tunnel through it with the same water simulation, watered the sprout and reached all three flowers."
      },
      {
        q: "Does Sprout Splash save my progress?",
        a: "Yes. Your flowers and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Sprout Splash: dig a path for the water",
      title: "Sprout Splash",
      subtitle: "Dig tunnels. Guide the water. Grow the sprout. 30 levels.",
      badge: "Free puzzle game"
    }
  },
  "stack-tower": {
    slug: "stack-tower",
    name: "Stack Tower",
    heading: "Stack Tower: drop it, slice it, build to the clouds",
    title: "Stack Tower: 3D Block Stacking Game Online",
    description: "A 3D stacking game on a floating island. A slab slides back and forth over your tower: tap to drop it. Whatever hangs over the edge is sliced off and tumbles away, so every slab is only as big as your last drop. Land three perfect drops in a row and the slab grows back. 100 levels from Easy to Expert with a boss tower every tenth level, diagonal glides, rush, ice, golden, heavy and crumbling slabs, surging and stretchy slabs, wind, scanner drones and power orbs, plus an Endless climb, a daily tower, gem-bought block skins and skies. Free in your browser.",
    short: "Tap to drop each sliding slab. Overhangs get sliced off, perfect drops grow it back. 100 levels, Endless and a daily tower.",
    summary: "Tap to drop each sliding slab. Overhangs get sliced off, perfect drops grow it back. 100 levels, Endless and a daily tower.",
    genre: [
      "Arcade",
      "Casual",
      "3D"
    ],
    keywords: [
      "stacking game",
      "stack blocks game",
      "tower building game",
      "3D arcade game",
      "tap timing game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/stack-tower/index.html",
    howTo: [
      "A slab slides back and forth over the top of the tower. Tap, click or press Space to drop it.",
      "Any part that hangs over the edge is sliced off, and the next slab is only as big as what is left.",
      "Drop it right on top for a perfect. Three perfects in a row and your slab starts growing back.",
      "Reach the golden goal frame to clear a level. Perfect drops earn the second and third stars.",
      "Watch the chips under your height: ice slides on after the drop, wind changes the speed, crumbling slabs lose their ends unless perfect, and never drop while a drone's beam is on the tower.",
      "Keep gem slabs' gem end on the tower and land golden slabs perfectly for gems. Spend them on revives, block skins and skies."
    ],
    faq: [
      {
        q: "Is Stack Tower free?",
        a: "Yes. Stack Tower is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels are there?",
        a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a taller boss tower every tenth level, plus an Endless climb and a new daily tower every day."
      },
      {
        q: "What are the special slabs?",
        a: "Rush slabs move fast, golden slabs pay gems for a perfect drop, ice slabs slide on after you tap, heavy slabs count as two floors, crumbling slabs lose their ends unless perfect, and some slabs glide diagonally, surge, stretch, blink or turn back early. Scanner drones and wind join later, and power orbs give Slow-mo, Auto-perfect or Widen."
      },
      {
        q: "Does Stack Tower save my progress?",
        a: "Yes. Unlocked levels, stars, gems, skins, skies and your best Endless height are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Stack Tower: drop it, slice it, build to the clouds",
      title: "Stack Tower",
      subtitle: "Tap to drop each slab, slice off the overhang, build to the clouds. 100 levels plus Endless.",
      badge: "Free 3D arcade game"
    }
  },
  stardrop: {
    slug: "stardrop",
    name: "Veggie Drop",
    heading: "Veggie Drop: cute vegetable merge game",
    title: "Veggie Drop: Cute Vegetable Merge Game",
    description: "Drop cute veggies into a glass jar. When two of the same kind touch they merge into something bigger: a pea becomes a radish, then garlic, a tomato, a potato, broccoli, a cabbage and finally the crowned Pumpkin. A bright, juicy merge game with 20 kawaii vegetables, real physics, Hammer and Swap power-ups, endless play with a high score table and soft, bubbly sound. Play free in your browser.",
    short: "Drop, merge and grow 20 cute veggies from a tiny pea to a crowned pumpkin. Endless play, beat your high score, free in your browser.",
    summary: "A cute drop-and-merge physics game: combine matching vegetables to grow from a tiny pea to a crowned pumpkin.",
    genre: [
      "Puzzle",
      "Casual"
    ],
    keywords: [
      "veggie drop",
      "vegetable merge game",
      "veggie merge game",
      "merge game",
      "drop and merge game",
      "cute merge game",
      "physics puzzle",
      "free browser game",
      "Oolo Games"
    ],
    howTo: [
      "Move your finger or mouse over the jar to aim, then release to drop the piece.",
      "When two veggies of the same kind touch, they merge into the next one in the chain: Pea, Radish, Garlic, Pattypan squash, Red onion, Mushroom, Tomato, Turnip, Bell pepper, Beetroot, Potato, Kohlrabi, Round brinjal, Lotus root, Broccoli, Purple cabbage, Cauliflower, Cabbage, Kabocha and the crowned Pumpkin.",
      "There are no levels. Keep dropping and merging to fill the jar to the brim. Every merge adds to your score.",
      "Veggies may touch or cross the dotted line, but if one rests wholly above it for a moment, the jar is full and the game ends.",
      "Stuck? Each run gives you 3 Hammers to smash any piece and 3 Swaps to trade the current piece with the next one.",
      "When the game ends you see your top scores, and you can share a picture of your score with the link to play."
    ],
    faq: [
      {
        q: "Is Veggie Drop free?",
        a: "Yes. Veggie Drop is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Does Veggie Drop have levels?",
        a: "No. It is endless: play until the jar is full and try to beat your high score."
      },
      {
        q: "What do the Hammer and Swap do?",
        a: "The Hammer smashes one veggie of your choice out of the jar, handy when a small one is stuck under big ones or the pile is close to the line. Swap trades the veggie you are holding with the next one. You get 3 of each per run."
      },
      {
        q: "Does Veggie Drop save my progress?",
        a: "Yes. Your top 5 scores are saved in your browser on this device."
      },
      {
        q: "Can I play Veggie Drop on my phone?",
        a: "Yes. It works on phones, tablets and computers with touch, mouse or keyboard (arrow keys to aim, Space to drop)."
      }
    ],
    share: {
      alt: "Veggie Drop: a cute vegetable merge game",
      title: "Veggie Drop",
      subtitle: "Drop, merge and grow 20 cute veggies from a pea to a pumpkin. Endless, beat your high score.",
      badge: "Free merge game"
    }
  },
  "sticker-slide": {
    slug: "sticker-slide",
    name: "Sticker Slide",
    heading: "Sticker Slide: slide the tiles, collect the stickers",
    title: "Sticker Slide: Sliding Picture Tile Puzzle",
    description: "A sliding picture puzzle with 50 levels and 50 cute stickers to collect. Slide the numbered tiles into their matching slots to finish each sticker, park tiles in spare slots, work around frozen tiles and rail tiles, and match tiles without numbers by their picture. Five chapters from Cozy Critters to Dreamland, from very easy to very hard. Free in your browser.",
    short: "Slide the numbered tiles into place to finish each cute sticker. 50 levels from easy to very hard.",
    summary: "Slide the numbered tiles into place to finish each cute sticker. 50 levels from easy to very hard.",
    genre: [
      "Puzzle",
      "Brain",
      "Relaxing"
    ],
    keywords: [
      "sliding puzzle",
      "slide puzzle",
      "15 puzzle",
      "picture puzzle",
      "tile puzzle",
      "sticker game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/sticker-slide/index.html",
    howTo: [
      "Tap a tile next to an empty slot to slide it in, or drag it. Tap a tile further along a line to push the whole row.",
      "Every tile has a number. Slide each one into the slot with the same number to finish the sticker.",
      "The + slots outside the picture are spare parking spots. Use them to make room, then empty them again.",
      "Frozen tiles never move. Tiles with arrows only slide along their rail.",
      "Tiles with a ? have no number: hold Peek (or the P key) to see the finished sticker and match them by picture.",
      "Finish close to the best move count for three stars. Three stars also earn a new hint."
    ],
    faq: [
      {
        q: "Is Sticker Slide free?",
        a: "Yes. Sticker Slide is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Is there an undo?",
        a: "Yes. Undo takes back as many moves as you like, and Restart puts the level back to the start."
      },
      {
        q: "Does Sticker Slide save my progress?",
        a: "Yes. Your sticker book, stars, best move counts and hints are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Sticker Slide: slide the tiles, collect the stickers",
      title: "Sticker Slide",
      subtitle: "Slide the numbered tiles into place and collect 50 cute stickers. Easy to very hard.",
      badge: "Free sliding picture puzzle"
    }
  },
  "still-bug": {
    slug: "still-bug",
    name: "Still Bug",
    heading: "Still Bug: find the insect that is not moving",
    title: "Still Bug: Find the Bug That Is Not Moving",
    description: "A board full of detailed insects. Every one of them twitches, flicks an antenna, buzzes its wings or cleans its legs, except one. Find the bug that is not moving before the clock runs out. Houseflies, ladybugs, ants, beetles, bees and mosquitoes in big and tiny sizes, with near-still decoys, a drifting camera, crawling bugs and moments where every bug freezes at once. 30 levels, free in your browser.",
    short: "Dozens of twitching insects, one perfectly still. Find it before time runs out. 30 levels.",
    summary: "Dozens of twitching insects, one perfectly still. Find it before time runs out. 30 levels.",
    genre: [
      "Puzzle",
      "Observation"
    ],
    keywords: [
      "find the fly that is not moving",
      "find the bug not moving",
      "spot the odd one out",
      "observation game",
      "insect puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/still-bug/index.html",
    howTo: [
      "Press Start and watch the board. Every bug moves now and then, except one.",
      "Tap the bug that never moves. A wrong tap scares that bug away and costs 5 seconds.",
      "Moving bugs pause between movements, so watch for a few seconds before you tap.",
      "Later levels add decoys that barely move: only one leg or one antenna, with long pauses.",
      "Find the still bug quickly for 3 stars. Hint circles the area it is in, but caps you at 2 stars."
    ],
    faq: [
      {
        q: "Is Still Bug free?",
        a: "Yes. Still Bug is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Still Bug have?",
        a: "30 levels, from 13 houseflies to 88 mixed insects with decoys, a drifting camera and crawling bugs."
      },
      {
        q: "Is the still bug the same every time?",
        a: "No. Each attempt picks a new still bug and a new arrangement, so you can't memorise the answer."
      },
      {
        q: "Does Still Bug save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Still Bug: find the insect that is not moving",
      title: "Still Bug",
      subtitle: "Every bug twitches but one. Find it. 30 levels.",
      badge: "Free puzzle game"
    }
  },
  "tile-tales": {
    slug: "tile-tales",
    name: "Tile Tales",
    heading: "Tile Tales: rebuild the picture, tile by tile",
    title: "Tile Tales: Picture Tile Swap Puzzle",
    description: "A picture tile puzzle with 10 hand-illustrated scenes. Each picture is cut into tiles and shuffled. Drag a tile onto another to swap them: tiles that belong together snap into one piece and move as a group. Rebuild every picture, from a 20-tile winter village to a 70-tile underwater world. Free in your browser.",
    short: "Swap tiles to rebuild 10 illustrated scenes. Matching tiles snap together and move as one piece.",
    summary: "Swap tiles to rebuild 10 illustrated scenes. Matching tiles snap together and move as one piece.",
    genre: [
      "Puzzle",
      "Jigsaw",
      "Relaxing"
    ],
    keywords: [
      "picture puzzle",
      "tile swap puzzle",
      "jigsaw puzzle online",
      "image puzzle",
      "swap puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/tile-tales/index.html",
    howTo: [
      "Drag a tile and drop it on another to swap them. You can also tap a tile, then tap where it should go.",
      "When two tiles sit side by side the way they do in the picture, they snap into one piece. Pieces move together, wherever they are on the board.",
      "Drop a piece and the tiles in its way slide into the space it left.",
      "Hold Peek to see the finished picture. Hint shows a tile and where it fits.",
      "Finish in fewer moves for more stars: 3 stars needs about 0.7 moves per tile."
    ],
    faq: [
      {
        q: "Is Tile Tales free?",
        a: "Yes. Tile Tales is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many pictures are there?",
        a: "10 illustrated scenes, from 20 tiles up to 70 tiles. Each one you finish unlocks the next."
      },
      {
        q: "Does Tile Tales save my progress?",
        a: "Yes. Your stars and unlocked pictures are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Tile Tales: swap tiles to rebuild illustrated scenes",
      title: "Tile Tales",
      subtitle: "Swap the tiles. Snap the pieces. Rebuild 10 illustrated scenes.",
      badge: "Free picture puzzle"
    }
  },
  tiltwood: {
    slug: "tiltwood",
    name: "Tiltwood",
    heading: "Tiltwood: tilt the board, roll the marble home",
    title: "Tiltwood: 3D Tilt Maze Marble Game",
    description: "A 3D wooden labyrinth with 30 levels. Tilt the board with your phone, a floating joystick, your mouse or the arrow keys and roll a steel marble past the holes into the glowing cup. Grab keys to lower golden gates, save checkpoints, glide over slippery frost and slow down on soft moss across five worlds, from Maple Morning to Ebony & Gold. Free in your browser.",
    short: "Tilt the wooden board and roll the marble past the holes into the glowing cup. 30 levels in 3D.",
    summary: "Tilt the wooden board and roll the marble past the holes into the glowing cup. 30 levels in 3D.",
    genre: [
      "Arcade",
      "Physics",
      "Relaxing"
    ],
    keywords: [
      "tilt maze",
      "labyrinth game",
      "marble maze",
      "ball maze game",
      "3D maze",
      "tilt game",
      "free browser game",
      "Oolo Games"
    ],
    src: "/tiltwood/index.html",
    howTo: [
      "Tilt the board and the marble rolls downhill. On a phone, tilt the phone itself (Controls → Tilt) or drag anywhere on the board like a joystick.",
      "On a computer, drag on the board, use the arrow keys or WASD, or switch Controls to Mouse and just move the mouse over the board.",
      "Roll the marble into the glowing cup to finish the level. Holes swallow the marble and send it back to the start or your last checkpoint.",
      "Roll over a teal ring to save a checkpoint. Collect a key to lower the matching gate; with two keys, the silver one comes first.",
      "Frosted glass is slippery and green moss slows the marble right down.",
      "Earn a star for finishing, one for no falls and one for beating the par time. Stars unlock new marbles."
    ],
    faq: [
      {
        q: "Is Tiltwood free?",
        a: "Yes. Tiltwood is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "Can I play by tilting my phone?",
        a: "Yes. Choose Use phone tilt on the start card, or tap Controls until it says Tilt. Tap the board at any time to level it to how you are holding the phone."
      },
      {
        q: "Does Tiltwood save my progress?",
        a: "Yes. Your stars, best times, unlocked levels and chosen marble are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Tiltwood: tilt the board, roll the marble home",
      title: "Tiltwood",
      subtitle: "Tilt the wooden board. Dodge the holes. Roll the marble home. 30 levels in 3D.",
      badge: "Free 3D tilt maze"
    }
  },
  trail: {
    slug: "trail",
    name: "Trail",
    heading: "Trail: number path puzzle",
    title: "Trail: Number Path Puzzle",
    description: "Draw one line that fills every square of the grid and passes through the numbers in order. A free logic puzzle with 20 levels from 4×4 to 8×8, walls, hints and a timer. Play instantly in your browser.",
    short: "Draw one line through every square, hitting the numbers in order. 20 levels, free in your browser.",
    summary: "A logic puzzle: draw one line that fills every square of the grid and passes through the numbers in order.",
    genre: [
      "Puzzle",
      "Logic"
    ],
    keywords: [
      "trail puzzle",
      "number path puzzle",
      "one line puzzle",
      "connect the numbers",
      "logic puzzle",
      "free browser game",
      "Oolo Games"
    ],
    howTo: [
      "Press on the number 1 and drag to draw your trail. You can only move up, down, left or right.",
      "Pass through the numbers in order: 1, then 2, then 3, and so on.",
      "Fill every square of the grid exactly once. The trail ends on the highest number.",
      "Thick lines are walls. Your trail cannot cross them.",
      "Drag back over your trail, or tap any square on it, to undo part of it. Use Hint if you get stuck.",
      "Solve quickly for up to three stars. Using a hint gives one star for that run."
    ],
    faq: [
      {
        q: "Is Trail free?",
        a: "Yes. Trail is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Trail have?",
        a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 4×4 up to 8×8 grids. Each level unlocks the next."
      },
      {
        q: "Does every Trail level have one answer?",
        a: "Yes. Every level has exactly one solution, checked by a solver."
      },
      {
        q: "Does Trail save my progress?",
        a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
      },
      {
        q: "Can I play Trail on my phone?",
        a: "Yes. It works on phones, tablets and computers. On a computer you can also use the arrow keys."
      }
    ],
    share: {
      alt: "Trail: number path puzzle game",
      title: "Trail",
      subtitle: "Draw one line through every square. Hit the numbers in order. 20 levels.",
      badge: "Free puzzle game"
    }
  },
  "tumble-brick": {
    slug: "tumble-brick",
    name: "Tumble Brick",
    heading: "Tumble Brick: 3D block rolling puzzle",
    title: "Tumble Brick: 3D Block Rolling Puzzle",
    description: "Roll a tall brick across floating tiles and drop it standing upright into the glowing hole. Dodge fragile tiles, lava, crumbling floors and one-way arrows, flip bridges with switches and jump through portals. A free 3D block puzzle with 25 levels. Play instantly in your browser.",
    short: "Roll the brick and drop it upright into the hole. 25 levels with lava, switches and portals.",
    summary: "Roll the brick and drop it upright into the hole. 25 levels with lava, switches and portals.",
    genre: [
      "Puzzle",
      "3D",
      "Logic"
    ],
    keywords: [
      "block rolling puzzle",
      "roll the block game",
      "block escape",
      "3D puzzle game",
      "bloxorz style puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/tumble-brick/index.html",
    howTo: [
      "Roll the brick with the arrow keys, WASD, a swipe or the on-screen pad. Each roll tips it onto its next side.",
      "Standing up, the brick covers one tile. Lying down, it covers two.",
      "Drop the brick standing upright into the glowing hole to clear the level.",
      "Cracked orange tiles break under a standing brick. Lava burns on touch. Sandy tiles crumble once you roll off them.",
      "Arrow tiles only let you roll onto them in the arrow's direction. Round switches flip the plank bridges when any part of the brick lands on them; X switches need the brick standing up.",
      "Stand on a portal to jump to its twin. Falling off only takes you back one step."
    ],
    faq: [
      {
        q: "Is Tumble Brick free?",
        a: "Yes. Tumble Brick is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Tumble Brick have?",
        a: "There are 25 levels. New obstacles arrive every few levels: fragile tiles, lava, switches and bridges, crumbling tiles, one-way arrows and portals."
      },
      {
        q: "Is every level solvable?",
        a: "Yes. Every level was checked by a solver, and par is its shortest solution."
      },
      {
        q: "Can I play Tumble Brick on my phone?",
        a: "Yes. Swipe on the board or use the on-screen pad."
      }
    ],
    share: {
      alt: "Tumble Brick: 3D block rolling puzzle",
      title: "Tumble Brick",
      subtitle: "Roll the brick. Stand it up. Drop it in the hole. 25 levels.",
      badge: "Free puzzle game"
    }
  },
  twofold: {
    slug: "twofold",
    name: "Twofold",
    heading: "Twofold: merge numbers puzzle",
    title: "Twofold: Merge Numbers Puzzle",
    description: "Drag a tile onto a matching neighbour to merge them into one tile of double value. Plan your merges so the whole board folds into a single tile. A free number puzzle with 20 levels from 3×3 to 6×5, hints and a timer. Play instantly in your browser.",
    short: "Merge matching neighbours until one tile remains. 20 levels, free in your browser.",
    summary: "A number puzzle: merge matching neighbouring tiles, doubling their value, until one tile remains.",
    genre: [
      "Puzzle",
      "Logic"
    ],
    keywords: [
      "twofold puzzle",
      "merge numbers puzzle",
      "number merge game",
      "doubling puzzle",
      "logic puzzle",
      "free browser game",
      "Oolo Games"
    ],
    howTo: [
      "Drag a tile onto a neighbour above, below, left or right that shows the same number. You can also tap one tile, then tap its match.",
      "The two tiles merge into one tile of double value on the square you dropped onto. The square you dragged from stays empty.",
      "Tiles never slide into empty squares, so plan the order of your merges carefully.",
      "Win by folding the whole board into a single tile.",
      "Stuck? Undo, restart, or use Hint to see a winning next merge.",
      "Solve quickly for up to three stars. Using a hint gives one star for that run."
    ],
    faq: [
      {
        q: "Is Twofold free?",
        a: "Yes. Twofold is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Twofold have?",
        a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 3×3 boards up to 6×5 boards with holes. Each level unlocks the next."
      },
      {
        q: "Can every Twofold level be solved?",
        a: "Yes. Every board is built backwards from a single tile, so there is always at least one way to fold it into one tile."
      },
      {
        q: "Does Twofold save my progress?",
        a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
      },
      {
        q: "Can I play Twofold on my phone?",
        a: "Yes. It works on phones, tablets and computers with touch or mouse."
      }
    ],
    share: {
      alt: "Twofold: merge numbers puzzle game",
      title: "Twofold",
      subtitle: "Merge matching neighbours. Every merge doubles. 20 levels.",
      badge: "Free puzzle game"
    }
  },
  "water-sort": {
    slug: "water-sort",
    name: "Water Sort",
    heading: "Water Sort: pour and sort the coloured liquids",
    title: "Water Sort Puzzle: Pour and Sort the Colours",
    description: "A liquid sorting puzzle. Tap a tube, then tap another to pour: liquid only lands on the same colour or in an empty tube. Sort every colour into its own tube. 40 hard levels up to 12 colours, with mystery layers that hide their colour until they reach the top and levels with only one spare tube. Finish in par for three stars. Free in your browser.",
    short: "Pour coloured liquids between tubes until every tube holds one colour. 40 hard levels.",
    summary: "Pour coloured liquids between tubes until every tube holds one colour. 40 hard levels.",
    genre: [
      "Puzzle",
      "Sorting",
      "Brain"
    ],
    keywords: [
      "water sort",
      "water sort puzzle",
      "color sort",
      "liquid sort",
      "sort puzzle",
      "pour puzzle",
      "free browser game",
      "Oolo Games"
    ],
    src: "/water-sort/index.html",
    howTo: [
      "Tap a tube to pick it up, then tap another tube to pour into it.",
      "Liquid only pours onto the same colour or into an empty tube, and only as much as fits.",
      "Sort every colour into its own tube. A full tube of one colour gets a cork.",
      "A \"?\" layer hides its colour until everything above it has been poured away.",
      "Finish in par or fewer pours for 3 stars. Undo is free; Hint shows a good next pour; +Tube adds a spare tube but limits you to 2 stars."
    ],
    faq: [
      {
        q: "Is Water Sort free?",
        a: "Yes. Water Sort is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Water Sort have?",
        a: "40 levels in four groups: Easy, Medium, Hard and Expert. Each one unlocks the next."
      },
      {
        q: "Can every level be solved?",
        a: "Yes. Every level was checked by a solver before release, and par comes from a short solution it found."
      },
      {
        q: "Does Water Sort save my progress?",
        a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
      }
    ],
    share: {
      alt: "Water Sort: pour coloured liquids until every tube holds one colour",
      title: "Water Sort",
      subtitle: "Pour, stack and sort every colour into its own tube. 40 hard levels.",
      badge: "Free sorting puzzle"
    }
  },
  wordwind: {
    slug: "wordwind",
    name: "Wordwind",
    heading: "Wordwind: word path puzzle",
    title: "Wordwind: Word Path Puzzle",
    description: "Every outlined region of the grid hides one word from the level theme. Trace each word letter by letter so it winds through every square of its region. A free word puzzle with 20 themed levels from 4×4 to 7×7, hints and a timer. Play instantly in your browser.",
    short: "Trace a hidden themed word through every square of each region. 20 levels, free in your browser.",
    summary: "A word puzzle: trace a hidden themed word through every square of each outlined region of a letter grid.",
    genre: [
      "Puzzle",
      "Word"
    ],
    keywords: [
      "wordwind",
      "word path puzzle",
      "hidden word game",
      "word puzzle",
      "themed word game",
      "free browser game",
      "Oolo Games"
    ],
    howTo: [
      "Each outlined region holds one word that fits the level's theme.",
      "Press the circled first letter of a region and drag to trace the word, moving up, down, left or right.",
      "The word must pass through every square of its region exactly once.",
      "Drag back to erase letters. A wrong word shakes and clears so you can try another route.",
      "On Expert levels the first letters are not circled: work out where each word begins.",
      "Solve quickly for up to three stars. Using a hint gives one star for that run."
    ],
    faq: [
      {
        q: "Is Wordwind free?",
        a: "Yes. Wordwind is free to play in your browser on oolo.live, with no download and no sign-up."
      },
      {
        q: "How many levels does Wordwind have?",
        a: "There are 20 themed levels in four groups: Easy, Medium, Hard and Expert, from 4×4 up to 7×7 grids. Each level unlocks the next."
      },
      {
        q: "What are the Wordwind themes?",
        a: "Each level has its own theme, such as fruit, animals, weather, space, music, gems and camping. Every word in a level fits its theme."
      },
      {
        q: "Does Wordwind save my progress?",
        a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
      },
      {
        q: "Can I play Wordwind on my phone?",
        a: "Yes. It works on phones, tablets and computers with touch or mouse."
      }
    ],
    share: {
      alt: "Wordwind: word path puzzle game",
      title: "Wordwind",
      subtitle: "Trace hidden themed words through every square. 20 levels.",
      badge: "Free puzzle game"
    }
  }
};
