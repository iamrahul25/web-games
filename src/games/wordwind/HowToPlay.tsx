"use client";

import { HowToCard, Rule } from "@/components/game/kit";

/** Rules card with three small diagrams. */
export function HowToPlay({ className = "", defaultOpen = false }: { className?: string; defaultOpen?: boolean }) {
  return (
    <HowToCard className={className} defaultOpen={defaultOpen}>
      <Rule caption="Start on the circled letter">
        <Mini letters="CATS" w={2} path={[]} start={0} />
      </Rule>
      <Rule caption="Trace through every square">
        <Mini letters="CATS" w={2} path={[0, 1, 3, 2]} start={0} />
      </Rule>
      <Rule caption="One themed word per region">
        <Mini letters="CATS" w={2} path={[0, 1, 3, 2]} start={0} found />
      </Rule>
    </HowToCard>
  );
}

function Mini({ letters, w, path, start, found }: { letters: string; w: number; path: number[]; start: number; found?: boolean }) {
  const U = 26;
  const h = Math.ceil(letters.length / w);
  const cx = (i: number) => (i % w) * U + U / 2;
  const cy = (i: number) => Math.floor(i / w) * U + U / 2;
  const col = found ? "#7c3aed" : "var(--t-accent)";
  return (
    <svg viewBox={`-3 -3 ${w * U + 6} ${h * U + 6}`} className="h-full max-w-full" aria-hidden>
      <rect width={w * U} height={h * U} fill="var(--t-surface)" stroke="var(--t-region)" strokeWidth={2.5} rx={3} />
      {found && <rect width={w * U} height={h * U} fill={col} fillOpacity={0.16} />}
      {path.length > 1 && (
        <path d={path.map((c, i) => `${i ? "L" : "M"}${cx(c)} ${cy(c)}`).join("")} fill="none" stroke={col} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {!path.length && <circle cx={cx(start)} cy={cy(start)} r={10} fill="none" stroke="var(--t-accent)" strokeWidth={1.6} strokeDasharray="3 3" />}
      {letters.split("").map((ch, i) => (
        <text
          key={i}
          x={cx(i)}
          y={cy(i) + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={12}
          fontWeight={700}
          fill={path.includes(i) ? "#fff" : "var(--t-text)"}
        >
          {ch}
        </text>
      ))}
    </svg>
  );
}
