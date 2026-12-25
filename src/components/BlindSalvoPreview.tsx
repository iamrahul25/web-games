/** Card scene for Blind Salvo: shells drop on a hidden sea, a miss, two hits, and the ship that was there shows itself as it sinks. */
const loop = { dur: "6s", repeatCount: "indefinite" } as const;
const INK = "#12303d";
const C = 26;

/** The middle of a square, counted from the top left of the board. */
const at = (x: number, y: number) => [13 + x * C + C / 2, 8 + y * C + C / 2] as const;

/** Shown from one moment of the loop to its end. */
function From({ t, to = 0.95, children }: { t: number; to?: number; children: React.ReactNode }) {
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${t};${t + 0.01};${to};${to + 0.03};1`} {...loop} />
      {children}
    </g>
  );
}

function Palm({ x, y }: { x: number; y: number }) {
  const [cx, cy] = at(x, y);
  return (
    <g transform={`translate(${cx} ${cy})`} fill="#3f9a4a" stroke="#246b35" strokeWidth="1">
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d="M0 0Q5 -6 11 -2Q6 1 0 0z" transform={`rotate(${a})`} />
      ))}
      <circle r="1.800" fill="#8a5a2b" stroke="none" />
    </g>
  );
}

/** A shell that falls from the left onto a square. */
function Shell({ x, y, t }: { x: number; y: number; t: number }) {
  const [cx, cy] = at(x, y);
  return (
    <circle r="6" fill="#ff5a36" stroke={INK} strokeWidth="2" cx="-20" cy="-20">
      <animate attributeName="cx" values={`-20;-20;${cx};-20;-20`} keyTimes={`0;${t - 0.08};${t};${t + 0.001};1`} {...loop} />
      <animate attributeName="cy" values={`60;60;${cy - 34};${cy};-20;-20`} keyTimes={`0;${t - 0.08};${t - 0.035};${t};${t + 0.001};1`} {...loop} />
      <animate attributeName="r" values="6;6;11;5;6;6" keyTimes={`0;${t - 0.08};${t - 0.035};${t};${t + 0.001};1`} {...loop} />
    </circle>
  );
}

function Ring({ x, y, t, color }: { x: number; y: number; t: number; color: string }) {
  const [cx, cy] = at(x, y);
  return (
    <circle cx={cx} cy={cy} r="3" fill="none" stroke={color} strokeWidth="3" opacity="0">
      <animate attributeName="r" values="3;3;22;22" keyTimes={`0;${t};${t + 0.07};1`} {...loop} />
      <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${t};${t + 0.005};${t + 0.07};1`} {...loop} />
    </circle>
  );
}

function Fire({ x, y }: { x: number; y: number }) {
  const [cx, cy] = at(x, y);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <rect x="-12" y="-12" width="24" height="24" rx="4" fill="#d8342b" />
      <path d="M0 -10Q8 -2 6 4Q4 9 0 9Q-5 9 -6 4Q-6 0 -3 -3Q-2 -1 -1 -1Q-2 -6 0 -10z" fill="#ffb02e" />
      <path d="M0 -2Q4 2 2.500 5Q0 8 -2.500 5Q-3 2 0 -2z" fill="#fff1b8" />
    </g>
  );
}

/** A lost ship, n squares long, with its left end on a square. */
function Wreck({ x, y, n }: { x: number; y: number; n: number }) {
  const [cx, cy] = at(x, y);
  const w = n * C - 4;
  return (
    <g transform={`translate(${cx - 11} ${cy})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d={`M7 -9H${w - 18}Q${w - 6} -7 ${w} 0Q${w - 6} 7 ${w - 18} 9H7Q0 7 0 0Q0 -7 7 -9z`} fill="#e0a458" />
      <path d={`M11 -5H${w - 20}Q${w - 12} -4 ${w - 8} 0Q${w - 12} 4 ${w - 20} 5H11z`} fill="#f6d9a0" strokeWidth="1" />
      <rect x={w / 2 - 8} y="-5" width="16" height="10" rx="2" fill="#fff" />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${i * C + 6} -5l10 10m0 -10l-10 10`} stroke="#b32318" strokeWidth="4" strokeLinecap="round" />
      ))}
    </g>
  );
}

export default function BlindSalvoPreview() {
  const fires = [2, 3, 4, 5];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="bv-sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3fc6c4" />
          <stop offset="1" stopColor="#12808f" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#bv-sea)" />
      <g fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round">
        <path d="M20 58q8 -6 16 0t16 0M150 96q8 -6 16 0t16 0M196 176q8 -6 16 0t16 0M60 184q8 -6 16 0t16 0">
          <animateTransform attributeName="transform" type="translate" values="0 0;7 0;0 0" keyTimes="0;.5;1" {...loop} />
        </path>
      </g>
      <g fill="#f3dd9c" stroke="#fff3cf" strokeWidth="3">
        <path d="M0 0H60Q68 12 58 26Q44 36 34 34Q32 54 18 60Q8 62 0 60z" />
        <path d="M260 104Q236 102 226 118Q220 134 228 146Q238 158 260 156z" />
      </g>
      <Palm x={0} y={0} />
      <Palm x={1} y={0} />
      <Palm x={0} y={1} />
      <Palm x={8} y={4} />
      <path
        d={`${Array.from({ length: 10 }, (_, i) => `M${13 + i * C} 0V200`).join("")}${Array.from({ length: 8 }, (_, i) => `M0 ${8 + i * C}H260`).join("")}`}
        stroke="#fff"
        strokeOpacity="0.3"
      />

      {/* earlier shots */}
      {[[6, 1], [4, 2], [1, 5], [7, 6]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={at(x, y)[0]} cy={at(x, y)[1]} r="4.500" fill="#fff" />
      ))}
      <Wreck x={4} y={6} n={3} />
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.7;.71;.95;1" {...loop} />
        <Fire x={3} y={4} />
      </g>

      {/* the aim, square after square */}
      <g>
        <animateTransform attributeName="transform" type="translate" calcMode="discrete" values={`${3 * C} -${C};${C} 0;${2 * C} 0;${-C} 0;${3 * C} -${C}`} keyTimes="0;.2;.38;.56;.95" {...loop} />
        <g transform={`translate(${at(3, 4)[0]} ${at(3, 4)[1]})`} stroke="#ffe14d" strokeWidth="3" fill="none" strokeLinecap="round">
          <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.7;.72;.95;1" {...loop} />
          <circle r="10" />
          <path d="M0 -15V-6M0 15V6M-15 0H-6M15 0H6" />
        </g>
      </g>

      <From t={0.2}>
        <circle cx={at(6, 3)[0]} cy={at(6, 3)[1]} r="4.500" fill="#fff" />
      </From>
      <From t={0.38} to={0.69}>
        <Fire x={4} y={4} />
      </From>
      <From t={0.54} to={0.69}>
        <Fire x={5} y={4} />
      </From>
      <From t={0.7}>
        <Wreck x={2} y={4} n={4} />
      </From>
      <Shell x={6} y={3} t={0.2} />
      <Shell x={4} y={4} t={0.38} />
      <Shell x={5} y={4} t={0.54} />
      <Shell x={2} y={4} t={0.7} />
      <Ring x={6} y={3} t={0.2} color="#fff" />
      <Ring x={4} y={4} t={0.38} color="#ffb02e" />
      <Ring x={5} y={4} t={0.54} color="#ffb02e" />
      {fires.map((x) => (
        <Ring key={x} x={x} y={4} t={0.7} color="#ffb02e" />
      ))}
    </svg>
  );
}
