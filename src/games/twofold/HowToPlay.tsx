"use client";

import { HowToCard, Rule } from "@/components/game/kit";
import { TILE } from "./Board";

/** Rules card with three small diagrams. */
export function HowToPlay({ className = "", defaultOpen = false }: { className?: string; defaultOpen?: boolean }) {
  return (
    <HowToCard className={className} defaultOpen={defaultOpen}>
      <Rule caption="Drag onto a matching neighbour">
        <Mini tiles={[2, 2, null]} arrow={[0, 1]} />
      </Rule>
      <Rule caption="They merge and double">
        <Mini tiles={[null, 4, 8]} pop={1} />
      </Rule>
      <Rule caption="Leave just one tile">
        <Mini tiles={[null, null, 16]} pop={2} />
      </Rule>
    </HowToCard>
  );
}

function Mini({ tiles, arrow, pop }: { tiles: (number | null)[]; arrow?: [number, number]; pop?: number }) {
  const U = 24;
  return (
    <svg viewBox={`-2 -2 ${tiles.length * U + 4} ${U + 6}`} className="h-full max-w-full" aria-hidden>
      {tiles.map((v, i) => (
        <g key={i} transform={`translate(${i * U} 0)`}>
          <rect x={1.5} y={1.5} width={U - 3} height={U - 3} rx={5} fill="var(--t-slot)" stroke="var(--t-line)" />
          {v !== null && (
            <>
              <rect x={1.5} y={3} width={U - 3} height={U - 3} rx={5} fill={TILE[Math.log2(v)][1]} opacity={0.55} />
              <rect x={1.5} y={1.5} width={U - 3} height={U - 3} rx={5} fill={TILE[Math.log2(v)][1]} stroke={pop === i ? "var(--t-accent)" : "none"} strokeWidth={1.6} />
              <text x={U / 2} y={U / 2 + 1} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill={TILE[Math.log2(v)][2]}>
                {v}
              </text>
            </>
          )}
        </g>
      ))}
      {arrow && (
        <path
          d={`M${arrow[0] * U + U / 2 + 4} ${U + 2} Q ${(arrow[0] + arrow[1]) * (U / 2) + U / 2} ${U + 6} ${arrow[1] * U + U / 2 - 2} ${U + 1}`}
          fill="none"
          stroke="var(--t-accent)"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
