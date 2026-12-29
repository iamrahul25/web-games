// A guest's profile, for admins. Guests keep their progress in their own browser and never send it, so it is put together
// from the play their browser recorded, in the format of lib/profile.js. It covers what is still kept: attempts of the last
// 45 days, active time of the last 90. Days are UTC, and what needs the player's own clock (night, early) stays at 0.
import { canLink } from "./link.js";
import { COUNTERS } from "./profile.js";
import { Attempt, DailyActivity } from "./stats-source.js";

const BROWSER_ID = /^[A-Za-z0-9_-]{8,64}$/;

/** One browser's id, as opposed to the id that browsers without storage share. */
export const isBrowserId = (id) => BROWSER_ID.test(id) && canLink(id);

/** The account a browser's play belongs to, or null for a guest. */
export async function accountOfBrowser(anonId) {
  const row = await DailyActivity.findOne({ anonId, userId: { $ne: null } }, { userId: 1 }).sort({ day: -1 }).lean();
  return row?.userId ?? null;
}

const is = (outcome) => ({ $eq: ["$outcome", outcome] });
const countIf = (cond) => ({ $sum: { $cond: [cond, 1, 0] } });
/** The lowest known value ($min skips null): 0 means the game did not measure it. */
const lowest = (field) => ({ $min: { $cond: [{ $and: [is("win"), { $gt: [field, 0] }] }, field, null] } });
const ms = (date) => (date ? new Date(date).getTime() : 0);

/** `{ profile, guest }`, or null when nothing is kept of this browser. */
export async function guestProfile(anonId) {
  const mine = { anonId, userId: null };
  const activity = await DailyActivity.find(mine, { _id: 0, day: 1, lastAt: 1, activeMs: 1, sessions: 1 }).sort({ day: 1 }).lean();
  if (!activity.length) return null;

  // Attempts have no index by browser; the days it played narrow them down.
  const [play] = await Attempt.aggregate([
    { $match: { ...mine, day: { $in: activity.map((row) => row.day) } } },
    {
      $facet: {
        levels: [
          {
            $group: {
              _id: { game: "$game", level: "$level" },
              cleared: { $max: is("win") },
              stars: { $max: { $cond: [is("win"), { $ifNull: ["$stars", 0] }, 0] } },
              ms: lowest("$ms"),
              moves: lowest("$moves"),
              // Only a first clear says when the level was cleared; a replay is later.
              at: { $min: { $cond: [{ $and: [is("win"), { $ne: ["$replay", true] }] }, "$at", null] } },
              best: { $max: { $cond: [is("end"), "$score", null] } },
              last: { $max: "$at" },
            },
          },
        ],
        runs: [
          { $match: { $or: [{ outcome: "end", score: { $gt: 0 } }, { outcome: "win", replay: true }] } },
          { $group: { _id: { game: "$game", day: "$day" }, score: { $max: { $ifNull: ["$score", 0] } } } },
        ],
        days: [{ $match: { outcome: { $in: ["win", "end"] } } }, { $group: { _id: "$day", n: { $sum: 1 } } }],
        counters: [
          {
            $group: {
              _id: null,
              wins: countIf(is("win")),
              fails: countIf(is("fail")),
              quits: countIf(is("quit")),
              restarts: countIf(is("restart")),
              runs: countIf(is("end")),
              hints: { $sum: { $ifNull: ["$hints", 0] } },
              hintFree: countIf({ $and: [is("win"), { $not: [{ $gt: ["$hints", 0] }] }] }),
              comebacks: countIf({ $and: [is("win"), { $gte: ["$retries", 5] }] }),
            },
          },
        ],
      },
    },
  ]);

  const games = {};
  for (const row of play.levels) {
    const game = (games[row._id.game] ??= {});
    if (row.cleared) (game.l ??= {})[row._id.level] = [row.stars, row.ms ?? 0, row.moves ?? 0, ms(row.at)];
    if (row.best) game.best = Math.max(game.best ?? 0, row.best);
    game.p = Math.max(game.p ?? 0, ms(row.last));
  }
  for (const row of play.runs) (games[row._id.game].d ??= {})[row._id.day] = row.score;
  const counters = { ...Object.fromEntries(COUNTERS.map((c) => [c, 0])), ...play.counters[0] };
  delete counters._id;
  counters.ms = activity.reduce((sum, row) => sum + (row.activeMs ?? 0), 0);

  return {
    profile: {
      v: 1,
      // Noon, so that the month it shows is right in every time zone.
      since: Date.parse(`${activity[0].day}T12:00:00Z`),
      games,
      days: Object.fromEntries(play.days.map((row) => [row._id, row.n])),
      dev: { [anonId]: counters },
      badges: {}, // the page works them out from the rest
    },
    guest: {
      firstDay: activity[0].day,
      lastAt: activity.reduce((last, row) => (row.lastAt > last ? row.lastAt : last), new Date(0)),
      days: activity.length,
      sessions: activity.reduce((sum, row) => sum + (row.sessions?.length ?? 0), 0),
    },
  };
}
