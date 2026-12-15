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
    /** The version of summarize() that wrote the numbers below. */
    sv: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    clears: { type: Number, default: 0 },
    stars: { type: Number, default: 0 },
    dayKey: { type: Number, default: 0 },
    dayPts: { type: Number, default: 0 },
    dayClears: { type: Number, default: 0 },
    dayStars: { type: Number, default: 0 },
    weekKey: { type: Number, default: 0 },
    weekPts: { type: Number, default: 0 },
    weekClears: { type: Number, default: 0 },
    weekStars: { type: Number, default: 0 },
    monthKey: { type: Number, default: 0 },
    monthPts: { type: Number, default: 0 },
    monthClears: { type: Number, default: 0 },
    monthStars: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    streakDay: { type: String, default: "" },
    bestStreak: { type: Number, default: 0 },
    /**
     * Per game: v sorts the game's all-time board (stars then levels; the best score for endless games), and dv, wv
     * and mv do the same for levels first cleared in the day, week and month the keys above name. k is the run of
     * days with a new level in that game, kd its last day and kb the longest one.
     */
    boards: {
      type: [{ _id: false, g: String, v: Number, c: Number, s: Number, dv: Number, wv: Number, mv: Number, k: Number, kb: Number, kd: String }],
      default: [],
    },
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false, minimize: false },
);
profileSchema.index({ points: -1 });
profileSchema.index({ dayKey: 1, dayPts: -1 });
profileSchema.index({ weekKey: 1, weekPts: -1 });
profileSchema.index({ monthKey: 1, monthPts: -1 });
profileSchema.index({ streakDay: 1, streak: -1 });
profileSchema.index({ "boards.g": 1, "boards.v": -1 });

export const Profile = mongoose.model("Profile", profileSchema, "profiles");
