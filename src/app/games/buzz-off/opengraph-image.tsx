import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Buzz Off: draw a line to save the hamster from the bees";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Buzz Off", "Draw one line. Shield the hamster. Survive the swarm. 30 levels.", "Free physics puzzle");
}
