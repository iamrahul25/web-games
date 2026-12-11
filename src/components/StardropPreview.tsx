"use client";

import { motion } from "motion/react";
import { SPRITES, spriteMarkup } from "@/games/stardrop/sprites";

const D = 6; // loop length in seconds

/** One veggie with its round body centred at 0,0 and radius r. */
function Veg({ tier, r }: { tier: number; r: number }) {
  const s = SPRITES[tier];
  const k = r / s.R;
  return <g transform={`scale(${k}) translate(${-s.cx} ${-s.cy})`} dangerouslySetInnerHTML={{ __html: spriteMarkup(tier) }} />;
}

/** Looping mini-scene for the game card: two tomatoes drop, touch and merge into a turnip. */
export default function StardropPreview() {
  const fall = { duration: D, repeat: Infinity, ease: "easeIn" as const };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden style={{ background: "radial-gradient(120% 90% at 50% 0%, #fffaf2, #ffeed8)" }}>
      {/* tray + jar */}
      <rect x={58} y={182} width={144} height={12} rx={6} fill="#e7ae6f" stroke="#5a3330" strokeWidth={2} />
      <path d="M66 46 V170 q0 12 12 12 H182 q12 0 12 -12 V46" fill="rgba(255,255,255,0.55)" stroke="#fff" strokeWidth={5} />
      <path d="M62 44 V170 q0 15 15 15 H183 q15 0 15 -15 V44" fill="none" stroke="#e3b98d" strokeWidth={2} />
      <line x1={74} y1={62} x2={186} y2={62} stroke="#ff7878" strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" strokeDasharray="1 9" />
      {/* settled pile */}
      <g transform="translate(92 158)">
        <Veg tier={10} r={22} />
      </g>
      <g transform="translate(170 166)">
        <Veg tier={4} r={14} />
      </g>
      <g transform="translate(176 140)">
        <Veg tier={0} r={9} />
      </g>
      {/* two tomatoes fall in turn */}
      <motion.g style={{ x: 120 }} animate={{ y: [24, 24, 160, 160, 160, 24], opacity: [0, 1, 1, 1, 0, 0] }} transition={{ ...fall, times: [0, 0.04, 0.24, 0.48, 0.5, 1] }}>
        <Veg tier={6} r={13} />
      </motion.g>
      <motion.g style={{ x: 146 }} animate={{ y: [24, 24, 24, 162, 162, 24], opacity: [0, 0, 1, 1, 0, 0] }} transition={{ ...fall, times: [0, 0.26, 0.3, 0.46, 0.5, 1] }}>
        <Veg tier={6} r={13} />
      </motion.g>
      {/* merge: splash ring + new turnip */}
      <motion.circle
        cx={133}
        cy={158}
        fill="none"
        stroke="#ffc4bd"
        animate={{ r: [10, 10, 10, 40, 40], opacity: [0, 0, 0.9, 0, 0], strokeWidth: [7, 7, 7, 1, 1] }}
        transition={{ duration: D, repeat: Infinity, times: [0, 0.48, 0.5, 0.62, 1] }}
      />
      <motion.g
        style={{ x: 133, y: 158 }}
        animate={{ scale: [0, 0, 1.18, 1, 1, 0], opacity: [0, 0, 1, 1, 1, 0] }}
        transition={{ duration: D, repeat: Infinity, times: [0, 0.48, 0.56, 0.62, 0.92, 1] }}
      >
        <Veg tier={7} r={19} />
      </motion.g>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2;
        const ex = 133 + Math.cos(a) * 36;
        const ey = 158 + Math.sin(a) * 28 - 10;
        return (
          <motion.circle
            key={k}
            r={3}
            fill={k % 2 ? "#ff5545" : "#ffc4bd"}
            animate={{ cx: [133, 133, 133, ex, ex], cy: [158, 158, 158, ey, ey], opacity: [0, 0, 1, 0, 0] }}
            transition={{ duration: D, repeat: Infinity, times: [0, 0.48, 0.5, 0.66, 1], ease: "easeOut" }}
          />
        );
      })}
    </svg>
  );
}
