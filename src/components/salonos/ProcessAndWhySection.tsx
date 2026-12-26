import React from 'react';
import {
  BarChart3,
  Bot,
  Globe2,
  Languages,
  Layers,
  MessageSquareHeart,
  Scissors,
  Timer,
} from 'lucide-react';
import {
  Locale,
  PROCESS_STEPS,
  UI_COPY,
  WHY_PILLARS,
} from '../../config/salonosConfig';

interface ProcessAndWhySectionProps {
  locale: Locale;
}

const WHY_ICONS = [
  Layers,
  Scissors,
  Bot,
  Timer,
  MessageSquareHeart,
  Globe2,
  BarChart3,
  Languages,
];

export const ProcessAndWhySection: React.FC<ProcessAndWhySectionProps> = ({
  locale,
}) => {
  const factualFigures = [
    {
      value: '1',
      label: { de: 'Integrierte Plattform', en: 'Integrated platform' },
    },
    {
      value: '7',
      label: { de: 'Spezialisierte KI-Agenten', en: 'Specialized AI agents' },
    },
    {
      value: '3',
      label: { de: 'Transparente Einmalpakete', en: 'Transparent one-time plans' },
    },
    {
      value: '2',
      label: { de: 'Sprachen (DE & EN)', en: 'Languages (DE & EN)' },
    },
  ];

  return (
    <>
      {/* How SalonOS Works */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-[1220px]">
          <div className="max-w-2xl mb-12 sm:mb-14">
            <p className="text-xs sm:text-sm font-medium text-[#665378] mb-2">
              {UI_COPY.process.eyebrow[locale]}
            </p>
            <h2
              className="font-display font-semibold text-[#1f1b19] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
            >
              {UI_COPY.process.heading[locale]}
            </h2>
          </div>

          <div className="relative">
            {/* Desktop horizontal connecting hairline */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-[8%] right-[8%] h-px bg-gradient-to-r from-[#d6ccc0] via-[#b8a5c9] to-[#c9ab7e]"
            />
            {/* Mobile vertical connecting hairline */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute top-8 bottom-8 left-[23px] w-px bg-gradient-to-b from-[#d6ccc0] via-[#b8a5c9] to-[#c9ab7e]"
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-5 relative">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex lg:flex-col items-start gap-4 lg:gap-5"
                >
                  <div className="w-12 h-12 rounded-2xl salon-glass-strong flex items-center justify-center shrink-0 font-mono-num text-sm font-semibold text-[#665378] relative z-10">
                    {step.number}
                  </div>
                  <div className="salon-glass rounded-[22px] p-5 flex-1 w-full">
                    <h3 className="font-display text-2xl font-semibold text-[#1f1b19]">
                      {step.title[locale]}
                    </h3>
                    <p className="mt-2 text-sm text-[#514842] leading-relaxed">
                      {step.description[locale]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why SalonOS */}
      <section className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-[1220px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Editorial Intro + Factual Architecture Figures */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="text-xs sm:text-sm font-medium text-[#665378] mb-2">
                {UI_COPY.why.eyebrow[locale]}
              </p>
              <h2
                className="font-display font-semibold text-[#1f1b19] leading-[1.08]"
                style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
              >
                {UI_COPY.why.heading[locale]}
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-[#514842] leading-relaxed">
                {UI_COPY.why.subheading[locale]}
              </p>

              {/* Strictly factual platform figures (zero fabricated ROI claims) */}
              <div className="mt-8 grid grid-cols-2 gap-4 pt-6 border-t border-[#5e5146]/14">
                {factualFigures.map((fig) => (
                  <div key={fig.value + fig.label.en}>
                    <p className="font-mono-num text-3xl sm:text-4xl font-medium text-[#1f1b19]">
                      {fig.value}
                    </p>
                    <p className="text-xs text-[#70665e] mt-1">{fig.label[locale]}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 8-Pillar Icon Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WHY_PILLARS.map((pillar, idx) => {
                const Icon = WHY_ICONS[idx % WHY_ICONS.length];
                return (
                  <div
                    key={pillar.id}
                    className="salon-glass rounded-[22px] p-5 flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#f1ebf6] text-[#665378] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#1f1b19] leading-snug">
                        {pillar.title[locale]}
                      </h3>
                      <p className="mt-1 text-xs text-[#514842] leading-relaxed">
                        {pillar.description[locale]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
