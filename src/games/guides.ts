/**
 * The article section of each game's guide page (/game/<slug>): one angle that is specific to that game, under its own
 * heading. Like seo.ts, describe only what the game really does. Every live game should have an entry.
 */
export interface GameGuide {
  heading: string;
  paragraphs: string[];
}

export const GAME_GUIDES: Record<string, GameGuide> = {
  "2048": {
    heading: "The corner strategy for 2048",
    paragraphs: [
      "Most good 2048 games look alike: the biggest tile sits in one corner and never leaves it. Choose a corner, say bottom left, and play down and left as long as either one moves something. Press right when you are stuck, and press up only when nothing else works, because up is the move that lets a new 2 slip in under your biggest tile.",
      "Next, build a chain. Keep the bottom row in falling order, such as 512, 256, 128 and 64, and feed the small end. When another 64 arrives, the whole row folds up in four moves. If a small tile does get trapped in the corner, stop chasing points and clear the tiles around it first, or spend an undo while the mistake is still fresh.",
    ],
  },
  sunpane: {
    heading: "How to last longer in Sunpane",
    paragraphs: [
      "Space is your real score. Build from the edges and corners, where a piece has fewer open sides, and keep the middle of the board free for the big ones. Before you set a piece, ask what it leaves behind: one smooth empty area is worth much more than the same number of squares scattered about.",
      "Then learn to use the streak. It survives two pieces without a line, so you don't have to clear every turn. Get two or three lines almost full, finish one, place a piece that prepares the next, and finish that one. A double line at a streak of five is worth as much as fifteen single lines.",
    ],
  },
  jigsaw: {
    heading: "How to finish a big jigsaw faster",
    paragraphs: [
      "Start with the frame. Switch on Edges and the tray shows only the pieces with a straight side. Place the four corners, then work along each side. With the frame done, every other piece has something to line up with.",
      "Next, work by colour instead of by position. Pull out the pieces of one clear thing, such as a red roof or a beak, and join them on the free part of the table. Joined pieces move together, so you can drag the finished part into place in one go. Keep plain areas such as sky, water and grass for last, when only a few shapes are left to try.",
    ],
  },
  "last-card": {
    heading: "How to win more rounds of Last Card",
    paragraphs: [
      "Wild cards always fit, so they are worth most at the end. Play your ordinary cards first and hold a wild back as your way out. When you do have a choice of colours, stay with the one you hold most of, and use a matching number to steer back to it when someone changes the colour.",
      "Watch the numbers beside the faces. While everyone holds five or more cards, keep your Skips and draw cards. Once the player after you is down to two, spend them at once. If you win, you score what the others still hold, and if you lose, only the round is gone. So there is no reason to save a +4 for later when someone is about to go out.",
    ],
  },
  chess: {
    heading: "How to climb the ladder of chess bots",
    paragraphs: [
      "Start with the bot just above the last one you beat. Pip (400) and Dana (800) lose because they leave pieces where you can take them, so before every move ask one question: what can be captured, by them and by me? That alone wins most games up to Otis (1200). Mei (1500) and Ravi (1800) rarely give anything away for free. Against them, develop every piece, castle early and look for forks and pins.",
      "Ingrid (2100) and Octavia (2450) punish small mistakes, so play them with a long clock first. When you lose, open the review and look for the first move marked with a question mark. The green arrow shows what would have been better. Fixing one kind of mistake per game takes you further than playing ten more games the same way.",
    ],
  },
  carrom: {
    heading: "How to win more boards of Carrom",
    paragraphs: [
      "Think of the line first and the power second. For a coin to go into a pocket, the striker has to touch it on the side exactly opposite that pocket. Slide the striker along the base line until the striker, that point on the coin and the pocket are nearly in one line. Straight shots forgive a small mistake, thin ones don't. Most misses come from hitting too hard: a gentle stroke drops into the pocket, where a fast one knocks off the frame, and it leaves your other coins where they were.",
      "Then plan for the queen. Nobody can finish while the queen is on the board, and it has to be covered at once with one of your own coins. So go for the queen when you already have an easy coin waiting at a pocket, and don't leave it until you have only one coin left. When nothing is on, push one of your coins to the mouth of a pocket or leave your rival's coins behind the base line, where they can only be reached off the frame.",
    ],
  },
  "business-tycoon": {
    heading: "How to win more games of Business Tycoon",
    paragraphs: [
      "Early on, buy nearly everything you land on. A single city earns little, but every city you own is one that nobody else can use to complete a region, and it is worth something in a trade later. The regions on the left side of the board are a good place to build, because players come past them on their way out of jail. The third house is where rent jumps, so three houses on a cheap region usually earn more than one house on a dear one.",
      "Regions are rarely completed by dice alone, so trade. Look for a swap that completes a region for you and a weaker one for the other player, and add money if you have to. Then keep some cash back: look at who owns the squares ahead of you, and hold enough for the worst rent you could meet. If you run short, take loans on single cities first. Selling houses gives back only half of what they cost.",
    ],
  },
  deedhaven: {
    heading: "How to win more games of Deedhaven",
    paragraphs: [
      "Two plots of a district are already enough to build two floors on each, so go for pairs early. The second floor is where rent starts to hurt, and a pair with two floors on each plot earns well long before anybody has a whole district. Hold on to a single plot in a district that a rival is collecting: without it they can never build higher than two floors.",
      "Keep at least one wind token in hand. It takes you past a tall house, onto a plot you need, or out of the fog, and a double or a stop at the Breakwater brings a new one. When you reach Lantern Square, hang the lanterns where your own floors are, or take them away from a rival's best street. And in an auction, write down what the plot is worth to you, not a little less than its price: you have only one bid.",
    ],
  },
  "moon-market": {
    heading: "How to win more games of Moon Market",
    paragraphs: [
      "Put money in the till early. You pay fees from your till first, so a few coins there keep your stalls where they are. Small coins are worth keeping, because nobody gives change: if you owe two and have only a five, the five is gone. A spare action card makes good money too when you can't use it.",
      "Full lanes are safe from Sneak and Odd Swap, so finish a lane rather than start three. Once you have two full lanes, everybody will turn on you: hold a Shoo! in your hand, put a Night Guard in your best lane, and try to keep the last stall you need in your hand until you can open it and win in the same turn. And watch the moon. A Rush Hour under the full moon brings two moons more from every rival.",
    ],
  },
  ludo: {
    heading: "How to win more games of Ludo",
    paragraphs: [
      "You can't choose the roll, but nearly always you can choose the token. Before you move, look at the six squares behind each of your tokens. An opponent standing there needs just one number to send yours back. Leave the token on a star alone, and move the one that is in danger. When nothing is in danger, get a second and a third token out, because with more tokens on the board you can use more of your rolls.",
      "A capture costs your opponent every step that token has made, and it gives you another roll. So the best target is the token that is nearly home, not the one that has just started. Towards the end, bring your tokens into the home column at different distances from the middle. Then two or three different numbers help you, and you don't have to wait for a single one.",
    ],
  },
  "kettle-corps": {
    heading: "How to win more matches in Kettle Corps",
    paragraphs: [
      "Steam is worth more than health. With a full tank you can climb away, dash out of a blast or get above somebody; with an empty one you are a pot on the floor. So fly in short puffs, land to refill before a fight rather than during it, and learn where the floor vents are: they lift you and fill the tank in a second or two.",
      "Fight at the distance your weapon likes. A Pepper Mill is deadly at arm's length and useless across the yard, and a Long Needle is the other way round, so carry one for near and one for far and swap before you turn the corner. When somebody fires a rocket at you, don't run in a straight line. Dash sideways, or face it and swing the skillet: a shot you bat back counts as yours.",
    ],
  },
  "hill-hopper": {
    heading: "How to drive further in Hill Hopper",
    paragraphs: [
      "Holding the gas all the way ends most runs early. Pulling hard lifts the front wheels, and on a steep slope that is enough to tip you over backwards. Let go for a moment when the nose starts to climb away from the hill, then press again once the front wheels are down. If you lose speed halfway up, don't fight it: roll back with the brake and take a longer run-up.",
      "In the air the pedals steer. Gas lifts the nose and the brake drops it, so use short taps to match the slope you are about to land on. Both wheels touching down together keeps your speed, while landing on the nose throws it away. With your first coins, buy engine and fuel tank levels for the jeep you have. A vehicle that reaches two more fuel cans each run soon pays for the next scene.",
    ],
  },
  ninefold: {
    heading: "How to get better at Sudoku, world by world",
    paragraphs: [
      "In Daybreak and Meadow, one habit takes you far. Take a number, say 4, and look at a box without one. The 4s in the rows and columns around it rule out most cells, and often a single cell is left. Go through all nine numbers like that, then start over, because every number you placed changes the picture. When a hint says that a number has only one place it can go, this is what it means.",
      "From Lagoon on, that runs dry and notes become useful. Two patterns open many grids. If a number fits only in one line of a box, you can remove it from the rest of that line. And if two cells of a row, column or box hold the same two notes, no other cell there can have either number. Ember and Aurora add patterns across the whole grid, such as the X-wing, where one number is limited to the same two columns in two rows.",
    ],
  },
  wordgrove: {
    heading: "How to score more in Wordgrove",
    paragraphs: [
      "Points come from the squares more than the letters. Before you look for long words, look for the double and triple word squares the board leaves open, and for ways to reach them. A short word that crosses a triple word square often beats a long word in the middle. Heavy letters such as Z, Q and X are worth most on a letter square that also forms two words.",
      "Learn the two-letter words. They let you lay a word parallel to another and score every pair you make. Keep a rack that mixes vowels and consonants, play duplicate letters early and hold an S or a wild tile for a play that uses all seven tiles. In a duel, avoid opening a triple word square that the bot can reach next turn.",
    ],
  },
  guesswork: {
    heading: "How to find the word in fewer guesses",
    paragraphs: [
      "Treat your first two guesses as questions, not attempts. A first word with three vowels or with R, S, T, L and N tells you a lot about the shape of the answer, and a second word made of five different letters covers most of the rest of the common ones. Even when you could already guess a real candidate, five fresh letters often save you a guess later.",
      "Then use every colour. Green letters are fixed, gold letters belong somewhere you have not put them yet, and grey letters are gone. Before typing, list the words that fit all three. When several fit and they differ in only one letter, such as LIGHT, MIGHT, NIGHT and SIGHT, spend one guess on a word that tests several of those letters at once instead of trying them one by one. Hard mode does not allow that, which is why it is hard.",
    ],
  },
  hangman: {
    heading: "Which letters to guess first in Hangman",
    paragraphs: [
      "Every right letter gives you information, and every wrong one costs one of six tries. So begin with letters that are in many words: E, A, R, T, O, I, N and S. Two vowels in the right places often show the shape of the word, and the category does the rest. As soon as you can think of real words that fit, stop following the list and test those.",
      "The length of the word changes the plan. The Easy words have only three or four letters, so a letter from the list can easily miss. Start with the one-word hint instead, and think of short words that fit it. The Hard words have seven letters or more. There the usual letters nearly always hit something, and endings such as ING, ER or TION give you several at once. Read the meaning after each round, because a word you have just learned is a word you will know next time.",
    ],
  },
  "marble-mosaic": {
    heading: "How to find the shortest way in Marble Mosaic",
    paragraphs: [
      "The marble cannot stop where you like, so stop thinking in tiles and start thinking in stopping points. From any spot there are at most four places the next roll can end. Follow them in your head and even a big board shrinks to a short list of stops. Solving a level means visiting them in an order that covers every lane between them.",
      "For three stars, work backwards. Find the tiles that only one lane can paint, usually a dead end or a lane along the edge. That lane must be part of every solution, so ask how you get to it. When two such lanes lie far apart, try to save one of them for last, because then you never have to come back out.",
    ],
  },
  skyfin: {
    heading: "How to get past 25 points in Skyfin",
    paragraphs: [
      "Many runs end because of one tap too many. Each tap gives the same upward speed, however fast the fish was falling, so there is no need to panic when it drops quickly: one tap always catches it. Let it sink until it is just under the middle of the gap, tap once, and you pass through with room above and below.",
      "From about a dozen points on, some spires move. Their gap swings slowly up and down, so do not aim at where it is now but at where it will be when you get there. If a low gap follows a high one, stop tapping as soon as your tail is clear of the first spire, because the way down takes time.",
    ],
  },
  "hedgerow-run": {
    heading: "How to run further in Hedgerow Run",
    paragraphs: [
      "Most runs end on the second obstacle of a pair, not the first. After you dodge something, look straight ahead to the next row before you relax. Each row always leaves you a way through: a free lane, a bale you can jump or bunting you can roll under. Carts and tractors are the only things you have to go around, so when you see one, move early and pick the lane you want to be in after it, not just the one next to you.",
      "Use the carts. A ramp in front of a cart takes you onto its top, where the coins are and where nothing low can trip you. From the top you can drop into any lane. Save the jump for the far end of the last cart so you land running. With spring boots you can jump onto a cart from the lane, which turns a wall of carts into a road. And finish your missions: every set of three adds one to your multiplier, and later in a run that is worth far more than coins.",
    ],
  },
  "beasts-vs-aliens": {
    heading: "How to hold the lanes in Beasts vs Aliens",
    paragraphs: [
      "Spend the quiet start on energy. Two or three hens in the back column before the first alien arrives pay for every shooter you need later, and at night, when nothing falls from the sky, a cow is worth her price. Collect every egg as soon as it lands: energy left on the field fades away.",
      "Then read the alien list before the level. Shields mean llamas, Saucers mean owls or bees, Cloakers mean a glowbug in the middle lanes, and a Gobbler means a bear or a lot of firepower. Put tortoises a few tiles in front of your shooters so aliens stop where every quill can reach them, and keep the hay rollers for emergencies: a level won without them is worth three stars.",
    ],
  },
  "snakes-and-ladders": {
    heading: "How to get the most out of Snakes & Ladders",
    paragraphs: [
      "Every roll is pure luck, so the choices that matter are made before the game starts. Pick Meadow for a quick, friendly game with lots of ladders, Jungle for the classic mix and Volcano when you want long snakes and big swings. With Exact roll you must hit 100 exactly, which makes the last row tense; Bounce back keeps everyone moving but can drop you onto the snakes near the top.",
      "Stars come from how few rolls you need to win alone against the bots. A six lets you roll again but still counts as a roll, so a lucky streak of sixes is the fastest way to three stars. The Fast button halves the waiting while the bots play, and a game left halfway is saved, so you can come back to it later.",
    ],
  },
  "corner-pocket": {
    heading: "How to run more balls in Corner Pocket",
    paragraphs: [
      "Potting one ball is only half of a good shot. The other half is where the cue ball stops. Hit the cue ball in the middle and it stops or drifts a little to the side. Hit it high and it runs on after the hit, low and it comes back. Before you shoot, choose the ball you want next, and use just enough power to leave the cue ball on an easy angle for it.",
      "Use less power than you think you need. A slow ball that touches the edge of a pocket often still drops, while a fast one rattles and stays out. Save the full pull for the break. In 8 Ball, look for the balls that are stuck on a cushion or behind others and deal with them early, while you still have simple shots to come back to. Clearing only the easy balls leaves you with the hard ones and opens the table for the other side.",
    ],
  },
  "hop-and-crown": {
    heading: "How to win more games of checkers",
    paragraphs: [
      "Because jumps are compulsory, every piece you offer is an order. Before each move, look at which jumps it opens for the bot and where its piece would land. Giving up one piece is a good trade when it drags an enemy piece to a square from which you can jump two. The same rule works against you, so be suspicious of a free piece.",
      "Keep your back row at home as long as you can, because a full back row stops the bot from crowning. Move your pieces in pairs, so that the square behind each one is covered, and head for the middle, where a piece has two ways forward. Pieces on the edge cannot be jumped but have only one. Once you are ahead, trade piece for piece: three against two is much easier to win than eight against seven.",
    ],
  },
  "oak-and-ivory": {
    heading: "How to win more games of backgammon",
    paragraphs: [
      "The opening rolls decide a lot. With 3 and 1, 4 and 2, 6 and 1 or 5 and 3, make a new point in or near your home board. Every point you hold there is a wall the bot must get past, and when you hit one of its checkers, a strong home board can keep it on the bar for turns.",
      "Count the race. When your pip count is well below the bot's, stop hitting and simply bring everything home safely. When you are behind, keep two checkers back on a point in the bot's home board and wait for a shot. Leave single checkers only where few rolls can reach them, and never where a 6 and 1 hits them.",
    ],
  },
  "dots-and-boxes": {
    heading: "How to win more games of Dots and Boxes",
    paragraphs: [
      "Early on, the only rule is not to draw the third side of a box. Each such line gives the next player a free box and another turn. The board slowly fills with boxes that have two sides, and the lines in between join into chains. When every safe line is used up, the player who has to move must open a chain and give it away.",
      "That makes the order of the safe lines the real game. Try to leave your opponent without a safe line, and think about how many long chains the board will have. When a long chain is opened for you, take all of it unless more chains are left. Then take all but the last two boxes and draw the line that hands those two back. You lose two boxes, but your opponent has to open the next chain.",
    ],
  },
  "crater-duel": {
    heading: "How to win more rounds of Crater Duel",
    paragraphs: [
      "Treat the first shot as a measurement, not an attack. Choose a middle angle, fire, and look at the cross where it landed. Then change only one thing, the power, and use Last to bring the angle back. Two or three shots like that put you on target, and each one costs you the least, because the Pebble never runs out. Check the wind arrow before each shot, and give a shell more or less power when the wind is strong.",
      "Then use the ground. A trench or a Burrower under a tank makes it fall, and a hill of dirt buries it, so its next shots blow up inside the heap. Keep the strong weapons for the moments they matter: a Colossus when a tank is low, a Seeker over a hill, a Roller down a slope towards a tank in a valley. When your health is low, a force field or repair kit is worth a whole turn.",
    ],
  },
  broadside: {
    heading: "Choosing your opponent in Broadside",
    paragraphs: [
      "The four ranks play very differently. The Recruit fires at random, so it is a good place to learn the controls. The Officer sweeps a checkerboard and finishes what it finds. The Captain works out every place your ships could still be, and the Admiral adds sonar reads, well-timed heavy weapons and a fleet hidden to be hard to find.",
      "None of them peek at your board. Each rank only knows its own hits, misses and sunk ships, so when the Admiral finds you it is reasoning, not cheating. Want more room to hide? Move from the 8×8 grid up towards 14×14, where the fleet grows from four ships to eight.",
    ],
  },
  "mind-meter": {
    heading: "What the nine Mind Meter tests tell you",
    paragraphs: [
      "Lightning Reflex and Target Rush are about speed and accuracy. Echo Pads, Digit Span, Flash Grid, Word Vault and Chimp Challenge are memory tests, each with a different thing to hold: a sequence, numbers, a picture, words or positions. Color Clash tests focus, and Tap Storm counts how fast you can tap.",
      "Treat the results as a snapshot, not a verdict. Sleep, practice, focus and even the device you use all change a score. The useful comparison is with yourself: take the same test on the same device over a few weeks and watch your personal best move.",
    ],
  },
  "knuckle-riot": {
    heading: "How to win more fights in Knuckle Riot",
    paragraphs: [
      "Learn one combo and use it everywhere. Punch twice, then hold down and press smash to launch. Keep up held and you jump after them, where punch, kick and smash still connect, and the smash drives them into the floor hard enough to bounce. Later hits in a combo do less damage, so three or four good ones are often better than ten small ones.",
      "Defence is a game of three answers. Holding away blocks, but low kicks need a crouching block and the overhead punch needs a standing one. A throw beats any block, so throw someone who won't stop guarding, and press throw yourself to escape one. Block in the last instant before a hit and you get a perfect guard: it adds a chunk of super meter and leaves them open. Near a wall, finish with a smash. They splat against it and you get another free hit.",
    ],
  },
  farwheel: {
    heading: "How to go further in Farwheel",
    paragraphs: [
      "Start with the waystations. Driving up to one fills the tank and saves a checkpoint, and its garage sells the six parts. Buy a charge cell first: boosting and flying both drink from the same blue ring, and drifting through a bend on the way refills it. Scan whenever the button is ready. It puts places within a kilometre and a half on your map, and the first scan of each plant and animal is worth 25 points.",
      "Relics are what take you to other worlds. Old monoliths give one each, and so does the first time you finish a sky run: hop off the ramp, hold the button to open the wings and follow the hoops, each of which tops up your charge. Carry three relics to a star gate and it wakes. Before you drive through, make a camp. You can travel back to camps and waystations from the map at any time, and every world you have seen stays in your journal.",
    ],
  },
  "bumper-cup": {
    heading: "How to score more goals in Bumper Cup",
    paragraphs: [
      "Most goals come from the second touch, not the first. At the kick-off a spring throws the ball up, and both cars race for it. If you are sure to be second, don't go: hang back a car length or two and meet the ball where it comes down. When you do go, aim to hit the side of the ball that faces away from their goal, and flip as you arrive. A jump, then a second press while steering at the ball, turns a soft bump into a shot.",
      "Use the arena. In Copper Canyon the ball always rolls home to the middle, so wait on the slope above it. On Frost Fair you slide for a long way, so turn early and let the hill do the braking. In Moon Park the ball stays up for ages: get on the wall, jump off and fly. Everywhere, come back through the boost pads on your own side, because a defender with a full tank can reach nearly anything.",
    ],
  },
  gulpington: {
    heading: "How to grow faster in Gulpington",
    paragraphs: [
      "The first twenty seconds are about numbers. Cones, flower pots and pigeons are tiny bites, but there are rows of them along the pavements, so steer down a street and take a whole line in one pass. Keep moving: a hole that stops to wait for one thing loses to a hole that eats ten small ones on the way past.",
      "After that, always eat near the top of your size. One car grows you more than a street of cones, and one house more than a car park. The dotted ring shows what is almost in reach, so eat small things around it until the ring is full, then take it. Look at the names over the rivals too. Red ones are bigger and will swallow you, green ones are smaller and worth chasing when they are close. In the last twenty seconds, forget the small things and go from building to building.",
    ],
  },
  solitaire: {
    heading: "How to win more games of Solitaire",
    paragraphs: [
      "Turn over the face-down cards first. They are what stands between you and the win, so when two moves are possible, take the one that uncovers a card, and begin with the columns that hide the most. Don't empty a column until you have a king to put there, because nothing else can go in it. If you have a choice of kings, pick the colour that gives your loose queens and jacks a home.",
      "Aces and twos can always go up at once. Be slower with the rest: a black 6 sent up too early can't hold the red 5 you need to move. In draw three, look through the whole stock once before you play from it, and remember that every card you take changes which ones come up next time. Since every deal here can be won, being stuck means there was a better move earlier, so go back and find it.",
    ],
  },
  "ronin-rush": {
    heading: "How to run farther in Ronin Rush",
    paragraphs: [
      "Read the marks, not the traps. Every obstacle carries a sign for the move it needs: an arrow up to jump, two arrows for a double jump, an arrow down to slide, and a red double arrow to dash. Look at the next sign while you are still landing, and you always know what comes. Most runs end because of a hurried second move, so let one finish before you start the next.",
      "Your dash is the strongest tool and the easiest to waste. It breaks spikes, wheels and blades too, but the red walls leave you no other way, so jump whatever you can jump and keep the dash ready. Coins matter for more than outfits: 12 of them make a shield, and a shield is one free mistake. In an Oni fight, count the diamonds. The first two Oni need two reflected fireballs and every third one needs three.",
    ],
  },
  "orbital-pinball": {
    heading: "How to keep a rally going in Orbital Pinball",
    paragraphs: [
      "Watch the ball as it comes out of a side lane. Raise the near flipper early to slow it down. A brief release lets it roll toward the tip for a new angle.",
      "During multiball, focus on the ball closest to the drain. The star bumpers often keep the other balls busy while you line up your next shot.",
    ],
  },
  "pen-fight": {
    heading: "How to win a pen fight",
    paragraphs: [
      "Think of each flick as two questions: where does their pen go, and where does mine stop? Beginners only ask the first one. A hard straight hit moves the other pen well, but if you miss by a finger, your own pen sails off the desk. Use about two thirds of the power until you can hit reliably, and keep full power for when their pen lies near an edge.",
      "The spin is what decides matches. Tap near an end of your pen before you pull, and the flick turns it into a sweeping bar that covers a much wider path. That is the right shot when the other pen lies far away or at an awkward angle. When it lies right in front of you, hit through the middle instead, because a straight push gives it more speed. Win in 7 flicks or fewer without losing a round, and the rung gives you all three stars.",
    ],
  },
  "full-send-racing": {
    heading: "How to win your first races in Full Send Racing",
    paragraphs: [
      "Win the start. Hold the gas through the red lights and press nitro at the moment they turn green. That alone usually takes you past two or three cars. Then stay off the grass: a small lift of the gas before a tight bend costs far less than the seconds you lose climbing back onto the road.",
      "From there it is all about the drift. Turn in, hold the drift button, and keep steering gently into the bend while the bar fills. Blue is a small boost, orange a bigger one, and pink the biggest. Do not chase pink in a short bend, because a blue boost on the exit beats a pink one into the barrier. Save the nitro for straights, and use it on the last lap when the bots push hardest.",
    ],
  },
  fuseline: {
    heading: "How to win more rounds in Fuseline",
    paragraphs: [
      "Most rounds are lost by moving and shooting at once. Walk up to a corner, stop, and only then fire three to five shots at head height. If they miss, step back behind the wall instead of holding the trigger: the first shots of a burst are by far the most accurate. Ten minutes on the Aim Range with one rifle teaches you how far to pull down, and that carries over to every match, because the recoil is always the same.",
      "Then play the clock. As an attacker you only need the bomb down: once it is planted, the defenders have 40 seconds and must come to you, so pick a spot with a clear view of it and wait. As a defender, stay alive. When the time runs out without a plant, the round is yours, so hold one angle, listen, and fall back to your teammates when two attackers show up at once.",
    ],
  },
  "lumo-leap": {
    heading: "How to cross more rows in Lumo Leap",
    paragraphs: [
      "Hop in short bursts. A garden is the only row where nothing can hit you, so use it to read the next few lanes: how fast the bugs are, which way they go, and where the pads on the river will be by the time you get there. Then cross the whole stretch in one go. Stopping halfway over a road is much riskier than waiting one more second in the grass.",
      "Use the sides, but not the edges. Hopping one step left or right often opens a gap that would take seconds to arrive on its own, and it keeps you moving while the Gloom climbs. Near the edge of a river you have only a moment before the current carries you off, so always ride toward the middle. If a run ends early, look at what caught you: bugs mean you hopped too soon, the Gloom means you waited too long.",
    ],
  },
  dunefall: {
    heading: "How to sweep more sand in Dunefall",
    paragraphs: [
      "Think in bands, not rows. A sweep only needs one color to touch both walls without a break, and the band can be as thin or as crooked as you like. Lay blocks flat, keep each color in its own layer across the glass, and use the Next preview to see which layer the block after this one belongs to. A block that is the wrong color for every layer is best dropped in a corner, where it breaks the fewest bands.",
      "Let the sand do some of the work. Grains roll down every slope, so a block dropped beside a band of its color spreads into it and can close a gap at a wall by itself. The big scores come from chains: when one band goes, everything above it pours down, and if two layers of a color were only kept apart by that band, they can meet and be swept as well, for twice the points.",
    ],
  },
  dockfall: {
    heading: "How to stack longer in Dockfall",
    paragraphs: [
      "Keep the top of the stack flat. A flat top takes almost any piece, while towers and deep gaps wait for one that may be a while coming. Leave one column open at the side, usually the right, and build the other nine up four rows high. Then stand a long container in the gap and all four rows go at once, for eight times the points of a single row.",
      "Most runs end because of holes, not speed. Before you drop a piece, look at what it covers: an empty cell under a container can't be filled until everything above it is gone. If nothing fits well, put the piece in Hold and take the next one, and read the Next list so you always know where the piece after this one will go. When the stack gets high, forget the big clears and take any row you can.",
    ],
  },
  patchlands: {
    heading: "How to claim more land in Patchlands",
    paragraphs: [
      "Every trip is a bet. The longer your thread, the more land you close in, and the longer anyone can snip it. Early on, take many small bites right along your own edge: a shallow loop ten steps wide is nearly as good as a deep one and you are never far from home. Go deep only when you have looked around and nobody is near, or with waxed thread, which cannot be snipped until it wears off.",
      "Rivals are weakest when they are greedy. The pips under a name show a rival's level. Rookies and Stitchers wander a long way out and often miss you coming, so wait at the edge of their patch and cross the thread behind them. Tailors turn for home as soon as you move in, so cut off the short way back instead of chasing. Snippers and Masters come for your thread, and the best answer is to be standing on your own land when they arrive: on home ground, a head-on bump goes your way.",
    ],
  },
  "coil-clash": {
    heading: "How to survive longer in Coil Clash",
    paragraphs: [
      "Early in a run, length matters more than kills. Collect pellets away from the busiest part of the hexagon until you are long enough to make a loop. Only then is it worth boosting in front of another head, because a failed cut at small size costs you the whole run.",
      "Once you are large, your body is the weapon. Curl around a smaller snake and tighten the circle slowly, keeping your own head on the outside. Watch for Hunters and Elites while you do it, since they look for exactly the moment you are busy.",
    ],
  },
  "snake-fill": {
    heading: "Can you fill the whole board in Snake Fill?",
    paragraphs: [
      "Yes, and it is the real challenge of the game. Early on, take the shortest line to each fruit and build combos. Somewhere past a quarter of the board, switch to patient, regular sweeps so that the empty space stays in one piece instead of breaking into pockets you cannot leave.",
      "Each medal marks a step on the way: bronze at 25%, silver at 50%, gold at 75% and a crown for every tile. Garden is the friendliest world for a first crown, because its edges wrap around and give you an escape that the walled worlds do not.",
    ],
  },
  "knife-toss": {
    heading: "Reading the spin in Knife Toss",
    paragraphs: [
      "Every target has a personality. Steady ones only ask you to space your throws. Swinging ones change direction, so throw near the turn when they move slowest. Stop-and-go targets give you a clear window, and jumpy ones reverse each time a knife lands, which means your second throw needs a fresh look.",
      "Obstacles change where you can aim rather than when. A steel plate bounces your knife off, and a circling pebble blocks the lane for a moment, so let it pass first. Ten bosses mix these tricks, and beating each one for the first time gives you its knife.",
    ],
  },
  "stack-tower": {
    heading: "Building a taller tower in Stack Tower",
    paragraphs: [
      "Height comes from protecting your slab's size. A small overhang on each drop feels harmless, but it adds up until there is barely anything to land on. Slow down your eyes, not your finger: watch the edge of the moving slab rather than its middle and tap as it meets the edge below.",
      "Special slabs ask for a second look. Ice keeps sliding after the drop, crumbling slabs lose their ends unless the drop is perfect, and heavy slabs count as two floors. Golden slabs pay gems for a perfect, and gems buy revives, block skins and skies.",
    ],
  },
  "helix-drop": {
    heading: "When to be bold in Helix Drop",
    paragraphs: [
      "Beginners move one floor at a time, which is safe on calm levels. The faster way down is to line up gaps so the ball falls three floors and turns into a fireball. It clears the next floor whatever is on it, which makes a long drop both a shortcut and a shield.",
      "On levels with spike traps, sweeping blades or ghost floors, patience beats speed. Let the ball bounce, watch the pattern repeat once and then spin. Gems sit above the gaps, so three-star runs usually mean choosing the route with the gem rather than the widest hole.",
    ],
  },
  "fickle-floor": {
    heading: "Why Fickle Floor is fun to lose",
    paragraphs: [
      "A normal platformer tests your jumping. Fickle Floor tests your trust. Each room sets up something that looks familiar and then breaks the rule you were relying on, so the first death is often a laugh and the second is a plan.",
      "Because a room fits on one screen and restarts at once, you can experiment freely. Six worlds, Meadow, Dunes, Lilac Caves, Frostbite, Ember and The Void, introduce new tricks in turn, and your fewest deaths in each room are saved if you want to come back and do it cleanly.",
    ],
  },
  "crowd-surge": {
    heading: "Winning strategy for Crowd Surge",
    paragraphs: [
      "Think of the track as a running total. Add gates are strongest at the start, while your crowd is small. Multiply gates are strongest once you have numbers. A subtract gate is sometimes better than a divide gate, so read both sides instead of just avoiding red.",
      "Then protect what you have. Saws and hammers take only the runners they touch, so a tight line through a gap keeps your total high for the fort. Whoever survives the final fight climbs the multiplier steps, and more runners means more coins for new skins.",
    ],
  },
  "rink-rush": {
    heading: "Working up the Rink Rush career",
    paragraphs: [
      "The career is 25 matches, five in each tier, ending every tier with a boss. Rookies give you time to learn how the puck comes off the rails. Pros punish straight shots, so from there on start using angles. Against Aces and Elites, a bank shot from an unexpected side scores more often than raw power.",
      "Quick match lets you practise against any tier, first to 3, 5, 7 or 10, without touching your career stars. It is the easiest way to learn a Legend's speed before you meet one with three stars on the line.",
    ],
  },
  "sticker-slide": {
    heading: "A sliding puzzle with something to collect",
    paragraphs: [
      "Classic sliding puzzles give you one picture and a single empty square. Sticker Slide keeps that satisfying shuffle and adds a reason to play the next one: every solved board puts a new sticker in your book, across five themed chapters from Cozy Critters to Dreamland.",
      "The method that works on any size is to lock in the outside first. Solve a row, stop touching it, then solve a column, and the puzzle that remains is smaller every time. Parking slots and odd board shapes change the details, but not the idea.",
    ],
  },
  tiltwood: {
    heading: "Controlling the marble in Tiltwood",
    paragraphs: [
      "A real wooden labyrinth rewards gentle hands, and so does this one. The marble keeps its speed, so think about stopping before you start moving. Most falls happen just after a straight run, when there is not enough board left to brake.",
      "Pick the control that feels natural. Tilting a phone is the closest to the real toy, a floating joystick is the steadiest on a sofa or bus, and a mouse or arrow keys work well on a computer. You can switch and replay a level to beat its par time.",
    ],
  },
  "dig-drop": {
    heading: "How to get three stars in Dig & Drop",
    paragraphs: [
      "Three stars go to the runs that move the least sand. That changes how you play: instead of clearing wide channels, you look for the one cut that starts a ball rolling and lets the slope do the rest.",
      "A good habit is to solve a level first and improve it second. Once you know which colour has to go first, restart and cut shorter lines in that order. If two colours keep mixing, send one all the way home before you open the path for the next.",
    ],
  },
  "pipe-bloom": {
    heading: "Planning a garden in Pipe Bloom",
    paragraphs: [
      "Most boards allow several routes, which is what makes par interesting. The first route that waters the flowers is rarely the cheapest. Count the taps each pipe would need along two different paths and you will often find the longer-looking one wins.",
      "New obstacles arrive one at a time across the 50 levels: rocks, bolted pipes, cracked pipes, one-way pipes, ice and linked gears. Because water flows live, you can always test an idea and see where it leaks, then undo for free.",
    ],
  },
  "loot-lasso": {
    heading: "Drawing the perfect loop in Loot Lasso",
    paragraphs: [
      "Think of the rope as the outline of a bag. Everything inside comes up with you, so the shape matters as much as the reach. A neat loop with a few narrow bends beats a wide circle that scoops up boots and tin cans along with the gems.",
      "The three worlds, Dusty Dunes, Bramble Meadow and Canyon Sunset, add hazards that attack the rope rather than Rocco. Check where saws travel and when fire vents flare before you draw, because a loop is only as good as its weakest stretch.",
    ],
  },
  mowbot: {
    heading: "Thinking in slides: how to solve Mowbot",
    paragraphs: [
      "The robot never stops halfway, so the lawn is really a map of stopping points. Trace where each swipe would end, then where you could go from there. Patches that only one slide can reach decide the order of the whole solution.",
      "Later gardens add tiles that change the rules of a slide: mud stops you early, arrow pads push you, portals move you and a button swings the gates. Because undo is free, the quickest way to learn a new tile is simply to roll over it and watch.",
    ],
  },
  "tile-tales": {
    heading: "A calmer kind of jigsaw",
    paragraphs: [
      "Tile Tales sits between a jigsaw and a swap puzzle. There are no loose pieces to lose and nothing to rotate, yet you still get the small click of pieces joining, because matching neighbours snap together wherever they are on the board.",
      "That makes it a good game to wind down with, or to do alongside a child. Each of the ten scenes is busy with details, so start with something easy to name, a window, a face or a lantern, and grow the picture outward from it.",
    ],
  },
  "water-sort": {
    heading: "How to solve hard water sort levels",
    paragraphs: [
      "Hard levels are decided by your empty tubes. Before the first pour, look for a move that empties a tube completely, because an empty tube can hold any colour and gives you room to fix mistakes. A pour that only moves a colour sideways is usually wasted.",
      "With hidden \"?\" layers you cannot plan the whole board, so plan to learn it: uncover layers while keeping one tube free, then use undo to go back and pour in a better order now that you know what was underneath.",
    ],
  },
  "buzz-off": {
    heading: "Drawing a shield that holds",
    paragraphs: [
      "Your line is a solid object the moment you let go, so draw it the way you would build a shelter. Ask where its weight will rest. Two supports and a low shape survive a pushing swarm far better than a tall, thin wall.",
      "Terrain does half the work if you let it. A ledge can be your roof, a wall can be one whole side, and a short line across a gap may be all that is needed. Using less ink is also how you earn the third star.",
    ],
  },
  trail: {
    heading: "How to solve number path puzzles",
    paragraphs: [
      "Guessing from the number 1 works on a 4×4 board and fails on an 8×8. The better method is to fill in what cannot be any other way: corners, squares hemmed in by walls and corridors one square wide. Those short pieces then join up into the full route.",
      "Keep checking that the empty squares still form one connected area. If your line splits the board in two, one side can never be reached, so undo straight away. That single habit solves most levels that look impossible.",
    ],
  },
  twofold: {
    heading: "Planning your merges in Twofold",
    paragraphs: [
      "Every merge removes one tile and leaves a hole behind. The board only stays solvable while the tiles that remain can still reach each other, so think of each move as choosing where the next gap will be.",
      "It helps to work backwards. The last tile is made from two halves of its value, each made from two halves again. Find the groups on the board that can build those halves side by side, and merge each group towards the other.",
    ],
  },
  wordwind: {
    heading: "A word search where the path is the puzzle",
    paragraphs: [
      "In a normal word search you hunt for straight lines of letters. In Wordwind you already know the region, the theme and the length, and the question is how the word twists to fill the shape. It is part vocabulary, part route finding.",
      "That makes it a gentle way to practise spelling. Say the theme out loud, list a few words with the right number of letters, then check which of them can actually be traced through neighbouring squares.",
    ],
  },
  parcel: {
    heading: "How to solve rectangle puzzles without guessing",
    paragraphs: [
      "For each clue, picture every rectangle it could be. A size clue of 6 can be 2×3, 3×2, 1×6 or 6×1, and most of those run off the grid or swallow a second clue. When only one survives, draw it.",
      "Then switch the question around and look at an awkward empty square. Ask which clues could possibly reach it. If only one can, you have learned something about that patch even before you know its full shape.",
    ],
  },
  "lumen-board": {
    heading: "Lighting every bulb in Lumen Board",
    paragraphs: [
      "Circuit puzzles look like trial and error, but most tiles have only one sensible position. Straight wires against an edge must run along it, corners must turn inwards, and every bulb needs exactly one wire feeding it.",
      "Set those certain tiles first and leave them alone. What remains is usually a small knot in the middle of the board, where you can follow the glowing current and see exactly which turn breaks the circuit.",
    ],
  },
  "tumble-brick": {
    heading: "Understanding how the brick rolls",
    paragraphs: [
      "The brick is two squares long. Standing, it covers one tile and moves to cover two. Lying, a roll along its length stands it up again, two tiles further on, while a roll sideways keeps it lying. Once that pattern clicks, you can plan whole routes in your head.",
      "Switches, fragile tiles and portals then become part of the plan. Some need the brick standing and some are only safe to cross lying down, so note the order: which bridge do you need open, and in what position will you arrive?",
    ],
  },
  glaze: {
    heading: "A puzzle for slowing down",
    paragraphs: [
      "Glaze has no timer pushing you. You turn a tile, a curve joins another, and little by little a scrambled plate becomes a pattern. When the last loose end closes, the plate fires into gold.",
      "If you like to be methodical, clear the border first and move inwards. If you prefer to drift, follow one lighter line until it closes into a loop and pick another. Both work, and hints are there if a corner will not come right.",
    ],
  },
  "sprout-splash": {
    heading: "Guiding water to the sprout",
    paragraphs: [
      "Water cannot climb, and that one rule is the whole puzzle. Picture your tunnel as a slide: every stretch must run down or level towards the pot, and rock you cannot dig forces you to plan around it.",
      "Flowers reward a longer route, hazards punish a careless one. Clear a level the simple way first, then redraw it to pass each flower. Gates let you hold water back until the rest of the path is ready.",
    ],
  },
  "neon-link": {
    heading: "How to solve connect-the-dots puzzles",
    paragraphs: [
      "The rule people forget is that every cell must be filled. A board with all pairs linked but two cells empty is not solved, so lines often need to take the scenic route on purpose.",
      "Start with what is forced. A dot in a corner has few ways out, and a pair on the edge usually belongs on the edge. After each line, check that no other pair has been cut off and no dead-end cell is left over.",
    ],
  },
  "loop-line": {
    heading: "Timing the trains in Loop Line",
    paragraphs: [
      "Because every train leaves at once and moves at the same speed, distance is time. Count the rail pieces from each station to the crossing. Equal counts mean a crash, and adding a small loop to one line shifts its arrival.",
      "Express and slow trains break the simple count, and longer trains block a crossing for longer. Change one line at a time and run it again. The crash point shows you exactly which train needs to wait and by how much.",
    ],
  },
  "still-bug": {
    heading: "A test of attention in disguise",
    paragraphs: [
      "Spotting movement is easy. Spotting the absence of movement is much harder, because your eyes keep jumping to whatever just twitched. Still Bug turns that into a game that gets sharper level by level.",
      "Try fixing your gaze on one small group and counting slowly. Any bug that moves can be crossed off. Work across the board like that and the last suspect is usually the one that has been sitting there all along.",
    ],
  },
  "fair-slice": {
    heading: "Cutting equal slices by eye",
    paragraphs: [
      "Halves and quarters are easy to judge. Thirds, fifths and sevenths are not, which is where Fair Slice gets interesting. Think of the food as a clock: three slices are twenty minutes apart, five are twelve, six are ten.",
      "Turn on the Guide option to see dashed cut lines while you practise. Once the angles feel familiar, switch it off and try the reversing knives and spinning plates, where rhythm matters as much as judgement.",
    ],
  },
  "critter-crate": {
    heading: "Packing puzzles with personality",
    paragraphs: [
      "Under the blinking foxes and sleepy pandas is a solid spatial puzzle. You are fitting shapes into a box with no gaps, the same skill used to pack a suitcase or a moving van, only cuter.",
      "It suits children and adults playing together: one can name the critter, the other can find where it goes. Early crates take three pieces, later ones twelve, and from level 16 some critters have to be turned before they fit.",
    ],
  },
  "picto-sums": {
    heading: "Why picture maths puzzles catch people out",
    paragraphs: [
      "The sums are simple. The mistakes come from looking too quickly: a bunch with three cherries in one line and two in the last, or a multiplication hiding after an addition. Picto Sums is built around exactly those details.",
      "It works well for practice because each level is short. Work out one value per line, write it in your head, and read the final line one picture at a time. From Easy to Genius there are 100 to get through.",
    ],
  },
  "brick-breach": {
    heading: "Getting the ball through the gap",
    paragraphs: [
      "Most brick breakers ask you to chip away from the outside. Here the grey wall blocks that, and the whole level hinges on one accurate shot. The paddle sets the angle: the centre sends the ball straight, the edges send it sideways.",
      "Be patient with the entry and greedy afterwards. Once inside, every brick in the ball's path breaks, so a split with ×2 or ×3 can clear large parts of the wall while you concentrate on catching what comes back out.",
    ],
  },
  "double-take": {
    heading: "How to find differences faster",
    paragraphs: [
      "Do not stare at the whole picture. Pick one object, check it in both, and move to its neighbour, going clockwise around the scene. It feels slow and it is quicker than darting about.",
      "Spot-the-difference is an easy game to share. Young children can manage the three-difference scenes, while the ten-difference ones will keep an adult looking. There is no rush, and the magnifier hint helps with the last stubborn one.",
    ],
  },
  "sizzle-sort": {
    heading: "Keeping up with the grill in Sizzle Sort",
    paragraphs: [
      "Sorting games usually let you think forever. This one has a clock, so the skill is spotting the next easy match while you finish the current one. Quick serves in a row build a combo.",
      "Do not spend every free slot at once. A full grill has nowhere to move to, while one open space lets you swap your way to three of a kind. Check what is waiting on the plate below before you clear a grill.",
    ],
  },
  stardrop: {
    heading: "How to get a high score in Veggie Drop",
    paragraphs: [
      "Merge games are won by order. Keep your largest veggie against one side of the jar and line up the next sizes beside it, so each merge lands next to the piece it will merge with next and can set off a chain.",
      "Space is your real resource. A small veggie buried under big ones never merges, so think twice before dropping into a gap you cannot refill. Keep a Hammer in reserve for the moment the pile nears the dotted line.",
    ],
  },
  snapfit: {
    heading: "Making room in Snapfit",
    paragraphs: [
      "Every picture you finish leaves the board and frees space, so the order you build them in decides how hard the level gets. Look first for the picture that needs the fewest slides, then use the room it leaves.",
      "Blocks that carry pieces of two pictures are the ones to watch. They link two goals together, and moving them for one can spoil the other. Undo is free, so test a slide and take it back if it boxes you in.",
    ],
  },
};
