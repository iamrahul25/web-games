import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Loot Lasso: draw a rope around the treasure and pull it up";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Loot Lasso", "Draw one loop. Pull it tight. Haul up the gems, leave the junk. 30 levels.", "Free rope puzzle");
}
