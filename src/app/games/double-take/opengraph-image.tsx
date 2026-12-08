import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Double Take: spot the difference";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Double Take", "Spot the differences in 40 cute scenes. From 3 to 10.", "Free puzzle game");
}
