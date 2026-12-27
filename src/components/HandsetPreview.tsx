/** Card scene for Handset: the phone is a steering wheel in someone's hands, and the toy car on the screen behind it turns with it. */
const DUR = "4s", INK = "#23122b", SPLINES = ".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1";
const turn = (values: string) => ({ dur: DUR, repeatCount: "indefinite", calcMode: "spline", keySplines: SPLINES, keyTimes: "0;.25;.5;.75;1", values });

export default function HandsetPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="handset-screen">
          <rect x="34" y="12" width="192" height="112" rx="9" />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="#0d5257" />
      <path d="M0 160H260V200H0z" fill="#083a3e" />
      <rect x="112" y="128" width="36" height="16" fill={INK} />
      <rect x="86" y="142" width="88" height="8" rx="4" fill={INK} />
      <rect x="28" y="6" width="204" height="124" rx="14" fill={INK} />
      <g clipPath="url(#handset-screen)">
        <rect x="34" y="12" width="192" height="112" fill="#8fd3e6" />
        <circle cx="196" cy="34" r="11" fill="#f4b32e" />
        <path d="M34 62Q70 36 112 58T226 50V124H34z" fill="#6fbf45" />
        <g>
          <animateTransform attributeName="transform" type="translate" {...turn("0 0;-16 0;0 0;16 0;0 0")} />
          <path d="M116 60H144L236 126H24z" fill="#23122b" />
          <path d="M118 60H142L220 126H40z" fill="#e88a3a" />
          <path d="M130 60V126" stroke="#fff1d6" strokeWidth="4" strokeDasharray="8 10">
            <animate attributeName="stroke-dashoffset" values="0;-144" dur={DUR} repeatCount="indefinite" />
          </path>
        </g>
        <g transform="translate(130 98)">
          <g>
            <animateTransform attributeName="transform" type="rotate" {...turn("0;9;0;-9;0")} />
            <rect x="-34" y="-3" width="15" height="21" rx="5" fill={INK} />
            <rect x="19" y="-3" width="15" height="21" rx="5" fill={INK} />
            <path d="M-20 12L-15-8H15L20 12z" fill="#e8442a" />
            <circle cy="-13" r="10" fill="#fff1d6" />
            <path d="M-10-13a10 10 0 0 1 20 0z" fill="#e8442a" />
            <rect x="-30" y="-9" width="60" height="6" rx="3" fill="#f4b32e" />
          </g>
        </g>
      </g>
      <g transform="translate(130 160)">
        <g>
          <animateTransform attributeName="transform" type="rotate" {...turn("0;24;0;-24;0")} />
          <rect x="-54" y="-27" width="108" height="54" rx="10" fill="#fff1d6" stroke={INK} strokeWidth="5" />
          <rect x="-42" y="-19" width="84" height="38" rx="5" fill="#e8442a" />
          <circle r="12" fill="none" stroke="#fff1d6" strokeWidth="4" />
          <path d="M-12 0H12M0 0V12" stroke="#fff1d6" strokeWidth="4" />
          <path d="M-58 24Q-78 22-86 48" stroke="#f59db4" strokeWidth="26" strokeLinecap="round" fill="none" />
          <path d="M58 24Q78 22 86 48" stroke="#f59db4" strokeWidth="26" strokeLinecap="round" fill="none" />
          <path d="M-54 14L-38 4M54 14L38 4" stroke="#f59db4" strokeWidth="13" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
