// The rows of the home page as set on /developer#order. One document; without it the site uses its own
// src/games/categories.json.
import mongoose from "mongoose";

const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    /** The filter button's shorter name. */
    label: String,
    icon: { type: String, required: true },
    color: { type: String, required: true },
    games: { type: [String], required: true },
  },
  { _id: false, id: false },
);

const homeLayoutSchema = new Schema(
  {
    _id: { type: String, default: "home" },
    categories: { type: [categorySchema], required: true },
    /** Games without a category on purpose. A game that is neither here nor in a category is newer than this layout. */
    unplaced: { type: [String], default: [] },
    /** Games the home page doesn't show. They keep their place in the categories, for when they are shown again. */
    hidden: { type: [String], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export const HomeLayout = mongoose.model("HomeLayout", homeLayoutSchema, "home_layout");
