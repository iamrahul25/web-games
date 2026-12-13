import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Stack Tower: drop it, slice it, build to the clouds";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Stack Tower", "Tap to drop each slab, slice off the overhang, build to the clouds. 100 levels plus Endless.", "Free 3D arcade game");
}
