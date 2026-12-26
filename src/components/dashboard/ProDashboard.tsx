import React, { useMemo } from 'react';
import { Clock, CalendarDays, ArrowRight } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { ProAvailabilityStatus } from '../../types';
import { addDaysISO, formatDate, getTodayISO, localizeCustomerNotes, localizeWorkstationName } from '../../utils/format';
import {
  Avatar,
  GlassCard,
  SectionHeader,
  getBookingStatusStyle,
  getProStatusColor,
} from '../common/UI';

export const ProDashboard: React.FC = () => {
  const {
    data,
    user,
    language,
    t,
    setActiveRoute,
    setProfessionalStatus,
    updateAppointmentStatus,
  } = useSalon();

  const today = getTodayISO();
  const proId = user?.professionalId || 'pro-1';
  const pro = data.professionals.find((p) => p.id === proId) || data.professionals[0];

  const { todayApts, completedToday, upcomingWeek, uniqueClients, nextApt } = useMemo(() => {
    const mine = data.appointments.filter(
      (a) => a.professionalId === pro.id && a.status !== 'cancelled'
    );
    const tApts = mine
      .filter((a) => a.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    const completed = tApts.filter((a) => a.status === 'completed').length;
    const weekEnd = addDaysISO(today, 7);
    const upWeek = mine.filter((a) => a.date > today && a.date <= weekEnd);
    const clients = new Set(mine.map((a) => a.customerId));
    const next = tApts.find(
      (a) =>
        a.status === 'confirmed' ||
        a.status === 'checked_in' ||
        a.status === 'in_progress' ||
        a.status === 'new_request'
    );
    return {
      todayApts: tApts,
      completedToday: completed,
      upcomingWeek: upWeek,
      uniqueClients: clients.size,
      nextApt: next,
    };
  }, [data.appointments, pro.id, today]);

  const statusOpts: ProAvailabilityStatus[] = ['available', 'busy', 'on_break', 'off_duty'];
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? t.dashboard.greetingMorning
      : hour < 18
      ? t.dashboard.greetingAfternoon
      : t.dashboard.greetingEvening;

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={`${greeting}, ${pro.name.split(' ')[0]}`}
        subtitle={`${formatDate(today, language, 'long')} · ${t.dashboard.subtitlePro}`}
        actions={
          <div className="flex items-center p-1 rounded-xl glass-subtle">
            {statusOpts.map((st) => (
              <button
                key={st}
                onClick={() => setProfessionalStatus(pro.id, st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  pro.status === st
                    ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                {t.status.pro[st]}
              </button>
            ))}
          </div>
        }
      />

      {/* Personal Summary Cards — ZERO salon revenue/expense data exposed */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {t.dashboard.todayAppointments}
          </p>
          <p className="font-mono-num text-3xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-2">
            {todayApts.length}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {t.dashboard.completedToday}
          </p>
          <p className="font-mono-num text-3xl font-medium text-[#4D7A22] dark:text-[#B7FF4A] mt-2">
            {completedToday}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {t.dashboard.upcomingWeek}
          </p>
          <p className="font-mono-num text-3xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-2">
            {upcomingWeek.length}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {t.dashboard.assignedClients}
          </p>
          <p className="font-mono-num text-3xl font-medium text-[#087D57] dark:text-[#20D995] mt-2">
            {uniqueClients}
          </p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Next Client Spotlight */}
        <GlassCard className="lg:col-span-5 p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-4">
              {t.dashboard.nextAppointment}
            </p>
            {nextApt ? (
              (() => {
                const cust = data.customers.find((c) => c.id === nextApt.customerId);
                const srv = data.services.find((s) => s.id === nextApt.serviceIds[0]);
                const seat = data.workstations.find((w) => w.id === nextApt.workstationId);
                const st = getBookingStatusStyle(nextApt.status);
                return (
                  <div className="space-y-5">
                    <div className="flex items-center gap-4">
                      <Avatar name={cust?.name || ''} color={cust?.avatarColor} size="xl" />
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                          {cust?.name}
                        </h3>
                        <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2]">
                          {language === 'de' ? srv?.nameDe : srv?.nameEn}
                        </p>
                        <p className={`text-xs font-medium mt-1 ${st.text}`}>
                          {t.status.booking[nextApt.status]}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs pt-4 border-t border-[#294438]/12 dark:border-white/10">
                      <div>
                        <p className="text-[#718078] dark:text-[#9BAFA2]">{t.common.time}</p>
                        <p className="font-mono-num text-sm font-medium text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                          {nextApt.startTime} · {nextApt.durationMin} {t.common.minutes}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#718078] dark:text-[#9BAFA2]">
                          {t.booking.selectWorkstation}
                        </p>
                        <p className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                          {seat ? localizeWorkstationName(seat.name, language) : '—'}
                        </p>
                      </div>
                    </div>

                    {cust?.notes && (
                      <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] p-3 rounded-xl glass-subtle leading-relaxed">
                        {localizeCustomerNotes(cust.notes, language)}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {(nextApt.status === 'new_request' ||
                        nextApt.status === 'confirmed' ||
                        nextApt.status === 'checked_in') && (
                        <button
                          onClick={() => updateAppointmentStatus(nextApt.id, 'in_progress')}
                          className="px-4 py-2 rounded-xl text-xs font-medium bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#1d1917]"
                        >
                          {t.status.booking.in_progress}
                        </button>
                      )}
                      {nextApt.status !== 'completed' && (
                        <button
                          onClick={() => updateAppointmentStatus(nextApt.id, 'completed')}
                          className="px-4 py-2 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10"
                        >
                          {t.status.booking.completed}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : (
              <p className="text-sm text-[#718078] dark:text-[#9BAFA2] py-10">
                {t.dashboard.noUpcomingToday}
              </p>
            )}
          </div>

          <button
            onClick={() => setActiveRoute('my_calendar')}
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline self-start"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            {t.nav.my_calendar}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </GlassCard>

        {/* Personal Timeline */}
        <GlassCard className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {t.dashboard.todayActivity}
            </h2>
            <span className={`text-xs font-medium ${getProStatusColor(pro.status).text}`}>
              {t.status.pro[pro.status]}
            </span>
          </div>

          <div className="divide-y divide-[#294438]/10 dark:divide-white/8">
            {todayApts.length === 0 ? (
              <p className="py-10 text-sm text-[#718078] dark:text-[#9BAFA2] text-center">
                {t.dashboard.noUpcomingToday}
              </p>
            ) : (
              todayApts.map((apt) => {
                const cust = data.customers.find((c) => c.id === apt.customerId);
                const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
                const st = getBookingStatusStyle(apt.status);
                return (
                  <div
                    key={apt.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 shrink-0">
                        <p className="font-mono-num text-sm font-medium text-[#17251D] dark:text-[#F4F7F3]">
                          {apt.startTime}
                        </p>
                        <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {apt.durationMin}m
                        </p>
                      </div>
                      <Avatar name={cust?.name || ''} color={cust?.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3] truncate">
                          {cust?.name}
                        </p>
                        <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                          {language === 'de' ? srv?.nameDe : srv?.nameEn}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs font-medium shrink-0 ${st.text}`}>
                      {t.status.booking[apt.status]}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
