import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Twofold: merge numbers puzzle game";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Twofold", "Merge matching neighbours. Every merge doubles. 20 levels.", "Free puzzle game");
}
