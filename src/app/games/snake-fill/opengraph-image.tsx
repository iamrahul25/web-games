import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Snake Fill: grow, coil and fill every tile";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Snake Fill", "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds.", "Free arcade game");
}
