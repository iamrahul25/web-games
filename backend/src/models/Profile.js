// One signed-in player's synced profile (see lib/profile.js), plus the numbers the leaderboards sort by.
// Kept forever: it is the player's progress.
import mongoose from "mongoose";

const { Schema } = mongoose;

const profileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, unique: true },
    /** Name shown on leaderboards: first name and last initial. */
    display: { type: String, default: "Player" },
    data: { type: Schema.Types.Mixed, default: {} },
    /** Goes up with every sync, so two at once can't overwrite each other (routes/me.js). Missing before the first one that counts. */
    rev: Number,
    points: { type: Number, default: 0 },
    clears: { type: Number, default: 0 },
    stars: { type: Number, default: 0 },
    weekKey: { type: Number, default: 0 },
    weekPts: { type: Number, default: 0 },
    monthKey: { type: Number, default: 0 },
    monthPts: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    streakDay: { type: String, default: "" },
    bestStreak: { type: Number, default: 0 },
    /** Per game: v sorts the game's board (stars then levels; the best score for endless games). */
    boards: { type: [{ _id: false, g: String, v: Number, c: Number, s: Number }], default: [] },
    /** Hidden from every leaderboard, by an admin on the player's page. */
    hidden: { type: Boolean, default: false },
    /** Levels this account can still add at once, and when that was worked out (lib/profile.js, admit). */
    room: Number,
    roomAt: Number,
    /** Why this player's results look made up, for the admins: { at, why: ["fast" | "jump" | "score:<game>"] }. */
    suspect: { type: { _id: false, at: Number, why: [String] }, default: undefined },
  },
  { timestamps: true, versionKey: false, minimize: false },
);
profileSchema.index({ points: -1 });
profileSchema.index({ updatedAt: -1 });
profileSchema.index({ weekKey: 1, weekPts: -1 });
profileSchema.index({ monthKey: 1, monthPts: -1 });
profileSchema.index({ streakDay: 1, streak: -1 });
profileSchema.index({ bestStreak: -1 });
profileSchema.index({ "boards.g": 1, "boards.v": -1 });

export const Profile = mongoose.model("Profile", profileSchema, "profiles");
