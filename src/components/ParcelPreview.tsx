"use client";

import { motion } from "motion/react";

const U = 44;
const X0 = 42;
const Y0 = 12;
// 4×4 board split into patches that draw in one after another.
const PATCHES: [number, number, number, number, string, string][] = [
  [0, 0, 2, 2, "#ea580c", "4"],
  [2, 0, 2, 1, "#0284c7", "2"],
  [2, 1, 1, 3, "#16a34a", "3"],
  [3, 1, 1, 3, "#9333ea", ""],
  [0, 2, 2, 2, "#db2777", "4"],
];

/** Looping mini-scene for the game card: patches snap into place around their clues. */
export default function ParcelPreview() {
  const n = PATCHES.length;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full bg-[#f6f5fb]" aria-hidden>
      <rect x={X0} y={Y0} width={U * 4} height={U * 4} rx={10} fill="#fff" stroke="#d9d6e6" strokeWidth={2} />
      {[1, 2, 3].map((k) => (
        <g key={k} stroke="#e4e2ee" strokeWidth={1.5} strokeDasharray="4 4">
          <line x1={X0 + k * U} y1={Y0} x2={X0 + k * U} y2={Y0 + 4 * U} />
          <line x1={X0} y1={Y0 + k * U} x2={X0 + 4 * U} y2={Y0 + k * U} />
        </g>
      ))}
      {PATCHES.map(([x, y, w, h, c], i) => {
        const s = 0.05 + (i / n) * 0.55;
        return (
          <motion.rect
            key={i}
            x={X0 + x * U + 3}
            y={Y0 + y * U + 3}
            width={w * U - 6}
            height={h * U - 6}
            rx={9}
            fill={c}
            fillOpacity={0.25}
            stroke={c}
            strokeWidth={3.5}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: [0, 0, 1, 1, 0, 0], scale: [0.85, 0.85, 1, 1, 1, 0.85] }}
            transition={{ duration: 6, times: [0, s, s + 0.06, 0.86, 0.95, 1], repeat: Infinity, ease: "easeOut" }}
          />
        );
      })}
      {PATCHES.map(([x, y, w, h, c, label], i) => {
        const cx = X0 + (x + 0.5) * U;
        const cy = Y0 + (y + 0.5) * U;
        const [bw, bh] = w === h ? [24, 24] : h > w ? [18, 28] : [30, 18];
        return (
          <g key={`c${i}`} transform={`translate(${cx} ${cy})`}>
            <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={5} fill={label ? c : "#fff"} stroke={c} strokeWidth={label ? 0 : 2.5} strokeDasharray={label ? undefined : "4 3"} />
            {label && (
              <text y={1} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="#fff">
                {label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
