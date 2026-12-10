import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Tile Tales: swap tiles to rebuild illustrated scenes";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Tile Tales", "Swap the tiles. Snap the pieces. Rebuild 10 illustrated scenes.", "Free picture puzzle");
}
