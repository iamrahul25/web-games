import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Sprout Splash: dig a path for the water";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Sprout Splash", "Dig tunnels. Guide the water. Grow the sprout. 30 levels.", "Free puzzle game");
}
