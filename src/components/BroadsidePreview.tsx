/** Card scene for Broadside: a top-down patch of chart grid with a cruiser under fire. A shell arcs in, the target
    square flashes, and a sight bracket hunts across the grid between misses and burning hits. */
const CELL = 26;
const X0 = 26;
const Y0 = 16;
const at = (c: number, r: number) => ({ x: X0 + c * CELL + CELL / 2, y: Y0 + r * CELL + CELL / 2 });

const MISSES: [number, number][] = [[1, 1], [6, 0], [3, 5], [7, 4], [0, 4], [5, 2]];
const HITS: [number, number][] = [[3, 2], [4, 2]];

export default function BroadsidePreview() {
  const target = at(2, 2);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#060d14" />
      <rect x={X0} y={Y0} width={CELL * 8} height={CELL * 7} fill="#0a2536" />
      {/* grid */}
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`v${i}`} x1={X0 + i * CELL} y1={Y0} x2={X0 + i * CELL} y2={Y0 + CELL * 7} stroke="#96cdeb" strokeOpacity={i % 8 === 0 ? 0.3 : 0.1} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <line key={`h${i}`} x1={X0} y1={Y0 + i * CELL} x2={X0 + CELL * 8} y2={Y0 + i * CELL} stroke="#96cdeb" strokeOpacity={i % 7 === 0 ? 0.3 : 0.1} />
      ))}
      {"ABCDEFGH".split("").map((l, i) => (
        <text key={l} x={X0 + i * CELL + CELL / 2} y={Y0 - 4} fill="#a0bcd2" fillOpacity=".6" fontSize="7" fontFamily="ui-monospace, monospace" textAnchor="middle">
          {l}
        </text>
      ))}

      {/* a carrier at rest, undiscovered */}
      <g opacity=".9">
        <path d={`M${X0 + 5 * CELL + 3} ${Y0 + 5 * CELL + 4} h${CELL * 2.2} q${CELL * 0.6} 0 ${CELL * 0.75} ${CELL / 2 - 4} q-${CELL * 0.15} ${CELL / 2 - 4} -${CELL * 0.75} ${CELL / 2 - 4} h-${CELL * 2.2} z`} fill="#434c55" stroke="#1b232b" />
        <line x1={X0 + 5 * CELL + 8} y1={Y0 + 5.5 * CELL} x2={X0 + 7.6 * CELL} y2={Y0 + 5.5 * CELL} stroke="#fff" strokeOpacity=".4" strokeDasharray="4 3" />
        <rect x={X0 + 6.7 * CELL} y={Y0 + 5 * CELL + 5} width="14" height="5" fill="#8693a0" />
      </g>

      {/* the cruiser being hunted: two hits burning */}
      <path d={`M${X0 + 2 * CELL + 4} ${Y0 + 2 * CELL + 6} h${CELL * 1.7} q${CELL * 0.9} 0 ${CELL * 1.15} ${CELL / 2 - 6} q-${CELL * 0.25} ${CELL / 2 - 6} -${CELL * 1.15} ${CELL / 2 - 6} h-${CELL * 1.7} q-3 0 -3 -4 v-${CELL - 20} q0 -4 3 -4 z`} fill="#6d7a86" stroke="#1b232b" />
      <rect x={X0 + 3 * CELL - 2} y={Y0 + 2 * CELL + 9} width="16" height="8" rx="2" fill="#8a97a3" />
      <circle cx={X0 + 4.3 * CELL} cy={Y0 + 2.5 * CELL} r="4" fill="#56626d" />
      <line x1={X0 + 4.3 * CELL} y1={Y0 + 2.5 * CELL} x2={X0 + 4.3 * CELL + 10} y2={Y0 + 2.5 * CELL} stroke="#262e36" strokeWidth="2" />

      {MISSES.map(([c, r]) => {
        const p = at(c, r);
        return (
          <g key={`m${c}${r}`}>
            <circle cx={p.x} cy={p.y} r="5" fill="#dfe9f0" fillOpacity=".15" />
            <circle cx={p.x} cy={p.y} r="2.4" fill="#dfe9f0" />
          </g>
        );
      })}
      {HITS.map(([c, r], i) => {
        const p = at(c, r);
        return (
          <g key={`h${c}${r}`}>
            <circle cx={p.x} cy={p.y} r="8" fill="#140c08" fillOpacity=".55" />
            <circle cx={p.x} cy={p.y} r="5" fill="#ff8a3a">
              <animate attributeName="r" values="4;6;4.5;5.5;4" dur={`${0.7 + i * 0.15}s`} repeatCount="indefinite" />
              <animate attributeName="fill-opacity" values=".9;.6;1;.7;.9" dur={`${0.7 + i * 0.15}s`} repeatCount="indefinite" />
            </circle>
            <circle cx={p.x + 1} cy={p.y - 1} r="2" fill="#ffe7b0" />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={p.x} cy={p.y} r="3" fill="#2a2e34">
                <animate attributeName="cy" values={`${p.y};${p.y - 22}`} dur="2.2s" begin={`${k * 0.7 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="cx" values={`${p.x};${p.x + 10}`} dur="2.2s" begin={`${k * 0.7 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="r" values="3;9" dur="2.2s" begin={`${k * 0.7 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="fill-opacity" values=".6;0" dur="2.2s" begin={`${k * 0.7 + i * 0.3}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        );
      })}

      {/* incoming shell and its strike on C3 */}
      <path id="bs-arc" d={`M 250 190 Q 180 10 ${target.x} ${target.y}`} fill="none" />
      <circle r="3" fill="#fff6dc">
        <animateMotion dur="3s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.3;1" calcMode="linear">
          <mpath href="#bs-arc" />
        </animateMotion>
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.3;.31;1" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx={target.x} cy={target.y} r="0" fill="#ffd27a">
        <animate attributeName="r" values="0;0;22;0;0" keyTimes="0;.3;.36;.5;1" dur="3s" repeatCount="indefinite" />
        <animate attributeName="fill-opacity" values="0;0;.85;0;0" keyTimes="0;.3;.34;.5;1" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx={target.x} cy={target.y} r="0" fill="none" stroke="#ffbe78" strokeWidth="2">
        <animate attributeName="r" values="0;0;30" keyTimes="0;.3;.6" dur="3s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0;0;.9;0" keyTimes="0;.3;.32;.6" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx={target.x} cy={target.y} r="7" fill="none" stroke="#ff4a3d" strokeWidth="2.4" opacity="0">
        <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.34;.4;1" dur="3s" repeatCount="indefinite" />
      </circle>

      {/* sight bracket hunting the grid */}
      <g stroke="#ffb020" strokeWidth="2" fill="none">
        <animateTransform attributeName="transform" type="translate" values={`${CELL * 4} ${CELL * 3};${CELL * 4} ${CELL * 3};${CELL * 1} ${CELL * 3};${CELL * 1} ${CELL * 3};${CELL * 4} ${CELL * 3}`} keyTimes="0;.45;.6;.9;1" dur="4s" repeatCount="indefinite" />
        <path d={`M${X0 + 2} ${Y0 + 8} v-6 h6 M${X0 + CELL - 8} ${Y0 + 2} h6 v6 M${X0 + CELL - 2} ${Y0 + CELL - 8} v6 h-6 M${X0 + 8} ${Y0 + CELL - 2} h-6 v-6`} />
      </g>

      <g transform="translate(222 52)" fontFamily="ui-monospace, monospace" fontSize="7" fill="#8fa5b9">
        <text y="0">SHOTS</text>
        <text y="12" fill="#e6eef5" fontSize="11" fontWeight="700">14</text>
        <text y="32">HITS</text>
        <text y="44" fill="#ff4a3d" fontSize="11" fontWeight="700">3</text>
        <text y="64">AFLOAT</text>
        <text y="76" fill="#ffb020" fontSize="11" fontWeight="700">5</text>
      </g>
    </svg>
  );
}
