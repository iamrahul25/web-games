// A room of friends who play together, kept so that a restart of the server doesn't end their game (rooms/store.js).
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: String, // the room's code
    /** The server that has the room in memory. Only that one writes it. */
    owner: { type: String, required: true },
    room: { type: mongoose.Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false, minimize: false },
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OnlineRoom = mongoose.model("OnlineRoom", schema);
