import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Veggie Drop: a cute vegetable merge game";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Veggie Drop", "Drop, merge and grow 20 cute veggies from a pea to a pumpkin. Endless, beat your high score.", "Free merge game");
}
