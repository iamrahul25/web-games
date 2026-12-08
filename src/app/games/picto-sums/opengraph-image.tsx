import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Picto Sums: picture maths puzzles";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Picto Sums", "What is each picture worth? 100 picture maths puzzles.", "Free puzzle game");
}
