// Mind Meter: one best score on one brain test (lib/bench.js), for a browser (anonId) and, when the player was
// signed in, their account (userId). The board names each row when it is read: the account's board name, else a guest
// name from the browser id. `name` is the nickname older versions of the game sent; it is no longer shown.
import mongoose from "mongoose";

const { Schema } = mongoose;

const benchScoreSchema = new Schema(
  {
    test: { type: String, required: true },
    anonId: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, default: "" },
    best: { type: Number, required: true },
    plays: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);
benchScoreSchema.index({ test: 1, anonId: 1 }, { unique: true });
benchScoreSchema.index({ test: 1, best: 1 });
benchScoreSchema.index({ userId: 1, test: 1 }, { sparse: true });

export const BenchScore = mongoose.model("BenchScore", benchScoreSchema, "bench_scores");
