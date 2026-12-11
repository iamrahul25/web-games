import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Snapfit: slide the blocks, snap the pictures";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Snapfit", "Slide the blocks. Line up the pieces. Snap every picture together. 30 levels.", "Free picture puzzle");
}
