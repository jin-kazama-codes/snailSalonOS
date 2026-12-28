import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Locale, SALONOS_ASSETS, UI_COPY } from '../../config/salonosConfig';
import { buildMarketingPath, pushAppUrl, scrollToSectionId } from '../../utils/routing';
import { SparklesCore } from '../common/AceternityEffects';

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
        <div className="relative rounded-[28px] overflow-hidden min-h-[420px] sm:min-h-[460px] flex items-center justify-center p-6 sm:p-12 border border-[#DFE8DF] dark:border-[#294438] shadow-[0_30px_70px_-24px_rgba(8,13,11,0.55)]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#080D0B] via-[#101B16] to-[#0D2118]"
          />
          <img
            src={SALONOS_ASSETS.ctaSanctuary}
            alt={locale === 'de' ? 'Modernes europäisches Salon-Interieur' : 'Luxury European salon interior'}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080D0B]/92 via-[#080D0B]/62 to-[#080D0B]/48"
          />
          <SparklesCore className="opacity-45" />

          <div className="relative z-10 w-full max-w-2xl rounded-[24px] bg-white/92 dark:bg-[#101B16]/88 backdrop-blur-md border border-white/60 dark:border-[#20D995]/30 p-7 sm:p-11 text-center shadow-2xl">
            <h2
              className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.06]"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
            >
              {UI_COPY.finalCta.heading[locale]}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed max-w-xl mx-auto">
              {UI_COPY.finalCta.subheading[locale]}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onBookDemo}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold btn-amber-glow transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{UI_COPY.finalCta.primary[locale]}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={buildMarketingPath('pricing')}
                onClick={(e) => {
                  e.preventDefault();
                  pushAppUrl(buildMarketingPath('pricing'));
                  scrollToSectionId('pricing');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold bg-[#EAF0E6] text-[#17251D] border border-[#DFE8DF] hover:bg-white dark:bg-[#17271F] dark:text-[#F4F7F3] dark:border-[#294438] dark:hover:border-[#20D995]/45 transition-colors whitespace-nowrap"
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
