import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Gift,
  Heart,
  Home,
  MapPin,
  MessageSquare,
  QrCode,
  Repeat,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { Locale, SALONOS_ASSETS } from '../../config/salonosConfig';

interface CustomerAppShowcaseSectionProps {
  locale: Locale;
  onExploreDemo?: () => void;
}

type ScreenId = 'home' | 'booking' | 'loyalty' | 'wallet' | 'reminders';

interface AppScreenMeta {
  id: ScreenId;
  title: { de: string; en: string };
  subtitle: { de: string; en: string };
  description: { de: string; en: string };
  icon: React.ComponentType<{ className?: string }>;
}

const APP_SCREENS: AppScreenMeta[] = [
  {
    id: 'home',
    title: { de: 'Salon-Startseite & Rebook', en: 'Home & Quick Rebook' },
    subtitle: { de: 'Persönlicher Empfang auf einen Blick', en: 'Personalized salon feed at a glance' },
    description: {
      de: 'Nächster Termin, Lieblingsstylist:in, Filiale und direkte Schnellaktionen wie Buchen, Gutscheine oder Prämien.',
      en: 'Upcoming visit countdown, favourite stylist, branch switcher, and one-tap actions for booking, gifts, and rewards.',
    },
    icon: Home,
  },
  {
    id: 'booking',
    title: { de: '24/7 Echtzeit-Terminbuchung', en: '24/7 Live Appointment Booking' },
    subtitle: { de: 'In Sekunden buchen ohne Telefonat', en: 'Book in seconds without calling' },
    description: {
      de: 'Leistung, Fachkraft, Wunschfiliale und freie Zeitslots direkt live aus dem Salon-Kalender auswählen.',
      en: 'Pick treatments, specialist, preferred branch, and real-time conflict-free slots synced with the salon calendar.',
    },
    icon: Calendar,
  },
  {
    id: 'loyalty',
    title: { de: 'Treuepunkte & Service-Prämien', en: 'Loyalty Points & Rewards' },
    subtitle: { de: '1 € Umsatz = 1 Punkt sammeln', en: 'Earn 1 pt for every €1 spent' },
    description: {
      de: 'Aktueller Punktestand, Fortschritt zur nächsten Stufe und direkte Einlösung gegen Rabatte oder Behandlungen.',
      en: 'Live points balance, tier progress bar, and instant redemption toward service discounts or complimentary treatments.',
    },
    icon: Award,
  },
  {
    id: 'wallet',
    title: { de: 'Gutscheine & Mitgliedschaften', en: 'Gift Cards & Memberships' },
    subtitle: { de: 'Digitale Wallet im Salon-Design', en: 'Digital salon wallet built right in' },
    description: {
      de: 'Geschenkgutscheine mit QR-Code verschenken, Restguthaben prüfen und monatliche Salon-Abos komfortabel verwalten.',
      en: 'Gift digital vouchers with scannable codes, track balances, and monitor monthly membership visits effortlessly.',
    },
    icon: Gift,
  },
  {
    id: 'reminders',
    title: { de: 'Erinnerungen & Aftercare', en: 'Reminders & Aftercare' },
    subtitle: { de: 'Weniger No-Shows, mehr Bindung', en: 'Fewer no-shows, lasting care' },
    description: {
      de: 'Automatische 48-Stunden-Terminerinnerung, Pflegehinweise nach dem Besuch und direkte 5-Sterne-Bewertung.',
      en: 'Automated 48h appointment reminders with one-tap confirm/reschedule, tailored aftercare tips, and review invites.',
    },
    icon: Bell,
  },
];

const PhoneScreenContent: React.FC<{ screenId: ScreenId; locale: Locale }> = ({
  screenId,
  locale,
}) => {
  const isDe = locale === 'de';
  const brandName = isDe ? 'Atelier Lumière' : 'Meadow & Co.';
  const branchName = isDe ? 'Maximilianstraße, München' : 'Burford, Cotswolds';

  switch (screenId) {
    case 'home':
      return (
        <div className="flex flex-col h-full bg-[#F7F9F5] dark:bg-[#0D1612] text-[#17251D] dark:text-[#F4F7F3] px-4 pt-3 pb-3">
          {/* App Header */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-[#087D57] dark:text-[#20D995] font-semibold">
                {brandName}
              </p>
              <p className="text-[13px] font-display font-bold leading-tight">
                {isDe ? 'Hallo, Hannah' : 'Welcome, Hannah'}
              </p>
            </div>
            <img
              src={SALONOS_ASSETS.agentReminder}
              alt="Hannah"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover object-top ring-2 ring-[#20D995]/30"
            />
          </div>

          {/* Upcoming Visit Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0F261D] via-[#101B16] to-[#1D3228] text-[#F4F7F3] p-3 mb-3 shadow-sm">
            <div className="flex items-center justify-between text-[9px] text-[#20D995] font-semibold uppercase tracking-wider mb-1.5">
              <span>{isDe ? 'Nächster Termin' : 'Next Appointment'}</span>
              <span className="text-[#FFB020]">{isDe ? 'In 2 Tagen' : 'In 2 days'}</span>
            </div>
            <p className="text-[12px] font-semibold leading-snug">
              {isDe ? 'Balayage & Glossing' : 'Balayage & Gloss Ritual'}
            </p>
            <p className="text-[10px] text-[#9BAFA2] mt-0.5 flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {isDe ? 'Do, 14:30 · mit Elena' : 'Thu, 2:30 PM · with Elena'}
            </p>
            <p className="text-[9px] text-[#9BAFA2] mt-0.5 flex items-center gap-1">
              <MapPin className="w-2.5 h-2.5" />
              {branchName}
            </p>
          </div>

          {/* Quick Action Grid */}
          <div className="grid grid-cols-4 gap-1.5 mb-3">
            {[
              { icon: Calendar, label: isDe ? 'Buchen' : 'Book', color: 'text-[#087D57] dark:text-[#20D995]' },
              { icon: Award, label: isDe ? 'Punkte' : 'Points', color: 'text-[#D99A18] dark:text-[#FFB020]' },
              { icon: Gift, label: isDe ? 'Gutschein' : 'Gifts', color: 'text-[#0F615B] dark:text-[#4FD1C5]' },
              { icon: ShoppingBag, label: 'Shop', color: 'text-[#4D7A22] dark:text-[#B7FF4A]' },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.label}
                  className="rounded-xl bg-white dark:bg-[#15241D] border border-[#DFE8DF] dark:border-[#243B31] py-2 px-1 flex flex-col items-center gap-1"
                >
                  <Icon className={`w-3.5 h-3.5 ${act.color}`} />
                  <span className="text-[8.5px] font-medium truncate">{act.label}</span>
                </div>
              );
            })}
          </div>

          {/* Seasonal Featured Card */}
          <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#15241D] border border-[#DFE8DF] dark:border-[#243B31] flex-1 flex flex-col min-h-0">
            <div className="relative h-[86px] shrink-0">
              <img
                src={SALONOS_ASSETS.serviceBalayage}
                alt="Seasonal ritual"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <span className="absolute bottom-1.5 left-2.5 text-[8.5px] font-semibold uppercase tracking-wider text-[#FFB020]">
                {isDe ? 'Saison-Empfehlung' : 'Seasonal Edit'}
              </span>
            </div>
            <div className="p-2.5 flex items-center justify-between gap-2 my-auto">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold truncate">
                  {isDe ? 'Botanische Haarmaske' : 'Botanical Repair Ritual'}
                </p>
                <p className="text-[9px] text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? '+45 Treuepunkte inklusive' : '+45 loyalty pts included'}
                </p>
              </div>
              <span className="text-[10px] font-mono-num font-bold text-[#087D57] dark:text-[#20D995] shrink-0">
                €45
              </span>
            </div>
          </div>

          {/* Bottom Tab Bar */}
          <div className="mt-2.5 pt-2 border-t border-[#DFE8DF] dark:border-[#243B31] flex items-center justify-around text-[#718078] dark:text-[#9BAFA2]">
            <Home className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />
            <Calendar className="w-3.5 h-3.5" />
            <Award className="w-3.5 h-3.5" />
            <Gift className="w-3.5 h-3.5" />
            <User className="w-3.5 h-3.5" />
          </div>
        </div>
      );

    case 'booking':
      return (
        <div className="flex flex-col h-full bg-[#F7F9F5] dark:bg-[#0D1612] text-[#17251D] dark:text-[#F4F7F3] px-4 pt-3 pb-3">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[13px] font-display font-bold">
              {isDe ? 'Termin buchen' : 'Book Appointment'}
            </p>
            <span className="text-[9px] font-medium text-[#087D57] dark:text-[#20D995] inline-flex items-center gap-0.5">
              <MapPin className="w-2.5 h-2.5" />
              {isDe ? 'München' : 'Burford'}
            </span>
          </div>

          {/* Selected Service */}
          <div className="rounded-xl bg-white dark:bg-[#15241D] border border-[#087D57]/35 dark:border-[#20D995]/35 p-2.5 mb-2.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold">
                {isDe ? 'Schnitt, Pflege & Styling' : 'Signature Cut & Finish'}
              </p>
              <p className="text-[9px] text-[#718078] dark:text-[#9BAFA2]">
                60 min · {isDe ? '+85 Pkt.' : '+85 pts'}
              </p>
            </div>
            <span className="text-[11px] font-mono-num font-bold">€85</span>
          </div>

          {/* Specialist Selector */}
          <p className="text-[9px] uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2] font-semibold mb-1.5">
            {isDe ? 'Stylist:in' : 'Specialist'}
          </p>
          <div className="flex items-center gap-2 mb-3">
            {[
              { name: 'Elena', img: SALONOS_ASSETS.agentSeo, active: true },
              { name: 'Lukas', img: SALONOS_ASSETS.agentPlanner, active: false },
              { name: 'Mia', img: SALONOS_ASSETS.agentFollowup, active: false },
            ].map((s) => (
              <div
                key={s.name}
                className={`flex-1 rounded-xl p-1.5 text-center border ${
                  s.active
                    ? 'bg-[#E6F7F0] dark:bg-[#20D995]/15 border-[#087D57]/40 dark:border-[#20D995]/40'
                    : 'bg-white dark:bg-[#15241D] border-[#DFE8DF] dark:border-[#243B31]'
                }`}
              >
                <img
                  src={s.img}
                  alt={s.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover object-top mx-auto mb-0.5"
                />
                <p className="text-[9px] font-medium">{s.name}</p>
              </div>
            ))}
          </div>

          {/* Date Strip */}
          <p className="text-[9px] uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2] font-semibold mb-1.5">
            {isDe ? 'Tag wählen' : 'Select Date'}
          </p>
          <div className="grid grid-cols-5 gap-1 mb-3">
            {[
              { d: isDe ? 'Di' : 'Tu', n: '12', active: false },
              { d: isDe ? 'Mi' : 'We', n: '13', active: false },
              { d: isDe ? 'Do' : 'Th', n: '14', active: true },
              { d: isDe ? 'Fr' : 'Fr', n: '15', active: false },
              { d: isDe ? 'Sa' : 'Sa', n: '16', active: false },
            ].map((day) => (
              <div
                key={day.n}
                className={`rounded-lg py-1.5 text-center border ${
                  day.active
                    ? 'bg-[#101B16] text-white border-[#101B16] dark:bg-[#FFB020] dark:text-[#080D0B] dark:border-[#FFB020]'
                    : 'bg-white dark:bg-[#15241D] border-[#DFE8DF] dark:border-[#243B31] text-[#4A5A51] dark:text-[#9BAFA2]'
                }`}
              >
                <p className="text-[8px]">{day.d}</p>
                <p className="text-[10px] font-mono-num font-bold">{day.n}</p>
              </div>
            ))}
          </div>

          {/* Time Slots */}
          <p className="text-[9px] uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2] font-semibold mb-1.5">
            {isDe ? 'Freie Uhrzeiten' : 'Available Times'}
          </p>
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'].map((tm) => {
              const active = tm === '14:30';
              return (
                <div
                  key={tm}
                  className={`py-1.5 rounded-lg text-center text-[10px] font-mono-num font-medium border ${
                    active
                      ? 'bg-[#087D57] text-white border-[#087D57] dark:bg-[#20D995] dark:text-[#080D0B] dark:border-[#20D995]'
                      : 'bg-white dark:bg-[#15241D] border-[#DFE8DF] dark:border-[#243B31]'
                  }`}
                >
                  {tm}
                </div>
              );
            })}
          </div>

          <div className="mt-auto rounded-xl bg-gradient-to-r from-[#D99A18] to-[#FFB020] text-[#080D0B] py-2.5 text-center text-[11px] font-bold shadow-sm">
            {isDe ? 'Termin verbindlich buchen' : 'Confirm Booking · €85'}
          </div>
        </div>
      );

    case 'loyalty':
      return (
        <div className="flex flex-col h-full bg-[#F7F9F5] dark:bg-[#0D1612] text-[#17251D] dark:text-[#F4F7F3] px-4 pt-3 pb-3">
          <p className="text-[13px] font-display font-bold mb-2.5">
            {isDe ? 'Treuepunkte & Prämien' : 'Loyalty & Rewards'}
          </p>

          {/* Points Hero Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0F261D] via-[#087D57] to-[#D99A18] text-white p-3.5 mb-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-[0.14em] opacity-90 font-semibold">
                {isDe ? 'Gold-Mitglied' : 'Gold Member'}
              </span>
              <Award className="w-4 h-4 text-[#FFB020]" />
            </div>
            <p className="font-mono-num text-[28px] font-bold leading-none mt-2">
              420 <span className="text-[11px] font-normal opacity-90">{isDe ? 'Pkt.' : 'pts'}</span>
            </p>
            <p className="text-[9.5px] opacity-90 mt-1">
              {isDe ? 'Wert: €42 · 1 € = 1 Punkt' : 'Value: €42 · €1 spent = 1 pt'}
            </p>
            <div className="mt-2.5 h-1.5 rounded-full bg-white/25 overflow-hidden">
              <div className="h-full w-[70%] bg-[#FFB020] rounded-full" />
            </div>
            <p className="text-[8.5px] opacity-85 mt-1">
              {isDe ? 'Noch 180 Pkt. bis Platin-Status' : '180 pts away from Platinum tier'}
            </p>
          </div>

          {/* Redeemable Services */}
          <p className="text-[9px] uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2] font-semibold mb-1.5">
            {isDe ? 'Sofort einlösbar' : 'Redeem for Services'}
          </p>
          <div className="space-y-1.5 flex-1">
            {[
              {
                title: isDe ? '€10 Service-Gutschrift' : '€10 Service Credit',
                pts: '100 pts',
                ready: true,
              },
              {
                title: isDe ? 'Express-Glossing Treatment' : 'Express Gloss Treatment',
                pts: '350 pts',
                ready: true,
              },
              {
                title: isDe ? 'Blowout & Styling' : 'Signature Blowout',
                pts: '600 pts',
                ready: false,
              },
            ].map((rw) => (
              <div
                key={rw.title}
                className="rounded-xl bg-white dark:bg-[#15241D] border border-[#DFE8DF] dark:border-[#243B31] p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold truncate">{rw.title}</p>
                  <p className="text-[9px] font-mono-num text-[#9A6B0A] dark:text-[#FFB020]">
                    {rw.pts}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded-lg text-[8.5px] font-semibold shrink-0 ${
                    rw.ready
                      ? 'bg-[#087D57] text-white dark:bg-[#20D995] dark:text-[#080D0B]'
                      : 'bg-[#EAF0E6] text-[#718078] dark:bg-[#1C2F26] dark:text-[#9BAFA2]'
                  }`}
                >
                  {rw.ready ? (isDe ? 'Einlösen' : 'Redeem') : isDe ? 'Bald' : 'Locked'}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 pt-2 border-t border-[#DFE8DF] dark:border-[#243B31] flex items-center justify-around text-[#718078] dark:text-[#9BAFA2]">
            <Home className="w-3.5 h-3.5" />
            <Calendar className="w-3.5 h-3.5" />
            <Award className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />
            <Gift className="w-3.5 h-3.5" />
            <User className="w-3.5 h-3.5" />
          </div>
        </div>
      );

    case 'wallet':
      return (
        <div className="flex flex-col h-full bg-[#F7F9F5] dark:bg-[#0D1612] text-[#17251D] dark:text-[#F4F7F3] px-4 pt-3 pb-3">
          <p className="text-[13px] font-display font-bold mb-2.5">
            {isDe ? 'Gutscheine & Abo' : 'Gift Cards & Pass'}
          </p>

          {/* Luxury Gift Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#101B16] via-[#1C2E25] to-[#2B2412] text-[#F4F7F3] p-3.5 mb-3 border border-[#FFB020]/30 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[8.5px] uppercase tracking-[0.18em] text-[#FFB020] font-semibold">
                  {brandName}
                </p>
                <p className="text-[11px] font-display mt-0.5">
                  {isDe ? 'Digitaler Gutschein' : 'Digital Gift Card'}
                </p>
              </div>
              <QrCode className="w-7 h-7 text-[#F4F7F3]/90" />
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-[8px] uppercase text-[#9BAFA2]">
                  {isDe ? 'Guthaben' : 'Balance'}
                </p>
                <p className="font-mono-num text-[22px] font-bold leading-none">€100.00</p>
              </div>
              <span className="font-mono-num text-[9px] text-[#20D995]">GC-2026-84AF</span>
            </div>
            <div className="mt-2.5 h-1 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full w-2/3 bg-gradient-to-r from-[#20D995] to-[#FFB020]" />
            </div>
          </div>

          {/* Active Membership */}
          <div className="rounded-2xl bg-white dark:bg-[#15241D] border border-[#DFE8DF] dark:border-[#243B31] p-3 mb-2.5">
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#087D57] dark:text-[#20D995]">
                <Repeat className="w-3 h-3" />
                {isDe ? 'Aktives Abo' : 'Active Membership'}
              </span>
              <span className="font-mono-num text-[10px] font-bold">€119/mo</span>
            </div>
            <p className="text-[12px] font-semibold">Blowout Club</p>
            <div className="mt-2 flex items-center justify-between text-[9px] text-[#718078] dark:text-[#9BAFA2] mb-1">
              <span>{isDe ? 'Besuche diesen Monat' : 'Monthly visits'}</span>
              <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                1 / 2
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#EAF0E6] dark:bg-white/10 overflow-hidden">
              <div className="h-full w-1/2 bg-[#087D57] dark:bg-[#20D995] rounded-full" />
            </div>
          </div>

          {/* Action Row */}
          <div className="grid grid-cols-2 gap-2 mt-auto">
            <div className="rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/15 border border-[#087D57]/25 py-2 text-center text-[9.5px] font-semibold text-[#087D57] dark:text-[#20D995] flex items-center justify-center gap-1">
              <CreditCard className="w-3 h-3" />
              {isDe ? 'Apple Wallet' : 'Apple Wallet'}
            </div>
            <div className="rounded-xl bg-[#FFF6E0] dark:bg-[#FFB020]/15 border border-[#D99A18]/25 py-2 text-center text-[9.5px] font-semibold text-[#9A6B0A] dark:text-[#FFB020] flex items-center justify-center gap-1">
              <Gift className="w-3 h-3" />
              {isDe ? 'Verschenken' : 'Send Gift'}
            </div>
          </div>
        </div>
      );

    case 'reminders':
      return (
        <div className="flex flex-col h-full bg-[#F7F9F5] dark:bg-[#0D1612] text-[#17251D] dark:text-[#F4F7F3] px-4 pt-3 pb-3">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[13px] font-display font-bold">
              {isDe ? 'Mitteilungen' : 'Inbox & Reminders'}
            </p>
            <Bell className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />
          </div>

          <div className="space-y-2.5 flex-1">
            {/* 48h Reminder */}
            <div className="rounded-2xl bg-white dark:bg-[#15241D] border border-[#087D57]/30 dark:border-[#20D995]/30 p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[9px] font-semibold text-[#087D57] dark:text-[#20D995] mb-1">
                <CalendarCheck className="w-3 h-3" />
                {isDe ? '48h Terminerinnerung' : '48h Appointment Reminder'}
              </div>
              <p className="text-[10.5px] leading-snug text-[#17251D] dark:text-[#F4F7F3]">
                {isDe
                  ? 'Wir freuen uns auf Ihr Balayage am Donnerstag um 14:30 Uhr!'
                  : 'We look forward to seeing you Thursday at 2:30 PM for Balayage!'}
              </p>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                <div className="rounded-lg bg-[#087D57] text-white dark:bg-[#20D995] dark:text-[#080D0B] py-1 text-center text-[9px] font-semibold">
                  {isDe ? 'Bestätigen' : 'Confirm'}
                </div>
                <div className="rounded-lg bg-[#EAF0E6] dark:bg-[#1C2F26] py-1 text-center text-[9px] font-medium">
                  {isDe ? 'Umbuchen' : 'Reschedule'}
                </div>
              </div>
            </div>

            {/* Aftercare Tip */}
            <div className="rounded-2xl bg-white dark:bg-[#15241D] border border-[#DFE8DF] dark:border-[#243B31] p-3">
              <div className="flex items-center gap-1.5 text-[9px] font-semibold text-[#9A6B0A] dark:text-[#FFB020] mb-1">
                <MessageSquare className="w-3 h-3" />
                {isDe ? 'Pflegetipp von Elena' : 'Aftercare Tip · Elena'}
              </div>
              <p className="text-[10px] leading-snug text-[#4A5A51] dark:text-[#9BAFA2]">
                {isDe
                  ? 'Bitte warten Sie 48 Std. vor der ersten Haarwäsche für maximalen Glanz.'
                  : 'Wait 48h before your first wash to lock in maximum botanical shine.'}
              </p>
            </div>

            {/* Review Invite */}
            <div className="rounded-2xl bg-gradient-to-br from-[#FFF6E0] to-white dark:from-[#FFB020]/12 dark:to-[#15241D] border border-[#D99A18]/30 p-3 text-center">
              <p className="text-[10px] font-semibold mb-1">
                {isDe ? 'Wie hat es Ihnen gefallen?' : 'How was your last visit?'}
              </p>
              <div className="flex items-center justify-center gap-1 text-[#D99A18] dark:text-[#FFB020]">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-[8.5px] text-[#718078] dark:text-[#9BAFA2] mt-1">
                {isDe ? '+20 Bonuspunkte für Ihre Bewertung' : '+20 bonus pts for leaving a review'}
              </p>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-[#DFE8DF] dark:border-[#243B31] flex items-center justify-around text-[#718078] dark:text-[#9BAFA2]">
            <Home className="w-3.5 h-3.5" />
            <Calendar className="w-3.5 h-3.5" />
            <Heart className="w-3.5 h-3.5" />
            <Bell className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />
            <User className="w-3.5 h-3.5" />
          </div>
        </div>
      );
  }
};

export const CustomerAppShowcaseSection: React.FC<CustomerAppShowcaseSectionProps> = ({
  locale,
  onExploreDemo,
}) => {
  const isDe = locale === 'de';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = APP_SCREENS.length;
  const prevIndex = (activeIndex - 1 + count) % count;
  const nextIndex = (activeIndex + 1) % count;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((idx) => (idx + 1) % count);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, count]);

  const goPrev = () => {
    setIsPaused(true);
    setActiveIndex((idx) => (idx - 1 + count) % count);
  };

  const goNext = () => {
    setIsPaused(true);
    setActiveIndex((idx) => (idx + 1) % count);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  const renderPhoneFrame = (
    screen: AppScreenMeta,
    position: 'center' | 'left' | 'right'
  ) => {
    const isCenter = position === 'center';
    return (
      <button
        key={screen.id}
        type="button"
        onClick={
          position === 'left' ? goPrev : position === 'right' ? goNext : undefined
        }
        aria-label={
          isCenter
            ? screen.title[locale]
            : isDe
            ? `Zu ${screen.title.de} wechseln`
            : `Switch to ${screen.title.en}`
        }
        className={`relative rounded-[38px] p-[9px] bg-[#111915] dark:bg-[#070B09] border transition-all duration-500 ease-out text-left shrink-0 ${
          isCenter
            ? 'w-[264px] sm:w-[276px] h-[520px] z-20 border-[#294438] dark:border-[#20D995]/35 shadow-[0_36px_80px_-20px_rgba(8,125,87,0.3),0_20px_50px_-18px_rgba(217,154,24,0.22)] scale-100 cursor-default'
            : 'hidden sm:block w-[228px] h-[456px] z-10 border-[#294438]/60 dark:border-white/10 opacity-55 hover:opacity-80 scale-95 cursor-pointer'
        } ${
          position === 'left'
            ? '-mr-14 lg:-mr-16 -rotate-[5deg]'
            : position === 'right'
            ? '-ml-14 lg:-ml-16 rotate-[5deg]'
            : ''
        }`}
      >
        {/* Dynamic Island Notch */}
        <div className="absolute top-[16px] left-1/2 -translate-x-1/2 w-[72px] h-[18px] rounded-full bg-black z-30 flex items-center justify-end pr-2">
          <span className="w-2 h-2 rounded-full bg-[#1C2E25] ring-1 ring-white/10" />
        </div>

        {/* Status Bar */}
        <div className="w-full h-full rounded-[30px] overflow-hidden flex flex-col bg-[#F7F9F5] dark:bg-[#0D1612]">
          <div className="h-7 px-5 pt-2 flex items-center justify-between text-[9px] font-semibold text-[#17251D] dark:text-[#F4F7F3] shrink-0">
            <span className="font-mono-num">9:41</span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-1.5 rounded-[2px] border border-current inline-block relative">
                <span className="absolute inset-[1px] bg-current rounded-[1px]" />
              </span>
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <PhoneScreenContent screenId={screen.id} locale={locale} />
          </div>
          {/* Home Indicator */}
          <div className="h-4 flex items-center justify-center bg-[#F7F9F5] dark:bg-[#0D1612] shrink-0">
            <span className="w-24 h-1 rounded-full bg-[#17251D]/20 dark:bg-white/25" />
          </div>
        </div>
      </button>
    );
  };

  return (
    <section
      id="mobile-app"
      className="py-20 sm:py-28 px-4 sm:px-6 relative overflow-x-clip"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-[1220px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Narrative & Interactive Screen Selector */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-3">
                <Smartphone className="w-4 h-4" />
                {isDe ? 'Eigene Kunden-App · iOS & Android' : 'Branded Customer App · iOS & Android'}
              </p>
              <h2
                className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.06]"
                style={{ fontSize: 'clamp(2.05rem, 3.8vw, 3.1rem)' }}
              >
                {isDe
                  ? 'Ihr Salon in der Hosentasche Ihrer Gäste.'
                  : 'Your salon in every guest’s pocket.'}
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                {isDe
                  ? 'Im Professional-Paket erhalten Sie eine eigene Marken-App für Kunden: Online-Buchung, Treuepunkte, digitale Gutscheine, Mitgliedschaften und Erinnerungen – nahtlos mit dem CRM synchronisiert.'
                  : 'Included in the Professional package, your branded companion app unifies live bookings, loyalty points, digital gift cards, memberships, and reminders—synced live with your CRM.'}
              </p>
            </div>

            {/* Interactive Screen List */}
            <div className="space-y-2">
              {APP_SCREENS.map((screen, idx) => {
                const Icon = screen.icon;
                const active = idx === activeIndex;
                return (
                  <button
                    key={screen.id}
                    type="button"
                    onClick={() => {
                      setIsPaused(true);
                      setActiveIndex(idx);
                    }}
                    className={`w-full flex items-start gap-3.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'salon-glass border-[#D99A18]/45 dark:border-[#FFB020]/40 shadow-[0_12px_28px_-14px_rgba(32,217,149,0.28)]'
                        : 'border-transparent hover:bg-[#EAF0E6]/70 dark:hover:bg-[#17271F]/60'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        active
                          ? 'bg-gradient-to-br from-[#087D57] to-[#D99A18] dark:from-[#20D995] dark:to-[#FFB020] text-white dark:text-[#080D0B]'
                          : 'bg-[#EAF0E6] dark:bg-[#17271F] text-[#4A5A51] dark:text-[#9BAFA2]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          active
                            ? 'text-[#17251D] dark:text-[#F4F7F3]'
                            : 'text-[#4A5A51] dark:text-[#9BAFA2]'
                        }`}
                      >
                        {screen.title[locale]}
                      </p>
                      {active ? (
                        <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                          {screen.description[locale]}
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]/75 mt-0.5">
                          {screen.subtitle[locale]}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {onExploreDemo && (
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-amber-glow text-sm font-semibold cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {isDe ? 'Live-CRM & Loyalty testen' : 'Explore CRM & Loyalty'}
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#718078] dark:text-[#9BAFA2]">
                  <Check className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />
                  {isDe ? 'Inklusive im Professional-Paket' : 'Included in Professional'}
                </span>
              </div>
            )}
          </div>

          {/* Right Column: 3-Phone Carousel Stage */}
          <div
            className="lg:col-span-7 flex flex-col items-center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="relative flex items-center justify-center w-full py-4">
              {/* Soft Ambient Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[360px] h-[360px] rounded-full bg-gradient-to-tr from-[#20D995]/20 via-[#FFB020]/14 to-transparent blur-3xl"
              />
              {renderPhoneFrame(APP_SCREENS[prevIndex], 'left')}
              {renderPhoneFrame(APP_SCREENS[activeIndex], 'center')}
              {renderPhoneFrame(APP_SCREENS[nextIndex], 'right')}
            </div>

            {/* Carousel Controls */}
            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                aria-label={isDe ? 'Vorheriger Bildschirm' : 'Previous screen'}
                className="w-9 h-9 rounded-xl salon-glass flex items-center justify-center text-[#17251D] dark:text-[#F4F7F3] hover:border-[#087D57]/40 dark:hover:border-[#20D995]/45 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                {APP_SCREENS.map((s, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setIsPaused(true);
                        setActiveIndex(idx);
                      }}
                      aria-label={s.title[locale]}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        active
                          ? 'w-7 bg-gradient-to-r from-[#087D57] to-[#D99A18] dark:from-[#20D995] dark:to-[#FFB020]'
                          : 'w-2 bg-[#C9DBD0] dark:bg-[#294438] hover:bg-[#087D57]/60'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label={isDe ? 'Nächster Bildschirm' : 'Next screen'}
                className="w-9 h-9 rounded-xl salon-glass flex items-center justify-center text-[#17251D] dark:text-[#F4F7F3] hover:border-[#087D57]/40 dark:hover:border-[#20D995]/45 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-2.5 text-xs font-medium text-[#718078] dark:text-[#9BAFA2]">
              {activeIndex + 1} / {count} · {APP_SCREENS[activeIndex].title[locale]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
