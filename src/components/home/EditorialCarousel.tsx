import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface EditorialCarouselProps {
  children: React.ReactNode;
  ariaLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  autoplayMs?: number;
  className?: string;
  controlsAlign?: 'between' | 'end';
  headerLeft?: React.ReactNode;
}

export const EditorialCarousel: React.FC<EditorialCarouselProps> = ({
  children,
  ariaLabel = 'Carousel',
  prevLabel,
  nextLabel,
  autoplayMs,
  className = '',
  headerLeft,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [paused, setPaused] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, children]);

  const slideBy = useCallback((dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (dir === -1 && el.scrollLeft <= 10) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: dir * step, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (!autoplayMs || paused) return;
    const timer = window.setInterval(() => {
      slideBy(1);
    }, autoplayMs);
    return () => window.clearInterval(timer);
  }, [autoplayMs, paused, slideBy]);

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="min-w-0 flex-1">{headerLeft}</div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => slideBy(-1)}
            aria-label={prevLabel || `Previous ${ariaLabel}`}
            className={`w-11 h-11 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] text-[#252522] flex items-center justify-center transition-all cursor-pointer ${
              canPrev
                ? 'hover:border-[#A58A6A] hover:bg-[#F1EEE8]'
                : 'opacity-65 hover:opacity-100 hover:border-[#A58A6A]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => slideBy(1)}
            aria-label={nextLabel || `Next ${ariaLabel}`}
            className={`w-11 h-11 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] text-[#252522] flex items-center justify-center transition-all cursor-pointer ${
              canNext
                ? 'hover:border-[#A58A6A] hover:bg-[#F1EEE8]'
                : 'opacity-65 hover:opacity-100 hover:border-[#A58A6A]'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        aria-label={ariaLabel}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-4 pr-6 lg:pr-20 -mr-4 sm:-mr-6 lg:-mr-8"
      >
        {children}
      </div>
    </div>
  );
};
