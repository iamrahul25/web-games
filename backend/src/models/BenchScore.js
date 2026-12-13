// Mind Meter: one device's best score on one brain test (lib/bench.js). Anonymous: the device id and a generated
// nickname. Kept until the test is reset.
import mongoose from "mongoose";

const { Schema } = mongoose;

const benchScoreSchema = new Schema(
  {
    test: { type: String, required: true },
    anonId: { type: String, required: true },
    name: { type: String, default: "" },
    best: { type: Number, required: true },
    plays: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false },
);
benchScoreSchema.index({ test: 1, anonId: 1 }, { unique: true });
benchScoreSchema.index({ test: 1, best: 1 });

export const BenchScore = mongoose.model("BenchScore", benchScoreSchema, "bench_scores");
