/**
 * Card scene for Sunpane: a piece of amber glass glides into the window, fills a row and a column, and both burst into
 * light and shards while the sky warms behind them.
 */
const U = 30;
const X0 = 40;
const Y0 = 10;
const DUR = "6s";
const f = (n: number) => n.toFixed(4);
const LAND = 0.34; // the piece is in
const BURST = 0.44; // the lines go off
const RESET = 0.92;

// Each glass: [light, body, deep]
const GLASS = {
  rose: ["#ff9db0", "#ee3f66", "#a31443"],
  amber: ["#ffc489", "#fb7f25", "#b8440a"],
  gold: ["#fff0a0", "#fbc81f", "#c98a00"],
  leaf: ["#a5f0b2", "#2eb964", "#0c7446"],
  aqua: ["#b4f4f7", "#25bcd3", "#087a96"],
  blue: ["#a9c8ff", "#3b74ee", "#1a3cab"],
  violet: ["#dcbcff", "#9a55ea", "#5a1fa6"],
} as const;
type Colour = keyof typeof GLASS;

const ROW = 4;
const COL = 3;
const PIECE: [number, number][] = [[3, 3], [3, 4], [4, 4]];
const TILES: [number, number, Colour][] = [
  [0, 4, "blue"], [1, 4, "blue"], [2, 4, "leaf"], [5, 4, "violet"],
  [3, 0, "aqua"], [3, 1, "rose"], [3, 2, "rose"], [3, 5, "gold"],
  [0, 5, "violet"], [1, 5, "gold"], [5, 5, "leaf"], [5, 3, "aqua"], [0, 3, "rose"],
];
const inLine = (x: number, y: number) => y === ROW || x === COL;
const BURSTING: [number, number, Colour][] = [...TILES.filter(([x, y]) => inLine(x, y)), ...PIECE.filter(([x, y]) => inLine(x, y)).map(([x, y]) => [x, y, "amber"] as [number, number, Colour])];
const mid = (k: number) => k * U + U / 2;

function Glass({ colour }: { colour: Colour }) {
  const h = U / 2 - 1;
  return (
    <g>
      <rect x={-h} y={-h} width={h * 2} height={h * 2} rx={5} fill="#17122a" />
      <rect x={-h + 1.5} y={-h + 1.5} width={h * 2 - 3} height={h * 2 - 3} rx={4} fill={`url(#sunpane-${colour})`} />
      <path d={`M0 ${-h + 1.5} L${h - 1.5} 0 L0 ${h - 1.5} L${-h + 1.5} 0 Z`} fill="#fff" fillOpacity={0.16} stroke="#140828" strokeOpacity={0.4} strokeWidth={0.8} />
      <rect x={-h + 4} y={-h + 3.5} width={h * 2 - 8} height={6} rx={3} fill="#fff" opacity={0.35} />
    </g>
  );
}

export default function SunpanePreview() {
  const gone = { values: "1;1;0;0;1", keyTimes: `0;${f(BURST)};${f(BURST + 0.02)};${f(RESET)};1` };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sunpane-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a8" />
          <stop offset="1" stopColor="#f08fa0" />
        </linearGradient>
        <linearGradient id="sunpane-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3274" />
          <stop offset="0.5" stopColor="#8f4c86" />
          <stop offset="1" stopColor="#e98a6c" />
        </linearGradient>
        <linearGradient id="sunpane-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc23e" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fffdf2" />
          <stop offset="1" stopColor="#ffc23e" stopOpacity="0" />
        </linearGradient>
        {Object.entries(GLASS).map(([name, [light, body, deep]]) => (
          <radialGradient key={name} id={`sunpane-${name}`} cx="0.32" cy="0.26" r="0.95">
            <stop offset="0" stopColor={light} />
            <stop offset="0.45" stopColor={body} />
            <stop offset="1" stopColor={deep} />
          </radialGradient>
        ))}
      </defs>
      <rect width="260" height="200" fill="url(#sunpane-back)" />
      <g transform={`translate(${X0} ${Y0})`}>
        <rect x="-5" y="-5" width={U * 6 + 10} height={U * 6 + 10} rx="12" fill="#2d2548" />
        <rect width={U * 6} height={U * 6} rx="5" fill="url(#sunpane-sky)" />
        <circle cx="52" cy="122" r="13" fill="#ffe9c0" opacity="0.8" />
        <path d="M0 136 Q45 112 90 132 T180 122 V180 H0 Z" fill="#59356f" />
        <path d="M0 158 Q60 138 110 156 T180 148 V180 H0 Z" fill="#2f1f4d" />
        {Array.from({ length: 36 }, (_, i) => (
          <rect key={i} x={(i % 6) * U + 1.5} y={Math.floor(i / 6) * U + 1.5} width={U - 3} height={U - 3} rx="4" fill="#fff" opacity="0.1" />
        ))}

        {TILES.map(([x, y, colour]) => (
          <g key={`${x}-${y}`} transform={`translate(${mid(x)} ${mid(y)})`}>
            <g>
              {inLine(x, y) && <animate attributeName="opacity" {...gone} dur={DUR} repeatCount="indefinite" />}
              <Glass colour={colour} />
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
              values="62 46;62 46;0 0;0 0"
              keyTimes={`0;0.12;${f(LAND)};1`}
              calcMode="spline"
              keySplines="0 0 1 1;.5 0 .2 1;0 0 1 1"
              dur={DUR}
              repeatCount="indefinite"
            />
            {PIECE.map(([x, y]) => (
              <g key={`${x}-${y}`} transform={`translate(${mid(x)} ${mid(y)})`}>
                <Glass colour="amber" />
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

        {/* the shards */}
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
                <path d="M-5 4 L0 -6 L5 3 Z" fill={GLASS[colour][k === 2 ? 0 : 1]} stroke="#fff" strokeOpacity="0.6" strokeWidth="0.7" transform={`rotate(${(i * 47 + k * 110) % 360})`} />
              </g>
            );
          })
        )}
      </g>
    </svg>
  );
}
