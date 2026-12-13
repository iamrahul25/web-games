import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Knife Toss: aim true, never hit a knife";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Knife Toss", "Throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless.", "Free arcade game");
}
