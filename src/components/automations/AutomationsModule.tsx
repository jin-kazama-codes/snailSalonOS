import React, { useMemo } from 'react';
import {
  CalendarCheck,
  Check,
  Mail,
  MessageCircle,
  Play,
  RefreshCw,
  Star,
  Users,
  Clock,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { SALONOS_ASSETS } from '../../config/salonosConfig';
import {
  addDaysISO,
  formatDate,
  getTodayISO,
  hasTimeOverlap,
} from '../../utils/format';
import { GlassCard, PrimaryButton, SecondaryButton, SectionHeader } from '../common/UI';

export const AutomationsModule: React.FC = () => {
  const {
    data,
    language,
    toggleAutomationRule,
    triggerAutomationRun,
    toggleGoogleCalendarSync,
    syncGoogleCalendarNow,
    openNewBookingWithDefaults,
    showToast,
  } = useSalon();

  const isDe = language === 'de';
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);

  // Live Customer Segmentation computed from CRM data
  const segments = useMemo(() => {
    const cutoff60 = addDaysISO(today, -60);
    const cutoff30 = addDaysISO(today, -30);

    let vip = 0;
    let regulars = 0;
    let inactive = 0;
    let newGuests = 0;

    for (const c of data.customers) {
      const visits = data.appointments.filter(
        (a) => a.customerId === c.id && a.status !== 'cancelled'
      ).length;
      const spent = data.payments
        .filter((p) => p.customerId === c.id && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);

      if (spent >= 350 || visits >= 4) vip += 1;
      else if (visits >= 2) regulars += 1;

      if ((c.lastVisit || '') <= cutoff60 && c.lastVisit) inactive += 1;
      if (c.createdAt >= cutoff30) newGuests += 1;
    }

    return [
      {
        id: 'vip',
        label: isDe ? 'VIP & Top-Gäste' : 'VIP & High-Value',
        desc: isDe ? '≥ 4 Besuche oder ≥ 350 € Umsatz' : '≥ 4 visits or ≥ €350 spend',
        count: vip,
        tone: 'bg-[#E6F7F0] dark:bg-[#3a2f46] text-[#4c3c5d] dark:text-[#d8c8ea]',
      },
      {
        id: 'regular',
        label: isDe ? 'Stammkundschaft' : 'Regular Guests',
        desc: isDe ? 'Wiederkehrende Termine (2–3)' : 'Repeat bookings (2–3 visits)',
        count: regulars,
        tone: 'bg-[#FFF6E0] dark:bg-[#2A2310] text-[#6a5230] dark:text-[#ebd2aa]',
      },
      {
        id: 'inactive',
        label: isDe ? 'Reaktivierung (60+ Tage)' : 'At-Risk (60+ days)',
        desc: isDe ? 'Seit über 60 Tagen ohne Besuch' : 'No visit in over 60 days',
        count: inactive,
        tone: 'bg-[#E6F6F5] dark:bg-[#3a2428] text-[#78434c] dark:text-[#eab7c0]',
      },
      {
        id: 'new',
        label: isDe ? 'Neukunden (30 Tage)' : 'New Guests (30 days)',
        desc: isDe ? 'Kürzlich angelegt oder gebucht' : 'Added within last 30 days',
        count: newGuests,
        tone: 'bg-[#EFF7E6] dark:bg-[#233228] text-[#066345] dark:text-[#a8cbb4]',
      },
    ];
  }, [data.customers, data.appointments, data.payments, today, isDe]);

  // Live Service Planner open slot recommendations for tomorrow
  const suggestedSlots = useMemo(() => {
    const checkTimes = ['10:00', '11:30', '14:00', '16:00'];
    const suggestions: Array<{
      time: string;
      proId: string;
      proName: string;
      seatId: string;
    }> = [];
    for (const tm of checkTimes) {
      const freePro = data.professionals.find(
        (p) =>
          p.status !== 'off_duty' &&
          !data.appointments.some(
            (a) =>
              a.date === tomorrow &&
              a.professionalId === p.id &&
              a.status !== 'cancelled' &&
              hasTimeOverlap(a.startTime, a.durationMin, tm, 60)
          )
      );
      if (freePro) {
        suggestions.push({
          time: tm,
          proId: freePro.id,
          proName: freePro.name,
          seatId: freePro.assignedWorkstationId,
        });
      }
    }
    return suggestions;
  }, [data.professionals, data.appointments, tomorrow]);

  const upcomingCount = data.appointments.filter(
    (a) => a.date >= today && a.status !== 'cancelled'
  ).length;
  const activeCount = data.automations.filter((r) => r.enabled).length;
  const totalSent = data.automations.reduce((s, r) => s + r.sentCount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={isDe ? 'KI-Agenten & Automatisierung' : 'AI Agents & Automations'}
        subtitle={
          isDe
            ? `${activeCount} aktive Workflows · ${totalSent} automatisierte Aktionen (Growth & Professional)`
            : `${activeCount} active workflows · ${totalSent} automated actions (Growth & Professional)`
        }
      />

      {/* Agent Workflow Cards (Reminders, WhatsApp, Email, Reviews, Re-engagement) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.automations.map((rule) => (
          <GlassCard key={rule.id} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <img
                  src={rule.agentAvatar}
                  alt={rule.agentFirstName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-2xl object-cover object-top shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] flex items-center gap-1.5">
                    {rule.channel === 'whatsapp' ? (
                      <MessageCircle className="w-3 h-3 text-[#087D57] dark:text-[#20D995]" />
                    ) : rule.channel === 'review' ? (
                      <Star className="w-3 h-3 text-[#D99A18] dark:text-[#FFB020]" />
                    ) : (
                      <Mail className="w-3 h-3 text-[#087D57] dark:text-[#20D995]" />
                    )}
                    <span>
                      {rule.agentFirstName} · {isDe ? rule.triggerLabelDe : rule.triggerLabelEn}
                    </span>
                  </p>
                  <h3 className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                    {isDe ? rule.titleDe : rule.titleEn}
                  </h3>
                  <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                    {isDe ? rule.descriptionDe : rule.descriptionEn}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={rule.enabled}
                onClick={() => toggleAutomationRule(rule.id)}
                className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                  rule.enabled
                    ? 'bg-[#101B16] dark:bg-[#FFB020]'
                    : 'bg-[#d8d0c6] dark:bg-white/15'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white dark:bg-[#080D0B] shadow-sm transition-transform ${
                    rule.enabled ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            <div className="pt-3 border-t border-[#294438]/12 dark:border-white/8 flex items-center justify-between gap-3 text-xs">
              <span className="text-[#718078] dark:text-[#9BAFA2] font-mono-num">
                {rule.sentCount} {isDe ? 'gesendet' : 'sent'}
                {rule.lastRunAt
                  ? ` · ${formatDate(rule.lastRunAt.slice(0, 10), language, 'short')}`
                  : ''}
              </span>
              <SecondaryButton
                type="button"
                onClick={() => triggerAutomationRun(rule.id)}
                className="py-1.5 px-3 text-xs"
              >
                <Play className="w-3 h-3" />
                {isDe ? 'Test auslösen' : 'Run Test'}
              </SecondaryButton>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Google Calendar Agent & AI Service Planner Agent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Google Calendar Agent (Jonas) */}
        <GlassCard className="p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={SALONOS_ASSETS.agentCalendar}
                alt="Jonas — Google Calendar Agent"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-2xl object-cover object-top shrink-0"
              />
              <div>
                <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  Jonas · Professional
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  Google Calendar Agent
                </h3>
              </div>
            </div>
            <span
              className={`text-xs font-medium inline-flex items-center gap-1 ${
                data.googleCalendarConnected
                  ? 'text-[#4D7A22] dark:text-[#B7FF4A]'
                  : 'text-[#9A6B0A] dark:text-[#FFB020]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {data.googleCalendarConnected
                ? isDe
                  ? 'Verbunden'
                  : 'Connected'
                : isDe
                ? 'Pausiert'
                : 'Paused'}
            </span>
          </div>

          <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
            {isDe
              ? `Synchronisiert ${upcomingCount} anstehende Termine zwischen SalonOS und den Google-Kalendern Ihres Teams (Demo-Simulation).`
              : `Syncs ${upcomingCount} upcoming appointments between SalonOS and your team’s Google Calendars (demo simulation).`}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#294438]/12 dark:border-white/10">
            <span className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-mono-num">
              <CalendarCheck className="w-3.5 h-3.5 inline mr-1" />
              {data.googleLastSyncAt
                ? `${isDe ? 'Letzter Sync' : 'Last sync'}: ${new Date(
                    data.googleLastSyncAt
                  ).toLocaleTimeString(isDe ? 'de-DE' : 'en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : '—'}
            </span>
            <div className="flex items-center gap-2">
              <SecondaryButton
                type="button"
                onClick={toggleGoogleCalendarSync}
                className="py-1.5 px-3 text-xs"
              >
                {data.googleCalendarConnected
                  ? isDe
                    ? 'Pausieren'
                    : 'Pause'
                  : isDe
                  ? 'Aktivieren'
                  : 'Connect'}
              </SecondaryButton>
              <PrimaryButton
                type="button"
                onClick={syncGoogleCalendarNow}
                className="py-1.5 px-3 text-xs"
              >
                <RefreshCw className="w-3 h-3" />
                {isDe ? 'Jetzt synchronisieren' : 'Sync Now'}
              </PrimaryButton>
            </div>
          </div>
        </GlassCard>

        {/* AI Service Planner Agent (Lukas) */}
        <GlassCard className="p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center gap-3.5">
            <img
              src={SALONOS_ASSETS.agentPlanner}
              alt="Lukas — AI Service Planner Agent"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-2xl object-cover object-top shrink-0"
            />
            <div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                Lukas · Professional
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'KI-Service-Planer-Agent' : 'AI Service Planner Agent'}
              </h3>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium text-[#718078] dark:text-[#9BAFA2]">
              {isDe
                ? `Empfohlene freie Zeitfenster für morgen (${formatDate(tomorrow, 'de', 'short')})`
                : `Suggested open 60-min slots for tomorrow (${formatDate(tomorrow, 'en', 'short')})`}
            </p>
            {suggestedSlots.length === 0 ? (
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] p-3 rounded-xl glass-subtle">
                {isDe
                  ? 'Für morgen sind aktuell alle 60-Minuten-Fenster belegt.'
                  : 'All 60-minute windows for tomorrow are currently booked.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {suggestedSlots.map((slot) => (
                  <button
                    key={`${slot.time}-${slot.proId}`}
                    type="button"
                    onClick={() =>
                      openNewBookingWithDefaults({
                        date: tomorrow,
                        startTime: slot.time,
                        professionalId: slot.proId,
                        workstationId: slot.seatId,
                      })
                    }
                    className="p-2.5 rounded-xl glass-subtle text-left hover:bg-white/90 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#087D57] dark:text-[#FFB020]" />
                      {slot.time}
                    </p>
                    <p className="text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] truncate mt-0.5">
                      {slot.proName}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Advanced Customer Segmentation (Professional) */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
              Professional · {isDe ? 'Live-Segmentierung' : 'Live Segmentation'}
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#087D57] dark:text-[#FFB020]" />
              {isDe ? 'Erweiterte Kundensegmente' : 'Advanced Customer Segments'}
            </h3>
          </div>
          <span className="text-xs text-[#718078] dark:text-[#9BAFA2] font-mono-num">
            {data.customers.length} {isDe ? 'Profile gesamt' : 'total profiles'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {segments.map((seg) => (
            <div
              key={seg.id}
              className={`rounded-2xl p-4 flex flex-col justify-between gap-3 ${seg.tone}`}
            >
              <div>
                <p className="font-mono-num text-3xl font-medium">{seg.count}</p>
                <p className="text-sm font-semibold mt-1">{seg.label}</p>
                <p className="text-[11px] opacity-80 mt-0.5">{seg.desc}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    isDe
                      ? `Kampagnen-Entwurf für „${seg.label}“ (${seg.count} Kontakte) erstellt.`
                      : `Campaign draft prepared for “${seg.label}” (${seg.count} contacts).`,
                    'success'
                  )
                }
                className="text-left text-xs font-semibold underline underline-offset-4 cursor-pointer opacity-90 hover:opacity-100"
              >
                {isDe ? 'Follow-up vorbereiten' : 'Prepare follow-up'}
              </button>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
