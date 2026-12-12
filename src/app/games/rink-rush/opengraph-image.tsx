import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Rink Rush: fast air hockey on ice against bots";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Rink Rush", "Fast air hockey on ice. Beat 25 bots across five tiers, from Rookie to Legend.", "Free air hockey game");
}
