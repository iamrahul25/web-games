import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Fair Slice: cut the cake into equal pieces";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Fair Slice", "Tap to cut. Make every slice equal. 45 levels.", "Free puzzle game");
}
