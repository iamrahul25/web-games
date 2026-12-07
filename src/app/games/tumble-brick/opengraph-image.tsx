import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Tumble Brick: 3D block rolling puzzle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Tumble Brick", "Roll the brick. Stand it up. Drop it in the hole. 25 levels.", "Free puzzle game");
}
