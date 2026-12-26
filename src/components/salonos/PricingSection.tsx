import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  formatEur,
  Locale,
  PackageId,
  PACKAGES,
  UI_COPY,
} from '../../config/salonosConfig';

interface PricingSectionProps {
  locale: Locale;
  onSelectPackage: (packageId: PackageId) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  locale,
  onSelectPackage,
}) => {
  return (
    <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6 relative overflow-x-clip">
      <div className="mx-auto max-w-[1220px]">
        <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16">
          <p className="text-xs sm:text-sm font-medium text-[#665378] mb-2.5">
            {UI_COPY.pricing.eyebrow[locale]}
          </p>
          <h2
            className="font-display font-semibold text-[#1f1b19] leading-[1.06]"
            style={{ fontSize: 'clamp(2.15rem, 4.1vw, 3.4rem)' }}
          >
            {UI_COPY.pricing.heading[locale]}
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-[#514842] leading-relaxed">
            {UI_COPY.pricing.subheading[locale]}
          </p>
        </div>

        {/* 3 Large One-Time Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-5 items-stretch">
          {PACKAGES.map((pkg) => {
            const isPro = pkg.tone === 'professional';
            const isGrowth = pkg.tone === 'growth';

            return (
              <article
                key={pkg.id}
                className={`relative rounded-[28px] p-7 sm:p-8 flex flex-col transition-transform duration-200 ${
                  isPro
                    ? 'pricing-pro-card lg:-my-5 lg:py-11 lg:z-10'
                    : isGrowth
                    ? 'bg-gradient-to-b from-[#fcfaf8]/92 to-[#f1ebf6]/82 border border-[#665378]/20 shadow-[0_18px_46px_-22px_rgba(102,83,120,0.22)] backdrop-blur-lg'
                    : 'bg-[#fcfaf6]/88 border border-[#5e5146]/14 shadow-[0_14px_34px_-18px_rgba(42,32,24,0.1)] backdrop-blur-md'
                }`}
              >
                {/* Recommended Top Label (Pro only) */}
                {pkg.badge && (
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#665378] mb-3">
                    {pkg.badge[locale]}
                  </p>
                )}

                <div>
                  <h3 className="font-display text-3xl sm:text-[34px] font-semibold text-[#1f1b19] leading-tight">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#514842]">
                    {pkg.subtitle[locale]}
                  </p>

                  {/* One-Time Fee Price Block */}
                  <div className="mt-6 pb-6 border-b border-[#5e5146]/14">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-num text-[42px] sm:text-[46px] font-medium tracking-tight text-[#1f1b19] leading-none">
                        {formatEur(pkg.priceEur, locale)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#70665e]">
                      {UI_COPY.pricing.oneTimeLabel[locale]}
                    </p>
                  </div>

                  <p className="mt-5 text-sm text-[#514842] leading-relaxed">
                    {pkg.description[locale]}
                  </p>
                </div>

                {/* Feature List */}
                <div className="mt-6 flex-1">
                  {pkg.includesPrefix && (
                    <p className="text-xs font-semibold text-[#665378] mb-3.5">
                      {pkg.includesPrefix[locale]}
                    </p>
                  )}
                  <ul className="space-y-2.5 text-sm text-[#2d2622]">
                    {pkg.features[locale].map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 leading-snug">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro
                              ? 'text-[#665378]'
                              : isGrowth
                              ? 'text-[#7a648f]'
                              : 'text-[#8c785c]'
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
                        ? 'bg-[#1f1b19] text-[#fcfaf7] hover:bg-[#342c28] shadow-[0_14px_30px_-10px_rgba(31,27,25,0.45)]'
                        : isGrowth
                        ? 'bg-[#665378] text-white hover:bg-[#564566] shadow-[0_10px_24px_-10px_rgba(102,83,120,0.45)]'
                        : 'bg-[#efe9e0] text-[#1f1b19] hover:bg-[#e5ddd0] border border-[#5e5146]/12'
                    }`}
                  >
                    <span>{pkg.ctaLabel[locale]}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clean transparency footnote & jump to comparison */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs text-[#70665e] text-center">
          <span>{UI_COPY.pricing.taxNote[locale]}</span>
          <a
            href="#comparison"
            className="font-semibold text-[#1f1b19] underline underline-offset-4 hover:text-[#665378] transition-colors whitespace-nowrap"
          >
            {UI_COPY.pricing.compareLink[locale]}
          </a>
        </div>
      </div>
    </section>
  );
};
