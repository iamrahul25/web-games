// Storage for play data. Raw rows (attempts, daily activity) expire; the daily_* roll-ups and histograms are kept.
// Kept small on purpose: the free Atlas tier holds 512 MB. See docs/player-data-plan.md, section 6.
import mongoose from "mongoose";

const { Schema } = mongoose;
const DAY = 24 * 60 * 60;

/** One finished try at a level: won, failed, restarted or left. Endless games use level 0 and a score. */
const attemptSchema = new Schema(
  {
    day: { type: String, required: true },
    at: { type: Date, required: true },
    anonId: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, default: null },
    sessionId: String,
    attemptId: String,
    game: { type: String, required: true },
    level: { type: Number, required: true },
    outcome: { type: String, enum: ["win", "fail", "restart", "quit", "end"], required: true },
    reason: String,
    activeMs: Number,
    ms: Number,
    moves: Number,
    stars: Number,
    hints: Number,
    retries: Number,
    replay: Boolean,
    score: Number,
  },
  { versionKey: false },
);
attemptSchema.index({ at: 1 }, { expireAfterSeconds: 45 * DAY });
attemptSchema.index({ day: 1, game: 1, level: 1 });
attemptSchema.index({ userId: 1, at: -1 }, { partialFilterExpression: { userId: { $type: "objectId" } } });

/** One browser on one day (userId: the account it belongs to, see lib/link.js): active time, sessions, games opened. Source of active players and retention. */
const dailyActivitySchema = new Schema(
  {
    day: { type: String, required: true },
    anonId: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, default: null },
    isNew: { type: Boolean, default: false },
    lastAt: Date,
    activeMs: { type: Number, default: 0 },
    opens: { type: Map, of: Number, default: {} },
    games: [String],
    sessions: [String],
    expireAt: Date,
  },
  { versionKey: false, suppressReservedKeysWarning: true },
);
dailyActivitySchema.index({ day: 1, anonId: 1 }, { unique: true });
dailyActivitySchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });
dailyActivitySchema.index({ lastAt: -1 });
dailyActivitySchema.index({ anonId: 1, day: 1 });
dailyActivitySchema.index({ userId: 1, day: 1 }, { partialFilterExpression: { userId: { $type: "objectId" } } });

/** Counts of first-clear results per bucket, for "better than X% of players". Never expires. */
const histogramSchema = new Schema(
  {
    game: { type: String, required: true },
    level: { type: Number, required: true },
    metric: { type: String, enum: ["time", "moves", "score"], required: true },
    n: { type: Number, default: 0 },
    b: { type: Map, of: Number, default: {} },
  },
  { versionKey: false },
);
histogramSchema.index({ game: 1, level: 1, metric: 1 }, { unique: true });

const loose = { strict: false, versionKey: false };
const siteStatSchema = new Schema({ _id: String }, loose);
const gameStatSchema = new Schema({ day: String, game: String }, loose);
gameStatSchema.index({ day: 1, game: 1 }, { unique: true });
const levelStatSchema = new Schema({ day: String, game: String, level: Number }, loose);
levelStatSchema.index({ game: 1, level: 1, day: 1 }, { unique: true });
levelStatSchema.index({ day: 1 });
const lockSchema = new Schema({ _id: String, until: Date }, { versionKey: false });

export const Attempt = mongoose.model("Attempt", attemptSchema, "attempts");
export const DailyActivity = mongoose.model("DailyActivity", dailyActivitySchema, "daily_activity");
export const LevelHistogram = mongoose.model("LevelHistogram", histogramSchema, "level_histograms");
export const DailySiteStat = mongoose.model("DailySiteStat", siteStatSchema, "daily_site_stats");
export const DailyGameStat = mongoose.model("DailyGameStat", gameStatSchema, "daily_game_stats");
export const DailyLevelStat = mongoose.model("DailyLevelStat", levelStatSchema, "daily_level_stats");
export const JobLock = mongoose.model("JobLock", lockSchema, "job_locks");

export const ACTIVITY_KEEP_DAYS = 90;
