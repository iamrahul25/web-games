// The order of the games on the home page: "trending" (the line of five) and "all" (every game under "All games").
// Everyone reads both lists, admins change them on the /developer page. The page starts with the lists in its own code
// (src/games/trending.ts and src/games/home-order.ts) and swaps in these once they arrive.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { GAME_SLUGS } from "../games.js";
import { clientKey } from "../lib/client-key.js";
import { requireAdmin } from "../middleware/admin.js";
import { GameList } from "../models/GameList.js";

export const gameOrderRouter = Router();

/** The home page shows one line of five. Same number as in src/games/trending.ts. */
export const TRENDING_COUNT = 5;
const LISTS = ["trending", "all"];

/** Visitors are answered from memory: the database is read once a day, and again after an admin's change. */
const KEEP_MS = 24 * 60 * 60 * 1000;
/** { at, lists }, where `lists` is a promise, so visitors arriving together share one read. */
let kept = null;
const isKept = () => kept !== null && Date.now() - kept.at < KEEP_MS;

/** A list's `games` is null while the site's own one is in use. */
async function read() {
  const docs = await GameList.find({ _id: { $in: LISTS } }).lean();
  return Object.fromEntries(
    LISTS.map((id) => {
      const doc = docs.find((d) => d._id === id);
      return [id, { games: doc?.games ?? null, updatedAt: doc?.updatedAt ?? null }];
    }),
  );
}

function lists() {
  if (!isKept()) {
    const mine = { at: Date.now(), lists: read() };
    kept = mine;
    // A failed read is not kept: the next visitor tries again.
    mine.lists.catch(() => {
      if (kept === mine) kept = null;
    });
  }
  return kept.lists;
}

/** Makes a change, then answers with the lists as they are now. A read that began before the change is dropped too. */
async function change(write) {
  try {
    await write();
  } finally {
    kept = null;
  }
  return lists();
}

gameOrderRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 120, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));
gameOrderRouter.use((req, res, next) => {
  const fromMemory = req.method === "GET" && isKept();
  if (!fromMemory && mongoose.connection.readyState !== 1) return res.status(503).json({ error: "The game order is offline" });
  next();
});
gameOrderRouter.param("list", (req, res, next, list) => {
  if (!LISTS.includes(list)) return res.status(404).json({ error: "Not found" });
  next();
});

/** GET /api/game-order: { trending, all }, each { games: [slug] | null, updatedAt }. */
gameOrderRouter.get("/", async (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(await lists());
});

/** PUT /api/game-order/:list { games: [slug] }: sets one list, in this order. Admins only. */
gameOrderRouter.put("/:list", requireAdmin, async (req, res) => {
  const { list } = req.params;
  const games = req.body?.games;
  if (!Array.isArray(games) || games.length === 0) return res.status(400).json({ error: "Send a list of games" });
  if (list === "trending" && games.length !== TRENDING_COUNT) return res.status(400).json({ error: `Pick ${TRENDING_COUNT} games` });
  if (!games.every((g) => typeof g === "string" && GAME_SLUGS.has(g))) return res.status(400).json({ error: "Unknown game" });
  if (new Set(games).size !== games.length) return res.status(400).json({ error: "Each game can be in the list once" });
  res.json(await change(() => GameList.updateOne({ _id: list }, { $set: { games } }, { upsert: true, runValidators: true })));
});

/** DELETE /api/game-order/:list: back to the one in the site's code. Admins only. */
gameOrderRouter.delete("/:list", requireAdmin, async (req, res) => {
  res.json(await change(() => GameList.deleteOne({ _id: req.params.list })));
});
