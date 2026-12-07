import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Parcel: rectangle split puzzle game";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Parcel", "Split the grid into rectangles. One clue in each. 20 levels.", "Free puzzle game");
}
