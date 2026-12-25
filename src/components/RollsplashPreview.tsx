/** Card scene for Rollsplash: a soccer ball rolls through a hedge maze and fills the floor with lava. */
const DUR = 5.6;
const loop = { dur: `${DUR}s`, repeatCount: "indefinite" } as const;
const T = 34; // one tile

// The stops of the ball as tiles, and when it gets there (seconds). Between two rolls it rests for a moment.
const STOPS: [number, number][] = [[0, 4], [0, 0], [5, 0], [5, 4], [2, 4], [2, 2], [5, 2]];
const X = (x: number) => 28 + (x + 0.5) * T, Y = (y: number) => 15 + (y + 0.5) * T;
const rolls = STOPS.slice(1).map((to, i) => {
  const at = 0.35 + i * 0.68;
  return { from: STOPS[i], to, at, end: at + 0.42 };
});
const k = (s: number) => +(s / DUR).toFixed(3);
const times = `0;${rolls.map((r) => `${k(r.at)};${k(r.end)}`).join(";")};1`;
const places = [STOPS[0], ...rolls.flatMap((r) => [r.from, r.to]), STOPS[6]].map(([x, y]) => `${X(x)} ${Y(y)}`).join(";");
const FLOOR = `M${X(0)} ${Y(4)}V${Y(0)}H${X(5)}V${Y(4)}H${X(2)}V${Y(2)}H${X(5)}`;

export default function RollsplashPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="rs-hedge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c3fb4a" />
          <stop offset="1" stopColor="#93d822" />
        </linearGradient>
        <pattern id="rs-crack" width="26" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 6l8 5 9 -7 9 4M8 11l2 11M17 4V0M10 22l9 -6 7 3M0 17l10 5" fill="none" stroke="#ffb02e" strokeWidth="1.6" />
        </pattern>
      </defs>
      <rect width="260" height="200" fill="url(#rs-hedge)" />
      <g stroke="#7fc41c" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
        {[[12, 30], [8, 92], [14, 150], [246, 24], [242, 110], [248, 172], [96, 74], [92, 128], [150, 66], [205, 68], [60, 194], [180, 193]].map(([x, y]) => <path key={x + y} d={`M${x} ${y}l4 -7M${x + 6} ${y + 1}l2 -6`} />)}
      </g>
      {/* the sunken floor: a shaded edge, the dry tiles, then the lava that follows the ball */}
      <g fill="none" strokeLinejoin="round" strokeLinecap="square">
        <path d={FLOOR} stroke="#4a7f08" strokeWidth={T + 4} transform="translate(0 -2)" />
        <path d={FLOOR} stroke="#54494f" strokeWidth={T} />
        <path d={FLOOR} stroke="#3b3237" strokeWidth={T} strokeDasharray="1 33" strokeLinecap="butt" strokeDashoffset="-17" opacity="0.6" />
        <path d={`M${X(0)} ${Y(4)}v0.1`} stroke="#e8330e" strokeWidth={T} />
        {["#e8330e", "url(#rs-crack)"].map((paint) => rolls.map((r, i) => {
          const len = Math.abs(X(r.to[0]) - X(r.from[0])) + Math.abs(Y(r.to[1]) - Y(r.from[1]));
          return (
            <path key={paint + i} d={`M${X(r.from[0])} ${Y(r.from[1])}L${X(r.to[0])} ${Y(r.to[1])}`} stroke={paint} strokeWidth={T} strokeLinecap="butt" strokeDasharray={`${len + T / 2} 400`} strokeDashoffset={len + T / 2}>
              <animate attributeName="stroke-dashoffset" values={`${len + T / 2};${len + T / 2};0;0;${len + T / 2}`} keyTimes={`0;${k(r.at)};${k(r.end)};0.97;1`} {...loop} />
            </path>
          );
        }))}
      </g>
      {/* corners stay filled once the ball has been there */}
      {rolls.map((r, i) => (
        <g key={i} opacity="0">
          <animate attributeName="opacity" values="0;1;1;0" keyTimes={`0;${k(r.end)};0.97;1`} calcMode="discrete" {...loop} />
          {["#e8330e", "url(#rs-crack)"].map((paint) => <rect key={paint} x={X(r.to[0]) - T / 2} y={Y(r.to[1]) - T / 2} width={T} height={T} fill={paint} />)}
        </g>
      ))}

      <g transform={`translate(${X(0)} ${Y(4)})`}>
        <animateTransform attributeName="transform" type="translate" values={places} keyTimes={times} {...loop} />
        <ellipse cy="13" cx="3" rx="17" ry="9" fill="#17131a" opacity="0.4" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values={[0, ...rolls.flatMap((_, i) => [i * 300, (i + 1) * 300]), 1800].join(";")} keyTimes={times} {...loop} />
          <circle r="18" fill="#fff" stroke="#17131a" strokeWidth="1.5" />
          <path d="M0 -8l7.6 5.5 -2.9 9h-9.4l-2.9 -9z" fill="#17131a" />
          <path d="M0 -8v-9M7.6 -2.5l8.6 -3M4.7 6.5l5.4 7.4M-4.7 6.5l-5.4 7.4M-7.6 -2.5l-8.6 -3" stroke="#17131a" strokeWidth="1.8" />
          <path d="M-5 -17q5 4 10 0zM14.5 -9.5q-2 5 2.5 8zM12 12.5q-5 -1 -5.5 4.5zM-12 12.5q5 -1 5.5 4.5zM-14.5 -9.5q2 5 -2.5 8z" fill="#17131a" />
        </g>
        <ellipse cx="-6" cy="-9" rx="5" ry="3" fill="#fff" opacity="0.8" transform="rotate(-35 -6 -9)" />
      </g>
    </svg>
  );
}
