/** Card scene for Last Piece: a hand brings the last piece of a picture, and it clicks into place. */
const DUR = "5s", INK = "#17203b";
const LINES = "M0 48h17.3a7.5 7.5 0 1 1 13.4 0h17.3h17.3a7.5 7.5 0 1 0 13.4 0h17.3h17.3a7.5 7.5 0 1 1 13.4 0h17.3h17.3a7.5 7.5 0 1 0 13.4 0h17.3M0 96h17.3a7.5 7.5 0 1 0 13.4 0h17.3h17.3a7.5 7.5 0 1 1 13.4 0h17.3h17.3a7.5 7.5 0 1 0 13.4 0h17.3h17.3a7.5 7.5 0 1 1 13.4 0h17.3M48 0v17.3a7.5 7.5 0 1 0 0 13.4v17.3v17.3a7.5 7.5 0 1 1 0 13.4v17.3v17.3a7.5 7.5 0 1 0 0 13.4v17.3M96 0v17.3a7.5 7.5 0 1 0 0 13.4v17.3v17.3a7.5 7.5 0 1 0 0 13.4v17.3v17.3a7.5 7.5 0 1 1 0 13.4v17.3M144 0v17.3a7.5 7.5 0 1 1 0 13.4v17.3v17.3a7.5 7.5 0 1 0 0 13.4v17.3v17.3a7.5 7.5 0 1 0 0 13.4v17.3";
const PIECE = "M96 48h17.3a7.5 7.5 0 1 1 13.4 0h17.3v17.3a7.5 7.5 0 1 0 0 13.4v17.3h-17.3a7.5 7.5 0 1 1 -13.4 0h-17.3v-17.3a7.5 7.5 0 1 1 0 -13.4v-17.3z";

function Picture() {
  return (
    <>
      <path d="M0 0H192V144H0z" fill="#7fcbee" />
      <circle cx="34" cy="32" r="15" fill="#ffd678" />
      <path d="M0 78Q40 46 84 74T192 58V144H0z" fill="#5fae6a" />
      <path d="M0 104Q60 78 112 100T192 92V144H0z" fill="#2f8a5b" />
      <path d="M150 74v-20l12-11 12 11v20z" fill="#fbf1dc" />
      <path d="M147 56l15-15 15 15z" fill="#d9452f" />
      <path d="M96 144Q92 118 118 112T128 90" stroke="#bfe9f7" strokeWidth="9" fill="none" />
      <path d="M99 60h12l-2 10h-8z" fill="#8a5528" />
      <path d="M105 10a24 24 0 0 1 24 24c0 12-12 18-17 25h-14c-5-7-17-13-17-25a24 24 0 0 1 24-24z" fill="#ff5f3d" />
      <path d="M105 10c10 5 13 14 13 24 0 12-7 18-9 25h-8c-2-7-9-13-9-25 0-10 3-19 13-24z" fill="#ffd678" />
      <path d="M20 118l9-22 9 22zM40 126l8-20 8 20z" fill="#1d6b5a" />
    </>
  );
}

export default function LastPiecePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="last-piece-gap">
          <path d={PIECE} />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="#7a4a2b" />
      <path d="M0 40H260M0 82H260M0 124H260M0 166H260" stroke="#683d22" strokeWidth="2" />
      <path d="M30 12h40M150 60h60M20 146h50M170 186h50M90 104h40" stroke="#8a5735" strokeWidth="2" strokeLinecap="round" />
      <rect x="27" y="21" width="206" height="158" rx="6" fill={INK} />
      <g transform="translate(34 28)">
        <Picture />
        <path d={LINES} fill="none" stroke={INK} strokeOpacity=".45" strokeWidth="1.6" />
        <path d={PIECE} fill="#26355e" stroke={INK} strokeWidth="1.6" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="42 40;42 40;0 0;0 0;0 0;42 40" keyTimes="0;.08;.36;.4;.86;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;0 0 1 1;.4 0 .4 1" dur={DUR} repeatCount="indefinite" />
          <path d={PIECE} transform="translate(4 6)" fill="#0b1130" opacity=".35">
            <animate attributeName="opacity" values=".35;.35;0;0;.35" keyTimes="0;.32;.37;.86;.9" dur={DUR} repeatCount="indefinite" />
          </path>
          <g clipPath="url(#last-piece-gap)">
            <Picture />
          </g>
          <path d={PIECE} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" />
        </g>
        <path d={PIECE} fill="#fff" stroke="#ffd678" strokeWidth="5" strokeLinejoin="round" opacity="0">
          <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.365;.39;.56;1" dur={DUR} repeatCount="indefinite" />
        </path>
        <g>
          <animateTransform attributeName="transform" type="translate" values="58 54;58 54;16 14;16 14;130 120;130 120;16 14;58 54" keyTimes="0;.08;.36;.4;.56;.7;.86;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .6 1;0 0 1 1;.2 0 .4 1;.4 0 .4 1" dur={DUR} repeatCount="indefinite" />
          <path d="M136 92 246 202" stroke="#17a398" strokeWidth="30" strokeLinecap="round" />
          <path d="M138 94 146 102" stroke="#fff27a" strokeWidth="28" />
          <path d="M122 74 136 90" stroke="#e9b48c" strokeWidth="22" strokeLinecap="round" />
          <path d="M119 78 112 70M126 70 119 62" stroke="#e9b48c" strokeWidth="8" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
