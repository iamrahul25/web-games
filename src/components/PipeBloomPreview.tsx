/** Card scene for Pipe Bloom: water runs from a tank through a pipe route into a flower bed, which blooms. */
const S = 34, X0 = 62, Y0 = 48;
const cx = (c: number) => X0 + c * S + S / 2;
const cy = (r: number) => Y0 + r * S + S / 2;
// the route: in at the left of row 1, up to row 0, across, down to row 2, out to the right
const ROUTE = `M${X0 - 14},${cy(1)} H${cx(1) - 17} Q${cx(1)},${cy(1)} ${cx(1)},${cy(1) - 17} V${cy(0) + 17} Q${cx(1)},${cy(0)} ${cx(1) + 17},${cy(0)} H${cx(3) - 17} Q${cx(3)},${cy(0)} ${cx(3)},${cy(0) + 17} V${cy(2) - 17} Q${cx(3)},${cy(2)} ${cx(3) + 17},${cy(2)} H${X0 + 4 * S + 16}`;
const DUR = "5s";
const TUBE: [number, string][] = [[15, "#2c4157"], [12.5, "#b6c6d6"], [8.5, "#eef4f9"], [5.5, "#1d2d40"]];
// spare pipes in the other cells: [r, c, d]
const SPARE: [number, number, string][] = [
  [0, 0, "M-17,0 H17"], [1, 2, "M0,-17 V17"], [2, 0, "M0,-17 Q0,0 17,0"], [2, 1, "M-17,0 H17 M0,0 V17"], [2, 2, "M0,-17 Q0,0 -17,0"], [1, 0, ""],
];

export default function PipeBloomPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="pb-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a6e76a" />
          <stop offset="1" stopColor="#4fb043" />
        </linearGradient>
        <radialGradient id="pb-tank" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#a5f3fc" />
          <stop offset="0.5" stopColor="#22b8f0" />
          <stop offset="1" stopColor="#0a6fb4" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#pb-bg)" />
      {[[20, 30], [40, 170], [230, 40], [120, 185], [200, 180], [15, 120], [245, 110]].map(([x, y], k) => (
        <path key={k} d={`M${x},${y} q-2,-6 -5,-9 M${x},${y} q0,-7 1,-11 M${x},${y} q2,-6 5,-8`} stroke="#2f8f2f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ))}
      {[[30, 60, "#f43f5e"], [225, 175, "#facc15"], [70, 180, "#a855f7"], [240, 20, "#fb923c"]].map(([x, y, c], k) => (
        <g key={k} transform={`translate(${x} ${y})`}>
          {[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={Math.cos(p * 1.257) * 4} cy={Math.sin(p * 1.257) * 4} r="3.4" fill={c as string} />)}
          <circle r="2.4" fill="#fde047" />
        </g>
      ))}
      {/* tray and tiles */}
      <rect x={X0 - 6} y={Y0 - 6} width={4 * S + 12} height={3 * S + 12} rx="10" fill="#9a6334" stroke="#6b3f17" strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, k) => {
        const r = Math.floor(k / 4), c = k % 4;
        return <rect key={k} x={X0 + c * S + 1.5} y={Y0 + r * S + 1.5} width={S - 3} height={S - 3} rx="5" fill={(r + c) % 2 ? "#fbe6b8" : "#fff1cf"} />;
      })}
      {SPARE.filter(([, , d]) => d).map(([r, c, d], k) => (
        <g key={k} transform={`translate(${cx(c)} ${cy(r)})`}>
          {TUBE.map(([w, col]) => <path key={col} d={d} stroke={col} strokeWidth={w} fill="none" />)}
          {k === 1 && <animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;90;90" keyTimes="0;0.7;0.8;1" dur={DUR} repeatCount="indefinite" />}
        </g>
      ))}
      <g transform={`translate(${cx(0)} ${cy(1)})`}>
        <ellipse rx="10" ry="7" fill="#9aa6b2" stroke="#4b5563" strokeWidth="1.5" />
        <path d="M-5,-3 q4,-3 8,-1" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.7" />
      </g>
      {/* the route */}
      {TUBE.map(([w, col]) => <path key={col} d={ROUTE} stroke={col} strokeWidth={w} fill="none" />)}
      <path d={ROUTE} stroke="#1593e6" strokeWidth="6" fill="none" pathLength={1} strokeDasharray="1 1">
        <animate attributeName="stroke-dashoffset" values="1;1;0;0;1" keyTimes="0;0.1;0.55;0.95;1" dur={DUR} repeatCount="indefinite" />
      </path>
      <path d={ROUTE} stroke="#fff" strokeWidth="1.3" fill="none" strokeDasharray="3 6" strokeLinecap="round" opacity="0.8">
        <animate attributeName="stroke-dashoffset" from="0" to="-18" dur="0.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;0.8;0.8;0" keyTimes="0;0.5;0.56;0.95;1" dur={DUR} repeatCount="indefinite" />
      </path>
      {/* tank */}
      <g transform={`translate(${X0 - 22} ${cy(1)})`}>
        <circle r="15" fill="url(#pb-tank)" stroke="#075985" strokeWidth="2.5" />
        <path d="M-9,3 q3,-3 6,0 t6,0 t6,0" stroke="#e0f7ff" strokeWidth="2" fill="none" strokeLinecap="round" />
        <g>
          <circle r="6" fill="none" stroke="#ef4444" strokeWidth="2.6" />
          <circle r="2" fill="#fde047" />
          <animateTransform attributeName="transform" type="rotate" values="0;0;300;300" keyTimes="0;0.02;0.12;1" dur={DUR} repeatCount="indefinite" />
        </g>
      </g>
      {/* flower bed */}
      <g transform={`translate(${X0 + 4 * S + 28} ${cy(2)})`}>
        <ellipse rx="17" ry="14" fill="#8a5a33" stroke="#5b3417" strokeWidth="2.5" />
        <ellipse rx="12" ry="9" fill="#3cbcf5" opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.55;0.6;0.95;1" dur={DUR} repeatCount="indefinite" />
        </ellipse>
        {[[-7, 2, "#f43f5e"], [6, 4, "#facc15"], [0, -5, "#a855f7"]].map(([x, y, c], k) => (
          <g key={k} transform={`translate(${x} ${y})`}>
            <path d="M0,4 V-9" stroke="#2f9e44" strokeWidth="2" />
            <g transform="translate(0 -11)">
              {[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={Math.cos(p * 1.257) * 3.4} cy={Math.sin(p * 1.257) * 3.4} r="3" fill={c as string} />)}
              <circle r="2" fill="#fde047" />
              <animateTransform attributeName="transform" type="scale" additive="sum" values="0.2;0.2;1.2;1;1;0.2" keyTimes={`0;${0.58 + k * 0.03};${0.64 + k * 0.03};${0.7 + k * 0.03};0.95;1`} dur={DUR} repeatCount="indefinite" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
