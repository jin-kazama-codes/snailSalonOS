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
import { CardSpotlight } from '../common/AceternityEffects';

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
        <div className="h-[172px] rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            <span>{locale === 'de' ? 'Arbeitsplätze' : 'Workstations'}</span>
            <span className="font-mono-num text-[#17251D] dark:text-[#F4F7F3] font-medium">6 / 7</span>
          </div>
          <div className="grid grid-cols-3 gap-2 my-auto">
            {[
              { seat: locale === 'de' ? 'Stuhl 1' : 'Seat 1', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#FFF6E0] dark:bg-[#FFB020]/16 text-[#9A6B0A] dark:text-[#FFB020] border border-[#D99A18]/25 dark:border-[#FFB020]/30' },
              { seat: locale === 'de' ? 'Stuhl 2' : 'Seat 2', state: locale === 'de' ? 'Frei' : 'Open', cls: 'bg-[#EFF7E6] dark:bg-[#B7FF4A]/14 text-[#4D7A22] dark:text-[#B7FF4A] border border-[#6A9D35]/25 dark:border-[#B7FF4A]/30' },
              { seat: locale === 'de' ? 'Stuhl 3' : 'Seat 3', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#E6F7F0] dark:bg-[#20D995]/14 text-[#066345] dark:text-[#20D995] border border-[#087D57]/25 dark:border-[#20D995]/30' },
              { seat: 'Spa 1', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#F3EEFF] dark:bg-[#A78BFA]/15 text-[#5B21B6] dark:text-[#C4B5FD] border border-[#6D28D9]/25 dark:border-[#A78BFA]/30' },
              { seat: locale === 'de' ? 'Stuhl 4' : 'Seat 4', state: locale === 'de' ? 'Pause' : 'Break', cls: 'bg-[#EAF0E6] dark:bg-[#17271F] text-[#4A5A51] dark:text-[#9BAFA2] border border-[#DFE8DF] dark:border-[#294438]' },
              { seat: locale === 'de' ? 'Stuhl 5' : 'Seat 5', state: locale === 'de' ? 'Belegt' : 'Active', cls: 'bg-[#E6F6F5] dark:bg-[#4FD1C5]/14 text-[#0F615B] dark:text-[#4FD1C5] border border-[#0F766E]/25 dark:border-[#4FD1C5]/30' },
            ].map((item) => (
              <div key={item.seat} className={`rounded-xl px-2 py-2.5 text-center ${item.cls}`}>
                <p className="text-[11px] font-semibold leading-tight">{item.seat}</p>
                <p className="text-[10px] opacity-90 mt-0.5">{item.state}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'customers':
      return (
        <div className="h-[172px] rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <img
              src={SALONOS_ASSETS.agentReminder}
              alt={locale === 'de' ? 'Vorschau Kundenprofil' : 'Customer profile preview'}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover object-top shrink-0 ring-1 ring-[#20D995]/30"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">Hannah Becker</p>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                {locale === 'de' ? 'Stammkundin · 14 Besuche' : 'Regular · 14 visits'}
              </p>
            </div>
          </div>
          <div className="space-y-2 pt-2 border-t border-[#DFE8DF] dark:border-[#294438] text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-[#718078] dark:text-[#9BAFA2]">{locale === 'de' ? 'Letzter Service' : 'Last visit'}</span>
              <span className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                {locale === 'de' ? 'Balayage & Glossing' : 'Balayage & Gloss'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#718078] dark:text-[#9BAFA2]">{locale === 'de' ? 'Präferenz' : 'Preference'}</span>
              <span className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                {locale === 'de' ? 'Ruhiger Platz · Tee' : 'Quiet seat · Tea'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#718078] dark:text-[#9BAFA2]">{locale === 'de' ? 'Nächster Zyklus' : 'Next cycle'}</span>
              <span className="font-semibold text-[#087D57] dark:text-[#20D995]">
                {locale === 'de' ? 'In 6 Wochen' : 'In 6 weeks'}
              </span>
            </div>
          </div>
        </div>
      );

    case 'intelligence':
      return (
        <div className="h-[172px] rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5 flex flex-col justify-between">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                {locale === 'de' ? 'Cashflow-Übersicht' : 'Cashflow Overview'}
              </p>
              <p className="font-display text-2xl font-bold tabular-nums text-[#D99A18] dark:text-[#FFB020]">
                {locale === 'de' ? '34.820 €' : '€34,820'}
              </p>
            </div>
            <span className="text-[11px] text-[#4D7A22] dark:text-[#B7FF4A] font-medium">
              {locale === 'de' ? 'Beispielansicht' : 'Sample view'}
            </span>
          </div>
          <div className="flex items-end gap-2 h-20 pt-2">
            {[42, 58, 49, 71, 64, 86, 78, 92].map((height, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-md ${
                  i >= 6
                    ? 'bg-gradient-to-t from-[#087D57] via-[#20D995] to-[#FFB020]'
                    : 'bg-[#C9DBD0] dark:bg-[#294438]'
                }`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      );

    case 'digital':
      return (
        <div className="h-[172px] rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] overflow-hidden flex flex-col">
          <div className="flex items-center gap-2 px-3 py-2 bg-[#EAF0E6] dark:bg-[#17271F] border-b border-[#DFE8DF] dark:border-[#294438] text-[10px] text-[#4A5A51] dark:text-[#9BAFA2]">
            <Globe className="w-3 h-3 text-[#087D57] dark:text-[#20D995]" />
            <span className="truncate font-mono-num">
              {locale === 'de' ? 'ihr-salon.de' : 'your-salon.com'}
            </span>
          </div>
          <div className="relative flex-1 flex items-center gap-3 p-3">
            <img
              src={SALONOS_ASSETS.salonHeroVertical}
              alt={locale === 'de' ? 'Vorschau Salon-Website' : 'Salon website preview'}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-20 h-full rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-display text-lg font-bold leading-tight text-[#17251D] dark:text-[#F4F7F3]">
                {locale === 'de' ? 'Ihr Salon online' : 'Your Salon Online'}
              </p>
              <div className="flex items-center gap-1 text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                <MapPin className="w-3 h-3 text-[#D99A18] dark:text-[#FFB020] shrink-0" />
                <span>Google Maps</span>
                <span aria-hidden="true">·</span>
                <Star className="w-3 h-3 fill-[#D99A18] text-[#D99A18] dark:fill-[#FFB020] dark:text-[#FFB020] shrink-0" />
                <span className="text-[#17251D] dark:text-[#F4F7F3] font-medium">
                  {locale === 'de' ? '4,9' : '4.9'}
                </span>
              </div>
              <div className="inline-flex px-2.5 py-1 rounded-lg btn-amber-glow text-[10px] font-semibold">
                {locale === 'de' ? 'Online buchen' : 'Book online'}
              </div>
            </div>
          </div>
        </div>
      );

    case 'automation':
      return (
        <div className="h-[172px] rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5 flex flex-col justify-center gap-2.5">
          {[
            {
              icon: <MessageCircle className="w-3.5 h-3.5 text-[#4D7A22] dark:text-[#B7FF4A]" />,
              title: 'WhatsApp',
              text: locale === 'de' ? 'Terminerinnerung 48 h vorher' : 'Reminder 48 h before visit',
              bg: 'bg-[#EFF7E6] dark:bg-[#B7FF4A]/12 border border-[#6A9D35]/20 dark:border-[#B7FF4A]/25',
            },
            {
              icon: <Mail className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />,
              title: locale === 'de' ? 'E-Mail' : 'Email',
              text: locale === 'de' ? 'Pflegetipps nach Behandlung' : 'Post-visit care summary',
              bg: 'bg-[#E6F7F0] dark:bg-[#20D995]/12 border border-[#087D57]/20 dark:border-[#20D995]/25',
            },
            {
              icon: <Check className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />,
              title: locale === 'de' ? 'Reaktivierung' : 'Re-engagement',
              text: locale === 'de' ? 'Freundlicher Impuls nach 8 Wochen' : 'Polite check-in after 8 weeks',
              bg: 'bg-[#FFF6E0] dark:bg-[#FFB020]/12 border border-[#D99A18]/20 dark:border-[#FFB020]/25',
            },
          ].map((row) => (
            <div key={row.title} className={`flex items-center gap-2.5 rounded-xl px-3 py-2 ${row.bg}`}>
              <span className="shrink-0">{row.icon}</span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-tight">{row.title}</p>
                <p className="text-[10px] text-[#4A5A51] dark:text-[#9BAFA2] truncate">{row.text}</p>
              </div>
            </div>
          ))}
        </div>
      );

    case 'growth':
      return (
        <div className="h-[172px] rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 rounded-xl bg-[#EAF0E6] dark:bg-[#17271F] border border-[#DFE8DF] dark:border-[#294438] px-3 py-2 text-[11px] text-[#17251D] dark:text-[#F4F7F3]">
            <Search className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995] shrink-0" />
            <span className="truncate">
              {locale === 'de' ? 'Balayage Salon in meiner Nähe' : 'Balayage salon near me'}
            </span>
          </div>
          <div className="space-y-2">
            <div className="rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/12 border border-[#087D57]/25 dark:border-[#20D995]/30 p-2.5">
              <p className="text-[10px] font-semibold text-[#087D57] dark:text-[#20D995]">
                {locale === 'de' ? 'KI-Blog · Entwurf bereit' : 'AI Blog · Ready to publish'}
              </p>
              <p className="text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] mt-0.5 truncate">
                {locale === 'de'
                  ? 'Pflegeguide für langanhaltende Farbe'
                  : 'Care guide for long-lasting color'}
              </p>
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#718078] dark:text-[#9BAFA2] px-1">
              <span className="font-semibold text-[#D99A18] dark:text-[#FFB020]">SEO · AEO</span>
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
          <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2.5">
            {UI_COPY.overview.eyebrow[locale]}
          </p>
          <h2
            className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
          >
            {UI_COPY.overview.heading[locale]}
          </h2>
          <p className="mt-3.5 text-base text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
            {UI_COPY.overview.subheading[locale]}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {PRODUCT_PILLARS.map((pillar) => (
            <CardSpotlight
              key={pillar.id}
              spotlightColor="rgba(32, 217, 149, 0.12)"
              className="salon-glass rounded-[20px] p-5 sm:p-6 flex flex-col gap-5 hover:border-[#087D57]/40 dark:hover:border-[#20D995]/40 transition-colors"
            >
              <div className="flex flex-col gap-5 h-full">
                <PillarVisual visualKey={pillar.visualKey} locale={locale} />

                <div>
                  <p className="text-xs font-mono-num font-semibold text-[#D99A18] dark:text-[#FFB020] mb-1">
                    {pillar.index}
                  </p>
                  <h3 className="font-display text-[24px] font-bold leading-tight text-[#17251D] dark:text-[#F4F7F3]">
                    {pillar.title[locale]}
                  </h3>
                  <p className="mt-2 text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                    {pillar.summary[locale]}
                  </p>
                </div>

                <ul className="mt-auto pt-4 border-t border-[#DFE8DF] dark:border-[#294438] grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-[#17251D] dark:text-[#F4F7F3]/90">
                  {pillar.items[locale].map((item) => (
                    <li key={item} className="flex items-center gap-1.5 min-w-0">
                      <Check className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995] shrink-0" />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardSpotlight>
          ))}
        </div>
      </div>
    </section>
  );
};
