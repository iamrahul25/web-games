// Data for the /developer analytics dashboard. Admins only (ADMIN_EMAILS), checked on every call.
//
// Where numbers come from:
// - Players, new players, sessions, active time and retention: daily_activity (kept 90 days).
// - Attempts, clears, fails and quits: raw attempts for the last 45 days, the daily_game_stats roll-up before that.
// - Per-level detail (times, moves, stars): raw attempts, so it covers at most the last 45 days.
// - A player is an account with all its browsers, or a guest's browser (WHO in lib/link.js).
// - "Better than X%" distributions: level_histograms, all time.
import { Router } from "express";
import { ENDLESS, GAME_SLUGS } from "../games.js";
import { addDays, dayOf } from "../lib/day.js";
import { accountOfBrowser, isBrowserId } from "../lib/guest.js";
import { rowsOf, WHO } from "../lib/link.js";
import { requireAdmin } from "../middleware/admin.js";
import { ACTIVITY_KEEP_DAYS } from "../models/telemetry.js";
import {
  Attempt,
  connection,
  DailyActivity,
  DailyGameStat,
  DailySiteStat,
  LevelHistogram,
  Profile,
  statsAreRemote,
  statsReady,
  User,
} from "../lib/stats-source.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const ATTEMPT_KEEP_DAYS = 45;
const RANGES = new Set([1, 7, 30, 90]);
const MINUTE = 60 * 1000;

const countIf = (cond) => ({ $sum: { $cond: [cond, 1, 0] } });
const is = (outcome) => ({ $eq: ["$outcome", outcome] });
const firstWin = { $and: [is("win"), { $ne: ["$replay", true] }] };
const pct = (field, p) => ({ $percentile: { input: field, p, method: "approximate" } });
const ratio = (a, b) => (b > 0 ? a / b : null);
const OBJECT_ID = /^[0-9a-f]{24}$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Today, the chosen range and the period before it, as UTC days. `days` is 1 (today), 7, 30 or 90. */
function rangeOf(req) {
  const asked = Number(req.query.days);
  const days = RANGES.has(asked) ? asked : 7;
  const today = dayOf(Date.now());
  const from = addDays(today, -(days - 1));
  return {
    days,
    today,
    from,
    to: today,
    prevFrom: addDays(from, -days),
    prevTo: addDays(from, -1),
    attemptsFrom: addDays(today, -(ATTEMPT_KEEP_DAYS - 1)),
    activityFrom: addDays(today, -(ACTIVITY_KEEP_DAYS - 1)),
  };
}

/** Every day from `from` to `to`, inclusive. */
function daysBetween(from, to) {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** A time zone the browser sent, if it is a real one. Used for "when do people play". */
function zoneOf(req) {
  const tz = typeof req.query.tz === "string" ? req.query.tz : "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

const COUNT_FIELDS = ["attempts", "wins", "firstClears", "fails", "restarts", "quits", "runs", "hintAttempts", "activeMs"];
const attemptCounts = {
  attempts: { $sum: 1 },
  wins: countIf(is("win")),
  firstClears: countIf(firstWin),
  fails: countIf(is("fail")),
  restarts: countIf(is("restart")),
  quits: countIf(is("quit")),
  runs: countIf(is("end")),
  hintAttempts: countIf({ $gt: ["$hints", 0] }),
  activeMs: { $sum: { $ifNull: ["$activeMs", 0] } },
};

/**
 * Attempt counts between two days, grouped by "game", "day" or both. Recent days come from raw attempts and older
 * days from the nightly roll-up, so 90-day ranges still work after raw rows expire.
 */
async function countAttempts(from, to, by, game) {
  const attemptsFrom = addDays(dayOf(Date.now()), -(ATTEMPT_KEEP_DAYS - 1));
  const keyOf = (row) => (by === "game" ? row.game : by === "day" ? row.day : `${row.game}|${row.day}`);
  const out = new Map();
  const add = (row) => {
    const key = keyOf(row);
    const into = out.get(key) ?? { game: row.game, day: row.day, ...Object.fromEntries(COUNT_FIELDS.map((f) => [f, 0])) };
    for (const f of COUNT_FIELDS) into[f] += row[f] ?? 0;
    out.set(key, into);
  };

  const recentFrom = from > attemptsFrom ? from : attemptsFrom;
  if (recentFrom <= to) {
    const rows = await Attempt.aggregate([
      { $match: { day: { $gte: recentFrom, $lte: to }, ...(game ? { game } : {}) } },
      { $group: { _id: { game: "$game", day: "$day" }, ...attemptCounts } },
      { $replaceWith: { $mergeObjects: ["$$ROOT", "$_id"] } },
    ]);
    rows.forEach(add);
  }
  if (from < attemptsFrom) {
    const olderTo = addDays(attemptsFrom, -1) < to ? addDays(attemptsFrom, -1) : to;
    const rows = await DailyGameStat.find({ day: { $gte: from, $lte: olderTo }, ...(game ? { game } : {}) }).lean();
    rows.forEach(add);
  }
  return out;
}

function sumCounts(map) {
  const total = Object.fromEntries(COUNT_FIELDS.map((f) => [f, 0]));
  for (const row of map.values()) for (const f of COUNT_FIELDS) total[f] += row[f];
  return total;
}

/** Unique players and what they did between two days. */
async function activityTotals(from, to) {
  const [row] = await DailyActivity.aggregate([
    { $match: { day: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: WHO,
        isNew: { $max: "$isNew" },
        signedIn: { $max: { $cond: [{ $ifNull: ["$userId", false] }, 1, 0] } },
        activeMs: { $sum: "$activeMs" },
        sessions: { $sum: { $size: { $ifNull: ["$sessions", []] } } },
        days: { $addToSet: "$day" },
        opens: {
          $sum: { $reduce: { input: { $objectToArray: { $ifNull: ["$opens", {}] } }, initialValue: 0, in: { $add: ["$$value", "$$this.v"] } } },
        },
      },
    },
    {
      $group: {
        _id: null,
        players: { $sum: 1 },
        newPlayers: countIf("$isNew"),
        signedIn: { $sum: "$signedIn" },
        returning: countIf({ $gt: [{ $size: "$days" }, 1] }),
        activeMs: { $sum: "$activeMs" },
        sessions: { $sum: "$sessions" },
        opens: { $sum: "$opens" },
      },
    },
  ]);
  return row ?? { players: 0, newPlayers: 0, signedIn: 0, returning: 0, activeMs: 0, sessions: 0, opens: 0 };
}

async function countPlayers(match) {
  const [row] = await DailyActivity.aggregate([
    { $match: match },
    { $group: { _id: WHO } },
    { $count: "n" },
  ]);
  return row?.n ?? 0;
}
const uniquePlayers = (from, to) => countPlayers({ day: { $gte: from, $lte: to } });

function kpis(activity, counts) {
  return {
    players: activity.players,
    newPlayers: activity.newPlayers,
    returningPlayers: activity.players - activity.newPlayers,
    signInRate: ratio(activity.signedIn, activity.players),
    minutesPerPlayer: ratio(activity.activeMs / MINUTE, activity.players),
    sessionsPerPlayer: ratio(activity.sessions, activity.players),
    opens: activity.opens,
    attempts: counts.attempts,
    firstClears: counts.firstClears,
    clearRate: ratio(counts.wins, counts.attempts - counts.runs),
    quitRate: ratio(counts.quits, counts.attempts - counts.runs),
  };
}

/**
 * New players per day and how many came back N days later (0-14). Day 0 is the cohort size. Only days that have
 * already happened are counted, so recent cohorts carry fewer columns.
 */
async function retention(today, cohortDays) {
  const from = addDays(today, -(cohortDays - 1));
  const asDate = (s) => ({ $dateFromString: { dateString: s, format: "%Y-%m-%d" } });
  const rows = await DailyActivity.aggregate([
    { $match: { day: { $gte: from, $lte: today } } },
    { $group: { _id: WHO, newDay: { $min: { $cond: ["$isNew", "$day", null] } }, days: { $addToSet: "$day" } } },
    { $match: { newDay: { $ne: null } } },
    {
      $project: {
        newDay: 1,
        offs: { $map: { input: "$days", as: "d", in: { $dateDiff: { startDate: asDate("$newDay"), endDate: asDate("$$d"), unit: "day" } } } },
      },
    },
    { $unwind: "$offs" },
    { $match: { offs: { $gte: 0, $lte: 14 } } },
    { $group: { _id: { day: "$newDay", off: "$offs" }, n: { $sum: 1 } } },
  ]);
  const cohorts = new Map();
  for (const { _id, n } of rows) {
    const c = cohorts.get(_id.day) ?? { day: _id.day, size: 0, back: {} };
    if (_id.off === 0) c.size = n;
    else c.back[_id.off] = n;
    cohorts.set(_id.day, c);
  }
  const list = [...cohorts.values()].filter((c) => c.size > 0).sort((a, b) => (a.day < b.day ? -1 : 1));
  const curve = [];
  for (let off = 1; off <= 14; off++) {
    const eligible = list.filter((c) => addDays(c.day, off) <= today);
    const size = eligible.reduce((s, c) => s + c.size, 0);
    const back = eligible.reduce((s, c) => s + (c.back[off] ?? 0), 0);
    curve.push({ day: off, rate: ratio(back, size), cohort: size });
  }
  const daysSince = (day) => Math.round((Date.parse(today) - Date.parse(day)) / (24 * 60 * MINUTE));
  return {
    curve,
    cohorts: list.slice(-14).map((c) => ({
      day: c.day,
      size: c.size,
      rates: Array.from({ length: Math.min(7, daysSince(c.day)) }, (_, i) => ratio(c.back[i + 1] ?? 0, c.size)),
    })),
  };
}

adminRouter.get("/me", (req, res) => {
  const { _id, email, name, picture } = req.user;
  res.json({ user: { id: String(_id), email, name, picture } });
});

// Everything below reads play data.
adminRouter.use(statsReady);

adminRouter.get("/overview", async (req, res) => {
  const r = rangeOf(req);
  const tz = zoneOf(req);
  const hasPrevious = r.prevFrom >= r.activityFrom;
  const trendFrom = r.days === 1 ? addDays(r.today, -13) : r.from;
  const heatFrom = r.from > r.attemptsFrom ? r.from : r.attemptsFrom;

  const [now, prev, counts, prevCounts, trendActivity, trendAttempts, dau, wau, mau, heat, ret] = await Promise.all([
    activityTotals(r.from, r.to),
    hasPrevious ? activityTotals(r.prevFrom, r.prevTo) : null,
    countAttempts(r.from, r.to, "game").then(sumCounts),
    hasPrevious ? countAttempts(r.prevFrom, r.prevTo, "game").then(sumCounts) : null,
    DailyActivity.aggregate([
      { $match: { day: { $gte: trendFrom, $lte: r.to } } },
      {
        $group: {
          _id: { day: "$day", who: WHO },
          isNew: { $max: "$isNew" },
          activeMs: { $sum: "$activeMs" },
          sessions: { $sum: { $size: { $ifNull: ["$sessions", []] } } },
        },
      },
      {
        $group: {
          _id: "$_id.day",
          players: { $sum: 1 },
          newPlayers: countIf("$isNew"),
          activeMs: { $sum: "$activeMs" },
          sessions: { $sum: "$sessions" },
        },
      },
    ]),
    countAttempts(trendFrom, r.to, "day"),
    uniquePlayers(r.today, r.today),
    uniquePlayers(addDays(r.today, -6), r.today),
    uniquePlayers(addDays(r.today, -29), r.today),
    Attempt.aggregate([
      { $match: { day: { $gte: heatFrom, $lte: r.to } } },
      {
        $group: {
          _id: { dow: { $dayOfWeek: { date: "$at", timezone: tz } }, hour: { $hour: { date: "$at", timezone: tz } } },
          n: { $sum: 1 },
        },
      },
    ]),
    retention(r.today, Math.max(r.days, 28)),
  ]);

  const byDay = new Map(trendActivity.map((row) => [row._id, row]));
  const trend = daysBetween(trendFrom, r.to).map((day) => {
    const a = byDay.get(day) ?? {};
    const c = trendAttempts.get(day) ?? {};
    return {
      day,
      players: a.players ?? 0,
      newPlayers: a.newPlayers ?? 0,
      returningPlayers: (a.players ?? 0) - (a.newPlayers ?? 0),
      activeMinutes: Math.round((a.activeMs ?? 0) / MINUTE),
      sessions: a.sessions ?? 0,
      attempts: c.attempts ?? 0,
      firstClears: c.firstClears ?? 0,
    };
  });

  res.json({
    range: { days: r.days, from: r.from, to: r.to, previous: hasPrevious ? { from: r.prevFrom, to: r.prevTo } : null },
    kpis: kpis(now, counts),
    previous: hasPrevious ? kpis(prev, prevCounts) : null,
    stickiness: { dau, wau, mau, dauOverMau: ratio(dau, mau) },
    trend,
    // dow: 1 = Sunday ... 7 = Saturday, in the browser's time zone.
    playTimes: { tz, from: heatFrom, cells: heat.map(({ _id, n }) => ({ dow: _id.dow, hour: _id.hour, n })) },
    retention: ret,
  });
});

/** One row per game: reach, play, success, and how much players come back. */
async function gameRows(r, game) {
  const match = { day: { $gte: r.from, $lte: r.to } };
  const recentFrom = r.from > r.attemptsFrom ? r.from : r.attemptsFrom;
  const [counts, reach, opens, daily, depth] = await Promise.all([
    countAttempts(r.from, r.to, "game", game),
    DailyActivity.aggregate([
      { $match: { ...match, ...(game ? { games: game } : {}) } },
      { $unwind: "$games" },
      ...(game ? [{ $match: { games: game } }] : []),
      { $group: { _id: { a: WHO, g: "$games" }, days: { $addToSet: "$day" }, isNew: { $max: "$isNew" } } },
      { $group: { _id: "$_id.g", players: { $sum: 1 }, returners: countIf({ $gt: [{ $size: "$days" }, 1] }), newPlayers: countIf("$isNew") } },
    ]),
    DailyActivity.aggregate([
      { $match: match },
      { $project: { who: WHO, o: { $objectToArray: { $ifNull: ["$opens", {}] } } } },
      { $unwind: "$o" },
      ...(game ? [{ $match: { "o.k": game } }] : []),
      { $group: { _id: { a: "$who", g: "$o.k" }, n: { $sum: "$o.v" } } },
      { $group: { _id: "$_id.g", opens: { $sum: "$n" }, openers: { $sum: 1 } } },
    ]),
    DailyActivity.aggregate([
      { $match: { ...match, ...(game ? { games: game } : {}) } },
      { $unwind: "$games" },
      ...(game ? [{ $match: { games: game } }] : []),
      { $group: { _id: { g: "$games", d: "$day", a: WHO } } },
      { $group: { _id: { g: "$_id.g", d: "$_id.d" }, n: { $sum: 1 } } },
    ]),
    Attempt.aggregate([
      { $match: { day: { $gte: recentFrom, $lte: r.to }, outcome: "win", ...(game ? { game } : {}) } },
      { $group: { _id: { a: WHO, g: "$game" }, levels: { $addToSet: "$level" } } },
      { $group: { _id: "$_id.g", median: pct({ $size: "$levels" }, [0.5]) } },
    ]),
  ]);
  const reachBy = new Map(reach.map((row) => [row._id, row]));
  const opensBy = new Map(opens.map((row) => [row._id, row]));
  const depthBy = new Map(depth.map((row) => [row._id, row.median?.[0] ?? null]));
  const days = daysBetween(r.from, r.to);
  const dailyBy = new Map();
  for (const { _id, n } of daily) (dailyBy.get(_id.g) ?? dailyBy.set(_id.g, new Map()).get(_id.g)).set(_id.d, n);

  return (game ? [game] : [...GAME_SLUGS]).map((slug) => {
    const c = counts.get(slug) ?? Object.fromEntries(COUNT_FIELDS.map((f) => [f, 0]));
    const p = reachBy.get(slug) ?? { players: 0, returners: 0, newPlayers: 0 };
    const o = opensBy.get(slug) ?? { opens: 0, openers: 0 };
    const levelTries = c.attempts - c.runs;
    const minutesPerPlayer = ratio(c.activeMs / MINUTE, p.players);
    const returnRate = r.days > 1 ? ratio(p.returners, p.players) : null;
    const quitRate = ratio(c.quits, levelTries || c.attempts);
    // Liking: 0-100. Coming back counts most, then time spent, then not giving up. Needs a few players to mean much.
    let liking = null;
    if (p.players >= 3) {
      const time = Math.min(1, (minutesPerPlayer ?? 0) / 12);
      const stay = 1 - (quitRate ?? 0);
      liking = returnRate === null ? Math.round(100 * (0.6 * time + 0.4 * stay)) : Math.round(100 * (0.45 * returnRate + 0.35 * time + 0.2 * stay));
    }
    return {
      game: slug,
      endless: ENDLESS.has(slug),
      players: p.players,
      newPlayers: p.newPlayers,
      opens: o.opens,
      openers: o.openers,
      ...c,
      clearRate: ratio(c.wins, levelTries),
      quitRate,
      hintRate: ratio(c.hintAttempts, levelTries),
      minutesPerPlayer,
      clearsPerPlayer: ratio(c.firstClears, p.players),
      medianLevelsCleared: depthBy.get(slug) ?? null,
      returnRate,
      liking,
      daily: days.map((d) => dailyBy.get(slug)?.get(d) ?? 0),
    };
  });
}

adminRouter.get("/games", async (req, res) => {
  const r = rangeOf(req);
  res.json({ range: { days: r.days, from: r.from, to: r.to }, games: await gameRows(r) });
});

adminRouter.get("/games/:slug", async (req, res) => {
  const game = req.params.slug;
  if (!GAME_SLUGS.has(game)) return res.status(404).json({ error: "No such game" });
  const r = rangeOf(req);
  const levelFrom = r.from > r.attemptsFrom ? r.from : r.attemptsFrom;
  const levelMatch = { game, day: { $gte: levelFrom, $lte: r.to } };

  const [[summary], trendAttempts, trendActivity, levels, reasons, scores, scoreHist] = await Promise.all([
    gameRows(r, game),
    countAttempts(r.from, r.to, "day", game),
    DailyActivity.aggregate([
      { $match: { day: { $gte: r.from, $lte: r.to }, games: game } },
      { $group: { _id: { day: "$day", who: WHO }, opens: { $sum: { $ifNull: [`$opens.${game}`, 0] } } } },
      { $group: { _id: "$_id.day", players: { $sum: 1 }, opens: { $sum: "$opens" } } },
    ]),
    Attempt.aggregate([
      { $match: { ...levelMatch, level: { $gt: 0 } } },
      {
        $group: {
          _id: "$level",
          players: { $addToSet: WHO },
          clearers: { $addToSet: { $cond: [is("win"), WHO, "$$REMOVE"] } },
          ...attemptCounts,
          stars1: countIf({ $and: [is("win"), { $eq: ["$stars", 1] }] }),
          stars2: countIf({ $and: [is("win"), { $eq: ["$stars", 2] }] }),
          stars3: countIf({ $and: [is("win"), { $eq: ["$stars", 3] }] }),
          clearMs: { $push: { $cond: [firstWin, { $ifNull: ["$ms", "$activeMs"] }, "$$REMOVE"] } },
          clearMoves: { $push: { $cond: [{ $and: [firstWin, { $gt: ["$moves", null] }] }, "$moves", "$$REMOVE"] } },
          retriesSum: { $sum: { $cond: [firstWin, { $ifNull: ["$retries", 0] }, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          level: "$_id",
          players: { $size: "$players" },
          clearers: { $size: "$clearers" },
          attempts: 1,
          wins: 1,
          firstClears: 1,
          fails: 1,
          restarts: 1,
          quits: 1,
          hintAttempts: 1,
          activeMs: 1,
          stars1: 1,
          stars2: 1,
          stars3: 1,
          retriesSum: 1,
          ms: pct("$clearMs", [0.25, 0.5, 0.75]),
          moves: pct("$clearMoves", [0.25, 0.5, 0.75]),
        },
      },
      { $sort: { level: 1 } },
    ]),
    Attempt.aggregate([
      { $match: { ...levelMatch, outcome: { $in: ["fail", "quit", "restart"] } } },
      { $group: { _id: { outcome: "$outcome", reason: { $ifNull: ["$reason", "none"] } }, n: { $sum: 1 } } },
      { $sort: { n: -1 } },
    ]),
    ENDLESS.has(game)
      ? Attempt.aggregate([
          { $match: { ...levelMatch, outcome: "end", score: { $gte: 0 } } },
          { $group: { _id: null, runs: { $sum: 1 }, best: { $max: "$score" }, p: pct("$score", [0.25, 0.5, 0.75, 0.9]) } },
        ])
      : [],
    ENDLESS.has(game) ? LevelHistogram.findOne({ game, level: 0, metric: "score" }).lean() : null,
  ]);

  const activityBy = new Map(trendActivity.map((row) => [row._id, row]));
  const trend = daysBetween(r.from, r.to).map((day) => {
    const c = trendAttempts.get(day) ?? {};
    const a = activityBy.get(day) ?? {};
    return {
      day,
      players: a.players ?? 0,
      opens: a.opens ?? 0,
      attempts: c.attempts ?? 0,
      firstClears: c.firstClears ?? 0,
      activeMinutes: Math.round((c.activeMs ?? 0) / MINUTE),
    };
  });

  const spread = (p) => (p && p[1] !== null ? { p25: p[0], p50: p[1], p75: p[2] } : null);
  res.json({
    range: { days: r.days, from: r.from, to: r.to, levelsFrom: levelFrom },
    summary,
    trend,
    levels: levels.map((l) => {
      const tries = l.attempts - (l.runs ?? 0);
      return {
        ...l,
        ms: spread(l.ms),
        moves: spread(l.moves),
        clearRate: ratio(l.wins, tries),
        quitRate: ratio(l.quits, tries),
        hintRate: ratio(l.hintAttempts, tries),
        avgRetries: ratio(l.retriesSum, l.firstClears),
      };
    }),
    reasons: reasons.map(({ _id, n }) => ({ outcome: _id.outcome, reason: _id.reason, n })),
    scores: scores[0]
      ? { runs: scores[0].runs, best: scores[0].best, p25: scores[0].p[0], p50: scores[0].p[1], p75: scores[0].p[2], p90: scores[0].p[3] }
      : null,
    scoreHistogram: scoreHist ? histogramRows(scoreHist, "score") : null,
  });
});

/** Turns stored histogram buckets into ranges: times in ms (15% buckets), moves exact, scores in hundreds. */
function histogramRows(hist, metric) {
  const entries = Object.entries(hist.b ?? {})
    .map(([b, n]) => [Number(b), n])
    .sort((a, b) => a[0] - b[0]);
  return {
    n: hist.n,
    buckets: entries.map(([b, n]) => {
      if (metric === "time") return { lo: Math.round(1000 * 1.15 ** b), hi: Math.round(1000 * 1.15 ** (b + 1)), n };
      if (metric === "moves") return { lo: b, hi: b + 1, n };
      return { lo: b * 100, hi: (b + 1) * 100, n };
    }),
  };
}

adminRouter.get("/games/:slug/levels/:level", async (req, res) => {
  const game = req.params.slug;
  const level = Number(req.params.level);
  if (!GAME_SLUGS.has(game) || !Number.isInteger(level) || level < 0) return res.status(404).json({ error: "No such level" });
  const hists = await LevelHistogram.find({ game, level }).lean();
  const out = {};
  for (const h of hists) out[h.metric] = histogramRows(h, h.metric);
  res.json({ game, level, ...out });
});

adminRouter.get("/players", async (req, res) => {
  const r = rangeOf(req);
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 80) : "";
  const match = { day: { $gte: r.from, $lte: r.to } };

  if (q) {
    const re = new RegExp(escapeRegex(q), "i");
    const browser = { $regex: `^${escapeRegex(q)}` };
    const byId = OBJECT_ID.test(q) ? [{ _id: q }] : [];
    const users = await User.find({ $or: [{ email: re }, { name: re }, { anonIds: browser }, ...byId] }, { _id: 1 }).limit(50).lean();
    // An account matches with all its play; a browser id on its own only finds a guest.
    match.$or = [{ userId: { $in: users.map((u) => u._id) } }, { anonId: browser, userId: null }];
  }

  const recentFrom = r.from > r.attemptsFrom ? r.from : r.attemptsFrom;
  const [rows, totals, usersTotal, usersNew, suspects] = await Promise.all([
    DailyActivity.aggregate([
      { $match: match },
      {
        $group: {
          _id: WHO,
          days: { $addToSet: "$day" },
          activeMs: { $sum: "$activeMs" },
          sessions: { $sum: { $size: { $ifNull: ["$sessions", []] } } },
          games: { $addToSet: "$games" },
          lastAt: { $max: "$lastAt" },
          firstDay: { $min: { $cond: ["$isNew", "$day", null] } },
          userId: { $max: "$userId" },
        },
      },
      { $sort: { activeMs: -1 } },
      { $limit: 200 },
    ]),
    activityTotals(r.from, r.to),
    User.estimatedDocumentCount(),
    User.countDocuments({ createdAt: { $gte: new Date(`${r.from}T00:00:00Z`) } }),
    // Whoever syncs a made-up profile may never have opened a game, so they are not among the rows above.
    Profile.find({ $or: [{ suspect: { $ne: null } }, { hidden: true }] }, { display: 1, points: 1, hidden: 1, suspect: 1 }).sort({ "suspect.at": -1 }).limit(50).lean(),
  ]);

  const guests = rows.filter((row) => !row.userId).map((row) => row._id);
  const accounts = rows.map((row) => row.userId).filter(Boolean);
  const [play, users] = await Promise.all([
    Attempt.aggregate([
      { $match: { day: { $gte: recentFrom, $lte: r.to }, $or: [{ userId: { $in: accounts } }, { anonId: { $in: guests }, userId: null }] } },
      // A level cleared on two of a player's browsers counts once, with the better stars.
      {
        $group: {
          _id: { who: WHO, game: "$game", level: "$level" },
          cleared: { $max: { $cond: [firstWin, 1, 0] } },
          stars: { $max: { $cond: [firstWin, { $ifNull: ["$stars", 0] }, 0] } },
          attempts: { $sum: 1 },
          quits: countIf(is("quit")),
        },
      },
      { $group: { _id: "$_id.who", firstClears: { $sum: "$cleared" }, stars: { $sum: "$stars" }, attempts: { $sum: "$attempts" }, quits: { $sum: "$quits" } } },
    ]),
    User.find({ _id: { $in: accounts } }, { email: 1, name: 1, picture: 1 }).lean(),
  ]);
  const playBy = new Map(play.map((row) => [String(row._id), row]));
  const userBy = new Map(users.map((u) => [String(u._id), u]));

  res.json({
    range: { days: r.days, from: r.from, to: r.to },
    totals: { players: totals.players, newPlayers: totals.newPlayers, signedIn: totals.signedIn, accounts: usersTotal, newAccounts: usersNew },
    /** Results that look made up, and everyone hidden from the leaderboards. */
    suspects: suspects.map((s) => ({ profileId: String(s._id), name: s.display, points: s.points, hidden: s.hidden, at: s.suspect?.at ?? null, why: s.suspect?.why ?? [] })),
    profileSite: statsAreRemote() ? "https://oolo.live" : "",
    players: rows.map((row) => {
      const u = row.userId ? userBy.get(String(row.userId)) : null;
      const p = playBy.get(String(row._id)) ?? {};
      return {
        id: String(row._id),
        user: u ? { name: u.name, email: u.email, picture: u.picture } : null,
        days: row.days.length,
        activeMinutes: row.activeMs / MINUTE,
        sessions: row.sessions,
        games: new Set(row.games.flat()).size,
        lastAt: row.lastAt,
        firstDay: row.firstDay,
        firstClears: p.firstClears ?? 0,
        attempts: p.attempts ?? 0,
        quits: p.quits ?? 0,
        stars: p.stars ?? 0,
      };
    }),
  });
});

/** One player by account id or browser id. A browser that belongs to an account opens the whole account. */
adminRouter.get("/players/:id", async (req, res) => {
  const { id } = req.params;
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return res.status(404).json({ error: "No such player" });
  const fields = { email: 1, name: 1, picture: 1, createdAt: 1, lastLoginAt: 1 };
  let account = OBJECT_ID.test(id) ? await User.findById(id, fields).lean() : null;
  if (!account) {
    const userId = await accountOfBrowser(id);
    if (userId) account = await User.findById(userId, fields).lean();
  }
  const match = account ? rowsOf(account._id) : { anonId: id };
  const [rows, games, recent] = await Promise.all([
    DailyActivity.find(match, { _id: 0, day: 1, anonId: 1, activeMs: 1, sessions: 1, games: 1, isNew: 1 }).sort({ day: 1 }).lean(),
    Attempt.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$game",
          attempts: { $sum: 1 },
          wins: countIf(is("win")),
          fails: countIf(is("fail")),
          quits: countIf(is("quit")),
          activeMs: { $sum: { $ifNull: ["$activeMs", 0] } },
          cleared: { $addToSet: { $cond: [is("win"), "$level", "$$REMOVE"] } },
          bestScore: { $max: "$score" },
          lastAt: { $max: "$at" },
        },
      },
      { $sort: { lastAt: -1 } },
    ]),
    Attempt.find(match, { _id: 0, at: 1, game: 1, level: 1, outcome: 1, reason: 1, ms: 1, activeMs: 1, moves: 1, stars: 1, hints: 1, score: 1, replay: 1 })
      .sort({ at: -1 })
      .limit(50)
      .lean(),
  ]);
  if (!rows.length && !recent.length) return res.status(404).json({ error: "No such player" });
  // Two browsers on the same day are one day played.
  const byDay = new Map();
  for (const row of rows) {
    const d = byDay.get(row.day) ?? { day: row.day, activeMs: 0, sessions: 0, games: new Set(), isNew: false };
    d.activeMs += row.activeMs;
    d.sessions += row.sessions?.length ?? 0;
    for (const game of row.games ?? []) d.games.add(game);
    d.isNew ||= row.isNew;
    byDay.set(row.day, d);
  }
  // Opens the player's full profile page: an account's synced profile, or a guest by browser id (routes/players.js).
  // Players read from the live database have theirs on the live site.
  const profile = account ? await Profile.findOne({ userId: account._id }, { _id: 1 }).lean() : null;
  res.json({
    id: account ? String(account._id) : id,
    browsers: [...new Set(rows.map((row) => row.anonId))],
    user: account ? { name: account.name, email: account.email, picture: account.picture, createdAt: account.createdAt, lastLoginAt: account.lastLoginAt } : null,
    profileId: profile ? String(profile._id) : !account && isBrowserId(id) ? id : null,
    profileSite: statsAreRemote() ? "https://oolo.live" : "",
    days: [...byDay.values()].map(({ activeMs, games, ...d }) => ({ ...d, activeMinutes: activeMs / MINUTE, games: [...games] })),
    games: games.map((g) => ({
      game: g._id,
      attempts: g.attempts,
      wins: g.wins,
      fails: g.fails,
      quits: g.quits,
      activeMinutes: g.activeMs / MINUTE,
      levelsCleared: g.cleared.length,
      maxLevel: g.cleared.length ? Math.max(...g.cleared) : 0,
      bestScore: g.bestScore ?? null,
      lastAt: g.lastAt,
    })),
    recent,
  });
});

adminRouter.get("/live", async (req, res) => {
  const now = Date.now();
  const since = new Date(now - 30 * MINUTE);
  const [active5, active30, playersToday, outcomes, perMinute, feed] = await Promise.all([
    countPlayers({ lastAt: { $gte: new Date(now - 5 * MINUTE) } }),
    countPlayers({ lastAt: { $gte: since } }),
    countPlayers({ day: dayOf(now) }),
    Attempt.aggregate([
      { $match: { at: { $gte: since } } },
      { $group: { _id: { game: "$game", outcome: "$outcome" }, n: { $sum: 1 } } },
    ]),
    Attempt.aggregate([
      { $match: { at: { $gte: since } } },
      { $group: { _id: { $dateTrunc: { date: "$at", unit: "minute" } }, n: { $sum: 1 } } },
    ]),
    Attempt.find({ at: { $gte: new Date(now - 24 * 60 * MINUTE) } }, { _id: 0, at: 1, anonId: 1, userId: 1, game: 1, level: 1, outcome: 1, reason: 1, ms: 1, stars: 1, score: 1, replay: 1 })
      .sort({ at: -1 })
      .limit(40)
      .lean(),
  ]);
  const users = await User.find({ _id: { $in: feed.map((a) => a.userId).filter(Boolean) } }, { email: 1 }).lean();
  const emailBy = new Map(users.map((u) => [String(u._id), u.email]));
  const games = {};
  for (const { _id, n } of outcomes) {
    const g = (games[_id.game] ??= { game: _id.game, total: 0 });
    g[_id.outcome] = n;
    g.total += n;
  }
  const minuteBy = new Map(perMinute.map(({ _id, n }) => [new Date(_id).getTime(), n]));
  const start = Math.floor((now - 29 * MINUTE) / MINUTE) * MINUTE;
  res.json({
    at: new Date(now),
    activePlayers: active5,
    activePlayers30: active30,
    playersToday,
    perMinute: Array.from({ length: 30 }, (_, i) => ({ at: new Date(start + i * MINUTE), n: minuteBy.get(start + i * MINUTE) ?? 0 })),
    games: Object.values(games).sort((a, b) => b.total - a.total),
    feed: feed.map(({ userId, ...a }) => ({ ...a, signedIn: Boolean(userId), email: emailBy.get(String(userId)) ?? null })),
  });
});

adminRouter.get("/health", async (req, res) => {
  const db = connection.db;
  const today = dayOf(Date.now());
  const names = ["attempts", "daily_activity", "level_histograms", "daily_site_stats", "daily_game_stats", "daily_level_stats", "users"];
  const [dbStats, collections, perDay, perHour, lastRollup] = await Promise.all([
    db.command({ dbStats: 1 }),
    Promise.all(
      names.map(async (name) => {
        try {
          const [s] = await db.collection(name).aggregate([{ $collStats: { storageStats: {} } }]).toArray();
          const st = s?.storageStats ?? {};
          return { name, count: st.count ?? 0, size: st.size ?? 0, storageSize: st.storageSize ?? 0, indexSize: st.totalIndexSize ?? 0 };
        } catch {
          return { name, count: 0, size: 0, storageSize: 0, indexSize: 0 };
        }
      }),
    ),
    Attempt.aggregate([
      { $match: { day: { $gte: addDays(today, -13) } } },
      { $group: { _id: "$day", n: { $sum: 1 }, players: { $addToSet: WHO } } },
      { $project: { n: 1, players: { $size: "$players" } } },
    ]),
    Attempt.aggregate([
      { $match: { at: { $gte: new Date(Date.now() - 24 * 60 * MINUTE) } } },
      { $group: { _id: { $dateTrunc: { date: "$at", unit: "hour" } }, n: { $sum: 1 } } },
    ]),
    DailySiteStat.findOne({ final: true }).sort({ _id: -1 }).lean(),
  ]);
  const perDayBy = new Map(perDay.map((row) => [row._id, row]));
  const hourBy = new Map(perHour.map(({ _id, n }) => [new Date(_id).getTime(), n]));
  const hourStart = Math.floor((Date.now() - 23 * 60 * MINUTE) / (60 * MINUTE)) * 60 * MINUTE;
  res.json({
    storage: {
      limitBytes: 512 * 1024 * 1024,
      dataSize: dbStats.dataSize ?? 0,
      storageSize: dbStats.storageSize ?? 0,
      indexSize: dbStats.indexSize ?? 0,
      collections,
    },
    attemptsPerDay: daysBetween(addDays(today, -13), today).map((day) => ({ day, n: perDayBy.get(day)?.n ?? 0, players: perDayBy.get(day)?.players ?? 0 })),
    attemptsPerHour: Array.from({ length: 24 }, (_, i) => ({ at: new Date(hourStart + i * 60 * MINUTE), n: hourBy.get(hourStart + i * 60 * MINUTE) ?? 0 })),
    rollup: lastRollup ? { day: lastRollup._id, at: lastRollup.at } : null,
    settings: { attemptsKeptDays: ATTEMPT_KEEP_DAYS, activityKeptDays: ACTIVITY_KEEP_DAYS },
  });
});
