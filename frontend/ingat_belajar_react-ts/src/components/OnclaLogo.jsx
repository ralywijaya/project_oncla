import { useId } from "react";

function OnclaLogo({ className = "h-11 w-12" }) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 64 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="6"
          y1="18"
          x2="58"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1F5BFF" />
          <stop offset="50%" stopColor="#06C8FF" />
          <stop offset="100%" stopColor="#7B34E3" />
        </linearGradient>
      </defs>

      {/* Topi toga */}
      <path
        d="M32 2L55 10.5L32 19L9 10.5L32 2Z"
        fill={`url(#${gradientId})`}
      />

      {/* Rumbai kiri */}
      <path
        d="M14 12.3V21.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M14 21.2L11.8 25.8C11.6 26.3 12 26.8 12.6 26.8H15.4C16 26.8 16.4 26.3 16.2 25.8L14 21.2Z"
        fill={`url(#${gradientId})`}
      />

      {/* Lengkung mahkota toga */}
      <path
        d="M21 29C21 22.5 43 22.5 43 29"
        stroke={`url(#${gradientId})`}
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Lengkung ganda */}
      <path
        d="M10 41C10 30.5 23 26.5 31 35.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M54 41C54 30.5 41 26.5 33 35.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M24 44.5C28.5 41.5 31 36.5 33.5 32.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />

      {/* Buku terbuka */}
      <path
        d="M7 44.5C16 42 25.5 44.5 32 50"
        stroke={`url(#${gradientId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M57 44.5C48 42 38.5 44.5 32 50"
        stroke={`url(#${gradientId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M9.5 49.5C18 47.5 26 49.8 32 55"
        stroke={`url(#${gradientId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M54.5 49.5C46 47.5 38 49.8 32 55"
        stroke={`url(#${gradientId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default OnclaLogo;