import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Lumen Board: light every bulb circuit puzzle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Lumen Board", "Turn the wires. Carry the power. Light every bulb. 20 levels.", "Free puzzle game");
}
