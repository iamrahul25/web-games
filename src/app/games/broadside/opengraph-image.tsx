import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Broadside: a one-on-one naval battle";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Broadside", "Hide your fleet. Hunt theirs. Four computer ranks, sonar, torpedoes and artillery.", "Free strategy game");
}
