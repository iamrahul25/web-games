import type { ReactNode } from "react";
import RatioFrame from "@/components/game/RatioFrame";

/** Every game page can be shown in the developer recording frame (see /developer). */
export default function GamesLayout({ children }: { children: ReactNode }) {
  return <RatioFrame>{children}</RatioFrame>;
}
