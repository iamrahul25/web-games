/** Card scene for Skyfin: the sky-fish swims on the spot while pairs of rock spires pass, one gap high and one low. The two pairs repeat, so the loop is seamless. */
const DUR = "5s";
const PITCH = 160, FISH = 84;
/** Where the gap of each pair is. */
const GAPS = [78, 122];
const HALF = 36, WIDE = 46;

function Spires({ x, gap }: { x: number; gap: number }) {
  const top = gap - HALF, bottom = gap + HALF;
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="5" y="-4" width={WIDE - 10} height={top} fill="url(#sf-rock)" />
      <rect y={top - 14} width={WIDE} height="14" rx="6" fill="#75609f" />
      <rect x="5" y={bottom + 8} width={WIDE - 10} height="200" fill="url(#sf-rock)" />
      <rect y={bottom} width={WIDE} height="15" rx="6" fill="#9886be" />
      <rect y={bottom - 1} width={WIDE} height="7" rx="3.5" fill="#88d270" />
      <path d={`M${WIDE / 2} ${bottom + 26}l5 7-5 8-5-8zM${WIDE / 2 - 6} ${top - 32}l4 6-4 7-4-7z`} fill="#6ef6e8" />
    </g>
  );
}

export default function SkyfinPreview() {
  // a pair reaches the fish a quarter and three quarters into the loop
  const start = FISH + PITCH / 2 - WIDE / 2;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sf-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#348ee4" />
          <stop offset="0.6" stopColor="#76c0f4" />
          <stop offset="1" stopColor="#d2eeff" />
        </linearGradient>
        <linearGradient id="sf-rock" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ccbee8" />
          <stop offset="0.35" stopColor="#9886be" />
          <stop offset="1" stopColor="#5c4c86" />
        </linearGradient>
        <radialGradient id="sf-fish" cx="0.35" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#a5ece4" />
          <stop offset="0.45" stopColor="#3ad0c4" />
          <stop offset="1" stopColor="#167a98" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#sf-sky)" />
      <circle cx="206" cy="38" r="17" fill="#fff6ce" />
      <g fill="#fff" opacity="0.6">
        <path d="M20 46a11 11 0 0 1 20-6 13 13 0 0 1 24 4 8 8 0 0 1 2 16H22a8 8 0 0 1-2-14z" />
        <path d="M150 92a8 8 0 0 1 15-4 10 10 0 0 1 18 3 6 6 0 0 1 1 12h-33a6 6 0 0 1-1-11z" />
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" from="0 0" to={`${-PITCH * 2} 0`} dur={DUR} repeatCount="indefinite" />
        {[-1, 0, 1, 2, 3].map((i) => (
          <Spires key={i} x={start + i * PITCH} gap={GAPS[Math.abs(i % 2)]} />
        ))}
      </g>
      {/* the fish: low gap behind it, high gap first */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`${FISH} 100;${FISH} 74;${FISH} 84;${FISH} 100;${FISH} 126;${FISH} 116;${FISH} 100`}
          keyTimes="0;.2;.3;.5;.7;.8;1"
          calcMode="spline"
          keySplines={Array.from({ length: 6 }, () => ".4 0 .6 1").join(";")}
          dur={DUR}
          repeatCount="indefinite"
        />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-16;-10;12;14;10;-8;-16" keyTimes="0;.2;.3;.5;.7;.8;1" dur={DUR} repeatCount="indefinite" />
          <path d="M-15 0C-24-13-33-18-37-15Q-30-2-34 0Q-30 2-37 15C-33 18-24 13-15 0Z" fill="#ffb74f">
            <animateTransform attributeName="transform" type="rotate" values="-12 -15 0;12 -15 0;-12 -15 0" dur=".5s" repeatCount="indefinite" />
          </path>
          <path d="M-12-13C-9-27 4-30 11-15Z" fill="#f29638" />
          <ellipse rx="23" ry="18" fill="url(#sf-fish)" />
          <ellipse cx="4" cy="10" rx="16" ry="7" fill="#e4fff6" />
          <circle cx="10" cy="-5" r="7.5" fill="#fff" />
          <circle cx="12" cy="-4.5" r="4.4" fill="#1a2348" />
          <circle cx="10.6" cy="-7" r="1.7" fill="#fff" />
          <path d="M-1 4C-6-6-20-6-22 2C-18 10-6 11-1 4Z" fill="#ffd36a" stroke="#d98c2e" strokeWidth="1.5">
            <animateTransform attributeName="transform" type="rotate" values="-30 -1 4;30 -1 4;-30 -1 4" dur=".5s" repeatCount="indefinite" />
          </path>
        </g>
      </g>
      <path d="M0 186a15 15 0 0 1 28-5 18 18 0 0 1 34-2 16 16 0 0 1 30 1 19 19 0 0 1 36-2 16 16 0 0 1 30 2 18 18 0 0 1 35-1 16 16 0 0 1 30 1 17 17 0 0 1 37 6v15H0z" fill="#fafcff" />
    </svg>
  );
}
