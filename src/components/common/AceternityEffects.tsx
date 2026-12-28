import React, { useRef, useState } from 'react';

/**
 * Subtle drifting emerald / amber / neon-lime aurora atmosphere for hero & login canvases.
 */
export const AuroraBackground: React.FC<{
  children?: React.ReactNode;
  className?: string;
  intensity?: 'soft' | 'medium';
}> = ({ children, className = '', intensity = 'medium' }) => {
  const opacityClass = intensity === 'soft' ? 'opacity-40 dark:opacity-55' : 'opacity-60 dark:opacity-80';
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityClass}`} aria-hidden="true">
        <div
          className="animate-aurora absolute -top-40 -left-32 h-[620px] w-[680px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(32,217,149,0.22) 0%, rgba(8,125,87,0.10) 36%, rgba(8,125,87,0.03) 56%, transparent 72%)',
          }}
        />
        <div
          className="animate-aurora-delayed absolute -top-32 -right-36 h-[580px] w-[640px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,176,32,0.18) 0%, rgba(217,154,24,0.08) 38%, rgba(217,154,24,0.02) 58%, transparent 72%)',
          }}
        />
        <div
          className="animate-aurora absolute -bottom-16 left-1/3 h-[500px] w-[600px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(183,255,74,0.11) 0%, rgba(32,217,149,0.06) 38%, transparent 70%)',
          }}
        />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/**
 * Subtle sweeping light beams rendered as lightweight SVG paths.
 */
export const BackgroundBeams: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1440 680"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    <defs>
      <linearGradient id="beam-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#20D995" stopOpacity="0" />
        <stop offset="50%" stopColor="#20D995" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#FFB020" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="beam-amber" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFB020" stopOpacity="0" />
        <stop offset="50%" stopColor="#FFB020" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#B7FF4A" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M-80 120 C 320 180, 620 40, 1140 210 C 1320 270, 1460 190, 1540 160"
      stroke="url(#beam-emerald)"
      strokeWidth="1.5"
      className="animate-beam"
    />
    <path
      d="M-120 340 C 280 240, 740 460, 1180 280 C 1340 215, 1480 310, 1560 280"
      stroke="url(#beam-amber)"
      strokeWidth="1.2"
      className="animate-beam"
      style={{ animationDelay: '-4s' }}
    />
    <path
      d="M120 -40 C 420 260, 880 180, 1380 540"
      stroke="url(#beam-emerald)"
      strokeWidth="1"
      className="animate-beam"
      style={{ animationDelay: '-7s' }}
    />
    <path
      d="M1420 -20 C 1020 220, 640 180, 180 620"
      stroke="url(#beam-amber)"
      strokeWidth="1"
      className="animate-beam"
      style={{ animationDelay: '-2.5s' }}
    />
  </svg>
);

/**
 * Interactive cursor-following emerald/amber radial spotlight for hero cards, pricing, and AI showcases.
 */
export const CardSpotlight: React.FC<{
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
}> = ({
  children,
  className = '',
  spotlightColor = 'rgba(32, 217, 149, 0.14)',
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, visible: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, visible: true });
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, visible: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.visible ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/**
 * Subtle rotating emerald -> amber -> lime conic gradient border for flagship pricing & AI hero cards.
 */
export const MovingBorderCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}> = ({ children, className = '', innerClassName = '' }) => (
  <div className={`relative rounded-[22px] p-[1.5px] overflow-hidden ${className}`}>
    <div
      aria-hidden="true"
      className="animate-border-spin pointer-events-none absolute -inset-[100%]"
      style={{
        background:
          'conic-gradient(from 0deg, transparent 0deg, #20D995 70deg, #FFB020 140deg, #B7FF4A 190deg, transparent 250deg)',
      }}
    />
    <div className={`relative z-10 h-full rounded-[20.5px] ${innerClassName}`}>{children}</div>
  </div>
);

/**
 * Clean hover-illuminated border gradient wrapper for key actions and cards.
 */
export const HoverBorderGradient: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`group relative rounded-[18px] p-[1px] bg-gradient-to-br from-[#DFE8DF] via-[#DFE8DF] to-[#DFE8DF] dark:from-[#294438] dark:via-[#294438] dark:to-[#294438] hover:from-[#20D995]/70 hover:via-[#FFB020]/60 hover:to-[#B7FF4A]/50 transition-all duration-300 ${className}`}
  >
    <div className="h-full w-full rounded-[17px]">{children}</div>
  </div>
);

/**
 * Lightweight, restrained twinkling sparkle particles for AI Assistant & hero highlights.
 */
const SPARKLE_POINTS = [
  { left: '10%', top: '20%', size: 3, delay: '0s', color: '#20D995' },
  { left: '26%', top: '72%', size: 2.5, delay: '0.8s', color: '#FFB020' },
  { left: '48%', top: '16%', size: 2.5, delay: '1.4s', color: '#B7FF4A' },
  { left: '68%', top: '78%', size: 3, delay: '0.4s', color: '#20D995' },
  { left: '84%', top: '28%', size: 2.5, delay: '1.9s', color: '#FFB020' },
  { left: '92%', top: '64%', size: 2, delay: '1.1s', color: '#B7FF4A' },
  { left: '38%', top: '86%', size: 2, delay: '2.2s', color: '#20D995' },
  { left: '74%', top: '12%', size: 2, delay: '0.6s', color: '#FFB020' },
];

export const SparklesCore: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
    {SPARKLE_POINTS.map((p, i) => (
      <span
        key={i}
        className="animate-sparkle absolute rounded-full"
        style={{
          left: p.left,
          top: p.top,
          width: `${p.size}px`,
          height: `${p.size}px`,
          backgroundColor: p.color,
          boxShadow: `0 0 8px ${p.color}`,
          animationDelay: p.delay,
        }}
      />
    ))}
  </div>
);

/**
 * Vertical illuminated tracing beam used alongside process steps and timelines.
 */
export const TracingBeam: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none relative w-[2px] rounded-full overflow-hidden bg-[#DFE8DF] dark:bg-[#294438] ${className}`}
  >
    <div
      className="h-full w-full"
      style={{
        background:
          'linear-gradient(180deg, #20D995 0%, #FFB020 50%, #B7FF4A 100%)',
        boxShadow: '0 0 10px rgba(32,217,149,0.45)',
      }}
    />
  </div>
);

/**
 * Crisp word-by-word text reveal (subtle, rapid fade+translate) for hero headlines.
 */
export const TextGenerateEffect: React.FC<{
  words: string;
  className?: string;
  highlightWords?: string[];
}> = ({ words, className = '', highlightWords = [] }) => {
  const parts = words.split(' ');
  const normalizedHighlights = new Set(highlightWords.map((w) => w.toLowerCase()));
  return (
    <span className={className}>
      {parts.map((word, idx) => {
        const clean = word.toLowerCase().replace(/[.,!?;:—–]/g, '');
        const isHighlighted = normalizedHighlights.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            className={`inline-block mr-[0.26em] last:mr-0 animate-fade-up ${
              isHighlighted
                ? 'bg-gradient-to-r from-[#087D57] via-[#D99A18] to-[#087D57] dark:from-[#20D995] dark:via-[#FFB020] dark:to-[#B7FF4A] bg-clip-text text-transparent'
                : ''
            }`}
            style={{ animationDelay: `${Math.min(idx * 45, 360)}ms`, animationFillMode: 'both' }}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
};

/**
 * Animated emerald-tinted skeleton shimmer block for loading states.
 */
export const SkeletonLoader: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div aria-hidden="true" className={`skeleton-shimmer rounded-xl ${className}`} />
);
