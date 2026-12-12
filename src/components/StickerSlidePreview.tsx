/** Card scene for Sticker Slide: a shuffled tile slides home, the bear sticker completes and gets a shine. */
const C = 46, G = 2, X0 = 61, Y0 = 22, DUR = "4.2s";
const PIC = (
  <>
    <rect width={C * 3} height={C * 3} fill="url(#ss-bg)" />
    <circle cx="20" cy="22" r="5" fill="#fff" opacity="0.5" />
    <circle cx="118" cy="30" r="4" fill="#fff" opacity="0.5" />
    <circle cx="112" cy="118" r="5" fill="#fff" opacity="0.5" />
    <image href="/sticker-slide/art/00.webp" x="9" y="9" width="120" height="120" />
  </>
);
// [home row, home col, start row, start col]
const TILES: [number, number, number, number][] = [
  [0, 0, 0, 0], [0, 1, 0, 1], [0, 2, 0, 2], [1, 0, 1, 0], [1, 1, 1, 1], [1, 2, 2, 2], [2, 0, 2, 0], [2, 1, 2, 1],
];

export default function StickerSlidePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ss-stage" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0dc" />
          <stop offset="1" stopColor="#f7a97c" />
        </linearGradient>
        <linearGradient id="ss-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e4f5ff" />
          <stop offset="1" stopColor="#b6e3fb" />
        </linearGradient>
        <linearGradient id="ss-shine" x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="ss-clip"><rect x={X0} y={Y0} width={C * 3} height={C * 3} rx="10" /></clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#ss-stage)" />
      <rect x={X0 - 8} y={Y0 - 8} width={C * 3 + 16} height={C * 3 + 16} rx="16" fill="#fff8f0" />
      {/* empty slots */}
      {[[1, 2], [2, 2]].map(([r, c]) => (
        <g key={`${r}${c}`}>
          <rect x={X0 + c * C + G} y={Y0 + r * C + G} width={C - G * 2} height={C - G * 2} rx="7" fill="#f3c9a6" />
          <text x={X0 + c * C + C / 2} y={Y0 + r * C + C / 2 + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill="#c8875a" fontFamily="Fredoka, sans-serif">{r * 3 + c + 1}</text>
        </g>
      ))}
      {TILES.map(([hr, hc, sr, sc]) => {
        const moving = sr !== hr || sc !== hc;
        const y0 = Y0 + sr * C + G, y1 = Y0 + hr * C + G;
        return (
          <g key={`${hr}${hc}`}>
            <svg x={X0 + sc * C + G} y={y0} width={C - G * 2} height={C - G * 2} viewBox={`${hc * C + G} ${hr * C + G} ${C - G * 2} ${C - G * 2}`}>
              {moving && <animate attributeName="y" values={`${y0};${y0};${y1};${y1}`} keyTimes="0;0.18;0.27;1" dur={DUR} repeatCount="indefinite" />}
              {PIC}
            </svg>
            <rect x={X0 + sc * C + G} y={y0} width={C - G * 2} height={C - G * 2} rx="7" fill="none" stroke="#fff" strokeWidth="1.5">
              {moving && <animate attributeName="y" values={`${y0};${y0};${y1};${y1}`} keyTimes="0;0.18;0.27;1" dur={DUR} repeatCount="indefinite" />}
            </rect>
            <text x={X0 + sc * C + G + 5} y={y0 + 14} fontSize="13" fontWeight="700" fill="#fff" stroke="#5a2d12" strokeWidth="3" paintOrder="stroke" fontFamily="Fredoka, sans-serif">
              {hr * 3 + hc + 1}
              {moving && <animate attributeName="y" values={`${y0 + 14};${y0 + 14};${y1 + 14};${y1 + 14}`} keyTimes="0;0.18;0.27;1" dur={DUR} repeatCount="indefinite" />}
            </text>
          </g>
        );
      })}
      {/* the finished sticker */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.36;0.44;0.94;1" dur={DUR} repeatCount="indefinite" />
        <rect x={X0 - 3} y={Y0 - 3} width={C * 3 + 6} height={C * 3 + 6} rx="12" fill="#fff" />
        <svg x={X0} y={Y0} width={C * 3} height={C * 3} viewBox={`0 0 ${C * 3} ${C * 3}`}>{PIC}</svg>
        <g clipPath="url(#ss-clip)">
          <rect x={X0 - 140} y={Y0} width="140" height={C * 3} fill="url(#ss-shine)">
            <animate attributeName="x" values={`${X0 - 140};${X0 - 140};${X0 + C * 3}`} keyTimes="0;0.5;0.7" dur={DUR} repeatCount="indefinite" />
          </rect>
        </g>
        {[[40, 40, "#ff5fa2"], [220, 50, "#ffc93c"], [30, 150, "#39d0a0"], [228, 150, "#5aa9ff"], [130, 12, "#a77bff"]].map(([x, y, c], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="5" fill={c as string}>
            <animate attributeName="r" values="0;0;6;3" keyTimes="0;0.4;0.5;1" dur={DUR} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </svg>
  );
}
