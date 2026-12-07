"use client";

import { motion } from "motion/react";

// 4×4 board; the path visits every cell, hitting 1→4 in order.
const U = 50;
const CELLS = [0, 1, 2, 3, 7, 6, 5, 4, 8, 12, 13, 9, 10, 14, 15, 11];
const NUMS = [0, 5, 13, 11];
const pt = (i: number) => [(3 - (i % 4)) * U + U / 2 + 30, Math.floor(i / 4) * U + U / 2] as const;
const D = CELLS.map((c, i) => `${i ? "L" : "M"}${pt(c)[0]} ${pt(c)[1]}`).join(" ");

/** Looping mini-scene for the game card: a trail draws itself across a 4×4 board. */
export default function TrailPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full bg-[#f4f5f8]" aria-hidden>
      <defs>
        <linearGradient id="tp-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="0.5" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect x={30} y={0} width={200} height={200} rx={14} fill="#fff" stroke="#d5dae3" strokeWidth={2} />
      {[1, 2, 3].map((k) => (
        <g key={k} stroke="#e3e6ed" strokeWidth={1.5}>
          <line x1={30 + k * U} y1={0} x2={30 + k * U} y2={200} />
          <line x1={30} y1={k * U} x2={230} y2={k * U} />
        </g>
      ))}
      <motion.path
        d={D}
        fill="none"
        stroke="url(#tp-grad)"
        strokeWidth={30}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: [0, 1, 1, 0] }}
        transition={{ duration: 5, times: [0, 0.6, 0.85, 1], repeat: Infinity, ease: "easeInOut" }}
      />
      <line x1={130} y1={100} x2={180} y2={100} stroke="#111827" strokeWidth={5} strokeLinecap="round" />
      {NUMS.map((c, i) => (
        <g key={c}>
          <circle cx={pt(c)[0]} cy={pt(c)[1]} r={14} fill="#111827" />
          <text x={pt(c)[0]} y={pt(c)[1] + 1} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="#fff">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
