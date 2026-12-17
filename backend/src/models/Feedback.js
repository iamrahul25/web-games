// One message sent from the /feedback page: a suggestion, a bug, a game idea or general feedback.
// Anyone can send one; a signed-in sender's name is kept with it, a guest's is not. Nothing is shown to other players
// until an admin approves it on the /developer dashboard, where the admin can also reply.
import mongoose from "mongoose";

const { Schema } = mongoose;

export const FEEDBACK_KINDS = ["suggestion", "bug", "feedback", "game-idea", "other"];
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 2000;
export const REPLY_MAX = 2000;

const feedbackSchema = new Schema(
  {
    kind: { type: String, required: true, enum: FEEDBACK_KINDS },
    message: { type: String, required: true, minlength: MESSAGE_MIN, maxlength: MESSAGE_MAX },
    /** The game it is about, if the sender picked one. */
    game: { type: String, default: "" },
    /** The sender's account; null for a guest. */
    userId: { type: Schema.Types.ObjectId, default: null },
    /** The sender's public name when it was sent ("Rahul K."), as on the leaderboards; "" for a guest. */
    name: { type: String, default: "" },
    /** A keyed hash of the sender's IP address, only to count how many they sent today. Never shown. */
    ipHash: { type: String, required: true },
    approved: { type: Boolean, default: false },
    approvedAt: { type: Date, default: null },
    reply: {
      type: new Schema({ text: { type: String, required: true, maxlength: REPLY_MAX }, at: { type: Date, required: true } }, { _id: false }),
      default: null,
    },
  },
  { timestamps: true, versionKey: false },
);
// Lists go newest first by _id, which grows with time, so a page's last id is where the next page starts.
// The public list: approved ones.
feedbackSchema.index({ approved: 1, _id: -1 });
// The daily limit per address.
feedbackSchema.index({ ipHash: 1, createdAt: -1 });
// A signed-in player's own messages.
feedbackSchema.index({ userId: 1, _id: -1 });

export const Feedback = mongoose.model("Feedback", feedbackSchema, "feedback");
