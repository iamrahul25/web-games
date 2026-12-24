/**
 * The site's game search. Every word has to match something about a game: its name, tags, tagline, description or the
 * extra words below. Games whose name or tags match come first. Only when nothing matches are typing mistakes allowed.
 * Results show on every key press, so the last word counts as unfinished until a space follows it.
 */
import { LIVE_GAMES, type GameEntry } from "./registry";

/** Words people add that don't narrow anything down: "free snake games online" means "snake". */
const FILLER = new Set("a an and the of to for in on with my me i free online play playing game fun best new top browser web level oolo".split(" "));

/** Other spellings of the same word. */
const SAME: Record<string, string> = { color: "colour", colored: "coloured", maths: "math", mathematics: "math", zigsaw: "jigsaw" };

/** Words players use that a game's own texts don't have. */
const EXTRA: Record<string, string> = {
  "2048": "merge merging slide sliding swipe double endless high score",
  jigsaw: "picture photo image piece",
  chess: "checkmate king queen knight bishop rook pawn computer bot elo rating opponent classic",
  snapfit: "jigsaw",
  sunpane: "blast brick grid fit drag tile endless high score",
  "ronin-rush": "ninja samurai shinobi katana sword japan japanese runner running run endless infinite jump slide dash dodge obstacle rooftop roof parkour vector subway surfers temple run geometry dash demon yokai boss side scroller sidescroller ink reflex reflexes",
  "orbital-pinball": "pinball endless high score space cadet 3d arcade flippers bumpers multiball windows xp",
  "pen-fight": "pen fighting pen flick pens pencil india indian school classroom desk bench nostalgia childhood 90s bottle flip carrom marbles kanche slingshot knock off push off sumo physics turn based two player 2 player local multiplayer same screen friend dangal kalam eraser fight rubber fight notebook backbencher",
  "full-send-racing": "need for speed nfs asphalt mario kart forza horizon gran turismo burnout trackmania madalin stunt cars smashy road road rash ridge racer outrun out run crossy traffic racer traffic rider car cars racing race racer drift drifting nitro boost driving drive speed fast 3d supercar hypercar garage tuning upgrade time attack ghost lap f1 formula kart rally highway endless takedown",
  fuseline: "counter strike counterstrike counter-strike cs csgo cs2 cs 1.6 valorant krunker standoff critical ops cod call of duty warzone battlefield rainbow six fps first person shooter shooting gun guns rifle sniper pistol bomb defuse defusal plant bots bot soldier army war tactical team deathmatch tdm gun game survival waves aim trainer recoil pc phone 3d",
  "lumo-leap": "crossy road crossyroad frogger frog chicken cross crossing road street traffic lane lanes hop hopping jump jumper endless runner river log logs lily pad train rail animal bug bugs ladybug cute casual 3d one tap swipe high score",
  dunefall: "sand sandtris sand tetris tetris tetromino falling fall drop block blocks brick bricks colour color colors colours match grains pour crumble desert dune dunes physics endless high score relaxing",
  gulpington: "hole.io hole io holeio hole holes black hole blackhole swallow swallowing eat eating eater devour gulp grow growing bigger biggest city town village building buildings house car cars cone cones destroy destruction rivals bots bot arena timed two minutes 3d donut county",
  solitaire: "klondike patience cards card deck draw one three stock waste foundation tableau king queen jack ace suits hearts spades clubs diamonds windows classic solitare soliter daily winnable single player",
  dockfall: "tetris tetromino falling fall drop brick bricks row rows line lines stack stacking container containers cargo crate crane harbour harbor port dock ship retro endless high score sprint timed relaxing",
  "last-card": "uno cards colour number wild skip reverse draw stack four five player bots family party",
  "crater-duel": "tank tanks artillery cannon shoot shooter war battle bots angle power wind weapons bomb crater two player multiplayer friends",
  carrom: "carom karrom carrum caroom board striker coins queen flick finger pool pocket disc india two three four player bots friends family party multiplayer classic",
  "business-tycoon": "business game vyapar vyapari monopoly india indian city cities property properties land rent rupee rupees money hotel house trade auction dice mumbai delhi two three four player bots friends family party multiplayer classic",
  deedhaven: "harbour harbor haven property properties trading deeds land rent plots houses build floors auction bid trade dice landlord real estate town boats otter crab puffin frog two three four player bots friends family party multiplayer",
  "kettle-corps": "shooter shooting shoot gun guns jetpack jet fly arena platform 2d side view run and gun battle fight war deathmatch bots robots soldier weapons rocket sniper shotgun grenade retro pixel landscape twin stick teapot kitchen",
  "hill-hopper": "hill climb climbing climber car cars jeep bike motorbike dirt motocross monster truck racer race racing drive driving driver road uphill mountain desert snow ice moon wheelie flip stunt jump fuel gas petrol coins garage upgrade suspension dog endless distance high score",
  "moon-market": "card cards deck property properties set collection collect sets deal rent fee fees steal swap trade block money bank market bazaar night stalls fox owl raccoon hedgehog two three four player bots family party quick",
  ludo: "parchisi parcheesi pachisi dice die token pawn race king computer bots friends two three four player party multiplayer kids",
  "hop-and-crown": "checkers checker draughts draught chequers dama damas board king kings crown jump jumps capture flying black white red computer bot bots opponent classic kids",
  "oak-and-ivory": "backgammon back gammon tavla nardy nard dice die checkers bear off gammon match points doubles bar blot bot bots computer two player pass and play board wood classic",
  "dots-and-boxes": "dots boxes squares pencil paper line grid territory two three four player bots friends party multiplayer kids classic chain",
  ninefold: "sudoku number numbers 9x9 grid logic digits soduku sudoko suduku math classic notes pencil",
  wordgrove: "word words crossword tiles tile letters letter rack board spelling vocabulary anagram bingo bonus double triple score bot bots computer match levels english",
  guesswork: "wordle word words guess guessing five 5 letter letters daily puzzle vocabulary spelling green gold yellow grey tiles hard mode streak unlimited english",
  hangman: "hang man guess letter spelling vocabulary alphabet stick figure word generator kids english",
  "marble-mosaic": "maze paint painting colour roll rolling ball slide sliding swipe roller splat ice fill",
  skyfin: "flappy bird flap fly flying fish tap one button endless jump high score sky wings",
  "hedgerow-run": "endless runner run running lane lanes three 3 subway surfers temple run swipe jump roll slide dodge hare rabbit fox badger hedgehog farm country hay cart tractor goose geese coins magnet missions multiplier high score",
  "beasts-vs-aliens": "tower defense defence lane lanes td farm animals aliens ufo barn hen chicken cow porcupine owl llama bee bear tortoise skunk mole rooster goat strategy waves boss mothership",
  "snakes-and-ladders": "snakes and ladders snake ladder chutes and ladders chutes moksha patam saanp seedi sap sidi dice die roll board race 100 kids family bots friends two three four five player party multiplayer",
  "corner-pocket": "pool billiard billiards 8ball 9ball eight nine ball snooker cue stick table balls cutthroat stripes solids bots friends two three four player multiplayer sport",
  broadside: "battleship warship ship war board two player",
  "mind-meter": "reflex speed",
  "coil-clash": "worm io",
  "knuckle-riot": "fight fighter fighting fights street fighter tekken mortal kombat king of fighters beat em up brawl brawler boxing boxer wrestling wrestler karate martial arts kung fu kungfu punch kick smash combo combos juggle super ko knockout versus vs 1v1 two player 2 player arena rooftop 3d",
  farwheel: "car cars driving drive driver open world openworld explore exploration explorer adventure planet planets space sci fi alien no mans sky infinite endless procedural road trip roadtrip highway rover buggy boost jump fly flying glide wings checkpoint camp map 3d sandbox free roam scenery relaxing slow roads",
  "bumper-cup": "football soccer car cars rocket league dodgem bumper cars vehicle driving goal ball turbo boost sport match two player 2 player 2v2 tournament cup neon funfair fairground carnival",
  patchlands: "paper io paperio paper.io splix io land territory territories area grab claim capture conquer zone line trail cut fabric cloth sewing sew stitch quilt patch patchwork thread spool needle scissors arena bots bot 3d",
  "snake-fill": "worm retro",
  "knife-toss": "throw throwing target",
  "stack-tower": "block building",
  "helix-drop": "jump bounce",
  "fickle-floor": "platform jump trap",
  "crowd-surge": "run running race",
  "rink-rush": "sport",
  "brick-breach": "breakout block",
  tiltwood: "maze ball balance",
  twofold: "2048",
  trail: "maze",
  "picto-sums": "number fruit",
  "double-take": "find hidden",
  stardrop: "fruit vegetable",
  "critter-crate": "animal",
};

/** Lowercase words without accents, punctuation or a plural "s". */
function words(text: string): string[] {
  return (text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().match(/[a-z0-9]+/g) ?? []).map((w) => {
    const same = SAME[w] ?? w;
    return same.length > 3 && same.endsWith("s") && !same.endsWith("ss") ? same.slice(0, -1) : same;
  });
}

interface Field {
  words: string[];
  score: number;
  /** Letters needed before a word also matches its beginning ("sna" for snake). Long texts need more, or anything fits. */
  prefix: number;
}

const INDEX = LIVE_GAMES.map((game) => ({
  game,
  name: words(game.title).join(""),
  fields: [
    { words: words(game.title), score: 100, prefix: 1 },
    { words: words(game.tags.join(" ")), score: 60, prefix: 2 },
    { words: words(EXTRA[game.slug] ?? ""), score: 45, prefix: 3 },
    { words: words(game.tagline), score: 35, prefix: 3 },
    { words: words(game.description), score: 12, prefix: 4 },
  ] satisfies Field[],
}));

/** Whether two words are within `max` typing mistakes: a wrong, missing, extra or swapped letter. */
function close(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length] <= max;
}

/** How a word may match: "loose" ignores the letters a beginning needs, "typos" allows typing mistakes. */
type Mode = "exact" | "loose" | "typos";

function wordScore(word: string, fields: Field[], mode: Mode): number {
  let best = 0;
  for (const f of fields) {
    if (f.score <= best) continue;
    if (f.words.includes(word)) best = f.score;
    else if ((mode === "loose" || word.length >= f.prefix) && f.words.some((w) => w.startsWith(word))) best = Math.max(best, f.score * 0.8);
    // Descriptions are too long to guess in.
    else if (mode === "typos" && word.length >= 4 && f.score > 12 && f.words.some((w) => w.length >= 4 && close(word, w, word.length >= 8 ? 2 : 1))) best = Math.max(best, f.score * 0.5);
  }
  return best;
}

/** Games where every word matches, best first. */
function find(wanted: string[], mode: Mode): GameEntry[] {
  // "knifetoss" and "dig drop" both find their game by its whole name.
  const joined = wanted.join("");
  return INDEX.map(({ game, name, fields }) => {
    // Only the last word can be unfinished, so only that one may match loosely.
    const scores = wanted.map((w, i) => wordScore(w, fields, mode === "loose" && i < wanted.length - 1 ? "exact" : mode));
    const named = joined.length >= 3 && name.startsWith(joined) ? 200 : 0;
    const score = scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    return { game, score: score + named };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.game);
}

/** Games whose name, or else whose tags, have a word that starts like this. */
function startingWith(start: string): GameEntry[] {
  const inField = (n: number) => INDEX.filter(({ fields }) => fields[n].words.some((w) => w.startsWith(start))).map((e) => e.game);
  const named = inField(0);
  return named.length ? named : inField(1);
}

/** Live games that match, best first. A search of only filler words ("free games") gives every game. */
export function searchGames(query: string): GameEntry[] {
  // The games' texts say "two players".
  const typed = words(query.replace(/\b2[\s-]*(?=p(l(a(y(e(rs?)?)?)?)?)?\b)/i, "two "));
  if (!typed.length) return [];
  const last = typed[typed.length - 1];
  const unfinished = /[\p{L}\p{N}\p{M}]$/u.test(query);
  const keep = typed.filter((w) => !FILLER.has(w));
  const withoutLast = typed.slice(0, -1).filter((w) => !FILLER.has(w));

  // "to" can be the start of "tower", and "me" of "meter". If no game fits, it is the filler word after all.
  if (unfinished && FILLER.has(last)) {
    const started = startingWith(last);
    const both = withoutLast.length ? find(withoutLast, "exact").filter((g) => started.includes(g)) : started;
    if (both.length) return both;
  }
  if (!keep.length) return LIVE_GAMES;

  const exact = find(keep, "exact");
  if (exact.length) return exact;
  if (unfinished && !FILLER.has(last)) {
    const loose = find(keep, "loose");
    if (loose.length) return loose;
    // "jigs" is on its way to "jigsaw", which the games call "picture".
    const same = Object.keys(SAME).find((w) => w.startsWith(last));
    if (same) return find([...withoutLast, SAME[same]], "exact");
    // "snake fr" is on its way to "snake free".
    if ([...FILLER].some((w) => w.startsWith(last))) return withoutLast.length ? find(withoutLast, "exact") : LIVE_GAMES;
  }
  return find(keep, "typos");
}
