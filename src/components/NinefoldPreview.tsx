/** Card scene for Ninefold: one box of the grid, where the missing numbers drop in and a wave of light runs through when it is full. */
const DUR = "5.5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const S = 52;
const GONE = 0.94;
const BOX = [4, 9, 2, 3, 5, 7, 8, 1, 6];
/** The numbers the player places (by cell), and when. */
const PLACED: Record<number, number> = { 5: 0.14, 0: 0.32, 7: 0.5 };
const FULL = 0.56;
const t = (n: number) => +n.toFixed(3);

export default function NinefoldPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="nf-bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffb85c" />
          <stop offset="0.5" stopColor="#ff7a6b" />
          <stop offset="1" stopColor="#7b4ff0" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#nf-bg)" />
      <g fill="#fff" fontWeight="700" opacity="0.28" className="font-display">
        <text x="14" y="62" fontSize="52" transform="rotate(-14 14 62)">7</text>
        <text x="220" y="70" fontSize="44" transform="rotate(12 220 70)">3</text>
        <text x="20" y="176" fontSize="40" transform="rotate(10 20 176)">5</text>
        <text x="218" y="182" fontSize="58" transform="rotate(-10 218 182)">8</text>
      </g>
      <g transform="translate(130 100) rotate(-4)">
        <rect x="-84" y="-78" width="168" height="168" rx="20" fill="#3a1440" opacity="0.28" />
        <rect x="-84" y="-84" width="168" height="168" rx="20" fill="#fff" />
        <g transform="translate(-78 -78)">
          {BOX.map((n, i) => {
            const x = i % 3, y = Math.floor(i / 3), at = PLACED[i], wave = FULL + 0.03 * (Math.abs(x - 1) + Math.abs(y - 2));
            return (
              <g key={n} transform={`translate(${(x + 0.5) * S} ${(y + 0.5) * S})`}>
                <rect x="-24" y="-24" width="48" height="48" rx="10" fill="#ffb347" opacity="0">
                  <animate attributeName="opacity" values="0;0;.85;0;0" keyTimes={`0;${t(wave)};${t(wave + 0.04)};${t(wave + 0.14)};1`} {...loop} />
                </rect>
                {at ? (
                  <>
                    <rect x="-23" y="-23" width="46" height="46" rx="10" fill="#ffe4da" stroke="#ff5a3c" strokeWidth="3" opacity="0">
                      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${t(at - 0.11)};${t(at - 0.1)};${t(at + 0.03)};${t(at + 0.05)};1`} {...loop} />
                    </rect>
                    <g>
                      <animateTransform attributeName="transform" type="scale" values="0;0;1.25;1;1;0;0" keyTimes={`0;${at};${t(at + 0.03)};${t(at + 0.05)};${GONE};${GONE + 0.02};1`} {...loop} />
                      <text y="12" textAnchor="middle" fontSize="34" fontWeight="600" fill="#e0482c" className="font-display">{n}</text>
                    </g>
                  </>
                ) : (
                  <text y="12" textAnchor="middle" fontSize="34" fontWeight="600" fill="#1d1a2e" className="font-display">{n}</text>
                )}
              </g>
            );
          })}
          <path d={`M${S} 4V${S * 3 - 4}M${S * 2} 4V${S * 3 - 4}M4 ${S}H${S * 3 - 4}M4 ${S * 2}H${S * 3 - 4}`} stroke="#d9d4e6" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
