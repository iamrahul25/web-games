/** Card scene for Loop Line: a red train loops to wait while a blue one crosses its rails. */
function Rails({ d, color, dark }: { d: string; color: string; dark: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="rgba(10,50,70,.12)" strokeWidth="16" transform="translate(1.5 3)" />
      <path d={d} stroke={dark} strokeWidth="13" strokeDasharray="2.6 6.4" />
      <path d={d} stroke={color} strokeWidth="10" />
      <path d={d} stroke="#e8f8f9" strokeWidth="5.6" />
    </g>
  );
}
function Station({ x, y, fill, dark, label }: { x: number; y: number; fill: string; dark: string; label?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="4" cy="17" rx="19" ry="6" fill="rgba(10,40,60,.22)" />
      <path d="M-17 -13V13A17 4 0 0 0 17 13V-13z" fill={fill} />
      <ellipse cy="-13" rx="17" ry="4" fill="#fff" opacity=".55" stroke={dark} strokeWidth="1" />
      {label ? (
        <>
          <circle cy="3" r="9" fill="#fff" />
          <text y="7.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="#12304a" fontFamily="ui-rounded, system-ui, sans-serif">
            {label}
          </text>
        </>
      ) : (
        <circle cy="3" r="6.5" fill="none" stroke="#fff" strokeWidth="2" />
      )}
    </g>
  );
}

const RED = "M48 100 C 70 100 80 60 108 60 C 140 60 140 120 108 120 C 84 120 90 100 120 100 L 212 100";
const BLUE = "M164 24 L 164 176";

export default function LoopLinePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ll-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3f7f7" />
          <stop offset="1" stopColor="#bfe7ea" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#ll-bg)" />
      <Rails d={RED} color="#ef4444" dark="#b91c1c" />
      <Rails d={BLUE} color="#3b82f6" dark="#1d4ed8" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`r${i}`} x="-7" y="-5.5" width="14" height="11" rx="3" fill="#ef4444" stroke="#b91c1c">
          <animateMotion path={RED} dur="6s" begin={`${-i * 0.11}s`} repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
        </rect>
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={`b${i}`} x="-7" y="-5.5" width="14" height="11" rx="3" fill="#3b82f6" stroke="#1d4ed8">
          <animateMotion path={BLUE} dur="6s" begin={`${-i * 0.18 - 0.4}s`} repeatCount="indefinite" rotate="auto" />
        </rect>
      ))}
      <Station x={40} y={100} fill="#ef4444" dark="#b91c1c" label="4" />
      <Station x={222} y={100} fill="#ef4444" dark="#b91c1c" />
      <Station x={164} y={22} fill="#3b82f6" dark="#1d4ed8" label="3" />
      <Station x={164} y={178} fill="#3b82f6" dark="#1d4ed8" />
    </svg>
  );
}
