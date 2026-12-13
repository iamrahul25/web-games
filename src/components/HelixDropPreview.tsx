/** Card scene for Helix Drop: a ball bounces on a turning tower floor, drops through the gap as it comes round, and the
    tower scrolls up to the next floor. The floors share one turning pattern, so the loop is seamless. */
const DUR = "3.2s";
const C = 363; // ellipse circumference (rx 78, ry 24), roughly
// drawn bottom-up so each floor's front edge covers the floor below
const FLOORS = [240, 190, 140, 90, 40];

function Floor({ y }: { y: number }) {
  const turn = <animate attributeName="stroke-dashoffset" values={`0;${-C}`} dur={DUR} repeatCount="indefinite" />;
  return (
    <g>
      {/* side, then top, then the red slab riding on top */}
      <ellipse cx="130" cy={y + 7} rx="78" ry="24" fill="none" stroke="#c99a12" strokeWidth="22" strokeDasharray={`302 ${C - 302}`}>{turn}</ellipse>
      <ellipse cx="130" cy={y} rx="78" ry="24" fill="none" stroke="#ffd23f" strokeWidth="22" strokeDasharray={`302 ${C - 302}`}>{turn}</ellipse>
      <ellipse cx="130" cy={y} rx="78" ry="24" fill="none" stroke="#ff2d55" strokeWidth="22.5" strokeDasharray={`0 224 45 ${C - 269}`}>{turn}</ellipse>
    </g>
  );
}

export default function HelixDropPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hd-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8b7bff" />
          <stop offset="1" stopColor="#2b1d63" />
        </linearGradient>
        <linearGradient id="hd-pole" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d9d2ff" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#bdb2f5" />
        </linearGradient>
        <radialGradient id="hd-ball" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffd0d5" />
          <stop offset="0.4" stopColor="#ff4757" />
          <stop offset="1" stopColor="#c81e33" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#hd-bg)" />
      <g fill="#ffffff" opacity="0.5">
        <circle cx="34" cy="30" r="1.6" /><circle cx="220" cy="46" r="1.2" /><circle cx="48" cy="150" r="1.3" /><circle cx="226" cy="168" r="1.6" /><circle cx="200" cy="18" r="1" />
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -50" keyTimes="0;0.55;1" calcMode="spline" keySplines="0 0 1 1;0.3 0 0.4 1" dur={DUR} repeatCount="indefinite" />
        <rect x="112" y="-10" width="36" height="290" fill="url(#hd-pole)" />
        {FLOORS.map((y) => <Floor key={y} y={y} />)}
      </g>
      {/* ball: two bounces, then down through the gap */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="130 52;130 22;130 52;130 22;130 49;130 68;130 58;130 52"
          keyTimes="0;0.15;0.3;0.45;0.6;0.75;0.9;1"
          calcMode="spline"
          keySplines="0.2 0.6 0.4 1;0.6 0 0.8 0.4;0.2 0.6 0.4 1;0.6 0 0.8 0.4;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
          dur={DUR}
          repeatCount="indefinite"
        />
        <ellipse cx="0" cy="0" rx="10" ry="10" fill="url(#hd-ball)">
          <animate attributeName="ry" values="8;10;10;8;10;10;8" keyTimes="0;0.04;0.27;0.3;0.34;0.95;1" dur={DUR} repeatCount="indefinite" />
          <animate attributeName="cy" values="2;0;0;2;0;0;2" keyTimes="0;0.04;0.27;0.3;0.34;0.95;1" dur={DUR} repeatCount="indefinite" />
        </ellipse>
      </g>
      <text x="130" y="188" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffd23f" opacity="0.9" fontFamily="sans-serif">+3</text>
    </svg>
  );
}
