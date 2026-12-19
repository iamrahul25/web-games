/** Card scene for Solitaire: a won game. The four kings leap off their piles one by one and bounce away across the green cloth, each leaving a trail of cards. */
const SECONDS = 6;
const DUR = `${SECONDS}s`;
const W = 46, H = 65; // a card on the table; it is drawn 100 x 142
const FLOOR = 198 - H;
const CLEAR = 0.9; // the trails fade and the piles come back
const INK = "#20242f", RED = "#cd2c3e", GOLD = "#f3c04a", SKIN = "#fbe3d0";

const SUITS = [
  "M12 1.5C15 6.5 22 9.5 22 15A4.8 4.8 0 0 1 13.2 17.4C13.4 19.6 14.3 21.4 16 22.5H8C9.7 21.4 10.6 19.6 10.8 17.4A4.8 4.8 0 0 1 2 15C2 9.5 9 6.5 12 1.5Z",
  "M12 22C5 16 2 12.2 2 8A5.2 5.2 0 0 1 12 6A5.2 5.2 0 0 1 22 8C22 12.2 19 16 12 22Z",
  "M12 1.8A4.9 4.9 0 0 1 15.9 9.7A4.9 4.9 0 1 1 13.2 17.2C13.4 19.5 14.3 21.3 16 22.5H8C9.7 21.3 10.6 19.5 10.8 17.2A4.9 4.9 0 1 1 8.1 9.7A4.9 4.9 0 0 1 12 1.8Z",
  "M12 1.5C14 6 17 9.5 20.5 12C17 14.5 14 18 12 22.5C10 18 7 14.5 3.5 12C7 9.5 10 6 12 1.5Z",
];
/** Robe, lining and hair of each king. */
const DRESS = [["#2b4a8f", "#f0b840", "#3a2c2a"], [RED, "#f3c253", "#a3502a"], ["#23735a", "#f0b840", "#54382a"], ["#d9682b", "#2f7f95", "#c08a35"]];
/** Where the piles are, and how each king leaves: when (s), how fast sideways and up (px/s). */
const KINGS = [
  { x: 50, at: 2.7, vx: 62, vy: -20 },
  { x: 102, at: 0.5, vx: -72, vy: -60 },
  { x: 154, at: 1.6, vx: 58, vy: -70 },
  { x: 206, at: 3.5, vx: -104, vy: -10 },
];
const TOP = 10;

function King({ s }: { s: number }) {
  const [robe, trim, hair] = DRESS[s], ink = s % 2 ? RED : INK;
  return (
    <g id={`solitaire-king-${s}`}>
      <rect x="1" y="1" width="98" height="140" rx="9" fill="#fffefa" stroke="#33413d" strokeWidth="2.2" />
      <path d="M0 0H7V3H5.5V6.500L10 3H8.500V0H15V3H13.200L8.6 7L13.6 13H15V16H8.700V13H9.600L6.4 9.200L5.5 10V13H7V16H0V13H1.700V3H0Z" transform="translate(9 10) scale(1.75)" fill={ink} />
      <path d={SUITS[s]} transform="translate(62 8) scale(1.3)" fill={ink} />
      <svg x="3" y="48" width="94" height="91" viewBox="22 12 56 54.2">
        <g stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M69 24.500l1.8-3.5 1.8 3.500V60H69Z" fill="#dfe6ea" />
          <path d="M23 71C23 58 32 51 42 49h16c10 2 19 9 19 22Z" fill={robe} />
          <path d="M41.5 49 50 71l8.5-22Z" fill={trim} />
          <path d="M39.5 30c-2.5 9-2.5 15 1.5 19h18c4-4 4-10 1.5-19Z" fill={hair} />
          <path d="M41.5 28h17v11c0 6-4 10-8.5 10s-8.5-4-8.5-10Z" fill={SKIN} />
          <path d="M41.5 37c1.5 4 4.5 4 8.5 4s7 0 8.5-4v7c0 8-5 14-8.5 14s-8.5-6-8.5-14Z" fill={hair} />
          <path d="M39.5 30 37 16.500l7.3 5.700L50 13l5.7 9.2 7.3-5.700L60.5 30Z" fill={GOLD} />
          <path d="M39 26.300h22l-.6 3.700H39.600Z" fill={robe} />
        </g>
        <path d="M47.8 44.500h4.4" stroke="#e8707f" strokeWidth="2" strokeLinecap="round" />
        <circle cx="46.4" cy="35" r="1.4" fill={INK} />
        <circle cx="53.6" cy="35" r="1.4" fill={INK} />
      </svg>
    </g>
  );
}

/** Every place a king is drawn on its way out, with the second it gets there. */
const TRAIL = KINGS.flatMap((k, s) => {
  const out: { s: number; t: number; x: number; y: number }[] = [];
  let x = k.x, y = TOP, vy = k.vy;
  const STEP = 1 / 15, SUB = 8;
  for (let t = k.at + STEP; x > -W && x < 260 && t < CLEAR * SECONDS; t += STEP) {
    for (let i = 0; i < SUB; i++) {
      vy += (430 * STEP) / SUB;
      x += (k.vx * STEP) / SUB;
      y += (vy * STEP) / SUB;
      if (y > FLOOR) {
        y = FLOOR;
        vy *= -0.78;
      }
    }
    out.push({ s, t, x: +x.toFixed(1), y: +y.toFixed(1) });
  }
  return out;
}).sort((a, b) => a.t - b.t);

const at = (t: number) => (t / SECONDS).toFixed(4);

export default function SolitairePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="solitaire-cloth" cx="0.5" cy="0.25" r="0.95">
          <stop offset="0" stopColor="#25866a" />
          <stop offset="1" stopColor="#0f4636" />
        </radialGradient>
        {KINGS.map((_, s) => (
          <King key={s} s={s} />
        ))}
      </defs>
      <rect width="260" height="200" fill="url(#solitaire-cloth)" />
      {KINGS.map((k, s) => (
        <g key={s} transform={`translate(${k.x} ${TOP})`}>
          <rect width={W} height={H} rx="4" fill="#000" fillOpacity="0.16" stroke="#fff" strokeOpacity="0.28" />
          <path d={SUITS[s]} transform={`translate(${W / 2 - 11} ${H / 2 - 11}) scale(.92)`} fill="#fff" fillOpacity="0.28" />
          <g>
            <animate attributeName="opacity" values="1;0;1;1" keyTimes={`0;${at(k.at)};${CLEAR + 0.06};1`} calcMode="discrete" dur={DUR} repeatCount="indefinite" />
            <use href={`#solitaire-king-${s}`} transform={`scale(${W / 100})`} />
          </g>
        </g>
      ))}
      <g>
        <animate attributeName="opacity" values="1;1;0;0" keyTimes={`0;${CLEAR};${CLEAR + 0.06};1`} dur={DUR} repeatCount="indefinite" />
        {TRAIL.map((p, i) => (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;1;1" keyTimes={`0;${at(p.t)};1`} calcMode="discrete" dur={DUR} repeatCount="indefinite" />
            <use href={`#solitaire-king-${p.s}`} transform={`translate(${p.x} ${p.y}) scale(${W / 100})`} />
          </g>
        ))}
      </g>
    </svg>
  );
}
