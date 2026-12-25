// The result of a game that friends played together online, written by the server that ran it and never by a browser.
// Guests are counted, but not named.
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    game: { type: String, required: true },
    at: { type: Date, required: true },
    ms: Number,
    steps: Number,
    players: [
      {
        _id: false,
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        bot: { type: Boolean, default: false },
        /** Left before the end: a bot played on. */
        left: { type: Boolean, default: false },
        /** 0 for the winner. Equal places are a tie. */
        place: { type: Number, required: true },
      },
    ],
  },
  { versionKey: false },
);
schema.index({ "players.user": 1, at: -1 });
schema.index({ game: 1, at: -1 });

export const OnlineMatch = mongoose.model("OnlineMatch", schema);
