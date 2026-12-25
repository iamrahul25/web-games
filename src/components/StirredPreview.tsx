/** Card scene for Stirred: a paddle draws yellow and blue paint into streaks until the tin holds the green of the target chip. */
const loop = { dur: "6s", repeatCount: "indefinite" } as const;

const YELLOW = "#ffc91f", BLUE = "#1d63c4", GREEN = "#2f8f4a";

export default function StirredPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="st-bg" cx="0.35" cy="0.2" r="1">
          <stop offset="0" stopColor="#e4e6e8" />
          <stop offset="1" stopColor="#aeb2b6" />
        </radialGradient>
        <linearGradient id="st-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7f8f9" />
          <stop offset="0.45" stopColor="#8b9095" />
          <stop offset="0.7" stopColor="#d5d8da" />
          <stop offset="1" stopColor="#6d7276" />
        </linearGradient>
        <clipPath id="st-paint">
          <circle cx="104" cy="104" r="68" />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#st-bg)" />
      <ellipse cx="116" cy="118" rx="86" ry="82" fill="#5d6266" opacity="0.3" />
      <circle cx="104" cy="104" r="82" fill="url(#st-rim)" />
      <circle cx="104" cy="104" r="74" fill="#767b80" />

      {/* the paint: streaks turn, and fade into the mixed color */}
      <g clipPath="url(#st-paint)">
        <circle cx="104" cy="104" r="68" fill={YELLOW} />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 104 104" to="720 104 104" {...loop} />
          <g fill="none" stroke={BLUE} strokeLinecap="round">
            <path d="M104 104c10 -14 34 -6 32 14c-2 26 -40 34 -58 12c-20 -26 -4 -64 30 -70c40 -6 70 24 68 58" strokeWidth="15" />
            <path d="M104 104c-10 12 -30 2 -26 -16c6 -24 42 -26 54 -2c14 28 -8 58 -38 58c-36 0 -60 -28 -56 -62" strokeWidth="8" />
          </g>
          <g fill="none" stroke={GREEN} strokeLinecap="round" strokeWidth="5" opacity="0.85">
            <path d="M104 104c10 -22 46 -14 44 16c-4 34 -52 42 -78 14c-24 -32 -4 -80 38 -86" />
          </g>
          <path d="M70 66q-16 14 -18 36M150 148q-14 12 -30 14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
        </g>
        <circle cx="104" cy="104" r="68" fill={GREEN} opacity="0">
          <animate attributeName="opacity" values="0;0.1;1;1;0" keyTimes="0;0.3;0.66;0.92;1" {...loop} />
        </circle>
        <path d="M58 70q14 -22 40 -26" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.5" />
      </g>

      {/* the paddle goes round */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;-24 24;-44 0;-24 -22;0 0" dur="2s" repeatCount="indefinite" />
        <path d="M128 106L228 6" stroke="#4d3720" strokeWidth="21" strokeLinecap="round" opacity="0.25" transform="translate(5 9)" />
        <path d="M128 104L228 4" stroke="#a87b45" strokeWidth="19" strokeLinecap="round" />
        <path d="M127 102L227 2" stroke="#e6bf88" strokeWidth="14" strokeLinecap="round" />
        <path d="M127 102l15 -15" stroke={BLUE} strokeWidth="14" strokeLinecap="round">
          <animate attributeName="stroke" values={`${BLUE};${BLUE};${GREEN};${GREEN};${BLUE}`} keyTimes="0;0.3;0.66;0.92;1" {...loop} />
        </path>
      </g>

      {/* the target chip */}
      <g transform="translate(196 118) rotate(5)">
        <rect x="3" y="5" width="52" height="70" rx="6" fill="#5d6266" opacity="0.35" />
        <rect width="52" height="70" rx="6" fill="#fff" />
        <path d="M0 6a6 6 0 0 1 6 -6h40a6 6 0 0 1 6 6v42h-52z" fill={GREEN} />
        <g fill="#d3d5d6">
          {[10, 26, 42].map((x) => (
            <path key={x} d={`M${x} 52c3 4 5 6 5 9a5 5 0 0 1 -10 0c0 -3 2 -5 5 -9z`} />
          ))}
        </g>
        <g fill={GREEN}>
          {[10, 26, 42].map((x, i) => (
            <path key={x} d={`M${x} 52c3 4 5 6 5 9a5 5 0 0 1 -10 0c0 -3 2 -5 5 -9z`} opacity="0">
              <animate attributeName="opacity" values="0;1;1;0" keyTimes={`0;${0.66 + i * 0.05};0.92;1`} calcMode="discrete" {...loop} />
            </path>
          ))}
        </g>
      </g>
    </svg>
  );
}
