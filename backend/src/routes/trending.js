// "Trending games" on the home page: everyone reads the list, admins change it on the /developer page.
// The page starts with the list in its own code (src/games/trending.ts) and swaps in this one once it arrives.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { GAME_SLUGS } from "../games.js";
import { clientKey } from "../lib/client-key.js";
import { requireAdmin } from "../middleware/admin.js";
import { GameList } from "../models/GameList.js";

export const trendingRouter = Router();

/** The home page shows one line of five. Same number as in src/games/trending.ts. */
export const TRENDING_COUNT = 5;
const ID = "trending";

trendingRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 120, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));
trendingRouter.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: "The trending list is offline" });
  next();
});

/** `games` is null while the site's own list is in use. */
const answer = (doc) => ({ games: doc?.games ?? null, updatedAt: doc?.updatedAt ?? null });

/** GET /api/trending: { games: [slug] | null, updatedAt }. */
trendingRouter.get("/", async (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(answer(await GameList.findById(ID).lean()));
});

/** PUT /api/trending { games: [slug] }: sets the list, in this order. Admins only. */
trendingRouter.put("/", requireAdmin, async (req, res) => {
  const games = req.body?.games;
  if (!Array.isArray(games) || games.length !== TRENDING_COUNT) return res.status(400).json({ error: `Pick ${TRENDING_COUNT} games` });
  if (!games.every((g) => typeof g === "string" && GAME_SLUGS.has(g))) return res.status(400).json({ error: "Unknown game" });
  if (new Set(games).size !== games.length) return res.status(400).json({ error: "Each game can be in the list once" });
  res.json(answer(await GameList.findByIdAndUpdate(ID, { $set: { games } }, { upsert: true, returnDocument: "after", runValidators: true }).lean()));
});

/** DELETE /api/trending: back to the list in the site's code. Admins only. */
trendingRouter.delete("/", requireAdmin, async (req, res) => {
  await GameList.deleteOne({ _id: ID });
  res.json(answer(null));
});
