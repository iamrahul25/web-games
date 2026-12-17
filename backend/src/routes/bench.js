// Mind Meter scores: each player's best per brain test, and how everyone's bests spread out, so the game can say
// "faster than 82% of players" and show a top ten. Anyone may read and post (rate-limited); play from local pages
// is testing and never stored.
//
// Who a row is: a signed-in player's scores belong to their account (one row per test, whichever browser they played
// on) and show under the board name the rest of the site uses ("Rahul K.", Profile.display), or as a guest when that
// profile is hidden from boards. Anyone else is "Guest" and the start of their browser id. Names are worked out when
// the board is read, never taken from the game, so older rows show the same way.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { BENCH_TESTS, binOf, guestName, parseScore, validAnonId } from "../lib/bench.js";
import { clientKey } from "../lib/client-key.js";
import { fromLocalPage } from "../lib/local.js";
import { optionalUserId } from "../middleware/session.js";
import { BenchScore } from "../models/BenchScore.js";
import { Profile } from "../models/Profile.js";
import { User } from "../models/User.js";
import { displayName } from "./me.js";

export const benchRouter = Router();

benchRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 60, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));
benchRouter.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: "Scores are offline" });
  next();
});

const TOP = 10;
const CACHE_MS = 60 * 1000;
/** test -> { at, data }: the chart and top ten, which are the same for everyone. */
const cache = new Map();

/** The signed-in account ({ _id, name }), or null. */
async function signedInUser(req) {
  const id = optionalUserId(req);
  if (!id || !mongoose.isValidObjectId(id)) return null;
  return User.findById(id, { name: 1 }).lean();
}

/** userId -> board name for these accounts; null for one hidden from the boards. */
async function boardNames(userIds) {
  const ids = [...new Set(userIds.filter(Boolean).map(String))];
  const names = new Map();
  if (!ids.length) return names;
  const [users, profiles] = await Promise.all([
    User.find({ _id: { $in: ids } }, { name: 1 }).lean(),
    Profile.find({ userId: { $in: ids } }, { userId: 1, display: 1, hidden: 1 }).lean(),
  ]);
  for (const u of users) names.set(String(u._id), displayName(u.name));
  for (const p of profiles) names.set(String(p.userId), p.hidden ? null : p.display || names.get(String(p.userId)) || null);
  return names;
}
const nameOf = (row, names) => (row.userId && names.get(String(row.userId))) || guestName(row.anonId);

async function summary(test) {
  const hit = cache.get(test);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;
  const spec = BENCH_TESTS[test];
  const [bins, rows] = await Promise.all([
    BenchScore.aggregate([
      { $match: { test } },
      {
        $group: {
          _id: {
            $min: [
              Math.round((spec.hi - spec.lo) / spec.step) - 1,
              { $max: [0, { $floor: { $divide: [{ $subtract: ["$best", spec.lo] }, spec.step] } }] },
            ],
          },
          n: { $sum: 1 },
        },
      },
    ]),
    BenchScore.find({ test }, { anonId: 1, userId: 1, best: 1, _id: 0 })
      .sort({ best: spec.lower ? 1 : -1, updatedAt: 1 })
      .limit(TOP)
      .lean(),
  ]);
  const counts = new Array(Math.round((spec.hi - spec.lo) / spec.step)).fill(0);
  let n = 0;
  for (const b of bins) {
    counts[b._id] += b.n;
    n += b.n;
  }
  // Only the name and score leave the server: browser ids and accounts stay here.
  const names = await boardNames(rows.map((r) => r.userId));
  const top = rows.map((r) => ({ name: nameOf(r, names), best: r.best }));
  const data = { n, lo: spec.lo, step: spec.step, lower: spec.lower, counts, top };
  cache.set(test, { at: Date.now(), data });
  return data;
}

/**
 * GET /api/bench?anonId= : every test's chart and top ten; this player's best and rank where they have one; and
 * `me`, the name they show under ({ name, signedIn }).
 */
benchRouter.get("/", async (req, res) => {
  const anonId = validAnonId(req.query.anonId) ? String(req.query.anonId).toLowerCase() : null;
  const user = await signedInUser(req);
  const tests = Object.keys(BENCH_TESTS);
  const or = [];
  if (anonId) or.push({ anonId });
  if (user) or.push({ userId: user._id });
  const [all, rows, names] = await Promise.all([
    Promise.all(tests.map(summary)),
    or.length ? BenchScore.find({ $or: or }, { test: 1, best: 1, userId: 1, _id: 0 }).lean() : [],
    user ? boardNames([user._id]) : null,
  ]);
  // Per test: the account's row when signed in, else this browser's guest row. A row this browser played for another
  // account is not this player's.
  const mine = new Map();
  for (const r of rows) {
    const own = user && r.userId?.equals(user._id);
    if (r.userId && !own) continue;
    if (!mine.has(r.test) || own) mine.set(r.test, r);
  }
  const out = {};
  tests.forEach((t, i) => (out[t] = { ...all[i], you: null }));
  await Promise.all(
    [...mine.values()].map(async ({ test, best }) => {
      const spec = BENCH_TESTS[test];
      if (!spec) return;
      const better = await BenchScore.countDocuments({ test, best: spec.lower ? { $lt: best } : { $gt: best } });
      out[test].you = { best, rank: better + 1 };
    }),
  );
  const fallback = anonId ? guestName(anonId) : "Guest";
  const me = user ? { name: names.get(String(user._id)) || fallback, signedIn: true } : anonId ? { name: fallback, signedIn: false } : null;
  res.set("Cache-Control", "private, no-store");
  res.json({ tests: out, me });
});

/** POST /api/bench { anonId, test, score }: keeps the player's best (the account's when signed in, else the browser's). */
benchRouter.post("/", async (req, res) => {
  const s = parseScore(req.body);
  if (!s) return res.status(400).json({ error: "Bad score" });
  if (fromLocalPage(req)) return res.json({ stored: false });
  const spec = BENCH_TESTS[s.test];
  const keep = { [spec.lower ? "$min" : "$max"]: { best: s.score }, $inc: { plays: 1 } };
  const user = await signedInUser(req);
  if (user) {
    const own = await BenchScore.findOne({ test: s.test, userId: user._id }, { _id: 1 }).lean();
    const here = own ? null : await BenchScore.findOne({ test: s.test, anonId: s.anonId }, { userId: 1 }).lean();
    if (own) await BenchScore.updateOne({ _id: own._id }, keep);
    // This browser's row was another account's (a shared computer): it changes hands and starts from this score.
    else if (here?.userId) await BenchScore.updateOne({ _id: here._id }, { $set: { userId: user._id, best: s.score, plays: 1 } });
    // First score for this account here: this browser's guest row, if any, becomes the account's.
    else await BenchScore.updateOne({ test: s.test, anonId: s.anonId }, { ...keep, $set: { userId: user._id } }, { upsert: true });
  } else {
    try {
      // A guest never adds to an account's row, even on a browser that account played on.
      await BenchScore.updateOne({ test: s.test, anonId: s.anonId, userId: null }, keep, { upsert: true });
    } catch (e) {
      if (e?.code === 11000) return res.json({ stored: false });
      throw e;
    }
  }
  cache.delete(s.test);
  res.json({ stored: true, bin: binOf(spec, s.score) });
});
