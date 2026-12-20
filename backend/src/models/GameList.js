// A hand-picked, ordered list of games, changed on the /developer page. A list that was never changed has no document:
// the site then uses the one in its code.
import mongoose from "mongoose";

const { Schema } = mongoose;

const gameListSchema = new Schema(
  {
    /** Which list: "trending" or "all". */
    _id: { type: String },
    games: { type: [String], required: true },
  },
  { timestamps: true, versionKey: false },
);

export const GameList = mongoose.model("GameList", gameListSchema, "game_lists");
