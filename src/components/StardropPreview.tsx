"use client";

import { motion } from "motion/react";

const D = 6; // loop length in seconds
const STARS = [
  [22, 30, 1.2],
  [236, 22, 0.9],
  [60, 170, 1],
  [212, 120, 1.3],
  [34, 96, 0.8],
  [246, 182, 1],
] as const;

function Planet({ r, fill, hi, ring }: { r: number; fill: string; hi: string; ring?: string }) {
  return (
    <g>
      <circle r={r} fill={fill} />
      <circle r={r * 0.62} cx={-r * 0.28} cy={-r * 0.3} fill={hi} opacity={0.55} />
      {ring && <ellipse rx={r * 1.55} ry={r * 0.38} fill="none" stroke={ring} strokeWidth={r * 0.16} transform="rotate(-14)" />}
      {/* sleepy face */}
      <path d={`M${-r * 0.36} ${r * 0.05} q${r * 0.13} ${r * 0.12} ${r * 0.26} 0 M${r * 0.1} ${r * 0.05} q${r * 0.13} ${r * 0.12} ${r * 0.26} 0`} stroke="#3b2a55" strokeWidth={r * 0.08} strokeLinecap="round" fill="none" opacity={0.7} />
    </g>
  );
}

/** Looping mini-scene for the game card: two moons drop, touch and merge into a ringed planet. */
export default function StardropPreview() {
  const fall = { duration: D, repeat: Infinity, ease: "easeIn" as const };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden style={{ background: "radial-gradient(120% 90% at 50% 0%, #2a2163, #0b0a1f)" }}>
      {STARS.map(([x, y, r], i) => (
        <motion.circle key={i} cx={x} cy={y} r={r} fill="#fff" animate={{ opacity: [0.3, 0.9, 0.3] }} transition={{ duration: 2.4 + i * 0.5, repeat: Infinity }} />
      ))}
      {/* jar */}
      <path d="M70 52 V174 q0 14 14 14 H176 q14 0 14 -14 V52" fill="rgba(140,130,255,0.1)" stroke="rgba(220,215,255,0.3)" strokeWidth={3} />
      <line x1={76} y1={66} x2={184} y2={66} stroke="rgba(255,255,255,0.2)" strokeWidth={2} strokeDasharray="6 6" />
      {/* settled pile */}
      <g transform="translate(96 168)">
        <Planet r={18} fill="#f4834a" hi="#ffd9b8" />
      </g>
      <g transform="translate(167 172)">
        <Planet r={14} fill="#cfae8b" hi="#f8ebdc" />
      </g>
      {/* two moons fall in turn */}
      <motion.g
        style={{ x: 118 }}
        animate={{ y: [28, 28, 152, 152, 152, 28], opacity: [0, 1, 1, 1, 0, 0] }}
        transition={{ ...fall, times: [0, 0.04, 0.24, 0.48, 0.5, 1] }}
      >
        <Planet r={13} fill="#d7dde6" hi="#ffffff" />
      </motion.g>
      <motion.g
        style={{ x: 144 }}
        animate={{ y: [28, 28, 28, 154, 154, 28], opacity: [0, 0, 1, 1, 0, 0] }}
        transition={{ ...fall, times: [0, 0.26, 0.3, 0.46, 0.5, 1] }}
      >
        <Planet r={13} fill="#d7dde6" hi="#ffffff" />
      </motion.g>
      {/* merge: burst ring + new planet */}
      <motion.circle
        cx={131}
        cy={150}
        fill="none"
        stroke="#ecc35a"
        animate={{ r: [10, 10, 10, 40, 40], opacity: [0, 0, 0.9, 0, 0], strokeWidth: [6, 6, 6, 1, 1] }}
        transition={{ duration: D, repeat: Infinity, times: [0, 0.48, 0.5, 0.62, 1] }}
      />
      <motion.g
        style={{ x: 131, y: 150 }}
        animate={{ scale: [0, 0, 1.15, 1, 1, 0], opacity: [0, 0, 1, 1, 1, 0] }}
        transition={{ duration: D, repeat: Infinity, times: [0, 0.48, 0.56, 0.62, 0.92, 1] }}
      >
        <Planet r={20} fill="#ecc35a" hi="#fff6cf" ring="#f6dfa0" />
      </motion.g>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2;
        const ex = 131 + Math.cos(a) * 36;
        const ey = 150 + Math.sin(a) * 30 - 8;
        return (
          <motion.circle
            key={k}
            r={2.5}
            fill={k % 2 ? "#fff" : "#ffd84d"}
            animate={{ cx: [131, 131, 131, ex, ex], cy: [150, 150, 150, ey, ey], opacity: [0, 0, 1, 0, 0] }}
            transition={{ duration: D, repeat: Infinity, times: [0, 0.48, 0.5, 0.66, 1], ease: "easeOut" }}
          />
        );
      })}
    </svg>
  );
}
