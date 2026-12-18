/** Card scene for Snakes & Ladders: a checkered board with a ladder and a snake, a token climbing up and sliding down, and a die. Everything loops. */
const DUR = "4s";

export default function SnakesAndLaddersPreview() {
  const cells = [];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 7; c++) cells.push(<rect key={`${r}-${c}`} x={25 + c * 30} y={25 + r * 30} width="30" height="30" fill={(r + c) % 2 ? "#dcefc4" : "#fff6dc"} />);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#2b6b45" />
      <rect x="21" y="21" width="218" height="158" rx="10" fill="#1f4f33" />
      <g clipPath="url(#sl-clip)">{cells}</g>
      <defs>
        <clipPath id="sl-clip">
          <rect x="25" y="25" width="210" height="150" rx="7" />
        </clipPath>
      </defs>
      <rect x="25" y="25" width="30" height="30" fill="#ffd65a" />
      <path d="M40 30l3 6 6 .8-4.5 4.2 1 6.5-5.5-3-5.5 3 1-6.5-4.5-4.2 6-.8z" fill="#fff6c9" stroke="#c78a00" strokeWidth="1" />
      {/* the ladder */}
      <g strokeLinecap="round">
        <path d="M66 164L118 58M84 170L136 64" stroke="#6b3f15" strokeWidth="7" />
        <path d="M66 164L118 58M84 170L136 64" stroke="#b87633" strokeWidth="4" />
        {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t) => (
          <path key={t} d={`M${66 + 52 * t} ${164 - 106 * t}L${84 + 52 * t} ${170 - 106 * t}`} stroke="#d9a160" strokeWidth="3.5" />
        ))}
      </g>
      {/* the snake */}
      <g fill="none" strokeLinecap="round">
        <path d="M200 52c-30 10 10 40-20 55s5 40-25 55" stroke="#2f6e1f" strokeWidth="17" />
        <path d="M200 52c-30 10 10 40-20 55s5 40-25 55" stroke="#6cc24a" strokeWidth="12" />
        <path d="M200 52c-30 10 10 40-20 55s5 40-25 55" stroke="#d8f5a2" strokeWidth="3" strokeDasharray="1 11" />
      </g>
      <g transform="translate(200 50) rotate(-20)">
        <path d="M15 0h8l3-3M23 0l3 3" stroke="#e2283e" strokeWidth="2" fill="none" strokeLinecap="round" />
        <ellipse cx="3" rx="14" ry="11" fill="#6cc24a" stroke="#2f6e1f" strokeWidth="2.5" />
        <circle cx="7" cy="-5" r="3.5" fill="#fff" />
        <circle cx="7" cy="5" r="3.5" fill="#fff" />
        <circle cx="8.5" cy="-5" r="1.8" fill="#1d1d24" />
        <circle cx="8.5" cy="5" r="1.8" fill="#1d1d24" />
      </g>
      {/* a token: hops in, climbs the ladder, hops over to the snake and slides down it */}
      <g>
        <animateMotion
          dur={DUR}
          repeatCount="indefinite"
          keyPoints="0;0.18;0.42;0.55;0.62;1"
          keyTimes="0;0.15;0.4;0.55;0.62;1"
          calcMode="linear"
          path="M40 160L75 160L127 60L170 60L200 52C170 62 210 92 180 107S185 147 155 162"
        />
        <ellipse cx="1" cy="5" rx="9" ry="4" fill="#000" opacity="0.25" />
        <circle r="10" fill="#fff" />
        <circle r="8" fill="#ee4157" stroke="#a91a33" strokeWidth="1.5" />
        <ellipse cx="-3" cy="-3" rx="3" ry="2" fill="#fff" opacity="0.5" />
      </g>
      {/* the die */}
      <g transform="translate(214 160)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;-14;10;0;0" keyTimes="0;0.05;0.1;0.15;1" dur={DUR} repeatCount="indefinite" />
          <rect x="-15" y="-15" width="30" height="30" rx="7" fill="#fff" stroke="#1d2030" strokeWidth="2.5" />
          <circle cx="-6" cy="-6" r="2.8" fill="#1d2030" />
          <circle r="2.8" fill="#1d2030" />
          <circle cx="6" cy="6" r="2.8" fill="#1d2030" />
        </g>
      </g>
    </svg>
  );
}
