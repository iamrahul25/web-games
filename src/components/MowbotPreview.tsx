/** Card scene for Mowbot: the robot mower slides a lap around a spinning saw, leaving a ring of mowed stripes on the lawn, hops for joy, and the grass grows back. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const S = 40; // one lawn tile
const X0 = -10; // the lawn runs off both sides
const GRASS = "#2c8a2e";
const LIGHT = "#9ee06a";
const DARK = "#86cf55";
const EASE = [0.42, 0, 0.58, 1] as const;
const SPLINE = EASE.join(" ");

const cx = (c: number) => X0 + c * S + S / 2;
const cy = (r: number) => r * S + S / 2;

/** The lap: [row, col] corners, and when (as a fraction of the loop) each slide starts and stops. */
const CORNERS: [number, number][] = [[1, 1], [1, 5], [3, 5], [3, 1], [1, 1]];
const SLIDES: [number, number][] = [[0.04, 0.2], [0.25, 0.34], [0.38, 0.54], [0.58, 0.67]];
const LEN = CORNERS.slice(1).map(([r, c], i) => Math.abs(r - CORNERS[i][0]) + Math.abs(c - CORNERS[i][1]));
const TOTAL = LEN.reduce((a, b) => a + b, 0);
const CUM = LEN.reduce<number[]>((acc, l) => [...acc, acc[acc.length - 1] + l], [0]);
const REGROW = 0.92;
const REGROWN = 0.97;

/** The time share of an eased slide at which the mower has covered `f` of its distance. */
function easedTime(f: number) {
  const bez = (s: number, a: number, b: number) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, EASE[1], EASE[3]) < f) lo = mid; else hi = mid;
  }
  return bez((lo + hi) / 2, EASE[0], EASE[2]);
}

/** Every tile on the lap, the moment the mower reaches it, and which way it was cut. */
const MOWED = SLIDES.flatMap(([a, b], i) => {
  const [r0, c0] = CORNERS[i], [r1, c1] = CORNERS[i + 1];
  const steps = i === SLIDES.length - 1 ? LEN[i] - 1 : LEN[i];
  return Array.from({ length: steps + (i === 0 ? 1 : 0) }, (_, j) => {
    const k = i === 0 ? j : j + 1;
    const f = k / LEN[i];
    return {
      r: r0 + Math.sign(r1 - r0) * k,
      c: c0 + Math.sign(c1 - c0) * k,
      at: Number((a + (b - a) * easedTime(f)).toFixed(3)),
      across: r0 === r1,
    };
  });
});

/**
 * The motion keys: ease along each side and hold at each corner. Each hold straddles the corner by a hair, so the
 * mower turns to face its next side while it waits; after the lap a tiny tail turns it back to face the start.
 */
const EPS = 0.3 / S, TAIL = 0.02;
const PATH_LEN = TOTAL + TAIL;
const MOTION = (() => {
  const t: number[] = [0], p: number[] = [0];
  SLIDES.forEach(([a, b], i) => {
    t.push(a, b);
    p.push(i ? CUM[i] + EPS : 0, CUM[i + 1] - EPS);
  });
  t.push(0.82, 0.86, 1);
  p.push(TOTAL - EPS, PATH_LEN, PATH_LEN);
  return {
    keyTimes: t.join(";"),
    keyPoints: p.map((v) => Number((v / PATH_LEN).toFixed(5))).join(";"),
    keySplines: t.slice(1).map((_, i) => (i % 2 ? SPLINE : "0 0 1 1")).join(";"),
  };
})();

/** A bump at the end of every slide, then a happy hop when the lap is done. */
const POP = (() => {
  const t: number[] = [0], v: number[] = [1];
  for (const [, b] of SLIDES.slice(0, -1)) { t.push(b, b + 0.015, b + 0.04); v.push(1, 0.86, 1); }
  t.push(0.69, 0.73, 0.79, 1);
  v.push(1, 1.3, 1, 1);
  return { keyTimes: t.map((x) => Number(x.toFixed(3))).join(";"), values: v.join(";") };
})();

/** The saw blade's toothed rim. */
const TEETH = Array.from({ length: 14 }, (_, k) => {
  const a0 = (k / 14) * Math.PI * 2, a1 = ((k + 0.55) / 14) * Math.PI * 2;
  return `${Number((Math.cos(a0) * 13.3).toFixed(2))},${Number((Math.sin(a0) * 13.3).toFixed(2))} ${Number((Math.cos(a1) * 17).toFixed(2))},${Number((Math.sin(a1) * 17).toFixed(2))}`;
}).join(" ");

function CutPattern({ id, fill, across, line }: { id: string; fill: string; across: boolean; line: string }) {
  const stripes = [5, 13, 21, 29, 37].map((o) => (across ? `M0 ${o}H${S}` : `M${o} 0V${S}`)).join("");
  return (
    <pattern id={id} x={X0} y="0" width={S} height={S} patternUnits="userSpaceOnUse">
      <rect width={S} height={S} fill={fill} />
      <path d={stripes} stroke={line} strokeWidth="1" />
    </pattern>
  );
}

export default function MowbotPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {/* uncut grass: dark turf with tufts of blades */}
        <pattern id="mb-grass" x={X0} y="0" width={S} height={S} patternUnits="userSpaceOnUse">
          <rect width={S} height={S} fill={GRASS} />
          <path d="M5 14q1-4 0-8M9 30q2-5 1-9M18 22q-1-5 1-9M27 37q1-5 0-9M33 16q2-5 1-9M22 6q-1-3 0-5" stroke="#4cb444" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M13 11q1-4 0-7M3 36q1-5 0-8M24 28q2-4 1-8M36 30q-1-4 1-8M30 7q1-3 0-5M15 38q1-4 0-7" stroke="#3fa33a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M8 22q1-3 0-6M20 33q-1-4 0-7M31 24q1-4 0-7M38 11q-1-3 0-6" stroke="#23802a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </pattern>
        <CutPattern id="mb-cut-al" fill={LIGHT} across line="rgba(255,255,255,0.2)" />
        <CutPattern id="mb-cut-ad" fill={DARK} across line="rgba(30,90,20,0.14)" />
        <CutPattern id="mb-cut-dl" fill={LIGHT} across={false} line="rgba(255,255,255,0.2)" />
        <CutPattern id="mb-cut-dd" fill={DARK} across={false} line="rgba(30,90,20,0.14)" />
        <radialGradient id="mb-saw" cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#64748b" />
        </radialGradient>
        <radialGradient id="mb-body" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff8a65" />
          <stop offset="0.6" stopColor="#f4511e" />
          <stop offset="1" stopColor="#bf360c" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#mb-grass)" />

      {/* each tile on the lap turns to mowed stripes as the mower reaches it; all grow back at the end */}
      {MOWED.map(({ r, c, at, across }) => (
        <rect key={`${r}-${c}`} x={X0 + c * S} y={r * S} width={S} height={S} fill={`url(#mb-cut-${across ? "a" : "d"}${(r + c) % 2 ? "l" : "d"})`} opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${at};${Number((at + 0.025).toFixed(3))};${REGROW};${REGROWN};1`} {...loop} />
        </rect>
      ))}

      {/* the saw, bolted to the lawn in the middle of the lap */}
      <g transform={`translate(${cx(3)} ${cy(2)})`}>
        <ellipse cy="3" rx="17.5" ry="15.5" fill="rgba(30,20,10,0.5)" />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.6s" repeatCount="indefinite" />
          <polygon points={TEETH} fill="url(#mb-saw)" stroke="#334155" strokeWidth="1" />
          <path d="M9.4-3.6A10 10 0 0 1 7.7 6.4" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" fill="none" />
        </g>
        <circle r="4.8" fill="#ef4444" />
        <circle r="1.9" fill="#1f2937" />
      </g>

      {/* the mower: slides side to side around the lap, facing where it goes */}
      <g>
        <animateMotion
          path={`M${CORNERS.map(([r, c]) => `${cx(c)} ${cy(r)}`).join("L")}h${TAIL * S}`}
          keyPoints={MOTION.keyPoints}
          keyTimes={MOTION.keyTimes}
          calcMode="spline"
          keySplines={MOTION.keySplines}
          rotate="auto"
          {...loop}
        />
        <g>
          <animateTransform attributeName="transform" type="scale" values={POP.values} keyTimes={POP.keyTimes} {...loop} />
          <ellipse cy="9" rx="15" ry="6" fill="rgba(0,30,0,0.35)" />
          {[-1, 1].flatMap((sy) => [-1, 1].map((sx) => <rect key={`${sx}${sy}`} x={sx * 7.6 - 3.7} y={sy * 13.9 - 2.4} width="7.5" height="4.8" rx="1.7" fill="#1f2937" />))}
          <circle cy="2.5" r="14" fill="#7f1d1d" />
          <circle r="14" fill="url(#mb-body)" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="-2" r="7.1" fill="#fbe9e7" />
          <circle cx="-2" r="3.4" fill="#f4511e" />
          <rect x="6.1" y="-7.1" width="5.8" height="14.3" rx="2.7" fill="#1e293b" />
          <ellipse cx="9" cy="-3.4" rx="1.2" ry="1.7" fill="#67e8f9" />
          <ellipse cx="9" cy="3.4" rx="1.2" ry="1.7" fill="#67e8f9" />
          <circle cx="-9.4" r="1.6" fill="#facc15" />
        </g>
      </g>
    </svg>
  );
}
