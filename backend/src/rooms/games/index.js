// The games that friends can play together online, by slug. How to add one: docs/multiplayer.md.
import { blindSalvo } from "./blind-salvo.js";
import { businessTycoon } from "./business-tycoon.js";
import { dotsAndBoxes } from "./dots-and-boxes.js";
import { ludo } from "./ludo.js";
import { patchlands } from "./patchlands.js";

export const ONLINE_GAMES = { ludo, "dots-and-boxes": dotsAndBoxes, "blind-salvo": blindSalvo, patchlands, "business-tycoon": businessTycoon };
