/** Card scene for Buzz Off: a hamster sits under a drawn shield while bees from the hive bounce off it. */
const DUR = "5s";

function Bee({ path, begin }: { path: string; begin: string }) {
  return (
    <g>
      <g>
        <ellipse cx={-1} cy={-5} rx={3.6} ry={2.4} fill="#fff" opacity={0.85}>
          <animate attributeName="ry" values="2.6;0.8;2.6" dur="0.08s" repeatCount="indefinite" />
        </ellipse>
        <path d="M-6 -1 L-9.5 0.6 L-6 1.8z" fill="#241708" />
        <ellipse cx={0} cy={0.5} rx={6.4} ry={4.8} fill="#ffcd2e" stroke="#241708" strokeWidth={1.2} />
        <rect x={-3.4} y={-3.6} width={2} height={8.2} fill="#241708" />
        <rect x={0.2} y={-4.2} width={2} height={9.4} fill="#241708" />
        <circle cx={5.4} cy={0} r={3.4} fill="#241708" />
        <circle cx={6.4} cy={-0.7} r={1.2} fill="#fff" />
      </g>
      <animateMotion dur={DUR} begin={begin} repeatCount="indefinite" rotate="auto" path={path} />
    </g>
  );
}

export default function BuzzOffPreview() {
  // Bees leave the hive, dive at the hamster, bounce off the shield and circle back.
  const paths = [
    "M58 60 C 80 80, 96 96, 100 108 C 92 104, 84 100, 82 90 C 80 76, 66 68, 58 60",
    "M58 60 C 100 50, 140 70, 140 100 C 134 92, 124 88, 120 80 C 112 64, 80 58, 58 60",
    "M58 60 C 70 90, 80 120, 86 134 C 80 132, 70 126, 70 112 C 68 92, 60 76, 58 60",
    "M58 60 C 130 30, 200 70, 184 110 C 190 100, 200 98, 206 104 C 214 112, 200 90, 160 70 C 120 50, 80 56, 58 60",
  ];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="bo-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6cc4ff" />
          <stop offset="1" stopColor="#e8f8ff" />
        </linearGradient>
        <linearGradient id="bo-dirt" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#b0703f" />
          <stop offset="1" stopColor="#7d4a28" />
        </linearGradient>
        <linearGradient id="bo-hive" x1="0" x2="1">
          <stop offset="0" stopColor="#d98a14" />
          <stop offset="0.4" stopColor="#ffd25a" />
          <stop offset="1" stopColor="#c97a10" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#bo-sky)" />
      <circle cx="214" cy="40" r="16" fill="#fff3b0" />
      <path d="M0 140 q40 -26 90 -12 t100 -4 t70 6 V200 H0z" fill="#9fd69a" />
      {/* ground */}
      <rect x="0" y="160" width="260" height="40" fill="url(#bo-dirt)" />
      <path d="M0 158 H260 V168 H0z" fill="#6fc94a" stroke="#2f6b1f" strokeWidth="2" />
      {/* branch and hive */}
      <path d="M0 26 Q30 34 66 30" stroke="#4a2a14" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M0 26 Q30 34 66 30" stroke="#8a5a30" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d="M58 30 V38" stroke="#4a2a14" strokeWidth="3" />
      <g transform="translate(58 52)">
        {[[12, 15], [5, 19], [-2, 18], [-9, 15], [-15, 9]].map(([y, w]) => (
          <ellipse key={y} cx={0} cy={y} rx={w} ry={5.5} fill="url(#bo-hive)" stroke="#7a4a0c" strokeWidth={1.5} />
        ))}
        <ellipse cx={0} cy={9} rx={5} ry={3.6} fill="#3a1f06" />
        <animateTransform attributeName="transform" type="rotate" values="-3 0 -22;3 0 -22;-3 0 -22" dur="1.6s" repeatCount="indefinite" additive="sum" />
      </g>
      {/* the hamster */}
      <g transform="translate(140 141)">
        <ellipse cx={-10} cy={-15} rx={6} ry={6} fill="#d9782f" stroke="#5e3213" strokeWidth={1.5} />
        <ellipse cx={10} cy={-15} rx={6} ry={6} fill="#d9782f" stroke="#5e3213" strokeWidth={1.5} />
        <ellipse cx={-10} cy={-14.5} rx={3.3} ry={3.2} fill="#ff9fb1" />
        <ellipse cx={10} cy={-14.5} rx={3.3} ry={3.2} fill="#ff9fb1" />
        <ellipse cx={0} cy={0} rx={19.5} ry={19} fill="#f6a356" stroke="#5e3213" strokeWidth={1.8} />
        <ellipse cx={0} cy={6} rx={14} ry={12} fill="#fff4e3" />
        <ellipse cx={-11.5} cy={4} rx={4.4} ry={3.2} fill="#ff788c" opacity={0.55} />
        <ellipse cx={11.5} cy={4} rx={4.4} ry={3.2} fill="#ff788c" opacity={0.55} />
        <ellipse cx={-7} cy={-1.5} rx={3.6} ry={4.1} fill="#2a1608" />
        <ellipse cx={7} cy={-1.5} rx={3.6} ry={4.1} fill="#2a1608" />
        <circle cx={-8} cy={-3} r={1.4} fill="#fff" />
        <circle cx={6} cy={-3} r={1.4} fill="#fff" />
        <path d="M-2.2 3 H2.2 L0 5.2z" fill="#ff7f98" />
        <ellipse cx={0} cy={9} rx={2.4} ry={2.8} fill="#7a2a20" />
        <path d="M17 -15 q4 6 0 8 q-4 -2 0 -8z" fill="#8fd3ff" stroke="#2c7fb8" strokeWidth={0.9}>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 4;0 0" dur="1s" repeatCount="indefinite" />
        </path>
      </g>
      {/* the drawn shield */}
      <path d="M94 156 C 94 96, 186 96, 186 156" fill="none" stroke="#1f1d33" strokeWidth="11" strokeLinecap="round" />
      <path d="M94 156 C 94 96, 186 96, 186 156" fill="none" stroke="#47437a" strokeWidth="5.5" strokeLinecap="round" />
      {paths.map((p, i) => (
        <Bee key={i} path={p} begin={`${-i * 1.2}s`} />
      ))}
    </svg>
  );
}
