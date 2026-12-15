// Public leaderboards, built from synced profiles. Only signed-in players are on them.
//
//   GET /?board=today|week|month|all|streak            every game together, by points (streak: days in a row)
//   GET /?board=today|week|month|all|streak&game=slug  one game, by stars then levels (streak: days in a row)
//   GET /?board=game&game=slug                         the same as board=all&game=slug
//   GET /overview?board=...                            the top three of every game, and the asking player's place
//
// Games without levels only have a best score, so all their boards are the all-time one.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { clientKey } from "../lib/client-key.js";
import { addDays, dayOf } from "../lib/day.js";
import { dayStart, monthStart, splitBoardValue, weekStart } from "../lib/profile.js";
import { ENDLESS, GAME_SLUGS } from "../games.js";
import { optionalUserId } from "../middleware/session.js";
import { Profile } from "../models/Profile.js";

export const leaderboardRouter = Router();

leaderboardRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 60, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));

const PLAYED = ["today", "week", "month", "all"];
const BOARDS = new Set([...PLAYED, "streak"]);

/** The fields behind each board: the period they must belong to, the totals, and the per-game sort value. */
const FIELDS = {
  today: { key: "dayKey", start: dayStart, pts: "dayPts", clears: "dayClears", stars: "dayStars", game: "dv" },
  week: { key: "weekKey", start: weekStart, pts: "weekPts", clears: "weekClears", stars: "weekStars", game: "wv" },
  month: { key: "monthKey", start: monthStart, pts: "monthPts", clears: "monthClears", stars: "monthStars", game: "mv" },
  all: { pts: "points", clears: "clears", stars: "stars", game: "v" },
  streak: { pts: "streak", clears: "weekClears", stars: "weekStars", game: "k" },
};

/** A streak still counts the day after its last play. */
const recentDay = (now) => addDays(dayOf(now), -1);

/** One board: which profiles are on it, and how to read a profile's standing there. */
function boardSpec(board, game, now) {
  const f = FIELDS[board];
  const period = f.key ? { [f.key]: f.start(now) } : {};
  if (!game) {
    const filter = board === "streak" ? { streakDay: { $gte: recentDay(now) } } : period;
    return {
      above: (v) => ({ hidden: false, ...filter, [f.pts]: { $gt: v } }),
      valueOf: (d) => {
        if (f.key && d[f.key] !== f.start(now)) return 0;
        if (board === "streak" && !(d.streakDay >= recentDay(now))) return 0;
        return d[f.pts] ?? 0;
      },
      sort: { [f.pts]: -1, updatedAt: 1 },
    };
  }
  const field = ENDLESS.has(game) ? "v" : f.game;
  const fresh = board === "streak" && !ENDLESS.has(game) ? { kd: { $gte: recentDay(now) } } : {};
  return {
    above: (v) => ({ hidden: false, ...(ENDLESS.has(game) ? {} : period), boards: { $elemMatch: { g: game, ...fresh, [field]: { $gt: v } } } }),
    valueOf: (d) => gameValue(d, d.boards?.find((b) => b.g === game), board, now),
    unwind: [{ $unwind: "$boards" }, { $match: { "boards.g": game } }, { $sort: { [`boards.${field}`]: -1, updatedAt: 1 } }],
  };
}

/** What a profile's entry for one game is worth on a board; 0 when it isn't on it. */
function gameValue(doc, entry, board, now) {
  if (!entry) return 0;
  if (ENDLESS.has(entry.g)) return entry.v;
  const f = FIELDS[board];
  if (f.key && doc[f.key] !== f.start(now)) return 0;
  if (board === "streak" && !(entry.kd >= recentDay(now))) return 0;
  return entry[f.game] ?? 0;
}

/** Levels and stars behind a value on a game's board. */
function gameTally(slug, entry, board, value, inWeek) {
  if (ENDLESS.has(slug)) return { clears: 0, stars: 0 };
  return splitBoardValue(board === "streak" ? (inWeek ? (entry?.wv ?? 0) : 0) : value);
}

/** One player on a board. Levels and stars are the board's period's; on the streak boards they are this week's. */
function row(doc, board, game, value, you, now) {
  const f = FIELDS[board];
  const inWeek = doc.weekKey === weekStart(now);
  const entry = game && (Array.isArray(doc.boards) ? doc.boards.find((b) => b.g === game) : doc.boards);
  const tally = game ? gameTally(game, entry, board, value, inWeek) : board === "streak" && !inWeek ? { clears: 0, stars: 0 } : { clears: doc[f.clears] ?? 0, stars: doc[f.stars] ?? 0 };
  const run = game ? { day: entry?.kd, days: entry?.k, best: entry?.kb } : { day: doc.streakDay, days: doc.streak, best: doc.bestStreak };
  return {
    /** The profile's id: opens the player's profile (/api/players/:id). */
    id: String(doc._id),
    name: doc.display,
    value,
    ...tally,
    streak: run.day >= recentDay(now) ? (run.days ?? 0) : 0,
    bestStreak: run.best ?? 0,
    you,
  };
}

/** Ranks with ties: equal values share a rank (1, 2, 2, 4). */
function ranked(rows) {
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || r.value !== rows[i - 1].value) rank = i + 1;
    return { rank, ...r };
  });
}

/** The game a player has the most stars in, per player: endless games have no stars to compare. */
async function bestGames(ids) {
  const docs = await Profile.find({ _id: { $in: ids } }, { boards: 1 }).lean();
  return new Map(
    docs.map((d) => [String(d._id), (d.boards ?? []).filter((b) => b.c).reduce((top, b) => (b.v > (top?.v ?? 0) ? b : top), null)?.g ?? null]),
  );
}

const viewer = (req) => {
  const id = optionalUserId(req);
  return id && mongoose.isValidObjectId(id) ? new mongoose.Types.ObjectId(String(id)) : null;
};
const isMe = (me, doc) => (me ? doc.userId.equals(me) : false);

leaderboardRouter.get("/", async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const now = Date.now();
  res.set("Cache-Control", "private, no-store");

  const asked = String(req.query.board ?? "week");
  const game = req.query.game === undefined ? null : String(req.query.game);
  if ((asked === "game" || game !== null) && !GAME_SLUGS.has(game)) return res.status(400).json({ error: "Unknown game" });
  const board = asked === "game" || (game && ENDLESS.has(game)) ? "all" : asked;
  if (!BOARDS.has(board)) return res.status(400).json({ error: "Unknown board" });

  const me = viewer(req);
  const spec = boardSpec(board, game, now);
  const on = spec.above(0);
  const [top, total, mine] = await Promise.all([
    game
      ? Profile.aggregate([{ $match: on }, { $project: { data: 0 } }, ...spec.unwind, { $limit: limit }])
      : Profile.find(on, { data: 0, boards: 0 }).sort(spec.sort).limit(limit).lean(),
    Profile.countDocuments(on),
    me ? Profile.findOne({ userId: me, hidden: false }, { data: 0 }).lean() : null,
  ]);
  const value = (doc) => (game ? gameValue(doc, doc.boards, board, now) : spec.valueOf(doc));
  const rows = ranked(top.map((d) => row(d, board, game, value(d), isMe(me, d), now)));

  let you = null;
  let next = null;
  const ranks = {};
  if (mine) {
    const place = async (s) => {
      const v = s.valueOf(mine);
      return v ? { value: v, rank: (await Profile.countDocuments(s.above(v))) + 1 } : null;
    };
    const periods = game && ENDLESS.has(game) ? ["all"] : PLAYED;
    const [standing, ...places] = await Promise.all([place(spec), ...periods.map((p) => place(boardSpec(p, game, now)))]);
    periods.forEach((p, i) => {
      const at = places[i];
      ranks[p] = at && { ...at, ...(game && gameTally(game, null, p, at.value)) };
    });
    if (standing) {
      you = { rank: standing.rank, ...row(mine, board, game, standing.value, true, now) };
      // The player to overtake: the lowest value above theirs.
      const above = rows.findLast((r) => r.value > standing.value);
      if (above) next = { name: above.name, value: above.value };
    }
  }

  const best = await bestGames([...rows, ...(you ? [you] : [])].map((r) => r.id));
  for (const r of you ? [...rows, you] : rows) r.best = best.get(r.id) ?? null;
  res.json({ board: asked, period: board, ...(game && { game }), total, rows, you, next, ranks });
});

/** The top three of every game's board, with how many players are on each and where the asking player stands. */
leaderboardRouter.get("/overview", async (req, res) => {
  const board = String(req.query.board ?? "week");
  if (!BOARDS.has(board)) return res.status(400).json({ error: "Unknown board" });
  const now = Date.now();
  res.set("Cache-Control", "private, no-store");

  const f = FIELDS[board];
  const onBoard = [
    ...(f.key ? [{ $eq: [`$${f.key}`, f.start(now)] }] : []),
    ...(board === "streak" ? [{ $gte: ["$boards.kd", recentDay(now)] }] : []),
  ];
  const standings = [
    { $match: { hidden: false } },
    { $project: { display: 1, userId: 1, updatedAt: 1, dayKey: 1, weekKey: 1, monthKey: 1, boards: 1 } },
    { $unwind: "$boards" },
    {
      $set: {
        value: {
          $cond: [{ $in: ["$boards.g", [...ENDLESS]] }, "$boards.v", { $cond: [{ $and: onBoard }, { $ifNull: [`$boards.${f.game}`, 0] }, 0] }],
        },
      },
    },
    { $match: { value: { $gt: 0 } } },
  ];

  const me = viewer(req);
  const [tops, mine] = await Promise.all([
    Profile.aggregate([
      ...standings,
      {
        $group: {
          _id: "$boards.g",
          total: { $sum: 1 },
          top: { $topN: { n: 3, sortBy: { value: -1, updatedAt: 1 }, output: { _id: "$_id", userId: "$userId", display: "$display", value: "$value" } } },
        },
      },
    ]),
    me ? Profile.findOne({ userId: me, hidden: false }, { data: 0 }).lean() : null,
  ]);

  const own = new Map((mine?.boards ?? []).map((b) => [b.g, gameValue(mine, b, board, now)]).filter(([, v]) => v > 0));
  const above = own.size
    ? await Profile.aggregate([
        ...standings,
        { $match: { $or: [...own].map(([g, v]) => ({ "boards.g": g, value: { $gt: v } })) } },
        { $group: { _id: "$boards.g", n: { $sum: 1 } } },
      ])
    : [];
  const ahead = new Map(above.map((a) => [a._id, a.n]));

  // On the streak boards the value is a number of days, not stars and levels.
  const tally = (g, value) => (board === "streak" || ENDLESS.has(g) ? {} : { stars: splitBoardValue(value).stars });
  const games = {};
  for (const { _id: g, total, top } of tops) {
    if (!GAME_SLUGS.has(g)) continue;
    games[g] = {
      total,
      top: ranked(top.map((d) => ({ id: String(d._id), name: d.display, value: d.value, ...tally(g, d.value), you: isMe(me, d) }))),
      you: own.has(g) ? { rank: (ahead.get(g) ?? 0) + 1, value: own.get(g), ...tally(g, own.get(g)) } : null,
    };
  }
  res.json({ board, games });
});
