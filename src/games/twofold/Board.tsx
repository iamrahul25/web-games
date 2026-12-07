"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { canMerge, HOLE } from "./engine";

export const U = 100;
const PAD = 5;
const S = U - PAD * 2;

/** [light, dark, text] per power of two. */
export const TILE: [string, string, string][] = [
  ["#c7d2fe", "#6366f1", "#ffffff"], // 1
  ["#a5f3fc", "#0ea5e9", "#ffffff"], // 2
  ["#99f6e4", "#0d9488", "#ffffff"], // 4
  ["#bbf7d0", "#16a34a", "#ffffff"], // 8
  ["#ecfccb", "#84cc16", "#1a2e05"], // 16
  ["#fef9c3", "#eab308", "#3b2a00"], // 32
  ["#fed7aa", "#f97316", "#ffffff"], // 64
  ["#fecdd3", "#e11d48", "#ffffff"], // 128
  ["#f5d0fe", "#c026d3", "#ffffff"], // 256
  ["#ddd6fe", "#7c3aed", "#ffffff"], // 512
  ["#fde68a", "#b45309", "#ffffff"], // 1024
  ["#e2e8f0", "#334155", "#ffffff"], // 2048+
];

export const tileStyle = (v: number) => TILE[Math.min(TILE.length - 1, Math.round(Math.log2(v)))];

export interface Ghost {
  key: number;
  value: number;
  from: [number, number];
  to: [number, number];
}

interface Props {
  w: number;
  h: number;
  cells: number[];
  ghosts: Ghost[];
  bursts: { key: number; cell: number; value: number }[];
  selected: number | null;
  hint: [number, number] | null;
  shake: { cell: number; n: number } | null;
  solved: boolean;
  onGhostDone: (key: number) => void;
  /** Drag or tap finished: `from` tile onto `to` square (to === from for a tap). */
  onDrop: (from: number, to: number, at: [number, number]) => void;
  onPress: (cell: number) => void;
}

export default function Board({ w, h, cells, ghosts, bursts, selected, hint, shake, solved, onGhostDone, onDrop, onPress }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  // Tiles present on first paint appear at once; only tiles made by later merges pop in.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- flip once after first paint
    setMounted(true);
  }, []);
  const [drag, setDrag] = useState<{ from: number; x0: number; y0: number; dx: number; dy: number; moved: boolean } | null>(null);

  const toSvg = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { k: (w * U) / r.width, x: ((e.clientX - r.left) / r.width) * w * U, y: ((e.clientY - r.top) / r.height) * h * U };
  };
  const cellAt = (x: number, y: number) => {
    const c = Math.floor(x / U);
    const r = Math.floor(y / U);
    return c < 0 || c >= w || r < 0 || r >= h ? -1 : r * w + c;
  };
  const pos = (i: number): [number, number] => [(i % w) * U + U / 2, Math.floor(i / w) * U + U / 2];

  const down = (e: React.PointerEvent) => {
    if (solved) return;
    const p = toSvg(e);
    const c = cellAt(p.x, p.y);
    if (c < 0) return;
    onPress(c);
    if (cells[c] > 0) {
      svg.current?.setPointerCapture(e.pointerId);
      setDrag({ from: c, x0: p.x, y0: p.y, dx: 0, dy: 0, moved: false });
    }
  };
  const move = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toSvg(e);
    let dx = p.x - drag.x0;
    let dy = p.y - drag.y0;
    // The tile follows the finger, but only up to one square away.
    const len = Math.hypot(dx, dy);
    if (len > U) {
      dx = (dx / len) * U;
      dy = (dy / len) * U;
    }
    setDrag({ ...drag, dx, dy, moved: drag.moved || len > 12 });
  };
  const up = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toSvg(e);
    let to = cellAt(p.x, p.y);
    // Snap to the neighbour in the drag direction when the finger overshoots or lands on a gap.
    if (drag.moved && (to < 0 || !canMerge(cells, w, drag.from, to))) {
      const horiz = Math.abs(drag.dx) > Math.abs(drag.dy);
      const [fx, fy] = [drag.from % w, Math.floor(drag.from / w)];
      const nx = fx + (horiz ? Math.sign(drag.dx) : 0);
      const ny = fy + (horiz ? 0 : Math.sign(drag.dy));
      if (Math.max(Math.abs(drag.dx), Math.abs(drag.dy)) > U * 0.35 && nx >= 0 && nx < w && ny >= 0 && ny < h) to = ny * w + nx;
    }
    const [cx, cy] = pos(drag.from);
    onDrop(drag.from, drag.moved ? to : drag.from, [cx + drag.dx, cy + drag.dy]);
    setDrag(null);
  };

  const active = drag?.from ?? selected;
  const targets = new Set<number>();
  if (active !== null && active !== undefined && cells[active] > 0)
    for (let j = 0; j < cells.length; j++) if (canMerge(cells, w, active, j)) targets.add(j);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${w * U} ${h * U}`}
      className="block h-full w-full touch-none select-none"
      style={{ overflow: "visible" }}
      role="img"
      aria-label={`Twofold board, ${cells.filter((v) => v > 0).length} tiles left`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => setDrag(null)}
    >
      <defs>
        {TILE.map(([a, b], k) => (
          <linearGradient key={k} id={`tf-g${k}`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="0.55" stopColor={b} />
          </linearGradient>
        ))}
      </defs>

      {/* slots */}
      {cells.map((v, i) =>
        v === HOLE ? null : (
          <rect
            key={`s${i}`}
            x={(i % w) * U + PAD}
            y={Math.floor(i / w) * U + PAD}
            width={S}
            height={S}
            rx={20}
            fill="var(--t-slot)"
            stroke="var(--t-line)"
            strokeWidth={1.5}
          />
        ),
      )}

      {/* tiles */}
      {cells.map((v, i) => {
        if (v <= 0) return null;
        const [x, y] = pos(i);
        const dragging = drag?.from === i;
        const isTarget = targets.has(i);
        const isActive = active === i;
        const isHint = hint !== null && (hint[0] === i || hint[1] === i);
        const shaking = shake?.cell === i;
        if (dragging) return null;
        return (
          <g
            key={`t${i}:${v}`}
            transform={`translate(${x} ${y})`}
            style={{ cursor: "grab" }}
          >
            <g key={shaking ? `sh${shake!.n}` : "s"} className={shaking ? "puzzle-shake" : undefined}>
              <Tile value={v} lifted={isActive} glow={isTarget || isHint} pop={mounted} />
            </g>
          </g>
        );
      })}

      {/* hint arrow, on top of the tiles */}
      {hint && !drag && (
        <g
          pointerEvents="none"
          transform={`translate(${(pos(hint[0])[0] + pos(hint[1])[0]) / 2} ${(pos(hint[0])[1] + pos(hint[1])[1]) / 2}) rotate(${
            (Math.atan2(pos(hint[1])[1] - pos(hint[0])[1], pos(hint[1])[0] - pos(hint[0])[0]) * 180) / Math.PI
          })`}
        >
          <motion.g animate={{ x: [-14, 10, -14] }} transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}>
            <circle r={24} fill="var(--t-accent)" stroke="#fff" strokeWidth={4} />
            <path d="M-9 0 H8 M1 -8 L9 0 L1 8" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
      )}

      {/* the dragged tile is drawn again on top so it never slides under neighbours */}
      {drag && cells[drag.from] > 0 && (
        <g transform={`translate(${pos(drag.from)[0] + drag.dx} ${pos(drag.from)[1] + drag.dy})`} pointerEvents="none">
          <Tile value={cells[drag.from]} lifted pop={false} />
        </g>
      )}

      <AnimatePresence>
        {ghosts.map((g) => (
          <motion.g
            key={`g${g.key}`}
            initial={{ x: g.from[0], y: g.from[1], opacity: 1 }}
            animate={{ x: g.to[0], y: g.to[1], opacity: 0.2 }}
            transition={{ duration: 0.14, ease: "easeIn" }}
            onAnimationComplete={() => onGhostDone(g.key)}
            pointerEvents="none"
          >
            <Tile value={g.value} lifted pop={false} />
          </motion.g>
        ))}
      </AnimatePresence>

      {bursts.map((b) => (
        <Burst key={`b${b.key}`} at={pos(b.cell)} color={tileStyle(b.value)[1]} />
      ))}
    </svg>
  );
}

export function Tile({ value, lifted = false, glow = false, pop = true }: { value: number; lifted?: boolean; glow?: boolean; pop?: boolean }) {
  const k = Math.min(TILE.length - 1, Math.round(Math.log2(value)));
  const [, dark, fg] = TILE[k];
  const digits = String(value).length;
  const fs = digits <= 2 ? 40 : digits === 3 ? 33 : 27;
  const half = S / 2;
  return (
    <motion.g
      initial={pop ? { scale: 0.55 } : false}
      animate={{ scale: lifted ? 1.07 : 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 17 }}
    >
      {glow && (
        <motion.rect
          x={-half - 5}
          y={-half - 5}
          width={S + 10}
          height={S + 10}
          rx={25}
          fill="none"
          stroke="var(--t-accent)"
          strokeWidth={5}
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.1, repeat: Infinity }}
        />
      )}
      {/* lip */}
      <rect x={-half} y={-half + 6} width={S} height={S} rx={20} fill={dark} opacity={0.55} />
      {/* body */}
      <rect x={-half} y={-half} width={S} height={S} rx={20} fill={`url(#tf-g${k})`} />
      {/* gloss */}
      <rect x={-half + 9} y={-half + 7} width={S - 18} height={S * 0.32} rx={14} fill="#fff" opacity={0.28} />
      <text
        x={0}
        y={3}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fs}
        fontWeight={700}
        fill={fg}
        style={{ fontFamily: "var(--font-display)", textShadow: fg === "#ffffff" ? "0 2px 0 rgba(0,0,0,.18)" : undefined }}
      >
        {value}
      </text>
    </motion.g>
  );
}

function Burst({ at, color }: { at: [number, number]; color: string }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`} pointerEvents="none">
      <motion.circle
        r={S / 2}
        fill="none"
        stroke={color}
        strokeWidth={6}
        initial={{ scale: 0.7, opacity: 0.9 }}
        animate={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <motion.circle
            key={i}
            r={5}
            fill={color}
            initial={{ cx: 0, cy: 0, opacity: 1 }}
            animate={{ cx: Math.cos(a) * 70, cy: Math.sin(a) * 70, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        );
      })}
    </g>
  );
}
