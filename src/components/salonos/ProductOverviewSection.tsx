import React from 'react';
import {
  Check,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Star,
} from 'lucide-react';
import {
  Locale,
  PRODUCT_PILLARS,
  ProductPillar,
  SALONOS_ASSETS,
  UI_COPY,
} from '../../config/salonosConfig';

interface ProductOverviewSectionProps {
  locale: Locale;
}

const PillarVisual: React.FC<{ visualKey: ProductPillar['visualKey']; locale: Locale }> = ({
  visualKey,
  locale,
}) => {
  switch (visualKey) {
    case 'management':
      return (
        <div className="h-[172px] rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-[#70665e]">
            <span>{locale === 'de' ? 'Arbeitsplätze' : 'Workstations'}</span>
            <span className="font-mono-num">6 / 7</span>
          </div>
          <div className="grid grid-cols-3 gap-2 my-auto">
            {[
              { seat: locale === 'de' ? 'Stuhl 1' : 'Seat 1', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#ebe4f1] text-[#453554]' },
              { seat: locale === 'de' ? 'Stuhl 2' : 'Seat 2', state: locale === 'de' ? 'Frei' : 'Open', cls: 'bg-[#e8efe9] text-[#3a5243]' },
              { seat: locale === 'de' ? 'Stuhl 3' : 'Seat 3', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#f2e7d7] text-[#60482a]' },
              { seat: 'Spa 1', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#f4e8e9] text-[#693c46]' },
              { seat: locale === 'de' ? 'Stuhl 4' : 'Seat 4', state: locale === 'de' ? 'Pause' : 'Break', cls: 'bg-[#ece8e3] text-[#5c534c]' },
              { seat: locale === 'de' ? 'Stuhl 5' : 'Seat 5', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#ebe4f1] text-[#453554]' },
            ].map((item) => (
              <div key={item.seat} className={`rounded-xl px-2 py-2.5 text-center ${item.cls}`}>
                <p className="text-[11px] font-semibold leading-tight">{item.seat}</p>
                <p className="text-[10px] opacity-80 mt-0.5">{item.state}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'customers':
      return (
        <div className="h-[172px] rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <img
              src={SALONOS_ASSETS.agentReminder}
              alt="Customer profile preview"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover object-top shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1f1b19] truncate">Hannah Becker</p>
              <p className="text-[11px] text-[#70665e]">
                {locale === 'de' ? 'Stammkundin · 14 Besuche' : 'Regular · 14 visits'}
              </p>
            </div>
          </div>
          <div className="space-y-2 pt-2 border-t border-[#5e5146]/10 text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-[#70665e]">{locale === 'de' ? 'Letzter Service' : 'Last visit'}</span>
              <span className="font-medium text-[#1f1b19]">Balayage & Gloss</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#70665e]">{locale === 'de' ? 'Präferenz' : 'Preference'}</span>
              <span className="font-medium text-[#1f1b19]">
                {locale === 'de' ? 'Ruhiger Platz · Tee' : 'Quiet seat · Tea'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#70665e]">{locale === 'de' ? 'Nächster Zyklus' : 'Next cycle'}</span>
              <span className="font-medium text-[#665378]">
                {locale === 'de' ? 'In 6 Wochen' : 'In 6 weeks'}
              </span>
            </div>
          </div>
        </div>
      );

    case 'intelligence':
      return (
        <div className="h-[172px] rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5 flex flex-col justify-between">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#70665e]">
                {locale === 'de' ? 'Cashflow-Übersicht' : 'Cashflow Overview'}
              </p>
              <p className="font-mono-num text-xl font-medium text-[#1f1b19]">
                {locale === 'de' ? '34.820 €' : '€34,820'}
              </p>
            </div>
            <span className="text-[11px] text-[#55705f] font-medium">
              {locale === 'de' ? 'Beispielansicht' : 'Sample view'}
            </span>
          </div>
          <div className="flex items-end gap-2 h-20 pt-2">
            {[42, 58, 49, 71, 64, 86, 78, 92].map((height, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-md ${
                  i >= 6
                    ? 'bg-gradient-to-t from-[#665378] to-[#a98656]'
                    : 'bg-[#e5ddd2]'
                }`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      );

    case 'digital':
      return (
        <div className="h-[172px] rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 overflow-hidden flex flex-col">
          <div className="flex items-center gap-2 px-3 py-2 bg-[#f3ede4] border-b border-[#5e5146]/10 text-[10px] text-[#665d55]">
            <Globe className="w-3 h-3 text-[#665378]" />
            <span className="truncate font-mono-num">ihr-salon.de</span>
          </div>
          <div className="relative flex-1 flex items-center gap-3 p-3">
            <img
              src={SALONOS_ASSETS.salonHeroVertical}
              alt="Salon website preview"
              referrerPolicy="no-referrer"
              className="w-20 h-full rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-display text-lg font-semibold leading-tight text-[#1f1b19]">
                {locale === 'de' ? 'Ihr Salon online' : 'Your Salon Online'}
              </p>
              <div className="flex items-center gap-1 text-[10px] text-[#70665e]">
                <MapPin className="w-3 h-3 text-[#a98656] shrink-0" />
                <span>Google Maps</span>
                <span aria-hidden="true">·</span>
                <Star className="w-3 h-3 fill-[#a98656] text-[#a98656] shrink-0" />
                <span>4.9</span>
              </div>
              <div className="inline-flex px-2.5 py-1 rounded-lg bg-[#1f1b19] text-[#fcfaf7] text-[10px] font-medium">
                {locale === 'de' ? 'Online buchen' : 'Book online'}
              </div>
            </div>
          </div>
        </div>
      );

    case 'automation':
      return (
        <div className="h-[172px] rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5 flex flex-col justify-center gap-2.5">
          {[
            {
              icon: <MessageCircle className="w-3.5 h-3.5 text-[#55705f]" />,
              title: 'WhatsApp',
              text: locale === 'de' ? 'Terminerinnerung 48 h vorher' : 'Reminder 48 h before visit',
              bg: 'bg-[#edf3ee]',
            },
            {
              icon: <Mail className="w-3.5 h-3.5 text-[#665378]" />,
              title: locale === 'de' ? 'E-Mail' : 'Email',
              text: locale === 'de' ? 'Pflegetipps nach Behandlung' : 'Post-visit care summary',
              bg: 'bg-[#f1ebf6]',
            },
            {
              icon: <Check className="w-3.5 h-3.5 text-[#a98656]" />,
              title: locale === 'de' ? 'Reaktivierung' : 'Re-engagement',
              text: locale === 'de' ? 'Freundlicher Impuls nach 8 Wochen' : 'Polite check-in after 8 weeks',
              bg: 'bg-[#f5ede0]',
            },
          ].map((row) => (
            <div key={row.title} className={`flex items-center gap-2.5 rounded-xl px-3 py-2 ${row.bg}`}>
              <span className="shrink-0">{row.icon}</span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#1f1b19] leading-tight">{row.title}</p>
                <p className="text-[10px] text-[#514842] truncate">{row.text}</p>
              </div>
            </div>
          ))}
        </div>
      );

    case 'growth':
      return (
        <div className="h-[172px] rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 rounded-xl bg-[#f3ede4] px-3 py-2 text-[11px] text-[#514842]">
            <Search className="w-3.5 h-3.5 text-[#665378] shrink-0" />
            <span className="truncate">
              {locale === 'de' ? 'Balayage Salon in meiner Nähe' : 'Balayage salon near me'}
            </span>
          </div>
          <div className="space-y-2">
            <div className="rounded-xl bg-[#f1ebf6] border border-[#665378]/15 p-2.5">
              <p className="text-[10px] font-semibold text-[#665378]">
                {locale === 'de' ? 'KI-Blog · Entwurf bereit' : 'AI Blog · Ready to publish'}
              </p>
              <p className="text-xs font-medium text-[#1f1b19] mt-0.5 truncate">
                {locale === 'de'
                  ? 'Pflegeguide für langanhaltende Farbe'
                  : 'Care guide for long-lasting color'}
              </p>
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#70665e] px-1">
              <span>SEO · AEO</span>
              <span>{locale === 'de' ? 'Strukturierte Inhalte' : 'Structured content'}</span>
            </div>
          </div>
        </div>
      );
  }
};

export const ProductOverviewSection: React.FC<ProductOverviewSectionProps> = ({
  locale,
}) => {
  return (
    <section id="features" className="py-20 sm:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-[1220px]">
        <div className="max-w-2xl mb-12 sm:mb-14">
          <p className="text-xs sm:text-sm font-medium text-[#665378] mb-2.5">
            {UI_COPY.overview.eyebrow[locale]}
          </p>
          <h2
            className="font-display font-semibold text-[#1f1b19] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
          >
            {UI_COPY.overview.heading[locale]}
          </h2>
          <p className="mt-3.5 text-base text-[#514842] leading-relaxed">
            {UI_COPY.overview.subheading[locale]}
          </p>
        </div>

        {/* 6 Visual Feature Cards in airy responsive grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {PRODUCT_PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="salon-glass rounded-[24px] p-5 sm:p-6 flex flex-col gap-5 hover:shadow-[0_22px_50px_-24px_rgba(42,32,24,0.2)] transition-shadow duration-200"
            >
              <PillarVisual visualKey={pillar.visualKey} locale={locale} />

              <div>
                <p className="text-xs font-mono-num text-[#70665e] mb-1">
                  {pillar.index}
                </p>
                <h3 className="font-display text-[26px] font-semibold leading-tight text-[#1f1b19]">
                  {pillar.title[locale]}
                </h3>
                <p className="mt-2 text-sm text-[#514842] leading-relaxed">
                  {pillar.summary[locale]}
                </p>
              </div>

              <ul className="mt-auto pt-4 border-t border-[#5e5146]/12 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-[#3b342f]">
                {pillar.items[locale].map((item) => (
                  <li key={item} className="flex items-center gap-1.5 min-w-0">
                    <Check className="w-3.5 h-3.5 text-[#665378] shrink-0" />
                    <span className="truncate">{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
