import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Mind Meter: nine brain tests for speed, memory and focus";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Mind Meter", "Nine quick brain tests: reaction, aim, memory, focus and tap speed. How do you rank?", "Free brain game");
}
