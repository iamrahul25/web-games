// Public leaderboards, built from synced profiles. Only signed-in players are on them.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { clientKey } from "../lib/client-key.js";
import { addDays, dayOf } from "../lib/day.js";
import { monthStart, weekStart } from "../lib/profile.js";
import { GAME_SLUGS } from "../games.js";
import { optionalUserId } from "../middleware/session.js";
import { Profile } from "../models/Profile.js";

export const leaderboardRouter = Router();

leaderboardRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 60, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));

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

leaderboardRouter.get("/", async (req, res) => {
  const board = String(req.query.board ?? "week");
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const userId = optionalUserId(req);
  const me = userId && mongoose.isValidObjectId(userId) ? new mongoose.Types.ObjectId(String(userId)) : null;
  const now = Date.now();
  res.set("Cache-Control", "private, no-store");

  if (board === "game") {
    const game = String(req.query.game ?? "");
    if (!GAME_SLUGS.has(game)) return res.status(400).json({ error: "Unknown game" });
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

  const spec = boardSpec(board, now);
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
