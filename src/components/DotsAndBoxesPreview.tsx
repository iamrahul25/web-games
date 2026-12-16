/** Card scene for Dots and Boxes: red and blue draw lines in turn, blue hands over a third side and red closes the box. Then it starts over. */
const DUR = "7s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const RED = "#c2185b";
const BLUE = "#3a80f5";
const X = [56, 106, 156, 206];
const Y = [24, 74, 124, 174];
const HEART = "M0 9.6L-8.4 1A5.5 5.5 0 0 1 0 -6A5.5 5.5 0 0 1 8.4 1Z";
const GONE = 0.93; // the board is wiped

/** [column, row, horizontal?, colour]. The first box has its top, left, bottom and, last of all, its right side drawn. */
const LINES: [number, number, boolean, string][] = [
  [0, 0, true, RED],
  [2, 0, false, BLUE],
  [1, 2, true, RED],
  [0, 0, false, BLUE],
  [2, 2, true, RED],
  [0, 1, true, BLUE],
  [1, 0, false, RED],
];
const when = (i: number) => 0.06 + i * 0.1;
const FILL = when(LINES.length - 1) + 0.06;
const at = (c: number, r: number, h: boolean) => ({ x1: X[c], y1: Y[r], x2: X[c] + (h ? 50 : 0), y2: Y[r] + (h ? 0 : 50) });
const pale = { stroke: "#f3c6d8", strokeWidth: 5, strokeLinecap: "round" } as const;

export default function DotsAndBoxesPreview() {
  const shown = { values: "0;0;1;1;0;0", keyTimes: `0;${FILL};${FILL + 0.04};${GONE};${GONE + 0.012};1` };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#fce4ec" />
      {/* the grid, pale where nobody has drawn yet */}
      {Y.flatMap((_, r) => X.slice(0, 3).map((_, c) => <line key={`h${c}${r}`} {...at(c, r, true)} {...pale} />))}
      {Y.slice(0, 3).flatMap((_, r) => X.map((_, c) => <line key={`v${c}${r}`} {...at(c, r, false)} {...pale} />))}
      {/* the box that gets closed */}
      <rect x="61" y="29" width="40" height="40" rx="6" fill="#e8a0bf" opacity="0">
        <animate attributeName="opacity" {...shown} {...loop} />
      </rect>
      <g transform="translate(81 50)" opacity="0">
        <path d={HEART} transform="scale(1.5)" fill={RED} />
        <animate attributeName="opacity" {...shown} {...loop} />
      </g>
      {/* the lines of the two players, drawn one after the other */}
      {LINES.map(([c, r, h, colour], i) => (
        <line key={i} {...at(c, r, h)} pathLength="1" stroke={colour} strokeWidth="9" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="1">
          <animate attributeName="stroke-dashoffset" values="1;1;0;0;1;1" keyTimes={`0;${when(i)};${when(i) + 0.05};${GONE};${GONE + 0.012};1`} {...loop} />
        </line>
      ))}
      {Y.flatMap((y) => X.map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="6.5" fill="#1d1218" />))}
    </svg>
  );
}
