"use client";

import { motion } from "motion/react";

const U = 46;
const X0 = 38;
const Y0 = 8;
// 4×4 letters in three regions: STAR, MOONBEAM (snaking), NOVA.
const GRID = "STARMOONMAEBNOVA";
const A = [0, 1, 2, 3];
const B = [4, 5, 6, 7, 11, 10, 9, 8];
const C = [12, 13, 14, 15];
const pt = (i: number) => [X0 + (i % 4) * U + U / 2, Y0 + Math.floor(i / 4) * U + U / 2] as const;
const d = (p: number[]) => p.map((c, i) => `${i ? "L" : "M"}${pt(c)[0]} ${pt(c)[1]}`).join(" ");

/** Looping mini-scene for the game card: words wind through outlined regions. */
export default function WordwindPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full bg-[#f6f5fb]" aria-hidden>
      <rect x={X0} y={Y0} width={U * 4} height={U * 4} fill="#fff" />
      {[1, 2, 3].map((k) => (
        <g key={k} stroke="#e4e2ee" strokeWidth={1.5}>
          <line x1={X0 + k * U} y1={Y0} x2={X0 + k * U} y2={Y0 + 4 * U} />
          <line x1={X0} y1={Y0 + k * U} x2={X0 + 4 * U} y2={Y0 + k * U} />
        </g>
      ))}
      {(
        [
          [A, "#0d9488", 0.04],
          [B, "#7c3aed", 0.22],
          [C, "#ea580c", 0.46],
        ] as const
      ).map(([p, col, s]) => (
        // Each trail stays invisible until it starts drawing and fades out (instead of shrinking back)
        // before the loop restarts, so no stray round-cap dots flash between loops.
        <motion.path
          key={col}
          d={d([...p])}
          fill="none"
          stroke={col}
          strokeWidth={30}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0, 1, 1, 1, 0], opacity: [0, 0, 1, 1, 0, 0] }}
          transition={{ duration: 6, times: [0, s, s + 0.16, 0.86, 0.95, 1], repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {GRID.split("").map((ch, i) => (
        <text key={i} x={pt(i)[0]} y={pt(i)[1] + 1} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fill="#17132b">
          {ch}
        </text>
      ))}
      <path
        d={`M${X0} ${Y0 + U}H${X0 + 4 * U} M${X0} ${Y0 + 3 * U}H${X0 + 4 * U}`}
        stroke="#2a2640"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <rect x={X0} y={Y0} width={U * 4} height={U * 4} fill="none" stroke="#2a2640" strokeWidth={4} />
    </svg>
  );
}
