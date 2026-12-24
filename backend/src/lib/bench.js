// Mind Meter (public/mind-meter): the brain tests, how each is scored and the bins its score chart uses. Scores are
// each browser's (or signed-in account's) best, so players can see where they stand among everyone else. The same list lives in the game (TESTS in public/mind-meter/game.js); keep the two in step.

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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validAnonId = (id) => typeof id === "string" && UUID.test(id);

/** How a player who is not signed in shows on the board: "Guest" and the start of their browser id. */
export const guestName = (anonId) => `Guest ${String(anonId).replace(/-/g, "").slice(0, 6).toLowerCase()}`;

/** A score as the game sends it, checked: { test, score, anonId }, or null. Any name it sends is ignored: the board
 * names players itself (routes/bench.js). */
export function parseScore(body) {
  if (!body || typeof body !== "object") return null;
  const spec = typeof body.test === "string" && Object.hasOwn(BENCH_TESTS, body.test) ? BENCH_TESTS[body.test] : null;
  const score = Number(body.score);
  if (!spec || !Number.isFinite(score) || score < spec.min || score > spec.max) return null;
  if (!validAnonId(body.anonId)) return null;
  return { test: body.test, score: Math.round(score), anonId: body.anonId.toLowerCase() };
}

/** Which bin of the test's chart a score falls in; scores past either end go in the end bins. */
export function binOf(spec, score) {
  const bins = Math.round((spec.hi - spec.lo) / spec.step);
  return Math.max(0, Math.min(bins - 1, Math.floor((score - spec.lo) / spec.step)));
}
