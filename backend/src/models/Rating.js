// One signed-in player's rating of one game, 1 to 5 stars. Rating again replaces it.
import mongoose from "mongoose";

const { Schema } = mongoose;

const ratingSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    game: { type: String, required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true, versionKey: false },
);
ratingSchema.index({ userId: 1, game: 1 }, { unique: true });
// Holds everything the averages need, so they are worked out from the index alone.
ratingSchema.index({ game: 1, stars: 1 });

export const Rating = mongoose.model("Rating", ratingSchema, "ratings");
