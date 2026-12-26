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
  const [expandedId, setExpandedId] = useState<string | null>('ai-blog');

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
            highlight ? 'bg-[#665378] text-white' : 'bg-[#ece5df] text-[#1f1b19]'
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
          className="inline-flex items-center justify-center w-6 h-6 text-[#b5aba2]"
          aria-label={UI_COPY.comparison.notIncluded[locale]}
        >
          <Minus className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span
        className={`text-xs font-semibold ${
          highlight ? 'text-[#665378]' : 'text-[#514842]'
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
            <p className="text-xs sm:text-sm font-medium text-[#665378] mb-2">
              {UI_COPY.comparison.eyebrow[locale]}
            </p>
            <h2
              className="font-display font-semibold text-[#1f1b19] leading-[1.08]"
              style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.85rem)' }}
            >
              {UI_COPY.comparison.heading[locale]}
            </h2>
            <p className="mt-2.5 text-sm text-[#514842]">
              {UI_COPY.comparison.subheading[locale]}
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#efe9e0] border border-[#5e5146]/12 overflow-x-auto max-w-full">
            {(['all', 'operations', 'digital', 'ai'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === key
                    ? 'bg-white text-[#1f1b19] shadow-sm'
                    : 'text-[#665d55] hover:text-[#1f1b19]'
                }`}
              >
                {UI_COPY.comparison.filters[key][locale]}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Table Card */}
        <div className="salon-glass-strong rounded-[26px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse">
              <thead>
                <tr className="border-b border-[#5e5146]/14 bg-[#f5efe7]/80">
                  <th className="text-left py-4 px-5 sm:px-6 text-xs font-semibold text-[#70665e] w-[42%]">
                    {UI_COPY.comparison.featureCol[locale]}
                  </th>
                  {PACKAGES.map((pkg) => {
                    const isPro = pkg.tone === 'professional';
                    return (
                      <th
                        key={pkg.id}
                        className={`text-center py-4 px-4 w-[19.3%] ${
                          isPro ? 'bg-[#eee7f3]/75' : ''
                        }`}
                      >
                        <p className="font-display text-xl font-semibold text-[#1f1b19] leading-tight">
                          {pkg.name}
                        </p>
                        <p className="font-mono-num text-xs text-[#665378] font-medium mt-0.5">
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
                        className="border-b border-[#5e5146]/10 last:border-b-0 hover:bg-[#f7f2eb]/70 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-5 sm:px-6">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[#1f1b19]">
                              {row.label[locale]}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#8c8279] transition-transform shrink-0 ${
                                isOpen ? 'rotate-180 text-[#665378]' : ''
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
                        <td className="py-3.5 px-4 text-center bg-[#f1ebf6]/45">
                          {renderCell(row.professional, true)}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b border-[#5e5146]/10 bg-[#faf6f1]/90">
                          <td colSpan={4} className="px-5 sm:px-6 py-3.5 text-xs sm:text-sm text-[#514842] leading-relaxed">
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
