/** Card scene for Stack Tower: a slab glides in over an isometric tower, lands perfectly with a ripple, and the tower
    sinks one floor. The slab colours come from a gradient fixed to the card, so after the sink every slab sits where
    the one above it started and the loop is seamless. */
const DUR = "2.8s";
const CX = 130;
const CY = 128; // where the top of floor 0 sits
const S = 34; // half the slab's footprint
const T = 12; // slab thickness on screen

// isometric projection: x and z on the ground, y up
const p = (x: number, z: number, y: number) => `${(CX + (x - z) * 0.866).toFixed(1)},${(CY + (x + z) * 0.5 - y).toFixed(1)}`;

function Slab({ level }: { level: number }) {
  const lo = level * T - T, hi = level * T;
  return (
    <g>
      <polygon points={`${p(S, -S, hi)} ${p(S, S, hi)} ${p(S, S, lo)} ${p(S, -S, lo)}`} fill="url(#st-right)" />
      <polygon points={`${p(-S, S, hi)} ${p(S, S, hi)} ${p(S, S, lo)} ${p(-S, S, lo)}`} fill="url(#st-left)" />
      <polyline points={`${p(-S, S, lo)} ${p(S, S, lo)} ${p(S, -S, lo)}`} fill="none" stroke="#1b2147" strokeOpacity="0.28" strokeWidth="1.2" />
      <polygon points={`${p(-S, -S, hi)} ${p(S, -S, hi)} ${p(S, S, hi)} ${p(-S, S, hi)}`} fill="url(#st-top)" />
      <polyline points={`${p(-S, S, hi)} ${p(S, S, hi)} ${p(S, -S, hi)}`} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.2" />
    </g>
  );
}

const STACK = [-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3];

export default function StackTowerPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="st-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5fb4ff" />
          <stop offset="1" stopColor="#ffd8e4" />
        </linearGradient>
        <linearGradient id="st-left" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="20" y2="200">
          <stop offset="0" stopColor="#ffb86b" />
          <stop offset="0.4" stopColor="#ff8fa3" />
          <stop offset="0.75" stopColor="#b79cff" />
          <stop offset="1" stopColor="#7cc8ff" />
        </linearGradient>
        <linearGradient id="st-right" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="20" y2="200">
          <stop offset="0" stopColor="#e89650" />
          <stop offset="0.4" stopColor="#e2708a" />
          <stop offset="0.75" stopColor="#957be0" />
          <stop offset="1" stopColor="#5aa6e0" />
        </linearGradient>
        <linearGradient id="st-top" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="20" y2="200">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="0.4" stopColor="#ffb3c0" />
          <stop offset="1" stopColor="#cdb9ff" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#st-sky)" />
      <g fill="#ffffff" opacity="0.75">
        <ellipse cx="38" cy="44" rx="24" ry="8" />
        <ellipse cx="54" cy="38" rx="14" ry="9" />
        <ellipse cx="216" cy="70" rx="22" ry="7" />
        <ellipse cx="204" cy="64" rx="12" ry="8" />
      </g>
      {/* the tower sinks one floor after each landing */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 12" keyTimes="0;0.6;1" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.3 1" dur={DUR} repeatCount="indefinite" />
        {STACK.map((l) => <Slab key={l} level={l} />)}
        {/* the moving slab glides in from the left and lands on floor 4 */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="-78 -45;0 0;0 0" keyTimes="0;0.42;1" calcMode="spline" keySplines="0.3 0.1 0.6 1;0 0 1 1" dur={DUR} repeatCount="indefinite" />
          <Slab level={4} />
        </g>
        {/* perfect ripple */}
        <polygon points={`${p(-S, -S, 4 * T)} ${p(S, -S, 4 * T)} ${p(S, S, 4 * T)} ${p(-S, S, 4 * T)}`} fill="none" stroke="#ffffff" strokeWidth="3" style={{ transformOrigin: `${CX}px ${CY - 4 * T}px` }}>
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.42;0.45;0.75;1" dur={DUR} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="scale" values="1;1;1;1.45;1.45" keyTimes="0;0.42;0.45;0.75;1" dur={DUR} repeatCount="indefinite" />
        </polygon>
      </g>
      <text x="130" y="30" textAnchor="middle" fontSize="15" fontWeight="900" fill="#ffffff" fontFamily="sans-serif">
        PERFECT ×3
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.42;0.48;0.8;1" dur={DUR} repeatCount="indefinite" />
      </text>
    </svg>
  );
}
