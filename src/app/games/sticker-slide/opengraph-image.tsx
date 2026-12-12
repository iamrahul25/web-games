import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Sticker Slide: slide the tiles, collect the stickers";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Sticker Slide", "Slide the numbered tiles into place and collect 50 cute stickers. Easy to very hard.", "Free sliding picture puzzle");
}
