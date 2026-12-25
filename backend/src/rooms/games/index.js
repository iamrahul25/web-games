// The games that friends can play together online, by slug. How to add one: docs/multiplayer.md.
import { dotsAndBoxes } from "./dots-and-boxes.js";
import { ludo } from "./ludo.js";

export const ONLINE_GAMES = { ludo, "dots-and-boxes": dotsAndBoxes };
