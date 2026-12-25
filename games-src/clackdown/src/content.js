// Words, levels and sentences. Pure data, no DOM.
const w = (s) => s.trim().split(/\s+/);

export const SHORT = w(`bus leg coat park jar zone wolf age chair use quiz air rock horse nose barn jam plant moon nest
grass under train gold uncle farm ocean tree milk loop dust cake frog lamp jump kick desk wave fire salt bell drum
kite lion mint nail open pipe rain sofa tent vase yard bone chip door echo fish gate hand iron joke king leaf mask
note oven path ring snow toad unit vest wing yolk zero bird clay dawn easy flag glow hero idea junk kiwi luck maze
neon opal pond rope soup tile urge view wish yoga zoom brick cloud dance eagle flame ghost hotel ivory juice knife`);
export const MEDIUM = w(`bucket candle dragon engine feather garden hammer island jacket kettle ladder magnet napkin
orange pepper rabbit saddle temple violin walnut yellow zigzag anchor bottle carrot danger empire fossil goblin
hockey insect jungle kitten lizard muffin number oyster pocket quartz rocket sticky tunnel velvet window basket
camera dinner escape finger guitar harbor invent jigsaw lemon market nephew object puzzle ribbon silver thread
upside volume wizard banjo copper doodle elbow flavor gravel hollow igloo jelly koala lounge mirror nickel orbit
pickle quiver riddle shadow turtle utopia vacuum whisper yogurt zipper blanket captain diamond evening freedom`);
export const LONG = w(`adventure blueberry chocolate dangerous education fireplace greatness happiness important
jellyfish knowledge lightning marvelous nightmare operation pineapple quicksand raspberry submarine telephone
umbrella vegetable waterfall xylophone yesterday zookeeper bodyguard crocodile dragonfly explosion
furniture gymnastics harmonica invisible kangaroo labyrinth machinery newspaper orchestra porcupine questions
rectangle snowflake telescope underwater volleyball wonderful airplanes butterfly cinnamon dinosaur elephant`);

export const HOME = w(`ash dash flash glass salad flask lash shall half gala hall fall gas sag lad slash saga glad flag
flags alas ask skall gash slag jag lass dads falls halls salads flasks alfalfa hash gags sass gallas`).filter(x => !['skall', 'gallas'].includes(x));
export const TOP = w(`type quit were rope tower pretty power write outer trope proper query queue poetry pewter require
property yeti wire tire your riot quote route opera tutor pottery territory typewriter otter petty wrote trip
pout ripe tour equip upper poet europe error twirl repertoire`).filter(x => /^[qwertyuiop]+$/.test(x));
export const BOTTOM = w(`zinc vibe cabin mixer venom combo bronze zombie vaccine cinnamon bacon maximum convex banana
bomb climb comic mango lemon women number cannon carbon combine moving xenon nacho zebra bonbon cactus balcony`);
export const DOUBLES = w(`balloon coffee rabbit pizza bubble puddle giggle hammer pepper little cookie moose spoon goose
kitten puppy cherry jelly noodle bottle ladder butter mirror yellow button happy funny hobby letter tunnel zipper
wiggle dizzy buzz fizz grill skill dress floor cheese needle wheel address success`);
export const FOOD = w(`taco ramen waffle pickle bagel noodle mango burger pancake sushi pretzel curry nacho dumpling
cheese popcorn lasagna brownie omelet biscuit falafel pudding avocado spaghetti meatball croissant samosa donut
gravy sprinkle butter toast honey peanut kebab`);
export const ZOO = w(`otter panda gecko moose llama badger walrus ferret penguin lobster hamster giraffe leopard octopus
ostrich buffalo gorilla cheetah raccoon meerkat hedgehog flamingo squirrel tortoise platypus wombat jackal
yak zebra newt sloth beaver falcon parrot iguana`);
export const SPACE = w(`comet orbit lunar rocket nebula saturn meteor cosmos galaxy planet quasar eclipse gravity
stardust satellite asteroid astronaut telescope mars pluto venus rover alien crater launch vacuum pulsar horizon
spaceship supernova jupiter moonwalk zenith`);
export const SPOOKY = w(`ghost witch zombie coffin goblin vampire phantom cobweb pumpkin mummy skeleton monster haunted
cauldron midnight graveyard werewolf scream shadow curse banshee cackle crypt broom potion howl raven spider
dungeon nightmare lantern fang creak`);
export const NOISE = w(`bang crash boom splat whack thud clank crunch zap pow kaboom sizzle thump clatter rumble snap
crackle fizz whoosh splash creak buzz honk squeak clang smash plop rattle bonk jingle ding screech`);
export const TWISTY = w(`rhythm awkward zigzag sixths twelfth jukebox quizzical syzygy gazebo bookkeeper onyx pajama
rhubarb vortex wizard jinx quirky larynx kazoo buffoon fluffy bungalow kiosk haiku quartz espionage jackpot
pneumonia unknown bagpipes`);

export const ZEN = [
  'the kettle hums and the window fogs', 'slow hands find the right keys first',
  'rain taps the roof like a patient typist', 'nothing is late and nothing is waiting',
  'a quiet desk is a small kind of harbor', 'let the next word come to you',
  'warm tea and a cold morning agree', 'the cat has claimed the good chair again',
  'breathe out on every last letter', 'old trees keep excellent time',
  'the moon does its homework in the lake', 'soft shoes on a wooden floor',
  'every key is a tiny door closing gently', 'clouds have never missed a deadline',
  'bread is just flour that learned to wait', 'the lighthouse blinks and the sea nods',
  'small rivers know all the shortcuts', 'fold the day like a clean shirt',
  'somewhere a train is exactly on time', 'the garden grows while you are not looking',
  'candle light makes everything a story', 'your shoulders can come down now',
  'snow is the quietest kind of applause', 'one good word and then another',
];

export const RANDOM = [...SHORT, ...MEDIUM];
export const EVERYTHING = [...new Set([...SHORT, ...MEDIUM, ...LONG, ...FOOD, ...ZOO, ...SPACE, ...NOISE, ...TWISTY, ...DOUBLES])];

// twist: how the word misbehaves on stage. boss: the press comes down and can beat you.
const L = (name, blurb, pool, count, wpm, twist = null, boss = 0) => ({ name, blurb, pool, count, wpm, twist, boss });
export const CHAPTERS = [
  { name: 'Warm Up', levels: [
    L('First Clack', 'Short words. Break everything.', SHORT, 10, 24),
    L('Home Run', 'Fingers never leave the middle row.', HOME, 12, 25),
    L('Top Shelf', 'Everything lives on the top row.', TOP, 12, 26),
    L('Basement', 'Reach down for the awkward keys.', BOTTOM, 12, 26),
    L('Seeing Double', 'Every word has a pair in it.', DOUBLES, 13, 28),
    L('The Press', 'Smash words to hold it up. Break it to win.', SHORT, 14, 28, null, 15),
  ] },
  { name: 'Showtime', levels: [
    L('Hangry', 'Words you can eat.', FOOD, 13, 30),
    L('Sea Legs', 'The floor will not sit still.', MEDIUM, 13, 31, 'sway'),
    L('Quicksand', 'Finish the word before it sinks.', SHORT, 14, 31, 'sink'),
    L('Lights Out', 'Read ahead. Your hits are the only light.', SHORT, 14, 32, 'dark'),
    L('Zoo Escape', 'They are already out of the cages.', ZOO, 14, 33, 'hop'),
    L('Press Two', 'It learned from last time.', MEDIUM, 15, 34, null, 20),
  ] },
  { name: 'Wrong Way Up', levels: [
    L('Handstand', 'Every letter is upside down.', SHORT, 14, 34, 'flip'),
    L('Lift Off', 'Low gravity, long orbits.', SPACE, 14, 35, 'float'),
    L('Mirror Mirror', 'Letters face the other way.', MEDIUM, 14, 35, 'mirror'),
    L('Stampede', 'The word is running at you.', MEDIUM, 14, 36, 'charge'),
    L('Turnstile', 'It keeps turning. So do you.', SHORT, 15, 37, 'spin'),
    L('Press Three', 'Now it wants the furniture.', MEDIUM, 17, 38, 'sway', 25),
  ] },
  { name: 'After Dark', levels: [
    L('Haunted', 'Something is under the floor.', SPOOKY, 14, 38, 'sink'),
    L('Onomatopoeia', 'Words that already sound broken.', NOISE, 16, 40),
    L('Fine Print', 'Tiny words. Big consequences.', MEDIUM, 15, 40, 'tiny'),
    L('Long Haul', 'Nine letters or go home.', LONG, 12, 40),
    L('Night Shift', 'Dark, and they hop.', ZOO, 15, 41, 'dark'),
    L('Press Four', 'You can hear it breathing.', SPOOKY, 18, 42, 'dark', 29),
  ] },
  { name: 'Meltdown', levels: [
    L('Knuckle Knots', 'Spellings with a grudge.', TWISTY, 14, 40),
    L('Tumble Dry', 'Turning and upside down.', SHORT, 16, 44, 'spin'),
    L('Bull Run', 'Long words, short runway.', LONG, 13, 44, 'charge'),
    L('Reflections', 'Mirrored knots.', TWISTY, 14, 42, 'mirror'),
    L('Full Volume', 'A bit of everything, all at once.', EVERYTHING, 20, 48),
    L('The Last Press', 'It brought its whole weight.', [...MEDIUM, ...LONG], 24, 50, 'hop', 34),
  ] },
];
export const LEVELS = CHAPTERS.flatMap((c, ci) => c.levels.map((l, li) => ({ ...l, chapter: ci, n: li + 1 })))
  .map((l, i) => ({ ...l, id: i + 1 }));

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Endless non-repeating supply from a pool: reshuffles when empty, never the same word twice in a row.
export function deck(pool, rng = Math.random) {
  const all = [...new Set(pool)];
  let bag = [], last = '';
  return () => {
    if (!bag.length) {
      bag = [...all];
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag.length > 1 && bag[bag.length - 1] === last) bag.reverse();
    }
    return (last = bag.pop());
  };
}
export function zenDeck(rng = Math.random) {
  const next = deck(ZEN, rng); let line = [];
  return () => { if (!line.length) line = next().split(' '); return line.shift(); };
}
// Words that lean on the given letters, most of them first.
export function drillPool(letters, size = 40) {
  const set = new Set(letters.map(c => c.toLowerCase()));
  return EVERYTHING.map(x => [x, [...x].filter(c => set.has(c)).length / Math.sqrt(x.length)])
    .filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, size).map(x => x[0]);
}
