/** Card scene for Connect the Dots: a finger draws the last lines on a sunny board until every cell is covered. */
const U = 34, X0 = 45, Y0 = 15, DUR = "7s";
const mid = ([x, y]: number[]) => [X0 + x * U + U / 2, Y0 + y * U + U / 2];
/** Each line covers its cells; together they cover the board. */
const LINES: { color: string; cells: number[][] }[] = [
  { color: "#e4572e", cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2]] },
  { color: "#1c7c8c", cells: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4]] },
  { color: "#f2a516", cells: [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3]] },
  { color: "#7a4fb5", cells: [[2, 2], [1, 2], [1, 3]] },
  { color: "#3f9b57", cells: [[3, 4], [4, 4], [4, 3]] },
];
const START = [0.04, 0.22, 0.38, 0.54, 0.64], TAKES = [0.14, 0.13, 0.13, 0.07, 0.07];

export default function ConnectTheDotsPreview() {
  const steps = LINES.flatMap((l, k) => l.cells.map((c, i) => ({ at: START[k] + (TAKES[k] * i) / (l.cells.length - 1), p: mid(c) })));
  const finger = [{ at: 0, p: [235, 190] }, ...steps, { at: 0.8, p: [235, 190] }, { at: 1, p: [235, 190] }];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#fdf0d2" />
      <circle cx="226" cy="34" r="20" fill="#ffc94f" />
      <path d="M0 158Q60 128 130 150T260 140V200H0z" fill="#cfdf9b" />
      <path d="M0 176Q80 152 160 172T260 166V200H0z" fill="#9cc47b" />
      <rect x={X0 - 7} y={Y0 - 7} width={5 * U + 14} height={5 * U + 14} rx="15" fill="#fffaf0" stroke="#e3c48f" strokeWidth="2.5" />
      {Array.from({ length: 25 }, (_, i) => <rect key={i} x={X0 + (i % 5) * U + 2} y={Y0 + Math.floor(i / 5) * U + 2} width={U - 4} height={U - 4} rx="7" fill="#f6e3bd" />)}
      {LINES.map(({ color, cells }, k) => {
        const len = (cells.length - 1) * U, times = `0;${START[k]};${(START[k] + TAKES[k]).toFixed(3)};.94;1`;
        return (
          <g key={color}>
            <path d={`M${cells.map((c) => mid(c).join(" ")).join("L")}`} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len} 400`} strokeDashoffset={k < 2 ? 0 : len} opacity={k < 2 ? 0.9 : 0.9}>
              <animate attributeName="stroke-dashoffset" values={`${len + 7};${len + 7};0;0;${len + 7}`} keyTimes={times} dur={DUR} repeatCount="indefinite" />
            </path>
            {[cells[0], cells[cells.length - 1]].map((c, i) => <circle key={i} cx={mid(c)[0]} cy={mid(c)[1]} r="11" fill={color} stroke="#fffaf0" strokeWidth="2.5" />)}
          </g>
        );
      })}
      <g transform="translate(235 190)">
        <animateTransform attributeName="transform" type="translate" values={finger.map((s) => s.p.join(" ")).join(";")} keyTimes={finger.map((s) => +s.at.toFixed(3)).join(";")} dur={DUR} repeatCount="indefinite" />
        <circle r="13" fill="#fff" opacity="0.55" />
        <path d="M0 -3a5 5 0 0 1 5 5v9l9 2q5 2 4 7l-3 12H-3l-9 -13q-2 -4 3 -4l4 3V2a5 5 0 0 1 5 -5z" fill="#ffd9b8" stroke="#6b4526" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
