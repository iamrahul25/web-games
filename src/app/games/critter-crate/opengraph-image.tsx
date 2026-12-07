import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Critter Crate: pack the critters into the box";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Critter Crate", "Pack every squishy critter into the box. 45 levels.", "Free puzzle game");
}
