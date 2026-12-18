/** Card scene for Beasts vs Aliens: a hen and a porcupine hold a lane in front of the barn; quills fly at a purple alien shuffling in from the woods, which flashes when hit. */
const DUR = "3s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const INK = "#33211f";

function Hen({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <ellipse cx="0" cy="2" rx="15" ry="4" fill="rgba(30,60,20,.25)" stroke="none" />
      <path d="M-5 -6v6M5 -6v6" stroke="#f29a1c" strokeWidth="2.5" />
      <ellipse cx="-17" cy="-22" rx="5" ry="10" fill="#fffaf0" transform="rotate(-25 -17 -22)" />
      <ellipse cx="0" cy="-17" rx="16" ry="13" fill="#fff8ec" />
      <circle cx="9" cy="-40" r="4" fill="#e8452e" />
      <circle cx="8" cy="-31" r="9" fill="#fffaf0" />
      <path d="M16 -33l7 3-7 2z" fill="#ffb627" />
      <circle cx="10" cy="-33" r="2" fill={INK} stroke="none" />
    </g>
  );
}

function Porcupine({ x, y }: { x: number; y: number }) {
  const quills = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.95 + (i / 8) * 0.95);
    // rounded so the server and the browser print the same numbers
    const r1 = (v: number) => Math.round(v * 10) / 10;
    const bx = r1(Math.cos(a) * 14), by = r1(-16 + Math.sin(a) * 11), tx = r1(Math.cos(a) * 27), ty = r1(-16 + Math.sin(a) * 23);
    return <path key={i} d={`M${bx - 3} ${by}L${tx} ${ty}L${bx + 3} ${by}z`} fill="#4f3426" />;
  });
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${x - 3} ${y};${x} ${y};${x} ${y}`} keyTimes="0;0.05;0.15;1" dur="1s" repeatCount="indefinite" />
      <ellipse cx="0" cy="2" rx="18" ry="4" fill="rgba(30,60,20,.25)" stroke="none" />
      {quills}
      <ellipse cx="-1" cy="-15" rx="17" ry="13" fill="#a9714b" strokeWidth="2.5" />
      <ellipse cx="12" cy="-14" rx="9" ry="8" fill="#e9bd90" />
      <circle cx="20" cy="-15" r="3" fill={INK} stroke="none" />
      <circle cx="12" cy="-18" r="2" fill={INK} stroke="none" />
    </g>
  );
}

function Alien() {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;-14 0;0 0" keyTimes="0;0.5;1" {...loop} />
      <g transform="translate(206 150)" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <ellipse cx="0" cy="2" rx="24" ry="5" fill="rgba(30,60,20,.25)" stroke="none" />
        <ellipse cx="-8" cy="-7" rx="7" ry="8" fill="#5c2f8a" />
        <ellipse cx="8" cy="-7" rx="7" ry="8" fill="#5c2f8a" />
        <path d="M-1 -58q-2-12 6-18" fill="none" strokeWidth="3" />
        <circle cx="5" cy="-77" r="4" fill="#a8f04a" />
        <circle cx="0" cy="-34" r="23" fill="#9a62d6">
          <animate attributeName="fill" values="#9a62d6;#9a62d6;#f6eeff;#9a62d6;#9a62d6" keyTimes="0;0.44;0.47;0.52;1" {...loop} />
        </circle>
        <ellipse cx="-5" cy="-28" rx="12" ry="13" fill="#e0c4ff" stroke="none" />
        <circle cx="-7" cy="-44" r="8" fill="#fffdf3" />
        <circle cx="-10" cy="-43" r="4" fill="#a8e03a" />
        <circle cx="-10" cy="-43" r="1.6" fill={INK} stroke="none" />
        <path d="M-19 -50l16-5" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M-19 -24q8 5 16 0" fill="none" />
        <path d="M-15 -23l2 4 2-4M-8 -22l2 4 2-4" fill="#fff" strokeWidth="1.5" />
      </g>
    </g>
  );
}

export default function BeastsVsAliensPreview() {
  const lanes = [0, 1, 2];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="bva-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#58b4e6" />
          <stop offset="1" stopColor="#c4ebf7" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#bva-sky)" />
      <circle cx="214" cy="30" r="14" fill="#ffe27a" stroke={INK} strokeWidth="2.5" />
      <path d="M0 64q40-18 80-4t90-2 90 4v140H0z" fill="#a7dc7c" stroke="rgba(51,33,31,.35)" strokeWidth="2" />
      <rect y="70" width="260" height="130" fill="#6cb847" />
      {lanes.map((r) =>
        Array.from({ length: 6 }, (_, c) => (
          <rect key={`${r}-${c}`} x={44 + c * 30} y={78 + r * 38} width="30" height="38" fill={(r + c) % 2 ? "#7ccb4e" : "#8ad85a"} />
        )),
      )}
      <rect x="44" y="78" width="180" height="114" rx="6" fill="none" stroke={INK} strokeWidth="3" />
      {/* the barn */}
      <path d="M4 192V100l16-22 16 22v92z" fill="#d6452f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <rect x="10" y="150" width="20" height="42" fill="#b8341f" stroke="#fff3d6" strokeWidth="2.5" />
      {/* hay roller */}
      <circle cx="44" cy="178" r="8" fill="#e8c15a" stroke={INK} strokeWidth="2.5" />
      <Hen x={60} y={110} />
      <Hen x={60} y={186} />
      <Porcupine x={92} y={150} />
      <Porcupine x={92} y={112} />
      {/* quills flying at the alien */}
      {[0, 0.5].map((d) => (
        <g key={d}>
          <rect x="0" y="-2" width="16" height="4" rx="2" fill="#5a3a2a" stroke={INK} strokeWidth="1.5">
            <animateTransform attributeName="transform" type="translate" values="112 134;190 134" dur="1s" begin={`${d}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.9;1" dur="1s" begin={`${d}s`} repeatCount="indefinite" />
          </rect>
        </g>
      ))}
      <Alien />
      {/* woods on the right */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${236 + (i % 2) * 10} ${92 + i * 30}l12 24h-24z`} fill="#285f35" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
