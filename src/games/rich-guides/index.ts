import { businessTycoon } from "./business-tycoon";
import type { RichGuide } from "./types";

/** The games that have the new guide page. Being tried on Business Tycoon before the other games get it. */
export const RICH_GUIDES: Record<string, RichGuide> = {
  "business-tycoon": businessTycoon,
};
