/** Card scene for Deedhaven: the otter's boat rocks in along the pier, a house grows floor by floor, and a lantern lights up. Then it starts over. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const INK = "#26313f";

/** A floor drops onto the house at its moment, and goes when the scene starts over. */
function Floor({ y, at, fill }: { y: number; at: number; fill: string }) {
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${at};${at + 0.02};0.93;0.96;1`} {...loop} />
      <animateTransform attributeName="transform" type="translate" values="0 -26;0 -26;0 3;0 0;0 0" keyTimes={`0;${at};${at + 0.05};${at + 0.07};1`} {...loop} />
      <rect x="-25" y={y} width="50" height="15" fill={fill} />
      <rect x="-27" y={y + 13} width="54" height="3" fill="#4b3391" />
      {[-19, -4.5, 10].map((x) => (
        <rect key={x} x={x} y={y + 3.5} width="9" height="7" rx="1" fill="#fff3c4" />
      ))}
    </g>
  );
}

function Cottage({ x, roof, deep, wall }: { x: number; roof: string; deep: string; wall: string }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <rect x="-34" y="-8" width="68" height="24" rx="11" fill="#fffdf6" />
      <rect x="-34" y="4" width="68" height="12" rx="6" fill={wall} />
      <rect x="-21" y="-29" width="42" height="27" fill={wall} />
      <path d="M-5-2V-13Q-5-18 0-18T5-13V-2Z" fill={deep} />
      <path d="M-27-29Q-27-50 0-50T27-29Z" fill={roof} />
      <path d="M0-29V-49M0-29L-15-45M0-29L15-45" stroke={deep} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export default function DeedhavenPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#0c6f7d" />
      <circle cx="130" cy="78" r="92" fill="#1a9aa3" />
      {/* the compass rose on the water */}
      <g transform="translate(130 78)" fill="#fff" opacity="0.16">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 45})`} d={`M0 0L7-20L0 ${i % 2 ? -52 : -80}L-7-20Z`} />
        ))}
        <circle r="86" fill="none" stroke="#fff" strokeWidth="2.5" />
      </g>
      <rect y="158" width="260" height="10" fill="#d9a86c" />
      <path d="M0 163H260" stroke="#8a6234" strokeWidth="2" strokeDasharray="7 5" />

      <Cottage x={42} roof="#4fae62" deep="#20693a" wall="#cfeecb" />
      <Cottage x={218} roof="#e5679d" deep="#95305f" wall="#ffd6e6" />

      {/* the house in the middle grows */}
      <g transform="translate(130 150)">
        <rect x="-41" y="-8" width="82" height="24" rx="11" fill="#fffdf6" />
        <rect x="-41" y="4" width="82" height="12" rx="6" fill="#ddd2fa" />
        <rect x="-25" y="-27" width="50" height="25" fill="#ddd2fa" />
        <path d="M-6-2V-13Q-6-19 0-19T6-13V-2Z" fill="#4b3391" />
        <Floor y={-42} at={0.36} fill="#8a6ad6" />
        <Floor y={-57} at={0.48} fill="#ddd2fa" />
        <Floor y={-72} at={0.6} fill="#8a6ad6" />
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 -27;0 -27;0 -42;0 -42;0 -57;0 -57;0 -72;0 -72;0 -27;0 -27"
            keyTimes="0;0.33;0.37;0.45;0.49;0.57;0.61;0.93;0.97;1"
            {...loop}
          />
          <path d="M-31 0L-17-24H17L31 0Z" fill="#8a6ad6" />
          <circle cy="-11" r="8.5" fill="#fff3c4" />
          <path d="M0-16V-11L4-9" fill="none" stroke="#4b3391" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>

      {/* the lantern */}
      <g transform="translate(186 40)">
        <animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="3s" repeatCount="indefinite" additive="sum" />
        <circle cy="16" r="32" fill="#ffd36b" opacity="0">
          <animate attributeName="opacity" values="0;0;0.45;0.45;0;0" keyTimes="0;0.7;0.75;0.92;0.96;1" {...loop} />
        </circle>
        <path d="M0-40V0" stroke="#064650" strokeWidth="2.5" />
        <path d="M-11 4H11Q21 17 10 30H-10Q-21 17-11 4Z" fill="#f2703d" />
        <path d="M-4 4H4Q8 17 4 30H-4Q-8 17-4 4Z" fill="#ffe2a0" />
        <path d="M-11 0H11V5H-11ZM-9 29H9V34H-9Z" fill="#8f2f15" />
      </g>

      {/* the otter in its boat */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-50 0;74 0;74 0;-50 0" keyTimes="0;0.27;0.94;1" calcMode="spline" keySplines=".3 .1 .4 1;0 0 1 1;.6 0 1 .6" {...loop} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4 0 178;4 0 178;-4 0 178" dur="1.6s" repeatCount="indefinite" />
          <g transform="translate(-27 124) scale(.86)">
            <circle cx="14" cy="21" r="7" fill="#7a4f33" />
            <circle cx="50" cy="21" r="7" fill="#7a4f33" />
            <path d="M10 34Q10 12 32 12T54 34Q54 55 32 55T10 34Z" fill="#9a6642" stroke="#fff" strokeWidth="2.5" />
            <path d="M15 43Q15 33 26 34Q32 30 38 34Q49 33 49 43Q47 55 32 55T15 43Z" fill="#f1d9bd" />
            <path d="M27 34.500Q32 31 37 34.500Q36 39.500 32 39.500T27 34.500Z" fill={INK} />
            <ellipse cx="22" cy="28" rx="2.8" ry="3.4" fill={INK} />
            <ellipse cx="42" cy="28" rx="2.8" ry="3.4" fill={INK} />
            <path d="M27 43Q32 47.500 37 43" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M0 50H64Q61 72 46 72H18Q3 72 0 50Z" fill="#f0b323" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
            <path d="M2 55H62L61 60H4Z" fill="#ffe6a0" />
          </g>
        </g>
      </g>
      <path d="M-8 190q8-7 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0V204H-8Z" fill="#064650" opacity="0.85" />
    </svg>
  );
}
