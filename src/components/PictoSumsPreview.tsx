/** Card scene for Picto Sums: on the game's squared paper, the picture equations light up one by one, each one pins a
 * value badge on its new picture, then the answer slot pops to a green 45. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const INK = "#2d2142";
const PAPER = "#fffaf3";
const C1 = "#ffb86b", C2 = "#ff6f91", ACCENT = "#ff5c8a", GOOD = "#2fb36a";
const O = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const f = (n: number) => n.toFixed(3);
const T = { fontFamily: "system-ui, sans-serif", fontWeight: 900, fill: INK };

/** Picture size and where the three pictures, the operators and the result sit in every row. */
const PS = 0.36;
const COL = [32, 86, 140];
const OPX = [77, 131];
const EQX = 188;
const rowTop = (k: number) => 14 + k * 44;
const Q = 150; // the question row
const RESET = 0.92;

type XY = { x: number; y: number };

function Apple({ x, y }: XY) {
  return (
    <g transform={`translate(${x} ${y}) scale(${PS})`}>
      <path d="M50 32C34 20 12 28 14 54c2 26 20 40 36 34 16 6 34-8 36-34 2-26-20-34-36-22z" fill="#ff4d5e" {...O} />
      <path d="M50 32c0-10 2-16 8-22" fill="none" {...O} stroke="#7a4a22" />
      <path d="M54 24c6-12 18-14 26-8-6 10-16 12-26 8z" fill="#5bd06a" {...O} />
      <ellipse cx="30" cy="48" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(-30 30 48)" />
    </g>
  );
}

function Banana({ x, y }: XY) {
  return (
    <g transform={`translate(${x} ${y}) scale(${PS})`}>
      <path d="M24 20c-6 34 10 62 60 62l4-10c-34 0-52-20-50-52z" fill="#ffd93b" {...O} />
      <path d="M24 20l2-10 12 2-2 8z" fill="#8bc34a" {...O} />
    </g>
  );
}

function Donut({ x, y }: XY) {
  return (
    <g transform={`translate(${x} ${y}) scale(${PS})`}>
      <path fillRule="evenodd" d="M50 14a38 38 0 1 0 .01 0zM50 42a10 10 0 1 0 .01 0z" fill="#e6a255" {...O} />
      <path fillRule="evenodd" d="M50 20c14 0 26 6 30 18 4 10-2 12 0 20-2 10-14 18-30 18-14 0-26-6-30-16-4-8 2-14 0-22 2-12 16-18 30-18zM50 40a12 12 0 1 0 .01 0z" fill="#ff7eb6" stroke={INK} strokeWidth="2.5" />
      {[[30, 34, "#fff", 20], [64, 30, "#ffe066", -30]].map(([cx, cy, c, r]) => (
        <rect key={r} x={Number(cx) - 4} y={Number(cy) - 1.6} width="8" height="3.2" rx="1.6" fill={c as string} transform={`rotate(${r} ${cx} ${cy})`} />
      ))}
    </g>
  );
}

/** The game's yellow value badge, pinned to the bottom-right of a picture. */
function Badge({ x, y, v }: { x: number; y: number; v: string }) {
  const w = v.length > 1 ? 21 : 15;
  return (
    <>
      <rect x={x + 30 - w / 2} y={y + 24} width={w} height="15" rx="7.5" fill="#ffd23f" stroke="#fff" strokeWidth="2" />
      <text x={x + 30} y={y + 35.5} textAnchor="middle" fontSize="10.5" {...T}>{v}</text>
    </>
  );
}

function Row({ k, pics, res }: { k: number; pics: (typeof Apple)[]; res: string }) {
  const y = rowTop(k);
  return (
    <>
      {pics.map((P, i) => <P key={i} x={COL[i]} y={y} />)}
      {OPX.map((ox) => <text key={ox} x={ox} y={y + 27} textAnchor="middle">+</text>)}
      <text x={EQX} y={y + 27} textAnchor="middle">=</text>
      <text x={EQX + 11} y={y + 27}>{res}</text>
    </>
  );
}

/** Values are learned row by row: the badge on that row's new picture and on the same picture in the question. */
const LEARN: { at: number; v: string; spots: [number, number][] }[] = [
  { at: 0.12, v: "10", spots: [[COL[2], rowTop(0)], [COL[1], Q]] },
  { at: 0.27, v: "4", spots: [[COL[1], rowTop(1)], [COL[0], Q]] },
  { at: 0.42, v: "5", spots: [[COL[1], rowTop(2)], [COL[2], Q]] },
];

export default function PictoSumsPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="ps-grid" x="4" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M14 0H0v14" fill="none" stroke="#5b5ff0" strokeOpacity=".09" />
        </pattern>
        <linearGradient id="ps-band" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={C1} stopOpacity="0" />
          <stop offset=".5" stopColor={C1} stopOpacity=".38" />
          <stop offset="1" stopColor={C1} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ps-top" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={C1} />
          <stop offset="1" stopColor={C2} />
        </linearGradient>
      </defs>
      {/* the game's board: squared paper with its coloured top edge */}
      <rect width="260" height="200" fill={PAPER} />
      <rect width="260" height="200" fill="url(#ps-grid)" />
      <rect width="260" height="6" fill="url(#ps-top)" />

      {/* Solve it row by row: each clue lights up in turn. */}
      {[0, 1, 2].map((k) => (
        <rect key={k} x="10" y={rowTop(k) - 3} width="240" height="42" rx="13" fill="#ffd166" opacity="0">
          <animate attributeName="opacity" values="0;0;.5;.5;0;0" keyTimes={`0;${f(0.05 + k * 0.15)};${f(0.08 + k * 0.15)};${f(0.15 + k * 0.15)};${f(0.19 + k * 0.15)};1`} {...loop} />
        </rect>
      ))}
      <g fontSize="24" {...T}>
        <Row k={0} pics={[Apple, Apple, Apple]} res="30" />
        <Row k={1} pics={[Banana, Banana, Apple]} res="18" />
        <Row k={2} pics={[Donut, Donut, Banana]} res="14" />
      </g>

      {/* the question row */}
      <rect x="0" y={Q - 5} width="260" height="46" fill="url(#ps-band)" />
      <path d={`M30 ${Q - 7}H230`} stroke={C2} strokeOpacity=".45" strokeWidth="2.5" strokeDasharray="6 5" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -9;0 0;0 0" keyTimes="0;0.6;0.63;0.67;1" calcMode="spline" keySplines="0 0 1 1;0.3 0 0.5 1;0.5 0 0.7 1.4;0 0 1 1" {...loop} />
        <Banana x={COL[0]} y={Q} />
        <Apple x={COL[1]} y={Q} />
        <Donut x={COL[2]} y={Q} />
      </g>
      <g fontSize="24" {...T}>
        <text x={OPX[0]} y={Q + 26} textAnchor="middle" fill="#e8445a">×</text>
        <text x={OPX[1]} y={Q + 27} textAnchor="middle">+</text>
        <text x={EQX - 2} y={Q + 27} textAnchor="middle">=</text>
      </g>

      {/* Each solved line reveals the value of its new picture. */}
      {LEARN.map(({ at, v, spots }) => (
        <g key={v} opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(at)};${f(at + 0.02)};${RESET};${RESET + 0.03};1`} {...loop} />
          {spots.map(([x, y]) => <Badge key={y} x={x} y={y} v={v} />)}
        </g>
      ))}

      {/* the answer slot: dashed and waiting, then solid green with the answer popping in */}
      <rect x="197" y={Q + 1} width="54" height="34" rx="11" fill="#fff" stroke={ACCENT} strokeWidth="3" strokeDasharray="6 4" />
      <rect x="195.5" y={Q - 0.5} width="57" height="37" rx="12" fill={GOOD} opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;0.6;0.62;${RESET};0.98;1`} {...loop} />
      </rect>
      <text x="224" y={Q + 26} textAnchor="middle" fontSize="22" {...T} fill={ACCENT}>
        ?
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;0.58;0.6;0.96;1`} {...loop} />
      </text>
      <g transform={`translate(224 ${Q + 18})`}>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;0.6;0.62;${RESET};${RESET + 0.03};1`} {...loop} />
          <animateTransform attributeName="transform" type="scale" values="0.4;0.4;1.3;1;1" keyTimes="0;0.6;0.64;0.68;1" {...loop} />
          <text y="8" textAnchor="middle" fontSize="22" {...T} fill="#fff">45</text>
        </g>
      </g>
    </svg>
  );
}
