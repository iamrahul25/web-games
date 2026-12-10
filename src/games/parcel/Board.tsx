"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";
import { usePinchZoom } from "@/components/game/usePinchZoom";
import { type Clue, clueInside, fits, type Level, type Rect } from "./engine";

export const U = 100;

export const COLORS = [
  "#e11d48",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#0d9488",
  "#0284c7",
  "#4f46e5",
  "#9333ea",
  "#c026d3",
  "#db2777",
  "#65a30d",
  "#0891b2",
  "#b45309",
  "#7c3aed",
];
export const clueColor = (k: number) => COLORS[(k * 5) % COLORS.length];

interface Props {
  level: Level;
  placed: (Rect | null)[];
  hintK: number | null;
  shake: number;
  done: boolean;
  onDraw: (r: Rect, tap: boolean) => void;
}

const rectOf = (a: number, b: number, w: number): Rect => {
  const x0 = Math.min(a % w, b % w);
  const x1 = Math.max(a % w, b % w);
  const y0 = Math.min(Math.floor(a / w), Math.floor(b / w));
  const y1 = Math.max(Math.floor(a / w), Math.floor(b / w));
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
};

export default function Board({ level, placed, hintK, shake, done, onDraw }: Props) {
  const { w, h, clues } = level;
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<{ a: number; b: number } | null>(null);
  // big grids get small cells on a phone: two fingers zoom and pan, one finger still draws
  const { ref: zoomRef, zoomed, hint, reset: resetZoom } = usePinchZoom<HTMLDivElement>({
    onCancel: () => setDrag(null),
    small: (el) => el.getBoundingClientRect().width / w < 36,
    resetKey: level.id,
  });

  const cellAt = (e: React.PointerEvent): number => {
    const r = svg.current!.getBoundingClientRect();
    const x = Math.min(w - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * w)));
    const y = Math.min(h - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * h)));
    return y * w + x;
  };

  const preview = drag ? rectOf(drag.a, drag.b, w) : null;
  const previewK = preview ? clueInside(level, preview) : -1;
  const previewCol = previewK >= 0 ? clueColor(previewK) : previewK === -2 ? "#ef4444" : "#94a3b8";

  return (
    <div className="relative h-full w-full">
      <div ref={zoomRef} className="h-full w-full">
    <svg
      ref={svg}
      viewBox={`-4 -4 ${w * U + 8} ${h * U + 8}`}
      className="block h-full w-full touch-none select-none"
      role="img"
      aria-label={`Parcel board, ${w} by ${h}, ${placed.filter(Boolean).length} of ${clues.length} patches placed`}
      onPointerDown={(e) => {
        if (done) return;
        svg.current?.setPointerCapture(e.pointerId);
        const c = cellAt(e);
        setDrag({ a: c, b: c });
      }}
      onPointerMove={(e) => {
        if (!drag) return;
        const c = cellAt(e);
        if (c !== drag.b) setDrag({ ...drag, b: c });
      }}
      onPointerUp={() => {
        if (!drag) return;
        onDraw(rectOf(drag.a, drag.b, w), drag.a === drag.b);
        setDrag(null);
      }}
      onPointerCancel={() => setDrag(null)}
    >
      <rect x={-2} y={-2} width={w * U + 4} height={h * U + 4} rx={14} fill="var(--t-surface)" stroke="var(--t-border)" strokeWidth={3} />
      {/* dashed grid */}
      {Array.from({ length: w - 1 }, (_, i) => (
        <line key={`v${i}`} x1={(i + 1) * U} y1={0} x2={(i + 1) * U} y2={h * U} stroke="var(--t-line)" strokeWidth={2} strokeDasharray="6 6" />
      ))}
      {Array.from({ length: h - 1 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={(i + 1) * U} x2={w * U} y2={(i + 1) * U} stroke="var(--t-line)" strokeWidth={2} strokeDasharray="6 6" />
      ))}

      {/* placed patches */}
      {placed.map((r, k) => {
        if (!r) return null;
        const col = clueColor(k);
        const ok = fits(clues[k], r);
        return (
          <motion.g
            key={`p${k}-${r.join(",")}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <rect
              x={r[0] * U + 5}
              y={r[1] * U + 5}
              width={r[2] * U - 10}
              height={r[3] * U - 10}
              rx={16}
              fill={col}
              fillOpacity={ok ? 0.26 : 0.12}
              stroke={col}
              strokeWidth={ok ? 7 : 5}
              strokeDasharray={ok ? undefined : "14 10"}
            />
          </motion.g>
        );
      })}

      {/* hint glow */}
      {hintK !== null && placed[hintK] && (
        <motion.rect
          key={`hint${hintK}-${shake}`}
          x={placed[hintK]![0] * U + 1}
          y={placed[hintK]![1] * U + 1}
          width={placed[hintK]![2] * U - 2}
          height={placed[hintK]![3] * U - 2}
          rx={18}
          fill="none"
          stroke="var(--t-accent)"
          strokeWidth={6}
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 0.2, 1, 0.2, 1, 0] }}
          transition={{ duration: 2.2 }}
          pointerEvents="none"
        />
      )}

      {/* drawing preview */}
      {preview && (
        <g pointerEvents="none">
          <rect
            x={preview[0] * U + 5}
            y={preview[1] * U + 5}
            width={preview[2] * U - 10}
            height={preview[3] * U - 10}
            rx={16}
            fill={previewCol}
            fillOpacity={0.18}
            stroke={previewCol}
            strokeWidth={6}
            strokeDasharray="16 10"
          />
          <g transform={`translate(${(preview[0] + preview[2] / 2) * U} ${(preview[1] + preview[3]) * U - 28})`}>
            <rect x={-46} y={-18} width={92} height={36} rx={18} fill={previewCol} />
            <text textAnchor="middle" dominantBaseline="central" y={1} fontSize={22} fontWeight={700} fill="#fff">
              {preview[2]}×{preview[3]}={preview[2] * preview[3]}
            </text>
          </g>
        </g>
      )}

      {/* clues */}
      {clues.map((c, k) => (
        <ClueBadge key={k} clue={c} color={clueColor(k)} cx={(c.cell % w) * U + U / 2} cy={Math.floor(c.cell / w) * U + U / 2} wrong={!!placed[k] && !fits(c, placed[k]!)} />
      ))}
    </svg>
      </div>
      {zoomed && (
        <button type="button" onClick={resetZoom} className="absolute top-2 right-2 z-10 h-9 cursor-pointer rounded-full bg-(--g-text) px-3.5 text-[13px] font-semibold text-(--g-bg) shadow-lg">
          Reset zoom
        </button>
      )}
      {hint && (
        <p className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-(--g-text) px-3.5 py-2 text-[13px] leading-none font-semibold whitespace-nowrap text-(--g-bg)">
          Pinch to zoom
        </p>
      )}
    </div>
  );
}

/** The clue glyph: its outline shows the shape, the number (if any) the size. */
export function ClueBadge({ clue, color, cx, cy, wrong = false, scale = 1 }: { clue: Clue; color: string; cx: number; cy: number; wrong?: boolean; scale?: number }) {
  const [bw, bh] = clue.shape === "tall" ? [42, 66] : clue.shape === "wide" ? [70, 42] : [56, 56];
  const any = clue.shape === "any";
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`} pointerEvents="none">
      <rect x={-bw / 2} y={-bh / 2 + 4} width={bw} height={bh} rx={11} fill="#000" opacity={0.14} />
      <rect
        x={-bw / 2}
        y={-bh / 2}
        width={bw}
        height={bh}
        rx={11}
        fill={any ? "var(--t-surface)" : color}
        stroke={color}
        strokeWidth={any ? 4.5 : 0}
        strokeDasharray={any ? "8 6" : undefined}
      />
      {any && <rect x={-bw / 2 + 9} y={-bh / 2 + 9} width={bw - 18} height={bh - 18} rx={6} fill={color} opacity={0.22} />}
      {clue.size !== undefined && (
        <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={clue.size >= 10 ? 30 : 36} fontWeight={700} fill={any ? color : "#fff"} style={{ fontFamily: "var(--font-display)" }}>
          {clue.size}
        </text>
      )}
      {wrong && <circle cx={bw / 2 - 2} cy={-bh / 2 + 2} r={11} fill="#ef4444" stroke="var(--t-surface)" strokeWidth={3} />}
    </g>
  );
}
