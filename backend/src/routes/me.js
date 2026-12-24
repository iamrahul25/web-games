import express, { Router } from "express";
import { limiter } from "../lib/limiter.js";
import { admit, impossibleBests, merge, pace, ROOM_MAX, roomNow, sanitize, summarize } from "../lib/profile.js";
import { requireAuth } from "../middleware/session.js";
import { Profile } from "../models/Profile.js";
import { User } from "../models/User.js";

export const meRouter = Router();

meRouter.use(limiter(60 * 1000, 30));
// A full profile can be larger than the site's usual 20 kB request limit; sendBeacon-style text bodies are accepted too.
meRouter.use(express.json({ limit: "256kb" }), express.text({ type: "text/plain", limit: "256kb" }));
meRouter.use(requireAuth);

/** How often a sync starts over when another device's got in between. Each round lets at least one through. */
const TRIES = 10;

/** "Rahul Kumar" → "Rahul K." */
export function displayName(name) {
  const parts = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Player";
  const first = parts[0].slice(0, 20);
  return parts.length > 1 ? `${first} ${parts.at(-1)[0].toUpperCase()}.` : first;
}

meRouter.get("/profile", async (req, res) => {
  const doc = await Profile.findOne({ userId: req.userId }).lean();
  res.json({ profile: doc ? sanitize(doc.data) : null });
});

/** Sync: merges this device's profile into the account's and returns the combined one. */
meRouter.put("/profile", async (req, res) => {
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Bad profile" });
    }
  }
  // A tab that still shows the account before: its progress is not this account's. (Older pages do not say who they are.)
  if (body?.user && body.user !== req.userId) return res.status(409).json({ error: "Another account is signed in" });
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: "Not signed in" });

  for (let i = 0; i < TRIES; i++) {
    const merged = await saveMerged(user, body?.profile);
    if (merged) return res.json({ profile: merged });
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 20 * (i + 1)));
  }
  res.status(503).json({ error: "Busy, try again" });
});

/** Merges a device's profile into the stored one. Null when another sync changed that one meanwhile: nothing is written then. */
async function saveMerged(user, raw) {
  const now = Date.now();
  const doc = await Profile.findOne({ userId: user._id }).lean();
  const stored = sanitize(doc?.data, now);
  const room = roomNow(doc?.room ?? ROOM_MAX, doc?.roomAt ?? now, now);
  const { profile, added, held } = admit(stored, sanitize(raw, now), room);
  const merged = merge(stored, profile);
  const why = [...(held ? ["jump"] : []), ...(pace(merged) ? ["fast"] : []), ...impossibleBests(raw).map((g) => `score:${g}`)];
  if (!merged.since) merged.since = user.createdAt?.getTime() ?? now;
  const next = {
    data: merged,
    display: displayName(user.name),
    ...summarize(merged, now),
    room: room - added,
    roomAt: now,
    ...(why.length && { suspect: { at: now, why } }),
  };
  try {
    if (doc) {
      // Only the profile that was read above; `null` also finds one from before `rev`.
      const { matchedCount } = await Profile.updateOne({ userId: user._id, rev: doc.rev ?? null }, { $set: { ...next, rev: (doc.rev ?? 0) + 1 } });
      return matchedCount ? merged : null;
    }
    await Profile.create({ userId: user._id, ...next, rev: 1 });
    return merged;
  } catch (error) {
    if (error.code === 11000) return null; // another device's first sync made the profile just now
    throw error;
  }
}
