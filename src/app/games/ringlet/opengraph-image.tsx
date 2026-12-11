import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Ringlet: twist the rings and set them free";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Ringlet", "Twist the rings. Slip the clasps. Set them all free. 30 levels.", "Free ring puzzle");
}
