import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Trail: number path puzzle game";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Trail", "Draw one line through every square. Hit the numbers in order. 20 levels.", "Free puzzle game");
}
