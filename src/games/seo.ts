/**
 * Long-form, crawlable content shown under each game (and mirrored in its structured data).
 * Keep it factual: describe only what the game really does. Every game in the registry should have an entry.
 */
export interface GameSeo {
  /** What kind of game this is, in a few words, e.g. "logic puzzle". Used in headings and structured data. */
  kind: string;
  /** Two or three short paragraphs that go beyond the meta description. */
  intro: string[];
  features: string[];
  tips: string[];
  /** Extra questions, added after the page's own FAQ. */
  faq: { q: string; a: string }[];
}

export const GAME_SEO: Record<string, GameSeo> = {
  "2048": {
    kind: "number puzzle",
    intro: [
      "2048 is a sliding number puzzle on a 4 by 4 board. One swipe moves every tile at once, and two tiles with the same number join into one worth double. The goal is to build a single 2048 tile out of the 2s and 4s that keep arriving before the board fills up.",
      "This version is a climb. You start on the sea floor, and each new highest tile lifts the scene one stop higher: past the reef to the surface, over an island and mountain tops, through the clouds and by the moon, until 2048 takes you to the sun. Prefer it plain? The Look button switches to a calm classic board. Every merge sends a ripple through the tiles around it, and each number has its own note on a five-note scale, so a run of merges sounds like a small tune.",
    ],
    features: [
      "Swipe, drag, arrow key and WASD controls that never make you wait for an animation",
      "Two looks to switch between at any time: the climb, with a picture on every tile, or the classic board",
      "Merges that ripple across the board, stronger for bigger tiles",
      "Soft mallet notes that climb with the numbers, with a mute button",
      "Three undos per game",
      "Keep playing after 2048, with new dark tiles from 4096 up",
      "The board is saved, so you can leave and carry on later",
      "Light and dark themes in the classic look",
    ],
    tips: [
      "Pick one corner for your biggest tile and keep it there for the whole game.",
      "Use mostly two directions, such as down and left, and a third only when you have to.",
      "Keep the row with your biggest tile full, so it cannot slide away from its corner.",
      "Line tiles up in falling order next to the biggest one. Then one merge often sets off the next.",
      "Save your undos for the moment a new tile lands in the one square you needed.",
    ],
    faq: [
      { q: "How is the score counted in 2048?", a: "Each merge adds the number on the new tile. Joining two 64s gives you 128 points. Moves without a merge add nothing." },
      { q: "What is the chance of getting a 4?", a: "Each new tile is a 2 nine times out of ten and a 4 the rest of the time. It lands on a random empty square." },
    ],
  },
  "last-card": {
    kind: "card game",
    intro: [
      "Last Card is the well-known card game of matching colours and numbers, played against three or four bots. Everyone starts with seven cards. On your turn you play one that matches the card on the pile by colour, number or symbol, or draw one. The first player with an empty hand wins the round.",
      "The table shows you what matters. It takes on the colour in play, a light points at whoever's turn it is and the arrows show which way play goes. Cards you can play stand up out of your hand. Every colour also has its own shape, so you can play without telling red from green.",
    ],
    features: [
      "Tables of four or five: you and three or four bots",
      "Easy, Normal and Hard bots, which see only what a player at the table would see",
      "Skip, Reverse, +2, Wild and Wild +4 cards in a full deck of 108",
      "Stacking for +2 and +4 cards, which you can switch off",
      "Two optional hand swap rules: a 7 swaps your hand with a player you choose, and a 0 passes every hand round the table",
      "A last card call, with a penalty for anyone caught forgetting it, bots included",
      "A Fast button that halves the waiting",
      "Touch, mouse and keyboard controls",
      "The round is saved, so you can leave and carry on later",
    ],
    tips: [
      "Keep a wild card for the end. It fits on anything, so it can be the card that wins.",
      "With two cards left, tap Last card! before you play. Then nobody can catch you.",
      "Look at the arrows before you play a Reverse. It may hand the turn to someone with one card.",
      "When you choose a colour, the small numbers show how many cards of it you hold.",
      "Remember who had to draw on which colour. Playing that colour again often costs them another card.",
    ],
    faq: [
      { q: "Is Last Card the same as UNO?", a: "It belongs to the same family of games as UNO and Crazy Eights and plays much the same way. Last Card has its own cards and look, and it is not made by or connected with the makers of UNO." },
      { q: "How does stacking work?", a: "When someone plays a +2, you may answer with your own +2 or a +4, and the next player faces the total. On a +4 only another +4 works. Whoever cannot add to it takes all the cards and misses their turn. You can switch stacking off when you start a new game." },
      { q: "Can I play with the 7-0 rule?", a: "Yes. Both halves are switches in the New game window, and both start switched off. With 7 swaps hands on, whoever plays a 7 must swap all their cards with a player they choose. With 0 rotates hands on, a 0 passes every hand to the next player in the direction of play. If a 7 or a 0 is your last card, you simply win." },
      { q: "What happens when the deck runs out?", a: "The pile is shuffled and becomes the new deck. Only its top card stays." },
    ],
  },
  carrom: {
    kind: "flicking board game for two to four players",
    intro: [
      "Carrom is played on a square wooden board with a pocket in every corner. You flick a heavy disc, the striker, from your base line to knock your nine coins into the pockets. One coin is special: the red queen in the middle has to be pocketed and covered with one of your own coins before anyone can win the board.",
      "Here you can play alone against one, two or three computer players, or with up to four people who pass one phone, tablet or laptop round, or mix the two. The board turns to whoever plays. Coins slide, spin and knock into each other the way wooden discs do on a powdered board, and every knock is heard where it happens and as hard as it was.",
    ],
    features: [
      "Two to four players: people, bots or both at one board, and pairs when four play",
      "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play, shot by shot",
      "Classic Carrom with white, black and the queen, or a game for points where every coin counts",
      "Physics with friction, spin and hits off the frame, and an aim line up to the first coin",
      "Eight strikers to earn and three boards to choose from",
      "Up to three stars on each bot level: win, cover the queen, and win by a good margin",
      "Touch, mouse and keyboard controls, light and dark mode",
      "The board is saved after every stroke, so you can leave and carry on later",
    ],
    tips: [
      "Use the rail under the board to place the striker first. A better place beats a better angle.",
      "Pull only as far as you need. Soft strokes drop into the pocket, hard ones bounce off the frame.",
      "Pocket the queen when you have an easy coin ready to cover it.",
      "Coins behind your base line can't be hit straight. Bounce the striker off the far side of the frame.",
      "Watch where the striker goes after the hit. If it follows the coin into the pocket, you lose the turn and a coin.",
    ],
    faq: [
      { q: "Who goes first?", a: "You break in your first game, and the start moves on to the next player in every new game. In a classic game whoever breaks plays white." },
      { q: "What does covering the queen mean?", a: "After you pocket the queen, you have to pocket one of your own coins with the same stroke or the next one. If you don't, the queen goes back to the middle." },
      { q: "What happens when the striker falls into a pocket?", a: "You lose the turn, the coins you pocketed with that stroke come back, and one more of yours goes back on the board. In a game for points it costs ten points." },
    ],
  },
  "business-tycoon": {
    kind: "Indian property board game for two to four players",
    intro: [
      "Business Tycoon is a board game about buying and building in India. You roll two dice round a board of 36 squares, with 20 cities in seven regions, from Patna, Lucknow and Varanasi to Delhi and Mumbai. Buy the cities you land on, collect rent from everyone who stops there, and put up houses and hotels once a whole region is yours.",
      "You can play alone against one, two or three computer players, with up to four people on one phone, tablet or laptop, or mix the two. Every city has its own landmark, from the Hawa Mahal in Jaipur to the Howrah Bridge in Kolkata, and you move round as a rickshaw, an elephant, a taxi or a diya. Railways, roadways, airways and shipping are for sale too.",
    ],
    features: [
      "Two to four players: people, bots or both at one board",
      "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play",
      "20 Indian cities in seven regions, four transport lines and two utilities",
      "Auctions for every city that a player leaves, and trades with any mix of cities and money",
      "Bots that make offers of their own and name their price when yours is too low",
      "Kismat and Khazana cards, a police raid, income tax, a club house and a rest house",
      "Quick games of 15 rounds, normal ones of 30, or full games until one player is left",
      "Up to three stars on each bot level: win, build a hotel, and be worth twice as much as the next player",
      "Light and dark mode, and a game that is saved after every move",
    ],
    tips: [
      "Buy early, even single cities. They stop others from completing a region and help you trade.",
      "Press a square on the board to see its rents, its owner and what a house costs.",
      "Get to three houses before you save for a hotel. That is where rent grows most.",
      "In the late game, jail can be the safest square on the board. Roll for a double and stay off other people's hotels.",
      "Don't let a city go to auction when a rival needs it for a region, unless you can outbid them.",
    ],
    faq: [
      { q: "What happens when I don't buy a city?", a: "It goes to auction. Everyone can bid, you too, and the highest bidder gets it." },
      { q: "How do loans work?", a: "You get half the price of a city from the bank, and the city earns no rent until you pay back 55% of its price. You can only take a loan when the region has no houses." },
      { q: "How do I get out of jail?", a: "Pay ₹500, use a bail card, or roll a double. After the third try without a double you pay the fine and move on." },
      { q: "Who wins when the rounds run out?", a: "The player who is worth most: cash, cities and buildings together. Buildings count for what they cost, and a city on loan counts for half its price." },
    ],
  },
  deedhaven: {
    kind: "property trading board game for two to four players",
    intro: [
      "Deedhaven is a board game about a small harbour town and the people who would like to own it. You sail round 28 little islands joined by a pier, with 18 plots in six districts, from Old Nets to Pearl Shore, and three ferries. Buy plots, build houses on them floor by floor, and collect rent from everyone who stops there.",
      "Luck has less of a say than you might expect. Wind tokens let you go one square further or less far than you rolled, every plot that a player leaves goes to an auction with one secret bid each, and whoever reaches Lantern Square decides which district earns half as much again. You play as an otter, a crab, a puffin or a frog, each in its own boat.",
    ],
    features: [
      "Two to four players: people, bots or both at one board",
      "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play",
      "18 plots in six districts, three ferries, and houses that grow up to four floors on the board",
      "Wind tokens to choose between three squares after a roll",
      "Auctions with sealed bids, and trades with any mix of plots and money",
      "Lanterns that raise the rents of one district, a fog bank, and 18 messages in bottles",
      "Quick games of 12 rounds, normal ones of 24, or full games until one player is left",
      "Five colour themes, each in light and dark: Lagoon, Ember, Meadow, Midnight and Sherbet",
      "Up to three stars on each bot level, and a game that is saved after every move",
    ],
    tips: [
      "Collect pairs. Two plots of a district let you build two floors on each, without waiting for the third.",
      "Look at all three squares before you spend a wind token. The best use is often to miss a tall house.",
      "Press a square on the board to see its rents, its owner and what a floor costs.",
      "Keep one plot of a district that a rival wants. It holds them at two floors, and it is worth a lot in a trade.",
      "Rents rise from round 15 on, so keep more money back later in a game than at the start.",
    ],
    faq: [
      { q: "How do auctions work?", a: "Everyone writes down one bid, and nobody sees the others. The highest bid wins the plot and pays what it says. If two bids are equal, the player who comes first after the one who left the plot gets it." },
      { q: "What are wind tokens for?", a: "After a roll, a token takes you one square more or one square less. It also gets you out of the fog. You start with two, can hold three, and get new ones for doubles and at the Breakwater." },
      { q: "How do I get out of the fog?", a: "Roll 8 or more, spend a wind token, or pay a pilot 60 clams. After two tries without luck the fog lifts by itself." },
      { q: "Who wins when the rounds run out?", a: "The player who is worth most: money, plots and floors together. Floors count for what they cost, and a pawned plot counts for half its price." },
    ],
  },
  "moon-market": {
    kind: "property card game for one player against one to three bots",
    intro: [
      "Moon Market is a card game about a bazaar that opens only at night. Eight lanes of stalls wait for an owner, from the two steps of Kettle Steps to the four pots of Noodle Bend, and the first player with three full lanes wins. A turn takes seconds: draw two cards, play up to three, pass on. A game takes about ten minutes.",
      "There is no board and no dice, only a deck of 102 cards and three rivals with sticky paws. Every card can do more than one thing. A Rush Hour can bring in fees from everybody or go into your till as money, a Shared Stall can stand in two lanes, and a Moonlight Flit takes a whole lane that somebody thought was safe.",
    ],
    features: [
      "One to three bots, and two lengths: first to two or first to three full lanes",
      "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play",
      "102 cards with their own drawings: 23 stalls, shared stalls, wagons, coins and 13 kinds of action",
      "A moon that grows round by round: when it is full, everybody draws more and lane fees go up",
      "Night Guards who send thieves home, and a Shoo! that can be answered with another Shoo!",
      "Drag a card onto a lane or into the till, or tap it to see all that it can do",
      "Up to three stars on each bot level, and a game that is saved after every card",
    ],
    tips: [
      "Keep small coins in the till. Nobody gives change, so paying two with a five costs you three.",
      "Lanes of two fill fastest, but everybody wants them. Noodle Bend takes four stalls and pays seven.",
      "Press a rival to see everything on their side before you choose whom to charge.",
      "Use shared stalls where they help now. Moving them later is free on your turn.",
      "When the moon is half full, think ahead: a Rush Hour one round later brings two moons more from everyone.",
    ],
    faq: [
      { q: "What happens if I can't pay a fee?", a: "You pay with what is on your side of the table: coins and cards in the till, then stalls, lights and guards if you have to. You never pay from your hand. If you have nothing on the table, you pay nothing." },
      { q: "Are full lanes safe?", a: "From Sneak and Odd Swap, yes. Only a Moonlight Flit takes a full lane, and you can stop it with a Shoo! or a Night Guard. You can also lose stalls when you have to pay and your till is too small." },
      { q: "What does the moon do?", a: "It grows one step each round: new, crescent, half, full. Under the full moon everybody draws one card more and the fee of every lane is two moons higher. Then it starts again." },
      { q: "How do stars work?", a: "You get one star for winning, one if you took 15 moons or more in fees, and one if every rival is still at least two full lanes short. Each bot level keeps its best result." },
    ],
  },
  ludo: {
    kind: "board game for one to four players",
    intro: [
      "Ludo is the board game of four colours, four tokens each and one die. A six brings a token out of your yard. It then runs once round the board and up its own coloured column to the middle. Land on someone else's token and it has to start again from its yard. The first player with all four tokens home wins.",
      "Here you can play alone against one, two or three computer players, or with up to four people who pass one phone, tablet or laptop round. You can also mix the two and let bots fill the empty seats. The die moves to whoever's turn it is, and every token carries a heart, a clover, a sun or a diamond, so you can tell the players apart without seeing the colours.",
    ],
    features: [
      "Two to four players: people, bots or both at one board",
      "Easy, Normal and Hard bots that play in clearly different ways",
      "One fair die for everyone. The result shows how many sixes each player rolled",
      "Classic game with four tokens home, or a quick game with two",
      "A star for every bot you finish ahead of, up to three on each level",
      "A Fast button that nearly halves the waiting",
      "Touch, mouse and keyboard controls, light and dark mode",
      "The game is saved after every roll, so you can leave and carry on later",
    ],
    tips: [
      "Bring a new token out with a six while you have few on the board.",
      "Count the squares behind your token. Up to six squares away, one roll is enough to capture it.",
      "Stop on a star when you can. Nobody is captured there.",
      "Don't hurry one token home alone. With two or three on the way you can use more rolls.",
      "Capture the token that has come furthest. It costs its owner the most.",
    ],
    faq: [
      { q: "Do the bots get better rolls than I do?", a: "No. Every roll comes from the same random source, for people and for bots, and each number comes up one time in six. Bots can't see the next roll either. The harder ones only choose their tokens better." },
      { q: "What happens when I roll three sixes in a row?", a: "The third six is lost and the turn passes to the next player. What you did with the first two sixes stays." },
      { q: "Can two tokens block a square?", a: "No. Any number of tokens can pass or share a square. On a square without a star, landing on another colour sends all of its tokens there back to the yard." },
    ],
  },
  "kettle-corps": {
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
  },
  "hill-hopper": {
    kind: "physics-based hill climb driving game",
    intro: [
      "Hill Hopper is a side-view driving game about balance. Biscuit, a dog in a leather cap, sits at the wheel, and you have two pedals: gas and brake. The car leans, squats and bounces on its springs, so every hill asks how much speed is enough and how much will tip you over. A run ends when the tank is empty or Biscuit's head touches the ground.",
      "You start with a jeep in Clover Valley. Coins from the road, from stunts and from every 250 metres open three more scenes and three more vehicles, and pay for upgrades. Each place drives differently: sand is a little loose in Copper Canyon, the wheels spin on the ice of Frostbite Pass, and on the moon a jump can last three seconds.",
    ],
    features: [
      "Four scenes: Clover Valley, Copper Canyon, Frostbite Pass and the low-gravity Quiet Crater",
      "Four vehicles that handle differently: a jeep, a dirt bike, a monster truck and a racer",
      "Engine, suspension, tyre and fuel tank upgrades, eight levels each",
      "Free suspension set-up: ride height and spring stiffness, shown live on the parked car",
      "Coins for flips, wheelies, long jumps and distance, and gems for new paint",
      "A photo of how each run ended",
      "Two pedals on phones, arrow keys or A and D on a computer",
    ],
    tips: [
      "Let go of the gas when the nose rises, before the car tips.",
      "In the air, gas lifts the nose and the brake drops it.",
      "Stuck on a steep hill? Roll back and take a run-up.",
      "On ice, press the gas in short bursts so the wheels can grip.",
      "Softer springs soak up landings, stiffer ones keep you steady at speed.",
    ],
    faq: [
      { q: "How do I earn coins faster?", a: "Drive further, because coins are worth more the further you get and in the later scenes. A backflip or front flip pays 250, and long jumps, wheelies and every 250 metres pay a bonus too." },
      { q: "Are the hills the same in every run?", a: "Yes. Each scene has its own fixed road, so you can learn where the steep parts and the fuel cans are." },
      { q: "What do the suspension settings change?", a: "Ride height lifts or lowers the body over its wheels, and stiffness changes how far the springs give. Both are free and you can change them between runs." },
      { q: "Which vehicle is best?", a: "There is no single answer. The truck climbs almost anything but turns slowly in the air, the bike flips easily, and the racer is the fastest but low over the crests." },
    ],
  },
  ninefold: {
    kind: "Sudoku puzzle game",
    intro: [
      "Ninefold is Sudoku with a journey around it. The rules are the classic ones: fill the 9x9 grid so that each row, column and 3x3 box has every number from 1 to 9. The 60 puzzles are spread over six worlds, each with its own colours, and each world asks for a little more than the last.",
      "Daybreak gives you about 40 numbers to start from, Aurora about 25. The first two worlds can be solved by looking for the only place or the only number that fits. From Lagoon on it helps to write notes, and the last two worlds call for advanced Sudoku techniques such as the X-wing.",
    ],
    features: [
      "60 puzzles in six worlds, from Beginner to Master, each with one solution",
      "Pencil notes that tidy themselves when you place a number",
      "Hints that explain the step in plain words",
      "Wrong numbers are marked at once, and you can undo your moves",
      "A timer, a best time and up to three stars per level",
      "Keyboard control, with Shift for notes",
      "Light and dark themes",
    ],
    tips: [
      "Start with the number that appears most often. The pad shows how many of each are left.",
      "Look for rows, columns and boxes with only one or two empty cells.",
      "Choose a placed number to light up every other one like it, then look for boxes that still need it.",
      "When two cells in a box have the same two notes and no others, those numbers are locked there. Remove them from the rest of the box.",
      "Don't guess. There is always a logical next step, and a wrong number costs a star.",
    ],
    faq: [
      { q: "What are the keyboard shortcuts?", a: "Use the arrow keys to move, 1 to 9 to place a number and Shift with a number for a note. N switches notes on or off, Z is undo, H is a hint and P is pause." },
      { q: "Do I have to play the levels in order?", a: "Within a world, yes. The next world opens as soon as you have solved three levels in the one before." },
    ],
  },
  wordgrove: {
    kind: "crossword tile word game with levels and word bots",
    intro: [
      "Wordgrove is a word game on a green board of 15 by 15 squares. You hold seven letter tiles on a wooden rack and lay them in a line to make words that cross the words already there. Each letter has a value, and coloured squares double or triple a letter or a whole word. Use all seven tiles at once for 40 points more.",
      "There are 100 levels in four tiers, Easy, Medium, Hard and Elite. Some ask for a score within a few turns, some for one long word, and some are duels against a grove bot, with a boss duel at the end of each tier. Quick match is a full game against a bot on any of the four levels.",
    ],
    features: [
      "100 levels from Easy to Elite, with up to three stars each",
      "Score targets, long-word challenges and duels against grove bots",
      "Quick matches against four bots, from gentle to the best play every turn",
      "Double and triple letter and word squares on a 15 by 15 board",
      "Drag or tap tiles, shuffle, recall, swap and ask for a hint",
      "A live score preview that checks every word before you play",
      "A tile tracker that shows which letters are still in the bag",
    ],
    tips: [
      "Look for the coloured squares first. A word that crosses two of them can score far more.",
      "Play heavy letters such as Q, Z, X and J on a double or triple letter square.",
      "Two-letter words let you lay a word alongside another and score every pair.",
      "Keep a good mix of vowels and consonants on your rack, and swap a bad rack early.",
      "Hold on to S and the wild tiles for a big play or all seven tiles at once.",
    ],
    faq: [
      { q: "Which words count?", a: "Words from the built-in English word list. Names, abbreviations and words with hyphens do not count." },
      { q: "How are stars earned?", a: "Each level shows its goals before you start. Meet the first to win one star, and beat the higher marks for two and three." },
      { q: "Can I replay a level?", a: "Yes. Every level you have reached stays open, so you can go back for more stars." },
      { q: "How strong are the bots?", a: "The Easy bot knows fewer words and plays modest moves. The Elite bot knows every word and picks the best play each turn." },
    ],
  },
  guesswork: {
    kind: "five-letter word guessing game",
    intro: [
      "Guesswork hides one five-letter word and gives you six guesses to find it. Each guess has to be a real word. When you press Enter its tiles turn over: green for a letter in the right spot, gold for a letter that is in the word but somewhere else, and grey for a letter the word does not have. The on-screen keyboard keeps those colours, so every guess narrows the search.",
      "There are two ways to play. The daily word is the same for every player and changes at midnight, with a streak that counts the days in a row you solve it. Free play gives you a new word every round, as many as you like. The answers are 810 everyday English words, and more than 12,000 words are accepted as guesses.",
    ],
    features: [
      "A daily word, the same for everyone, with a day streak and a countdown to the next one",
      "Endless free play with a fresh word every round",
      "Hard mode, where every hint you find must be used",
      "Statistics for each mode: games played, win rate, streaks and a chart of guesses per win",
      "A result grid to share that shows your guesses without giving away the word",
      "High-contrast orange and blue colours",
      "Play by touch, by mouse or on your own keyboard, and hide the on-screen keyboard if you like",
      "Light and dark themes",
    ],
    tips: [
      "Open with a word that has three vowels or common letters, such as R, S, T, L and N.",
      "Your second guess can use five new letters, even if it cannot be the answer.",
      "Remember that letters can repeat. If few letters are left, try a double.",
      "Gold tells you where a letter is not. Move it to a spot it has not tried yet.",
    ],
    faq: [
      { q: "How many words can be the answer?", a: "810 common English words. More than 12,000 words are accepted as guesses, so you can use rarer words to test letters." },
      { q: "Can I share my result?", a: "Yes. Share copies a grid of coloured squares, one row per guess, which shows how you got there without the letters." },
    ],
  },
  hangman: {
    kind: "word guessing game",
    intro: [
      "Hangman is the word game many people know from the back of a school notebook. One word is hidden behind blanks, you guess letters, and every wrong one adds a line to the drawing. Find the word before the figure is complete.",
      "This version has 1,000 words in 35 categories, from animals, fruit and jobs to space, countries and feelings. Easy has short everyday words of three or four letters, Medium has five or six, and Hard starts at seven. Every word comes with a one-word hint, and after each round you read what it means, so you learn new words as you play. The first level of each difficulty is open from the start. The figure looks more worried with every mistake, and jumps for joy when you save it.",
    ],
    features: [
      "1,000 word levels: 334 Easy, 333 Medium and 333 Hard",
      "35 categories, shown before your first guess",
      "An endless word generator with a best streak for each difficulty",
      "A one-word hint for every word",
      "The meaning of the word after every round",
      "A button that shows one letter for the price of a try",
      "Up to three stars per level",
      "Play by touch, by mouse or on your own keyboard",
      "Light and dark themes",
    ],
    tips: [
      "Start with the vowels, E and A first.",
      "After the vowels, try R, T, N, S and L before rare letters such as J, Q, X or Z.",
      "Use the category. In Countries, an ending such as IA or LAND is likely.",
      "Use Show letter early, while you can spare the try. With one try left it is switched off.",
    ],
    faq: [
      { q: "What makes a word hard?", a: "Mostly its length and how common it is. Easy has short everyday words, while Hard has long ones and more that may be new to you. Within a difficulty, words with rare letters tend to come later." },
      { q: "Can I play with a keyboard?", a: "Yes. Type letters to guess them, press ? to show a letter and Escape to go back." },
    ],
  },
  "marble-mosaic": {
    kind: "roll-and-paint puzzle",
    intro: [
      "In Marble Mosaic you push a glass marble and it only stops at a wall. Every tile it rolls over takes on colour, and a level is done when no pale tile is left. The colours form a pattern that is different in every world.",
      "The boards start small and grow into mazes with side rooms and crossings. You can wander until everything is painted, or look for the shortest way: every level shows the fewest moves it can be done in.",
    ],
    features: [
      "60 levels in six worlds, each with its own colours and pattern",
      "A move goal on every level that is the true minimum",
      "Unlimited undo and hints",
      "A warning when the board can no longer be finished",
      "Swipe, arrow keys or WASD",
      "Sounds that climb up the scale as the board fills",
    ],
    tips: [
      "Look at the dead ends first. The marble has to go into each of them, so plan the way out too.",
      "Before you roll, find the wall that will stop you. Your stopping points matter more than the path.",
      "Rolling back over painted tiles is fine. It costs a move but sometimes sets up the next one.",
      "If you miss the goal by a move or two, try starting in another direction.",
    ],
    faq: [
      { q: "How are the stars counted?", a: "Reaching the goal earns three stars. A few moves more earns two, and finishing in any number of moves earns one." },
      { q: "What are the keyboard shortcuts?", a: "Arrow keys or WASD roll the marble. Z is undo, R restarts and H shows a hint." },
    ],
  },
  "beasts-vs-aliens": {
    kind: "farm lane defense game",
    intro: [
      "Beasts vs Aliens is a lane defense game. A five-lane field lies between a red barn and a wood full of space aliens, and the aliens walk, hop, fly and teleport towards the barn door. You stop them with farm animals: plant one on a tile and it gets to work, laying eggs, firing quills, spitting, buzzing, butting or simply standing in the way.",
      "There are thirteen animals and fourteen kinds of alien. Each level brings in a new animal and new aliens, so the field keeps asking for a different mix. Domeheads wear glass helmets, Shieldbearers block straight shots, Cloakers hide until a Glowbug lights them up, Saucers fly over everything but owls and bees, and Gobblers swallow animals whole.",
    ],
    features: [
      "Ten levels on a sunny farm, a night farm and a stormy moor",
      "Thirteen animals: hen, cow, porcupine, snowy owl, llama, beehive, tortoise, bear, skunk, mole, rooster, goat and glowbug",
      "Fourteen aliens, from the shaggy Blorp to the Mothership boss",
      "Choose up to eight animals before every level",
      "Rocks, mud, craters, lightning and fog change each field",
      "A hay roller in every lane as a last line of defence",
      "Up to three stars per level, and progress saved to your account when you sign in",
    ],
    tips: [
      "Plant hens first. Energy early pays for everything later.",
      "Put walls like the tortoise in front of your shooters, not behind them.",
      "Llama spit sails over shields. Porcupine quills do not.",
      "At night no eggs fall, so bring a cow and a few hens.",
      "One glowbug reveals Cloakers in its own lane and the lanes next to it.",
      "Keep an owl or a beehive ready for Saucers.",
    ],
    faq: [
      { q: "What does the hay roller do?", a: "Each lane has one. The first alien to reach the left edge of a lane sets it rolling, and it flattens every alien in that lane. It only works once per level." },
      { q: "Which animals hit flying aliens?", a: "Only the snowy owl and the beehive's bees. Everything else shoots under a Saucer." },
    ],
  },
  "snakes-and-ladders": {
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
  },
  "corner-pocket": {
    kind: "pool game for two to four players",
    intro: [
      "Corner Pocket is a pool table in your browser. The balls slide, roll, spin and knock into each other as they do on a real table, and every click, thud and drop is in the right place. Line up the shot, pull the cue back, let go, and the ball you potted rolls into the tray beside the table.",
      "There are three games. 8 Ball is solids against stripes, for two players or two teams of two. 9 Ball is quicker: hit the lowest ball first and pot the 9, with two, three or four players. Cutthroat is for three, and everybody protects their own five balls. Any seat can be a person or a computer player.",
    ],
    features: [
      "8 Ball, 9 Ball and Cutthroat, for two, three or four players",
      "Ball physics with follow, draw and side spin, cushions that react to spin, and balls that throw each other",
      "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how well you play",
      "An aim line you can set to long, short or off, and a wheel for fine aim",
      "Five cloth colours, and a slow-motion close-up when the last ball drops",
      "Plays sideways on phones, with touch, mouse and keyboard controls",
      "The game is saved after every turn, so you can leave and carry on later",
    ],
    tips: [
      "Aim the thin ring, not the cue ball. It shows where the cue ball will be when it hits.",
      "Pull back less. Most shots need under half of the power.",
      "Hit low to bring the cue ball back when it would follow a ball into the pocket.",
      "With the ball in hand, put the cue ball close to your target and almost straight behind it.",
      "When you can't pot anything, hit one of your balls softly to a cushion and leave the cue ball behind another ball.",
    ],
    faq: [
      { q: "What counts as a foul?", a: "Potting the cue ball, hitting no ball, hitting the wrong ball first, or a shot after which no ball reaches a cushion or a pocket. The next player may then put the cue ball anywhere on the table." },
      { q: "What happens when the 8 ball goes in on the break?", a: "It comes back to its spot and the player carries on. Later in the game, potting the 8 too early loses." },
      { q: "How are the stars counted?", a: "When you play alone against bots, a win is worth one star. You get another for making no more than one foul, and a third for potting a ball with at least half of your shots." },
    ],
  },
  skyfin: {
    kind: "one-tap arcade game",
    intro: [
      "Skyfin is a flying game with a single control. A small round fish swims through the open sky, and each tap gives it one stroke upwards. Floating rock spires come towards you in pairs, and you have to pass through the gap between them.",
      "A run starts gently, with wide gaps near the middle. Then the gaps get smaller and come faster, and some spires begin to drift up and down. Every 15 points the light changes, from day to dusk to a night with stars and northern lights, and on to the next morning.",
    ],
    features: [
      "One button: tap, click, Space, W or the up arrow",
      "Four medals at 10, 25, 50 and 100 points",
      "Five fish, four of them unlocked by your best score",
      "A sky that moves through day, dusk, night and dawn",
      "Pause at any time, with a countdown before you fly on",
      "Sound effects with a mute button",
    ],
    tips: [
      "Tap in a steady rhythm instead of in bursts.",
      "Aim a little below the middle of the gap, because the next tap takes you up.",
      "Look at the next gap, not at the fish.",
      "When the next gap is lower, just wait. Falling is quicker than it looks.",
      "In front of a moving spire, watch which way it goes before you line up.",
    ],
    faq: [
      { q: "Are the spires the same in every run?", a: "No. Each run is different, but a gap is never out of reach of the one before it." },
      { q: "What happens when I switch tabs?", a: "The game pauses by itself. When you come back, press Resume and a short countdown starts." },
    ],
  },
  "hedgerow-run": {
    kind: "endless lane runner",
    intro: [
      "Hedgerow Run sends a hare down a country lane between two hedgerows, and the lane never ends. There are three lanes. Swipe or press the arrow keys to move between them, jump the low things, roll under the high ones and step aside from the things you can't get over. The longer you run, the faster the lane comes at you.",
      "The lane changes as the day goes on. Clover Lane is a green spring morning, Golden Fields is an amber afternoon among autumn trees, and Firefly Hollow is a dusk of lanterns, stars and fireflies. Hay carts wait along the way with ramps up to their tops, geese wander from lane to lane, and runaway bales and tractors come the other way.",
    ],
    features: [
      "Three lanes, with swipe controls on phones and arrow keys or WASD on a keyboard",
      "Hay bales, hurdles, bunting, hay carts with ramps, wandering geese, runaway bales and tractors",
      "Four power-ups: coin magnet, spring boots, double coins and a shield",
      "Missions in sets of three that raise your score multiplier up to x30",
      "A shop with four runners, seven scarves and power-up upgrades",
      "Three stretches of lane, from morning to golden afternoon to a firefly dusk",
      "Music and sound effects, each with its own switch",
      "Progress saved to your account when you sign in",
    ],
    tips: [
      "Watch the lane two obstacles ahead, not the one in front of you.",
      "Ramps are the safe way past a row of carts: run along the tops and collect the coins up there.",
      "A red sign means something is coming the other way. Move early.",
      "Jumping into the bunting hurts. Roll under it instead.",
      "Down in mid-air drops you to the ground at once, which is handy before a bar.",
      "Finish your missions: the multiplier counts on every metre you run.",
    ],
    faq: [
      { q: "What happens if I brush the side of a cart?", a: "The first bump knocks you back to your lane. A second bump within a few seconds ends the run." },
      { q: "How do I get onto the carts without a ramp?", a: "With spring boots. They let you jump high enough to land on a cart from the lane." },
    ],
  },
  "hop-and-crown": {
    kind: "checkers (draughts) game against the computer",
    intro: [
      "Hop & Crown is checkers, known as draughts in Britain, on the usual board of 8 by 8 squares with 12 pieces a side. Pieces step diagonally forward and capture by jumping. If you can jump, you must, and one jump can lead straight to the next. A piece that reaches the far row becomes a king and may also move backward. You win by taking every enemy piece or leaving the bot without a move.",
      "Five bots sit across the board. Pebble is gentle, Juno grabs what you leave open, Rook reads combinations and Vesper looks as far ahead as time allows. Echo adapts: it watches your moves and results and plays just above your level. Your game is saved after every move, so you can leave and come back.",
    ],
    features: [
      "Five bots: Easy, Medium, Hard, Elite and an Adaptive one that follows how well you play",
      "Two rule sets: classic kings that step one square, or flying kings that cross the board",
      "Six boards: Plum, Walnut, Lagoon, Midnight, Candy and Classic black and white",
      "Hints, undo, fast moves and sound, all of them optional",
      "A move book that lists every turn in standard square numbers",
      "Up to three stars for each bot, plus win streaks and statistics",
      "Tap or drag on phones, tablets and computers, in light and dark mode",
    ],
    tips: [
      "Check for jumps first. The bot must take what you offer, and so must you.",
      "Keep your back row in place early on. It stops enemy kings.",
      "Move pieces side by side, so nothing can land behind them.",
      "Ahead by a piece? Trade one for one whenever you can.",
      "Hunt with two kings together. One king alone rarely catches another.",
    ],
    faq: [
      { q: "What are flying kings?", a: "A rule used in many countries. A flying king moves any distance along a free diagonal and can capture from afar. In this rule set ordinary pieces may also capture backward." },
      { q: "When is a game a draw?", a: "When the same position comes up three times, or after 40 moves by each side with no capture and no ordinary piece moved." },
      { q: "How do I earn stars?", a: "One star for your first win against a bot, two for three wins and all three for ten wins." },
      { q: "Do I have to take the most pieces?", a: "No. If several jumps are open, you choose any of them, but you must finish the one you start." },
    ],
  },
  "oak-and-ivory": {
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
  },
  "dots-and-boxes": {
    kind: "pencil-and-paper game for two to four players",
    intro: [
      "Dots and Boxes is the game of a grid of dots and a pencil. Players take turns drawing one line between two dots that are next to each other. Whoever draws the fourth side of a box takes it, and takes another turn. When every box is taken, the player with the most boxes wins.",
      "Here you can play alone against one, two or three computer players, or with up to four people who pass one phone, tablet or laptop round, or mix the two. The boxes you win show your colour and a symbol, a heart, a clover, a sun or a diamond, so you can tell the players apart without the colours.",
    ],
    features: [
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
      { q: "Who goes first?", a: "The first player is picked at random, and the start moves on to the next player in every new game." },
      { q: "What is a chain?", a: "A row of boxes that each have two sides drawn. When somebody draws a line in a chain, the next player can close every box in it, one after another." },
      { q: "What happens when the boxes are tied?", a: "The game ends in a tie. Against bots you then get two stars instead of three." },
    ],
  },
  "crater-duel": {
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
  },
  sunpane: {
    kind: "endless block puzzle",
    intro: [
      "Sunpane is an endless block puzzle with glossy blocks and a sky that changes as you play. You get three pieces at a time and set them anywhere they fit on an 8 by 8 grid. A full row or column bursts into light and leaves room for the next pieces.",
      "Nothing hurries you, but every piece matters. Early hands are dealt kindly, so there is always an order that fits all three. As the skies go by, larger and more awkward pieces turn up and the help fades, which makes each new sky harder to reach.",
    ],
    features: [
      "Endless play with one goal: your best score",
      "Streaks that multiply your points up to ten times",
      "Seven painted skies, from first light to the northern lights",
      "Two looks to switch between: glossy blocks, or stained glass that bursts into shards",
      "Glass chimes that climb as your streak grows, over quiet music you can switch off",
      "A preview of every line a piece would fill, before you let go",
      "Seven colours, with symbols you can switch on so colour is never the only clue",
      "Touch, mouse and keyboard controls, with your run saved",
    ],
    tips: [
      "Look at all three pieces before you set the first one, and plan the order.",
      "Keep room for a 3 by 3 block. It is the piece that ends most runs.",
      "Avoid single empty squares. They are hard to fill and spoil both a row and a column.",
      "With a streak alive, spread your full lines out: one every second or third piece keeps the multiplier growing.",
      "Save a Reglaze for when nothing fits. You can hold up to three.",
    ],
    faq: [
      { q: "How is the score counted in Sunpane?", a: "Each block you set is worth 1 point. One line is worth 10, two at once 30, three 60 and four 100, all multiplied by your streak. A line of a single colour adds 50 before the multiplier, and emptying the whole board adds 300." },
      { q: "How does the streak work?", a: "Every piece that fills a line raises the streak by one. Three pieces in a row without a full line put it out." },
    ],
  },
  jigsaw: {
    kind: "picture jigsaw puzzle",
    intro: [
      "Jigsaw Puzzle turns 20 photos into classic jigsaws with interlocking pieces. There is a butterfly on a marigold, a toucan, a capybara, a fairytale castle, a harbour in Greece, an old library and more. Pick a picture, decide how many pieces you want, and drag them from the tray into place.",
      "The number of pieces sets the difficulty. Twelve large pieces take a minute or two and suit young children. With 300 small ones the same picture becomes a long, quiet project. Every picture can be played at all six sizes, and each new puzzle is cut and shuffled differently.",
    ],
    features: [
      "20 photos of animals, places, flowers and food, all open from the start",
      "Six levels of difficulty: 12, 24, 48, 108, 192 and 300 pieces",
      "Pieces that click into the picture, or join each other anywhere on the table and then move as one",
      "A faint guide picture under the board that you can switch off for more of a challenge",
      "An Edges button that shows only the border pieces, and hints that light up a piece and its place",
      "Zoom with two fingers, the mouse wheel or the buttons for the puzzles with small pieces",
      "Unfinished puzzles and best times saved in your browser",
      "Touch, mouse and keyboard controls",
    ],
    tips: [
      "Use Edges first and build the frame before anything else.",
      "Look at the picture for strong colours and lines, and start with the pieces that show them.",
      "Join loose pieces next to the picture when you don't know yet where they belong.",
      "Switch off Guide when a puzzle feels too easy.",
      "Zoom in for 192 and 300 pieces, above all on a phone.",
    ],
    faq: [
      { q: "How do the stars work in Jigsaw Puzzle?", a: "Each picture can earn three stars. Finishing it with 12 or 24 pieces earns one star, with 48 pieces two, and with 108 or more all three. Using hints or the guide doesn't cost stars." },
      { q: "Do pieces have to be turned?", a: "No. Every piece is already the right way up, so you only have to find its place." },
      { q: "Where do the photos come from?", a: "From Wikimedia Commons. All of them were released by their photographers for anyone to use (CC0). The photographer is named when you finish a puzzle." },
    ],
  },
  chess: {
    kind: "chess game against the computer",
    intro: [
      "Chess is the classic game for two, played here against seven computer opponents. Each has a name, a face and a rating, and each plays in a different way. Pip has only just learned the rules and forgets what is under attack. Otis is a solid club player. Octavia, at 2450, looks at half a million positions for every move.",
      "You decide how to play them: with White, Black or a random colour, on a clock from 1 to 15 minutes or with no clock at all. A win earns up to three stars and a score that rewards stronger bots, time left on your clock and short games. Your own rating goes up and down with your results.",
    ],
    features: [
      "Seven bots rated 400, 800, 1200, 1500, 1800, 2100 and 2450, all open from the start",
      "Six time settings: 1 min, 3 | 2, 5 min, 10 min, 15 | 10 and no clock",
      "A score, three stars and a fastest win to beat for every bot",
      "Game review with accuracy, marked mistakes, the better move and a graph of who was ahead",
      "Names of more than 100 openings as you play them",
      "Drag or tap to move, plan a move during the bot's turn, and draw arrows with the right mouse button",
      "Hints and undo when you are learning, at the price of points and stars",
      "Five board colours, sound you can switch off, and unfinished games saved in your browser",
    ],
    tips: [
      "Bring out knights and bishops before the queen, and castle in the first ten moves.",
      "Before you let go of a piece, check whether the bot can take it for free.",
      "When you are ahead, trade pieces. Fewer pieces make your advantage bigger.",
      "Plan your answer while the bot thinks. A move planned ahead costs almost no time.",
      "Look through a lost game with Review and find the first mistake, not the last one.",
    ],
    faq: [
      { q: "How do I get three stars against a bot?", a: "Win on any clock without using hints or undo. A win without a clock and without help earns two stars, and any win with help earns one." },
      { q: "Are the bot ratings exact?", a: "They are estimates. The bots are ordered by strength and were tuned in games against each other, but a rating on another site can differ by a few hundred points." },
      { q: "How is the score worked out?", a: "You get the bot's rating in points, plus extra for a faster clock, for time left, for winning in fewer than 60 moves and for playing without help. Every hint or undo takes 75 points off." },
    ],
  },
  "dig-drop": {
    kind: "physics puzzle",
    intro: [
      "Dig & Drop is a sand-digging puzzle where gravity does the work. Each level starts with coloured balls resting in a bank of sand and matching jars waiting below. Your finger is the shovel: carve a tunnel and the balls roll, bounce and drop along the path you leave behind.",
      "The challenge is routing. Two colours often share the same slope, so a careless tunnel can send a red ball into the blue jar. Good runs use short, clean tunnels that split the colours apart at just the right moment.",
    ],
    features: [
      "50 hand-made levels, from very easy warm-ups to master puzzles",
      "Real ball physics: balls roll, bounce and pile up in the tunnels you dig",
      "Up to three stars per level for digging as little sand as possible",
      "Hint button that shows a path that works",
      "Plays with touch or mouse on phone, tablet and computer",
    ],
    tips: [
      "Look at where every ball will end up before you dig. The first cut often decides the whole level.",
      "Dig in short strokes. A small gap lets one ball through while the others wait.",
      "Use slopes rather than straight drops when you need a ball to travel sideways.",
      "For three stars, aim for the shortest tunnel that still works. Restart and try a tighter route once you know the solution.",
    ],
    faq: [
      { q: "What kind of game is Dig & Drop?", a: "It is a physics puzzle game, in the family of sand-digging and ball-sorting puzzles, where you dig tunnels so coloured balls roll into matching jars." },
      { q: "Is Dig & Drop good for kids?", a: "Yes. The early levels are simple enough for children, and there is no chat, no text input and no account." },
    ],
  },

  trail: {
    kind: "number path logic puzzle",
    intro: [
      "Trail is a one-line logic puzzle. Start on the 1 and draw a single path that visits every square of the grid exactly once, passing through 2, 3, 4 and onwards in order, and finishing on the highest number.",
      "It sounds simple, but the numbers and walls quickly force your hand. Corners, dead ends and narrow corridors each allow only a few ways in and out, and spotting those forced moves is the heart of the puzzle. Every level has exactly one solution.",
    ],
    features: [
      "20 levels in four groups: Easy, Medium, Hard and Expert",
      "Grids from 4×4 up to 8×8, with walls on harder boards",
      "Every puzzle checked by a solver to have exactly one answer",
      "Timer, hints and up to three stars per level",
      "Arrow-key controls on a computer, drag controls on touch screens",
    ],
    tips: [
      "Start with corners. A corner square has only two neighbours, so the path must go in one side and out the other.",
      "Count the squares between consecutive numbers. If 4 and 5 are far apart, the path between them has to wander.",
      "Walls create corridors. A square boxed in on three sides must be the end of a turn, so plan around it early.",
      "Don't leave single squares stranded. If a move cuts off a pocket the trail can't come back to, undo it.",
    ],
    faq: [
      { q: "What kind of puzzle is Trail?", a: "Trail is a number path puzzle, sometimes called a one-line or Hamiltonian path puzzle: you draw one line through every square while visiting the numbers in order." },
      { q: "Is Trail hard?", a: "The Easy levels take a minute or two. Expert levels on 8×8 grids with walls are a real logic test for puzzle fans." },
    ],
  },

  twofold: {
    kind: "number merge puzzle",
    intro: [
      "Twofold is a calm number puzzle about folding a board down to one tile. Drag a tile onto a neighbour that shows the same number and they merge into a single tile worth double. The square you dragged from is left empty, and tiles never slide to fill the gaps.",
      "Because nothing moves on its own, the order of your merges matters. Merge the wrong pair first and a lonely tile can end up stranded with no matching neighbour. Each level is a small planning problem that rewards thinking two or three moves ahead.",
    ],
    features: [
      "20 levels on boards from 3×3 to 6×5",
      "Every level can be solved, and Hint shows a winning next merge",
      "Undo and restart at any time",
      "Timer and up to three stars per level",
      "Drag or tap controls on phone, tablet and computer",
    ],
    tips: [
      "Look for tiles with only one possible partner and merge those first.",
      "Keep empty squares in mind: a gap can cut a tile off from the rest of the board.",
      "Work from the edges inward. Tiles in the middle have more neighbours, so they stay flexible for longer.",
      "Think about the final tile. Big tiles need to end up next to each other, so build them close together.",
    ],
    faq: [
      { q: "Is Twofold like 2048?", a: "Both games double numbers by merging matching tiles, but Twofold is a fixed puzzle with no random new tiles and no sliding. Each level has a set board that you must fold into one tile." },
      { q: "Is Twofold good for practising maths?", a: "It is a light way to practise doubling and powers of two, and mostly a planning puzzle." },
    ],
  },

  wordwind: {
    kind: "themed word puzzle",
    intro: [
      "Wordwind mixes a word search with a path puzzle. The grid is split into outlined regions, and each region hides one word from the level's theme. Trace the word letter by letter so it winds through every square of its region exactly once.",
      "Knowing the theme helps you guess the word, and the shape of the region helps you find the route. On Expert levels the starting letters are no longer circled, so you also have to work out where each word begins.",
    ],
    features: [
      "20 themed levels on grids from 4×4 to 7×7",
      "Every word follows its region's shape, moving up, down, left or right",
      "Expert levels with hidden starting letters",
      "Hints, a timer and up to three stars per level",
      "Plays with touch or mouse on any device",
    ],
    tips: [
      "Read the theme first, then count the squares in each region. That tells you the word's length.",
      "Find rare letters like Q, Z, X or J. They usually narrow the word down fast.",
      "Narrow parts of a region often force the path. Trace those sections in your head before you start.",
      "If a word shakes and clears, the letters were right but the route was wrong. Try entering the region from another side.",
    ],
    faq: [
      { q: "Is Wordwind good for vocabulary?", a: "Yes. Each level has a theme, so you practise spelling and recalling related words while you solve." },
      { q: "What language is Wordwind in?", a: "Wordwind is in English." },
    ],
  },

  parcel: {
    kind: "rectangle logic puzzle",
    intro: [
      "Parcel is a grid-dividing logic puzzle. Split the whole board into rectangles so that each rectangle holds exactly one clue. A clue's outline tells you the patch shape (square, tall, wide or any) and a number, when shown, gives its exact size in squares.",
      "The fun is in deduction. Clues near the edges or close together leave only a few possible rectangles, and each patch you place removes options for its neighbours. Every level has exactly one solution, so careful logic always finds it without guessing.",
    ],
    features: [
      "20 levels on grids from 5×5 up to 9×10",
      "Shape clues and size clues that combine in tricky ways",
      "Every puzzle has exactly one answer",
      "Hints, a timer and up to three stars per level",
      "Drag to draw rectangles on touch screens or with a mouse",
    ],
    tips: [
      "Start with clues that have a size and are boxed in by the edge or other clues. They often have only one fit.",
      "A square clue with a number like 9 must be exactly 3×3. Use that to place big patches early.",
      "Look for squares that only one clue can reach. Those squares belong to that clue's patch.",
      "Tall and wide clues can't be squares, which rules out more options than you might expect.",
    ],
    faq: [
      { q: "What kind of puzzle is Parcel?", a: "Parcel is a rectangle-division logic puzzle, related to puzzles known as Shikaku, with extra shape clues for square, tall and wide patches." },
      { q: "Do I need to guess in Parcel?", a: "No. Every level has one solution that you can reach by logic alone." },
    ],
  },

  "lumen-board": {
    kind: "circuit rotation puzzle",
    intro: [
      "Lumen Board is a circuit puzzle on a glowing green board. Each tile carries a piece of copper wire. Tap a tile to turn it and route power from the plug through the wires until every light bulb switches on.",
      "Powered wires glow with flowing current and bulbs light up with a burst of sparks, so you always see how far the power reaches. Later boards add spare wires that lead nowhere, put there to mislead you, so finding the one true circuit takes real thought.",
    ],
    features: [
      "20 levels on boards from 3×3 up to 8×9",
      "Live current: powered wires glow so you can follow the circuit",
      "Undo and hints that turn one wrong tile into place",
      "Par move counts and up to three stars per level",
      "Tap to turn clockwise, right-click to turn the other way",
    ],
    tips: [
      "Start at the plug and work outward. Only the tiles touching live wire matter at first.",
      "Bulbs are dead ends. Each one needs exactly one wire pointing into it, which often fixes its neighbour.",
      "Edge and corner tiles can't point off the board, so they have fewer useful positions.",
      "Ignore spare wires until the end. If a tile can't help power any bulb, it is probably a decoy.",
    ],
    faq: [
      { q: "What kind of game is Lumen Board?", a: "It is a rotate-the-tiles circuit puzzle, similar to pipe and wire-connecting puzzles, where you turn wire tiles to carry power to every bulb." },
      { q: "Can I turn tiles the other way?", a: "Yes. A tap or left-click turns a tile clockwise, and a right-click on a computer turns it anticlockwise." },
    ],
  },

  "tumble-brick": {
    kind: "3D block-rolling puzzle",
    intro: [
      "Tumble Brick is a 3D block-rolling puzzle. You control a tall brick on a floating path of tiles. Each move tips it over onto its next side, so it alternates between standing up on one tile and lying down across two. Drop it into the glowing hole standing upright to clear the level.",
      "That simple tipping rule makes every move count. You need to arrive at the hole in exactly the right orientation, and later levels add fragile tiles that crack under a standing brick, lava, crumbling sand, one-way arrows, switches that flip bridges and portals.",
    ],
    features: [
      "25 levels of rolling, tipping and planning in 3D",
      "Fragile tiles, lava, crumbling floors, one-way arrows, switches and portals",
      "Falling off only takes you back one step, so mistakes are cheap",
      "Arrow keys, WASD, swipes or an on-screen pad",
      "Plays on phone, tablet and computer",
    ],
    tips: [
      "Work backwards from the hole. Ask which tile and which orientation you need to be on one move before.",
      "Rolling a lying brick along its long side keeps it lying down. Use that to adjust your position without standing up.",
      "Stay lying down on cracked orange tiles. Only a standing brick breaks them.",
      "Before stepping on a switch, check which bridges it flips, and remember X switches only work when the brick lands standing up.",
    ],
    faq: [
      { q: "What kind of game is Tumble Brick?", a: "It is a 3D block-rolling puzzle: you tip a tall brick across tiles and drop it upright into a hole." },
      { q: "What controls does Tumble Brick use?", a: "Use the arrow keys or WASD on a keyboard, swipe on a touch screen, or tap the on-screen pad." },
    ],
  },

  glaze: {
    kind: "relaxing loop puzzle",
    intro: [
      "Glaze is a slow, calming puzzle with the look of painted blue-and-white porcelain. Every tile carries a piece of curved cobalt line. Rotate the tiles until each line end meets another and the whole pattern forms closed loops, and the plate fires into gold.",
      "Lines with a loose end are drawn lighter, so you can see at a glance what is still unfinished. Later plates add pinned tiles that can't turn, tiles that spin half a circle per tap, and twin tiles that turn together.",
    ],
    features: [
      "25 plates on grids from 3×4 up to 8×12",
      "Pinned, double-turn and twin tiles in later levels",
      "Loose ends drawn lighter so progress is easy to read",
      "Every level built from a finished pattern, so every level is solvable",
      "Par move counts and up to three stars per level",
    ],
    tips: [
      "Start at the edges. A line can never point off the plate, which fixes many edge tiles straight away.",
      "Watch the lighter lines. They show exactly which ends are still loose, so you know where to look next.",
      "Solve pinned tiles' neighbours first, since a pinned tile tells you exactly where its lines must go.",
      "For twin tiles, find a turn that suits both tiles before you tap.",
    ],
    faq: [
      { q: "What kind of game is Glaze?", a: "Glaze is a rotate-the-tiles loop puzzle: you turn tiles of curved lines until every line joins into a closed loop." },
      { q: "Is Glaze timed?", a: "No. There is no clock. Stars come from matching the par move count without hints." },
    ],
  },

  "sprout-splash": {
    kind: "water physics puzzle",
    intro: [
      "Sprout Splash is a water-flow puzzle. A thirsty sprout waits in a pot at the bottom of the dirt and a pool of water sits above it. Drag your finger to dig a tunnel and the water starts flowing the moment your tunnel reaches it.",
      "Water only runs down and sideways, so the route has to slope the right way around solid rock. Collect golden flowers along the path for extra stars, and steer clear of hazards: moss that soaks up water, toxic ooze that wilts the sprout, and lava that turns water to stone.",
    ],
    features: [
      "30 levels that grow steadily harder",
      "Flowing water physics that follows the tunnels you dig",
      "Golden flowers to collect for up to three stars",
      "Moss, toxic ooze, tap-to-open gates and lava",
      "Plays with touch or mouse on any device",
    ],
    tips: [
      "Plan the full route before you touch the water. Once it flows, it doesn't wait.",
      "Avoid empty caves and dead ends. They fill with water before any reaches the pot.",
      "Dig a gentle downward slope past each flower instead of a straight drop.",
      "Keep tunnels away from moss and ooze, and close gates until the water is ready to go through.",
    ],
    faq: [
      { q: "How many levels does Sprout Splash have?", a: "There are 30 levels. New hazards such as moss, ooze, gates and lava are added as you go." },
      { q: "How do I get three stars in Sprout Splash?", a: "Fill the sprout's pot and lead the water past all three golden flowers on the way." },
    ],
  },

  "neon-link": {
    kind: "connect-the-dots line puzzle",
    intro: [
      "Neon Link is a glowing connect-the-dots puzzle. Draw a line between each pair of matching coloured dots, without letting lines cross, until every pair is linked and every cell on the board is filled.",
      "Boards grow from a gentle 5×5 to a dense 12×12. Later levels add dark holes you can't use, walls between cells, bridges where one line passes over another, and colour gates that let only one colour through.",
    ],
    features: [
      "30 levels on boards from 5×5 up to 12×12",
      "Walls, holes, bridges and colour gates in later levels",
      "Every level checked to be solvable",
      "Bright neon look with smooth drawing on touch screens",
      "Up to three stars for drawing each line once with no hints",
    ],
    tips: [
      "Connect pairs that sit next to each other or along an edge first. They rarely have more than one good route.",
      "Run lines along the border. Hugging the edge leaves more room in the middle.",
      "Every cell must be filled, so if a line leaves an empty pocket no other line can reach, reroute it.",
      "On bridges, remember both directions must be used. Plan which colour goes over and which goes under.",
    ],
    faq: [
      { q: "What kind of puzzle is Neon Link?", a: "Neon Link is a connect-the-dots line puzzle, related to the classic Numberlink puzzle, where matching pairs are joined by lines that fill the whole board." },
      { q: "Do I have to fill every cell?", a: "Yes. A level is solved only when every pair is connected and no empty cell is left." },
    ],
  },

  "loop-line": {
    kind: "train timing puzzle",
    intro: [
      "Loop Line is a puzzle about timing trains. Draw rails from each numbered station to the station of the same colour, then press Go. Every train sets off at the same moment and at the same speed, and none of them may touch.",
      "Rails are allowed to cross, so the real puzzle is time. If two trains would reach a crossing together, draw a loop or a longer route to make one of them wait. Later levels add rocks, trees and ponds, express and slow trains, and grey patrol trains that circle forever.",
    ],
    features: [
      "25 levels of track drawing and timing",
      "Train length matters: longer trains take longer to clear a crossing",
      "Express and slow trains, obstacles and patrol trains",
      "Arrival times shown next to each destination",
      "Fewer rails for more stars, and a crash just sends you back to edit",
    ],
    tips: [
      "Draw the most direct route first, press Go, and watch where the crash happens.",
      "Delay the shorter train, not the longer one. A small loop adds just enough time.",
      "Check the arrival times. If two trains reach a crossing at the same time, one needs a detour.",
      "Patrol trains repeat the same circuit, so time your crossings for when they are on the far side.",
    ],
    faq: [
      { q: "Can trains cross each other's tracks in Loop Line?", a: "Yes. Rails may cross, but two trains must never touch, so you have to time when each train passes each crossing." },
      { q: "What do the numbers on the stations mean?", a: "The number is the train's length. Longer trains take longer to pass through a crossing." },
    ],
  },

  "still-bug": {
    kind: "observation game",
    intro: [
      "Still Bug is an observation game that tests your attention. The board is covered with detailed insects: houseflies, ladybugs, ants, beetles, bees and mosquitoes. Every one of them twitches, flicks an antenna, buzzes its wings or cleans its legs, except one. Find the bug that never moves before the clock runs out.",
      "Moving bugs pause between movements, so a quick glance isn't enough. Later levels add decoys that barely move, tiny bugs, a drifting camera, crawling insects and moments when every bug freezes at once.",
    ],
    features: [
      "30 levels with big and tiny insects",
      "Near-still decoys, a drifting camera and crawling bugs",
      "Moments where every bug freezes at once",
      "A hint that circles the area the still bug is in",
      "Up to three stars for finding it quickly",
    ],
    tips: [
      "Don't tap straight away. Watch the board for a few seconds and let the moving bugs show themselves.",
      "Scan in sections, such as row by row, instead of looking at the whole board at once.",
      "Watch legs and antennae, not just wings. Decoys often move only one small part.",
      "A wrong tap costs 5 seconds, so be sure before you tap.",
    ],
    faq: [
      { q: "What kind of game is Still Bug?", a: "It is an observation and attention game, a kind of spot-the-odd-one-out where you find the one insect that never moves." },
      { q: "Is Still Bug scary for people who dislike insects?", a: "The insects are drawn in a friendly, detailed style and stay small on the board, but every level is full of bugs, so it may not suit everyone." },
    ],
  },

  "fair-slice": {
    kind: "timing and cutting game",
    intro: [
      "Fair Slice is a tap-to-cut timing game. A knife circles a cake, pizza or roti, and you tap to slice where the knife is. The goal is to make every piece the same size. When you finish, each piece shows its share so you see exactly how fair you were.",
      "There are 14 foods and 45 levels, from two slices to ten. Later levels add reversing and speeding knives, spinning plates, off-centre cuts, cut lines that disappear, candles you must not cut, and shapes like a heart cake and a cheese wedge.",
    ],
    features: [
      "45 levels with 14 different foods",
      "From 2 slices up to 10",
      "Reversing and speeding knives, spinning plates and off-centre cuts",
      "Each piece's share shown at the end",
      "A Guide option with dashed cut lines for practice",
    ],
    tips: [
      "For round foods, divide 360° by the number of slices. Four slices means a cut every quarter turn.",
      "Watch one full lap of the knife first to get a feel for its speed before you tap.",
      "Use your first cut as a reference point and count the gaps from there.",
      "On off-centre levels, slices near the pin need wider angles than slices far from it.",
    ],
    faq: [
      { q: "What foods are in Fair Slice?", a: "There are 14 foods, including cakes, pizza and roti, plus special shapes such as a heart cake and a cheese wedge." },
      { q: "Is Fair Slice a timing game or a puzzle?", a: "Both. You need good timing to tap at the right moment, and later levels need thought about angles and areas." },
    ],
  },

  "critter-crate": {
    kind: "cute block-fitting puzzle",
    intro: [
      "Critter Crate is a block-fitting puzzle with a cuddly twist. Every piece is a squishy animal: foxes, pandas, frogs, piggies, penguins, tigers and more. Drag them off the shelf and into the cardboard crate until every square is filled.",
      "The critters blink, watch your finger, squish when they land and fall asleep once they're settled. Puzzles grow from three critters to twelve, with bigger crates and, from level 16, critters you need to turn to fit.",
    ],
    features: [
      "45 levels, from 3 critters up to 12",
      "Animated animal pieces that react as you play",
      "Bigger crates and turnable critters in later levels",
      "Every level checked to be solvable",
      "Hints that place one critter in its spot",
    ],
    tips: [
      "Place the biggest and most awkward critters first. Small ones fill gaps at the end.",
      "Fill corners and edges early. Open space in the middle is easier to work with.",
      "Look for squares only one critter can fit into, and place that critter first.",
      "If a single empty square is left, at least one critter is in the wrong place. Move a neighbour, not just the last piece.",
    ],
    faq: [
      { q: "What kind of puzzle is Critter Crate?", a: "It is a block-fitting or polyomino puzzle, like a jigsaw made of animal-shaped blocks that must fill a box exactly." },
      { q: "Is Critter Crate good for kids?", a: "Yes. The cute animals and simple drag-and-drop controls suit children, while the later levels challenge adults too." },
    ],
  },

  "picto-sums": {
    kind: "picture maths brain teaser",
    intro: [
      "Picto Sums is a collection of picture maths brain teasers. Fruits, sweets, critters, toys and plants each stand for a number. Use the equations to work out what each picture is worth, then solve the final line.",
      "Like the puzzles that go viral online, they hide small tricks: a picture of two bananas is worth twice as much as one, and × comes before +. With 100 levels from Easy to Genius, it's a quick daily workout for logic and arithmetic.",
    ],
    features: [
      "100 levels from Easy to Genius",
      "Fruits, sweets, critters, toys and plants as number symbols",
      "Hidden tricks like counting groups and order of operations",
      "On-screen number pad for answers",
      "Three stars for solving in one or two tries without hints",
    ],
    tips: [
      "Start with the line that uses only one kind of picture. It gives you a value straight away.",
      "Count carefully. Pictures can show two or three of something, and that changes their value.",
      "Do × and ÷ before + and −, just like real maths.",
      "Check the last line closely. It often uses a slightly different picture from the ones above.",
    ],
    faq: [
      { q: "Is Picto Sums good for kids learning maths?", a: "Yes. The Easy levels use simple addition with pictures, and later levels practise multiplication and order of operations." },
      { q: "What is the trick in picture maths puzzles?", a: "Most tricks are counting the items in each picture carefully and doing multiplication before addition." },
    ],
  },

  "rink-rush": {
    kind: "air hockey sports game",
    intro: [
      "Rink Rush is air hockey on an ice rink. You hold the mallet on the left half of the table, a bot holds the right, and a rubber puck glides between you with almost no friction. Hit it into the bot's goal before it gets one past you. Every match is played to a target score, and the first to reach it wins.",
      "The bots come in five tiers. Rookies are slow to react and hit softly, so they are a good place to learn. Pros read straight shots, Aces predict bounces off the rails and aim for the corners of your goal, Elites play bank shots, and Legends move fast, react almost at once and shoot at full power. The career has five bots in each tier, with targets from first to 3 up to first to 7, and the fifth bot of each tier is a boss.",
    ],
    features: [
      "25 career matches across five bot tiers: Rookie (easy), Pro (medium), Ace (hard), Elite (very hard) and Legend (insane)",
      "Quick match against any tier, first to 3, 5, 7 or 10",
      "Fast, smooth puck physics with rail bounces, goal posts and shots up to 174 km/h",
      "Speed readouts, sparks, rail lights, goal lamps, slow-motion match points and an On Fire streak after two goals in a row",
      "Up to three stars per match for letting in few goals; your hardest shot is saved as a record",
      "Plays with mouse, touch or keyboard; full screen in landscape on phones, or upright if you prefer",
    ],
    tips: [
      "Swing through the middle of the puck. A glancing hit loses most of the power.",
      "When the puck is on the bot's side, wait in front of your goal rather than at the centre line.",
      "Bank shots off the top or bottom rail are hard to read, even for an Elite bot.",
      "Let a fast puck come to you: a still mallet in the right spot blocks better than a wild swing.",
      "For three stars on a boss match, play safe and keep the bot to one goal or none.",
    ],
    faq: [
      { q: "What kind of game is Rink Rush?", a: "It is an air hockey game, a fast two-player table sport, played here against computer opponents on an ice-rink table." },
      { q: "Is there a two-player mode?", a: "Not yet. Every match is against a bot, with five difficulty tiers to choose from." },
    ],
  },

  "sticker-slide": {
    kind: "sliding picture tile puzzle",
    intro: [
      "Sticker Slide is a sliding tile puzzle with a sticker book to fill. Each level is a cute sticker, a honey bear, a sprinkle donut, a sea turtle or a baby dragon, cut into numbered tiles and shuffled on the board. Slide a tile into an empty slot next to it, and keep going until every tile sits in the slot with its own number.",
      "The boards grow from a tiny two-by-two warm-up to six-by-six puzzles in odd shapes. Spare parking slots outside the picture give you room to shuffle, frozen tiles never move, rail tiles only slide one way, and in the last chapter some tiles have no number at all, so you match them by the picture. Every level is scrambled with legal moves and solved by a computer to set its three-star target.",
    ],
    features: [
      "50 levels in five chapters: Cozy Critters, Sweet Treats, Garden Party, Ocean Dreams and Dreamland",
      "Fifty hand-drawn cute stickers to collect in your sticker book",
      "Tap or drag tiles; tap a tile further down a line to push the whole row",
      "Shaped boards, spare parking slots, frozen tiles, rail tiles and tiles without numbers",
      "Undo, restart, hold-to-peek at the finished picture, and hints that show the next best move",
      "Three stars for finishing near the best possible move count, and a music box tune",
    ],
    tips: [
      "Finish the top row first, then the left column, and work your way towards the bottom-right corner.",
      "Park a tile in a spare + slot to free up a stuck corner, but bring it back: the sticker is not done until every spare slot is empty.",
      "A rail tile can only slide along its arrows, so plan the other tiles around it.",
      "On the last chapter, hold Peek to see where a tile without a number belongs.",
      "Hints are limited. Earn a new one every time you get three stars on a level.",
    ],
    faq: [
      { q: "What kind of game is Sticker Slide?", a: "It is a sliding tile puzzle, like the classic 15 puzzle, with picture tiles, shaped boards and a sticker book to collect." },
      { q: "Can every level be solved?", a: "Yes. Every level is scrambled only with legal moves from the finished picture and then solved by a computer to set its par." },
    ],
  },

  tiltwood: {
    kind: "3D tilt maze marble game",
    intro: [
      "Tiltwood is a wooden labyrinth in 3D. A steel marble sits on a lacquered board full of walls and holes, and the only way to move it is to tip the whole board. Lean it gently and the marble starts to roll; lean too far and it races past the corner and into a hole.",
      "Every level ends at a glowing cup. On the way there are holes to steer around, teal checkpoint rings, keys that lower golden gates, slippery frosted glass and patches of soft moss that slow the marble right down. The board is built and checked by a solver, so there is always a safe line through.",
    ],
    features: [
      "30 levels across five worlds: Maple Morning, Rosewood, Sage Grove, Twilight Walnut and Ebony & Gold",
      "Real 3D board with lighting, soft shadows and a marble that rolls, bounces off the walls and drops into the holes",
      "Four ways to play: tilt your phone, drag a floating joystick, move the mouse, or use the arrow keys",
      "Keys and gates, checkpoints, slippery frost and slow moss",
      "Three stars per level: finish, no falls, and beat the par time. Stars unlock new marbles",
      "Calm, generated music and soft wooden sound effects",
    ],
    tips: [
      "Small tilts win. Lean the board a little, let the marble pick up speed, then lean back the other way to stop it.",
      "Stop against a wall before a hole, then roll along the wall: the wall keeps your line straight.",
      "Use the moss to slow down and line up, and brake early before you reach frost.",
      "When a key is off to the side, take it first. The gate will not open without it.",
      "On a phone, tap the board to level it to however you are holding the phone.",
    ],
    faq: [
      { q: "What kind of game is Tiltwood?", a: "It is a tilt maze, also called a labyrinth or marble maze game: you tilt the board so a ball rolls through a maze without falling into the holes." },
      { q: "Can every level be finished?", a: "Yes. Each board is checked by a solver that keeps a safe route clear from the start, past every key, to the cup." },
    ],
  },

  snapfit: {
    kind: "sliding picture block puzzle",
    intro: [
      "Snapfit is a sliding picture puzzle. Each level shows a few pictures at the top, a cow, a burger, a rocket or a baby dragon, and every one of them has been cut into pieces and scattered across chunky coloured blocks on the board. Drag a block and it slides through the empty space, around corners if there is room.",
      "Line the pieces of a picture up in the right formation and it snaps together, flies up to its slot and leaves the board. The pieces can meet anywhere: only how they sit next to each other matters. The real puzzle is space and order, because blocks get in each other's way and one block can carry pieces of two different pictures.",
    ],
    features: [
      "30 levels across ten themes: Sunny Farm, Fruit Stand, Snack Shack, Candy Lane, Ocean Deep, Campsite, Wild Jungle, Deep Space, Music Hall and Magic Realm",
      "Forty hand-picked 3D cartoon pictures, in four-piece and nine-piece sizes",
      "Three twists: arrow blocks that slide one way only, bolted blocks that never move and frozen blocks that thaw as pictures snap",
      "Smooth drag-and-slide blocks, a snap burst, a picture that flies to its slot, chimes and confetti",
      "A par on every level, set by a computer solver, and a timer with a one-time extra 30 seconds",
      "Free undo, and hints that show which block to move and where",
    ],
    tips: [
      "Count the pieces of each picture before you move. A picture split over two blocks needs just one good slide.",
      "Snap the picture that frees the most space first. Cleared cells open the board for everything else.",
      "When a block carries two pictures, decide which one it should join, because snapping one breaks the block apart.",
      "Arrow blocks only slide along their arrows, so build pictures where they already line up.",
      "Frozen blocks show how many more pictures must snap before they thaw. Leave them for later.",
    ],
    faq: [
      { q: "Do the pictures have to go in a set place?", a: "No. A picture snaps as soon as all its pieces sit in the right formation next to each other, anywhere on the board." },
      { q: "Is every Snapfit level possible?", a: "Yes. A computer search cleared every level, and its par is the shortest clearing the search found." },
    ],
  },

  "pipe-bloom": {
    kind: "pipe-turning water puzzle",
    intro: [
      "Pipe Bloom is a pipe-turning puzzle set in a sunny garden. A water tank sits on one edge of the board and a dry flower bed waits on another. Tap a pipe to give it a quarter turn, and the moment the pipes join up, water rushes from the tap to the bed and the flowers bloom.",
      "You do not have to use every pipe, and most gardens have more than one route. The challenge is to find the route that needs the fewest taps. Water flows live as you play, so you can watch it creep forward, spray out of open ends and burst through cracked pipes.",
    ],
    features: [
      "50 levels, from a 3 by 3 starter to 8 by 10 Expert gardens",
      "Six obstacles: rocks, bolted pipes, cracked pipes that burst, one-way pipes, frozen pipes and linked gears",
      "Live water that flows, leaks and splashes as you turn the pipes",
      "Several routes on most boards, and a par from the solver's fewest taps",
      "Free undo, and hints that point at the next pipe to turn",
      "Tap on phones, or use the arrow keys and Space on a keyboard",
    ],
    tips: [
      "Start from both ends. Work out how water can leave the tap and how it can reach the bed, then join the two.",
      "Straight pipes look the same after two taps and crosses never change, so pipes that are already lined up are free.",
      "Keep the water away from cracked pipes: a tee that leaks toward a crack is fine, a route through one is not.",
      "Frozen pipes cost an extra tap to break the ice, so a slightly longer route around them can be cheaper.",
      "Gear pipes of the same colour all turn together. Line those up first, then fix the rest.",
    ],
    faq: [
      { q: "Do I have to use every pipe?", a: "No. You only need one connected route from the tap to the flower bed. Extra pipes can stay as they are, even if they leak a little." },
      { q: "Is every Pipe Bloom level possible?", a: "Yes. Every level was generated and then solved by a computer search, and its par is the fewest taps that search found." },
    ],
  },

  "loot-lasso": {
    kind: "rope-drawing treasure puzzle",
    intro: [
      "Loot Lasso is a drawing puzzle about a treasure-hunting raccoon. Drag a rope from Rocco down into the ground, weave it between the buried items, loop it around the gems he asks for and bring it back to him. When the loop closes, the rope pulls tight like a drawstring bag and hauls everything inside up to the surface.",
      "The trick is what to leave behind. Rocks, old boots, bones, tin cans and the wrong gems must stay outside the loop, and a bomb in the bag blows the whole haul. Bedrock blocks the rope, thorn bushes and lava cut it, saw blades slice through rope you already laid, and fire vents flare on a timer. Pip the bunny is trapped in some levels and always comes along.",
    ],
    features: [
      "30 levels across three worlds: Dusty Dunes, Bramble Meadow and Canyon Sunset",
      "A real rope simulation: the loop cinches around the loot and drags it to the surface",
      "8 kinds of treasure and 5 kinds of junk, including bombs",
      "Bedrock, thorn bushes, lava pools, moving saw blades and timed fire vents",
      "A rope budget with star targets for short, neat loops",
      "Undo, drag-back rewind and hints that draw a loop that works",
    ],
    tips: [
      "Plan the loop before you draw. Find the junk that sits between the gems you want: the rope has to make a narrow inlet around each one.",
      "Shorter loops earn more stars. Hug the gems instead of swinging wide.",
      "Rope you have already laid still counts. A saw passing over it later will cut it, so keep your loop away from saw tracks.",
      "Fire vents only reach so far. Cross their line beyond the tip of the flame.",
      "If the rope goes wrong, drag back over it to rewind instead of starting over.",
    ],
    faq: [
      { q: "What kind of game is Loot Lasso?", a: "It is a line-drawing puzzle with physics: you draw one closed loop, and whatever ends up inside it is pulled out of the ground." },
      { q: "Is every Loot Lasso level possible?", a: "Yes. A solver traces a working loop for every level, and the rope budget is set from that loop with room to spare." },
    ],
  },

  mowbot: {
    kind: "sliding maze puzzle",
    intro: [
      "Mowbot is a sliding maze puzzle about a small robot lawn mower. Swipe in any direction and Mowbot rolls until a hedge stops it, mowing every patch of grass it passes. Your goal is to mow the whole lawn.",
      "The garden fights back. Saw blades and ponds wait at the end of careless slides, spike plates flip up after every move, and patrol saws march along their tracks. Mud, arrow pads, portals, tall grass and a button that swings the garden gates turn each lawn into a route-planning puzzle.",
    ],
    features: [
      "45 levels from Medium to Expert, each checked by a solver",
      "8 kinds of tiles: saws, ponds, spikes, patrol saws, mud, arrow pads, portals and gates",
      "Tall grass that needs a second pass",
      "Free undo, and hints that show the next move",
      "Par moves for three stars",
      "Swipe on phones, arrow keys or WASD on a keyboard",
    ],
    tips: [
      "Before you move, look at where each slide ends. The tile Mowbot stops on matters more than the tiles it crosses.",
      "Dead ends are the hardest spots to reach. Work out how to get in and back out of them first.",
      "Spikes and patrol saws move once per move, so count moves ahead: an extra move can wait out a trap.",
      "Mud is a brake. Use it to stop in the middle of a long corridor.",
      "Undo is free. Test a risky slide, look, then take it back.",
    ],
    faq: [
      { q: "What kind of game is Mowbot?", a: "It is a sliding maze puzzle, like the classic ice-slide puzzles: you choose a direction and the mower rolls until it hits a wall, and you must cover every grass tile." },
      { q: "Is every Mowbot level possible?", a: "Yes. Every level was generated and then solved by a computer search, and its par is the solver's best move count." },
    ],
  },

  "tile-tales": {
    kind: "picture tile swap puzzle",
    intro: [
      "Tile Tales is a relaxing picture puzzle with a twist. Each hand-drawn scene is cut into tiles and shuffled. Drag a tile onto another to swap them, and watch the picture come back together.",
      "The twist is how pieces join. Put two tiles side by side the way they sit in the picture and they snap into one piece, even if that piece is in the wrong spot. Pieces move as a group, and the tiles in their way slide aside, so you can build a corner anywhere and slide it home later.",
    ],
    features: [
      "10 detailed illustrations: a winter village, a bear bakery, a zoo, a jungle, a mela and more",
      "From 20 tiles up to 70 tiles, Medium to Expert",
      "Tiles snap into pieces that move together",
      "Hold Peek to see the picture; hints show a tile and where it fits",
      "Three stars for few moves, a timer to beat",
      "Touch, mouse and pinch-to-zoom on phones",
    ],
    tips: [
      "Start with the corners and edges, or with one bright object you can spot quickly.",
      "You don't have to build in place. Join a few tiles anywhere, then drag the whole piece home in one move.",
      "Before you drop a big piece, look at where the tiles in its way will slide to.",
      "Hold Peek for a second instead of guessing; it costs nothing.",
      "For three stars, plan swaps that place two tiles at once.",
    ],
    faq: [
      { q: "What kind of game is Tile Tales?", a: "It is a picture tile swap puzzle, a cousin of the jigsaw: you swap square tiles to rebuild an illustration, and matching tiles snap into pieces that move as one." },
      { q: "Is Tile Tales good for kids?", a: "Yes. The scenes are friendly cartoons, there is no timer pressure and no text to type, and Peek and Hint help when someone gets stuck." },
    ],
  },

  "water-sort": {
    kind: "liquid sorting puzzle",
    intro: [
      "Water Sort is a calm but tricky sorting puzzle. Glass tubes hold layers of coloured liquid, all mixed up. Tap a tube, then tap another to pour: the top colour flows over, but only onto the same colour or into an empty tube, and only as much as fits. Sort every colour into a tube of its own.",
      "The early levels teach the pour. Later ones pack up to 12 colours into 14 tubes, hide buried layers behind a \"?\" until they reach the top, and leave you only one spare tube, so every pour has to count.",
    ],
    features: [
      "40 levels from Easy to Expert, every one checked solvable",
      "Tubes tilt as they pour, with the liquid staying level, a falling stream, splashes and bubbles",
      "Mystery \"?\" layers and one-spare-tube challenges",
      "Free undo, hints from a built-in solver and an extra-tube boost",
      "Three stars for finishing in par",
      "Light and dark looks, touch, mouse and keyboard controls",
    ],
    tips: [
      "Use empty tubes as a workspace, not a parking spot. Free one up again as soon as you can.",
      "Pour onto a colour only when it gets you closer to a full tube. Shuffling the same colour back and forth wastes moves.",
      "Look for the colour that is nearest the top in the most tubes and clear that one first.",
      "Before a pour, check what it uncovers. Exposing a colour that has nowhere to go can trap you.",
      "With only one spare tube, plan two or three pours ahead and undo freely when you hit a dead end.",
    ],
    faq: [
      { q: "What kind of game is Water Sort?", a: "It is a colour sorting puzzle in the water sort or liquid sort family: you pour coloured liquids between tubes until each tube holds one colour." },
      { q: "What happens if I get stuck?", a: "The game tells you when there is no way left to finish. Undo is free, Hint shows a good next pour, and +Tube adds one spare tube per level." },
    ],
  },

  "buzz-off": {
    kind: "draw-to-save physics puzzle",
    intro: [
      "Buzz Off is a draw-to-save puzzle. A little hamster sits in the open and a beehive hangs nearby. Draw one line to protect it, then let go: the line turns solid, drops with real physics and the bees pour out of the hive. Keep every bee off the hamster until the 10-second clock runs out.",
      "The bees are smart. They fly around rocks and walls, search your shield for any gap, and the whole swarm pushes against it. A shield leaning on nothing tips over, so the trick is to anchor it on the ground, a wall or a ledge and close every opening, with as little ink as possible.",
    ],
    features: [
      "30 hand-made levels from Easy to Expert",
      "Real rigid-body physics: your line falls, tips, slides and takes hits",
      "Bees that path-find around terrain and hunt for gaps",
      "Water, lava, spikes, ice, falling rocks, no-draw zones, rafts and elevators",
      "Three stars for saving ink, and a hint that shows a shield that works",
      "Light and dark looks, touch and mouse controls",
    ],
    tips: [
      "Rest both ends of your shield on solid ground. An arch over the hamster is stable; a loose stick gets pushed over.",
      "Use walls and ledges. A short line leaning against a wall can seal a whole corner.",
      "Leave no gap wider than a bee. The swarm will find it.",
      "Draw a little above where you want the shield and let it settle, but never so it lands on the hamster and pushes it into water, lava or spikes.",
      "For three stars keep at least half of your ink. Short lids and lean-tos beat big domes.",
    ],
    faq: [
      { q: "What kind of game is Buzz Off?", a: "It is a draw-to-save physics puzzle, in the family of draw-a-line rescue games, where you draw a shield to protect a hamster from a swarm of bees for 10 seconds." },
      { q: "Is Buzz Off good for kids?", a: "Yes. There is no text input and no account, the hamster only gets a few cartoon bumps, and the early levels are gentle." },
    ],
  },

  "brick-breach": {
    kind: "satisfying brick-breaker",
    intro: [
      "Brick Breach is a brick-breaker with a twist. A giant wall of tiny bricks has a channel carved into it, shaped like a letter or a number, with a narrow gap at the door. Bounce the ball through the gap, past the yellow key bricks, and watch it carve lines through the whole wall.",
      "Getting in is the skill. Once the ball is through, it smashes every brick it passes for a very satisfying clear. Split it with ×2 and ×3 boosters, and take on narrower doors, roof hatches and trickier shapes across 30 levels.",
    ],
    features: [
      "30 levels with letter and number shaped channels",
      "Giant walls of tiny bricks that shatter in long lines",
      "×2 and ×3 ball-splitting boosters",
      "Narrow doors and roof hatches in later levels",
      "Smooth paddle control with touch or mouse",
    ],
    tips: [
      "Hit the ball with the edge of the paddle for a sharper angle into the narrow gap.",
      "Save ×2 and ×3 until a ball is inside the wall. Split balls inside do far more damage.",
      "Watch the ball's path out of the channel. Keep the paddle under where it will come back down.",
      "For three stars, focus on not dropping a ball rather than clearing fast.",
    ],
    faq: [
      { q: "What kind of game is Brick Breach?", a: "It is an arcade brick-breaker, a breakout-style game where you bounce a ball with a paddle to clear a wall of bricks." },
      { q: "What do ×2 and ×3 do?", a: "They split every ball on screen into two or three. They work best once a ball is already inside the wall." },
    ],
  },

  "double-take": {
    kind: "spot-the-difference game",
    intro: [
      "Double Take is a relaxing spot-the-difference game with 40 levels across 14 storybook scenes: a sunny park, a cosy kitchen, candy land, the beach, a moon base, a farm, a picnic, under the sea, a bedroom, a main street, a night desk, a train station, a toy shop and a night market.",
      "Compare the two pictures and tap each change you find. The first levels have three differences and the last have up to ten, including missing things, new colours and tiny details.",
    ],
    features: [
      "40 levels across 14 storybook scenes",
      "From 3 differences up to 10 per picture",
      "Missing objects, new colours and small details, in either picture",
      "A magnifier hint that circles one difference",
      "Tap either picture to mark a difference in both",
    ],
    tips: [
      "Split the picture into quarters and compare one quarter at a time.",
      "Check colours separately from shapes. Colour changes are easy to miss when you look for missing objects.",
      "Check both pictures: from level 9 a change can be in either one, like something extra on the left.",
      "Look at the edges and the background. Differences often hide away from the main subject.",
    ],
    faq: [
      { q: "Is Double Take good for kids?", a: "Yes. The bright, friendly scenes and simple tap controls suit all ages, and the early pictures have only three differences." },
      { q: "What kinds of differences are there?", a: "Missing or extra objects, changed colours and small details, such as a hat, a flag or the time on a clock." },
    ],
  },

  "sizzle-sort": {
    kind: "match-3 sorting puzzle",
    intro: [
      "Sizzle Sort is a sorting puzzle set at a busy night-market grill. Drag skewers from grill to grill and line up three of the same food to serve them before the clock runs out. When a grill is cleared, the next plate of food slides up onto it.",
      "With 60 levels, the grills fill up with surprises: covered grills that open when you serve the food on their tag, frozen skewers, charcoal and foil-wrapped food. Helpers like tongs, a side grill and iced tea that freezes the clock get you out of a tight spot.",
    ],
    features: [
      "60 levels of grill sorting against the clock",
      "Covered grills, ice, charcoal and foil surprises",
      "Helpers: tongs, a side grill and iced tea to freeze the clock",
      "Combos for serving matches quickly in a row",
      "Drag or tap controls",
    ],
    tips: [
      "Check the plates under each grill. They show what's coming next, so plan space for it.",
      "Keep one grill as empty as you can. A free spot makes every move easier.",
      "Serve matches next to ice, charcoal and foil to break them early.",
      "Save iced tea for the end of a level, when the board is busiest.",
    ],
    faq: [
      { q: "What kind of game is Sizzle Sort?", a: "It is a match-3 sorting puzzle: move skewers between grills to group three of the same food and serve them." },
      { q: "Is Sizzle Sort timed?", a: "Yes. Each level has a clock. Iced tea freezes it for a short time when you need a breather." },
    ],
  },

  stardrop: {
    kind: "vegetable merge game",
    intro: [
      "Veggie Drop is a cute drop-and-merge game with real physics. Drop kawaii vegetables into a glass jar. When two of the same kind touch they merge into the next one up: a pea becomes a radish, then garlic, a pattypan squash and a red onion, on through tomato, potato and broccoli, all the way to a crowned pumpkin.",
      "The veggies are big next to the jar, so every drop counts. There are no levels: keep dropping and merging for as long as you can fill the jar, and the run ends when a veggie rests above the dotted line. Hammer and Swap power-ups help when the jar gets crowded, and your top scores are saved so you can chase a new high score and share it.",
    ],
    features: [
      "20 hand-drawn kawaii veggies, from Pea to Pumpkin",
      "Endless play with a saved top-5 high score table",
      "Share a picture of your score and the link to play",
      "Real physics with chunky, bouncy pieces and juicy splashes",
      "3 Hammers and 3 Swaps per run",
      "Soft, bubbly sounds and a light music-box tune",
    ],
    tips: [
      "Keep the biggest veggies in one corner and build smaller ones next to them, like a staircase.",
      "Check the next veggie before you drop. Swap it if it would land in the wrong place.",
      "Don't drop small veggies on top of big ones. They get stuck and block merges.",
      "Use a Hammer to clear a single blocking veggie instead of letting the pile reach the line.",
    ],
    faq: [
      { q: "What is the merge order in Veggie Drop?", a: "Pea, Radish, Garlic, Pattypan squash, Red onion, Mushroom, Tomato, Turnip, Bell pepper, Beetroot, Potato, Kohlrabi, Round brinjal, Lotus root, Broccoli, Purple cabbage, Cauliflower, Cabbage, Kabocha and finally the crowned Pumpkin." },
      { q: "When does a game of Veggie Drop end?", a: "When any veggie rests wholly above the dotted line for a couple of seconds. Veggies touching or crossing the line are fine." },
    ],
  },

  broadside: {
    kind: "naval battle strategy game",
    intro: [
      "Broadside is a one-on-one sea battle in your browser. You hide a fleet on your own grid, your opponent hides theirs, and you take turns calling squares until one side has nothing left afloat. You can play the computer or pass one device between two people.",
      "Luck only gets you so far. Every miss rules out places a ship could be, and every hit tells you where to aim next. Good captains read the empty water as carefully as the hits, and hide their own ships where a searching opponent is slow to look.",
    ],
    features: [
      "Four computer ranks: Recruit, Officer, Captain and Admiral",
      "Grids from 8×8 with four ships up to 14×14 with eight",
      "Tactical mode with sonar, torpedoes and artillery",
      "Rules you can choose: whether ships may touch and whether a hit earns another shot",
      "Pass-and-play for two people on one device",
    ],
    tips: [
      "Search in a checkerboard pattern. A ship at least two squares long cannot hide between your shots.",
      "After a hit, try the four neighbouring squares. Once a second hit shows the direction, follow it to both ends.",
      "Keep track of which ships are still afloat. There is no point searching a gap too small for the shortest one.",
      "Do not bunch your own fleet in the corners. Spread it out so one lucky find does not lead to the next.",
    ],
    faq: [
      { q: "What kind of game is Broadside?", a: "It is a turn-based naval battle, the hidden-fleet guessing game many people first played on squared paper, with computer opponents and an optional Tactical mode." },
      { q: "What is Tactical mode?", a: "Hits fill a charge that you can spend on sonar to count hidden hull squares, a torpedo that runs down a line, or a five-shell artillery strike." },
    ],
  },

  "mind-meter": {
    kind: "brain test collection",
    intro: [
      "Mind Meter is a set of nine short brain tests you can take in your browser. Each one measures a single skill: reaction time, aim, sequence memory, digit span, visual memory, word memory, the chimp test, the Stroop colour test and click speed.",
      "A score means more when you have something to compare it with. After each test Mind Meter shows the share of people you beat, your rank among players and your personal best, and your best results build up into a brain map.",
    ],
    features: [
      "Nine tests covering speed, memory, focus and tapping",
      "An animated how-to before every test",
      "Tap Storm click-speed runs of 10 seconds, 30 seconds, 1 minute or 10 minutes",
      "A brain map and brain score built from your best results",
      "Anonymous leaderboard nicknames, with no account needed",
    ],
    tips: [
      "For reaction time, rest your finger just above the screen and wait for green. Guessing early only spoils the run.",
      "In Digit Span, group the numbers in twos or threes, as you would a phone number.",
      "In Color Clash, look for the ink colour first and let the word blur into a shape.",
      "Take each test a few times on different days. One run says little about your usual score.",
    ],
    faq: [
      { q: "What is a good reaction time?", a: "For a simple see-and-tap test, many adults land somewhere around 200 to 300 milliseconds. Your screen, mouse or touch panel adds some delay, so compare runs made on the same device." },
      { q: "What does the chimp test measure?", a: "It measures how well you can remember where numbers appeared on screen after they are hidden, a short-term visual memory task made famous by studies with chimpanzees." },
    ],
  },

  "knuckle-riot": {
    kind: "fighting game",
    intro: [
      "Knuckle Riot is a one-on-one fighting game in 3D, set on a wet rooftop above a city while the sun goes down. Four fighters, best of three rounds, and a crowd that gets louder as the hits get bigger. Raze burns, Zari kicks like lightning, Mammoth throws people over the skyline and Piston has two steel arms.",
      "It is easy to start and has room to get good. Tapping punch gives you a chain, and every fighter has three specials, a throw and a super. Then come launchers, air combos, wall splats, overheads, low sweeps and the perfect guard.",
    ],
    features: [
      "Four fighters with their own speed, reach, weight, specials and super",
      "Chains of punches and kicks, launchers, air combos and wall splats",
      "Blocking, perfect guards, throws and throw escapes",
      "A cinematic super for each fighter, from a storm of fists to a slam from above the rooftops",
      "Three levels against the computer, with three rivals to beat in a row",
      "Two players on one keyboard, or with gamepads",
      "Training mode with no clock and a full super meter",
      "Every round is darker than the last: sunset, dusk, then night",
      "Keyboard, gamepad and touch, and flashes can be turned off",
    ],
    tips: [
      "Punch, punch, then down and smash. It launches, and you can follow with up held.",
      "Throw people who block all the time.",
      "Smash goes through one light hit, so use it when you expect a quick punch.",
      "Crouch and block to stop low kicks. Stand and block to stop jump attacks.",
      "Use your special from far away as a warning, and the forward special to close the gap.",
      "Save your super for the end of a combo: it can't miss while they are still reeling.",
    ],
    faq: [
      { q: "Which fighter should I start with?", a: "Raze. He is average in everything, his fire wave is easy to use and his chains are forgiving. Zari is the fastest but goes down sooner, Mammoth is slow with huge damage, and Piston is best up close." },
      { q: "How do I win three stars?", a: "Beat all three rivals in a row on that level. One win gives one star and two wins give two. Each level keeps its own best." },
    ],
  },

  farwheel: {
    kind: "open-world driving game",
    intro: [
      "Farwheel is a driving game without a finish line. The land is made as you drive, so it goes on for as long as you do: highways that wind past lakes and canyons, dirt tracks, dunes, mushroom forests, snowfields and seas. Point the rover at anything on the horizon and you can get there.",
      "There is always something to find on the way. Waystations fill the tank and sell parts, lost freighters still have cargo, monoliths hold relics, and sky runs are trails of hoops that you fly through on fold-out wings. Three relics wake a star gate, and behind each gate is another world with its own colours, plants, animals, gravity and planets in the sky.",
    ],
    features: [
      "Endless land with hills, canyons, dunes, forests, snow and sea, and roads that never stop",
      "Boost, drift, hop and glide: the car has rockets at the back and wings that fold out",
      "Seven kinds of place to find, from big jump ramps to star gates",
      "A scanner that finds places and names every plant and animal for your journal",
      "Parts, paints and boost colours to buy with the shards you collect",
      "Camps and checkpoints you can travel back to from the map, and a small round map while you drive",
      "Day, sunset and night, with weather that fits the land",
      "Four graphics levels, from Low for phones to Ultra",
      "Keyboard, gamepad and touch, upright or sideways on a phone, and a photo mode",
    ],
    tips: [
      "Scan often. The button is ready again after a few seconds, and it shows you where to go next.",
      "Drift through bends to refill the blue charge ring, then boost out of them.",
      "Fly from high ground. Hop off a ridge, open the wings and glide over whatever is below.",
      "When the tank runs low, scan: the nearest waystation shows up on the map.",
      "Make a camp before you explore somewhere rough. You can travel back to it in a second.",
      "Off the road the car is slower and slides more. Better tyres help a lot on sand and snow.",
    ],
    faq: [
      { q: "Is there really no end?", a: "Yes. The land is worked out from numbers as you drive, so there is no edge to reach. The same world is always the same, so a place you found is still there when you come back." },
      { q: "What happens when the fuel runs out?", a: "You don't lose anything. The car keeps crawling on sunlight, and you can look for orange fuel pods or travel back to a camp from the map." },
    ],
  },

  "bumper-cup": {
    kind: "car football game",
    intro: [
      "Bumper Cup is football for dodgem cars, seen from the side. The pitch is a closed room with a goal at each end, and the whole room is road: hold one direction and your car climbs the wall, crosses the ceiling and comes down the other side. Jump, flip and boost to get to the ball first and hit it hard.",
      "Every match is at a travelling funfair. Pier Nine is flat and fair, Copper Canyon is a bowl that rolls the ball back to the middle, Frost Fair has a hill and hardly any grip, and Moon Park has half the gravity. Good play fills a hype ring around your boost meter. Once it is full, your next flip into the ball is a Screamer: a burning shot far faster than any other.",
    ],
    features: [
      "A cup of twelve rivals, each a little better than the last, with three stars to earn in every match",
      "Quick matches against Easy, Medium, Hard, Elite or Adaptive rivals, 1 v 1 or 2 v 2",
      "Two players on one keyboard or with two gamepads",
      "Four arenas with their own ground, grip and gravity",
      "Walls and ceilings you can drive on, double jumps, flips and flying with boost",
      "Cars at top speed wreck the rival they hit, who comes back a moment later",
      "A slow-motion replay after every goal, which you can skip",
      "Six cars, ten paints, seven boost trails and six goal explosions to unlock by playing",
      "Keyboard, gamepad and touch controls, with settings for graphics and for gentler flashes",
    ],
    tips: [
      "Flip into the ball instead of driving into it. The shot is about twice as fast.",
      "Stay between the ball and your own goal. Chasing it from the wrong side ends in own goals.",
      "Tap boost. Long holds empty the tank, and an empty tank means you are late to the next ball.",
      "Drive over the yellow pads on your way back to goal. The big orange ones higher up fill most of the tank.",
      "When the ball is high, take the wall: drive up it and jump off towards the ball.",
      "Save a full hype ring for a clear sight of goal. A Screamer is very hard to stop.",
    ],
    faq: [
      { q: "How long is a match?", a: "Two minutes, or until somebody has five goals. In a quick match you can play to three, five or seven. If the scores are level at the end, the next goal wins." },
      { q: "What is a Screamer?", a: "A super shot. Touches, shots and saves fill the pink ring around the boost meter, and with a full ring your next flip into the ball sends it off burning." },
    ],
  },

  gulpington: {
    kind: "hole game",
    intro: [
      "Gulpington is a hole game set in a model village on a tabletop. You are the hole. Slide under a traffic cone and it drops in, and you come out a little wider. Soon postboxes fit, then park benches, then cars, and by the end of a good round you are taking houses off their street.",
      "The fun of it is always having something just out of reach. The game watches what is on your screen and marks one thing you are almost big enough to swallow, with a ring that fills as you grow. If there is nothing like that around, something the right size comes down by parachute, now and then a giant rubber duck.",
    ],
    features: [
      "More than fifty things to swallow, from flower pots and pigeons to cinemas, office towers and the town hall",
      "Town rush: two minutes against seven rival holes on Easy, Normal or Hard",
      "Clean sweep: just you and the whole village, against the clock",
      "Three villages, in spring, at harvest and in deep snow, each with its own landmark",
      "Three power-ups: Magnet, Speed and Big mouth",
      "Three stars to earn on each of the twelve rounds",
      "Eight holes to unlock by swallowing more things",
      "Mouse, keyboard, touch or gamepad",
    ],
    tips: [
      "Streets are full of small things. Sweep along one instead of crossing empty grass.",
      "Go for the marked bite as soon as its ring is full. Bigger things are worth far more growth.",
      "Save Big mouth for something a size too large, such as the first house.",
      "Rivals with a red name are bigger than you. Turn away early, because bigger holes are also faster.",
      "Use Magnet in a crowded spot: things near your edge slide in by themselves.",
      "In Clean sweep, finish one corner of the village at a time, so you don't have to come back for a single flower pot.",
    ],
    faq: [
      { q: "How do I swallow a rival?", a: "Be clearly wider than they are and slide right over them. You get part of their points and some of their size, and they are back three seconds later." },
      { q: "Do I lose my points when I am swallowed?", a: "No, you keep them. You come back smaller, so you have to grow again before the big things fit." },
    ],
  },

  solitaire: {
    kind: "card game",
    intro: [
      "Solitaire, also called Klondike or Patience, is the card game most people mean when they say solitaire. Seven columns are dealt with most of the cards face down, and you sort the whole deck into four suits from ace to king by building the columns down in red and black.",
      "In most versions some deals can't be won however well you play. Here a solver plays every deal to the end first, and you only get the ones with a winning line. The same solver gives the hints, so a hint is the next step of a way to win. When a wrong turn has made the deal unwinnable, the game says so and offers to take you back.",
    ],
    features: [
      "Every deal is checked and can be won",
      "Draw one or draw three, with as many trips through the stock as you like",
      "A daily deal with the same cards for everyone, and a streak for playing every day",
      "Hints that follow a winning line, and a way back to the last position that could be won",
      "Unlimited undo, and a button that finishes the game once no card is hidden",
      "Tap to move or drag, and full keyboard control",
      "Large print cards, four suit colours and the stock on the left or right",
      "Four tables, your own statistics, and games that are saved after every move",
    ],
    tips: [
      "Uncover the face-down cards in the longest columns first.",
      "Keep an empty column for a king you can use right away.",
      "Don't hurry cards above the two up to the suits: you may need them to hold other cards.",
      "In draw three, taking one card from the stock changes which cards you can reach on the next trip.",
      "Finish within 15 minutes for a speed bonus.",
    ],
    faq: [
      { q: "How is the score counted?", a: "You get 10 points for a card sent up to its suit, 5 for a card played from the waste and 5 for a card turned over. Taking a card back down costs 15. A win within 15 minutes adds a point for every second left." },
      { q: "Can I play Solitaire with the keyboard?", a: "Yes. Use the arrow keys to choose a card and Enter to play it. D draws, U takes back a move and H gives a hint." },
    ],
  },
  "ronin-rush": {
    kind: "endless rooftop runner",
    intro: [
      "Ronin Rush is a side-scrolling endless runner set on the tiled rooftops of old Japan. Your ronin never stops running, so all you decide is when to jump, slide and dash. The run gets faster with every meter, and it ends at the first trap you miss without a shield.",
      "Between the traps an Oni, a floating demon mask, takes over the sky. You can dodge until it gives up, but a well-timed dash turns its fireballs around, and two or three of them break the mask. After each fight the scenery changes: Petal Shrine at sunset, Moonlit Keep in the snow, and the ink-washed Mist Valley.",
    ],
    features: [
      "Five difficulties, from Easiest with a shield to start with, up to Difficult",
      "Spikes, wheels, blades, gates, walls, gaps and wide chasms, each with its own best move",
      "Sky routes: three blue gems in a row, and each one gives you another jump in the air",
      "Oni fights that you win by reflecting fireballs",
      "Oni Rush, a boss mode with one fight after another",
      "Focus, which slows time to half speed when a stretch gets tight",
      "Perfect coin trails to chain, and a shield for every 12 trail coins",
      "Five outfits to unlock in the Dojo",
    ],
    tips: [
      "Follow the coins. They trace the safe line past every obstacle, and all five in a trail make it perfect.",
      "Save your dash. It takes about a second to come back, less after it smashes something, and a red wall can't be passed without it.",
      "Double jump late, near the top of the first jump, to get across a wide chasm.",
      "Slide in the air when you jumped too early. You drop straight down and are ready for the next gate.",
      "Against the Oni, wait until the fireball is almost on you, then dash. Never dash into a blue attack: slide.",
      "Keep Focus for an Oni fight. Reflected fireballs charge it again quickly.",
    ],
    faq: [
      { q: "How do I get a shield in Ronin Rush?", a: "Pick up 12 trail coins, or defeat an Oni. The shield takes one hit for you. On Easiest you also start with one." },
      { q: "How do I unlock the outfits?", a: "Glacier needs 30 coins, Sunblade a chain of 4 perfect trails, Jade spirit one defeated Oni, and Eclipse 9 sky gems. Crimson is yours from the start. Choose them in the Dojo." },
    ],
  },
  "orbital-pinball": {
    kind: "3D space pinball game",
    intro: [
      "A spring sends your ball up the right lane of a table suspended above a blue planet. The first job is to find the three pink star bumpers at the top. Each one counts toward your first multiball.",
      "The flippers are the only tools you need to control a shot. Catch the ball near a hinge, let it roll or strike it on the move to find a different line up the table.",
    ],
    features: [
      "A raised two-way orbit and a covered tunnel",
      "Five repeating missions with increasing targets",
      "Three starting balls and two score-based extras",
      "Multiball and timed hit combos",
      "Five pilot ranks and six achievements",
      "Keyboard and multitouch flippers",
    ],
    tips: [
      "Try a different spring charge if your launch keeps finding the same lane.",
      "Leave the far flipper down while the ball rolls along the opposite side.",
      "Shoot through the spinner beneath the lowest bumper for a quick score.",
      "The early ball saver can return one quick drain.",
      "Try the left orbit, then the right, then the left again.",
    ],
    faq: [
      { q: "What do the letters above the bumpers mean?", a: "Light all three lanes to earn a bonus and increase your multiplier." },
      { q: "What is the highest rank?", a: "Admiral unlocks at 250,000 points." },
    ],
  },
  "pen-fight": {
    kind: "pen flicking game",
    intro: [
      "Pen Fight brings the game of the back benches to the browser. Two pens lie on a school desk, and the players take turns to flick them. Whoever knocks the other pen to the floor and stays on the desk wins the round.",
      "It is quick to learn and hard to master, because every pen is a real body with weight, length, grip and bounce. Hit it in the middle and it slides straight. Hit it near an end and it turns into a windmill. A dotted line shows where your flick goes until it touches something, and the rest is up to you.",
    ],
    features: [
      "Real pen physics: where you hit it decides how it slides and spins",
      "A School Ladder of 50 rungs with stars, bosses, and erasers and geometry boxes in the way",
      "Five bot levels, one of them learning how you play",
      "Survival: one life and an endless line of pens",
      "Two players on one screen",
      "Thirteen pens, five of them won from bosses",
      "Four desks, from slow cloth to slippery canteen steel",
      "Colors, patterns, ink trails and your own name on the barrel",
      "Plays upright or sideways, with touch, mouse or keyboard",
    ],
    tips: [
      "Look at your own pen first. A full-power flick that misses often takes your pen over the edge.",
      "Aim at the end of the other pen when it lies along the edge. It turns around its middle and swings off the desk.",
      "With both pens near the center, play a soft flick that pushes theirs toward an edge. The next one finishes it.",
      "Try to stop your pen in the middle of the desk or pointing at the edge. It is hardest to push off from there.",
      "Heavy pens like the Four-Color Jumbo are hard to move. Light ones like the Butter Glide are quick but fly off easily.",
      "After twelve flicks the desk gets polished and everything slides further, so use a little less power.",
    ],
    faq: [
      { q: "Which pen is best to start with?", a: "The Nila 045 you get for free is a good all-round pen. The Rubber Gripper for 320 coins is the first big step: its sleeve holds the desk, so it is hard to push off." },
      { q: "Is there an end to the ladder?", a: "No. The site counts stars for the first 50 rungs, where the bots reach their full strength, and the ladder goes on after that." },
    ],
  },
  "full-send-racing": {
    kind: "arcade racing game",
    intro: [
      "Full Send Racing is a 3D car racing game for the browser, built for speed and close packs. Eight cars start, you are one of them, and the way to the front is to brake as little as possible: throw the car into a drift, hold it through the bend and let go for a boost.",
      "There are ten tracks, each with its own look and its own trick. Thunder Eight jumps over itself on a bridge, Golden Dunes is one long flat-out lap, and Ember Ridge climbs a volcano. A Daily Circuit with a new layout every day comes on top. In between you spend your winnings in the garage, on twelve cars from a hot hatch to a prototype.",
    ],
    features: [
      "Ten tracks with jumps, tunnels, boost pads and their own scenery, plus a new Daily Circuit every day",
      "Drifts that charge a boost in three steps, nitro, slipstreams and takedowns",
      "Five bot levels, one of them learning how you drive",
      "Twelve cars, each with engine, turbo, tires and nitro to upgrade",
      "Paint, liveries, spoilers, wheels, underglow and nitro flames in any color",
      "Time attack against the ghost of your best lap",
      "Traffic Rush, an endless run against the clock from day into night",
      "Missions that pay coins and never run out",
      "Keyboard, gamepad, touch buttons, slide or tilt steering",
    ],
    tips: [
      "Hit nitro right as the lights go green for a perfect start.",
      "Start the drift before the bend, not in it. The car needs a moment to turn in.",
      "Let go of the drift as soon as the road is straight, so the boost carries you down it.",
      "Drive close behind a rival to fill your nitro, then swing out and use it to pass.",
      "Buy tires first. Grip helps in every bend, while top speed only helps on the straights.",
      "More laps pay more coins per race, and they give you time to come back from a bad start.",
    ],
    faq: [
      { q: "Which car should I buy first?", a: "The Ronin for 2,500 coins. Its drifts charge the boost 30% faster, which makes it quicker around a lap than its top speed suggests. After that, save up for the Vento, which does everything well." },
      { q: "Does it work with a gamepad?", a: "Yes. Plug it in, press a button and drive: triggers for gas and brake, the left stick to steer, and buttons for drift and nitro." },
    ],
  },
  fuseline: {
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
  },
  "lumo-leap": {
    kind: "3D road-crossing arcade game",
    intro: [
      "Lumo Leap is an endless 3D hopping game. You guide a Lumo, a small light spirit, one row at a time across roads full of giant bugs, rivers with drifting lily pads, and the tracks of the Millipede Express. Every row you cross is a point, and one bonk, splash or missed bell ends the run.",
      "You can't wait forever for a perfect gap, because the Gloom is always climbing up behind you. The rows are new in every run, there is always a way through, and every 60 rows of a Journey you reach another world: Meadowrise, Lantern Dusk, Frostglow and Mushroom Midnight.",
    ],
    features: [
      "Endless rows of roads, rivers, tracks and gardens, different every time and always possible to cross",
      "Five difficulties: Easy, Medium, Hard, Elite, and Adaptive, which reads your play",
      "Four worlds with their own light, colors and music",
      "A bubble shield, a spark magnet and slow time to pick up on the way",
      "Close calls: slip past a bug by a whisker for an extra spark",
      "Twelve Lumos, nine hats, eight dyes and five trails to collect with sparks",
      "Three missions at a time and a daily gift that grows with your streak",
      "Tap and swipe on phones, the arrow keys or WASD on a computer",
    ],
    tips: [
      "Look two rows ahead before you hop, so you never land in a lane with nowhere to go next.",
      "Hop sideways in a garden while you wait. Standing still is how the Gloom catches you.",
      "On a river, hop toward the pad that is drifting back to the middle, not the one leaving the picture.",
      "When the bells start, stay put. The express takes about a second to pass.",
      "Save the bubble shield for a long road. It forgives one bug, one splash or one visit from the Gloom.",
      "Go for close calls only when the next row is clear, so you can hop straight on.",
    ],
    faq: [
      { q: "How do I get more sparks in Lumo Leap?", a: "Pick up the sparks on the rows, make close calls, finish missions and take the daily gift. Harder difficulties multiply what a run earns: one and a half times on Medium, twice on Hard and three times on Elite." },
      { q: "What is a second wind?", a: "Once per run, after at least 8 rows, you can pay 30 sparks to get up again on the nearest garden and carry on with the same score." },
    ],
  },
  dunefall: {
    kind: "falling-sand block puzzle",
    intro: [
      "Dunefall is a falling-block puzzle in a glass of colored sand. Blocks fall from the top one at a time, each in a single color. You turn them, slide them and drop them, and the moment one lands it crumbles into hundreds of grains that pour down the slopes and settle, the way sand does.",
      "There are no rows to fill. Instead, join one color in an unbroken band from the left wall to the right wall, and the whole band flashes and is swept away. Everything above it pours down, and if that brings two layers of a color together, they go too, as a chain. Every five sweeps the blocks fall faster, and new colors of sand join at levels 3 and 6.",
    ],
    features: [
      "Real falling sand: every block crumbles into grains that roll down slopes and fill gaps",
      "Sweeps that follow any shape, from a thin crooked line to a thick layer",
      "Chain sweeps that multiply the points when one sweep sets off another",
      "Three colors of sand to start, with lapis at level 3 and plum at level 6",
      "A preview of the next block and an outline that shows where this one will land",
      "Drag, tap and flick controls or on-screen buttons on phones, and full keyboard controls on a computer",
      "A desert at dusk, a wooden sand-art frame and the hiss of pouring sand",
    ],
    tips: [
      "Lay blocks flat and keep each color in its own layer across the glass.",
      "Check the Next block before you drop this one, so you know which layer it is for.",
      "Drop a block beside a band of its own color: the sand spreads into it and can close a gap at a wall.",
      "Keep the middle low. Sand piled in the middle runs out to both walls, where it can finish a band.",
      "A block of a color you can't use does least harm in a corner.",
      "Build two layers of a color with another band between them: when the band in the middle goes, they can meet for a chain.",
    ],
    faq: [
      { q: "How is the score counted in Dunefall?", a: "Every grain in a sweep is worth one point, times the chain (two for the second sweep after one landing, three for the third) and a bonus that grows by a quarter for every level. Dropping a block at once (Space, or a flick) earns two points for every block of height it falls." },
      { q: "When does Dunefall get faster?", a: "Every five sweeps you go up a level and blocks fall faster. Lapis sand joins at level 3 and plum at level 6." },
    ],
  },

  dockfall: {
    kind: "falling-block puzzle",
    intro: [
      "Dockfall is a falling-block puzzle set in a container port. A crane lowers cargo into the hold of a ship, one piece at a time. You turn it, slide it sideways and drop it, and whenever a row is filled from wall to wall it is lifted out and flies onto the deck.",
      "Ten rows fill a ship. She sounds her horn and sails, the light over the harbour changes, and the next ship wants loading a little faster. The run ends when the cargo piles up over the top.",
    ],
    features: [
      "Endless play that speeds up with every ship, from any starting level up to 15",
      "Rush order: clear 40 rows against the clock",
      "High tide: the best score you can make in two minutes",
      "Calm water: a slow mode that never speeds up and can't be lost",
      "A Hold slot, a list of the next pieces and an outline that shows where a piece will land",
      "Eight skies over the harbour, from first light to the northern lights",
      "Swipe controls or on-screen buttons on phones, and full keyboard controls on a computer",
      "A mark on every piece, so colour is never the only clue",
    ],
    tips: [
      "Keep the stack flat. It leaves a place for every piece.",
      "Leave one side column open and save a long container for it: four rows at once is worth 800, a single row 100.",
      "Don't cover empty cells. A hole can't be filled until the rows above it are gone.",
      "Use Hold for a long container you don't need yet, or a piece that would spoil your stack.",
      "A piece that has landed can still be slid and turned for a moment. Use it to tuck pieces under an edge.",
      "Two four-row clears in a row score half as much again, so finish one and start the next.",
    ],
    faq: [
      { q: "How is the score counted in Dockfall?", a: "One row is worth 100, two at once 300, three 500 and four 800, times your level in Endless. Clearing rows with piece after piece adds a growing combo bonus, dropping pieces earns a little more, and emptying the whole hold earns a big bonus." },
      { q: "When does Dockfall get faster?", a: "In Endless, every ten rows. The ship is full, sails away, and you go up a level. The other modes keep one speed." },
    ],
  },

  patchlands: {
    kind: "land-grab arena game",
    intro: [
      "Patchlands is a land-grab game set on a sewing table. You are a spool of thread with a small patch of fabric on a round cutting mat. Leave the patch and thread unwinds behind you. Get back home and everything inside the loop drops in as new fabric and stitches itself to your land.",
      "While you are out, that thread is your weak spot. If a rival crosses it, your whole patch comes apart. The same goes for them: snip a rival's thread and their land bursts into scraps and buttons. So every trip is a choice between a safe little bite and a big greedy loop.",
    ],
    features: [
      "Five difficulties: Easy, Medium, Hard, Elite and an Adaptive mode that follows how you play",
      "Rivals at five levels, Rookie to Master, with pips on their name tags so you know who you are facing",
      "Three stars to earn on each difficulty, for holding 10%, 20% and 40% of the mat",
      "Three power-ups: Zip for speed, Waxed thread that can't be snipped, and a Free swatch of instant land",
      "Sixteen fabrics, from gingham to houndstooth, unlocked with the buttons you collect, and three cutting mats",
      "A tape measure that shows your share, your best and the rivals just ahead and behind",
      "Mouse, keyboard or touch steering",
    ],
    tips: [
      "Take small loops along your own edge until you have room to breathe.",
      "Come home at a right angle. Running alongside your patch leaves your thread out for longer.",
      "Check the pips before you pick a fight: one pip is a Rookie, five is a Master.",
      "When the edges of the screen turn red, somebody is close to your thread. Turn for home.",
      "Land you take from a rival counts for you and against them, so loop through their patch when they are away.",
      "Thread and rim work together: hug the edge of the mat and the sliver beside it becomes yours too.",
    ],
    faq: [
      { q: "What happens if two spools bump into each other?", a: "Whoever is on their own land wins. If both are out, the one with the longer thread comes apart." },
      { q: "What is the golden thimble?", a: "The spool with the most land on the mat wears it, so you can always see who is in front." },
    ],
  },

  "coil-clash": {
    kind: "snake arena game",
    intro: [
      "Coil Clash is an endless snake arena. You steer a glowing snake around a huge hexagon, swallow pellets to grow and boost to cut other snakes off. Any snake whose head touches your body bursts into a feast of pellets, and the same is true for you.",
      "Every other snake is a bot, with one of six brains. Noodles barely look where they go, while Apex predators hunt you first. That gives each run a curve: easy meals early on, then real fights as you grow long enough to coil around smaller snakes.",
    ],
    features: [
      "Six bot brains, from sleepy Noodles to Apex predators",
      "Chill, Classic and Brutal arenas",
      "Magnet, Turbo and Double power-ups",
      "Ranks from Hatchling to Eternal, a live leaderboard and sixteen skins",
      "Mouse, touch or keyboard steering",
    ],
    tips: [
      "While you are small, stay away from crowds and collect loose pellets near the quieter edges.",
      "Boost costs length, so save it for cutting someone off or getting out of a closing circle.",
      "Read the dots under a bot's name before you challenge it. More dots means it thinks further ahead.",
      "When a big snake bursts, grab the feast but watch for the others arriving to do the same.",
    ],
    faq: [
      { q: "Is Coil Clash an .io style snake game?", a: "It plays like the snake arena games people know from .io sites: eat, grow and make rivals crash into you. Here the rivals are bots, so it works without other players online." },
      { q: "Can I play Coil Clash on a phone?", a: "Yes. Drag anywhere to steer and hold the bolt button to boost." },
    ],
  },

  "snake-fill": {
    kind: "classic snake game",
    intro: [
      "Snake Fill takes the classic snake game and gives it one big goal: cover every tile on the board. You swipe or use the arrow keys to steer, eat fruit to grow, and chain quick bites into combos for bigger scores.",
      "Runs are endless. Your score raises your level, the snake speeds up and the harder worlds drop new walls onto the board. Five worlds, Garden, Dunes, Frost, Neon and Inferno, each change the rules enough to need a different plan.",
    ],
    features: [
      "Five worlds with their own look, music and rules",
      "Combos worth up to five times the points",
      "Golden fruit, coins and Slow, Ghost and double-points power-ups",
      "Bronze, silver, gold and crown medals for how much of the board you fill",
      "Missions, a daily gift and twelve skins",
    ],
    tips: [
      "Sweep the board in tidy rows once you are long. A zig-zag path wastes no space and rarely traps you.",
      "Keep a route back to your own tail. The tile it is leaving is always about to be free.",
      "In Garden, use the wrapping edges to escape or to reach fruit from the far side.",
      "Drop a combo rather than take a risky shortcut. A longer run scores more than one fast bite.",
    ],
    faq: [
      { q: "Is this the old Nokia-style snake game?", a: "It follows the same idea of steering a growing snake without hitting yourself, with swipe controls, worlds, power-ups and a fill-the-board goal added." },
      { q: "Which world is best for beginners?", a: "Garden. The edges wrap around, so there are no outer walls to crash into." },
    ],
  },

  "knife-toss": {
    kind: "knife throwing timing game",
    intro: [
      "Knife Toss is a tap-to-throw timing game. A target spins in the middle of the screen and you throw knives into it one at a time. The only rule that matters: never hit a knife that is already there.",
      "Each throw leaves less room for the next one, and the target stops playing fair. It swings back, rests, rushes and turns around when hit. Steel plates and orbiting pebbles arrive later, and every tenth level is a boss that drops a new knife.",
    ],
    features: [
      "100 levels from Easy to Expert",
      "Ten boss targets, each with its own knife to win",
      "Gems on the rim and 22 knives to collect",
      "An Endless log with unlimited knives, and a new daily challenge",
      "One-button control: tap, click or press Space",
    ],
    tips: [
      "Watch one full turn before your first throw on a new target. The rhythm usually repeats.",
      "Space your knives evenly. Clumped knives leave gaps too narrow for the last throws.",
      "On stop-and-go targets, throw while it rests, when you know exactly where the gap will be.",
      "Gems are optional. Clear the level first, then go back for three stars.",
    ],
    faq: [
      { q: "What happens if my knife hits another knife?", a: "It bounces off and ends the try. You can spend gems on a second chance." },
      { q: "Is Knife Toss good for short breaks?", a: "Yes. A level takes well under a minute, and your unlocked levels are saved on your device." },
    ],
  },

  "stack-tower": {
    kind: "3D stacking game",
    intro: [
      "Stack Tower is a 3D stacking game set on a floating island. A slab slides back and forth over your tower and you tap to drop it. Whatever hangs over the edge is sliced off, so every slab is only as big as your last drop.",
      "The pressure builds on its own: sloppy drops shrink the landing space, which makes the next drop harder. Three perfect drops in a row grow the slab back, so steady timing can rescue a tower that looked finished.",
    ],
    features: [
      "100 levels with a boss tower every tenth level",
      "Endless climb and a daily tower",
      "Ice, golden, heavy and crumbling slabs, wind and scanner drones",
      "Power orbs: Slow-mo, Auto-perfect and Widen",
      "Block skins and skies to unlock with gems",
    ],
    tips: [
      "Tap slightly before the slab lines up if you keep landing late. Then hold that rhythm.",
      "Chase perfects when your slab gets small. Three in a row is the only way to win space back.",
      "Read the chips under your height before you drop, so wind or ice does not surprise you.",
      "Wait for a drone's beam to leave the tower. There is no rush while it is scanning.",
    ],
    faq: [
      { q: "How do I get a perfect drop?", a: "Drop the slab so it lines up exactly with the one below. Three perfects in a row make your slab start growing back." },
      { q: "Does Stack Tower need a powerful phone?", a: "It is a light 3D game that runs in the browser, with nothing to install." },
    ],
  },

  "helix-drop": {
    kind: "3D helix tower game",
    intro: [
      "Helix Drop is a 3D arcade game about falling. A ball bounces on a spiral tower and you spin the tower underneath it so the ball drops through the gaps, floor after floor. Land on a red slab and the run is over.",
      "Bold play pays off. Fall three floors without bouncing and the ball becomes a fireball that smashes through the next floor, red slabs included. New floor types keep arriving, from jelly pads and spike traps to ghost and glass floors.",
    ],
    features: [
      "100 levels plus an Endless mode",
      "Fireball smashes after a three-floor fall",
      "Spinning floors, jelly pads, spike traps, blades and sliders",
      "Shields, drills, gems and ten ball skins",
      "Drag or arrow-key control",
    ],
    tips: [
      "Look two floors down. A long fall is only worth it if you know where you will land.",
      "Stop spinning and let the ball bounce while you study a tricky floor.",
      "Use a fireball to skip floors that are mostly red.",
      "Save drills for floors with blades or sliders, where waiting is the riskier choice.",
    ],
    faq: [
      { q: "How do I turn the ball into a fireball?", a: "Fall through three floors in a row without bouncing. The next floor it hits is smashed." },
      { q: "How do I get three stars?", a: "Finish the level, finish it without a revive, and collect every gem." },
    ],
  },

  "fickle-floor": {
    kind: "troll platformer",
    intro: [
      "Fickle Floor is a one-screen platformer where the room cheats. The door is right there, but the floor drops away, spikes pop up, the ceiling comes down or the door simply runs off. You die, you learn the trick and you try again.",
      "Restarts are instant, which is what makes it fun rather than cruel. Sixty hand-made rooms across six worlds each hide their own surprise, and later worlds flip gravity, reverse your controls, turn off the lights and freeze the floor.",
    ],
    features: [
      "60 rooms in six worlds, from Meadow to The Void",
      "Moving doors, falling floors, pop-up spikes and crushing ceilings",
      "Gravity flips, reversed controls, darkness and ice",
      "Keyboard controls and on-screen buttons for phones",
      "Instant restarts and a fewest-deaths record for every room",
    ],
    tips: [
      "Assume the obvious path is the trap. Step forward, then stop and see what moves.",
      "Tap jump for a short hop. A full jump often carries you straight into a surprise.",
      "Read the status pill under the top bar. It warns you when the rules of a room have changed.",
      "Each death teaches one trap. Change one thing at a time on the next try.",
    ],
    faq: [
      { q: "What is a troll platformer?", a: "A platform game built to surprise you: safe-looking floors and doors turn out to be traps, and the fun is in learning each trick." },
      { q: "Can every room be beaten?", a: "Yes. Each room has been checked by a solver using the game's own rules." },
    ],
  },

  "crowd-surge": {
    kind: "3D crowd runner",
    intro: [
      "Crowd Surge is a 3D runner where your score is the size of your crowd. You steer left and right through number gates that add, subtract, multiply or divide your runners, and pick up idle runners along the way.",
      "The arithmetic happens at speed. A multiply gate beats an add gate when your crowd is large, and the other way round when it is small. Dodge the saws, crush rival crowds, storm the fort and climb the multiplier steps at the end.",
    ],
    features: [
      "Five island tracks: Lagoon Run, Coral Coast, Candy Cove, Frost Bay and Ember Isle",
      "Number gates that add, subtract, multiply and divide",
      "Spinning bars, saws, spike pads and giant hammers",
      "Rival crowds, a fort to storm and ten multiplier steps",
      "Coins to spend on crowd skins",
    ],
    tips: [
      "Do the sum before the gate: ×2 is better than +10 only once you have more than ten runners.",
      "A thinner path past a hazard can save more runners than any gate gives back.",
      "Recruit idle runners early, so multiply gates have more to work with.",
      "Arrive at the fort with a surplus. Every runner left over helps you climb another step.",
    ],
    faq: [
      { q: "Is Crowd Surge a maths game?", a: "It is an arcade runner first, but picking gates is quick mental arithmetic with adding, subtracting, multiplying and dividing." },
      { q: "Can I play it with one hand?", a: "Yes. You only need to drag left and right." },
    ],
  },
};
