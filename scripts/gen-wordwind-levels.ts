/**
 * Generates src/games/wordwind/levels.ts: the open squares are tiled with snaking paths,
 * each path gets a themed word, and the candidate whose regions allow the most wrong
 * routes (for its difficulty) is kept. Deterministic (seeded).
 *   npx tsx scripts/gen-wordwind-levels.ts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { countWalks, type Difficulty, type Level, neighbours, type Word } from "../src/games/wordwind/engine";

interface Spec {
  name: string;
  theme: string;
  words: string;
  w: number;
  h: number;
  blocked: number[];
  difficulty: Difficulty;
  /** 0 = most straightforward candidate, 1 = most ambiguous. */
  pick: number;
}

const S: Spec[] = [
  { name: "Orchard", theme: "Fruit", words: "APPLE MANGO PEAR KIWI GRAPE LEMON PEACH PLUM CHERRY BANANA ORANGE MELON GUAVA PAPAYA APRICOT LIME", w: 4, h: 4, blocked: [], difficulty: "Easy", pick: 0.2 },
  { name: "Safari", theme: "Animals", words: "TIGER HORSE ZEBRA PANDA LION BEAR WOLF OTTER CAMEL RABBIT MONKEY GIRAFFE MOUSE SHEEP GOAT MOOSE LLAMA", w: 4, h: 4, blocked: [], difficulty: "Easy", pick: 0.4 },
  { name: "Paintbox", theme: "Colours", words: "BLUE GREEN PINK BLACK WHITE PURPLE YELLOW BROWN CORAL AMBER IVORY VIOLET SILVER GOLD TEAL MAROON INDIGO", w: 4, h: 5, blocked: [], difficulty: "Easy", pick: 0.4 },
  { name: "Forecast", theme: "Weather", words: "RAIN SNOW STORM CLOUD WIND SUNNY MIST FROST THUNDER BREEZE HAIL SLEET RAINBOW DRIZZLE FOGGY HUMID", w: 5, h: 4, blocked: [], difficulty: "Easy", pick: 0.5 },
  { name: "Deep Blue", theme: "Ocean", words: "WAVE SHARK WHALE CORAL SQUID CRAB TIDE REEF DOLPHIN OYSTER SEAL OCTOPUS SHELL KELP ANCHOR LOBSTER", w: 5, h: 5, blocked: [], difficulty: "Easy", pick: 0.5 },
  { name: "Liftoff", theme: "Space", words: "STAR MOON COMET ORBIT PLANET GALAXY ROCKET NEBULA MARS VENUS SATURN METEOR COSMOS PLUTO JUPITER ECLIPSE", w: 5, h: 5, blocked: [], difficulty: "Medium", pick: 0.6 },
  { name: "Encore", theme: "Music", words: "DRUM PIANO GUITAR VIOLIN FLUTE HARP TEMPO CHORD MELODY RHYTHM BASS CELLO TRUMPET SONG BANJO OBOE", w: 5, h: 6, blocked: [], difficulty: "Medium", pick: 0.6 },
  { name: "Chef's Table", theme: "Kitchen", words: "SPOON FORK KNIFE PLATE BOWL OVEN KETTLE WHISK LADLE SKILLET TOASTER APRON GRATER BLENDER SINK STOVE", w: 5, h: 6, blocked: [], difficulty: "Medium", pick: 0.7 },
  { name: "Match Day", theme: "Sports", words: "GOLF TENNIS RUGBY SOCCER HOCKEY BOXING CRICKET KARATE ROWING SKIING POLO JUDO DARTS SURFING CYCLING", w: 6, h: 5, blocked: [], difficulty: "Medium", pick: 0.7 },
  { name: "In Bloom", theme: "Garden", words: "ROSE TULIP DAISY LILY SEED SOIL HOSE RAKE SPADE ORCHID POPPY FERN HEDGE BLOOM PETAL LAWN", w: 6, h: 6, blocked: [], difficulty: "Medium", pick: 0.75 },
  { name: "Wanderlust", theme: "Travel", words: "TRAIN PLANE HOTEL TICKET PASSPORT LUGGAGE CRUISE BEACH VISA TOUR ROUTE JOURNEY ISLAND CAMERA SUITCASE", w: 6, h: 6, blocked: [0, 35], difficulty: "Hard", pick: 0.8 },
  { name: "Birdsong", theme: "Birds", words: "EAGLE ROBIN CROW DUCK SWAN PARROT FALCON PIGEON HERON STORK FINCH RAVEN PEACOCK PENGUIN SPARROW HAWK DOVE", w: 6, h: 6, blocked: [14, 21], difficulty: "Hard", pick: 0.8 },
  { name: "Treasure", theme: "Gems", words: "RUBY PEARL OPAL JADE TOPAZ EMERALD DIAMOND GARNET AMBER ONYX QUARTZ CRYSTAL AGATE JASPER SAPPHIRE", w: 6, h: 7, blocked: [0, 5, 36, 41], difficulty: "Hard", pick: 0.85 },
  { name: "Woodland", theme: "Trees", words: "PINE MAPLE BIRCH CEDAR WILLOW PALM ASPEN SPRUCE CYPRESS BAMBOO BANYAN OLIVE LARCH HAZEL POPLAR TEAK", w: 6, h: 7, blocked: [20, 21], difficulty: "Hard", pick: 0.9 },
  { name: "Sweet Tooth", theme: "Desserts", words: "CAKE TART FUDGE COOKIE DONUT MUFFIN CUPCAKE PUDDING SORBET GELATO BROWNIE WAFFLE CANDY TRUFFLE CUSTARD MOUSSE", w: 6, h: 7, blocked: [], difficulty: "Hard", pick: 0.9 },
  { name: "Anatomy", theme: "The body", words: "HEART BRAIN ELBOW KNEE ANKLE WRIST THUMB SHOULDER FINGER CHIN NOSE LUNGS SPINE TOOTH MUSCLE EYEBROW CHEEK", w: 6, h: 6, blocked: [], difficulty: "Expert", pick: 0.7 },
  { name: "Workshop", theme: "Tools", words: "HAMMER WRENCH DRILL CHISEL PLIERS LADDER SHOVEL CLAMP LEVEL NAIL SCREW BOLT RULER TROWEL PULLEY MALLET", w: 6, h: 7, blocked: [0, 41], difficulty: "Expert", pick: 0.8 },
  { name: "Wardrobe", theme: "Clothing", words: "SHIRT JEANS SCARF GLOVE JACKET SOCKS BOOTS DRESS SKIRT HOODIE SWEATER BLAZER COAT VEST SANDAL BELT POCKET", w: 6, h: 7, blocked: [], difficulty: "Expert", pick: 0.85 },
  { name: "Mood Ring", theme: "Feelings", words: "HAPPY CALM BRAVE PROUD ANGRY JOYFUL EAGER BORED CURIOUS HOPEFUL NERVOUS CHEERFUL GRATEFUL SLEEPY JOLLY CONTENT", w: 7, h: 7, blocked: [0, 6, 42, 48, 24], difficulty: "Expert", pick: 0.9 },
  { name: "Base Camp", theme: "Camping", words: "TENT LANTERN CAMPFIRE COMPASS KAYAK CANOE HIKING BACKPACK TRAIL CABIN RIVER FOREST TORCH CANTEEN SLEEPING", w: 7, h: 7, blocked: [], difficulty: "Expert", pick: 1 },
];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(a: T[], rand: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Every empty component must be big enough to hold a word. */
function componentsOk(owner: Int16Array, w: number, h: number, minLen: number): boolean {
  const seen = new Uint8Array(owner.length);
  for (let s = 0; s < owner.length; s++) {
    if (owner[s] !== -1 || seen[s]) continue;
    let size = 0;
    const st = [s];
    seen[s] = 1;
    while (st.length) {
      const c = st.pop()!;
      size++;
      for (const j of neighbours(c, w, h))
        if (owner[j] === -1 && !seen[j]) {
          seen[j] = 1;
          st.push(j);
        }
    }
    if (size < minLen) return false;
  }
  return true;
}

/** Tile every open square with paths whose lengths match unused words. */
function tile(spec: Spec, pool: string[], rand: () => number): Word[] | null {
  const { w, h } = spec;
  const owner = new Int16Array(w * h).fill(-1); // -1 empty, -2 blocked, k = path k
  for (const b of spec.blocked) owner[b] = -2;
  const minLen = Math.min(...pool.map((x) => x.length));
  const paths: number[][] = [];
  const used = new Set<string>();
  let budget = 40000;

  const place = (): boolean => {
    const p = owner.indexOf(-1);
    if (p < 0) return true;
    const lengths = shuffle([...new Set(pool.filter((x) => !used.has(x)).map((x) => x.length))], rand);
    for (const L of lengths) {
      const k = paths.length;
      const path = [p];
      owner[p] = k;
      const walk = (): boolean => {
        if (--budget < 0) return false;
        if (path.length === L) {
          if (!componentsOk(owner, w, h, minLen)) return false;
          const word = shuffle(pool.filter((x) => x.length === L && !used.has(x)), rand)[0];
          if (!word) return false;
          paths.push(path.slice());
          used.add(word);
          if (place()) {
            (paths[k] as number[] & { word?: string }).word = word;
            return true;
          }
          paths.pop();
          used.delete(word);
          return false;
        }
        const head = path[path.length - 1];
        const prev = path[path.length - 2];
        // Prefer turning: snakes that fold make regions with more than one route.
        const opts = shuffle(neighbours(head, w, h).filter((j) => owner[j] === -1), rand).sort((a, b) => {
          const straight = (j: number) => (prev !== undefined && j - head === head - prev ? 1 : 0);
          return straight(a) - straight(b) + (rand() - 0.5) * 0.8;
        });
        for (const j of opts) {
          owner[j] = k;
          path.push(j);
          if (walk()) return true;
          path.pop();
          owner[j] = -1;
          if (budget < 0) return false;
        }
        return false;
      };
      if (walk()) return true;
      owner[p] = -1;
      if (budget < 0) return false;
    }
    return false;
  };

  if (!place()) return null;
  return paths.map((pth) => {
    const word = (pth as number[] & { word?: string }).word!;
    const path = rand() < 0.5 ? pth.slice().reverse() : pth.slice();
    return { word, path };
  });
}

/** How many routes cover a region: from the marked start, or from any square when hidden. */
function ambiguity(words: Word[], w: number, h: number, hidden: boolean): { score: number; trivial: number } {
  let score = 0;
  let trivial = 0;
  for (const wd of words) {
    const n = hidden
      ? wd.path.reduce((a, c) => a + countWalks(wd.path, c, w, h, 30), 0) / 2
      : countWalks(wd.path, wd.path[0], w, h, 30);
    if (n <= 1) trivial++;
    score += Math.log2(Math.max(1, n));
  }
  return { score: score / words.length, trivial };
}

const levels: Level[] = [];
S.forEach((spec, idx) => {
  const rand = rng(424242 + idx * 104729);
  const pool = spec.words.split(" ");
  const hidden = spec.difficulty === "Expert";
  const cands: { words: Word[]; score: number; trivial: number }[] = [];
  let tries = 0;
  while (cands.length < 40 && tries < 1500) {
    tries++;
    const words = tile(spec, pool, rand);
    if (!words) continue;
    const a = ambiguity(words, spec.w, spec.h, hidden);
    // Easy levels may have a straight region or two; harder ones should not.
    const maxTrivial = spec.difficulty === "Easy" ? 1 : Math.floor(words.length / 4);
    if (a.trivial > maxTrivial) continue;
    cands.push({ words, ...a });
  }
  if (!cands.length) throw new Error(`no candidates for ${spec.name}`);
  cands.sort((a, b) => a.score - b.score);
  const chosen = cands[Math.round(spec.pick * (cands.length - 1))];
  const grid = new Array<string>(spec.w * spec.h).fill(".");
  for (const wd of chosen.words) wd.path.forEach((c, i) => (grid[c] = wd.word[i]));
  console.log(
    `${idx + 1}`.padStart(2),
    spec.name.padEnd(12),
    `${spec.w}x${spec.h}`,
    `cands=${cands.length}/${tries}`,
    `words=${chosen.words.map((x) => x.word).join(",")}`,
    `score=${chosen.score.toFixed(2)}`,
  );
  levels.push({
    id: idx + 1,
    name: spec.name,
    difficulty: spec.difficulty,
    theme: spec.theme,
    w: spec.w,
    h: spec.h,
    grid: grid.join(""),
    words: chosen.words,
    hiddenStart: hidden,
  });
});

const out = [
  "// Generated by scripts/gen-wordwind-levels.ts. Each region holds one themed word that covers every square in it.",
  'import type { Level } from "./engine";',
  "",
  "export const LEVELS: Level[] = [",
  ...levels.map((l) => `  ${JSON.stringify(l)},`),
  "];",
  "",
].join("\n");
writeFileSync(join(__dirname, "../src/games/wordwind/levels.ts"), out);
console.log("wrote", levels.length, "levels");
