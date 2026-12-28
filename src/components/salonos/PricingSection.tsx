import React from 'react';
import { ArrowRight, Briefcase, CalendarClock, Check, FileSpreadsheet, Gift, ShoppingBag, Smartphone } from 'lucide-react';
import {
  formatEur,
  HighlightedFeature,
  Locale,
  PackageId,
  PACKAGES,
  UI_COPY,
} from '../../config/salonosConfig';
import { buildMarketingPath, pushAppUrl, scrollToSectionId } from '../../utils/routing';
import { CardSpotlight, MovingBorderCard } from '../common/AceternityEffects';

interface PricingSectionProps {
  locale: Locale;
  onSelectPackage: (packageId: PackageId) => void;
}

const HIGHLIGHT_ICONS: Record<
  HighlightedFeature['id'],
  React.ComponentType<{ className?: string }>
> = {
  'gift-cards-pos': Gift,
  'compliance-exports': FileSpreadsheet,
  'revenue-boosters': ShoppingBag,
  'team-scheduling': CalendarClock,
  'careers-board': Briefcase,
  'mobile-app': Smartphone,
};

export const PricingSection: React.FC<PricingSectionProps> = ({
  locale,
  onSelectPackage,
}) => {
  return (
    <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6 relative overflow-x-clip">
      <div className="mx-auto max-w-[1220px]">
        <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16">
          <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2.5">
            {UI_COPY.pricing.eyebrow[locale]}
          </p>
          <h2
            className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.06]"
            style={{ fontSize: 'clamp(2.15rem, 4.1vw, 3.4rem)' }}
          >
            {UI_COPY.pricing.heading[locale]}
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
            {UI_COPY.pricing.subheading[locale]}
          </p>
        </div>

        {/* 3 Large One-Time Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-5 items-stretch">
          {PACKAGES.map((pkg) => {
            const isPro = pkg.tone === 'professional';
            const isGrowth = pkg.tone === 'growth';
            const listFeatures = pkg.highlightedFeatures
              ? pkg.features[locale].slice(pkg.highlightedFeatures.length)
              : pkg.features[locale];

            const cardBody = (
              <div className="p-7 sm:p-8 flex flex-col h-full">
                {pkg.badge && (
                  <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#D99A18] dark:text-[#FFB020] mb-3">
                    {pkg.badge[locale]}
                  </p>
                )}

                <div>
                  <h3 className="font-display text-3xl sm:text-[34px] font-bold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#4A5A51] dark:text-[#9BAFA2]">
                    {pkg.subtitle[locale]}
                  </p>

                  {/* One-Time Fee Price Block */}
                  <div className="mt-6 pb-6 border-b border-[#DFE8DF] dark:border-[#294438]">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`font-display text-[44px] sm:text-[48px] font-bold tracking-tight tabular-nums leading-none ${
                          isPro
                            ? 'text-[#D99A18] dark:text-[#FFB020]'
                            : 'text-[#17251D] dark:text-[#F4F7F3]'
                        }`}
                      >
                        {formatEur(pkg.priceEur, locale)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#718078] dark:text-[#9BAFA2]">
                      {UI_COPY.pricing.oneTimeLabel[locale]}
                    </p>
                  </div>

                  <p className="mt-5 text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                    {pkg.description[locale]}
                  </p>
                </div>

                {/* Highlighted Professional Exclusives */}
                {pkg.highlightedFeatures && pkg.highlightedFeatures.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-[#D99A18]/35 dark:border-[#FFB020]/35 bg-gradient-to-br from-[#E6F7F0]/90 via-white/90 to-[#FFF6E0]/90 dark:from-[#20D995]/12 dark:via-[#101B16]/90 dark:to-[#FFB020]/12 p-4 shadow-[0_8px_24px_-12px_rgba(32,217,149,0.22)]">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#087D57] dark:text-[#B7FF4A] mb-3">
                      {locale === 'de'
                        ? 'Exklusive Professional-Highlights'
                        : 'Exclusive Professional Highlights'}
                    </p>
                    <div className="space-y-3">
                      {pkg.highlightedFeatures.map((feat) => {
                        const Icon = HIGHLIGHT_ICONS[feat.id];
                        return (
                          <div key={feat.id} className="flex items-start gap-2.5">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-gradient-to-br from-[#087D57] to-[#D99A18] dark:from-[#20D995] dark:to-[#FFB020] text-white dark:text-[#080D0B] shrink-0 mt-0.5 shadow-sm">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-snug">
                                {feat.title[locale]}
                              </p>
                              <p className="text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] leading-snug mt-0.5">
                                {feat.description[locale]}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Feature List */}
                <div className="mt-6 flex-1">
                  {pkg.includesPrefix && (
                    <p className="text-xs font-semibold text-[#087D57] dark:text-[#20D995] mb-3.5">
                      {pkg.includesPrefix[locale]}
                    </p>
                  )}
                  <ul className="space-y-2.5 text-sm text-[#17251D] dark:text-[#F4F7F3]/90">
                    {listFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 leading-snug">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro
                              ? 'text-[#D99A18] dark:text-[#FFB020]'
                              : isGrowth
                              ? 'text-[#087D57] dark:text-[#20D995]'
                              : 'text-[#6A9D35] dark:text-[#B7FF4A]'
                          }`}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Package CTA */}
                <div className="mt-8 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg.id)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      isPro
                        ? 'btn-amber-glow'
                        : isGrowth
                        ? 'bg-[#087D57] text-white hover:bg-[#066345] dark:bg-[#20D995] dark:text-[#080D0B] dark:hover:bg-[#3CE5A7]'
                        : 'bg-[#EAF0E6] text-[#17251D] hover:bg-[#DDE7D8] border border-[#DFE8DF] dark:bg-[#17271F] dark:text-[#F4F7F3] dark:border-[#294438] dark:hover:border-[#20D995]/40'
                    }`}
                  >
                    <span>{pkg.ctaLabel[locale]}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );

            if (isPro) {
              return (
                <MovingBorderCard
                  key={pkg.id}
                  className="lg:-my-5 lg:z-10 shadow-[0_28px_70px_-20px_rgba(32,217,149,0.22),0_14px_34px_-14px_rgba(255,176,32,0.2)]"
                  innerClassName="pricing-pro-card"
                >
                  <CardSpotlight spotlightColor="rgba(255, 176, 32, 0.14)" className="h-full rounded-[20px]">
                    {cardBody}
                  </CardSpotlight>
                </MovingBorderCard>
              );
            }

            return (
              <CardSpotlight
                key={pkg.id}
                spotlightColor={isGrowth ? 'rgba(32, 217, 149, 0.14)' : 'rgba(183, 255, 74, 0.10)'}
                className="salon-glass rounded-[22px] flex flex-col"
              >
                {cardBody}
              </CardSpotlight>
            );
          })}
        </div>

        {/* Footnote & jump to comparison */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs text-[#718078] dark:text-[#9BAFA2] text-center">
          <span>{UI_COPY.pricing.taxNote[locale]}</span>
          <a
            href={buildMarketingPath('comparison')}
            onClick={(e) => {
              e.preventDefault();
              pushAppUrl(buildMarketingPath('comparison'));
              scrollToSectionId('comparison');
            }}
            className="font-semibold text-[#17251D] dark:text-[#F4F7F3] underline underline-offset-4 hover:text-[#D99A18] dark:hover:text-[#FFB020] transition-colors whitespace-nowrap"
          >
            {UI_COPY.pricing.compareLink[locale]}
          </a>
        </div>
      </div>
    </section>
  );
};
