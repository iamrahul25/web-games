/** Card scene for Loot Lasso: a rope draws a loop from the surface around two gems (past a rock), then cinches and lifts them. */
const DUR = "5s";
// the loop: from the anchor down the left, around both gems, back up the right
const LOOP = "M130 62 C112 70 70 82 66 112 C62 140 84 158 110 150 C128 144 124 124 138 122 C150 120 150 146 170 150 C196 154 204 118 190 96 C178 78 148 70 130 62";

function Gem({ x, y, c1, c2 }: { x: number; y: number; c1: string; c2: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points="0,-13 11,-6 11,6 0,13 -11,6 -11,-6" fill={c2} stroke="#2b1608" strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points="0,-6 5,-3 5,3 0,6 -5,3 -5,-3" fill={c1} />
      <path d="M-6 -4 L-2 -8" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.9} />
    </g>
  );
}

export default function LootLassoPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ll-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#62c8ff" />
          <stop offset="1" stopColor="#fff3d2" />
        </linearGradient>
        <linearGradient id="ll-dirt" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#b27c4a" />
          <stop offset="1" stopColor="#6e4424" />
        </linearGradient>
      </defs>
      <rect width="260" height="62" fill="url(#ll-sky)" />
      <path d="M0 62 Q40 36 80 54 T170 48 T260 50 V62 H0Z" fill="#f0d49a" />
      <rect y="58" width="260" height="142" fill="url(#ll-dirt)" />
      <rect y="56" width="260" height="7" fill="#f2d18a" />
      <rect y="63" width="260" height="3" fill="#b8843e" />
      {/* rock that stays behind */}
      <path d="M126 140 c-6 -10 4 -18 14 -16 c10 -2 16 8 12 16 c-4 8 -22 8 -26 0z" fill="#b6bcc6" stroke="#2b1608" strokeWidth={2} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -40;0 -40;0 0" keyTimes="0;0.55;0.75;0.95;1" dur={DUR} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="scale" values="1;1;0.8;0.8;1" keyTimes="0;0.55;0.75;0.95;1" dur={DUR} repeatCount="indefinite" additive="sum" />
          <Gem x={96} y={118} c1="#bdeeff" c2="#2f9cf0" />
          <Gem x={176} y={124} c1="#d6ffc4" c2="#34c74a" />
          <path d={LOOP} fill="none" stroke="#3a200e" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1">
            <animate attributeName="stroke-dashoffset" values="1;0;0;0;1" keyTimes="0;0.45;0.9;0.97;1" dur={DUR} repeatCount="indefinite" />
          </path>
          <path d={LOOP} fill="none" stroke="#c48c48" strokeWidth={3.6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1">
            <animate attributeName="stroke-dashoffset" values="1;0;0;0;1" keyTimes="0;0.45;0.9;0.97;1" dur={DUR} repeatCount="indefinite" />
          </path>
        </g>
      </g>
      {/* Rocco: a little raccoon head peeking over the surface */}
      <g transform="translate(130 44)">
        <path d="M-14 -6 L-10 -20 L-2 -12Z M14 -6 L10 -20 L2 -12Z" fill="#9da2ae" stroke="#2b1608" strokeWidth={2} strokeLinejoin="round" />
        <ellipse cx="0" cy="0" rx="16" ry="14" fill="#a9adb8" stroke="#2b1608" strokeWidth={2} />
        <path d="M-14 -1 Q0 -8 14 -1 Q8 5 0 3 Q-8 5 -14 -1Z" fill="#26222a" />
        <circle cx="-6" cy="-1" r="3" fill="#fff" /><circle cx="6" cy="-1" r="3" fill="#fff" />
        <circle cx="-5.5" cy="-1" r="1.6" fill="#1a1416" /><circle cx="6.5" cy="-1" r="1.6" fill="#1a1416" />
        <ellipse cx="0" cy="7" rx="7" ry="5" fill="#f4f0ea" /><ellipse cx="0" cy="5" rx="2.4" ry="1.8" fill="#1d1a20" />
        <path d="M-18 -12 Q0 -30 18 -12 Z" fill="#f2d18a" stroke="#2b1608" strokeWidth={2} />
      </g>
    </svg>
  );
}
