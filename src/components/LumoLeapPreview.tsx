/** Card scene for Lumo Leap: a Lumo hops from a garden across two bug roads, rides a lily pad and lands in the next garden, with the Gloom behind. The four lanes repeat, so the loop has no seam. */
const SECONDS = 6;
const DUR = `${SECONDS}s`;
const LANE = 34;
const X = 130; // where the Lumo hops
const at = (...t: number[]) => t.map((s) => (s / SECONDS).toFixed(4)).join(";");

/** When the Lumo takes off for the next lane (s), and how long a hop takes. */
const HOPS = [1.2, 2.4, 3.6, 5.1];
const HOP = 0.3;
const RIDE = 24; // how far the pad carries it before the last hop

/** Something that crosses a lane over and over: `gap` px apart, at x when the loop starts. */
function Traffic({ x, gap, secs, left = false, children }: { x: number; gap: number; secs: number; left?: boolean; children: React.ReactNode }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={left ? `0 0;${-gap} 0` : `0 0;${gap} 0`} dur={`${secs}s`} repeatCount="indefinite" />
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${x + k * gap} 0)`}>
          {children}
        </g>
      ))}
    </g>
  );
}

function Bug({ shell, dark, left = false }: { shell: string; dark: string; left?: boolean }) {
  return (
    <g transform={left ? "scale(-1 1)" : undefined}>
      <ellipse cy="9" rx="20" ry="4" fill="#5b3050" opacity="0.25" />
      <path d="M-11 6v5M0 7v5M11 6v5" stroke="#2a1a4a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="17" cy="0" r="7.5" fill="#3a2a5a" />
      <path d="M21 -6q3 -6 7 -6M17 -7q1 -6 5 -8" fill="none" stroke="#2a1a4a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-19 7a19 18 0 0 1 36 0Z" fill={shell} />
      <path d="M-14 -3a19 18 0 0 1 12 -7" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="-9" cy="1" r="2.6" fill={dark} />
      <circle cx="0" cy="-4" r="2.8" fill={dark} />
      <circle cx="8" cy="2" r="2.6" fill={dark} />
      <circle cx="20" cy="-1.5" r="2.4" fill="#fff" />
      <circle cx="20.8" cy="-1.3" r="1.2" fill="#2a1a4a" />
    </g>
  );
}

const Tree = ({ x, c }: { x: number; c: string }) => (
  <g transform={`translate(${x} 0)`}>
    <ellipse cy="9" rx="15" ry="4" fill="#2f7a63" opacity="0.35" />
    <rect x="-3" y="-6" width="6" height="16" rx="2" fill="#8d5a5a" />
    <circle cx="-7" cy="-12" r="10" fill={c} />
    <circle cx="8" cy="-11" r="9" fill={c} />
    <circle cx="0" cy="-20" r="11" fill={c} />
    <circle cx="-4" cy="-23" r="3.4" fill="#fff" opacity="0.35" />
  </g>
);

const Flower = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g fill={c}>
    <circle cx={x - 2} cy={y} r="1.9" />
    <circle cx={x + 2} cy={y} r="1.9" />
    <circle cx={x} cy={y - 2} r="1.9" />
    <circle cx={x} cy={y + 2} r="1.9" />
    <circle cx={x} cy={y} r="1.3" fill="#ffcf5c" />
  </g>
);

/** One lane, drawn around its middle. */
function Lane({ row }: { row: number }) {
  const kind = ((row % 4) + 4) % 4, top = -LANE / 2;
  if (kind === 0)
    return (
      <g>
        <rect x="-10" y={top} width="280" height={LANE + 5} fill="#58b293" />
        <rect x="-10" y={top} width="280" height={LANE} fill="#7fd6b2" />
        {[0, 2, 4, 6].map((i) => (
          <rect key={i} x={3 + i * 34} y={top} width="34" height={LANE} fill="#8fe0bf" opacity="0.6" />
        ))}
        <Flower x={88} y={6} c="#fff6e0" />
        <Flower x={171} y={-6} c="#ff8fa8" />
        <Flower x={186} y={9} c="#fff6e0" />
        <Tree x={28} c="#ff9db8" />
        <Tree x={222} c="#ff86a5" />
        <g transform="translate(62 2)">
          <ellipse rx="11" ry="8" fill="#c9bfd6" />
          <ellipse cx="-3" cy="-3" rx="4" ry="2" fill="#fff" opacity="0.5" />
        </g>
      </g>
    );
  if (kind === 3)
    return (
      <g>
        <rect x="-10" y={top} width="280" height={LANE} fill="#3fa9de" />
        {[[20, -9], [75, 9], [128, -10], [190, 8], [238, -6]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}h16`} stroke="#c9efff" strokeOpacity="0.7" strokeWidth="2.4" strokeLinecap="round" />
        ))}
        <Traffic x={52} gap={120} secs={6}>
          <ellipse cy="4" rx="26" ry="10" fill="#1f6f9c" opacity="0.4" />
          <path d="M-24 0a24 10.5 0 1 0 48 0a24 10.5 0 0 0 -44 -5.500l20 5.500Z" fill="#6ccf83" />
          <path d="M-15 3h30M-8 7h20" stroke="#3f9a6a" strokeWidth="1.6" strokeLinecap="round" />
        </Traffic>
      </g>
    );
  return (
    <g>
      <rect x="-10" y={top} width="280" height={LANE} fill={kind === 1 ? "#e8a17c" : "#df9672"} />
      <path d={`M-4 ${top}H270`} stroke="#ffd9b8" strokeWidth="2.6" strokeDasharray="16 15" />
      {kind === 1 ? (
        <Traffic x={93.5} gap={150} secs={3}>
          <Bug shell="#f0564f" dark="#5a1830" />
        </Traffic>
      ) : (
        <Traffic x={140} gap={150} secs={2} left>
          <Bug shell="#ffc23d" dark="#8a4a12" left />
        </Traffic>
      )}
    </g>
  );
}

const scroll = HOPS.flatMap((_, i) => [`0 ${i * LANE}`, `0 ${(i + 1) * LANE}`]);
const times = HOPS.flatMap((t) => [t, t + HOP]);
/** The arc of a hop: three key frames for each. */
const arc = HOPS.concat(5.6).map((t, i) => (i === 4 ? [t, 0.24, 8] : [t, HOP, 17]));

export default function LumoLeapPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ll-far" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe3cb" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffe3cb" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ll-lumo" cx="0.36" cy="0.26" r="0.85">
          <stop offset="0" stopColor="#8df0c8" />
          <stop offset="0.6" stopColor="#5fd3a4" />
          <stop offset="1" stopColor="#3fae85" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="#7fd6b2" />

      <g>
        <animateTransform attributeName="transform" type="translate" values={["0 0", ...scroll, `0 ${4 * LANE}`].join(";")} keyTimes={at(0, ...times, SECONDS)} dur={DUR} repeatCount="indefinite" />
        {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2].map((row) => (
          <g key={row} transform={`translate(0 ${142 - row * LANE})`}>
            <Lane row={row} />
            {/* a spark on the second road, picked up on the way */}
            {((row % 4) + 4) % 4 === 2 && row > 0 && (
              <path d="M130 -13l3 7.500l7.5 3l-7.5 3l-3 7.500l-3 -7.500l-7.5 -3l7.5 -3Z" fill="#ffd24a" stroke="#c9730f" strokeWidth="1.4" strokeLinejoin="round">
                {row === 2 && <animate attributeName="opacity" values="1;0;0" keyTimes={at(0, 2.62, SECONDS)} calcMode="discrete" dur={DUR} repeatCount="indefinite" />}
              </path>
            )}
          </g>
        ))}
      </g>
      <rect width="260" height="64" fill="url(#ll-far)" />

      {/* the Lumo: x follows the pad on the river, then hops back */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${X} 0;${X} 0;${X + RIDE} 0;${X + RIDE} 0;${X} 0;${X} 0`} keyTimes={at(0, 3.9, 5.1, 5.6, 5.84, SECONDS)} dur={DUR} repeatCount="indefinite" />
        <ellipse cy="150" rx="13" ry="4" fill="#2a1a4a" opacity="0.28" />
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={["0 0", ...arc.flatMap(([, , h]) => ["0 0", `0 ${-h}`, "0 0"]), "0 0"].join(";")}
            keyTimes={at(0, ...arc.flatMap(([t, d]) => [t, t + d / 2, t + d]), SECONDS)}
            calcMode="spline"
            keySplines={["0 0 1 1", ...arc.flatMap(() => ["0 0 0.4 1", "0.6 0 1 1", "0 0 1 1"])].join(";")}
            dur={DUR}
            repeatCount="indefinite"
          />
          <g transform="translate(0 133)">
            <ellipse cx="-7" cy="16" rx="5.5" ry="3.5" fill="#3fae85" />
            <ellipse cx="7" cy="16" rx="5.5" ry="3.5" fill="#3fae85" />
            <path d="M0 -15v-7" stroke="#3f9a6a" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="-7" cy="-24" rx="8" ry="3.6" fill="#8fe07a" transform="rotate(22 -7 -24)" />
            <ellipse cx="7" cy="-24" rx="8" ry="3.6" fill="#6fcf6a" transform="rotate(-22 7 -24)" />
            <ellipse rx="18" ry="17" fill="url(#ll-lumo)" />
            <ellipse cy="6" rx="12" ry="9.5" fill="#d5f6e6" />
            <g fill="#2a1a4a">
              <ellipse cx="-6.5" cy="-3" rx="2.5" ry="3.5" />
              <ellipse cx="6.5" cy="-3" rx="2.5" ry="3.5" />
            </g>
            <circle cx="-7.3" cy="-4.3" r="1" fill="#fff" />
            <circle cx="5.7" cy="-4.3" r="1" fill="#fff" />
            <path d="M-2.2 1q2.2 2.2 4.4 0" fill="none" stroke="#2a1a4a" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="-11.5" cy="1.5" rx="2.5" ry="1.7" fill="#ff8fa0" />
            <ellipse cx="11.5" cy="1.5" rx="2.5" ry="1.7" fill="#ff8fa0" />
          </g>
        </g>
      </g>

      {/* the Gloom */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 2;0 -4;0 2" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
        <path d="M-10 212V190q12 -13 26 -4q10 -15 28 -5q14 -12 30 1q15 -13 31 0q14 -14 31 -1q15 -12 30 1q14 -13 30 0q14 -11 28 3q14 -10 46 6V212Z" fill="#7b5cff" opacity="0.5" />
        <path d="M-10 214V197q14 -11 28 -3q14 -12 30 0q14 -10 30 1q16 -12 32 0q16 -11 32 0q15 -10 30 0q15 -11 30 1q14 -9 66 4V214Z" fill="#2e1a5c" />
        <g fill="#ffe36b">
          <ellipse cx="121" cy="196" rx="3.6" ry="2.6" />
          <ellipse cx="139" cy="196" rx="3.6" ry="2.6" />
        </g>
      </g>
    </svg>
  );
}
