// Brings profiles saved by an older summarize() up to date, so new leaderboards start out complete instead of filling
// up as players come back. Runs when the server starts and does nothing once every profile is current.
import { sanitize, summarize, SUMMARY_VERSION } from "../lib/profile.js";
import { Profile } from "../models/Profile.js";

export async function resummarize(now = Date.now()) {
  let count = 0;
  for await (const doc of Profile.find({ sv: { $ne: SUMMARY_VERSION } }, { data: 1, updatedAt: 1 }).lean().cursor()) {
    // Matching updatedAt leaves a profile alone if its player synced meanwhile: that sync wrote fresh numbers.
    const { modifiedCount } = await Profile.updateOne(
      { _id: doc._id, updatedAt: doc.updatedAt },
      { $set: summarize(sanitize(doc.data, now), now) },
      { timestamps: false },
    );
    count += modifiedCount;
  }
  return count;
}
