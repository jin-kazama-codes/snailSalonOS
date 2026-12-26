import React from 'react';

interface SalonOSLogoProps {
  className?: string;
}

export const SalonOSLogo: React.FC<SalonOSLogoProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="26"
        height="26"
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
          stroke="rgba(102,83,120,0.28)"
          strokeWidth="1"
        />
        <path
          d="M9.5 18.5C11.2 19.6 16.5 19.9 18.2 16.8C19.9 13.7 12.2 13.3 10.6 10.5C9.1 7.9 14.5 7.4 17.8 9"
          stroke="#1f1b19"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="19.5" cy="9.2" r="1.4" fill="#a98656" />
        <defs>
          <linearGradient id="salonos-mark-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fcfaf6" />
            <stop offset="0.55" stopColor="#ece4f3" />
            <stop offset="1" stopColor="#f2e4cf" />
          </linearGradient>
        </defs>
      </svg>
      <span className="font-display text-[24px] leading-none font-semibold tracking-tight text-[#1f1b19]">
        Salon<span className="text-[#665378]">OS</span>
      </span>
    </span>
  );
};
