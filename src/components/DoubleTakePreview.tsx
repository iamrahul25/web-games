/** Card scene for Double Take: two little park pictures, one with a circled difference. */
const K = "#3b2f2f";

function Scene({ y, sunFace, apple }: { y: number; sunFace: boolean; apple: boolean }) {
  return (
    <g transform={`translate(30 ${y})`}>
      <rect width="200" height="82" rx="10" fill="#bfe6ff" />
      <path d="M0 52c40-16 80-16 110-4s60-14 90-4v38H0z" fill="#8fd16b" />
      <circle cx="166" cy="22" r="11" fill="#ffd43b" stroke={K} strokeWidth="1.6" />
      {sunFace && <path d="M161 21h.1M171 21h.1M162 26q4 3 8 0" stroke={K} strokeWidth="1.8" strokeLinecap="round" fill="none" />}
      <path d="M44 14c-8 0-14 6-14 14 0 6 4 10 8 12h18c6-2 10-6 10-12 0-8-6-14-14-14z" fill="#69db7c" stroke={K} strokeWidth="1.6" />
      <path d="M44 40v18" stroke="#9c6b3f" strokeWidth="5" />
      {apple && <circle cx="38" cy="26" r="3.2" fill="#ff5c5c" stroke={K} strokeWidth="1" />}
      <circle cx="50" cy="22" r="3.2" fill="#ff5c5c" stroke={K} strokeWidth="1" />
      <path d="M96 22c-6 0-8-7-2-8 0-6 8-8 12-4 3-6 13-6 14 1 6-1 9 6 4 11z" fill="#fff" stroke={K} strokeWidth="1.4" />
      <path d="M120 60h30M124 52h22" stroke="#a0612f" strokeWidth="4" strokeLinecap="round" />
      <path d="M124 60v10M146 60v10" stroke={K} strokeWidth="2" />
      <rect width="200" height="82" rx="10" fill="none" stroke="#fff" strokeWidth="4" />
    </g>
  );
}

export default function DoubleTakePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dt-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe7d6" /><stop offset=".5" stopColor="#f6dcff" /><stop offset="1" stopColor="#d9ecff" /></linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#dt-bg)" />
      <Scene y={12} sunFace apple />
      <Scene y={104} sunFace={false} apple />
      <circle cx="196" cy="126" r="17" fill="rgba(47,191,113,.15)" stroke="#2fbf71" strokeWidth="3.5" />
    </svg>
  );
}
