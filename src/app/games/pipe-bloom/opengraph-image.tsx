import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Pipe Bloom: turn the pipes and water the garden";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Pipe Bloom", "Turn the pipes. Let the water flow. Make the garden bloom. 50 levels.", "Free pipe puzzle");
}
