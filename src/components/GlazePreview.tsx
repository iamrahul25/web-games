/** Card scene for Glaze: a porcelain plate of cobalt arcs; the closed loops glow gold. */
const U = 40;
// Masks (N=1,E=2,S=4,W=8) for a 5×4 board of closed loops.
const GRID = [
  [6, 12, 6, 14, 12],
  [3, 15, 13, 7, 9],
  [6, 9, 3, 15, 12],
  [3, 10, 10, 11, 9],
];
const MID: Record<number, [number, number]> = { 1: [20, 0], 2: [40, 20], 4: [20, 40], 8: [0, 20] };
const PAIRS = [
  [1, 2],
  [2, 4],
  [4, 8],
  [8, 1],
];
function d(m: number) {
  if (m === 5) return "M20 0V40";
  if (m === 10) return "M0 20H40";
  return PAIRS.filter(([a, b]) => m & a && m & b)
    .map(([a, b]) => `M${MID[a].join(" ")}A20 20 0 0 0 ${MID[b].join(" ")}`)
    .join("");
}

export default function GlazePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#eef2f7" />
      <rect x="22" y="12" width="216" height="176" rx="26" fill="#fbfcfe" stroke="#1f4fa3" strokeWidth="3" />
      <rect x="28" y="18" width="204" height="164" rx="22" fill="none" stroke="#8ea8d6" strokeWidth="1.2" />
      <g transform="translate(30 20)" fill="none" strokeWidth="6.5" strokeLinecap="round">
        {GRID.map((row, y) =>
          row.map((m, x) => (
            <path key={`${x}-${y}`} d={d(m)} transform={`translate(${x * U} ${y * U})`} stroke="#1f4fa3">
              <animate attributeName="stroke" values="#1f4fa3;#1f4fa3;#d9a441;#d9a441;#1f4fa3" keyTimes="0;0.35;0.5;0.85;1" dur="5s" begin={`${(x + y) * 0.08}s`} repeatCount="indefinite" />
            </path>
          )),
        )}
      </g>
    </svg>
  );
}
