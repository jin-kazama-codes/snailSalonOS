import React from 'react';
import {
  formatEur,
  Locale,
  MONTHLY_SERVICES,
  UI_COPY,
} from '../../config/salonosConfig';

interface MonthlyServicesSectionProps {
  locale: Locale;
}

export const MonthlyServicesSection: React.FC<MonthlyServicesSectionProps> = ({
  locale,
}) => {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-[1160px]">
        <div className="salon-glass-strong rounded-[26px] p-6 sm:p-10">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2">
              {UI_COPY.monthly.eyebrow[locale]}
            </p>
            <h2
              className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.08]"
              style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.75rem)' }}
            >
              {UI_COPY.monthly.heading[locale]}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#4A5A51] dark:text-[#9BAFA2]">
              {UI_COPY.monthly.subheading[locale]}
            </p>
          </div>

          <div className="divide-y divide-[#DFE8DF] dark:divide-[#294438] border-y border-[#DFE8DF] dark:border-[#294438]">
            {MONTHLY_SERVICES.map((service) => (
              <div
                key={service.id}
                className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6"
              >
                <div className="min-w-0 max-w-2xl">
                  <h3 className="text-base font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                    {service.title[locale]}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5 leading-relaxed">
                    {service.description[locale]}
                  </p>
                </div>
                <div className="shrink-0 sm:text-right">
                  <span className="text-xs text-[#718078] dark:text-[#9BAFA2] mr-1.5">
                    {UI_COPY.monthly.fromPrefix[locale]}
                  </span>
                  <span className="font-display text-xl font-bold tabular-nums text-[#D99A18] dark:text-[#FFB020]">
                    {formatEur(service.fromPriceEur, locale)}
                  </span>
                  <span className="text-xs text-[#718078] dark:text-[#9BAFA2] ml-1">
                    {UI_COPY.monthly.perMonth[locale]}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-[#718078] dark:text-[#9BAFA2] leading-relaxed max-w-3xl">
            {UI_COPY.monthly.disclaimer[locale]}
          </p>
        </div>
      </div>
    </section>
  );
};
