// One player's public profile, opened from the leaderboard. Keyed by the profile's own id (never the account id).
// Everyone sees what the leaderboard already shows plus the profile page's numbers; admins also see the player's full
// name, photo and email, and profiles hidden from the boards. Admins can open a guest too, by browser id (lib/guest.js).
import express, { Router } from "express";
import mongoose from "mongoose";
import { accountOfBrowser, guestProfile, isBrowserId } from "../lib/guest.js";
import { limiter } from "../lib/limiter.js";
import { COUNTERS, sanitize, weekStart } from "../lib/profile.js";
import { Profile, statsAreRemote, statsReady, statsUserId, User } from "../lib/stats-source.js";
import { isAdminEmail, requireAdmin } from "../middleware/admin.js";
import { optionalUserId } from "../middleware/session.js";
import { User as Viewer } from "../models/User.js";

export const playersRouter = Router();

playersRouter.use(limiter(60 * 1000, 60));
playersRouter.use(statsReady);

/** Per-device counters are keyed by browser id: add them up into one so no id leaves the server. A game's own save
 * (coins, what was bought) is the player's business and stays out too. */
function publicData(data) {
  const profile = sanitize(data);
  const total = Object.fromEntries(COUNTERS.map((c) => [c, 0]));
  for (const counters of Object.values(profile.dev)) for (const c of COUNTERS) total[c] += counters[c] ?? 0;
  for (const game of Object.values(profile.games)) delete game.s;
  return { ...profile, dev: { all: total } };
}

/** Where the profile stands on the week and all-time boards (null when it is not on one). */
async function ranks(doc, now) {
  const week = weekStart(now);
  const onWeek = doc.weekKey === week && doc.weekPts > 0;
  const [weekAbove, allAbove] = await Promise.all([
    onWeek ? Profile.countDocuments({ hidden: false, weekKey: week, weekPts: { $gt: doc.weekPts } }) : null,
    doc.points > 0 ? Profile.countDocuments({ hidden: false, points: { $gt: doc.points } }) : null,
  ]);
  return {
    week: onWeek ? { rank: weekAbove + 1, value: doc.weekPts } : null,
    all: doc.points > 0 ? { rank: allAbove + 1, value: doc.points } : null,
  };
}

const isId = (id) => mongoose.isValidObjectId(id) && String(new mongoose.Types.ObjectId(id)) === id;

/** Hides a player from every leaderboard, or shows them again (which also clears the mark that their results look made up). */
playersRouter.put("/:id/hidden", requireAdmin, express.json({ limit: "1kb" }), async (req, res) => {
  const { id } = req.params;
  const hidden = req.body?.hidden;
  if (typeof hidden !== "boolean") return res.status(400).json({ error: "Say whether to hide the player" });
  if (statsAreRemote()) return res.status(409).json({ error: "These are the live site's players, and they can only be read here. Hide the player on the live site" });
  const doc = isId(id) ? await Profile.findByIdAndUpdate(id, hidden ? { $set: { hidden } } : { $set: { hidden }, $unset: { suspect: 1 } }, { returnDocument: "after", timestamps: false }).lean() : null;
  if (!doc) return res.status(404).json({ error: "No such player" });
  res.json({ hidden: doc.hidden, suspect: doc.suspect ?? null });
});

playersRouter.get("/:id", async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  const browser = !isId(req.params.id) && isBrowserId(req.params.id) ? req.params.id : null;
  if (!browser && !isId(req.params.id)) return res.status(404).json({ error: "No such player" });

  const viewerId = optionalUserId(req);
  const [found, viewer, me] = await Promise.all([
    browser ? null : Profile.findById(req.params.id).lean(),
    viewerId && mongoose.isValidObjectId(viewerId) ? Viewer.findById(viewerId, { email: 1 }).lean() : null,
    statsUserId(viewerId),
  ]);
  const admin = isAdminEmail(viewer?.email);
  let doc = found;
  if (browser && admin) {
    const userId = await accountOfBrowser(browser);
    if (!userId) {
      const play = await guestProfile(browser);
      if (!play) return res.status(404).json({ error: "No such player" });
      return res.json({ player: { id: browser, name: "Guest", you: false, guest: play.guest }, profile: publicData(play.profile), ranks: { week: null, all: null } });
    }
    // The guest has signed in since: their account's profile has it all.
    doc = await Profile.findOne({ userId }).lean();
  }
  if (!doc || (doc.hidden && !admin)) return res.status(404).json({ error: "No such player" });

  const now = Date.now();
  const [account, rank] = await Promise.all([
    admin ? User.findById(doc.userId, { name: 1, email: 1, picture: 1, createdAt: 1, lastLoginAt: 1 }).lean() : null,
    ranks(doc, now),
  ]);
  res.json({
    player: {
      id: String(doc._id),
      name: doc.display,
      you: me ? doc.userId.equals(me) : false,
      ...(admin && {
        admin: {
          name: account?.name ?? "",
          email: account?.email ?? "",
          picture: account?.picture ?? "",
          accountId: String(doc.userId),
          hidden: doc.hidden,
          suspect: doc.suspect ?? null,
          createdAt: account?.createdAt ?? null,
          lastLoginAt: account?.lastLoginAt ?? null,
          syncedAt: doc.updatedAt,
        },
      }),
    },
    profile: publicData(doc.data),
    ranks: rank,
  });
});
