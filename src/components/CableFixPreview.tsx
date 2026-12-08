/** Card scene for Cable Fix: two cut cable ends joined by coloured wires. */
const PINS_A: [number, number, string][] = [[62, 112, "#22c55e"], [86, 128, "#22c3ee"], [70, 146, "#ff3b3b"], [96, 152, "#2f6bff"]];
const PINS_B: [number, number, string][] = [[176, 54, "#2f6bff"], [200, 66, "#22c3ee"], [190, 92, "#22c55e"], [212, 40, "#ff3b3b"]];

function Wire({ d, c }: { d: string; c: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="rgba(15,20,35,.25)" strokeWidth="7" transform="translate(1 2)" />
      <path d={d} stroke="rgba(0,0,0,.35)" strokeWidth="7" />
      <path d={d} stroke={c} strokeWidth="4.8" />
      <path d={d} stroke="rgba(255,255,255,.55)" strokeWidth="1.4" transform="translate(-.6 -.8)" />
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
      <Wire c="#22c3ee" d="M86 128 C120 118 160 84 200 66" />
      <Wire c="#2f6bff" d="M96 152 C140 150 150 70 176 54" />
      <Wire c="#22c55e" d="M62 112 C70 70 120 40 150 40 C170 40 172 100 190 92" />
      <Wire c="#ff3b3b" d="M70 146 C80 190 220 180 240 120 C250 80 236 40 212 40" />
      <path d="M128 24l-8 14h7l-4 12 12-16h-7l5-10z" fill="#ffd640" stroke="#b47d0e" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}
