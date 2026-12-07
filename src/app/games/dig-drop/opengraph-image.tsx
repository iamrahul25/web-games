import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Dig & Drop — sand digging ball sort puzzle game";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Dig & Drop", "Dig the sand. Sort the balls. 20 brain-teasing levels.", "Free puzzle game");
}
