/** Card scene for Snake Fill: on the Garden lawn a mint snake glides along a row, turns two corners, eats an apple and
    grows a tile longer, and every tile its head enters is filled in behind it. Then it fades out and starts over. */
const DUR = "4.4s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const CELL = 40;
const TILE = ["#b3e374", "#a4d866"];
const SKIN = { body: "#5fd17a", dark: "#2a8048", light: "#d4ffde" };
const INK = "#1b1d2b";
const FILLED = "#3a9a48";

/** The route through tile centres: in from the left on one row, down two tiles, then back out to the left. */
const ROUTE = "M-110 60H170V140H-110";
const TOTAL = 640;
const SPEED = 400; // px per loop
const START = 160; // where the head is when the loop begins
const EAT = 0.7; // the head reaches the apple
const GROWN = 0.8; // the tail has held still for one tile
const OUT = 0.84; // the scene fades out...
const JUMP = 0.92; // ...and goes back while it is hidden
const BACK = START - SPEED * (1 - JUMP);
const headAt = (t: number) => (t < JUMP ? START + SPEED * t : BACK + SPEED * (t - JUMP));
const APPLE = { x: 90, y: 140 };

const r3 = (x: number) => Number(x.toFixed(3));

/** The tail trails the head by the body's length: 3 tiles, then 4 once the apple is down. */
const BODY_T = [0, EAT, GROWN, JUMP, JUMP + 0.001, 1];
const BODY_LEN = [120, 120, 160, 160, 120, 120];
const TAIL = [headAt(0) - 120, headAt(EAT) - 120, headAt(EAT) - 120, headAt(JUMP - 1e-9) - 160, BACK - 120, START - 120];

/** The filled tiles: a wide square-cornered stroke along the route that steps one tile further as the head enters each. */
function trail() {
  const len = (s: number) => (Math.floor((s + 20) / CELL) * CELL + 20).toString();
  const times = [0];
  const vals = [len(START)];
  for (let s = Math.floor((START + 20) / CELL) * CELL + 20; headAt(0) + SPEED * JUMP > s; s += CELL) {
    times.push(r3((s - START) / SPEED));
    vals.push(len(s));
  }
  times.push(JUMP);
  vals.push(len(BACK));
  for (let s = Math.floor((BACK + 20) / CELL) * CELL + 20; s < START; s += CELL) {
    times.push(r3(JUMP + (s - BACK) / SPEED));
    vals.push(len(s));
  }
  return { keyTimes: times.join(";"), values: vals.map((v) => `${v} 2000`).join(";") };
}

/** The game's apple, centred on the origin. */
function Apple({ r = 14 }: { r?: number }) {
  const p = (x: number, y: number) => `${Number((x * r).toFixed(2))} ${Number((y * r).toFixed(2))}`;
  const d =
    `M${p(0, -0.62)}C${p(0.5, -1.05)} ${p(1.15, -0.45)} ${p(0.92, 0.25)}C${p(0.75, 0.9)} ${p(0.25, 1)} ${p(0, 0.82)}` +
    `C${p(-0.25, 1)} ${p(-0.75, 0.9)} ${p(-0.92, 0.25)}C${p(-1.15, -0.45)} ${p(-0.5, -1.05)} ${p(0, -0.62)}Z`;
  return (
    <>
      <ellipse cx={r * 0.08} cy={r * 0.92} rx={r * 0.7} ry={r * 0.2} fill="rgba(0,0,0,0.18)" />
      <path d={d} fill="url(#sf-apple)" transform={`translate(0 ${r * -0.05})`} />
      <path d={`M0 ${-r * 0.6}Q${r * 0.05} ${-r * 1} ${r * 0.22} ${-r * 1.15}`} stroke="#6b3f1e" strokeWidth={r * 0.14} strokeLinecap="round" fill="none" />
      <ellipse cx={r * 0.45} cy={r * -0.97} rx={r * 0.34} ry={r * 0.16} fill="#5cc94a" transform={`rotate(-29 ${r * 0.45} ${r * -0.97})`} />
      <ellipse cx={r * -0.42} cy={r * -0.25} rx={r * 0.2} ry={r * 0.12} fill="#fff" opacity=".75" transform={`rotate(-34 ${r * -0.42} ${r * -0.25})`} />
    </>
  );
}

/** The head facing +x, as drawHead paints it: dark rim, round head, a shine, rosy cheeks and big eyes. */
function Head() {
  const R = CELL * 0.46;
  const er = R * 0.34;
  return (
    <>
      <ellipse rx={R * 1.1 + 2.6} ry={R + 2.6} fill={SKIN.dark} />
      <ellipse rx={R * 1.1} ry={R} fill={SKIN.body} />
      <ellipse cx={-R * 0.3} cy={-R * 0.38} rx={R * 0.42} ry={R * 0.22} fill={SKIN.light} opacity=".5" transform={`rotate(-34 ${-R * 0.3} ${-R * 0.38})`} />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={R * 0.2} cy={R * 0.68 * sd} rx={R * 0.18} ry={R * 0.12} fill="rgba(255,110,140,0.35)" />
          <g transform={`translate(${R * 0.32} ${R * 0.42 * sd})`}>
            <circle r={er + 1.6} fill={SKIN.dark} />
            <circle r={er} fill="#fff" />
            <circle cx={er * 0.38} r={er * 0.55} fill={INK} />
            <circle cx={er * 0.2} cy={-er * 0.2} r={er * 0.18} fill="#fff" />
          </g>
        </g>
      ))}
    </>
  );
}

export default function SnakeFillPreview() {
  const fill = trail();
  const headPts = [START, headAt(EAT), headAt(JUMP - 1e-9), BACK, START].map((s) => r3(s / TOTAL)).join(";");
  const W = CELL * 0.76;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="sf-tiles" width={CELL * 2} height={CELL * 2} patternUnits="userSpaceOnUse" x="-10">
          <rect width={CELL * 2} height={CELL * 2} fill={TILE[0]} />
          <rect x={CELL} width={CELL} height={CELL} fill={TILE[1]} />
          <rect y={CELL} width={CELL} height={CELL} fill={TILE[1]} />
        </pattern>
        <radialGradient id="sf-apple" cx=".35" cy=".3" r=".7">
          <stop stopColor="#ff7b86" />
          <stop offset="1" stopColor="#d8243e" />
        </radialGradient>
        {/* one moving body, drawn four times below: shadow, rim, fill and a soft highlight */}
        <path id="sf-body" d={ROUTE} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="120 2000" strokeDashoffset={-TAIL[0]}>
          <animate attributeName="stroke-dashoffset" values={TAIL.map((s) => -s).join(";")} keyTimes={BODY_T.join(";")} {...loop} />
          <animate attributeName="stroke-dasharray" values={BODY_LEN.map((l) => `${l} 2000`).join(";")} keyTimes={BODY_T.join(";")} {...loop} />
        </path>
      </defs>

      {/* the checkered Garden lawn, with a few grass marks */}
      <rect width="260" height="200" fill="url(#sf-tiles)" />
      <g stroke="rgba(60,130,40,0.35)" strokeWidth="2" strokeLinecap="round" fill="none">
        {[[28, 108], [212, 30], [236, 116], [130, 186], [52, 176], [200, 182]].map(([x, y]) => (
          <path key={x} d={`M${x - 4} ${y - 4}L${x} ${y + 1.6}L${x + 0.8} ${y - 5.2}M${x} ${y + 1.6}L${x + 4} ${y - 3.2}`} />
        ))}
      </g>
      <circle cx="116" cy="28" r="2" fill="rgba(255,255,255,0.55)" />
      <circle cx="232" cy="76" r="2" fill="rgba(255,230,120,0.6)" />

      {/* the apple, then a ring of light as it is eaten */}
      <g transform={`translate(${APPLE.x} ${APPLE.y})`}>
        <g>
          <animateTransform attributeName="transform" type="scale" values="1;1;0;0;1.15;1;1" keyTimes={`0;${EAT - 0.02};${EAT + 0.01};${JUMP + 0.02};${JUMP + 0.05};${JUMP + 0.07};1`} {...loop} />
          <Apple />
        </g>
      </g>

      <g>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${OUT};${OUT + 0.06};${JUMP};${JUMP + 0.06};1`} {...loop} />
        {/* every tile the head has entered is filled */}
        <path d={ROUTE} fill="none" stroke={FILLED} strokeOpacity=".5" strokeWidth={CELL} strokeLinejoin="miter" strokeDasharray={`${fill.values.split(" ")[0]} 2000`}>
          <animate attributeName="stroke-dasharray" values={fill.values} keyTimes={fill.keyTimes} calcMode="discrete" {...loop} />
        </path>
        <use href="#sf-body" stroke="rgba(0,0,0,0.2)" strokeWidth={W} transform="translate(2 5.2)" />
        <use href="#sf-body" stroke={SKIN.dark} strokeWidth={W + 5.2} />
        <use href="#sf-body" stroke={SKIN.body} strokeWidth={W} />
        <use href="#sf-body" stroke={SKIN.light} strokeWidth={W * 0.28} opacity=".6" transform="translate(-4 -5.2)" />
        <g>
          <animateMotion path={ROUTE} rotate="auto" keyPoints={headPts} keyTimes={`0;${EAT};${JUMP};${JUMP + 0.001};1`} calcMode="linear" {...loop} />
          <g>
            <animateTransform attributeName="transform" type="scale" values="1;1;1.16;1;1" keyTimes={`0;${EAT - 0.03};${EAT};${EAT + 0.05};1`} {...loop} />
            <Head />
          </g>
        </g>
      </g>
      <circle cx={APPLE.x} cy={APPLE.y} r="12" fill="none" stroke="#fff" strokeWidth="3.5" opacity="0">
        <animate attributeName="r" values="12;12;34;34" keyTimes={`0;${EAT};${EAT + 0.1};1`} {...loop} />
        <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes={`0;${EAT};${EAT + 0.01};${EAT + 0.1};1`} {...loop} />
      </circle>
    </svg>
  );
}
