import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Still Bug: find the insect that is not moving";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Still Bug", "Every bug twitches but one. Find it. 30 levels.", "Free puzzle game");
}
