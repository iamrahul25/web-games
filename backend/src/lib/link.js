// One player per account. Every browser has its own random id (anonId), so someone who plays on a phone and a laptop,
// or plays before signing in, starts out as several browsers. Their play rows carry the account's id (`userId`) from
// the moment any of those browsers signs in, and the dashboard counts players by `WHO`: the account when there is one,
// else the browser. Progress (stars, best times) is merged separately, in routes/me.js.
import { dayOf } from "./day.js";
import { Attempt, DailyActivity } from "../models/telemetry.js";
import { User } from "../models/User.js";

/** Aggregation expression for who a play row belongs to: the account, or the browser of a guest. */
export const WHO = { $ifNull: ["$userId", "$anonId"] };

/** Finds an account's rows. MongoDB only uses the userId indexes (which leave guests out) when $type is spelled out. */
export const rowsOf = (userId) => ({ userId: { $eq: userId, $type: "objectId" } });

/** The id the site sends when a browser keeps no storage. Many people share it, so it never belongs to an account. */
const SHARED_ID = "no-storage-anon";
export const canLink = (anonId) => anonId !== SHARED_ID;

/** The account a batch of play belongs to: the signed-in one, else the last one that signed in on this browser. */
export async function accountOf(anonId, userId) {
  if (userId) return (await User.findById(userId, { createdAt: 1 }).lean()) ?? { _id: userId };
  if (!canLink(anonId)) return null;
  return User.findOne({ anonIds: anonId }, { createdAt: 1 }).sort({ lastLoginAt: -1 }).lean();
}

/** Gives the account all play its browsers recorded while signed out. Running it again changes nothing. */
export async function linkBrowsers(user) {
  const guest = { anonId: { $in: (user.anonIds ?? []).filter(canLink) }, userId: null };
  const set = { $set: { userId: user._id } };
  // Attempts have no index by browser; the days the browser played narrow them down. The activity rows are what finds
  // those days, so they go last: if this stops halfway, the next run still sees what is left.
  const days = await DailyActivity.distinct("day", guest);
  if (days.length) {
    await Attempt.updateMany({ ...guest, day: { $in: days } }, set);
    await DailyActivity.updateMany(guest, set);
  }
  // A browser added later is not a new player.
  const first = await DailyActivity.findOne(rowsOf(user._id), { day: 1 }).sort({ day: 1 }).lean();
  if (!first) return;
  const joined = user.createdAt ? dayOf(user.createdAt.getTime()) : first.day;
  await DailyActivity.updateMany({ ...rowsOf(user._id), day: { $gt: first.day < joined ? first.day : joined }, isNew: true }, { $set: { isNew: false } });
}

/** Every account, oldest first: play on a shared browser from before anyone signed in goes to the first who did. */
export async function linkAllBrowsers() {
  for await (const user of User.find({ "anonIds.0": { $exists: true } }, { anonIds: 1, createdAt: 1 }).sort({ createdAt: 1 }).lean().cursor()) {
    await linkBrowsers(user);
  }
}
