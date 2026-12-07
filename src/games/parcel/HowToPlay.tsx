"use client";

import { HowToCard, Rule } from "@/components/game/kit";
import { ClueBadge } from "./Board";
import type { Clue } from "./engine";

const COL = "#ea580c";

/** What each clue glyph means. */
export function Legend({ className = "" }: { className?: string }) {
  const items: [Clue, string][] = [
    [{ cell: 0, shape: "square" }, "Square"],
    [{ cell: 0, shape: "tall" }, "Tall rectangle"],
    [{ cell: 0, shape: "wide" }, "Wide rectangle"],
    [{ cell: 0, shape: "any" }, "Any shape"],
  ];
  return (
    <section className={`rounded-2xl bg-(--t-surface) px-4 py-3.5 ring-1 ring-(--t-border) ${className}`}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm sm:grid-cols-4">
        {items.map(([c, label]) => (
          <div key={label} className="flex items-center gap-2">
            <svg width={26} height={26} viewBox="-40 -40 80 80" aria-hidden>
              <ClueBadge clue={c} color={COL} cx={0} cy={0} />
            </svg>
            <span className="text-(--t-text)">{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-(--t-muted)">A number on a clue is the patch&apos;s size in squares.</p>
    </section>
  );
}

export function HowToPlay({ className = "", defaultOpen = false }: { className?: string; defaultOpen?: boolean }) {
  return (
    <HowToCard className={className} defaultOpen={defaultOpen}>
      <Rule caption="Drag a rectangle around a clue">
        <Mini rects={[[0, 0, 2, 1]]} clues={[[0, 0, "wide", 2]]} drawing />
      </Rule>
      <Rule caption="Match its shape and size">
        <Mini rects={[[0, 0, 1, 2]]} clues={[[0, 1, "tall", 2]]} />
      </Rule>
      <Rule caption="Fill the whole grid">
        <Mini
          rects={[
            [0, 0, 2, 1],
            [0, 1, 1, 1],
            [1, 1, 2, 1],
            [2, 0, 1, 1],
          ]}
          clues={[
            [1, 0, "wide", 2],
            [0, 1, "square", 1],
            [2, 1, "any", undefined],
            [2, 0, "square", undefined],
          ]}
        />
      </Rule>
    </HowToCard>
  );
}

type MiniClue = [number, number, Clue["shape"], number | undefined];
const MINI_COLS = ["#ea580c", "#0284c7", "#16a34a", "#9333ea"];

function Mini({ rects, clues, drawing }: { rects: [number, number, number, number][]; clues: MiniClue[]; drawing?: boolean }) {
  const U = 100;
  return (
    <svg viewBox="-6 -6 312 212" className="h-full max-w-full" aria-hidden>
      <rect width={300} height={200} rx={14} fill="var(--t-surface-2)" stroke="var(--t-border)" strokeWidth={4} />
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r[0] * U + 6}
          y={r[1] * U + 6}
          width={r[2] * U - 12}
          height={r[3] * U - 12}
          rx={14}
          fill={MINI_COLS[i]}
          fillOpacity={0.25}
          stroke={MINI_COLS[i]}
          strokeWidth={8}
          strokeDasharray={drawing ? "18 12" : undefined}
        />
      ))}
      {clues.map(([x, y, shape, size], i) => (
        <ClueBadge key={i} clue={{ cell: 0, shape, size }} color={MINI_COLS[i]} cx={x * U + U / 2} cy={y * U + U / 2} scale={0.9} />
      ))}
    </svg>
  );
}
