// The rows of the home page: which categories there are, which games are in them, in what order, and which are hidden there. Admins change it on
// /developer#order. The site reads it when it builds the home page (src/games/home-layout.ts), and uses its own
// src/games/categories.json while nothing is saved here.
import { Router } from "express";
import mongoose from "mongoose";
import { GAME_SLUGS } from "../games.js";
import { limiter } from "../lib/limiter.js";
import { requireAdmin } from "../middleware/admin.js";
import { HomeLayout } from "../models/HomeLayout.js";

export const homeLayoutRouter = Router();

const MAX_CATEGORIES = 40;
/** Parts of the home page that already use these names in its links. Same as in src/games/categories.ts. */
const TAKEN = new Set(["games", "categories", "recent", "about"]);

const isText = (v, max) => typeof v === "string" && v.trim() !== "" && v.length <= max;
const areGames = (v) => Array.isArray(v) && v.every((g) => typeof g === "string" && GAME_SLUGS.has(g)) && new Set(v).size === v.length;

/** What is wrong with a layout, or null. */
export function problemWith(body) {
  const { categories, unplaced = [], hidden = [] } = body ?? {};
  if (!Array.isArray(categories) || categories.length === 0 || categories.length > MAX_CATEGORIES) return "Send a list of categories";
  for (const c of categories) {
    if (!isText(c?.title, 40)) return "Every category needs a name of up to 40 characters";
    if (!isText(c.id, 40) || !/^[a-z0-9-]+$/.test(c.id) || TAKEN.has(c.id)) return `${c.title}: this id can't be used`;
    if (c.label !== undefined && !isText(c.label, 24)) return `${c.title}: the short name can have up to 24 characters`;
    if (!isText(c.icon, 40) || !/^[a-z0-9-]+$/.test(c.icon)) return `${c.title}: pick an icon`;
    if (typeof c.color !== "string" || !/^#[0-9a-f]{6}$/i.test(c.color)) return `${c.title}: pick a color`;
    if (!areGames(c.games)) return `${c.title}: a game is unknown or in it twice`;
  }
  if (new Set(categories.map((c) => c.id)).size !== categories.length) return "Two categories have the same id";
  // The site's menu has a link to it.
  if (!categories.some((c) => c.id === "trending")) return "The Trending category has to stay";
  if (!areGames(unplaced)) return "A game without a category is unknown or listed twice";
  if (!areGames(hidden)) return "A hidden game is unknown or listed twice";
  return null;
}

async function read() {
  const doc = await HomeLayout.findById("home").lean();
  return { layout: doc ? { categories: doc.categories, unplaced: doc.unplaced, hidden: doc.hidden ?? [] } : null, updatedAt: doc?.updatedAt ?? null };
}

homeLayoutRouter.use(limiter(60 * 1000, 120));
homeLayoutRouter.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: "The home page's order is offline" });
  res.set("Cache-Control", "no-store");
  next();
});

/** GET /api/home-layout: { layout: { categories, unplaced, hidden } | null, updatedAt }. The site keeps the answer, so this is rarely asked. */
homeLayoutRouter.get("/", async (req, res) => {
  res.json(await read());
});

/** PUT /api/home-layout { categories, unplaced, hidden }: sets the whole layout. Admins only. */
homeLayoutRouter.put("/", requireAdmin, async (req, res) => {
  const problem = problemWith(req.body);
  if (problem) return res.status(400).json({ error: problem });
  const categories = req.body.categories.map(({ id, title, label, icon, color, games }) => ({ id, title: title.trim(), ...(label && { label: label.trim() }), icon, color, games }));
  await HomeLayout.updateOne({ _id: "home" }, { $set: { categories, unplaced: req.body.unplaced ?? [], hidden: req.body.hidden ?? [] } }, { upsert: true, runValidators: true });
  res.json(await read());
});

/** DELETE /api/home-layout: back to the one in the site's code. Admins only. */
homeLayoutRouter.delete("/", requireAdmin, async (req, res) => {
  await HomeLayout.deleteOne({ _id: "home" });
  res.json(await read());
});
