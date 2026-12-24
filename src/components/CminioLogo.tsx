import React from "react";

interface CminioLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function CminioLogo({
  size = 40,
  showWordmark = false,
  className = "",
}: CminioLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Logo CMINIO"
        className="shrink-0 drop-shadow"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill="#183628"
          stroke="#f4d35e"
          strokeWidth="3"
        />
        {/* Teto / cobertura em giz dourado */}
        <path
          d="M14 27L32 13L50 27"
          stroke="#f4d35e"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dois blocos de condomínio */}
        <rect
          x="19"
          y="28"
          width="11"
          height="22"
          rx="2"
          fill="#26533e"
          stroke="#f4f7f2"
          strokeWidth="2.2"
        />
        <rect
          x="34"
          y="24"
          width="11"
          height="26"
          rx="2"
          fill="#26533e"
          stroke="#f4d35e"
          strokeWidth="2.2"
        />
        {/* Janelas iluminadas */}
        <rect x="22.5" y="32" width="4" height="3.5" rx="0.8" fill="#f4d35e" />
        <rect x="22.5" y="38.5" width="4" height="3.5" rx="0.8" fill="#f4f7f2" />
        <rect x="37.5" y="29" width="4" height="3.5" rx="0.8" fill="#f4d35e" />
        <rect x="37.5" y="35.5" width="4" height="3.5" rx="0.8" fill="#f4d35e" />
        <rect x="37.5" y="42" width="4" height="3.5" rx="0.8" fill="#f4f7f2" />
      </svg>

      {showWordmark && (
        <span className="text-xl font-black tracking-wider text-[#f4f7f2]">
          C<span className="text-[#f4d35e]">MINIO</span>
        </span>
      )}
    </div>
  );
}
