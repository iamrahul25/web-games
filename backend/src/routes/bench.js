// Mind Meter scores: each device's best per brain test, and how everyone's bests spread out, so the game can say
// "faster than 82% of players" and show a top ten. Anyone may read and post (rate-limited); play from local pages
// is testing and never stored.
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { BENCH_TESTS, binOf, parseScore, validAnonId } from "../lib/bench.js";
import { clientKey } from "../lib/client-key.js";
import { fromLocalPage } from "../lib/local.js";
import { BenchScore } from "../models/BenchScore.js";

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

async function summary(test) {
  const hit = cache.get(test);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;
  const spec = BENCH_TESTS[test];
  const [bins, top] = await Promise.all([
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
    BenchScore.find({ test }, { name: 1, best: 1, _id: 0 })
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
  const data = { n, lo: spec.lo, step: spec.step, lower: spec.lower, counts, top };
  cache.set(test, { at: Date.now(), data });
  return data;
}

/** GET /api/bench?anonId= : every test's chart and top ten, plus this device's best and rank where it has one. */
benchRouter.get("/", async (req, res) => {
  const anonId = validAnonId(req.query.anonId) ? String(req.query.anonId).toLowerCase() : null;
  const tests = Object.keys(BENCH_TESTS);
  const [all, mine] = await Promise.all([
    Promise.all(tests.map(summary)),
    anonId ? BenchScore.find({ anonId }, { test: 1, best: 1, _id: 0 }).lean() : [],
  ]);
  const out = {};
  tests.forEach((t, i) => (out[t] = { ...all[i], you: null }));
  await Promise.all(
    mine.map(async ({ test, best }) => {
      const spec = BENCH_TESTS[test];
      if (!spec) return;
      const better = await BenchScore.countDocuments({ test, best: spec.lower ? { $lt: best } : { $gt: best } });
      out[test].you = { best, rank: better + 1 };
    }),
  );
  res.set("Cache-Control", "private, no-store");
  res.json({ tests: out });
});

/** POST /api/bench { anonId, test, score, name }: keeps the device's best and its nickname. */
benchRouter.post("/", async (req, res) => {
  const s = parseScore(req.body);
  if (!s) return res.status(400).json({ error: "Bad score" });
  if (fromLocalPage(req)) return res.json({ stored: false });
  const spec = BENCH_TESTS[s.test];
  await BenchScore.updateOne(
    { test: s.test, anonId: s.anonId },
    { [spec.lower ? "$min" : "$max"]: { best: s.score }, $set: { name: s.name }, $inc: { plays: 1 } },
    { upsert: true },
  );
  // Keep the device's other scores under its current nickname.
  await BenchScore.updateMany({ anonId: s.anonId, name: { $ne: s.name } }, { $set: { name: s.name } });
  cache.delete(s.test);
  res.json({ stored: true, bin: binOf(spec, s.score) });
});
