import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  MessageSquare,
  Play,
  Send,
  TrendingUp,
} from 'lucide-react';
import {
  formatEur,
  Locale,
  SALONOS_ASSETS,
  UI_COPY,
} from '../../config/salonosConfig';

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
      en: 'Currently €8,420 booked across services. Highest category: Coloring & Styling.',
    },
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ locale, onBookDemo }) => {
  const [activePromptId, setActivePromptId] = useState<string>('reminders');
  const activePrompt =
    SAMPLE_PROMPTS.find((p) => p.id === activePromptId) || SAMPLE_PROMPTS[0];

  return (
    <section
      id="product"
      className="relative pt-10 sm:pt-14 pb-20 sm:pb-28 px-4 sm:px-6 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1220px]">
        {/* Top Centered Copy */}
        <div className="max-w-3xl mx-auto text-center animate-fade-up">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#665378] mb-4">
            {UI_COPY.hero.eyebrow[locale]}
          </p>

          <h1
            className="font-display font-semibold text-[#1f1b19] tracking-[-0.02em] leading-[1.05]"
            style={{ fontSize: 'clamp(2.45rem, 5.2vw, 4.35rem)' }}
          >
            {UI_COPY.hero.headline[locale]}
          </h1>

          <p className="mt-4 font-display italic text-xl sm:text-2xl text-[#665378]">
            “{UI_COPY.hero.tagline[locale]}”
          </p>

          <p className="mt-4 text-base sm:text-lg text-[#514842] leading-relaxed max-w-2xl mx-auto">
            {UI_COPY.hero.subheadline[locale]}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold bg-[#1f1b19] text-[#fcfaf7] hover:bg-[#352d29] transition-all shadow-lg shadow-[#1f1b19]/15 whitespace-nowrap"
            >
              <span>{UI_COPY.hero.primaryCta[locale]}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onBookDemo}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold salon-glass-strong text-[#1f1b19] hover:bg-white transition-all cursor-pointer whitespace-nowrap"
            >
              {UI_COPY.hero.secondaryCta[locale]}
            </button>
            <a
              href="#video"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold text-[#514842] hover:text-[#1f1b19] hover:bg-white/60 transition-all whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current text-[#665378]" />
              <span>{locale === 'de' ? 'Promo-Video' : 'Promo Video'}</span>
            </a>
          </div>

          <p className="mt-5 text-xs text-[#70665e]">
            {UI_COPY.hero.footnote[locale]}
          </p>
        </div>

        {/* Overlapping Glassmorphism Product Mockup Composition */}
        <div className="relative mt-14 sm:mt-16 lg:mt-20">
          {/* Ambient soft halo behind mockup */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-6 -inset-y-6 rounded-[40px] bg-gradient-to-br from-[#e7def0]/60 via-[#f6efe5]/40 to-[#eddcc4]/60 blur-2xl -z-10"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Main Center Dashboard Mockup Card */}
            <div className="lg:col-span-8 salon-glass-strong rounded-[26px] p-5 sm:p-6">
              {/* Mockup Window Chrome */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#5e5146]/12">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d6cfc6]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d6cfc6]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d6cfc6]" />
                  </div>
                  <span className="text-xs font-medium text-[#70665e] truncate">
                    {locale === 'de'
                      ? 'SalonOS · Tagesübersicht'
                      : 'SalonOS · Daily Overview'}
                  </span>
                </div>
                <span className="text-xs text-[#70665e] font-mono-num shrink-0">
                  {locale === 'de' ? 'Mo, 14. April' : 'Mon, 14 April'}
                </span>
              </div>

              {/* KPI Strip inside Mockup */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mt-5">
                <div className="rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5">
                  <p className="text-[11px] text-[#70665e]">
                    {locale === 'de' ? 'Tagesumsatz' : 'Today’s Revenue'}
                  </p>
                  <p className="mt-1 font-mono-num text-xl sm:text-2xl font-medium text-[#1f1b19]">
                    {formatEur(2480, locale)}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#55705f]">
                    <TrendingUp className="w-3 h-3" />
                    <span>{locale === 'de' ? '14 Buchungen' : '14 bookings'}</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3.5">
                  <p className="text-[11px] text-[#70665e]">
                    {locale === 'de' ? 'Auslastung' : 'Floor Occupancy'}
                  </p>
                  <p className="mt-1 font-mono-num text-xl sm:text-2xl font-medium text-[#1f1b19]">
                    86%
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-[#e9e2d8] overflow-hidden">
                    <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-[#665378] to-[#a98656]" />
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#f3eef8] border border-[#665378]/15 p-3.5">
                  <p className="text-[11px] text-[#665378]">
                    {locale === 'de' ? 'KI-Erinnerungen' : 'AI Reminders'}
                  </p>
                  <p className="mt-1 font-mono-num text-xl sm:text-2xl font-medium text-[#1f1b19]">
                    12 / 14
                  </p>
                  <p className="mt-1 text-[11px] text-[#665378]">
                    {locale === 'de' ? 'Bestätigt für morgen' : 'Confirmed for tomorrow'}
                  </p>
                </div>
              </div>

              {/* Revenue Trend + Appointment Calendar Lanes */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-5">
                {/* Schedule Board Mockup */}
                <div className="md:col-span-7 rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1f1b19]">
                      <Calendar className="w-3.5 h-3.5 text-[#665378]" />
                      {locale === 'de' ? 'Team-Kalender' : 'Team Schedule Board'}
                    </span>
                    <span className="text-[11px] text-[#70665e] font-mono-num">
                      09:00 – 18:00
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      {
                        name: 'Marie K.',
                        role: locale === 'de' ? 'Frei' : 'Available',
                        statusColor: 'text-[#55705f]',
                        avatar: SALONOS_ASSETS.agentReminder,
                        slot1: { left: '6%', width: '40%', label: 'Balayage · 10:00', tone: 'bg-[#ebe4f1] text-[#453554] border-[#665378]/20' },
                        slot2: { left: '54%', width: '36%', label: locale === 'de' ? 'Schnitt · 14:30' : 'Cut · 14:30', tone: 'bg-[#f4e8e9] text-[#6d3f49] border-[#a56e79]/20' },
                      },
                      {
                        name: 'Jonas W.',
                        role: locale === 'de' ? 'Im Termin' : 'Busy',
                        statusColor: 'text-[#8c6b3d]',
                        avatar: SALONOS_ASSETS.agentCalendar,
                        slot1: { left: '14%', width: '32%', label: locale === 'de' ? 'Herrenschnitt' : 'Tailored Cut', tone: 'bg-[#f2e7d7] text-[#634b2b] border-[#a98656]/25' },
                        slot2: { left: '50%', width: '44%', label: 'Color & Gloss', tone: 'bg-[#eae6e1] text-[#3c3530] border-[#5e5146]/18' },
                      },
                      {
                        name: 'Sofie L.',
                        role: locale === 'de' ? 'Frei' : 'Available',
                        statusColor: 'text-[#55705f]',
                        avatar: SALONOS_ASSETS.agentFollowup,
                        slot1: { left: '2%', width: '28%', label: 'Facial Spa', tone: 'bg-[#e7efe9] text-[#3b5244] border-[#55705f]/20' },
                        slot2: { left: '38%', width: '48%', label: locale === 'de' ? 'Wellness-Paket' : 'Wellness Ritual', tone: 'bg-[#ebe4f1] text-[#453554] border-[#665378]/20' },
                      },
                    ].map((lane) => (
                      <div key={lane.name} className="flex items-center gap-2.5">
                        <div className="w-[86px] shrink-0 flex items-center gap-2">
                          <img
                            src={lane.avatar}
                            alt={lane.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover object-top shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-[#1f1b19] truncate">
                              {lane.name}
                            </p>
                            <p className={`text-[10px] leading-tight ${lane.statusColor}`}>
                              {lane.role}
                            </p>
                          </div>
                        </div>
                        <div className="relative flex-1 h-8 rounded-lg bg-[#f2ece4]/80 overflow-hidden">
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
                  <div className="rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-4 flex-1 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1f1b19]">
                        {locale === 'de' ? 'Umsatzverlauf' : 'Revenue Trend'}
                      </span>
                      <span className="text-[11px] text-[#70665e]">
                        {locale === 'de' ? '7 Tage' : '7 days'}
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 220 72"
                      className="w-full h-[68px] mt-2 overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="hero-spark-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#665378" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#665378" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 54 C 30 48, 42 56, 72 36 C 102 18, 124 38, 152 24 C 178 12, 198 18, 220 8 L 220 70 L 0 70 Z"
                        fill="url(#hero-spark-fill)"
                      />
                      <path
                        d="M0 54 C 30 48, 42 56, 72 36 C 102 18, 124 38, 152 24 C 178 12, 198 18, 220 8"
                        fill="none"
                        stroke="#665378"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <circle cx="220" cy="8" r="3.5" fill="#a98656" />
                    </svg>
                  </div>

                  {/* Customer Online Booking Mini Card */}
                  <div className="rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3 flex items-center gap-3">
                    <img
                      src={SALONOS_ASSETS.serviceHair}
                      alt={locale === 'de' ? 'Online-Buchung Vorschau' : 'Online booking preview'}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover object-top shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-[#70665e]">
                        {locale === 'de' ? 'Neue Online-Buchung' : 'New online booking'}
                      </p>
                      <p className="text-xs font-semibold text-[#1f1b19] truncate">
                        {locale === 'de' ? 'Schnitt & Styling · 15:30' : 'Cut & Styling · 15:30'}
                      </p>
                      <p className="text-[10px] text-[#55705f] inline-flex items-center gap-1 mt-0.5">
                        <Check className="w-3 h-3" />
                        <span>{locale === 'de' ? 'Automatisch bestätigt' : 'Auto-confirmed'}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Overlapping Interactive AI Assistant Chat + Availability Card */}
            <div className="lg:col-span-4 flex flex-col gap-5 lg:-mt-4">
              {/* Interactive AI Business Assistant Chat Mockup */}
              <div className="salon-glass-strong rounded-[26px] p-5 border border-[#665378]/20 animate-float-gentle">
                <div className="flex items-center gap-3 pb-3.5 border-b border-[#5e5146]/12">
                  <img
                    src={SALONOS_ASSETS.agentBusiness}
                    alt="Theo — AI Business Assistant"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover object-top shrink-0 border border-[#665378]/20"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1f1b19] leading-tight">
                      Theo · {locale === 'de' ? 'KI-Assistent' : 'AI Assistant'}
                    </p>
                    <p className="text-[11px] text-[#70665e]">
                      {locale === 'de' ? 'Vorschau interaktiv testen' : 'Click a prompt to preview'}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#1f1b19] text-[#fcfaf7] px-3.5 py-2 text-xs">
                    {activePrompt.label[locale]}
                  </div>
                  <div className="mr-auto max-w-[94%] rounded-2xl rounded-tl-sm bg-[#f2ecf7] border border-[#665378]/15 text-[#2d2533] px-3.5 py-2.5 text-xs leading-relaxed">
                    {activePrompt.answer[locale]}
                  </div>
                </div>

                {/* Quick clickable sample prompts */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((prompt) => (
                    <button
                      key={prompt.id}
                      type="button"
                      onClick={() => setActivePromptId(prompt.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        activePromptId === prompt.id
                          ? 'bg-[#665378] text-white'
                          : 'bg-[#f1ebe2] text-[#514842] hover:bg-[#e7dfd4]'
                      }`}
                    >
                      {prompt.label[locale]}
                    </button>
                  ))}
                </div>

                <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#fbf8f4] border border-[#5e5146]/12 px-3 py-2 text-[11px] text-[#70665e]">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate flex-1">
                    {locale === 'de' ? 'Frage an SalonOS stellen …' : 'Ask SalonOS anything …'}
                  </span>
                  <Send className="w-3.5 h-3.5 text-[#665378] shrink-0" />
                </div>
              </div>

              {/* WhatsApp Reminder Preview Card */}
              <div className="salon-glass rounded-[22px] p-4 flex items-start gap-3 animate-float-delayed">
                <img
                  src={SALONOS_ASSETS.agentReminder}
                  alt="Lina — AI Reminder Agent"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1f1b19] truncate">
                      Lina · {locale === 'de' ? 'Erinnerung' : 'Reminder'}
                    </p>
                    <span className="text-[10px] text-[#70665e] font-mono-num shrink-0">
                      <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                      48h
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#514842] leading-relaxed">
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
  );
};
