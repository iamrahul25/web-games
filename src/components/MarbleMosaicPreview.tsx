/** Card scene for Marble Mosaic: the marble rolls round a small board from wall to wall and paints every tile. Then the board is wiped. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const S = 46, X = 38, Y = 31;
const GONE = 0.94;
/** The tiles in the order the marble reaches them, as [column, row]. */
const PATH: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [2, 2], [1, 2], [0, 2], [0, 1]];
const INK = ["#ff2e63", "#ff4a56", "#ff6648", "#ff8238", "#ff9a3a", "#ffc93c", "#ffb13b", "#ff8c39", "#ff6b45", "#ff4c55"];
/** When each roll starts, how long it takes, and the tile it ends on. */
const ROLLS = [{ at: 0.08, to: 3 }, { at: 0.28, to: 5 }, { at: 0.44, to: 8 }, { at: 0.64, to: 9 }];
const STEP = 0.04;
const t = (n: number) => +n.toFixed(3);
const centre = ([c, r]: [number, number]) => `${X + (c + 0.5) * S} ${Y + (r + 0.5) * S}`;

/** When the marble is over each tile. */
const reached = PATH.map((_, i) => {
  const k = ROLLS.findIndex((r) => i <= r.to);
  const start = k ? ROLLS[k - 1].to : 0;
  return i === 0 ? 0 : ROLLS[k].at + (i - start) * STEP;
});
const stops: [number, string][] = [[0, centre(PATH[0])]];
ROLLS.forEach((r, k) => {
  const start = k ? ROLLS[k - 1].to : 0;
  stops.push([r.at, centre(PATH[start])], [r.at + (r.to - start) * STEP, centre(PATH[r.to])]);
});
stops.push([GONE, centre(PATH[9])], [GONE + 0.02, centre(PATH[0])], [1, centre(PATH[0])]);

export default function MarbleMosaicPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="mm-glass" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.55" stopColor="#f2f7ff" />
          <stop offset="1" stopColor="#9fb6d6" />
        </radialGradient>
        <clipPath id="mm-ball">
          <circle r="18" />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="#ff9e7a" />
      <circle cx="20" cy="210" r="90" fill="#ff8664" />
      <circle cx="248" cy="0" r="62" fill="#ff8664" />
      {/* the board: a ring of tiles round a wall */}
      <path d={`M${X + 12} ${Y - 5}H${X + S * 4 - 12}a17 17 0 0 1 17 17V${Y + S * 3 - 5}a17 17 0 0 1-17 17H${X + 12}a17 17 0 0 1-17-17V${Y + 12}a17 17 0 0 1 17-17z`} fill="#e0715a" />
      <rect x={X - 5} y={Y - 5} width={S * 4 + 10} height={S * 3 + 10} rx="17" fill="#ffe7da" />
      <rect x={X + S + 4} y={Y + S + 4} width={S * 2 - 8} height={S - 8} rx="10" fill="#e0715a" />
      <rect x={X + S + 4} y={Y + S + 11} width={S * 2 - 8} height={S - 15} rx="9" fill="#ff9e7a" />
      {PATH.map(([c, r], i) => (
        <g key={i} transform={`translate(${X + c * S + 3.5} ${Y + r * S + 3.5})`}>
          <rect y="3" width="39" height="36" rx="9" fill="#f3d7c8" />
          <rect width="39" height="36" rx="9" fill="#fffaf6" />
          <g opacity={i ? 0 : 1}>
            {i > 0 && <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${t(reached[i] - 0.015)};${t(reached[i])};${GONE};${GONE + 0.02};1`} {...loop} />}
            <rect width="39" height="36" rx="9" fill={INK[i]} />
            <rect x="6" y="4" width="27" height="5" rx="2.5" fill="#fff" opacity="0.35" />
          </g>
        </g>
      ))}
      <g>
        <animateTransform attributeName="transform" type="translate" values={stops.map((s) => s[1]).join(";")} keyTimes={stops.map((s) => t(s[0])).join(";")} {...loop} />
        <ellipse cx="4" cy="14" rx="16" ry="7" opacity="0.22" />
        <circle r="18" fill="url(#mm-glass)" />
        <g clipPath="url(#mm-ball)" fill="none" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0;0;250;250;400;400;640;640;720;720" keyTimes="0;.08;.2;.28;.36;.44;.56;.64;.68;1" {...loop} />
          <path d="M-18 5C-8-8 4 13 18-4" stroke="#ff3d6e" strokeWidth="5" />
          <path d="M-15-8C-6 1 4-17 17 10" stroke="#ffb703" strokeWidth="4" />
          <path d="M-8 18C-4 8 8 8 10-18" stroke="#2ec4b6" strokeWidth="3" />
        </g>
        <circle r="18" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
        <ellipse cx="-7" cy="-9" rx="5.5" ry="3.3" fill="#fff" opacity="0.9" transform="rotate(-30 -7 -9)" />
      </g>
    </svg>
  );
}
