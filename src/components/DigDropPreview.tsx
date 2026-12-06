"use client";

import { motion } from "motion/react";

const PATH_A = "M70 40 L70 70 L120 110 L120 160";
const PATH_B = "M190 50 L190 80 L150 120 L200 160";
const BALLS = [
  { path: PATH_A, color: "#ef4444", delay: 0 },
  { path: PATH_A, color: "#ef4444", delay: 0.45 },
  { path: PATH_A, color: "#ef4444", delay: 0.9 },
  { path: PATH_B, color: "#3b82f6", delay: 1.6 },
  { path: PATH_B, color: "#3b82f6", delay: 2.05 },
  { path: PATH_B, color: "#3b82f6", delay: 2.5 },
];

/** Looping mini-scene for the game card: balls roll down dug tunnels into jars. */
export default function DigDropPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dd-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dcaa" />
          <stop offset="1" stopColor="#d9b274" />
        </linearGradient>
        <radialGradient id="dd-red" cx="0.35" cy="0.3">
          <stop offset="0" stopColor="#fca5a5" />
          <stop offset="1" stopColor="#b91c1c" />
        </radialGradient>
        <radialGradient id="dd-blue" cx="0.35" cy="0.3">
          <stop offset="0" stopColor="#93c5fd" />
          <stop offset="1" stopColor="#1e40af" />
        </radialGradient>
      </defs>
      <rect width="260" height="168" fill="url(#dd-sand)" />
      <rect y="166" width="260" height="34" fill="#2b180e" />
      {[PATH_A, PATH_B].map((d) => (
        <path key={d} d={d} stroke="#3a2214" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
      <circle cx="70" cy="40" r="15" fill="#3a2214" />
      <circle cx="190" cy="50" r="15" fill="#3a2214" />
      <ellipse cx="220" cy="120" rx="22" ry="18" fill="#8b93a1" />
      {/* jars */}
      {[
        { x: 120, c: "#ef4444" },
        { x: 200, c: "#3b82f6" },
      ].map((j) => (
        <g key={j.x}>
          <rect x={j.x - 18} y="164" width="36" height="5" rx="2.5" fill={j.c} />
          <path d={`M${j.x - 14} 169 v4 q-8 4 -8 12 v8 q0 5 5 5 h34 q5 0 5 -5 v-8 q0 -8 -8 -12 v-4`} fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
        </g>
      ))}
      {BALLS.map((b, i) => (
        <motion.circle
          key={i}
          r="6"
          fill={b.color === "#ef4444" ? "url(#dd-red)" : "url(#dd-blue)"}
          style={{ offsetPath: `path("${b.path}")` }}
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ offsetDistance: ["0%", "100%", "100%"], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3.6, times: [0, 0.4, 1], delay: b.delay, repeat: Infinity, repeatDelay: 0.6, ease: "easeIn" }}
        />
      ))}
      {/* shovel cursor */}
      <motion.circle
        r="11"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeDasharray="4 4"
        animate={{ cx: [190, 190, 150, 200], cy: [50, 80, 120, 160], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
      />
    </svg>
  );
}
