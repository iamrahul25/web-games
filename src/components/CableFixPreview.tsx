/** Card scene for Cable Fix: two cut cable ends; the coloured wires join pin to pin one by one, then the power comes on. */
const PINS_A: [number, number, string][] = [[62, 112, "#22c55e"], [86, 128, "#22c3ee"], [70, 146, "#ff3b3b"], [96, 152, "#2f6bff"]];
const PINS_B: [number, number, string][] = [[176, 54, "#22c3ee"], [200, 66, "#2f6bff"], [212, 40, "#22c55e"], [190, 92, "#ff3b3b"]];

const DUR = "6s";
// Drawn in this order; none of them cross, as the game requires.
const WIRES: [string, string][] = [
  ["#22c3ee", "M86 128 C120 118 150 70 176 54"],
  ["#2f6bff", "M96 152 C140 150 170 84 200 66"],
  ["#22c55e", "M62 112 C70 70 120 26 160 24 C190 22 204 28 212 40"],
  ["#ff3b3b", "M70 146 C80 190 220 184 234 132 C240 108 212 98 190 92"],
];
const f = (n: number) => n.toFixed(3);

/** A wire that draws itself from pin to pin as wire `i` of the loop, then stays until the loop restarts. */
function Wire({ d, c, i }: { d: string; c: string; i: number }) {
  const t = 0.06 + i * 0.15;
  const draw = <animate attributeName="stroke-dashoffset" values="1;1;0;0;1;1" keyTimes={`0;${f(t)};${f(t + 0.13)};0.9;0.97;1`} dur={DUR} repeatCount="indefinite" />;
  const line = { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 };
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="rgba(15,20,35,.25)" strokeWidth="7" transform="translate(1 2)" {...line}>{draw}</path>
      <path d={d} stroke="rgba(0,0,0,.35)" strokeWidth="7" {...line}>{draw}</path>
      <path d={d} stroke={c} strokeWidth="4.8" {...line}>{draw}</path>
      <path d={d} stroke="rgba(255,255,255,.55)" strokeWidth="1.4" transform="translate(-.6 -.8)" {...line}>{draw}</path>
    </g>
  );
}

function End({ x, y, a, pins }: { x: number; y: number; a: number; pins: [number, number, string][] }) {
  return (
    <g>
      <rect x="0" y="-40" width="260" height="80" fill="url(#cf-tube)" transform={`translate(${x} ${y}) rotate(${a})`} />
      <circle cx={x} cy={y} r="40" fill="#8a929e" />
      <circle cx={x} cy={y} r="36" fill="url(#cf-core)" />
      {pins.map(([px, py, c]) => (
        <g key={px + "-" + py}>
          <circle cx={px} cy={py} r="7" fill={c} stroke="rgba(0,0,0,.45)" strokeWidth="1" />
          <circle cx={px} cy={py} r="3.6" fill="#f2c14e" />
        </g>
      ))}
    </g>
  );
}

export default function CableFixPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="cf-bg" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stopColor="#f4f6f9" /><stop offset="1" stopColor="#d6dce5" /></linearGradient>
        <linearGradient id="cf-tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07080b" /><stop offset=".3" stopColor="#59616e" /><stop offset=".45" stopColor="#2b3038" /><stop offset="1" stopColor="#050608" /></linearGradient>
        <radialGradient id="cf-core" cx=".4" cy=".35"><stop offset="0" stopColor="#3a404a" /><stop offset="1" stopColor="#0d0f13" /></radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#cf-bg)" />
      <End x={78} y={132} a={140} pins={PINS_A} />
      <End x={194} y={66} a={-40} pins={PINS_B} />
      {WIRES.map(([c, d], i) => (
        <Wire key={c} i={i} c={c} d={d} />
      ))}
      {/* A finger drags each wire from pin to pin. */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.66;0.7;1" dur={DUR} repeatCount="indefinite" />
        {WIRES.map(([, d], i) => {
          const t = 0.06 + i * 0.15;
          return (
            <g key={i} opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(t - 0.01)};${f(t)};${f(t + 0.13)};${f(t + 0.14)};1`} dur={DUR} repeatCount="indefinite" />
              <animateMotion path={d} keyPoints="0;0;1;1" keyTimes={`0;${f(t)};${f(t + 0.13)};1`} calcMode="linear" dur={DUR} repeatCount="indefinite" />
              <circle r="9" fill="#fff" opacity=".35" />
              <path d="M5 3l14 7.5-6.2 1.6L10 18.5z" transform="translate(-5 -3)" fill="#fff" stroke="#1d2230" strokeWidth="1.4" strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
      {/* Power on: once every wire is joined, a bolt pops and glows. */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.68;0.71;0.9;0.97;1" dur={DUR} repeatCount="indefinite" />
        <circle cx="117" cy="75" r="16" fill="#ffd640" opacity=".35">
          <animate attributeName="r" values="10;22;10" dur="0.9s" repeatCount="indefinite" />
        </circle>
        <path d="M120 62l-8 14h7l-4 12 12-16h-7l5-10z" fill="#ffd640" stroke="#b47d0e" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
