// Public leaderboards, built from synced profiles. Only signed-in players are on them.
import { Router } from "express";
import { limiter } from "../lib/limiter.js";
import { addDays, dayOf } from "../lib/day.js";
import { dayStart, longestStreak, monthStart, pointsSince, weekStart } from "../lib/profile.js";
import { Profile, statsReady, statsUserId } from "../lib/stats-source.js";
import { BEST_MAX, GAME_SLUGS, LEVELS, PERIOD_BEST, PERIOD_STEP } from "../games.js";
import { optionalUserId } from "../middleware/session.js";

export const leaderboardRouter = Router();

leaderboardRouter.use(limiter(60 * 1000, 120));
leaderboardRouter.use(statsReady);

/** When each period began. A game's board and the streak board take one as ?period=; "all" has no start. */
const PERIODS = { day: dayStart, week: weekStart, month: monthStart, all: () => 0 };

/** For each board: which profiles are on it and the field it sorts by. */
function boardSpec(board, now) {
  switch (board) {
    case "week":
      return { filter: { weekKey: weekStart(now), weekPts: { $gt: 0 } }, field: "weekPts" };
    case "month":
      return { filter: { monthKey: monthStart(now), monthPts: { $gt: 0 } }, field: "monthPts" };
    case "all":
      return { filter: { points: { $gt: 0 } }, field: "points" };
    case "streak":
      return { filter: { streakDay: { $gte: addDays(dayOf(now), -1) }, streak: { $gt: 0 } }, field: "streak" };
    default:
      return null;
  }
}

const row = (doc, value, you) => ({
  /** The profile's id: opens the player's profile (/api/players/:id). */
  id: String(doc._id),
  name: doc.display,
  value,
  clears: doc.clears,
  stars: doc.stars,
  bestStreak: doc.bestStreak,
  you,
});

/** Ranks with ties: equal values share a rank (1, 2, 2, 4). */
function ranked(rows) {
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || r.value !== rows[i - 1].value) rank = i + 1;
    return { rank, ...r };
  });
}

/**
 * One game's board for a period that has a start: stars, then levels, from the levels first cleared since then.
 * Read from the profiles themselves, as only all-time totals are stored per game. Games without levels keep the best score
 * of each day. A player whose browser hasn't sent those yet is on it with their best score ever, if they played in the period.
 */
async function gameBoardSince(game, start, limit, me, period) {
  const runs = `$data.games.${game}.d`;
  const level = (i) => ({ $arrayElemAt: ["$$l.v", i] });
  const values = LEVELS[game]
    ? [
        { $set: { since: { $filter: { input: { $objectToArray: { $ifNull: [`$data.games.${game}.l`, {}] } }, as: "l", cond: { $gte: [level(3), start] } } } } },
        { $set: { c: { $size: "$since" }, s: { $sum: { $map: { input: "$since", as: "l", in: level(0) } } } } },
        { $set: { v: { $add: [{ $multiply: ["$s", 1000] }, "$c"] } } },
      ]
    : [{ $set: { c: { $literal: 0 }, s: { $literal: 0 }, v: { $cond: [{ $eq: [{ $type: runs }, "object"] }, { $max: { $map: { input: { $filter: { input: { $objectToArray: runs }, as: "r", cond: { $gte: ["$$r.k", dayOf(start)] } } }, as: "r", in: "$$r.v" } } }, `$data.games.${game}.best`] } } }];
  // A level cleared since then was also synced since then.
  const active = LEVELS[game] ? { updatedAt: { $gte: new Date(start) } } : { [`data.games.${game}.p`]: { $gte: start } };
  // Some games also save the best of the day and of the week (PERIOD_BEST in games.js).
  const unit = PERIOD_BEST[game];
  if (unit && (period === "day" || period === "week")) {
    const field = `data.games.${game}.s.max.${period}`;
    const base = Math.floor(start / 86_400_000) * PERIOD_STEP;
    active[field] = { $gt: base, $lte: base + BEST_MAX[game] / unit };
    values[0].$set.v = { $multiply: [{ $subtract: ["$" + field, base] }, unit] };
  }
  const [{ top, count, mine }] = await Profile.aggregate([
    { $match: { hidden: false, "boards.g": game, ...active } },
    ...values,
    { $match: { v: { $gt: 0 } } },
    { $project: { userId: 1, display: 1, bestStreak: 1, updatedAt: 1, v: 1, c: 1, s: 1 } },
    { $setWindowFields: { sortBy: { v: -1 }, output: { rank: { $rank: {} } } } },
    { $facet: { top: [{ $sort: { rank: 1, updatedAt: 1 } }, { $limit: limit }], count: [{ $count: "n" }], mine: [{ $match: { userId: me } }] } },
  ]);
  const entry = (d) => ({ rank: d.rank, ...row({ ...d, clears: d.c, stars: d.s }, d.v, me ? d.userId.equals(me) : false) });
  return { total: count[0]?.n ?? 0, rows: top.map(entry), you: me && mine[0] ? entry(mine[0]) : null };
}

/** A board worked out from the profiles themselves: `part` of the data is read, and `valueOf` turns it into the number to rank by. */
async function computedBoard(filter, part, valueOf, limit, me) {
  const docs = await Profile.find({ hidden: false, ...filter }, { userId: 1, display: 1, clears: 1, stars: 1, bestStreak: 1, updatedAt: 1, [`data.${part}`]: 1 }).lean();
  const players = docs
    .map((d) => ({ d, value: valueOf(d.data?.[part] ?? {}) }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value || a.d.updatedAt - b.d.updatedAt);
  const rows = ranked(players.map(({ d, value }) => row(d, value, me ? d.userId.equals(me) : false)));
  return { total: rows.length, rows: rows.slice(0, limit), you: rows.find((r) => r.you) ?? null };
}

/** Today's points. Only players who synced today can have any. */
const dayBoard = (start, limit, me) => computedBoard({ updatedAt: { $gte: new Date(start) } }, "games", (games) => pointsSince(games, start), limit, me);

/** The longest streak each player reached in a period that has a start. */
function streakBoardSince(start, limit, me) {
  const from = dayOf(start);
  return computedBoard({ streakDay: { $gte: from } }, "days", (days) => longestStreak(days, from), limit, me);
}

leaderboardRouter.get("/", async (req, res) => {
  const board = String(req.query.board ?? "week");
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const me = await statsUserId(optionalUserId(req));
  const now = Date.now();
  res.set("Cache-Control", "private, no-store");
  const period = req.query.period === undefined ? null : String(req.query.period);
  if (period !== null && !Object.hasOwn(PERIODS, period)) return res.status(400).json({ error: "Unknown period" });
  const start = period ? PERIODS[period](now) : 0;

  if (board === "game") {
    const game = String(req.query.game ?? "");
    if (!GAME_SLUGS.has(game)) return res.status(400).json({ error: "Unknown game" });
    if (start) return res.json({ board, game, period, ...(await gameBoardSince(game, start, limit, me, period)) });
    const base = [{ $match: { hidden: false, "boards.g": game } }, { $unwind: "$boards" }, { $match: { "boards.g": game } }];
    const [top, total, mine] = await Promise.all([
      Profile.aggregate([...base, { $sort: { "boards.v": -1, updatedAt: 1 } }, { $limit: limit }]),
      Profile.countDocuments({ hidden: false, "boards.g": game }),
      me ? Profile.findOne({ userId: me }, { boards: 1, display: 1, clears: 1, stars: 1, bestStreak: 1 }).lean() : null,
    ]);
    const rows = ranked(top.map((d) => ({ ...row(d, d.boards.v, me ? d.userId.equals(me) : false), clears: d.boards.c, stars: d.boards.s })));
    const myBoard = mine?.boards?.find((b) => b.g === game);
    let you = null;
    if (myBoard) {
      const [{ n = 0 } = {}] = await Profile.aggregate([...base, { $match: { "boards.v": { $gt: myBoard.v } } }, { $count: "n" }]);
      you = { rank: n + 1, ...row(mine, myBoard.v, true), clears: myBoard.c, stars: myBoard.s };
    }
    return res.json({ board, game, total, rows, you });
  }

  if (board === "day") return res.json({ board, ...(await dayBoard(dayStart(now), limit, me)) });
  if (board === "streak" && start) return res.json({ board, period, ...(await streakBoardSince(start, limit, me)) });
  // Without a period the streak board is the streaks still going; for all time it is the best each player ever had.
  const spec = board === "streak" && period === "all" ? { filter: { bestStreak: { $gt: 0 } }, field: "bestStreak" } : boardSpec(board, now);
  if (!spec) return res.status(400).json({ error: "Unknown board" });
  const filter = { hidden: false, ...spec.filter };
  const [top, total, mine] = await Promise.all([
    Profile.find(filter, { data: 0 }).sort({ [spec.field]: -1, updatedAt: 1 }).limit(limit).lean(),
    Profile.countDocuments(filter),
    me ? Profile.findOne({ userId: me, ...filter }, { data: 0 }).lean() : null,
  ]);
  const rows = ranked(top.map((d) => row(d, d[spec.field], me ? d.userId.equals(me) : false)));
  let you = null;
  if (mine) {
    const above = await Profile.countDocuments({ ...filter, [spec.field]: { $gt: mine[spec.field] } });
    you = { rank: above + 1, ...row(mine, mine[spec.field], true) };
  }
  res.json({ board, total, rows, you });
});
