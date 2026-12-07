/** Card scene for Critter Crate: a cardboard crate half-filled with critters, one more waiting on the shelf. */
const C = 26;

function Eyes({ x, y, sleepy }: { x: number; y: number; sleepy?: boolean }) {
  return sleepy ? (
    <g stroke="#20170f" strokeWidth="1.6" fill="none" strokeLinecap="round">
      <path d={`M${x - 7} ${y} q2.5 2.5 5 0M${x + 2} ${y} q2.5 2.5 5 0`} />
    </g>
  ) : (
    <g>
      <circle cx={x - 4.5} cy={y} r="2.8" fill="#fff" />
      <circle cx={x + 4.5} cy={y} r="2.8" fill="#fff" />
      <circle cx={x - 4} cy={y + 0.4} r="1.7" fill="#17110c" />
      <circle cx={x + 5} cy={y + 0.4} r="1.7" fill="#17110c" />
    </g>
  );
}

export default function CritterCratePreview() {
  const ox = 66, oy = 22;
  const cell = (x: number, y: number) => [ox + x * C, oy + y * C];
  const [fx, fy] = cell(0, 0);
  const [px, py] = cell(2, 1);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#84bbb1" />
      <rect y="150" width="260" height="50" fill="#6b4529" />
      <path d="M0 150h260" stroke="#5f8f3c" strokeWidth="4" />
      <rect x={ox - 7} y={oy - 7} width={4 * C + 14} height={4 * C + 14} rx="3" fill="#d39a5c" stroke="#7a4a22" strokeWidth="1.5" transform="translate(-5 6)" opacity=".25" />
      <rect x={ox - 7} y={oy - 7} width={4 * C + 14} height={4 * C + 14} rx="3" fill="#d39a5c" stroke="#7a4a22" strokeWidth="1.5" />
      <rect x={ox - 3.5} y={oy - 3.5} width={4 * C + 7} height={4 * C + 7} fill="none" stroke="#a4672f" strokeWidth="4" strokeDasharray="1.5 2" />
      <rect x={ox} y={oy} width={4 * C} height={4 * C} fill="#5a3a2e" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={ox + (i % 4) * C + 1} y={oy + Math.floor(i / 4) * C + 1} width={C - 2} height={C - 2} fill="#62423a" stroke="rgba(0,0,0,.25)" />
      ))}
      {/* fox: L across the left */}
      <path d={`M${fx + 2} ${fy + 8} q0-6 6-6 h${C - 10} q6 0 6 6 v${2 * C - 6} h${C - 2} q6 0 6 6 v${C - 12} q0 6-6 6 h-${2 * C - 10} q-6 0-6-6z`} fill="#f58a37" stroke="#a9501b" strokeWidth="1.6" />
      <path d={`M${fx + 7} ${fy + 6} l3-8 l5 6z M${fx + 19} ${fy + 4} l5-6 l2 8z`} fill="#f58a37" stroke="#a9501b" strokeWidth="1.2" strokeLinejoin="round" />
      <ellipse cx={fx + 13} cy={fy + 19} rx="8" ry="4.5" fill="#fff4e4" />
      <Eyes x={fx + 13} y={fy + 12} sleepy />
      <circle cx={fx + 13} cy={fy + 17} r="1.6" fill="#2b1a12" />
      {/* panda: 2x2 block top right */}
      <circle cx={px + 9} cy={py - C} r="5.5" fill="#2b2b2b" />
      <circle cx={px + 2 * C - 5} cy={py - C} r="5.5" fill="#2b2b2b" />
      <rect x={px + 2} y={py - C + 2} width={2 * C - 4} height={2 * C - 4} rx="7" fill="#fbfaf5" stroke="#3a3a3a" strokeWidth="1.6" />
      <ellipse cx={px + C - 7} cy={py - C + 15} rx="4" ry="5" fill="#2b2b2b" />
      <ellipse cx={px + C + 7} cy={py - C + 15} rx="4" ry="5" fill="#2b2b2b" />
      <circle cx={px + C - 7} cy={py - C + 15} r="1.5" fill="#fff" />
      <circle cx={px + C + 7} cy={py - C + 15} r="1.5" fill="#fff" />
      <ellipse cx={px + C} cy={py - C + 22} rx="2.4" ry="1.6" fill="#1d1d1d" />
      <rect x={px + 4} y={py + C - 14} width={2 * C - 8} height="10" rx="5" fill="#2b2b2b" />
      {/* frog lifted in the air */}
      <g transform="translate(200 118) rotate(-8)">
        <ellipse cx="2" cy="30" rx="26" ry="5" fill="rgba(15,45,40,.25)" />
        <rect x="-26" y="-12" width="52" height="24" rx="8" fill="#86d44f" stroke="#3d8b23" strokeWidth="1.6" />
        <circle cx="13" cy="-12" r="6" fill="#86d44f" stroke="#3d8b23" strokeWidth="1.4" />
        <circle cx="24" cy="-12" r="6" fill="#86d44f" stroke="#3d8b23" strokeWidth="1.4" />
        <circle cx="13" cy="-12" r="3.6" fill="#fff" />
        <circle cx="24" cy="-12" r="3.6" fill="#fff" />
        <circle cx="13.5" cy="-11" r="2" fill="#17110c" />
        <circle cx="24.5" cy="-11" r="2" fill="#17110c" />
        <path d="M11 1 q7 6 14 0" stroke="#20170f" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>
      <path d={`M${ox + 2 * C + 6} ${oy + 3 * C + 4}h${C - 2}`} stroke="rgba(255,246,214,.6)" strokeWidth="1" />
    </svg>
  );
}
