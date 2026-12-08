import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Prism Pop: the glowing block puzzle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Prism Pop", "Drop the blocks, fill the lines, make them pop!", "Free puzzle game");
}
