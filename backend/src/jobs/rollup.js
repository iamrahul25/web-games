// Nightly roll-up: turns one UTC day of attempts and activity into the daily_* stats that are kept for good.
// Raw attempts expire after 45 days, so a day must be rolled up before then; on start-up the last 7 days are
// filled in if missing. Only one server runs it at a time (job_locks).
import { addDays, dayOf } from "../lib/day.js";
import { linkAllBrowsers, WHO } from "../lib/link.js";
import { Attempt, DailyActivity, DailyGameStat, DailyLevelStat, DailySiteStat, JobLock } from "../models/telemetry.js";

const pct = (field, p) => ({ $percentile: { input: field, p, method: "approximate" } });
const countIf = (cond) => ({ $sum: { $cond: [cond, 1, 0] } });
const is = (outcome) => ({ $eq: ["$outcome", outcome] });
const firstWin = { $and: [is("win"), { $ne: ["$replay", true] }] };

export async function rollupDay(day) {
  const games = await Attempt.aggregate([
    { $match: { day } },
    {
      $group: {
        _id: "$game",
        playerIds: { $addToSet: WHO },
        attempts: { $sum: 1 },
        wins: countIf(is("win")),
        firstClears: countIf(firstWin),
        fails: countIf(is("fail")),
        restarts: countIf(is("restart")),
        quits: countIf(is("quit")),
        runs: countIf(is("end")),
        hintAttempts: countIf({ $gt: ["$hints", 0] }),
        activeMs: { $sum: "$activeMs" },
        maxLevel: { $max: { $cond: [is("win"), "$level", 0] } },
        scores: { $push: { $cond: [is("end"), "$score", "$$REMOVE"] } },
      },
    },
  ]);

  const levels = await Attempt.aggregate([
    { $match: { day, level: { $gt: 0 } } },
    {
      $group: {
        _id: { game: "$game", level: "$level" },
        playerIds: { $addToSet: WHO },
        attempts: { $sum: 1 },
        wins: countIf(is("win")),
        firstClears: countIf(firstWin),
        fails: countIf(is("fail")),
        restarts: countIf(is("restart")),
        quits: countIf(is("quit")),
        hintAttempts: countIf({ $gt: ["$hints", 0] }),
        stars1: countIf({ $and: [is("win"), { $eq: ["$stars", 1] }] }),
        stars2: countIf({ $and: [is("win"), { $eq: ["$stars", 2] }] }),
        stars3: countIf({ $and: [is("win"), { $eq: ["$stars", 3] }] }),
        activeMs: { $sum: "$activeMs" },
        clearMs: { $push: { $cond: [firstWin, { $ifNull: ["$ms", "$activeMs"] }, "$$REMOVE"] } },
        clearMoves: { $push: { $cond: [{ $and: [firstWin, { $gt: ["$moves", null] }] }, "$moves", "$$REMOVE"] } },
        retriesSum: { $sum: { $cond: [firstWin, "$retries", 0] } },
      },
    },
    {
      $set: {
        msP: pct("$clearMs", [0.25, 0.5, 0.75]),
        movesP: pct("$clearMoves", [0.25, 0.5, 0.75]),
      },
    },
    { $unset: ["clearMs", "clearMoves"] },
  ]);

  const [site] = await DailyActivity.aggregate([
    { $match: { day } },
    {
      $group: {
        _id: WHO,
        isNew: { $max: "$isNew" },
        signedIn: { $max: { $cond: [{ $ifNull: ["$userId", false] }, 1, 0] } },
        activeMs: { $sum: "$activeMs" },
        sessions: { $sum: { $size: { $ifNull: ["$sessions", []] } } },
      },
    },
    {
      $group: {
        _id: null,
        players: { $sum: 1 },
        newPlayers: countIf("$isNew"),
        signedIn: { $sum: "$signedIn" },
        activeMs: { $sum: "$activeMs" },
        sessions: { $sum: "$sessions" },
      },
    },
  ]);
  const opens = await DailyActivity.aggregate([
    { $match: { day } },
    { $project: { who: WHO, opens: { $objectToArray: { $ifNull: ["$opens", {}] } } } },
    { $unwind: "$opens" },
    { $group: { _id: { who: "$who", g: "$opens.k" }, n: { $sum: "$opens.v" } } },
    { $group: { _id: "$_id.g", opens: { $sum: "$n" }, openers: { $sum: 1 } } },
  ]);
  const opensBy = Object.fromEntries(opens.map((o) => [o._id, o]));

  const writes = [];
  const gameIds = new Set([...games.map((g) => g._id), ...Object.keys(opensBy)]);
  for (const game of gameIds) {
    const g = games.find((x) => x._id === game);
    const { playerIds = [], scores = [], ...rest } = g ?? {};
    delete rest._id;
    const sorted = scores.toSorted((a, b) => a - b);
    writes.push(
      DailyGameStat.replaceOne(
        { day, game },
        {
          day,
          game,
          players: playerIds.length,
          opens: opensBy[game]?.opens ?? 0,
          openers: opensBy[game]?.openers ?? 0,
          ...rest,
          ...(sorted.length ? { bestScore: sorted.at(-1), medianScore: sorted[Math.floor(sorted.length / 2)] } : {}),
        },
        { upsert: true },
      ),
    );
  }
  for (const l of levels) {
    const { _id: key, playerIds, msP, movesP, ...rest } = l;
    const spread = (p) => (p && p[1] !== null ? { p25: p[0], p50: p[1], p75: p[2] } : null);
    writes.push(
      DailyLevelStat.replaceOne(
        { day, game: key.game, level: key.level },
        { day, ...key, players: playerIds.length, ...rest, ms: spread(msP), moves: spread(movesP) },
        { upsert: true },
      ),
    );
  }
  const siteRest = site ?? { players: 0, newPlayers: 0, signedIn: 0, activeMs: 0, sessions: 0 };
  delete siteRest._id;
  writes.push(
    DailySiteStat.replaceOne(
      { _id: day },
      { ...siteRest, opens: opens.reduce((s, o) => s + o.opens, 0), games: gameIds.size, final: day < dayOf(Date.now()), at: new Date() },
      { upsert: true },
    ),
  );
  await Promise.all(writes);
}

async function takeLock(name, ms) {
  const now = new Date();
  try {
    await JobLock.findOneAndUpdate(
      { _id: name, $or: [{ until: { $lt: now } }, { until: { $exists: false } }] },
      { $set: { until: new Date(now.getTime() + ms) } },
      { upsert: true },
    );
    return true;
  } catch (error) {
    if (error.code === 11000) return false; // another server holds it
    throw error;
  }
}

/** Rolls up every finished day of the last `days` that has no final stats yet. */
export async function rollupMissing(days = 7) {
  if (!(await takeLock("rollup", 10 * 60 * 1000))) return [];
  const today = dayOf(Date.now());
  const done = [];
  try {
    await linkAllBrowsers().catch((error) => console.error("Could not link browsers to accounts:", error));
    for (let i = days; i >= 1; i--) {
      const day = addDays(today, -i);
      const existing = await DailySiteStat.findById(day).lean();
      if (existing?.final) continue;
      await rollupDay(day);
      done.push(day);
    }
  } finally {
    await JobLock.updateOne({ _id: "rollup" }, { $set: { until: new Date(0) } });
  }
  return done;
}

/** Runs the roll-up now and then every night at 00:10 UTC. */
export function scheduleRollups(log = console) {
  const run = () =>
    rollupMissing()
      .then((days) => days.length && log.log(`Rolled up ${days.join(", ")}`))
      .catch((error) => log.error("Roll-up failed:", error));
  const next = () => {
    const now = new Date();
    const at = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 10);
    setTimeout(() => run().finally(next), at - now.getTime()).unref();
  };
  run();
  next();
}
