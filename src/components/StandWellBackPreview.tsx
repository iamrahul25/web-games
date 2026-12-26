/** Card scene for Stand Well Back: the ball leaves a flipper, drops into the mortar, and a shell bursts over the harbor. */
const DUR = "5s", CREAM = "#fbe6b4", RED = "#d9402c", GOLD = "#f4b13d";
const BIG = "M16 0L44 0M14.8 6.1L40.7 16.8M11.3 11.3L31.1 31.1M6.1 14.8L16.8 40.7M0 16L0 44M-6.1 14.8L-16.8 40.7M-11.3 11.3L-31.1 31.1M-14.8 6.1L-40.7 16.8M-16 0L-44 0M-14.8 -6.1L-40.7 -16.8M-11.3 -11.3L-31.1 -31.1M-6.1 -14.8L-16.8 -40.7M0 -16L0 -44M6.1 -14.8L16.8 -40.7M11.3 -11.3L31.1 -31.1M14.8 -6.1L40.7 -16.8";
const SMALL = "M7.6 2.4L22.9 7.1M4.8 6.4L14.4 19.2M0.1 8L0.3 24M-4.6 6.5L-13.8 19.6M-7.6 2.6L-22.7 7.7M-7.6 -2.4L-22.9 -7.1M-4.8 -6.4L-14.4 -19.2M-0.1 -8L-0.3 -24M4.6 -6.5L13.8 -19.6M7.6 -2.6L22.7 -7.7";

export default function StandWellBackPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#16214d" />
      <path d="M0 96H260V130H0z" fill="#8c3f4d" opacity=".55" />
      <path d="M0 104V92l10-8 10 8V82h12v14l12-9 11 9V80l9-9 9 9v24zM260 104V90l-10-8-11 8v-9h-12v13l-12-9-10 9V78l-9-9-9 9v26z" fill="#0b1130" />
      <path d="M0 103H260V200H0z" fill="#101a40" />
      <path d="M14 116h40M206 122h40M26 134h22M218 142h26" stroke="#31407c" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(130 50)" strokeLinecap="round">
        <g>
          <animateTransform attributeName="transform" type="scale" values="1;1;.05;.05;1.050;1" keyTimes="0;.2;.21;.52;.64;1" dur={DUR} repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0;0;1;1" keyTimes="0;.18;.52;.53;1" dur={DUR} repeatCount="indefinite" />
          <path d={BIG} stroke={GOLD} strokeWidth="4" />
          <path d={SMALL} stroke={RED} strokeWidth="4" />
          <circle r="4" fill={CREAM} />
        </g>
      </g>
      <g transform="translate(58 44) scale(.42)" strokeLinecap="round">
        <path d={BIG} stroke="#4b9dff" strokeWidth="6">
          <animate attributeName="opacity" values=".9;.2;.9" dur="2.500s" repeatCount="indefinite" />
        </path>
      </g>
      <g transform="translate(206 38) scale(.36)" strokeLinecap="round">
        <path d={BIG} stroke="#3fdc7c" strokeWidth="6">
          <animate attributeName="opacity" values=".3;.9;.3" dur="2.500s" repeatCount="indefinite" />
        </path>
      </g>
      <path d="M84 108H176L206 206H54z" fill={RED} />
      <path d="M91 114H169L194 206H66z" fill="#f0d79a" />
      <path d="M130 114 118 206h24zM104 114 78 206h18zM156 114 182 206h-18z" fill={GOLD} opacity=".45" />
      <g stroke="#0b1130" strokeWidth="2">
        <circle cx="106" cy="130" r="8" fill="#4b9dff" />
        <circle cx="154" cy="130" r="8" fill={GOLD} />
        <path d="M118 122h24l-3 24h-18z" fill="#16214d" />
        <ellipse cx="130" cy="122" rx="12" ry="5" fill="#0b1130" />
      </g>
      <path d="M121 134h18" stroke={GOLD} strokeWidth="4" />
      <g stroke="#0b1130" strokeWidth="1.5" fill={CREAM}>
        <circle cx="106" cy="130" r="3.5" />
        <circle cx="154" cy="130" r="3.5" />
      </g>
      <path d="M70 172 92 184M190 172 168 184" stroke="#0b1130" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(94 185)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;-46;-46;0;0" keyTimes="0;.24;.26;.34;.37;1" dur={DUR} repeatCount="indefinite" />
          <path d="M0 0 27 9" stroke="#0b1130" strokeWidth="11" strokeLinecap="round" />
          <path d="M0 0 27 9" stroke={RED} strokeWidth="7" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(166 185)">
        <path d="M0 0-27 9" stroke="#0b1130" strokeWidth="11" strokeLinecap="round" />
        <path d="M0 0-27 9" stroke={RED} strokeWidth="7" strokeLinecap="round" />
      </g>
      <g>
        <animateMotion path="M112 176C104 170 98 162 104 150S118 160 114 178C116 160 126 136 130 121" keyPoints="0;0;.62;1;1" keyTimes="0;.06;.25;.4;1" calcMode="linear" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.39;.4;.96;1" dur={DUR} repeatCount="indefinite" />
        <circle r="6.5" fill="#c9d3e6" stroke="#0b1130" strokeWidth="2" />
        <circle cx="-2" cy="-2" r="2" fill="#fff" />
      </g>
      <circle r="3" cx="130" fill={CREAM} opacity="0">
        <animate attributeName="cy" values="118;118;50;50" keyTimes="0;.4;.52;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.4;.41;.51;.53;1" dur={DUR} repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
