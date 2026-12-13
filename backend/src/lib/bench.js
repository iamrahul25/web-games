// Mind Meter (public/mind-meter): the brain tests, how each is scored and the bins its score chart uses. Scores are
// each device's best, kept anonymously under a generated nickname, so players can see where they stand among
// everyone else. The same list lives in the game (TESTS in public/mind-meter/game.js); keep the two in step.

/** lower: a smaller score is better (times). min/max: the range a real person can reach; anything else is dropped. */
export const BENCH_TESTS = {
  reaction: { lower: true, min: 100, max: 1500, lo: 100, hi: 700, step: 20 },
  aim: { lower: true, min: 200, max: 3000, lo: 200, hi: 1400, step: 40 },
  sequence: { lower: false, min: 0, max: 100, lo: 0, hi: 30, step: 1 },
  number: { lower: false, min: 0, max: 60, lo: 0, hi: 25, step: 1 },
  visual: { lower: false, min: 0, max: 60, lo: 0, hi: 25, step: 1 },
  verbal: { lower: false, min: 0, max: 2000, lo: 0, hi: 200, step: 5 },
  chimp: { lower: false, min: 0, max: 40, lo: 0, hi: 40, step: 1 },
  stroop: { lower: false, min: 0, max: 120, lo: 0, hi: 80, step: 2 },
  // Tap Storm: taps in 10 s, 30 s, 60 s and 10 minutes, capped at 20 taps a second (auto-clickers).
  tap10: { lower: false, min: 0, max: 200, lo: 0, hi: 200, step: 5 },
  tap30: { lower: false, min: 0, max: 600, lo: 0, hi: 450, step: 10 },
  tap60: { lower: false, min: 0, max: 1200, lo: 0, hi: 900, step: 20 },
  tap600: { lower: false, min: 0, max: 9000, lo: 0, hi: 6000, step: 100 },
};

// Nicknames are two words from these lists and a number, picked in the game. No free text, so nothing needs
// moderating.
export const NICK_ADJ = [
  "Swift", "Clever", "Brave", "Calm", "Cosmic", "Dizzy", "Electric", "Fuzzy", "Gentle", "Happy", "Jolly", "Lucky",
  "Mighty", "Neon", "Nimble", "Quiet", "Rapid", "Sneaky", "Sunny", "Turbo", "Witty", "Zippy", "Bold", "Breezy",
  "Crafty", "Daring", "Eager", "Fierce", "Golden", "Hyper", "Keen", "Lunar", "Mellow", "Noble", "Plucky", "Quirky",
  "Rocket", "Silver", "Sly", "Snappy", "Spicy", "Stellar", "Tiny", "Wild", "Wise", "Zesty",
];
export const NICK_ANIMAL = [
  "Otter", "Fox", "Panda", "Falcon", "Koala", "Tiger", "Owl", "Gecko", "Lynx", "Dolphin", "Raven", "Badger", "Bunny",
  "Cobra", "Crane", "Eagle", "Ferret", "Hedgehog", "Jaguar", "Lemur", "Llama", "Mantis", "Moose", "Narwhal", "Octopus",
  "Panther", "Parrot", "Penguin", "Puffin", "Quokka", "Seal", "Shark", "Sloth", "Squid", "Turtle", "Walrus", "Wombat",
  "Yak", "Zebra", "Axolotl", "Beaver", "Chimp", "Corgi", "Hawk", "Kiwi", "Mole",
];

const ADJ = new Set(NICK_ADJ);
const ANIMAL = new Set(NICK_ANIMAL);

export function validNick(name) {
  const m = /^([A-Za-z]+) ([A-Za-z]+) (\d{1,2})$/.exec(String(name ?? ""));
  return Boolean(m && ADJ.has(m[1]) && ANIMAL.has(m[2]));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validAnonId = (id) => typeof id === "string" && UUID.test(id);

/** A score as the game sends it, checked: { test, score, name, anonId }, or null. */
export function parseScore(body) {
  if (!body || typeof body !== "object") return null;
  const spec = BENCH_TESTS[body.test];
  const score = Number(body.score);
  if (!spec || !Number.isFinite(score) || score < spec.min || score > spec.max) return null;
  if (!validAnonId(body.anonId) || !validNick(body.name)) return null;
  return { test: body.test, score: Math.round(score), name: body.name, anonId: body.anonId.toLowerCase() };
}

/** Which bin of the test's chart a score falls in; scores past either end go in the end bins. */
export function binOf(spec, score) {
  const bins = Math.round((spec.hi - spec.lo) / spec.step);
  return Math.max(0, Math.min(bins - 1, Math.floor((score - spec.lo) / spec.step)));
}
