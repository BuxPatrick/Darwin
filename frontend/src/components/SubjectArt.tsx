import type { SubjectId } from "../learning";
export function SubjectArt({ subject }: { subject: SubjectId }) {
  return (
    <svg
      className="subject-art"
      viewBox="0 0 200 104"
      fill="none"
      aria-hidden="true"
    >
      {subject === "math" ? (
        <>
          <path
            d="M36 83h131M53 21v67M76 21v62m24-62v62m24-62v62m24-62v62M53 35h114M53 59h114"
            stroke="currentColor"
            opacity=".15"
          />
          <path
            d="M53 75c22-1 30-6 43-18s20-28 45-30"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="104" cy="49" r="5" fill="currentColor" />
          <text
            x="148"
            y="76"
            fill="currentColor"
            fontSize="18"
            fontFamily="Georgia,serif"
          >
            ƒ(x)
          </text>
        </>
      ) : subject === "physics" ? (
        <>
          <ellipse
            cx="100"
            cy="52"
            rx="65"
            ry="21"
            stroke="currentColor"
            strokeWidth="2"
          />
          <ellipse
            cx="100"
            cy="52"
            rx="65"
            ry="21"
            stroke="currentColor"
            strokeWidth="2"
            transform="rotate(60 100 52)"
          />
          <ellipse
            cx="100"
            cy="52"
            rx="65"
            ry="21"
            stroke="currentColor"
            strokeWidth="2"
            transform="rotate(-60 100 52)"
          />
          <circle cx="100" cy="52" r="8" fill="currentColor" />
          <circle cx="162" cy="58" r="5" fill="currentColor" />
          <circle cx="64" cy="13" r="4" fill="currentColor" />
        </>
      ) : subject === "computing" ? (
        <>
          <rect
            x="36"
            y="15"
            width="128"
            height="77"
            rx="7"
            fill="white"
            fillOpacity=".6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M36 34h128" stroke="currentColor" opacity=".3" />
          <circle cx="47" cy="25" r="2" fill="currentColor" />
          <circle cx="55" cy="25" r="2" fill="currentColor" />
          <circle cx="63" cy="25" r="2" fill="currentColor" />
          <path
            d="m81 48-13 13 13 13m38-26 13 13-13 13m-14-30L95 78"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : subject === "biology" ? (
        <>
          <path
            d="M81 89V52m0 19c-31 1-41-18-39-37 27-1 42 14 39 37Zm0-19c0-31 24-40 48-38 0 26-17 40-48 38Z"
            fill="currentColor"
            fillOpacity=".13"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="m48 40 33 31m0-19 40-31"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="148"
            cy="67"
            r="17"
            stroke="currentColor"
            strokeDasharray="3 4"
          />
          <circle cx="148" cy="67" r="5" fill="currentColor" />
        </>
      ) : subject === "chemistry" ? (
        <>
          <path
            d="M81 16h38m-30 0v31L63 84a5 5 0 0 0 4 8h66a5 5 0 0 0 4-8l-26-37V16"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M77 66h46l12 19H65Z" fill="currentColor" opacity=".2" />
          <circle cx="91" cy="75" r="3" fill="currentColor" />
          <circle cx="109" cy="81" r="2" fill="currentColor" />
          <circle
            cx="144"
            cy="32"
            r="7"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="58" cy="46" r="4" fill="currentColor" opacity=".5" />
        </>
      ) : (
        <>
          <circle
            cx="101"
            cy="52"
            r="38"
            fill="currentColor"
            fillOpacity=".1"
            stroke="currentColor"
            strokeWidth="2"
          />
          <ellipse
            cx="101"
            cy="52"
            rx="18"
            ry="38"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M63 52h76M69 32h64M69 72h64"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="m47 15 5 10 11 2-8 8 2 11-10-5-9 5 2-11-8-8 11-2Z"
            fill="currentColor"
            opacity=".3"
          />
          <path
            d="M145 83h23m-12-11v22"
            stroke="currentColor"
            strokeWidth="2"
          />
        </>
      )}
    </svg>
  );
}
