/**
 * Card scene for Last Card: a green 7 leaves the hand, spins onto the blue 7 and turns the whole table green while two
 * rivals look on.
 */
const DUR = "6s";
const LIFT = 0.16;
const LAND = 0.34; // the card is on the pile
const BACK = 0.9; // the scene starts over
const f = (n: number) => +n.toFixed(2);

/** One suit for each colour, as a line around (0, 0). */
const RADIUS: ((a: number) => number)[] = [
  (a) => 1.12 * (Math.abs(Math.cos(a)) ** 1.28 + Math.abs(Math.sin(a)) ** 1.28) ** (-1 / 1.28),
  (a) => 1 + 0.075 * Math.cos(a * 12),
  (a) => 0.98 - 0.15 * Math.cos(a * 4),
  () => 1,
];
const suit = (c: number, r: number) =>
  Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2, q = RADIUS[c](a) * r;
    return `${i ? "L" : "M"}${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  }).join("") + "Z";

const PAINT = [
  ["#ff7a70", "#f2383f", "#c81e34", "#b3152b"],
  ["#ffd75e", "#ffb516", "#ee8f00", "#8f4d00"],
  ["#52d88f", "#17ad62", "#0a8049", "#05693a"],
  ["#63a9ff", "#2470f2", "#154ec4", "#0f41a8"],
];
const FONT = { fontFamily: "var(--font-display), Fredoka, system-ui, sans-serif", fontWeight: 700 };

function Card({ c, v }: { c: number; v: string }) {
  const ink = c === 1 ? "#5c3000" : "#fff";
  return (
    <g>
      <rect x="-25" y="-36.5" width="50" height="73" rx="8" fill="#0b0620" opacity="0.28" transform="translate(0 2.5)" />
      <rect x="-25" y="-36.5" width="50" height="73" rx="8" fill={c < 4 ? `url(#lastcard-${c})` : "#231b42"} />
      <rect x="-24" y="-35.5" width="48" height="71" rx="7" fill="none" stroke="#fff" strokeOpacity={c < 4 ? 0.5 : 0.3} strokeWidth="1.8" />
      {c < 4 ? (
        <>
          <path d={suit(c, 17)} fill="#fff" />
          <text y="9" fontSize="26" textAnchor="middle" fill={PAINT[c][3]} style={FONT}>{v}</text>
          {[0, 180].map((r) => (
            <g key={r} transform={`rotate(${r})`}>
              <text x="-17" y="-22.5" fontSize="13" textAnchor="middle" fill={ink} style={FONT}>{v}</text>
              <path d={suit(c, 3)} transform="translate(-17 -15.5)" fill={ink} />
            </g>
          ))}
        </>
      ) : (
        [0, 1, 2, 3].map((s) => <path key={s} d={suit(s, 8)} transform={`translate(${s % 2 ? 9 : -9} ${s > 1 ? 9 : -9})`} fill={PAINT[s][1]} />)
      )}
    </g>
  );
}

function Face({ x, back, children }: { x: number; back: string; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} 34)`}>
      <circle r="21.5" fill="#fff" opacity="0.35" />
      <circle r="19.5" fill={back} />
      {children}
    </g>
  );
}
const Eyes = ({ y, ink }: { y: number; ink: string }) => (
  <g fill={ink}>
    {[-6, 6].map((x) => (
      <ellipse key={x} cx={x} cy={y} rx="1.8" ry="2.3">
        <animate attributeName="ry" values="2.3;2.3;0.3;2.3;2.3" keyTimes="0;0.6;0.62;0.64;1" dur="4s" repeatCount="indefinite" />
      </ellipse>
    ))}
  </g>
);

const FAN: [number, string][] = [[0, "4"], [1, "2"], [2, "7"], [4, ""], [3, "9"]];
/** Where card i of the hand sits. */
const spot = (i: number): [number, number, number] => [130 + (i - 2) * 34, 170 + (i - 2) ** 2 * 3.2, (i - 2) * 8];

export default function LastCardPreview() {
  const loop = { dur: DUR, repeatCount: "indefinite" } as const;
  const times = `0;${LIFT};${LAND};${BACK};${BACK + 0.01};1`;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {PAINT.map(([light, body, deep], c) => (
          <linearGradient key={c} id={`lastcard-${c}`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor={light} />
            <stop offset="0.42" stopColor={body} />
            <stop offset="1" stopColor={deep} />
          </linearGradient>
        ))}
        <radialGradient id="lastcard-blue" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#3f74ea" /><stop offset="1" stopColor="#18205a" /></radialGradient>
        <radialGradient id="lastcard-green" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#1aa56f" /><stop offset="1" stopColor="#083a3c" /></radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#lastcard-blue)" />
      <rect width="260" height="200" fill="url(#lastcard-green)" opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${LAND};${LAND + 0.06};${BACK};1`} {...loop} />
      </rect>

      {/* which way round play goes */}
      <g transform="translate(130 78)" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="18s" repeatCount="indefinite" />
          {[0, 120, 240].map((r) => (
            <path key={r} transform={`rotate(${r})`} d="M0 -60 A60 60 0 0 1 47.3 -36.9 M39 -38.5 L47.3 -36.9 L48 -45.4" />
          ))}
        </g>
      </g>

      <Face x={36} back="#8d6bff">
        <path d="M-13 -2 L-12 -15 L-2 -10Z M13 -2 L12 -15 L2 -10Z" fill="#ffb469" stroke="#ffb469" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cy="3" rx="14" ry="12" fill="#ffc27d" />
        <Eyes y={1} ink="#3d2415" />
        <path d="M-2.5 7 Q0 9.5 2.5 7" fill="none" stroke="#3d2415" strokeWidth="1.7" strokeLinecap="round" />
      </Face>
      <Face x={224} back="#ffcf5a">
        <ellipse cy="1" rx="14.5" ry="15" fill="#2f3a68" />
        <path d="M0 -4 Q-4 -9 -8.5 -7 Q-12 -4 -11 2 Q-9 12 0 13 Q9 12 11 2 Q12 -4 8.5 -7 Q4 -9 0 -4Z" fill="#fff" />
        <Eyes y={-1} ink="#232b50" />
        <path d="M-3.5 3 Q0 0.8 3.5 3 Q0 7 -3.5 3Z" fill="#ff9c2e" />
      </Face>

      <g transform="translate(130 78) rotate(-7)"><Card c={3} v="7" /></g>

      {FAN.map(([c, v], i) => {
        const [x, y, r] = spot(i);
        if (i !== 2) return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><Card c={c} v={v} /></g>;
        return null;
      })}

      {/* the wave when the colour changes */}
      <circle cx="130" cy="78" r="20" fill="none" stroke="#8ff0bd" strokeWidth="4" opacity="0">
        <animate attributeName="r" values="20;20;130;130" keyTimes={`0;${LAND};${LAND + 0.14};1`} {...loop} />
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${LAND - 0.005};${LAND};${LAND + 0.14};1`} {...loop} />
      </circle>

      {/* the card that is played */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="130 170;130 150;132 78;132 78;130 215;130 170" keyTimes={times} calcMode="spline" keySplines=".3 0 .3 1;.5 0 .2 1;0 0 1 1;0 0 1 1;.2 .8 .3 1" {...loop} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;369;369;0;0" keyTimes={times} calcMode="spline" keySplines="0 0 1 1;.5 0 .2 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
          <Card c={2} v="7" />
        </g>
      </g>

      {/* sparks */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.3, d = 52 + ((i * 7) % 4) * 9;
        return (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${LAND - 0.005};${LAND};${LAND + 0.15};1`} {...loop} />
            <animateTransform attributeName="transform" type="translate" values={`130 78;130 78;${f(130 + Math.cos(a) * d)} ${f(78 + Math.sin(a) * d)};${f(130 + Math.cos(a) * d)} ${f(78 + Math.sin(a) * d)}`} keyTimes={`0;${LAND};${LAND + 0.15};1`} {...loop} />
            <path d={suit(2, 4)} fill={i % 3 ? "#52d88f" : "#d7ffe7"} />
          </g>
        );
      })}
    </svg>
  );
}
