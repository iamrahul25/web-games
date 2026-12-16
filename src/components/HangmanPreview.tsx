/** Card scene for Hangman: a wrong letter draws the head, the right ones turn over, and the word is solved. Then it starts over. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const INK = "#2a2733";
const GONE = 0.94; // the page is wiped
/** The word, and when each letter turns over. */
const WORD: [string, number][] = [["P", 0.12], ["L", 0.4], ["A", 0.54], ["Y", 0.26]];
const SOLVED = 0.62;
/** The parts of the figure and when they are drawn: one mistake, then the friendly rest when the word is solved. */
const PARTS: [string, number][] = [
  ["M76 46a15 15 0 1 0 .01 0", 0.33],
  ["M76 76V108", SOLVED],
  ["M76 86L58 70", SOLVED + 0.03],
  ["M76 86L94 70", SOLVED + 0.03],
  ["M76 108L62 132", SOLVED + 0.06],
  ["M76 108L90 132", SOLVED + 0.06],
];
/** Off, on from `t` until the page is wiped. */
const from = (t: number, off: string, on: string, fade = 0.03) => ({ values: [off, off, on, on, off, off].join(";"), keyTimes: `0;${t};${+(t + fade).toFixed(3)};${GONE};${GONE + 0.012};1` });

export default function HangmanPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="hm-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.3" fill="#e0d6c3" />
        </pattern>
      </defs>
      <rect width="260" height="200" fill="#f6f1e7" />
      <rect width="260" height="200" fill="url(#hm-dots)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6">
        <path d="M22 140C50 136 92 137 116 140" stroke={INK} />
        <path d="M34 138V22M26 24H84M34 50L60 24" stroke="#a0703f" />
        <path d="M76 24V45" stroke="#a0703f" strokeWidth="4">
          <animate attributeName="opacity" {...from(SOLVED, "1", "0")} {...loop} />
        </path>
        <g stroke={INK} strokeWidth="5.5">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 4;0 -8;0 4;0 -8;0 4;0 0;0 0" keyTimes={`0;.7;.73;.77;.81;.85;.89;${GONE};1`} {...loop} />
          {PARTS.map(([d, t], i) => (
            <path key={i} d={d} pathLength="1" strokeDasharray="1" strokeDashoffset="1" opacity="0">
              <animate attributeName="stroke-dashoffset" {...from(t, "1", "0", 0.05)} {...loop} />
              <animate attributeName="opacity" {...from(t, "0", "1", 0.005)} {...loop} />
            </path>
          ))}
          <path d="M69 63q7 6 14 0" strokeWidth="3" opacity="0">
            <animate attributeName="opacity" {...from(0.38, "0", "1")} {...loop} />
          </path>
          <path d="M70.5 57v.1M81.5 57v.1" strokeWidth="4.5" opacity="0">
            <animate attributeName="opacity" {...from(0.38, "0", "1")} {...loop} />
          </path>
        </g>
      </g>
      {/* the wrong letter */}
      <g opacity="0">
        <animate attributeName="opacity" {...from(0.32, "0", "1")} {...loop} />
        <text x="178" y="72" textAnchor="middle" fontSize="44" fontWeight="700" fill="#e5484d" className="font-display">E</text>
        <path d="M158 62L198 52" stroke="#e5484d" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* the word */}
      {WORD.map(([letter, t], i) => (
        <g key={letter} transform={`translate(${32 + i * 51} 150)`}>
          <rect width="43" height="42" rx="10" fill="#e6dcc8" />
          <path d="M11 34H32" stroke="#a79d8d" strokeWidth="3" strokeLinecap="round" />
          <g opacity="0">
            <animate attributeName="opacity" {...from(t, "0", "1")} {...loop} />
            <rect y="3" width="43" height="42" rx="10" fill="#d9cfbd" />
            <rect width="43" height="42" rx="10" fill="#fffdf8">
              <animate attributeName="fill" {...from(SOLVED, "#fffdf8", "#c9f0dd")} {...loop} />
            </rect>
            <text x="21.5" y="32" textAnchor="middle" fontSize="30" fontWeight="700" fill={INK} className="font-display">
              {letter}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}
