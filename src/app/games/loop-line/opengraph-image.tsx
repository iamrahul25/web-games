import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Loop Line: draw the rails, time the trains";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Loop Line", "Draw the rails. Loop to wait. No crashes. 25 levels.", "Free puzzle game");
}
