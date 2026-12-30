/**
 * The category pages (/category/<slug>): one page for each kind of game that people search for.
 *
 * They are not the rows of the home page. Admins change those on /developer#order at any time, while a page that search
 * engines know has to keep its subject, and every game here has a line of its own that says why to pick it.
 * Only for the server: a client component that imports this file would send all of its text to the browser.
 * Every page needs text of its own: no sentence may be on two of them (`npm run check:categories` looks for that).
 */
import { LIVE_GAMES, type GameEntry } from "./registry";

export interface CategoryPage {
  slug: string;
  /** In breadcrumbs, the footer and links. */
  name: string;
  /** Without the site's name, which the layout adds. */
  title: string;
  heading: string;
  /** For the search result: 160 characters at most. */
  description: string;
  intro: string[];
  groups: { heading: string; text?: string; /** Slug, and what sets this game apart. */ games: [slug: string, line: string][] }[];
  faq: { q: string; a: string }[];
  /** The home page's rows whose title leads here. */
  rows: string[];
}

/** A game in several of them belongs to the first: that one is in its guide's breadcrumbs. */
export const CATEGORY_PAGES: CategoryPage[] = [
  {
    slug: "board-games",
    name: "Board games",
    title: "Board Games Online: Play Friends or the Computer",
    heading: "Board games and card games online",
    description: "Ludo, carrom, chess, checkers, backgammon and the Indian business game, against bots or friends. They open in your browser, with nothing to install.",
    intro: [
      "These are the games that usually live in a cupboard, without the setting up and the lost pieces. The bots take a seat when nobody else has time, and most games can be left halfway and finished later.",
      "Not sure where to start? With family around one tablet, take Ludo or Snakes & Ladders, which need no explaining. For a long evening of deals and rent, take Business Tycoon. If you would rather think than roll dice, go straight to Chess or Hop & Crown.",
    ],
    groups: [
      {
        heading: "Family games with dice and coins",
        games: [
          ["ludo", "Two to four players, with friends in an online room or around one screen. There is a quick version for short breaks."],
          ["business-tycoon", "The Indian business board game: 20 cities from Patna to Mumbai, rent in rupees, and hotels once a region is yours."],
          ["snakes-and-ladders", "Up to five players on one device. The Volcano board is full of long snakes, the Meadow is kind."],
          ["carrom", "Flick the striker and cover the queen. The coins slide, knock and spin as they do on a real board."],
        ],
      },
      {
        heading: "Classics to think about",
        games: [
          ["chess", "Seven bots, from a 400-rated beginner to a 2450-rated grandmaster, and a review of your moves afterwards."],
          ["hop-and-crown", "Checkers, also called draughts, against bots. Classic or flying kings, hints and undo."],
          ["oak-and-ivory", "Backgammon against a bot or a friend beside you. It shows every legal move, which helps while you learn."],
          ["dots-and-boxes", "The pencil-and-paper game. Easy to start, and full of traps on the 7x7 board."],
        ],
      },
      {
        heading: "Trading and property",
        games: [
          ["deedhaven", "A harbour town where wind tokens let you choose where you land, and auctions are bid in secret."],
          ["moon-market", "Property as a fast card game: three full lanes of stalls win, in about ten minutes."],
        ],
      },
      {
        heading: "Card games",
        games: [
          ["solitaire", "Klondike in which every deal can be won, with a new daily deal for everyone."],
          ["last-card", "Match the colour or the number, stack the draw cards, and call your last card in time."],
          ["river-rats", "Texas Hold'em with play chips against ten animals, each with a habit that gives its bluffs away."],
        ],
      },
    ],
    faq: [
      { q: "Which board games can I play online with friends?", a: "Ludo, Business Tycoon and Dots and Boxes have online rooms: one player makes a room and sends the link. The others can be played against bots, and many of them with friends on one device." },
      { q: "Which one is best for young children?", a: "Snakes & Ladders on the Meadow board. It needs no reading and no strategy, and there are more ladders than trouble." },
      { q: "What if we are only three people for a game for four?", a: "A bot takes the empty seat. In Ludo, Business Tycoon and Carrom you choose who is a person and who is a bot." },
    ],
    rows: ["board-card", "cards-games"],
  },
  {
    slug: "word-and-number-games",
    name: "Word & number games",
    title: "Word Games and Number Games Online",
    heading: "Word games and number games online",
    description: "Guess a daily five-letter word, build crosswords from tiles, solve Sudoku or merge your way to 2048. Short rounds that run in your browser.",
    intro: [
      "Some people see a word in a jumble of letters at once; others would sooner have a grid of numbers. This page has both, sorted by what you like to do with them.",
      "For five minutes a day, play the daily word in Guesswork: it is the same for everyone, so you can compare with friends. Wordgrove is the one for a long session, and Ninefold is where to go when you want quiet.",
    ],
    groups: [
      {
        heading: "Guess the word",
        games: [
          ["guesswork", "Five letters, six tries. One daily word with a streak, then free rounds for as long as you want."],
          ["hangman", "1,000 words in 35 categories. After each round you read what the word means, so it is good practice for learners of English."],
        ],
      },
      {
        heading: "Build and find words",
        games: [
          ["wordgrove", "Crossword tiles on a 15 by 15 board: 100 levels, or a full match against a bot."],
          ["wordwind", "Each outlined region hides one word of a theme. Trace it so that it winds through every square."],
          ["clackdown", "For people who type: every key you press smashes a letter. It also trains the keys you often miss."],
        ],
      },
      {
        heading: "Merge and add up numbers",
        games: [
          ["2048", "Slide, join, double. The scene climbs from the sea floor to the sun as your highest tile grows."],
          ["twofold", "Nothing slides by itself here. Merge the pairs in the right order until a single tile is left."],
          ["picto-sums", "What is a banana worth? Sums with pictures in place of numbers, and a few sly tricks."],
        ],
      },
      {
        heading: "Place numbers",
        games: [
          ["ninefold", "Sudoku with 60 puzzles, from Beginner to Master. Its hints explain the step and don't just fill it in."],
        ],
      },
    ],
    faq: [
      { q: "Is there a new word every day?", a: "Yes, in Guesswork. The word changes at midnight and is the same for every player. Clackdown has a daily set of words to type." },
      { q: "Which of these help with learning English?", a: "Hangman shows the category, a hint and the meaning of each word. Wordwind is good for vocabulary by theme, and Clackdown for spelling at speed." },
      { q: "Do I need to be good at maths for the number games?", a: "No. 2048 and Twofold only double numbers, and Ninefold needs no sums at all. Picto Sums is the one with real arithmetic." },
    ],
    rows: ["word-number"],
  },
  {
    slug: "brain-games",
    name: "Brain games",
    title: "Brain Games Online: Logic Puzzles and Memory Tests",
    heading: "Brain games: logic puzzles, memory and focus",
    description: "Train logic, memory, focus and reaction time. Line puzzles, circuits and nine quick brain tests that show how you compare with other players.",
    intro: [
      "A good brain game gives you everything you need and still makes you stop and think. Nothing on this page depends on luck: every logic puzzle here can be worked out from what is on the board.",
      "Want a number to beat? Mind Meter measures your reaction time, memory and focus. Want to be left alone with a problem? Trail and Parcel start small, and their last levels take real patience.",
    ],
    groups: [
      {
        heading: "Pure logic",
        text: "Guessing is slower than thinking in all of these.",
        games: [
          ["trail", "One line through every square, past the numbers in order. Walls make it hard."],
          ["parcel", "Cut the grid into rectangles so that each one holds a single clue."],
          ["lumen-board", "Turn the wires until every bulb is lit. Later boards have wires that lead nowhere."],
        ],
      },
      {
        heading: "Lines, loops and paths",
        games: [
          ["neon-link", "Join the pairs and fill the board. Bridges let one line pass over another."],
          ["connect-the-dots", "The same idea with 1,300 levels, so you will not run out of them this year."],
          ["glaze", "Turn the tiles until no line has a loose end. A calm one."],
          ["mowbot", "The mower rolls until something stops it. Plan the whole lawn before the first swipe."],
          ["marble-mosaic", "Roll a marble over every tile, in as few moves as you can."],
          ["pipe-bloom", "Lead water around rocks and ice to a flower bed, in as few taps as possible."],
        ],
      },
      {
        heading: "Memory, attention and speed",
        games: [
          ["mind-meter", "Nine tests, among them the chimp test, digit span and Stroop. Each shows the share of people you beat."],
          ["still-bug", "A board full of twitching insects, and one that never moves. Find it before time is up."],
          ["double-take", "Spot the difference in 14 storybook scenes, with three to ten differences each."],
        ],
      },
    ],
    faq: [
      { q: "Do brain games make you smarter?", a: "You get better at the games themselves and at tasks very close to them. Studies do not agree on whether that carries over to everyday life, so play them because you enjoy them." },
      { q: "Which test shows my reaction time?", a: "The first test in Mind Meter. It gives your time in milliseconds and compares it with other players." },
      { q: "I'm stuck on a level. What can I do?", a: "Use the hint. In Trail, Lumen Board and Neon Link it shows a correct step. The level still counts as solved, though a hint can cost you stars." },
    ],
    rows: ["brain-logic"],
  },
  {
    slug: "puzzle-games",
    name: "Puzzle games",
    title: "Puzzle Games Online: Jigsaw, Block, Sort and Slide",
    heading: "Puzzle games to play in your browser",
    description: "Jigsaws from 12 to 300 pieces, water sorting, falling blocks, sand to dig and sweets to match. Pick a puzzle by mood and start in seconds.",
    intro: [
      "\"Puzzle\" can mean an hour with a jigsaw or a falling block that needs an answer now. So this page is sorted by how the puzzle feels to play, not by how hard it is.",
      "If you want no pressure, choose the jigsaws or Water Sort: nothing moves until you do. If you like to watch a plan come true, dig a tunnel in Trickle or set up the dominoes in Knock-On. The falling blocks are for when you want your hands busy.",
    ],
    groups: [
      {
        heading: "Jigsaws and picture puzzles",
        games: [
          ["jigsaw", "20 photos, each at six sizes from 12 to 300 pieces. An unfinished one waits for you."],
          ["last-piece", "Painted pictures at a table with company: work together, race, or send everyone away."],
          ["tile-tales", "Swap square tiles. The ones that belong together snap into one piece."],
          ["sticker-slide", "Slide numbered tiles into place and keep the picture as a sticker."],
          ["snapfit", "Blocks carry pieces of several pictures at once, and the space to move them is tight."],
        ],
      },
      {
        heading: "Sort, pack and match",
        games: [
          ["water-sort", "Pour until each tube holds one colour. Hard levels leave you a single spare tube."],
          ["critter-crate", "Foxes, pandas and frogs that have to fit in a cardboard crate."],
          ["pick-and-mix", "Match three in a sweet shop: 1,000 levels, no lives to run out and nothing to buy."],
        ],
      },
      {
        heading: "Set it up and watch it go",
        games: [
          ["dig-drop", "Dig through the sand so that every ball rolls into the matching jar."],
          ["trickle", "250 levels of sand and marbles, with portals, belts and dynamite."],
          ["knock-on", "Fill the gaps in a line of dominoes, push once and hope for the bell."],
          ["loot-lasso", "Draw one loop of rope around the gems and leave the bombs outside it."],
          ["slackwater", "The city moves only when you step, so there is always time to look first."],
        ],
      },
      {
        heading: "Blocks",
        games: [
          ["sunpane", "Place three blocks at a time on an 8 by 8 board. No timer."],
          ["dockfall", "Falling cargo and full rows, with a Calm water mode that you can't lose."],
          ["dunefall", "Blocks crumble into sand when they land. Join one colour from wall to wall."],
          ["jelly-stack", "Soft jelly that wobbles, melts together and bursts."],
        ],
      },
    ],
    faq: [
      { q: "Which puzzle has the most levels?", a: "Pick & Mix with 1,000, then Trickle with 250. In the brain games, Connect the Dots has 1,300." },
      { q: "Which puzzles have no time limit?", a: "The jigsaws, Water Sort, Sunpane, Slackwater and Pick & Mix. In Dockfall, choose Calm water." },
      { q: "Can I continue a jigsaw another day?", a: "Yes. The table is kept in your browser on that device, with every piece where you left it." },
    ],
    rows: ["puzzle", "block-games"],
  },
  {
    slug: "racing-and-sports-games",
    name: "Racing & sports games",
    title: "Racing Games and Sports Games Online",
    heading: "Racing and sports games in your browser",
    description: "Drift through 3D tracks, climb hills on one tank of fuel, or play pool, air hockey and car football. For keyboard, touch or gamepad.",
    intro: [
      "Everything here is about timing: when to brake, when to boost, how hard to hit. A race or a match takes a few minutes, and the bots come in several levels, so you can lose politely at first.",
      "Full Send Racing is the one for speed and Hill Hopper the one for balance. Farwheel has no finish line at all, just a road to follow. On the sports side, Corner Pocket rewards a steady hand and Rink Rush a quick one.",
    ],
    groups: [
      {
        heading: "Driving",
        games: [
          ["full-send-racing", "Ten 3D tracks against seven bots, twelve cars to upgrade and paint, and a new circuit every day."],
          ["hill-hopper", "Gas, brake and a tank that runs dry. Tilt in the air to land on your wheels."],
          ["farwheel", "Open worlds without an edge, for driving with no goal but the next hill."],
        ],
      },
      {
        heading: "Ball, puck and cue",
        games: [
          ["bumper-cup", "Football with dodgem cars that can drive up the walls. 1 v 1 or 2 v 2."],
          ["corner-pocket", "Pool with spin: 8 Ball, 9 Ball, or Cutthroat for three players."],
          ["rink-rush", "Air hockey against 25 bots in five tiers. The Legends play bank shots at full power."],
        ],
      },
      {
        heading: "With your phone as the controller",
        games: [
          ["handset", "Open it on a big screen, scan the code, and swing your phone as a cricket bat, a bowling ball or a steering wheel."],
        ],
      },
    ],
    faq: [
      { q: "What can I do when a game stutters?", a: "Close other tabs first. Farwheel also has a Low graphics setting. Hill Hopper is seen from the side and asks less of your device than the 3D games." },
      { q: "Can I use a gamepad?", a: "Yes, in Full Send Racing, Farwheel and Bumper Cup. In Bumper Cup two players can use one each." },
      { q: "Which racing game works best on a phone?", a: "Hill Hopper: it has only two pedals. It can be played upright or sideways." },
    ],
    rows: ["racing-sports"],
  },
  {
    slug: "two-player-games",
    name: "2 player games",
    title: "2 Player Games Online: On One Device or by Link",
    heading: "2 player games: on one screen or online",
    description: "Games for two on one phone, tablet or keyboard, and games a friend joins with a link. Pen fights, tank duels, sea battles, ludo and more.",
    intro: [
      "First question: are you in the same room? If yes, you need one device, and the games below say whether you take turns on it or share a keyboard. If not, choose one with an online room: you send a link, your friend opens it, and neither of you needs an account.",
      "For a quick argument to settle, Pen Fight is over in minutes. Blind Salvo and Broadside suit two people who like to outwit each other. For shouting at the screen, share a keyboard in Knuckle Riot.",
    ],
    groups: [
      {
        heading: "Online, with a link",
        text: "Each of you plays on your own phone or computer.",
        games: [
          ["blind-salvo", "Hunt a hidden fleet on ten seas, each with its own rule, from pack ice to a rubber duck decoy."],
          ["patchlands", "Loop your thread to claim land, and snip your friend's when it is loose. Up to eight people."],
          ["ludo", "Make a room, and let bots take the yards that nobody wants."],
          ["dots-and-boxes", "One line each, box after box. A small board takes only a few minutes."],
          ["business-tycoon", "Longer, with trades to argue about. Bots can take the empty seats."],
        ],
      },
      {
        heading: "Take turns on one device",
        text: "One phone or tablet that goes back and forth.",
        games: [
          ["pen-fight", "The game from Indian classrooms: flick your pen and knock the other one off the desk."],
          ["crater-duel", "Two tanks, 20 weapons and ground that keeps the craters."],
          ["potshot", "Wind-up tanks with 66 silly weapons. Most points in ten volleys wins."],
          ["broadside", "The classic sea battle. A cover screen hides the boards while you pass the device."],
          ["oak-and-ivory", "Backgammon: Ivory plays from the bottom, Ebony from the top."],
          ["carrom", "Pass the striker back and forth. With four people you play in pairs."],
          ["corner-pocket", "A frame of pool. Hand over the cue when you miss."],
        ],
      },
      {
        heading: "Share a keyboard",
        text: "Both at the same time, on a computer.",
        games: [
          ["knuckle-riot", "A 3D fight on a rooftop. One player uses the letters on the left, the other the arrow keys."],
          ["bumper-cup", "Car football. Two gamepads work as well."],
        ],
      },
    ],
    faq: [
      { q: "How does a friend join my game?", a: "Choose to play with friends, make a room and send the link. When your friend opens it, they are at your table. If someone loses the connection, a bot plays for them until they are back." },
      { q: "Which two-player games work on one phone?", a: "Pen Fight, Crater Duel, Potshot, Broadside, Oak & Ivory, Carrom, Corner Pocket, Ludo and Dots and Boxes. Knuckle Riot and the two-player mode of Bumper Cup need a keyboard or gamepads." },
      { q: "Can more than two people play?", a: "Yes. Ludo, Business Tycoon and Dots and Boxes take up to four, and Patchlands up to eight." },
    ],
    rows: ["two-player", "online"],
  },
];

export const categoryPath = (slug: string) => `/category/${slug}`;

const bySlug = new Map(LIVE_GAMES.map((g) => [g.slug, g]));

/** The page's groups with their games. One that left the site is skipped. */
export const pageGroups = (page: CategoryPage) =>
  page.groups
    .map((group) => ({ ...group, games: group.games.flatMap(([slug, line]) => (bySlug.has(slug) ? [{ game: bySlug.get(slug)!, line }] : [])) }))
    .filter((group) => group.games.length > 0);

/** Every game of a page once, in its order. */
export const pageGames = (page: CategoryPage): GameEntry[] => pageGroups(page).flatMap((group) => group.games.map((g) => g.game));

/** The page a game belongs to, if there is one. */
export const pageOfGame = (slug: string) => CATEGORY_PAGES.find((page) => page.groups.some((group) => group.games.some(([s]) => s === slug)));

/** The page behind each row of the home page that has one, by the row's id. */
export const ROW_PAGES: Record<string, string> = Object.fromEntries(CATEGORY_PAGES.flatMap((page) => page.rows.map((id) => [id, categoryPath(page.slug)])));
