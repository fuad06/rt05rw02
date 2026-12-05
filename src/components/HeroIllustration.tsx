import React from "react";

export function HeroIllustration() {
  return (
    <div className="relative w-full max-w-[460px] mx-auto select-none">
      {/* Soft organic backdrop shape matching reference image */}
      <div className="absolute -inset-4 rounded-[36px] bg-gradient-to-br from-[#CBEFF3] via-[#E5F7F9] to-transparent -z-10 transform rotate-2" />

      <svg
        viewBox="0 0 520 380"
        className="w-full h-auto drop-shadow-sm"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Ilustrasi Portal Digital RT 05 RW 02 Ajibarang Kulon"
      >
        {/* Background Soft Blob */}
        <path
          d="M65 250C25 180 65 75 160 52C255 29 375 38 442 105C509 172 492 275 412 316C332 357 105 320 65 250Z"
          fill="#D7F2F5"
        />

        {/* Floating Speech Badge Top-Right (Build Innovate Grow -> Guyub Transparan Melayani) */}
        <g transform="translate(362, 34)">
          <rect
            x="0"
            y="0"
            width="124"
            height="64"
            rx="16"
            fill="#FFFFFF"
            stroke="#CBEFF3"
            strokeWidth="1.5"
          />
          <circle cx="24" cy="32" r="13" fill="#E6F7F9" />
          <path
            d="M24 23L27 29L33 30L28.5 34.5L29.5 40.5L24 37.5L18.5 40.5L19.5 34.5L15 30L21 29L24 23Z"
            fill="#0E909C"
          />
          <text
            x="45"
            y="28"
            fill="#0F2937"
            fontSize="11"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            Guyub
          </text>
          <text
            x="45"
            y="42"
            fill="#0E909C"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            Transparan
          </text>
          <text
            x="45"
            y="55"
            fill="#64748B"
            fontSize="10"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            Melayani
          </text>
        </g>

        {/* Floating Code/Portal Card Top-Left */}
        <g transform="translate(115, 76)">
          <rect
            x="0"
            y="0"
            width="98"
            height="68"
            rx="12"
            fill="#0F2937"
            stroke="#1E3A4C"
            strokeWidth="2"
          />
          <circle cx="14" cy="14" r="3.5" fill="#F43F5E" />
          <circle cx="25" cy="14" r="3.5" fill="#F59E0B" />
          <circle cx="36" cy="14" r="3.5" fill="#10B981" />
          <rect x="14" y="28" width="50" height="5" rx="2.5" fill="#22D3EE" />
          <rect x="14" y="39" width="70" height="5" rx="2.5" fill="#94A3B8" />
          <rect x="14" y="50" width="38" height="5" rx="2.5" fill="#34D399" />
        </g>

        {/* Stylized Community Leader / Pengurus Character at Desk */}
        <g transform="translate(220, 62)">
          {/* Chair back */}
          <rect x="44" y="65" width="76" height="90" rx="20" fill="#1E293B" />
          {/* Torso / Teal Hoodie */}
          <path
            d="M26 140C26 112 48 96 82 96C116 96 138 112 138 140V192H26V140Z"
            fill="#0E909C"
          />
          {/* Collar accent */}
          <path
            d="M64 96C72 108 92 108 100 96"
            stroke="#0B6D77"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* RT Badge on chest */}
          <rect x="92" y="128" width="24" height="16" rx="4" fill="#FFFFFF" />
          <text
            x="96"
            y="140"
            fill="#0E909C"
            fontSize="9"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            RT05
          </text>
          {/* Neck */}
          <rect x="72" y="75" width="20" height="26" rx="10" fill="#F2B89B" />
          {/* Head */}
          <circle cx="82" cy="56" r="30" fill="#F7C7AE" />
          {/* Hair / Peci-style tidy hair */}
          <path
            d="M52 52C52 32 66 22 84 22C102 22 114 34 112 52C102 42 74 42 52 52Z"
            fill="#1E293B"
          />
          {/* Glasses */}
          <rect
            x="61"
            y="50"
            width="17"
            height="12"
            rx="4"
            stroke="#0F2937"
            strokeWidth="2.2"
            fill="#FFFFFF"
            fillOpacity="0.25"
          />
          <rect
            x="86"
            y="50"
            width="17"
            height="12"
            rx="4"
            stroke="#0F2937"
            strokeWidth="2.2"
            fill="#FFFFFF"
            fillOpacity="0.25"
          />
          <line
            x1="78"
            y1="56"
            x2="86"
            y2="56"
            stroke="#0F2937"
            strokeWidth="2.2"
          />
          {/* Smile */}
          <path
            d="M75 70C79 74 85 74 89 70"
            stroke="#8B4513"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Desk */}
        <rect
          x="38"
          y="258"
          width="444"
          height="16"
          rx="8"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        <rect x="65" y="274" width="390" height="12" rx="4" fill="#E2E8F0" />

        {/* Stacked Books / Dokumen Regulasi on Left */}
        <g transform="translate(64, 212)">
          <rect x="0" y="30" width="96" height="16" rx="4" fill="#1E3A8A" />
          <rect x="6" y="15" width="88" height="15" rx="4" fill="#0F2937" />
          <rect x="12" y="0" width="80" height="15" rx="4" fill="#0E909C" />
          <text
            x="22"
            y="10.5"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            KAS & ARSIP RT
          </text>
        </g>

        {/* Laptop on Desk */}
        <g transform="translate(178, 178)">
          <rect
            x="8"
            y="0"
            width="148"
            height="82"
            rx="10"
            fill="#CBD5E1"
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <rect x="14" y="6" width="136" height="70" rx="6" fill="#FFFFFF" />
          {/* Emblem on laptop back */}
          <circle cx="82" cy="41" r="18" fill="#E6F7F9" />
          <text
            x="69"
            y="45"
            fill="#0E909C"
            fontSize="11"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            RT05
          </text>
          <path d="M0 82H164L154 90H10L0 82Z" fill="#94A3B8" />
        </g>

        {/* Coffee Mug + Plant on Right */}
        <g transform="translate(365, 220)">
          <rect
            x="0"
            y="8"
            width="30"
            height="30"
            rx="6"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <path
            d="M30 14C36 14 36 28 30 28"
            stroke="#94A3B8"
            strokeWidth="3"
            fill="none"
          />
          <circle cx="15" cy="23" r="6" fill="#0E909C" />
        </g>
        <g transform="translate(415, 198)">
          <rect x="10" y="34" width="34" height="26" rx="6" fill="#E2E8F0" />
          <ellipse cx="27" cy="24" rx="14" ry="18" fill="#10B981" />
          <ellipse
            cx="16"
            cy="28"
            rx="9"
            ry="13"
            transform="rotate(-25 16 28)"
            fill="#34D399"
          />
          <ellipse
            cx="38"
            cy="28"
            rx="9"
            ry="13"
            transform="rotate(25 38 28)"
            fill="#059669"
          />
        </g>
      </svg>
    </div>
  );
}
