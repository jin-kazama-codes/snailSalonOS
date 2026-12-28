import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  MessageSquare,
  Play,
  Send,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  formatEur,
  Locale,
  SALONOS_ASSETS,
  UI_COPY,
} from '../../config/salonosConfig';
import { buildMarketingPath, pushAppUrl, scrollToSectionId } from '../../utils/routing';
import {
  AuroraBackground,
  BackgroundBeams,
  CardSpotlight,
  SparklesCore,
  TextGenerateEffect,
} from '../common/AceternityEffects';

interface HeroSectionProps {
  locale: Locale;
  onBookDemo: () => void;
}

const SAMPLE_PROMPTS = [
  {
    id: 'gaps',
    label: { de: 'Freie Slots heute?', en: 'Open slots today?' },
    answer: {
      de: 'Heute sind noch 2 freie Slots um 14:30 (Stuhl 2, Balayage) und 16:00 (Stuhl 4, Schnitt) verfügbar.',
      en: '2 open slots remain today: 14:30 (Seat 2, Balayage) and 16:00 (Seat 4, Haircut).',
    },
  },
  {
    id: 'reminders',
    label: { de: 'Erinnerungsstatus', en: 'Reminder status' },
    answer: {
      de: 'Lina hat 14 Erinnerungen für morgen versendet. 12 Termine sind bereits bestätigt, 2 warten auf Rückmeldung.',
      en: 'Lina sent 14 reminders for tomorrow. 12 visits are confirmed, 2 are awaiting reply.',
    },
  },
  {
    id: 'revenue',
    label: { de: 'Umsatz diese Woche', en: 'Revenue this week' },
    answer: {
      de: 'Aktuell 8.420 € gebucht (19% mehr als Vorwoche). Stärkster Bereich: Coloration & Styling.',
      en: 'Currently €8,420 booked (+19% vs last week). Highest category: Coloring & Styling.',
    },
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ locale, onBookDemo }) => {
  const [activePromptId, setActivePromptId] = useState<string>('reminders');
  const activePrompt =
    SAMPLE_PROMPTS.find((p) => p.id === activePromptId) || SAMPLE_PROMPTS[0];

  return (
    <AuroraBackground className="overflow-x-clip">
      <section
        id="product"
        className="relative pt-12 sm:pt-16 pb-20 sm:pb-28 px-4 sm:px-6 overflow-x-clip"
      >
        <BackgroundBeams className="opacity-50 dark:opacity-75" />

        <div className="relative z-10 mx-auto max-w-[1220px]">
          {/* Top Centered Copy */}
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-4">
              {UI_COPY.hero.eyebrow[locale]}
            </p>

            <h1
              className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.03em] leading-[1.04]"
              style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)' }}
            >
              <TextGenerateEffect
                words={UI_COPY.hero.headline[locale]}
                highlightWords={['KI-Betriebssystem', 'Betriebssystem', 'AI', 'Operating', 'System', 'modernen', 'modern']}
              />
            </h1>

            <p className="mt-5 font-display text-xl sm:text-2xl font-medium text-[#D99A18] dark:text-[#FFB020]">
              “{UI_COPY.hero.tagline[locale]}”
            </p>

            <p className="mt-4 text-base sm:text-lg text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed max-w-2xl mx-auto">
              {UI_COPY.hero.subheadline[locale]}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href={buildMarketingPath('pricing')}
                onClick={(e) => {
                  e.preventDefault();
                  pushAppUrl(buildMarketingPath('pricing'));
                  scrollToSectionId('pricing');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold btn-amber-glow transition-all whitespace-nowrap"
              >
                <span>{UI_COPY.hero.primaryCta[locale]}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onBookDemo}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold salon-glass-strong text-[#17251D] dark:text-[#F4F7F3] hover:border-[#087D57]/45 dark:hover:border-[#20D995]/50 transition-all cursor-pointer whitespace-nowrap"
              >
                {UI_COPY.hero.secondaryCta[locale]}
              </button>
              <a
                href={buildMarketingPath('video')}
                onClick={(e) => {
                  e.preventDefault();
                  pushAppUrl(buildMarketingPath('video'));
                  scrollToSectionId('video');
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold text-[#4A5A51] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3] hover:bg-[#087D57]/8 dark:hover:bg-[#20D995]/10 transition-all whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#087D57] dark:text-[#20D995]" />
                <span>{locale === 'de' ? 'Promo-Video' : 'Promo Video'}</span>
              </a>
            </div>

            <p className="mt-5 text-xs text-[#718078] dark:text-[#9BAFA2]">
              {UI_COPY.hero.footnote[locale]}
            </p>
          </div>

          {/* Overlapping Emerald Amber Glassmorphism Product Mockup Composition */}
          <div className="relative mt-14 sm:mt-16 lg:mt-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-10 rounded-[48px] -z-10 opacity-90"
              style={{
                background:
                  'radial-gradient(ellipse at 25% 30%, rgba(32, 217, 149, 0.14) 0%, transparent 60%), radial-gradient(ellipse at 80% 70%, rgba(255, 176, 32, 0.12) 0%, transparent 60%)',
              }}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* Main Center Dashboard Mockup Card */}
              <CardSpotlight
                spotlightColor="rgba(32, 217, 149, 0.12)"
                className="lg:col-span-8 salon-glass-strong rounded-[24px] p-5 sm:p-6"
              >
                {/* Mockup Window Chrome */}
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#DFE8DF] dark:border-[#294438]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#E06C75]/75" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FFB020]/85" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#20D995]/85" />
                    </div>
                    <span className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] truncate">
                      {locale === 'de'
                        ? 'SalonOS · Tagesübersicht'
                        : 'SalonOS · Daily Overview'}
                    </span>
                  </div>
                  <span className="text-xs text-[#718078] dark:text-[#9BAFA2] font-mono-num shrink-0">
                    {locale === 'de' ? 'Mo, 14. April' : 'Mon, 14 April'}
                  </span>
                </div>

                {/* KPI Strip inside Mockup */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mt-5">
                  <div className="rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5">
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {locale === 'de' ? 'Tagesumsatz' : 'Today’s Revenue'}
                    </p>
                    <p className="mt-1 font-display text-2xl sm:text-[26px] font-bold tabular-nums text-[#D99A18] dark:text-[#FFB020]">
                      {formatEur(2480, locale)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#4D7A22] dark:text-[#B7FF4A]">
                      <TrendingUp className="w-3 h-3" />
                      <span>{locale === 'de' ? '14 Buchungen' : '14 bookings'}</span>
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3.5">
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {locale === 'de' ? 'Auslastung' : 'Floor Occupancy'}
                    </p>
                    <p className="mt-1 font-display text-2xl sm:text-[26px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
                      86%
                    </p>
                    <div className="mt-2 h-1.5 rounded-full bg-[#DFE8DF] dark:bg-[#294438] overflow-hidden">
                      <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-[#20D995] via-[#B7FF4A] to-[#FFB020]" />
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#E6F7F0] dark:bg-[#20D995]/12 border border-[#087D57]/25 dark:border-[#20D995]/30 p-3.5">
                    <p className="text-[11px] font-medium text-[#087D57] dark:text-[#20D995]">
                      {locale === 'de' ? 'KI-Erinnerungen' : 'AI Reminders'}
                    </p>
                    <p className="mt-1 font-display text-2xl sm:text-[26px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
                      12 / 14
                    </p>
                    <p className="mt-1 text-[11px] text-[#087D57] dark:text-[#20D995]">
                      {locale === 'de' ? 'Bestätigt für morgen' : 'Confirmed for tomorrow'}
                    </p>
                  </div>
                </div>

                {/* Revenue Trend + Appointment Calendar Lanes */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-5">
                  {/* Schedule Board Mockup */}
                  <div className="md:col-span-7 rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                        <Calendar className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />
                        {locale === 'de' ? 'Team-Kalender' : 'Team Schedule Board'}
                      </span>
                      <span className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-mono-num">
                        09:00 – 18:00
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        {
                          name: 'Marie K.',
                          role: locale === 'de' ? 'Frei' : 'Available',
                          statusColor: 'text-[#4D7A22] dark:text-[#B7FF4A]',
                          avatar: SALONOS_ASSETS.agentReminder,
                          slot1: {
                            left: '6%',
                            width: '40%',
                            label: 'Balayage · 10:00',
                            tone: 'bg-[#FFF6E0] dark:bg-[#FFB020]/16 text-[#9A6B0A] dark:text-[#FFB020] border-[#D99A18]/35 dark:border-[#FFB020]/40',
                          },
                          slot2: {
                            left: '54%',
                            width: '36%',
                            label: locale === 'de' ? 'Schnitt · 14:30' : 'Cut · 14:30',
                            tone: 'bg-[#E6F7F0] dark:bg-[#20D995]/16 text-[#066345] dark:text-[#20D995] border-[#087D57]/35 dark:border-[#20D995]/40',
                          },
                        },
                        {
                          name: 'Jonas W.',
                          role: locale === 'de' ? 'Im Termin' : 'In Progress',
                          statusColor: 'text-[#087D57] dark:text-[#20D995]',
                          avatar: SALONOS_ASSETS.agentCalendar,
                          slot1: {
                            left: '14%',
                            width: '32%',
                            label: locale === 'de' ? 'Herrenschnitt' : 'Tailored Cut',
                            tone: 'bg-[#E6F6F5] dark:bg-[#4FD1C5]/16 text-[#0F615B] dark:text-[#4FD1C5] border-[#0F766E]/30 dark:border-[#4FD1C5]/40',
                          },
                          slot2: {
                            left: '50%',
                            width: '44%',
                            label: locale === 'de' ? 'Farbe & Glossing' : 'Color & Gloss',
                            tone: 'bg-[#F3EEFF] dark:bg-[#A78BFA]/16 text-[#5B21B6] dark:text-[#C4B5FD] border-[#6D28D9]/30 dark:border-[#A78BFA]/40',
                          },
                        },
                        {
                          name: 'Sofie L.',
                          role: locale === 'de' ? 'Frei' : 'Available',
                          statusColor: 'text-[#4D7A22] dark:text-[#B7FF4A]',
                          avatar: SALONOS_ASSETS.agentFollowup,
                          slot1: {
                            left: '2%',
                            width: '28%',
                            label: locale === 'de' ? 'Gesichtspflege' : 'Facial Spa',
                            tone: 'bg-[#EFF7E6] dark:bg-[#B7FF4A]/14 text-[#4D7A22] dark:text-[#B7FF4A] border-[#6A9D35]/30 dark:border-[#B7FF4A]/35',
                          },
                          slot2: {
                            left: '38%',
                            width: '48%',
                            label: locale === 'de' ? 'Wellness-Paket' : 'Wellness Ritual',
                            tone: 'bg-[#FFF6E0] dark:bg-[#FFB020]/16 text-[#9A6B0A] dark:text-[#FFB020] border-[#D99A18]/35 dark:border-[#FFB020]/40',
                          },
                        },
                      ].map((lane) => (
                        <div key={lane.name} className="flex items-center gap-2.5">
                          <div className="w-[86px] shrink-0 flex items-center gap-2">
                            <img
                              src={lane.avatar}
                              alt={lane.name}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded-full object-cover object-top shrink-0 ring-1 ring-[#20D995]/30"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                                {lane.name}
                              </p>
                              <p className={`text-[10px] leading-tight ${lane.statusColor}`}>
                                {lane.role}
                              </p>
                            </div>
                          </div>
                          <div className="relative flex-1 h-8 rounded-lg bg-[#EAF0E6] dark:bg-[#17271F]/80 overflow-hidden">
                            <span
                              className={`absolute top-1 bottom-1 rounded-md border px-2 flex items-center text-[10px] font-medium truncate ${lane.slot1.tone}`}
                              style={{ left: lane.slot1.left, width: lane.slot1.width }}
                            >
                              {lane.slot1.label}
                            </span>
                            <span
                              className={`absolute top-1 bottom-1 rounded-md border px-2 flex items-center text-[10px] font-medium truncate ${lane.slot2.tone}`}
                              style={{ left: lane.slot2.left, width: lane.slot2.width }}
                            >
                              {lane.slot2.label}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mini Sparkline + Online Booking Snapshot */}
                  <div className="md:col-span-5 flex flex-col gap-3.5">
                    <div className="rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-4 flex-1 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                          {locale === 'de' ? 'Umsatzverlauf' : 'Revenue Trend'}
                        </span>
                        <span className="text-[11px] text-[#087D57] dark:text-[#20D995] font-medium">
                          {locale === 'de' ? '+19% · 7 Tage' : '+19% · 7 days'}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 220 72"
                        className="w-full h-[68px] mt-2 overflow-visible"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="hero-spark-fill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#20D995" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#20D995" stopOpacity="0.01" />
                          </linearGradient>
                          <linearGradient id="hero-spark-line" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#20D995" />
                            <stop offset="60%" stopColor="#B7FF4A" />
                            <stop offset="100%" stopColor="#FFB020" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 54 C 30 48, 42 56, 72 36 C 102 18, 124 38, 152 24 C 178 12, 198 18, 220 8 L 220 70 L 0 70 Z"
                          fill="url(#hero-spark-fill)"
                        />
                        <path
                          d="M0 54 C 30 48, 42 56, 72 36 C 102 18, 124 38, 152 24 C 178 12, 198 18, 220 8"
                          fill="none"
                          stroke="url(#hero-spark-line)"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <circle cx="220" cy="8" r="4" fill="#FFB020" />
                      </svg>
                    </div>

                    {/* Customer Online Booking Mini Card */}
                    <div className="rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3 flex items-center gap-3">
                      <img
                        src={SALONOS_ASSETS.serviceHair}
                        alt={locale === 'de' ? 'Online-Buchung Vorschau' : 'Online booking preview'}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover object-top shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                          {locale === 'de' ? 'Neue Online-Buchung' : 'New online booking'}
                        </p>
                        <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                          {locale === 'de' ? 'Schnitt & Styling · 15:30' : 'Cut & Styling · 15:30'}
                        </p>
                        <p className="text-[10px] text-[#4D7A22] dark:text-[#B7FF4A] inline-flex items-center gap-1 mt-0.5">
                          <Check className="w-3 h-3" />
                          <span>{locale === 'de' ? 'Automatisch bestätigt' : 'Auto-confirmed'}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardSpotlight>

              {/* Right Column: Overlapping Interactive AI Assistant Chat + Availability Card */}
              <div className="lg:col-span-4 flex flex-col gap-5 lg:-mt-4">
                <div className="relative salon-glass-strong rounded-[24px] p-5 border border-[#087D57]/30 dark:border-[#20D995]/35 animate-float-gentle overflow-hidden">
                  <SparklesCore className="opacity-55" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 pb-3.5 border-b border-[#DFE8DF] dark:border-[#294438]">
                      <div className="relative shrink-0">
                        <img
                          src={SALONOS_ASSETS.agentBusiness}
                          alt={locale === 'de' ? 'Theo — KI-Business-Assistent' : 'Theo — AI Business Assistant'}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#20D995]/50"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ai-gradient-badge flex items-center justify-center ring-2 ring-white dark:ring-[#101B16]">
                          <Sparkles className="w-2 h-2 text-[#080D0B]" />
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
                          Theo · {locale === 'de' ? 'KI-Assistent' : 'AI Assistant'}
                        </p>
                        <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                          {locale === 'de' ? 'Vorschau interaktiv testen' : 'Click a prompt to preview'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 space-y-2.5">
                      <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#17251D] dark:bg-[#FFB020] text-[#F4F7F3] dark:text-[#080D0B] font-medium px-3.5 py-2 text-xs">
                        {activePrompt.label[locale]}
                      </div>
                      <div className="mr-auto max-w-[94%] rounded-2xl rounded-tl-sm bg-[#E6F7F0] dark:bg-[#17271F] border border-[#087D57]/20 dark:border-[#20D995]/30 text-[#17251D] dark:text-[#F4F7F3] px-3.5 py-2.5 text-xs leading-relaxed">
                        {activePrompt.answer[locale]}
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {SAMPLE_PROMPTS.map((prompt) => (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => setActivePromptId(prompt.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                            activePromptId === prompt.id
                              ? 'bg-[#087D57] text-white dark:bg-[#20D995] dark:text-[#080D0B]'
                              : 'bg-[#EAF0E6] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#4A5A51] dark:text-[#9BAFA2] hover:border-[#20D995]/40'
                          }`}
                        >
                          {prompt.label[locale]}
                        </button>
                      ))}
                    </div>

                    <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#F4F7F1] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] px-3 py-2 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 text-[#087D57] dark:text-[#20D995]" />
                      <span className="truncate flex-1">
                        {locale === 'de' ? 'Frage an SalonOS stellen …' : 'Ask SalonOS anything …'}
                      </span>
                      <Send className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020] shrink-0" />
                    </div>
                  </div>
                </div>

                {/* WhatsApp Reminder Preview Card */}
                <div className="salon-glass rounded-[22px] p-4 flex items-start gap-3 animate-float-delayed">
                  <img
                    src={SALONOS_ASSETS.agentReminder}
                    alt={locale === 'de' ? 'Lina — KI-Erinnerungs-Agent' : 'Lina — AI Reminder Agent'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover object-top shrink-0 ring-1 ring-[#B7FF4A]/40"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                        Lina · {locale === 'de' ? 'Erinnerung' : 'Reminder'}
                      </p>
                      <span className="text-[10px] text-[#4D7A22] dark:text-[#B7FF4A] font-mono-num shrink-0">
                        <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                        48h
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                      {locale === 'de'
                        ? '„Hallo Clara, wir freuen uns auf Ihren Termin am Donnerstag um 11:00 Uhr.“'
                        : '“Hi Clara, looking forward to your appointment on Thursday at 11:00.”'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AuroraBackground>
  );
};
