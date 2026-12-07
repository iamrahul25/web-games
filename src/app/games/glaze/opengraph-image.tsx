import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Glaze: close every loop puzzle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Glaze", "Turn the tiles. Close every loop. 25 levels.", "Free puzzle game");
}
