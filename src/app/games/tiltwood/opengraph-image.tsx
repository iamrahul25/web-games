import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Tiltwood: tilt the board, roll the marble home";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Tiltwood", "Tilt the wooden board. Dodge the holes. Roll the marble home. 30 levels in 3D.", "Free 3D tilt maze");
}
