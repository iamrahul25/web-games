/** Card scene for Water Sort: a tilted tube pours red into a tube that fills up and gets corked. */
const DUR = "4s";
const TUBE = "M-13 0 V78 A13 13 0 0 1 13 78 V0"; // mouth at y=0, 26 wide

function Glass({ id }: { id: string }) {
  return (
    <>
      <path d={TUBE} fill="none" stroke="#2d3a55" strokeOpacity={0.35} strokeWidth={3} />
      <rect x={-16} y={-3} width={32} height={6} rx={3} fill="#2d3a55" fillOpacity={0.35} />
      <path d="M-7 8 V74" stroke="#fff" strokeOpacity={0.7} strokeWidth={3} strokeLinecap="round" />
      <clipPath id={id}>
        <path d={`${TUBE} Z`} />
      </clipPath>
    </>
  );
}

function Layers({ clip, colors }: { clip: string; colors: string[] }) {
  return (
    <g clipPath={`url(#${clip})`}>
      {colors.map((c, i) => (
        <rect key={i} x={-14} y={92 - (i + 1) * 21} width={28} height={i ? 21 : 40} fill={c} />
      ))}
    </g>
  );
}

export default function WaterSortPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ws-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#dbeafe" />
          <stop offset="1" stopColor="#eef6ff" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#ws-bg)" />
      <rect x="20" y="176" width="220" height="9" rx="4.5" fill="#fff" stroke="#c7d6ee" />

      {/* left: mixed tube */}
      <g transform="translate(48 80)">
        <rect x={-14} y={0} width={28} height={92} fill="#fff" fillOpacity={0.6} />
        <Layers clip="ws-c1" colors={["#3359e6", "#f9d12a", "#1fc8b3", "#8e4bd8"]} />
        <Glass id="ws-c1" />
      </g>

      {/* target: fills with red, then gets a cork */}
      <g transform="translate(150 80)">
        <g clipPath="url(#ws-c2)">
          <rect x={-14} y={51} width={28} height={41} fill="#e8384f" />
          <rect x={-14} y={51} width={28} height={41} fill="#e8384f">
            <animate attributeName="y" values="51;51;9;9;51" keyTimes="0;0.2;0.55;0.92;1" dur={DUR} repeatCount="indefinite" />
            <animate attributeName="height" values="41;41;83;83;41" keyTimes="0;0.2;0.55;0.92;1" dur={DUR} repeatCount="indefinite" />
          </rect>
        </g>
        <Glass id="ws-c2" />
        <g>
          <rect x={-11} y={-10} width={22} height={13} rx={2} fill="#b97a42" />
          <rect x={-14} y={-16} width={28} height={8} rx={3} fill="#d39a5e" />
          <animateTransform attributeName="transform" type="translate" values="0 -80;0 -80;0 0;0 0;0 -80" keyTimes="0;0.6;0.7;0.92;1" dur={DUR} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.6;0.62;0.92;1" dur={DUR} repeatCount="indefinite" />
        </g>
      </g>

      {/* stream */}
      <rect x={141} y={40} width={5} height={88} rx={2.5} fill="#e8384f">
        <animate attributeName="height" values="0;0;88;88;0;0" keyTimes="0;0.18;0.24;0.5;0.56;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="y" values="40;40;40;40;128;128" keyTimes="0;0.18;0.24;0.5;0.56;1" dur={DUR} repeatCount="indefinite" />
      </rect>

      {/* pouring tube, tilting about its lip */}
      <g>
        <g transform="translate(-13 0)">
          <g clipPath="url(#ws-c3)">
            <rect x={-30} y={30} width={60} height={80} fill="#e8384f" />
          </g>
          <Glass id="ws-c3" />
        </g>
        <animateTransform attributeName="transform" type="translate" values="212 80;140 40;140 40;140 40;212 80;212 80" keyTimes="0;0.18;0.3;0.55;0.75;1" dur={DUR} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="0;55;80;80;0;0" keyTimes="0;0.18;0.3;0.55;0.75;1" dur={DUR} repeatCount="indefinite" />
      </g>
    </svg>
  );
}
