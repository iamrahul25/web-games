import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Helix Drop: spin the tower, drop the ball";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Helix Drop", "Spin the tower, drop through the gaps, never land on red. 100 levels plus Endless.", "Free 3D arcade game");
}
