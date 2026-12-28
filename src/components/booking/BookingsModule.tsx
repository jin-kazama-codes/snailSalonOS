import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Download,
  GanttChart,
  CalendarDays,
  Kanban,
  List,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { BookingStatus } from '../../types';
import {
  addDaysISO,
  downloadCSV,
  formatCurrency,
  formatDate,
  getTodayISO,
  localizeWorkstationName,
} from '../../utils/format';
import {
  Avatar,
  EmptyState,
  InputClass,
  PrimaryButton,
  SectionHeader,
  SecondaryButton,
  getBookingStatusStyle,
} from '../common/UI';
import { ScheduleBoard } from './ScheduleBoard';
import { KanbanBoard } from './KanbanBoard';
import { CalendarView } from './CalendarView';

export const BookingsModule: React.FC<{
  initialTab?: 'board' | 'calendar' | 'kanban' | 'list';
  restrictedProId?: string;
}> = ({ initialTab = 'board', restrictedProId }) => {
  const {
    data,
    language,
    t,
    openNewBookingWithDefaults,
    setEditingAppointment,
    setQuickBookingOpen,
    updateAppointmentStatus,
    selectedBranchId,
  } = useSalon();

  const today = getTodayISO();
  const [tab, setTab] = useState<'board' | 'calendar' | 'kanban' | 'list'>(initialTab);
  const [selectedDate, setSelectedDate] = useState(today);
  const [proFilter, setProFilter] = useState(restrictedProId || 'all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');

  const scopedPros = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.professionals
        : data.professionals.filter((p) => p.branchId === selectedBranchId),
    [data.professionals, selectedBranchId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.appointments.filter((a) => {
      if (!restrictedProId && selectedBranchId !== 'all' && a.branchId !== selectedBranchId) return false;
      if (restrictedProId && a.professionalId !== restrictedProId) return false;
      if (proFilter !== 'all' && a.professionalId !== proFilter) return false;
      if (serviceFilter !== 'all' && !a.serviceIds.includes(serviceFilter)) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (q) {
        const cust = data.customers.find((c) => c.id === a.customerId);
        const pro = data.professionals.find((p) => p.id === a.professionalId);
        const srv = data.services.find((s) => s.id === a.serviceIds[0]);
        const hay = `${cust?.name || ''} ${pro?.name || ''} ${srv?.nameDe || ''} ${
          srv?.nameEn || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, restrictedProId, selectedBranchId, proFilter, serviceFilter, statusFilter, search]);

  const dayFiltered = useMemo(
    () =>
      filtered
        .filter((a) => a.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [filtered, selectedDate]
  );

  const handleExport = () => {
    const rows = dayFiltered.map((a) => {
      const cust = data.customers.find((c) => c.id === a.customerId)?.name || '';
      const pro = data.professionals.find((p) => p.id === a.professionalId)?.name || '';
      const srv = data.services.find((s) => s.id === a.serviceIds[0]);
      return [
        a.date,
        a.startTime,
        a.durationMin,
        cust,
        pro,
        language === 'de' ? srv?.nameDe || '' : srv?.nameEn || '',
        t.status.booking[a.status],
        a.price - a.discount,
      ];
    });
    downloadCSV(
      `${language === 'de' ? 'atelier-lumiere' : 'meadow-and-co'}-bookings-${selectedDate}.csv`,
      ['Date', 'Time', 'Duration(min)', 'Customer', 'Professional', 'Service', 'Status', 'EUR'],
      rows
    );
  };

  const tabs = [
    { id: 'board' as const, label: t.booking.tabs.board, icon: GanttChart },
    { id: 'calendar' as const, label: t.booking.tabs.calendar, icon: CalendarDays },
    { id: 'kanban' as const, label: t.booking.tabs.kanban, icon: Kanban },
    { id: 'list' as const, label: t.booking.tabs.list, icon: List },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        title={restrictedProId ? t.nav.my_calendar : t.booking.title}
        subtitle={`${formatDate(selectedDate, language, 'long')} · ${dayFiltered.length} ${
          language === 'de' ? 'Termine' : 'appointments'
        }`}
        actions={
          <>
            {!restrictedProId && (
              <SecondaryButton onClick={handleExport}>
                <Download className="w-3.5 h-3.5" />
                {t.common.exportCsv}
              </SecondaryButton>
            )}
            <PrimaryButton
              onClick={() =>
                openNewBookingWithDefaults({
                  date: selectedDate,
                  professionalId: restrictedProId,
                })
              }
            >
              <Plus className="w-4 h-4" />
              {t.booking.newBooking}
            </PrimaryButton>
          </>
        }
      />

      {/* Unified View Switcher + Date Navigator + Filters */}
      <div className="glass-panel rounded-[18px] p-3.5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* View Tabs */}
          <div className="flex items-center p-1 rounded-xl glass-subtle overflow-x-auto">
            {tabs.map((tb) => {
              const Icon = tb.icon;
              return (
                <button
                  key={tb.id}
                  onClick={() => setTab(tb.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    tab === tb.id
                      ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tb.label}
                </button>
              );
            })}
          </div>

          {/* Date Stepper */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSelectedDate(addDaysISO(selectedDate, -1))}
              className="p-2 rounded-xl glass-subtle hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
              aria-label={language === 'de' ? 'Vorheriger Tag' : 'Previous day'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs font-mono-num glass-subtle bg-transparent text-[#17251D] dark:text-[#F4F7F3]"
            />
            <button
              onClick={() => setSelectedDate(addDaysISO(selectedDate, 1))}
              className="p-2 rounded-xl glass-subtle hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
              aria-label={language === 'de' ? 'Nächster Tag' : 'Next day'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate(today)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                selectedDate === today
                  ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                  : 'glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10'
              }`}
            >
              {t.common.today}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#718078] dark:text-[#9BAFA2]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className={`${InputClass} pl-9 py-2 text-xs`}
            />
          </div>
          {!restrictedProId && (
            <select
              value={proFilter}
              onChange={(e) => setProFilter(e.target.value)}
              className={`${InputClass} py-2 text-xs`}
            >
              <option value="all">{t.booking.allPros}</option>
              {scopedPros.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className={`${InputClass} py-2 text-xs`}
          >
            <option value="all">{t.booking.allServices}</option>
            {data.services.map((s) => (
              <option key={s.id} value={s.id}>
                {language === 'de' ? s.nameDe : s.nameEn}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
            className={`${InputClass} py-2 text-xs`}
          >
            <option value="all">{t.booking.allStatuses}</option>
            {(Object.keys(t.status.booking) as BookingStatus[]).map((st) => (
              <option key={st} value={st}>
                {t.status.booking[st]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active View */}
      {tab === 'board' && (
        <ScheduleBoard
          date={selectedDate}
          appointments={filtered}
          restrictedProId={restrictedProId}
        />
      )}

      {tab === 'calendar' && (
        <CalendarView
          date={selectedDate}
          onSelectDate={setSelectedDate}
          appointments={filtered}
          hidePrice={Boolean(restrictedProId)}
        />
      )}

      {tab === 'kanban' && (
        <KanbanBoard appointments={dayFiltered} hidePrice={Boolean(restrictedProId)} />
      )}

      {tab === 'list' && (
        <div className="glass-panel rounded-[18px] overflow-hidden">
          {dayFiltered.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="w-5 h-5" />}
              title={t.common.noResults}
              description={t.common.tryAnotherFilter}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#294438]/12 dark:border-white/8 text-[#718078] dark:text-[#9BAFA2]">
                    <th className="py-3 px-4 font-medium">{t.common.time}</th>
                    <th className="py-3 px-4 font-medium">{t.booking.selectCustomer}</th>
                    <th className="py-3 px-4 font-medium">{t.nav.services}</th>
                    <th className="py-3 px-4 font-medium">{t.booking.selectPro}</th>
                    <th className="py-3 px-4 font-medium">{t.booking.selectWorkstation}</th>
                    <th className="py-3 px-4 font-medium">{t.common.status}</th>
                    {!restrictedProId && (
                      <th className="py-3 px-4 font-medium text-right">{t.common.price}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#294438]/10 dark:divide-white/[0.06]">
                  {dayFiltered.map((apt) => {
                    const cust = data.customers.find((c) => c.id === apt.customerId);
                    const pro = data.professionals.find((p) => p.id === apt.professionalId);
                    const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
                    const seat = data.workstations.find((w) => w.id === apt.workstationId);
                    const st = getBookingStatusStyle(apt.status);
                    return (
                      <tr
                        key={apt.id}
                        onClick={() => {
                          setEditingAppointment(apt);
                          setQuickBookingOpen(true);
                        }}
                        className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono-num whitespace-nowrap">
                          <span className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                            {apt.startTime}
                          </span>
                          <span className="text-[#718078] dark:text-[#9BAFA2]">
                            {' '}· {apt.durationMin}m
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Avatar name={cust?.name || ''} color={cust?.avatarColor} size="xs" />
                            <span className="font-medium text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">
                              {cust?.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#4A5A51] dark:text-[#9BAFA2] whitespace-nowrap">
                          {language === 'de' ? srv?.nameDe : srv?.nameEn}
                        </td>
                        <td className="py-3 px-4 text-[#4A5A51] dark:text-[#9BAFA2] whitespace-nowrap">
                          {pro?.name}
                        </td>
                        <td className="py-3 px-4 text-[#718078] dark:text-[#9BAFA2] whitespace-nowrap">
                          {seat ? localizeWorkstationName(seat.name, language) : ''}
                        </td>
                        <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={apt.status}
                            onChange={(e) =>
                              updateAppointmentStatus(apt.id, e.target.value as BookingStatus)
                            }
                            className={`rounded-lg px-2 py-1 text-[11px] font-medium bg-transparent border border-[#294438]/20 dark:border-white/15 ${st.text}`}
                          >
                            {(Object.keys(t.status.booking) as BookingStatus[]).map((s) => (
                              <option
                                key={s}
                                value={s}
                                className="bg-white text-[#17251D] dark:bg-[#24201e] dark:text-[#F4F7F3]"
                              >
                                {t.status.booking[s]}
                              </option>
                            ))}
                          </select>
                        </td>
                        {!restrictedProId && (
                          <td className="py-3 px-4 text-right font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">
                            {formatCurrency(Math.max(0, apt.price - apt.discount), language)}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
