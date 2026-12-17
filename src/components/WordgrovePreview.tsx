/** Card scene for Wordgrove: LEAF stands on a green board, then G, R, O and V drop in to spell GROVE across its E, and the score pops up. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const C = 26; // one square
const Y0 = 9;
/** Bonus squares on the visible part of the board: [col, row, colour]. */
const BONUS: [number, number, string][] = [
  [0, 0, "#e2574c"], [3, 0, "#9fd3ee"], [9, 0, "#9fd3ee"], [5, 4, "#3f8fd6"], [3, 2, "#f3c24d"], [1, 5, "#f3c24d"], [8, 6, "#9fd3ee"], [9, 4, "#e2574c"], [2, 6, "#3f8fd6"],
];
const at = (c: number, r: number) => ({ x: c * C, y: Y0 + r * C });

function Tile({ ch, value, c, r }: { ch: string; value: number; c: number; r: number }) {
  const { x, y } = at(c, r);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="1" y="3" width={C - 2} height={C - 2} rx="4" fill="#c39c5e" />
      <rect x="1" y="1" width={C - 2} height={C - 2} rx="4" fill="#fdf3dc" />
      <text x={C / 2} y={C / 2 + 5} textAnchor="middle" fontSize="15" fontWeight="900" fill="#3a2817" fontFamily="system-ui, sans-serif">
        {ch}
      </text>
      <text x={C - 5} y={C - 4} textAnchor="end" fontSize="6.5" fontWeight="900" fill="#3a2817" opacity=".8" fontFamily="system-ui, sans-serif">
        {value}
      </text>
    </g>
  );
}

export default function WordgrovePreview() {
  // LEAF down column 7 (rows 1 to 4); GROVE across row 2 (columns 3 to 7) shares its E.
  const leaf: [string, number][] = [["L", 1], ["E", 1], ["A", 1], ["F", 4]];
  const drop: [string, number][] = [["G", 2], ["R", 1], ["O", 1], ["V", 4]];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#175a31" />
      {Array.from({ length: 7 }, (_, r) =>
        Array.from({ length: 10 }, (_, c) => {
          const bonus = BONUS.find(([bc, br]) => bc === c && br === r);
          return <rect key={`${r}-${c}`} x={c * C + 1} y={Y0 + r * C + 1} width={C - 2} height={C - 2} rx="3" fill={bonus ? bonus[2] : "#1c6a3a"} />;
        }),
      )}
      {leaf.map(([ch, v], i) => (
        <Tile key={`l${i}`} ch={ch} value={v} c={7} r={1 + i} />
      ))}
      {drop.map(([ch, v], i) => {
        const t = 0.08 + i * 0.1;
        return (
          <g key={`d${i}`}>
            <animateTransform attributeName="transform" type="translate" values="0 -150;0 -150;0 0;0 0;0 -150" keyTimes={`0;${t};${t + 0.08};0.93;1`} {...loop} />
            <Tile ch={ch} value={v} c={3 + i} r={2} />
          </g>
        );
      })}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.5;0.55;0.88;0.93" {...loop} />
        <animateTransform attributeName="transform" type="translate" values="0 16;0 16;0 0;0 -6" keyTimes="0;0.5;0.58;1" {...loop} />
        <text x="130" y="150" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" stroke="#1f8143" strokeWidth="5" paintOrder="stroke" fontFamily="Georgia, serif">
          +18
        </text>
      </g>
      <rect y="190" width="260" height="10" fill="#6d3b17" />
    </svg>
  );
}
