/** Card scene for Dockfall: the crane lowers a long container into the last gap. Four full rows flash, fly onto the ship as containers, and what was on top drops down. Everything loops on one clock. */
const DUR = "6s";
const S = 13; // one cell
const X0 = 65, ROWS = 14; // the hold: ten cells wide, standing on y = ROWS * S
const FLOOR = ROWS * S;
const COLORS: Record<string, string> = { I: "#e6dcc4", O: "#ec7430", T: "#1fa79c", S: "#d4487c", Z: "#74ab3c", J: "#f2b62b", L: "#4687dc" };

/** Each letter is one piece. Small letters are a second piece of a kind, named in KIND. */
const STACK = ["OOStttu.ll", "OOSStuu.ml", "LLLSZZu.ml", "LIIIIZZ.mm"];
const ABOVE = ["J.......OO", "JJJ.....OO"];
const KIND: Record<string, string> = { t: "T", u: "T", l: "L", m: "L" };

type Part = { x: number; y: number; id: string; c: string; up: boolean; right: boolean; down: boolean; left: boolean };
const parts = (map: string[], bottom: number): Part[] =>
  map.flatMap((row, j) =>
    [...row].flatMap((id, i) =>
      id === "."
        ? []
        : [{ x: X0 + i * S, y: bottom - (map.length - j) * S, id, c: COLORS[KIND[id] ?? id], up: map[j - 1]?.[i] !== id, right: row[i + 1] !== id, down: map[j + 1]?.[i] !== id, left: row[i - 1] !== id }],
    ),
  );

function Cells({ list }: { list: Part[] }) {
  return (
    <>
      {list.map((p) => {
        const l = p.left ? 0.6 : 0, t = p.up ? 0.6 : 0, w = S - l - (p.right ? 0.6 : 0), h = S - t - (p.down ? 0.6 : 0);
        return (
          <g key={`${p.x},${p.y}`}>
            <rect x={p.x + l} y={p.y + t} width={w} height={h} fill={p.c} />
            <path d={`M${p.x + 2.6} ${p.y + t}v${h}M${p.x + 6.9} ${p.y + t}v${h}M${p.x + 11.2} ${p.y + t}v${h}`} stroke="#0a1016" strokeOpacity="0.2" strokeWidth="1.7" />
            {p.up ? <rect x={p.x + l} y={p.y + t} width={w} height="1.9" fill="#fff" opacity="0.5" /> : null}
            {p.down ? <rect x={p.x + l} y={p.y + S - 2.4} width={w} height="1.8" fill="#0a1016" opacity="0.4" /> : null}
          </g>
        );
      })}
    </>
  );
}

function Box({ x, y, c, w = 19, h = 9.5 }: { x: number; y: number; c: string; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} fill={c} />
      <path d={`M${w * 0.15} 0v${h}M${w * 0.38} 0v${h}M${w * 0.62} 0v${h}M${w * 0.85} 0v${h}`} stroke="#0a1016" strokeOpacity="0.22" strokeWidth="1.8" />
      <path d={`M0 .7H${w}`} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.4" />
      <path d={`M0 ${h - 0.7}H${w}`} stroke="#0a1016" strokeOpacity="0.45" strokeWidth="1.4" />
    </g>
  );
}

const Crane = ({ x, s }: { x: number; s: number }) => (
  <path
    transform={`translate(${x} 132) scale(${s})`}
    d="M0 0V-62M30 0V-62M0 -30H30M-75 -62H62M-70 -62L6 -100L55 -62M0 -62L6 -100L30 -62M-40 -62V-44M-50 -42H-30"
    fill="none"
    stroke="#54375f"
    strokeWidth="5.5"
  />
);

/** The four rows, as containers flying to their places on the deck. */
const FLY = [
  { c: COLORS.T, to: [42, 152.5] },
  { c: COLORS.S, to: [198, 152.5] },
  { c: COLORS.Z, to: [219, 152.5] },
  { c: COLORS.I, to: [208.5, 142.5] },
];

export default function DockfallPreview() {
  const fall = FLOOR - 4 * S;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="df-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3b3168" />
          <stop offset="0.62" stopColor="#b4527c" />
          <stop offset="1" stopColor="#f9a373" />
        </linearGradient>
        <linearGradient id="df-sea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8f4d6f" />
          <stop offset="1" stopColor="#2c2447" />
        </linearGradient>
        <pattern id="df-lip" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill="#f0b429" />
          <rect width="5" height="10" fill="#1b1d1e" />
        </pattern>
      </defs>
      <rect width="260" height="134" fill="url(#df-sky)" />
      <circle cx="226" cy="112" r="34" fill="#ffcf9a" opacity="0.2" />
      <circle cx="226" cy="112" r="23" fill="#ffd9a8" />
      <path d="M-10 34h34a5 5 0 0 1 0 10h-34zM6 46h40a5 5 0 0 1 0 10H6zM214 30h60v10h-60a5 5 0 0 1 0-10zM204 42h44a5 5 0 0 1 0 10h-44a5 5 0 0 1 0-10z" fill="#d4717f" opacity="0.6" />
      <Crane x={26} s={0.62} />
      <Crane x={236} s={0.5} />
      <path d="M0 134v-6h16v-5h14v5h26v-8h12v8h130v-4h12v4h18v-7h14v7h18v6z" fill="#54375f" />
      <rect y="132" width="260" height="68" fill="url(#df-sea)" />
      <path d="M8 190h34M206 192h40M20 196h18M222 140h30M2 140h18" stroke="#ffcf9a" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />

      {/* the ship, behind the hold */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 1.2;0 0" dur="3s" repeatCount="indefinite" />
        <path d="M2 162H246L259 157C255 170 250 178 243 184H10C5 178 2 170 2 162Z" fill="#8c2f27" />
        <path d="M2 165H254" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.6" />
        <path d="M5 178H249L243 184H10Z" fill="#0a1016" opacity="0.28" />
        <path d="M6 140h5v22H6z" fill="#6c211b" />
        <path d="M6 143h5v4H6z" fill="#f0b429" />
        <path d="M12 136h13v26H12zM10 130h17v7H10z" fill="#f1ebdd" />
        <path d="M12 132h13v3H12zM15 141h2.5v2.5h-2.5zM20 141h2.5v2.5h-2.5zM15 148h2.5v2.5h-2.5zM20 148h2.5v2.5h-2.5z" fill="#ffc65c" stroke="#38505f" strokeWidth="0.5" />
        {FLY.map((f, i) => (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${(0.56 + i * 0.025).toFixed(3)};${(0.565 + i * 0.025).toFixed(3)};0.95;1`} dur={DUR} repeatCount="indefinite" />
            <Box x={f.to[0]} y={f.to[1]} c={f.c} />
          </g>
        ))}
      </g>

      {/* the hold */}
      <path d={`M${X0 - 5} 0V${FLOOR + 5}H${X0 + 10 * S + 5}V0Z`} fill="#55666f" />
      <rect x={X0} width={10 * S} height={FLOOR} fill="#121d26" />
      {[0, 2, 4, 6, 8].map((i) => (
        <rect key={i} x={X0 + i * S} width={S} height={FLOOR} fill="#182732" />
      ))}
      <rect x={X0 - 7} width={10 * S + 14} height="6" fill="url(#df-lip)" />

      <g>
        <animate attributeName="opacity" values="0;1;1;0;0;0" keyTimes="0;0.06;0.43;0.45;0.99;1" dur={DUR} repeatCount="indefinite" />
        <Cells list={parts(STACK, FLOOR)} />
      </g>
      {/* what stands on top comes down when the rows are gone */}
      <g>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.94;1" dur={DUR} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${4 * S};0 ${4 * S - 2};0 ${4 * S};0 ${4 * S}`} keyTimes="0;0.47;0.515;0.53;0.545;1" dur={DUR} repeatCount="indefinite" />
          <Cells list={parts(ABOVE, fall)} />
        </g>
      </g>

      {/* where it will land */}
      <rect x={X0 + 7 * S + 1} y={fall + 1} width={S - 2} height={4 * S - 2} fill="#e6dcc4" fillOpacity="0.12" stroke="#e6dcc4" strokeWidth="1.4">
        <animate attributeName="opacity" values="0;0.8;0.8;0;0" keyTimes="0;0.06;0.33;0.34;1" dur={DUR} repeatCount="indefinite" />
      </rect>
      {/* the long one on its cables */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.43;0.45;1" dur={DUR} repeatCount="indefinite" />
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`${-3 * S} -60;${-3 * S} 18;${-S} 30;0 42;0 62;0 ${fall};0 ${fall}`}
            keyTimes="0;0.12;0.18;0.23;0.31;0.34;1"
            dur={DUR}
            repeatCount="indefinite"
          />
          <path d={`M${X0 + 7.28 * S} 0V-160M${X0 + 7.72 * S} 0V-160`} stroke="#d2dee4" strokeOpacity="0.5">
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.31;0.32;1" dur={DUR} repeatCount="indefinite" />
          </path>
          <Cells list={parts(["I", "I", "I", "I"], 4 * S).map((p) => ({ ...p, x: X0 + 7 * S }))} />
        </g>
      </g>
      {/* a bright sweep from the middle outwards */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={X0 + 5 * S} y={fall + i * S + 1} width="0" height={S - 2} fill="#fff6dc" opacity="0">
          <animate attributeName="opacity" values="0;0;0.95;0.95;0;0" keyTimes="0;0.36;0.365;0.43;0.465;1" dur={DUR} repeatCount="indefinite" />
          <animate attributeName="x" values={`${X0 + 5 * S};${X0 + 5 * S};${X0};${X0}`} keyTimes="0;0.36;0.42;1" dur={DUR} repeatCount="indefinite" />
          <animate attributeName="width" values={`0;0;${10 * S};${10 * S}`} keyTimes="0;0.36;0.42;1" dur={DUR} repeatCount="indefinite" />
        </rect>
      ))}
      {/* the rows fly to the ship */}
      {FLY.map((f, i) => {
        const a = 0.43 + i * 0.025, b = a + 0.135, sx = X0 + 5 * S - 9.5, sy = fall + i * S + 2;
        return (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${a.toFixed(3)};${(a + 0.005).toFixed(3)};${b.toFixed(3)};${(b + 0.005).toFixed(3)};1`} dur={DUR} repeatCount="indefinite" />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`${sx} ${sy};${sx} ${sy};${(sx + f.to[0]) / 2} ${sy - 34 + i * 4};${f.to[0]} ${f.to[1]};${f.to[0]} ${f.to[1]}`}
                keyTimes={`0;${a.toFixed(3)};${((a + b) / 2).toFixed(3)};${b.toFixed(3)};1`}
                dur={DUR}
                repeatCount="indefinite"
              />
              <path d="M3 0L9.5 -9L16 0" fill="none" stroke="#e6ecee" strokeOpacity="0.7" />
              <Box x={0} y={0} c={f.c} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
