/** Card scene for Snake Fill: a coiled snake on a garden board slides along its path toward an apple, which pops
    and reappears as the loop restarts. */
const DUR = "3.2s";
const CELL = 20;
const X0 = 40;
const Y0 = 20;
// the snake's body, head first, in board cells (10 x 8 board)
const PATH = [
  [5, 2], [4, 2], [3, 2], [2, 2], [2, 3], [2, 4], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [7, 4], [7, 3],
];
const pt = ([x, y]: number[]) => `${X0 + (x + 0.5) * CELL} ${Y0 + (y + 0.5) * CELL}`;
const D = "M" + PATH.map(pt).join(" L");
const AX = X0 + 5.5 * CELL;
const AY = Y0 + 4.5 * CELL - 40; // the apple sits two cells ahead of the head

export default function SnakeFillPreview() {
  const cells = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) cells.push(<rect key={`${x}-${y}`} x={X0 + x * CELL} y={Y0 + y * CELL} width={CELL} height={CELL} fill={(x + y) % 2 ? "#a4d866" : "#b3e374"} />);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sf-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1d5a36" />
          <stop offset="1" stopColor="#0b2215" />
        </linearGradient>
        <radialGradient id="sf-apple" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#ff7b86" />
          <stop offset="1" stopColor="#d8243e" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#sf-bg)" />
      <rect x={X0 - 6} y={Y0 - 6} width={9 * CELL + 12} height={8 * CELL + 12} rx="14" fill="#3f7326" />
      <rect x={X0 - 6} y={Y0 - 8} width={9 * CELL + 12} height={8 * CELL + 12} rx="14" fill="#6aa83f" />
      <clipPath id="sf-board"><rect x={X0} y={Y0} width={9 * CELL} height={8 * CELL} rx="8" /></clipPath>
      <g clipPath="url(#sf-board)">{cells}</g>

      {/* apple: pops when the head arrives, then grows back */}
      <g transform={`translate(${AX} ${AY})`}>
        <g>
          <animateTransform attributeName="transform" type="scale" values="1;1;0;0;1" keyTimes="0;0.55;0.6;0.85;1" dur={DUR} repeatCount="indefinite" />
          <circle r="7.5" fill="url(#sf-apple)" />
          <path d="M0 -6 Q1 -10 3 -11" stroke="#6b3f1e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <ellipse cx="5" cy="-9" rx="3.5" ry="1.7" fill="#5cc94a" transform="rotate(-25 5 -9)" />
          <ellipse cx="-3" cy="-2" rx="2" ry="1.2" fill="#fff" opacity="0.75" />
        </g>
      </g>

      {/* the snake slides one cell up: drawn as a tube with a dash offset that moves */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -40;0 -40;0 0" keyTimes="0;0.6;0.95;1" dur={DUR} repeatCount="indefinite" />
        <path d={D} fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" transform="translate(1 3)" />
        <path d={D} fill="none" stroke="#2a8048" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
        <path d={D} fill="none" stroke="#5fd17a" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        <path d={D} fill="none" stroke="#d4ffde" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" transform="translate(-2 -2.5)" />
        {/* head */}
        <g transform={`translate(${pt(PATH[0])})`}>
          <ellipse rx="11" ry="10.5" fill="#2a8048" />
          <ellipse rx="9.6" ry="9.2" fill="#5fd17a" />
          <circle cx="-3.6" cy="-2" r="3.4" fill="#fff" stroke="#2a8048" strokeWidth="1" />
          <circle cx="3.6" cy="-2" r="3.4" fill="#fff" stroke="#2a8048" strokeWidth="1" />
          <circle cx="-3.2" cy="-3" r="1.8" fill="#1b1d2b" />
          <circle cx="4" cy="-3" r="1.8" fill="#1b1d2b" />
          <ellipse cx="-6.5" cy="3" rx="2" ry="1.2" fill="#ff6e8c" opacity="0.45" />
          <ellipse cx="6.5" cy="3" rx="2" ry="1.2" fill="#ff6e8c" opacity="0.45" />
        </g>
      </g>

      {/* +10 pop */}
      <text x={AX} y={AY - 14} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" stroke="#1d2230" strokeWidth="3" paintOrder="stroke" opacity="0">
        +10
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.58;0.62;0.85;1" dur={DUR} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -12;0 -12" keyTimes="0;0.6;0.85;1" dur={DUR} repeatCount="indefinite" />
      </text>
    </svg>
  );
}
