import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Cable Fix: connect the broken cable";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Cable Fix", "Join the matching wires of a cut cable. Never cross!", "Free puzzle game");
}
