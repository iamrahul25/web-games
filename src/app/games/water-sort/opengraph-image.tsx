import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Water Sort: pour coloured liquids until every tube holds one colour";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Water Sort", "Pour, stack and sort every colour into its own tube. 40 hard levels.", "Free sorting puzzle");
}
