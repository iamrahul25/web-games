/** Card scene for Prism Pop: a glossy 8×8 board with a full row lighting up and a piece in the tray. */
const COLORS = ["#ff4d5e", "#ff9a2e", "#ffd23a", "#3ddc6f", "#22c9f0", "#4a6cff", "#b25cff", "#ff5cc8"];
const FILLED: [number, number, number][] = [
  [3, 0, 5], [3, 1, 5], [3, 2, 4], [3, 3, 4], [3, 4, 4], [3, 6, 7], [3, 7, 7],
  [4, 0, 6], [4, 1, 6], [4, 5, 0], [4, 6, 0], [5, 0, 3], [5, 1, 3], [5, 2, 3], [5, 5, 0], [5, 6, 1], [5, 7, 1],
  [2, 6, 2], [2, 7, 2], [1, 7, 2],
];

function Block({ x, y, s, c, glow }: { x: number; y: number; s: number; c: string; glow?: boolean }) {
  return (
    <g>
      <rect x={x + 0.6} y={y + 0.6} width={s - 1.2} height={s - 1.2} rx={s * 0.16} fill={c} />
      <rect x={x + 0.6} y={y + 0.6} width={s - 1.2} height={s - 2.2} rx={s * 0.16} fill={c} />
      <rect x={x + s * 0.2} y={y + s * 0.2} width={s * 0.6} height={s * 0.52} rx={s * 0.08} fill="rgba(255,255,255,.18)" />
      <rect x={x + s * 0.14} y={y + s * 0.1} width={s * 0.72} height={s * 0.1} rx={s * 0.05} fill="rgba(255,255,255,.4)" />
      <rect x={x + 0.6} y={y + s * 0.78} width={s - 1.2} height={s * 0.2} rx={s * 0.08} fill="rgba(0,0,0,.2)" />
      {glow && <rect x={x + 0.6} y={y + 0.6} width={s - 1.2} height={s - 1.2} rx={s * 0.16} fill="rgba(255,255,255,.35)" />}
    </g>
  );
}

export default function PrismPopPreview() {
  const s = 17, bx = 62, by = 18;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="pp-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2f8f" /><stop offset="1" stopColor="#0c0e30" /></linearGradient>
        <radialGradient id="pp-glow"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#pp-bg)" />
      <rect x={bx - 5} y={by - 5} width={s * 8 + 10} height={s * 8 + 10} rx="9" fill="#2f379e" stroke="#8f9cff" strokeOpacity=".5" />
      <rect x={bx - 1} y={by - 1} width={s * 8 + 2} height={s * 8 + 2} rx="6" fill="#10133f" />
      {Array.from({ length: 64 }, (_, i) => (
        <rect key={i} x={bx + (i % 8) * s + 1} y={by + Math.floor(i / 8) * s + 1} width={s - 2} height={s - 2} rx="3" fill="#1b1f5c" />
      ))}
      {FILLED.map(([r, c, k]) => (
        <Block key={`${r}-${c}`} x={bx + c * s} y={by + r * s} s={s} c={r === 3 ? "#ffd23a" : COLORS[k]} glow={r === 3} />
      ))}
      <Block x={bx + 5 * s} y={by + 3 * s} s={s} c="#ffd23a" glow />
      <rect x={bx - 10} y={by + 3 * s + 2} width={s * 8 + 20} height={s - 4} rx="6" fill="url(#pp-glow)" opacity=".55" />
      {[[bx + 2 * s, by + 6 * s], [bx + 3 * s, by + 6 * s], [bx + 3 * s, by + 7 * s]].map(([x, y]) => (
        <Block key={`${x}-${y}`} x={x} y={y} s={s} c="#22c9f0" />
      ))}
      {[[40, 40], [220, 60], [32, 150], [230, 160], [206, 26]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} fill="#fff6b0" />
      ))}
    </svg>
  );
}
