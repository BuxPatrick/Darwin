import type { CSSProperties } from "react";

const paths = {
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  subjects: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  tutor: "M8 3h8l1 4 4 1v8l-4 1-1 4H8l-1-4-4-1V8l4-1ZM9 10v1m6-1v1m-6 4h6",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  chevron: "m9 5 7 7-7 7",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  check: "m5 12 4 4L19 6",
  search: "m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  logout: "M9 3H4v18h5m5-15 6 6-6 6m-5-6h11",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "m6 6 12 12M6 18 18 6",
  book: "M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Zm0 0v15",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18",
  atom: "M21 12c0 3-18 3-18 0s18-3 18 0ZM16.5 4.2c2.6 1.5-6.4 17.1-9 15.6S13.9 2.7 16.5 4.2ZM7.5 4.2c2.6-1.5 11.6 14.1 9 15.6S4.9 5.7 7.5 4.2Z",
  flask: "M9 3h6m-5 0v7L4 20h16l-6-10V3M7 15h10",
  leaf: "M20 3C8 2 2 8 4 15s15 7 16-12ZM4 21 16 9m-7 7v-5m0 5h5",
  globe:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c-6 4-6 14 0 18 6-4 6-14 0-18Z",
  math: "M18 3H5l7 9-7 9h13M20 8v8m-3-4h6",
  target:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-4 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-5-1v2",
  settings: "M4 7h16M4 17h16M8 4v6m8 4v6",
  plus: "M12 4v16M4 12h16",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z",
} as const;
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 20,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Darwin home">
      <span className="brand-mark">
        <Icon name="book" size={23} />
      </span>
      <span>
        darwin<span className="brand-dot">.</span>
      </span>
    </a>
  );
}

export function LearningArt() {
  return (
    <svg
      className="learning-art"
      viewBox="0 0 360 240"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="195" cy="125" r="94" fill="#d1e8e4" />
      <circle cx="293" cy="54" r="7" fill="#f0bc68" />
      <path
        d="M76 184h212M95 194h163"
        stroke="#8bb8b3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g transform="rotate(-9 178 120)">
        <rect
          x="83"
          y="48"
          width="192"
          height="132"
          rx="12"
          fill="white"
          stroke="#a5cac4"
        />
        <path d="M83 78h192" stroke="#e4eeec" />
        <circle cx="99" cy="63" r="3" fill="#edaa8e" />
        <circle cx="110" cy="63" r="3" fill="#e5c470" />
        <circle cx="121" cy="63" r="3" fill="#75b6a6" />
        <path d="M108 153V96m0 57h133" stroke="#c2d9d5" strokeWidth="1.5" />
        <path
          d="M115 145c24 0 20-35 44-29s24 15 41-5 21-14 33-18"
          stroke="#157f73"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="200" cy="111" r="4" fill="#157f73" />
        <path d="M200 111v42" stroke="#b5d4ce" strokeDasharray="3 3" />
      </g>
      <g transform="rotate(10 272 158)">
        <rect
          x="232"
          y="119"
          width="79"
          height="74"
          rx="10"
          fill="#f9d990"
          stroke="#dfbf76"
        />
        <path
          d="m249 158 12 12 25-29"
          stroke="#816322"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g transform="rotate(-12 76 105)">
        <rect x="37" y="87" width="72" height="53" rx="9" fill="#174b48" />
        <text
          x="49"
          y="120"
          fill="white"
          fontSize="24"
          fontFamily="Georgia,serif"
        >
          a²+b²
        </text>
      </g>
      <path
        d="m311 93 5 10 10 1-8 7 2 11-9-6-10 6 2-11-8-7 11-1Z"
        fill="#72aaa0"
      />
      <path
        d="M51 167v12m-6-6h12M136 24v10m-5-5h10"
        stroke="#86b6ac"
        strokeWidth="2"
      />
    </svg>
  );
}
