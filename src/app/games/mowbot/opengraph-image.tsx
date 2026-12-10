import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Mowbot: swipe a robot mower through garden mazes";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Mowbot", "Swipe to roll. Mow every patch. Dodge the saws. 45 garden mazes.", "Free maze puzzle");
}
