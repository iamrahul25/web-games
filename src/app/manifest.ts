import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "Oolo",
    description: SITE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0c0818",
    theme_color: "#0c0818",
    icons: [{ src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
