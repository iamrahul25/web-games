"use client";

import { motion } from "motion/react";

const U = 62;
const X0 = 37;
const Y0 = 7;
const T: [string, string][] = [
  ["#0ea5e9", "2"],
  ["#0d9488", "4"],
  ["#16a34a", "8"],
  ["#84cc16", "16"],
  ["#f97316", "64"],
];

function Tile({ c, r, col, label }: { c: number; r: number; col: string; label: string }) {
  return (
    <g transform={`translate(${X0 + c * U + 4} ${Y0 + r * U + 4})`}>
      <rect y={4} width={U - 8} height={U - 8} rx={13} fill={col} opacity={0.5} />
      <rect width={U - 8} height={U - 8} rx={13} fill={col} />
      <rect x={6} y={5} width={U - 20} height={15} rx={8} fill="#fff" opacity={0.28} />
      <text x={(U - 8) / 2} y={(U - 8) / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} fill="#fff">
        {label}
      </text>
    </g>
  );
}

/** Looping mini-scene for the game card: two 2s merge into a 4 on a 3×3 board. */
export default function TwofoldPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full bg-[#f6f5fb]" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={X0 + (i % 3) * U + 4} y={Y0 + Math.floor(i / 3) * U + 4} width={U - 8} height={U - 8} rx={13} fill="#e9e7f2" />
      ))}
      <Tile c={2} r={0} col={T[4][0]} label="64" />
      <Tile c={0} r={1} col={T[1][0]} label="4" />
      <Tile c={1} r={1} col={T[2][0]} label="8" />
      <Tile c={2} r={1} col={T[3][0]} label="16" />
      <Tile c={0} r={2} col={T[2][0]} label="8" />
      <Tile c={1} r={2} col={T[2][0]} label="8" />
      <Tile c={2} r={2} col={T[3][0]} label="16" />
      <Tile c={0} r={0} col={T[0][0]} label="2" />
      {/* the 2 on the right slides onto its twin, which becomes a 4 */}
      <motion.g animate={{ x: [0, 0, -U, -U, 0], opacity: [1, 1, 1, 0, 0] }} transition={{ duration: 3.2, times: [0, 0.3, 0.45, 0.46, 1], repeat: Infinity }}>
        <Tile c={1} r={0} col={T[0][0]} label="2" />
      </motion.g>
      <motion.g animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.6, 0.6, 1.12, 1, 1] }} style={{ transformBox: "fill-box", transformOrigin: "center" }} transition={{ duration: 3.2, times: [0, 0.45, 0.52, 0.6, 1], repeat: Infinity }}>
        <Tile c={0} r={0} col={T[1][0]} label="4" />
      </motion.g>
    </svg>
  );
}
