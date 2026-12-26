import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Minus } from 'lucide-react';
import {
  COMPARISON_ROWS,
  ComparisonCategory,
  formatEur,
  Locale,
  PACKAGES,
  UI_COPY,
} from '../../config/salonosConfig';

interface ComparisonTableSectionProps {
  locale: Locale;
}

export const ComparisonTableSection: React.FC<ComparisonTableSectionProps> = ({
  locale,
}) => {
  const [filter, setFilter] = useState<'all' | ComparisonCategory>('all');
  const [expandedId, setExpandedId] = useState<string | null>('revenue-boosters');

  const rows = useMemo(() => {
    if (filter === 'all') return COMPARISON_ROWS;
    return COMPARISON_ROWS.filter((row) => row.category === filter);
  }, [filter]);

  const renderCell = (
    value: boolean | { de: string; en: string },
    highlight = false,
  ) => {
    if (value === true) {
      return (
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
            highlight
              ? 'bg-[#FFB020] text-[#080D0B] shadow-sm'
              : 'bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/20 dark:text-[#20D995]'
          }`}
          aria-label={UI_COPY.comparison.included[locale]}
        >
          <Check className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (value === false) {
      return (
        <span
          className="inline-flex items-center justify-center w-6 h-6 text-[#9BAFA2]/60 dark:text-[#496356]"
          aria-label={UI_COPY.comparison.notIncluded[locale]}
        >
          <Minus className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span
        className={`text-xs font-semibold ${
          highlight ? 'text-[#D99A18] dark:text-[#FFB020]' : 'text-[#4A5A51] dark:text-[#9BAFA2]'
        }`}
      >
        {value[locale]}
      </span>
    );
  };

  return (
    <section id="comparison" className="py-16 sm:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2">
              {UI_COPY.comparison.eyebrow[locale]}
            </p>
            <h2
              className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.08]"
              style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.85rem)' }}
            >
              {UI_COPY.comparison.heading[locale]}
            </h2>
            <p className="mt-2.5 text-sm text-[#4A5A51] dark:text-[#9BAFA2]">
              {UI_COPY.comparison.subheading[locale]}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAF0E6] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] overflow-x-auto max-w-full">
            {(['all', 'operations', 'digital', 'ai'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === key
                    ? 'bg-white text-[#17251D] shadow-sm dark:bg-[#20D995]/20 dark:text-[#F4F7F3] dark:border dark:border-[#20D995]/30'
                    : 'text-[#718078] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                }`}
              >
                {UI_COPY.comparison.filters[key][locale]}
              </button>
            ))}
          </div>
        </div>

        <div className="salon-glass-strong rounded-[24px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse">
              <thead>
                <tr className="border-b border-[#DFE8DF] dark:border-[#294438] bg-[#EAF0E6]/75 dark:bg-[#101B16]/90">
                  <th className="text-left py-4 px-5 sm:px-6 text-xs font-semibold text-[#718078] dark:text-[#9BAFA2] w-[42%]">
                    {UI_COPY.comparison.featureCol[locale]}
                  </th>
                  {PACKAGES.map((pkg) => {
                    const isPro = pkg.tone === 'professional';
                    return (
                      <th
                        key={pkg.id}
                        className={`text-center py-4 px-4 w-[19.3%] ${
                          isPro ? 'bg-[#FFF6E0]/75 dark:bg-[#FFB020]/10' : ''
                        }`}
                      >
                        <p className="font-display text-xl font-bold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
                          {pkg.name}
                        </p>
                        <p
                          className={`font-mono-num text-xs font-semibold mt-0.5 ${
                            isPro
                              ? 'text-[#D99A18] dark:text-[#FFB020]'
                              : 'text-[#087D57] dark:text-[#20D995]'
                          }`}
                        >
                          {formatEur(pkg.priceEur, locale)}
                        </p>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const isOpen = expandedId === row.id;
                  return (
                    <React.Fragment key={row.id}>
                      <tr
                        onClick={() => setExpandedId(isOpen ? null : row.id)}
                        className="border-b border-[#DFE8DF] dark:border-[#294438]/70 last:border-b-0 hover:bg-[#EAF0E6]/60 dark:hover:bg-[#17271F]/70 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-5 sm:px-6">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3]">
                              {row.label[locale]}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#718078] dark:text-[#9BAFA2] transition-transform shrink-0 ${
                                isOpen ? 'rotate-180 text-[#087D57] dark:text-[#20D995]' : ''
                              }`}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {renderCell(row.starter)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {renderCell(row.growth)}
                        </td>
                        <td className="py-3.5 px-4 text-center bg-[#FFF6E0]/35 dark:bg-[#FFB020]/[0.05]">
                          {renderCell(row.professional, true)}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b border-[#DFE8DF] dark:border-[#294438]/70 bg-[#F4F7F1] dark:bg-[#0D1612]">
                          <td colSpan={4} className="px-5 sm:px-6 py-3.5 text-xs sm:text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                            {row.detail[locale]}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
