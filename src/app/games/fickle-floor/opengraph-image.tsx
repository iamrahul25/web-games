import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Fickle Floor: a troll platformer where the level cheats";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Fickle Floor", "Floors drop, spikes pop, doors run away. 60 trap-filled rooms in six worlds.", "Free troll platformer");
}
