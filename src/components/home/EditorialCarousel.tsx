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
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const [progress, setProgress] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);

    const pages = maxScroll > 12 ? Math.max(2, Math.ceil(el.scrollWidth / Math.max(el.clientWidth * 0.78, 280))) : 1;
    setPageCount(pages);
    if (maxScroll <= 0) {
      setProgress(1);
      setActivePage(0);
    } else {
      const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
      setProgress(ratio);
      setActivePage(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
    }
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

  const jumpToPage = useCallback(
    (idx: number) => {
      const el = trackRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const target = pageCount <= 1 ? 0 : (idx / (pageCount - 1)) * maxScroll;
      el.scrollTo({ left: target, behavior: 'smooth' });
    },
    [pageCount]
  );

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
                ? 'hover:border-[#856B4E] hover:bg-[#F1EEE8]'
                : 'opacity-55 hover:opacity-100 hover:border-[#856B4E]'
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
                ? 'hover:border-[#856B4E] hover:bg-[#F1EEE8]'
                : 'opacity-55 hover:opacity-100 hover:border-[#856B4E]'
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

      {pageCount > 1 && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="relative h-[1.5px] flex-1 max-w-[220px] bg-[#EAE6DF] overflow-hidden rounded-full">
            <div
              className="absolute inset-y-0 left-0 bg-[#856B4E] transition-transform duration-300 ease-out origin-left w-full"
              style={{ transform: `scaleX(${Math.max(1 / pageCount, progress)})` }}
            />
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label={`${ariaLabel} pages`}>
            {Array.from({ length: Math.min(pageCount, 8) }).map((_, idx) => {
              const mappedIdx = pageCount > 8 ? Math.round((idx / 7) * (pageCount - 1)) : idx;
              const isActive =
                pageCount > 8
                  ? Math.round((activePage / (pageCount - 1)) * 7) === idx
                  : activePage === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${mappedIdx + 1}`}
                  onClick={() => jumpToPage(mappedIdx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-6 bg-[#252522]'
                      : 'w-1.5 bg-[#D8C7B4] hover:bg-[#856B4E]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

