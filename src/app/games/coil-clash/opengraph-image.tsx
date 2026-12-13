import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Coil Clash: an endless snake arena against smart bots";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Coil Clash", "Grow a glowing snake in an endless arena and outsmart bots with six brains, from Noodle to Apex.", "Free arcade game");
}
