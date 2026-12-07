import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Neon Link: connect the dots line puzzle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Neon Link", "Link every pair. Never cross. Fill the board. 30 levels.", "Free puzzle game");
}
