import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Sizzle Sort: the night market grill-sorting puzzle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Sizzle Sort", "Line up three skewers on the grill and serve them before time runs out!", "Free puzzle game");
}
