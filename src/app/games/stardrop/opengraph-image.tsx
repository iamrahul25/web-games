import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Stardrop: a cosy merge game with planets";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Stardrop", "Drop, merge and grow from stardust to the Sun. 20 levels + Zen.", "Free merge game");
}
