import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Locale, SALONOS_ASSETS, UI_COPY } from '../../config/salonosConfig';

interface FinalCTASectionProps {
  locale: Locale;
  onBookDemo: () => void;
}

export const FinalCTASection: React.FC<FinalCTASectionProps> = ({
  locale,
  onBookDemo,
}) => {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-[1220px]">
        <div className="relative rounded-[34px] overflow-hidden min-h-[420px] sm:min-h-[460px] flex items-center justify-center p-6 sm:p-12 shadow-[0_30px_70px_-28px_rgba(31,27,25,0.42)]">
          {/* Background Photography with Fallback Gradient */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#3a3029] via-[#4a3e48] to-[#2e2621]"
          />
          <img
            src={SALONOS_ASSETS.ctaSanctuary}
            alt={locale === 'de' ? 'Modernes europäisches Salon-Interieur' : 'Luxury European salon interior'}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Measured Contrast Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1f1b19]/75 via-[#1f1b19]/42 to-[#1f1b19]/35"
          />

          {/* Glassmorphism CTA Panel */}
          <div className="relative z-10 w-full max-w-2xl rounded-[28px] bg-[#fcfaf7]/86 backdrop-blur-xl border border-white/60 p-7 sm:p-11 text-center shadow-2xl">
            <h2
              className="font-display font-semibold text-[#1f1b19] leading-[1.06]"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
            >
              {UI_COPY.finalCta.heading[locale]}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#4a413b] leading-relaxed max-w-xl mx-auto">
              {UI_COPY.finalCta.subheading[locale]}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onBookDemo}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold bg-[#1f1b19] text-[#fcfaf7] hover:bg-[#352d29] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{UI_COPY.finalCta.primary[locale]}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold bg-white/90 text-[#1f1b19] border border-[#5e5146]/18 hover:bg-white transition-colors whitespace-nowrap"
              >
                {UI_COPY.finalCta.secondary[locale]}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
