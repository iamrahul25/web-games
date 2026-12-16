import express, { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { dayOf } from "../lib/day.js";
import { parseBatch } from "../lib/events.js";
import { bucketFor } from "../lib/histogram.js";
import { clientKey } from "../lib/client-key.js";
import { accountOf } from "../lib/link.js";
import { fromLocalPage } from "../lib/local.js";
import { optionalUserId } from "../middleware/session.js";
import { ACTIVITY_KEEP_DAYS, Attempt, DailyActivity, LevelHistogram } from "../models/telemetry.js";

export const eventsRouter = Router();

eventsRouter.post(
  "/",
  rateLimit({ windowMs: 60 * 1000, limit: 60, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }),
  // navigator.sendBeacon sends text/plain (no CORS preflight); fetch may send JSON.
  express.text({ type: "text/plain", limit: "64kb" }),
  async (req, res) => {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: "Bad batch" });
      }
    }
    const batch = parseBatch(body);
    if (!batch) return res.status(400).json({ error: "Bad batch" });
    // Testing is never stored: developer mode (older pages tag it) and pages on localhost or the local network.
    if (batch.dev || fromLocalPage(req)) return res.status(204).end();

    await storeBatch(batch, optionalUserId(req));
    res.status(204).end();
  },
);

/** `signedInId` is the signed-in account. Signed-out play on a browser that belongs to an account is that account's too. */
export async function storeBatch({ anonId, since, sessionId, events }, signedInId = null) {
  const writes = [];
  const account = await accountOf(anonId, signedInId);
  const userId = account?._id ?? null;
  // A known player on another browser is not a new player.
  const joined = account?.createdAt ? dayOf(account.createdAt.getTime()) : null;

  // One activity upsert per day the batch touches (almost always one).
  const byDay = new Map();
  for (const event of events) {
    const day = dayOf(event.ts);
    const entry = byDay.get(day) ?? { activeMs: 0, opens: {}, games: new Set(), lastAt: 0 };
    if (event.type === "heartbeat") entry.activeMs += event.activeMs;
    if (event.type === "game_open") entry.opens[event.game] = (entry.opens[event.game] ?? 0) + 1;
    if (event.game) entry.games.add(event.game);
    entry.lastAt = Math.max(entry.lastAt, event.ts);
    byDay.set(day, entry);
  }
  for (const [day, entry] of byDay) {
    const inc = { activeMs: entry.activeMs };
    for (const [game, n] of Object.entries(entry.opens)) inc[`opens.${game}`] = n;
    const expireAt = new Date(`${day}T00:00:00Z`);
    expireAt.setUTCDate(expireAt.getUTCDate() + ACTIVITY_KEEP_DAYS);
    writes.push(
      DailyActivity.updateOne(
        { day, anonId },
        {
          $setOnInsert: { isNew: dayOf(since) === day && !(joined && joined < day), expireAt },
          $max: { lastAt: new Date(entry.lastAt) },
          $inc: inc,
          $addToSet: { games: { $each: [...entry.games] }, sessions: sessionId },
          ...(userId ? { $set: { userId } } : {}),
        },
        { upsert: true },
      ),
    );
  }

  const attempts = events
    .filter((event) => event.outcome)
    .map(({ ts, ...rest }) => {
      delete rest.type;
      return { ...rest, day: dayOf(ts), at: new Date(ts), anonId, userId, sessionId };
    });
  if (attempts.length) writes.push(Attempt.insertMany(attempts, { ordered: false }));

  // First clears (and finished endless runs) feed the "better than X%" histograms.
  for (const a of attempts) {
    const metrics = [];
    if (a.outcome === "win" && !a.replay) {
      if (a.ms !== undefined) metrics.push(["time", a.ms]);
      if (a.moves !== undefined) metrics.push(["moves", a.moves]);
    }
    if (a.outcome === "end" && a.score !== undefined) metrics.push(["score", a.score]);
    for (const [metric, value] of metrics) {
      writes.push(
        LevelHistogram.updateOne(
          { game: a.game, level: a.level, metric },
          { $inc: { n: 1, [`b.${bucketFor(metric, value)}`]: 1 } },
          { upsert: true },
        ),
      );
    }
  }
  await Promise.all(writes);
}
