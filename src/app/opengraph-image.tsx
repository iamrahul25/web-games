import { ogImage, OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: free online games of every kind`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Every kind of game. Free.", "Arcade, action, sports, strategy, puzzle and more. No download, no sign-up.");
}
