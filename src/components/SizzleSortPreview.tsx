/** Card scene for Sizzle Sort: two grills under a market awning; a corn skewer moves over to make three of a kind, and they are served. */
const DUR = "5.5s";

function Grill({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="50" cy="64" rx="50" ry="6" fill="rgba(30,10,5,.45)" />
      <rect width="100" height="62" rx="8" fill="url(#ss-case)" stroke="#17181c" strokeWidth="2" />
      <rect x="6" y="6" width="88" height="48" rx="5" fill="url(#ss-fire)" stroke="#0d0605" strokeWidth="1.5" />
      {[22, 38].map((yy) => (
        <path key={yy} d={`M6 ${yy}h88`} stroke="#121214" strokeWidth="4" />
      ))}
      {[20.7, 35.3, 50, 64.7, 79.3].map((xx) => (
        <path key={xx} d={`M${xx} 6v48`} stroke="#2a2c31" strokeWidth="3" />
      ))}
    </g>
  );
}

function Corn({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-1 30v16" stroke="#e8b67c" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="-7" y="0" width="14" height="38" rx="7" fill="#ffd23a" stroke="#3a1a0c" strokeWidth="1.6" />
      {[6, 12, 18, 24, 30].map((yy) => (
        <path key={yy} d={`M-5 ${yy}h10`} stroke="#d18a12" strokeWidth="1" />
      ))}
      <path d="M-5 32c-4 4-2 10 3 12M5 32c4 4 2 10-3 12" fill="#6cb83e" stroke="#3a1a0c" strokeWidth="1.2" />
    </g>
  );
}

function Sausage({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 34v12" stroke="#e8b67c" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="-6" y="0" width="12" height="38" rx="6" fill="#c8452c" stroke="#3a1a0c" strokeWidth="1.6" />
      {[9, 17, 25].map((yy) => (
        <path key={yy} d={`M-4 ${yy + 3}l8-4`} stroke="#6a1608" strokeWidth="1.6" strokeLinecap="round" />
      ))}
    </g>
  );
}

export default function SizzleSortPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ss-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a3f1d" /><stop offset="1" stopColor="#4a2210" /></linearGradient>
        <linearGradient id="ss-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d717b" /><stop offset="1" stopColor="#2a2c31" /></linearGradient>
        <radialGradient id="ss-fire" cx=".5" cy=".55" r=".7"><stop offset="0" stopColor="#ff8a2a" /><stop offset=".55" stopColor="#b8360c" /><stop offset="1" stopColor="#3a1206" /></radialGradient>
        <radialGradient id="ss-glow"><stop offset="0" stopColor="#fff3a0" /><stop offset="1" stopColor="#fff3a0" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#ss-wood)" />
      {[60, 100, 140, 180].map((y) => (
        <path key={y} d={`M0 ${y}h260`} stroke="rgba(40,15,5,.5)" strokeWidth="1.5" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${i * 28 - 4} 0h28v26a14 14 0 0 1-28 0z`} fill={i % 2 ? "#fff1d6" : "#e2462a"} />
      ))}
      {[30, 95, 165, 230].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="56" r="13" fill="url(#ss-glow)" opacity=".5">
            <animate attributeName="opacity" values=".35;.65;.4;.55;.35" dur={`${1.6 + i * 0.3}s`} repeatCount="indefinite" />
          </circle>
          <ellipse cx={x} cy="56" rx="6" ry="7" fill={["#ff4f3a", "#ffb21e", "#ff7ac0", "#7fd36a"][i]} stroke="#2a120a" strokeWidth="1" />
        </g>
      ))}
      <Grill x={18} y={92} />
      <Grill x={142} y={92} />
      {/* Smoke curling up off both grills. */}
      {[[50, 0], [100, -1.2], [170, -0.6], [214, -1.8]].map(([x, d]) => (
        <circle key={x} cx={x} cy="96" r="4" fill="#fff" opacity="0">
          <animate attributeName="cy" values="96;60" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
          <animate attributeName="r" values="3;9" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;.35;0" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <Sausage x={46} y={100} />
      <Sausage x={90} y={100} />
      <circle cx="192" cy="118" r="40" fill="url(#ss-glow)" opacity="0">
        <animate attributeName="opacity" values="0;0;.8;.8;0;0" keyTimes="0;0.45;0.5;0.62;0.72;1" dur={DUR} repeatCount="indefinite" />
      </circle>
      {/* Once three match, they are served: they pop up off the grill and vanish. */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -16;0 -16;0 0" keyTimes="0;0.6;0.7;0.95;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.62;0.7;0.95;1" dur={DUR} repeatCount="indefinite" />
        <Corn x={172} y={98} />
        <Corn x={212} y={98} />
      </g>
      {/* The corn on the left grill is moved over to finish the matching three. */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="68 98;68 98;68 78;130 40;192 82;192 92;192 92;192 76;192 76;68 98;68 98"
          keyTimes="0;0.15;0.22;0.32;0.42;0.46;0.6;0.7;0.95;0.96;1"
          dur={DUR}
          repeatCount="indefinite"
        />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.62;0.7;0.96;1" dur={DUR} repeatCount="indefinite" />
        <Corn x={0} y={0} />
      </g>
      {[[160, 86], [226, 84], [192, 72], [240, 120], [146, 124]].map(([x, y], i) => (
        <path key={x} d={`M${x} ${y - 6}l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z`} fill="#fff3a0" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes={`0;${(0.46 + i * 0.02).toFixed(2)};${(0.52 + i * 0.02).toFixed(2)};0.6;0.66;0.74;1`} dur={DUR} repeatCount="indefinite" />
        </path>
      ))}
    </svg>
  );
}
