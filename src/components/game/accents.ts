import type { CSSProperties } from "react";

/** One accent per game for the shared game shell, as light-dark() pairs. Everything else in the shell is shared. */
function accent(light: string, dark: string, fgLight: string, fgDark: string, softLight: string, softDark: string): CSSProperties {
  return {
    "--g-accent": `light-dark(${light}, ${dark})`,
    "--g-accent-fg": `light-dark(${fgLight}, ${fgDark})`,
    "--g-accent-soft": `light-dark(${softLight}, ${softDark})`,
  } as CSSProperties;
}

export const ACCENTS = {
  digDrop: accent("#b45309", "#fbbf24", "#ffffff", "#1c1203", "#fdedc9", "#3a2c10"),
  twofold: accent("#7c3aed", "#a78bfa", "#ffffff", "#160a2e", "#ede4ff", "#2a1f45"),
  wordwind: accent("#0f766e", "#2dd4bf", "#ffffff", "#04201d", "#d5f5ef", "#123430"),
  parcel: accent("#c2410c", "#fb923c", "#ffffff", "#1a0d05", "#fde3d3", "#3a2115"),
  trail: accent("#2563eb", "#60a5fa", "#ffffff", "#06142e", "#dde8fe", "#16264a"),
  stardrop: accent("#db2777", "#f472b6", "#ffffff", "#2a0717", "#fce1ef", "#3d1428"),
};
