import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Crowd Surge: a 3D crowd runner with number gates";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Crowd Surge", "Multiply your crowd through number gates, dodge traps, storm the fort and climb the multiplier steps.", "Free 3D crowd runner");
}
