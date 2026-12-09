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

// Tiles that start turned the wrong way, in the order they get tapped: [x, y, taps]. Each tap turns a tile a
// quarter turn clockwise, as in the game, so a tile needing n taps starts at -90n degrees.
const SCRAMBLE: [number, number, number][] = [
  [0, 0, 1], [3, 0, 2], [2, 1, 1], [4, 1, 1], [1, 2, 2], [2, 2, 1], [0, 3, 1], [4, 3, 2],
];
const DUR = "7s";
const f = (n: number) => n.toFixed(3);
const TAP = 0.045, TURN = 0.03, FIRST = 0.05;
// Global tap times: tile k's taps follow on from the taps before it.
const TAPS = SCRAMBLE.map((_, k) => SCRAMBLE.slice(0, k).reduce((n, t) => n + t[2], 0));
const LAST = FIRST + SCRAMBLE.reduce((n, t) => n + t[2], 0) * TAP;

/** Card scene for Glaze: tap by tap, loose tiles turn a quarter turn clockwise; when every loop closes, the plate turns gold. */
export default function GlazePreview() {
  const start = new Map(SCRAMBLE.map(([x, y, n], k) => [`${x}-${y}`, { n, first: TAPS[k] }]));
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#eef2f7" />
      <rect x="22" y="12" width="216" height="176" rx="26" fill="#fbfcfe" stroke="#1f4fa3" strokeWidth="3">
        <animate attributeName="stroke" values="#1f4fa3;#1f4fa3;#d9a441;#d9a441;#1f4fa3" keyTimes={`0;${f(LAST + 0.04)};${f(LAST + 0.08)};0.92;1`} dur={DUR} repeatCount="indefinite" />
      </rect>
      <rect x="28" y="18" width="204" height="164" rx="22" fill="none" stroke="#8ea8d6" strokeWidth="1.2" />
      <g transform="translate(30 20)">
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.03;0.95;0.985;1" dur={DUR} repeatCount="indefinite" />
        {GRID.map((row, y) =>
          row.map((m, x) => {
            const sc = start.get(`${x}-${y}`);
            const times = sc ? Array.from({ length: sc.n }, (_, i) => FIRST + (sc.first + i) * TAP) : [];
            const done = times.length ? times[times.length - 1] + TURN : 0;
            // Rotation keyframes: hold, then a quick quarter turn at each tap.
            const rv = [`${-90 * (sc?.n ?? 0)} 20 20`];
            const rt = ["0"];
            times.forEach((t, i) => {
              rv.push(`${-90 * (sc!.n - i)} 20 20`, `${-90 * (sc!.n - i - 1)} 20 20`);
              rt.push(f(t), f(t + TURN));
            });
            rv.push("0 20 20");
            rt.push("1");
            return (
              <g key={`${x}-${y}`} transform={`translate(${x * U} ${y * U})`}>
                {times.map((t) => (
                  <circle key={t} cx="20" cy="20" r="6" fill="#8ea8d6" opacity="0">
                    <animate attributeName="r" values="6;6;22;22" keyTimes={`0;${f(t)};${f(t + 0.06)};1`} dur={DUR} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0;0;.5;0;0" keyTimes={`0;${f(t)};${f(t + 0.01)};${f(t + 0.06)};1`} dur={DUR} repeatCount="indefinite" />
                  </circle>
                ))}
                <path d={d(m)} fill="none" strokeWidth="6.5" strokeLinecap="round" stroke={sc ? "#8ea8d6" : "#1f4fa3"} transform={sc ? `rotate(${rv[0]})` : undefined}>
                  {sc && <animateTransform attributeName="transform" type="rotate" values={rv.join(";")} keyTimes={rt.join(";")} dur={DUR} repeatCount="indefinite" />}
                  {/* Loose tiles look lighter (as in the game) until they connect; then everything turns gold. */}
                  <animate
                    attributeName="stroke"
                    values={`${sc ? "#8ea8d6" : "#1f4fa3"};${sc ? "#8ea8d6" : "#1f4fa3"};#1f4fa3;#1f4fa3;#d9a441;#d9a441;${sc ? "#8ea8d6" : "#1f4fa3"}`}
                    keyTimes={`0;${f(sc ? done : 0.01)};${f(sc ? done + 0.005 : 0.02)};${f(LAST + 0.04 + (x + y) * 0.01)};${f(LAST + 0.09 + (x + y) * 0.01)};0.95;1`}
                    dur={DUR}
                    repeatCount="indefinite"
                  />
                </path>
              </g>
            );
          }),
        )}
      </g>
    </svg>
  );
}
