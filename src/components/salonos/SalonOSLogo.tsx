import React from 'react';

interface SalonOSLogoProps {
  className?: string;
}

export const SalonOSLogo: React.FC<SalonOSLogoProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="8"
          fill="url(#salonos-mark-grad)"
          stroke="url(#salonos-mark-stroke)"
          strokeWidth="1.2"
        />
        <path
          d="M9.5 18.5C11.2 19.6 16.5 19.9 18.2 16.8C19.9 13.7 12.2 13.3 10.6 10.5C9.1 7.9 14.5 7.4 17.8 9"
          stroke="#F4F7F3"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="19.6" cy="9.2" r="1.7" fill="#FFB020" />
        <defs>
          <linearGradient id="salonos-mark-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#087D57" />
            <stop offset="0.65" stopColor="#101B16" />
            <stop offset="1" stopColor="#17271F" />
          </linearGradient>
          <linearGradient id="salonos-mark-stroke" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#20D995" stopOpacity="0.85" />
            <stop offset="1" stopColor="#FFB020" stopOpacity="0.7" />
          </linearGradient>
        </defs>
      </svg>
      <span className="font-display text-[22px] leading-none font-bold tracking-tight text-[#17251D] dark:text-[#F4F7F3]">
        Salon
        <span className="bg-gradient-to-r from-[#087D57] to-[#D99A18] dark:from-[#20D995] dark:to-[#FFB020] bg-clip-text text-transparent">
          OS
        </span>
      </span>
    </span>
  );
};
