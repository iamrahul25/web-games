import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Wordwind: word path puzzle game";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Wordwind", "Trace hidden themed words through every square. 20 levels.", "Free puzzle game");
}
