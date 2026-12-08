import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Brick Breach: get the ball through the gap";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Brick Breach", "Bounce the ball through the gap and carve up the wall. 30 levels.", "Free arcade game");
}
