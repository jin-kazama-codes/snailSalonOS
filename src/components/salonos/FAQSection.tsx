import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, Locale, UI_COPY } from '../../config/salonosConfig';

interface FAQSectionProps {
  locale: Locale;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ locale }) => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section id="faq" className="py-20 sm:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-[920px]">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2">
            {UI_COPY.faq.eyebrow[locale]}
          </p>
          <h2
            className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
          >
            {UI_COPY.faq.heading[locale]}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4A5A51] dark:text-[#9BAFA2]">
            {UI_COPY.faq.subheading[locale]}
          </p>
        </div>

        <div className="salon-glass-strong rounded-[24px] divide-y divide-[#DFE8DF] dark:divide-[#294438] overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4.5 sm:py-5 flex items-center justify-between gap-4 text-left hover:bg-[#EAF0E6]/60 dark:hover:bg-[#17271F]/65 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-snug">
                    {item.question[locale]}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#718078] dark:text-[#9BAFA2] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#087D57] dark:text-[#20D995]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed animate-fade-up">
                    {item.answer[locale]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
