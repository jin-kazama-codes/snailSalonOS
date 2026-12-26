import React, { useMemo, useState } from 'react';
import { useSalon } from '../../context/SalonContext';
import { Appointment } from '../../types';
import {
  addDaysISO,
  formatCurrency,
  formatDate,
  formatMonthYear,
  formatWeekdayShort,
  getTodayISO,
} from '../../utils/format';
import { Avatar, getBookingStatusStyle } from '../common/UI';

interface Props {
  date: string;
  onSelectDate: (iso: string) => void;
  appointments: Appointment[];
  hidePrice?: boolean;
}

export const CalendarView: React.FC<Props> = ({
  date,
  onSelectDate,
  appointments,
  hidePrice,
}) => {
  const { data, language, t, setEditingAppointment, setQuickBookingOpen, openNewBookingWithDefaults } =
    useSalon();
  const [mode, setMode] = useState<'day' | 'week' | 'month'>('week');
  const today = getTodayISO();

  const weekDays = useMemo(() => {
    const [y, m, d] = date.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayOfWeek = (dt.getDay() + 6) % 7; // Mon = 0
    const monday = addDaysISO(date, -dayOfWeek);
    return Array.from({ length: 7 }, (_, i) => addDaysISO(monday, i));
  }, [date]);

  const monthCells = useMemo(() => {
    const [y, m] = date.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(y, m, 0).getDate();
    const cells: Array<{ iso: string; inMonth: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({
        iso: addDaysISO(`${y}-${String(m).padStart(2, '0')}-01`, -(i + 1)),
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        inMonth: true,
      });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].iso;
      cells.push({ iso: addDaysISO(last, 1), inMonth: false });
    }
    return cells;
  }, [date]);

  const weekdayHeaders =
    language === 'de'
      ? ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#231f1d] dark:text-[#f3eee8]">
          {mode === 'month' ? formatMonthYear(date, language) : formatDate(date, language, 'long')}
        </p>
        <div className="flex items-center p-1 rounded-xl glass-subtle">
          {(['day', 'week', 'month'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === m
                  ? 'bg-white dark:bg-[#3a3430] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                  : 'text-[#786f67] dark:text-[#9b9187]'
              }`}
            >
              {t.booking.viewMode[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Day View */}
      {mode === 'day' && (
        <div className="glass-panel rounded-[18px] divide-y divide-[#786a5e]/12 dark:divide-white/8 overflow-hidden">
          {Array.from({ length: 11 }, (_, i) => i + 9).map((hour) => {
            const prefix = `${String(hour).padStart(2, '0')}:`;
            const hourApts = appointments
              .filter((a) => a.date === date && a.startTime.startsWith(prefix))
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <div key={hour} className="flex min-h-[68px]">
                <div className="w-20 shrink-0 p-3 font-mono-num text-xs text-[#786f67] dark:text-[#9b9187] border-r border-[#786a5e]/10 dark:border-white/8">
                  {prefix}00
                </div>
                <div
                  onClick={() =>
                    openNewBookingWithDefaults({ date, startTime: `${prefix}00` })
                  }
                  className="flex-1 p-2 flex flex-wrap gap-2 cursor-pointer hover:bg-black/[0.015] dark:hover:bg-white/[0.02]"
                >
                  {hourApts.map((apt) => {
                    const cust = data.customers.find((c) => c.id === apt.customerId);
                    const pro = data.professionals.find((p) => p.id === apt.professionalId);
                    const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
                    const st = getBookingStatusStyle(apt.status);
                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingAppointment(apt);
                          setQuickBookingOpen(true);
                        }}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-shadow hover:shadow-sm ${st.surface}`}
                      >
                        <Avatar name={cust?.name || ''} color={cust?.avatarColor} size="xs" />
                        <div>
                          <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                            {apt.startTime} · {cust?.name}
                          </p>
                          <p className="text-[11px] text-[#5c534c] dark:text-[#c9bfb5]">
                            {language === 'de' ? srv?.nameDe : srv?.nameEn} · {pro?.name.split(' ')[0]}
                            {!hidePrice && ` · ${formatCurrency(apt.price - apt.discount, language)}`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Week View */}
      {mode === 'week' && (
        <div className="glass-panel rounded-[18px] overflow-x-auto">
          <div className="grid grid-cols-7 min-w-[780px] divide-x divide-[#786a5e]/12 dark:divide-white/8">
            {weekDays.map((iso) => {
              const isToday = iso === today;
              const isSelected = iso === date;
              const dayList = appointments
                .filter((a) => a.date === iso && a.status !== 'cancelled')
                .sort((a, b) => a.startTime.localeCompare(b.startTime));
              return (
                <div key={iso} className="flex flex-col min-h-[420px]">
                  <button
                    onClick={() => onSelectDate(iso)}
                    className={`px-3 py-3 text-left border-b border-[#786a5e]/12 dark:border-white/8 transition-colors ${
                      isSelected
                        ? 'bg-[#efe8f4]/80 dark:bg-[#342a3d]/55'
                        : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <p className="text-[11px] text-[#786f67] dark:text-[#9b9187]">
                      {formatWeekdayShort(iso, language)}
                    </p>
                    <div className="flex items-center justify-between mt-0.5">
                      <span
                        className={`font-mono-num text-sm font-semibold ${
                          isToday
                            ? 'text-[#6e5c7e] dark:text-[#d3b88f]'
                            : 'text-[#231f1d] dark:text-[#f3eee8]'
                        }`}
                      >
                        {Number(iso.split('-')[2])}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#786f67] dark:text-[#9b9187]">
                        {dayList.length}
                      </span>
                    </div>
                  </button>
                  <div className="p-2 space-y-1.5 flex-1">
                    {dayList.map((apt) => {
                      const cust = data.customers.find((c) => c.id === apt.customerId);
                      const pro = data.professionals.find((p) => p.id === apt.professionalId);
                      const st = getBookingStatusStyle(apt.status);
                      return (
                        <button
                          key={apt.id}
                          onClick={() => {
                            setEditingAppointment(apt);
                            setQuickBookingOpen(true);
                          }}
                          className={`w-full text-left p-2 rounded-xl border transition-shadow hover:shadow-sm ${st.surface}`}
                        >
                          <p className="font-mono-num text-[10px] font-medium text-[#5c534c] dark:text-[#c9bfb5]">
                            {apt.startTime} · {apt.durationMin}m
                          </p>
                          <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate mt-0.5">
                            {cust?.name}
                          </p>
                          <p className="text-[10px] text-[#786f67] dark:text-[#9b9187] truncate">
                            {pro?.name.split(' ')[0]}
                          </p>
                        </button>
                      );
                    })}
                    <button
                      onClick={() => openNewBookingWithDefaults({ date: iso, startTime: '11:00' })}
                      className="w-full py-1.5 rounded-lg text-[11px] text-[#786f67] dark:text-[#9b9187] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Month View */}
      {mode === 'month' && (
        <div className="glass-panel rounded-[18px] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[#786a5e]/12 dark:border-white/8 bg-[#f2ece2]/60 dark:bg-[#231f1d]/60">
            {weekdayHeaders.map((w) => (
              <div
                key={w}
                className="py-2.5 text-center text-xs font-medium text-[#786f67] dark:text-[#9b9187]"
              >
                {w}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-[#786a5e]/10 dark:divide-white/[0.06]">
            {monthCells.map((cell) => {
              const list = appointments.filter(
                (a) => a.date === cell.iso && a.status !== 'cancelled'
              );
              const isToday = cell.iso === today;
              const isSelected = cell.iso === date;
              return (
                <button
                  key={cell.iso}
                  onClick={() => {
                    onSelectDate(cell.iso);
                    setMode('day');
                  }}
                  className={`min-h-[94px] p-2 text-left flex flex-col justify-between transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03] ${
                    !cell.inMonth ? 'opacity-40' : ''
                  } ${isSelected ? 'bg-[#efe8f4]/70 dark:bg-[#342a3d]/40' : ''}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono-num text-xs font-medium ${
                        isToday
                          ? 'w-6 h-6 rounded-full bg-[#2d2622] text-[#faf6f0] dark:bg-[#d3b88f] dark:text-[#1c1816] flex items-center justify-center'
                          : 'text-[#231f1d] dark:text-[#f3eee8]'
                      }`}
                    >
                      {Number(cell.iso.split('-')[2])}
                    </span>
                    {list.length > 0 && (
                      <span className="font-mono-num text-[10px] text-[#786f67] dark:text-[#9b9187]">
                        {list.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 mt-1.5 w-full">
                    {list.slice(0, 2).map((a) => {
                      const st = getBookingStatusStyle(a.status);
                      return (
                        <div
                          key={a.id}
                          className={`px-1.5 py-0.5 rounded text-[10px] truncate border ${st.surface} text-[#231f1d] dark:text-[#f3eee8]`}
                        >
                          {a.startTime} {data.customers.find((c) => c.id === a.customerId)?.name.split(' ')[0]}
                        </div>
                      );
                    })}
                    {list.length > 2 && (
                      <p className="text-[10px] text-[#786f67] dark:text-[#9b9187] pl-1">
                        +{list.length - 2}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
