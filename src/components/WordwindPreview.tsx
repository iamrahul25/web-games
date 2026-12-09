/**
 * Card scene for Wordwind, using a real level (theme: Fruit). The board hides three words, each in its own
 * outlined region, starting at a dashed circle: PEAR, CHERRY and ORANGE. A finger traces them one by one.
 * Colours come from --ww-* in globals.css, so the board is light or dark with the site theme, like the game.
 */
const U = 40;
const X0 = 50;
const Y0 = 34;
const GRID = "RAYRPEERECHOGNAR";
// Cell order of each word, from its first letter.
const WORDS: { cells: number[]; color: string; at: number }[] = [
  { cells: [4, 5, 1, 0], color: "#34d399", at: 0.06 }, // PEAR
  { cells: [9, 10, 6, 7, 3, 2], color: "#fb7185", at: 0.3 }, // CHERRY
  { cells: [11, 15, 14, 13, 12, 8], color: "#fb923c", at: 0.56 }, // ORANGE
];
const REGION = Array.from({ length: 16 }, (_, i) => WORDS.findIndex((w) => w.cells.includes(i)));
const DRAW = 0.16;
const DUR = "7s";
const f = (n: number) => n.toFixed(3);
const pt = (i: number) => [X0 + (i % 4) * U + U / 2, Y0 + Math.floor(i / 4) * U + U / 2] as const;
const path = (cells: number[]) => cells.map((c, i) => `${i ? "L" : "M"}${pt(c)[0]} ${pt(c)[1]}`).join(" ");

/** Walls between cells of different words. */
function walls() {
  const out: string[] = [];
  for (let i = 0; i < 16; i++) {
    const x = i % 4, y = Math.floor(i / 4);
    if (x < 3 && REGION[i] !== REGION[i + 1]) out.push(`M${X0 + (x + 1) * U} ${Y0 + y * U}v${U}`);
    if (y < 3 && REGION[i] !== REGION[i + 4]) out.push(`M${X0 + x * U} ${Y0 + (y + 1) * U}h${U}`);
  }
  return out.join("");
}

export default function WordwindPreview() {
  return (
    <svg viewBox="0 0 260 200" className="ww-card h-full w-full" aria-hidden>
      <rect width="260" height="200" style={{ fill: "var(--ww-bg)" }} />
      {/* Theme */}
      <text x="112" y="21" textAnchor="end" fontSize="11" fontWeight="600" style={{ fill: "var(--ww-muted)" }} fontFamily="system-ui, sans-serif">
        Theme
      </text>
      <rect x="118" y="9" width="40" height="17" rx="8.5" style={{ fill: "var(--ww-accent)" }} />
      <text x="138" y="21" textAnchor="middle" fontSize="11" fontWeight="800" style={{ fill: "var(--ww-accent-fg)" }} fontFamily="system-ui, sans-serif">
        Fruit
      </text>

      <rect x={X0} y={Y0} width={4 * U} height={4 * U} style={{ fill: "var(--ww-cell)" }} />
      {[1, 2, 3].map((k) => (
        <g key={k} style={{ stroke: "var(--ww-grid)" }} strokeWidth="1">
          <line x1={X0 + k * U} y1={Y0} x2={X0 + k * U} y2={Y0 + 4 * U} />
          <line x1={X0} y1={Y0 + k * U} x2={X0 + 4 * U} y2={Y0 + k * U} />
        </g>
      ))}

      {/* Each word is traced from its first letter, then stays highlighted. */}
      {WORDS.map(({ cells, color, at }) => (
        <g key={color}>
          <path d={path(cells)} fill="none" stroke={color} strokeOpacity=".35" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1}>
            <animate attributeName="stroke-dashoffset" values="1;1;0;0;1;1" keyTimes={`0;${f(at)};${f(at + DRAW)};0.9;0.9;1`} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.88;0.9;0.97;1" dur={DUR} repeatCount="indefinite" />
          </path>
        </g>
      ))}

      {/* Dashed circles mark where each word starts; they go once the word is found. */}
      {WORDS.map(({ cells, color, at }) => (
        <circle key={color} cx={pt(cells[0])[0]} cy={pt(cells[0])[1]} r="14" fill="none" style={{ stroke: "var(--ww-accent)" }} strokeWidth="2.2" strokeDasharray="4 3">
          <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${f(at + DRAW)};${f(at + DRAW + 0.02)};0.95;1`} dur={DUR} repeatCount="indefinite" />
        </circle>
      ))}

      {GRID.split("").map((ch, i) => (
        <text key={i} x={pt(i)[0]} y={pt(i)[1] + 1} textAnchor="middle" dominantBaseline="central" fontSize="18" fontWeight="800" style={{ fill: "var(--ww-text)" }} fontFamily="system-ui, sans-serif">
          {ch}
        </text>
      ))}

      <path d={walls()} style={{ stroke: "var(--ww-wall)" }} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <rect x={X0} y={Y0} width={4 * U} height={4 * U} rx="3" fill="none" style={{ stroke: "var(--ww-wall)" }} strokeWidth="3.5" />

      {/* The finger that traces each word. */}
      {WORDS.map(({ cells, color, at }) => (
        <g key={color} opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(at - 0.01)};${f(at)};${f(at + DRAW)};${f(at + DRAW + 0.02)};1`} dur={DUR} repeatCount="indefinite" />
          <animateMotion path={path(cells)} keyPoints="0;0;1;1" keyTimes={`0;${f(at)};${f(at + DRAW)};1`} calcMode="linear" dur={DUR} repeatCount="indefinite" />
          <circle r="9" fill={color} opacity=".35" />
          <circle r="5" style={{ fill: "var(--ww-finger)" }} />
        </g>
      ))}
    </svg>
  );
}
