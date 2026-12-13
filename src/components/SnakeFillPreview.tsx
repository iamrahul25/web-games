/** Card scene for Snake Fill: a snake slithers round a loop of the garden board, turning corners as it goes, and
    eats the apples on its way. The body is one dash on a closed path: sliding the dash moves every segment along the
    path, so it bends through corners like the snake in the game. */
const CELL = 20;
const X0 = 40;
const Y0 = 20;
const COLS = 9;
const ROWS = 8;
const LEN = 7; // body length in cells
const DUR = "5.5s";

// a closed loop of cell centres, one cell apart: right, down, left, up, left, up
const LOOP: [number, number][] = [];
const leg = (x: number, y: number, dx: number, dy: number, n: number) => {
  for (let i = 0; i < n; i++) LOOP.push([x + dx * i, y + dy * i]);
};
leg(1, 1, 1, 0, 6);
leg(7, 1, 0, 1, 5);
leg(7, 6, -1, 0, 3);
leg(4, 6, 0, -1, 2);
leg(4, 4, -1, 0, 3);
leg(1, 4, 0, -1, 3);
const N = LOOP.length; // 22 cells, so the loop is N * CELL long
const P = ([x, y]: [number, number]) => `${X0 + (x + 0.5) * CELL} ${Y0 + (y + 0.5) * CELL}`;
const loopFrom = (k: number) => {
  const pts = [...LOOP.slice(k), ...LOOP.slice(0, k)];
  return "M" + pts.map(P).join(" L") + " Z";
};
const BODY = loopFrom(0);
const HEAD = loopFrom(LEN); // the head leads the body's front end
const TOTAL = N * CELL;
const dash = `${LEN * CELL} ${TOTAL - LEN * CELL}`;

/** Apples sit on the loop; each is eaten as the head reaches it and grows back once the tail has passed. */
const APPLES = [5, 16].map((k) => {
  const [x, y] = LOOP[(LEN + k) % N];
  const eat = k / N;
  const back = (eat + 0.55) % 1;
  // keyTimes must rise from 0 to 1, so build them around whichever comes first
  const times = back < eat ? [0, back, back + 0.05, eat, eat + 0.025, 1] : [0, eat, eat + 0.025, back, back + 0.05, 1];
  const vals = back < eat ? [0, 0, 1, 1, 0, 0] : [1, 1, 0, 0, 1, 1];
  return { x: X0 + (x + 0.5) * CELL, y: Y0 + (y + 0.5) * CELL, eat, times: times.map((t) => t.toFixed(3)).join(";"), vals: vals.join(";") };
});

function Body({ stroke, width, extra }: { stroke: string; width: number; extra?: Record<string, string | number> }) {
  return (
    <path d={BODY} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} {...extra}>
      <animate attributeName="stroke-dashoffset" from="0" to={-TOTAL} dur={DUR} repeatCount="indefinite" />
    </path>
  );
}

export default function SnakeFillPreview() {
  const cells = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) cells.push(<rect key={`${x}-${y}`} x={X0 + x * CELL} y={Y0 + y * CELL} width={CELL} height={CELL} fill={(x + y) % 2 ? "#a4d866" : "#b3e374"} />);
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
        <clipPath id="sf-board"><rect x={X0} y={Y0} width={COLS * CELL} height={ROWS * CELL} rx="8" /></clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#sf-bg)" />
      <rect x={X0 - 6} y={Y0 - 5} width={COLS * CELL + 12} height={ROWS * CELL + 12} rx="14" fill="#3f7326" />
      <rect x={X0 - 6} y={Y0 - 7} width={COLS * CELL + 12} height={ROWS * CELL + 12} rx="14" fill="#6aa83f" />
      <g clipPath="url(#sf-board)">{cells}</g>

      {APPLES.map((a, i) => (
        <g key={i} transform={`translate(${a.x} ${a.y})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values={a.vals} keyTimes={a.times} dur={DUR} repeatCount="indefinite" />
            <ellipse cx="0.5" cy="6.5" rx="6" ry="1.8" fill="#000" opacity="0.15" />
            <circle r="6.5" fill="url(#sf-apple)" />
            <path d="M0 -5 Q1 -8.5 3 -9.5" stroke="#6b3f1e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <ellipse cx="4.5" cy="-8" rx="3" ry="1.5" fill="#5cc94a" transform="rotate(-25 4.5 -8)" />
            <ellipse cx="-2.5" cy="-2" rx="1.8" ry="1.1" fill="#fff" opacity="0.75" />
          </g>
        </g>
      ))}

      {/* body: shadow, outline, fill and a soft highlight, all sliding together */}
      <Body stroke="rgba(0,0,0,0.18)" width={15} extra={{ transform: "translate(1.5 3)" }} />
      <Body stroke="#2a8048" width={17} />
      <Body stroke="#5fd17a" width={13.5} />
      <Body stroke="#d4ffde" width={3.5} extra={{ opacity: 0.55, transform: "translate(-1.5 -2)" }} />

      {/* head rides the front of the body and turns with the path */}
      <g>
        <animateMotion dur={DUR} repeatCount="indefinite" rotate="auto" path={HEAD} />
        <ellipse cx="2" rx="10.5" ry="10" fill="#2a8048" />
        <ellipse cx="2" rx="9.2" ry="8.7" fill="#5fd17a" />
        <path d="M11 0 l4 0 l2 -1.6 M15 0 l2 1.6" stroke="#e5476a" strokeWidth="1.3" fill="none" strokeLinecap="round">
          <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.6;0.7;0.8" dur="1.4s" repeatCount="indefinite" />
        </path>
        <circle cx="4.5" cy="-4" r="3.2" fill="#fff" stroke="#2a8048" strokeWidth="0.9" />
        <circle cx="4.5" cy="4" r="3.2" fill="#fff" stroke="#2a8048" strokeWidth="0.9" />
        <circle cx="5.6" cy="-4" r="1.7" fill="#1b1d2b" />
        <circle cx="5.6" cy="4" r="1.7" fill="#1b1d2b" />
      </g>

      {APPLES.map((a, i) => {
        const t0 = Math.max(0, a.eat - 0.01), t1 = Math.min(1, a.eat + 0.02), t2 = Math.min(1, a.eat + 0.2);
        return (
          <text key={i} x={a.x} y={a.y - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" stroke="#1d2230" strokeWidth="3" paintOrder="stroke" opacity="0">
            +10
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${t0.toFixed(3)};${t1.toFixed(3)};${t2.toFixed(3)};1`} dur={DUR} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -12;0 -12" keyTimes={`0;${t0.toFixed(3)};${t2.toFixed(3)};1`} dur={DUR} repeatCount="indefinite" />
          </text>
        );
      })}
    </svg>
  );
}
