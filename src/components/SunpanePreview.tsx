/**
 * Card scene for Sunpane in its glossy block look: an orange piece glides onto the board and fills a row and a column.
 * Both burst into light and small tumbling blocks, and the little sun in one of them flies off.
 */
const U = 30;
const X0 = 40;
const Y0 = 10;
const DUR = "6s";
const f = (n: number) => n.toFixed(4);
const LAND = 0.34; // the piece is in
const BURST = 0.44; // the lines go off
const RESET = 0.92;

// Each block: [face top, face bottom, bevel top, bevel left, bevel right, bevel bottom], as in public/sunpane/blocks.js
const BLOCKS = {
  red: ["#ff5561", "#e8283b", "#ffa3a3", "#ff7276", "#bd1a35", "#8a0f2c"],
  orange: ["#ff9f3a", "#f97d12", "#ffd09a", "#ffb25e", "#d25a06", "#9c3d00"],
  yellow: ["#ffd93f", "#fdbd12", "#fff3b4", "#ffe474", "#dc9400", "#a66500"],
  green: ["#62d653", "#36b336", "#bff5a6", "#84e570", "#1d9028", "#0f661d"],
  aqua: ["#36dcdb", "#13b9c4", "#b0faf3", "#6aebe6", "#0b8e9d", "#066676"],
  blue: ["#5591ff", "#2c69ea", "#b3d2ff", "#7daaff", "#1b4ac4", "#102f8e"],
  violet: ["#b66bf6", "#9143e0", "#e4c1ff", "#c78cfb", "#6a28b6", "#481789"],
} as const;
type Colour = keyof typeof BLOCKS;

const ROW = 4;
const COL = 3;
const SUN: [number, number] = [1, ROW]; // the block with the little sun in it
const PIECE: [number, number][] = [[3, 3], [3, 4], [4, 4]];
const TILES: [number, number, Colour][] = [
  [0, 4, "blue"], [1, 4, "violet"], [2, 4, "green"], [5, 4, "red"],
  [3, 0, "aqua"], [3, 1, "red"], [3, 2, "red"], [3, 5, "yellow"],
  [0, 5, "violet"], [1, 5, "yellow"], [2, 5, "yellow"], [5, 5, "green"], [5, 3, "aqua"], [0, 3, "red"], [5, 2, "aqua"], [0, 2, "red"],
];
const inLine = (x: number, y: number) => y === ROW || x === COL;
const BURSTING: [number, number, Colour][] = [
  ...TILES.filter(([x, y]) => inLine(x, y)),
  ...PIECE.filter(([x, y]) => inLine(x, y)).map(([x, y]) => [x, y, "orange"] as [number, number, Colour]),
];
const mid = (k: number) => k * U + U / 2;

/** One block around 0, 0: four mitred bevels and a raised face, or a small window in place of the face. */
function Block({ colour, open = false }: { colour: Colour; open?: boolean }) {
  const [, , top, left, right, bottom] = BLOCKS[colour];
  const h = U / 2 - 0.4, b = h - 4.6;
  return (
    <g>
      <rect x={-h} y={-h} width={h * 2} height={h * 2} rx={2} fill={bottom} />
      <path d={`M${-h} ${-h + 1} L${-b} ${-b} V${b} L${-h} ${h - 1} Z`} fill={left} />
      <path d={`M${h} ${-h + 1} L${b} ${-b} V${b} L${h} ${h - 1} Z`} fill={right} />
      <path d={`M${-h + 1} ${-h} H${h - 1} L${b} ${-b} H${-b} Z`} fill={top} />
      <rect x={-b} y={-b} width={b * 2} height={b * 2} fill={open ? "#1d0f4a" : `url(#sunpane-${colour})`} />
      {!open && <path d={`M${-b} ${-b} H${b} L${-b * 0.6} ${b} H${-b} Z`} fill="#fff" opacity={0.16} />}
      <rect x={-h + 2} y={-h + 1.2} width={6} height={1.3} rx={0.6} fill="#fff" opacity={0.85} />
    </g>
  );
}

function LittleSun() {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={-1.2} y={-9.4} width={2.4} height={4.4} rx={1.1} fill="#ffa51f" transform={`rotate(${i * 36})`} />
      ))}
      <circle r={6.6} fill="#ffd43f" stroke="#e8850c" strokeWidth={0.6} />
      <circle cx={-2.2} cy={-0.5} r={0.95} fill="#42200a" />
      <circle cx={2.2} cy={-0.5} r={0.95} fill="#42200a" />
      <path d="M-1.6 1.9 Q0 3.6 1.6 1.9" fill="none" stroke="#42200a" strokeWidth={0.8} strokeLinecap="round" />
    </g>
  );
}

// The stepped hills behind the board: [first height, colour]
const HILLS: [number[], string][] = [
  [[62, 62, 46, 46, 70, 70, 54, 54, 38, 62, 62, 78, 54], "#7d50c6"],
  [[30, 46, 46, 30, 22, 38, 38, 22, 30, 46, 30, 30, 46], "#5439ab"],
];

export default function SunpanePreview() {
  const gone = { values: "1;1;0;0;1", keyTimes: `0;${f(BURST)};${f(BURST + 0.02)};${f(RESET)};1` };
  const sunAt = `${mid(SUN[0])} ${mid(SUN[1])}`;
  const sunTimes = `0;${f(BURST)};${f(BURST + 0.1)};${f(BURST + 0.24)};1`;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sunpane-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b35b8" />
          <stop offset="0.4" stopColor="#4f45d2" />
          <stop offset="0.75" stopColor="#a358d2" />
          <stop offset="1" stopColor="#ff9a8b" />
        </linearGradient>
        <radialGradient id="sunpane-ray" gradientUnits="userSpaceOnUse" cx="130" cy="165" r="190">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sunpane-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d4d1ff" />
          <stop offset="1" stopColor="#7d77cf" />
        </linearGradient>
        <linearGradient id="sunpane-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb03a" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fffdf2" />
          <stop offset="1" stopColor="#ffb03a" stopOpacity="0" />
        </linearGradient>
        {Object.entries(BLOCKS).map(([name, [a, b]]) => (
          <linearGradient key={name} id={`sunpane-${name}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
      <rect width="260" height="200" fill="url(#sunpane-sky)" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d="M130 165 L430 148 V182 Z" fill="url(#sunpane-ray)" transform={`rotate(${(i * 360) / 14 + 6} 130 165)`} />
      ))}
      {HILLS.map(([heights, colour]) => heights.map((h, i) => <rect key={`${colour}${i}`} x={i * 20} y={200 - h} width={20.5} height={h} fill={colour} />))}

      <g transform={`translate(${X0} ${Y0})`}>
        <rect x="-5" y="-5" width={U * 6 + 10} height={U * 6 + 10} rx="7" fill="url(#sunpane-rim)" stroke="#100c3c" strokeOpacity="0.6" />
        <rect x="-1" y="-1" width={U * 6 + 2} height={U * 6 + 2} rx="3" fill="#14123f" />
        {Array.from({ length: 36 }, (_, i) => (
          <rect key={i} x={(i % 6) * U + 0.6} y={Math.floor(i / 6) * U + 0.6} width={U - 1.2} height={U - 1.2} fill="#a0afff" opacity={(i + Math.floor(i / 6)) % 2 ? 0.05 : 0.1} />
        ))}

        {TILES.map(([x, y, colour]) => (
          <g key={`${x}-${y}`} transform={`translate(${mid(x)} ${mid(y)})`}>
            <g>
              {inLine(x, y) && <animate attributeName="opacity" {...gone} dur={DUR} repeatCount="indefinite" />}
              <Block colour={colour} open={x === SUN[0] && y === SUN[1]} />
            </g>
          </g>
        ))}

        {/* the piece: in from the corner, a short rest, then it goes with the lines */}
        <g>
          <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;0.06;${f(BURST)};${f(BURST + 0.02)};1`} dur={DUR} repeatCount="indefinite" />
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="22 -82;22 -82;0 0;0 0"
              keyTimes={`0;0.12;${f(LAND)};1`}
              calcMode="spline"
              keySplines="0 0 1 1;.5 0 .2 1;0 0 1 1"
              dur={DUR}
              repeatCount="indefinite"
            />
            {PIECE.map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x * U - 1.6} y={y * U - 1.6} width={U + 3.2} height={U + 3.2} rx="3.4" fill="#fff8e6" />
            ))}
            {PIECE.map(([x, y]) => (
              <g key={`${x}-${y}`} transform={`translate(${mid(x)} ${mid(y)})`}>
                <Block colour="orange" />
              </g>
            ))}
          </g>
        </g>

        {/* the light */}
        {[0, 90].map((turn) => (
          <g key={turn} transform={turn ? `translate(${mid(COL)} 90) rotate(90)` : `translate(90 ${mid(ROW)})`}>
            <ellipse rx="0" ry="18" fill="url(#sunpane-beam)" opacity="0">
              <animate attributeName="rx" values="0;0;150;150" keyTimes={`0;${f(BURST - 0.02)};${f(BURST + 0.06)};1`} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${f(BURST - 0.02)};${f(BURST)};${f(BURST + 0.13)};1`} dur={DUR} repeatCount="indefinite" />
            </ellipse>
          </g>
        ))}

        {/* the tumbling blocks */}
        {BURSTING.flatMap(([x, y, colour], i) =>
          [0, 1, 2].map((k) => {
            const a = i * 1.7 + k * 2.1;
            const dx = Math.cos(a) * (18 + ((i * 7 + k * 5) % 16)), dy = Math.sin(a) * 16;
            const at = `${f(mid(x))} ${f(mid(y))}`;
            const times = `0;${f(BURST)};${f(BURST + 0.07)};${f(BURST + 0.2)};1`;
            const peak = `${f(mid(x) + dx * 0.7)} ${f(mid(y) + dy - 10)}`, end = `${f(mid(x) + dx * 1.4)} ${f(mid(y) + dy + 46)}`;
            return (
              <g key={`${i}-${k}`} opacity="0">
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={times} dur={DUR} repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values={`${at};${at};${peak};${end};${end}`} keyTimes={times} dur={DUR} repeatCount="indefinite" />
                <g transform={`rotate(${(i * 47 + k * 110) % 360}) scale(${k === 1 ? 0.38 : 0.28})`}>
                  <Block colour={colour} />
                </g>
              </g>
            );
          })
        )}

        {/* the little sun, set free */}
        <g transform={`translate(${sunAt})`}>
          <animateTransform attributeName="transform" type="translate" values={`${sunAt};${sunAt};70 62;206 -2;${sunAt}`} keyTimes={sunTimes} dur={DUR} repeatCount="indefinite" />
          <g>
            <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${f(BURST + 0.2)};${f(BURST + 0.24)};${f(RESET)};1`} dur={DUR} repeatCount="indefinite" />
            <g>
              <animateTransform attributeName="transform" type="scale" values="1;1;2;1.2;1" keyTimes={sunTimes} dur={DUR} repeatCount="indefinite" />
              <LittleSun />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
