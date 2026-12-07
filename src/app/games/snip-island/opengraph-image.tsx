import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Snip Island: cut the island, save the animals";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Snip Island", "Cut the island to keep the wolves from the lambs. 45 levels.", "Free puzzle game");
}
