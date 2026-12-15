// Game ratings: everyone sees each game's average, signed-in players can rate 1 to 5 stars.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { GAME_SLUGS } from "../games.js";
import { clientKey } from "../lib/client-key.js";
import { optionalUserId, requireAuth } from "../middleware/session.js";
import { Rating } from "../models/Rating.js";
import { User } from "../models/User.js";

export const ratingsRouter = Router();

ratingsRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 120, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));
ratingsRouter.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: "Ratings are offline" });
  next();
});

const CACHE_MS = 60 * 1000;
/** { at, data }: every game's average, the same for everyone. `data` is a promise, so requests at the same time share one read. */
let cache = null;

async function readAverages() {
  const rows = await Rating.aggregate([{ $group: { _id: "$game", avg: { $avg: "$stars" }, count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.filter((r) => GAME_SLUGS.has(r._id)).map((r) => [r._id, { avg: Math.round(r.avg * 100) / 100, count: r.count }]));
}

function averages() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  const entry = { at: Date.now(), data: readAverages() };
  cache = entry;
  // A failed read is not kept.
  entry.data.catch(() => {
    if (cache === entry) cache = null;
  });
  return entry.data;
}

/** GET /api/ratings: { games: { slug: { avg, count } }, mine: { slug: stars } }. Games nobody rated are left out. */
ratingsRouter.get("/", async (req, res) => {
  const me = optionalUserId(req);
  const [games, own] = await Promise.all([averages(), me ? Rating.find({ userId: me }, { game: 1, stars: 1, _id: 0 }).lean() : []]);
  res.set("Cache-Control", "private, no-store");
  res.json({ games, mine: Object.fromEntries(own.map((r) => [r.game, r.stars])) });
});

/** PUT /api/ratings/:game { stars: 1-5 }: sets the signed-in player's rating and returns the game's new average. */
ratingsRouter.put("/:game", requireAuth, async (req, res) => {
  const { game } = req.params;
  const stars = req.body?.stars;
  if (!GAME_SLUGS.has(game)) return res.status(404).json({ error: "Unknown game" });
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return res.status(400).json({ error: "A rating is 1 to 5 stars" });
  if (!(await User.exists({ _id: req.userId }))) return res.status(401).json({ error: "Not signed in" });

  await Rating.updateOne({ userId: req.userId, game }, { $set: { stars } }, { upsert: true });
  cache = null;
  res.json({ game, stars, ...(await averages())[game] });
});
