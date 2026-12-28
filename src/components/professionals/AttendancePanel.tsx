import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  AlertCircle,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import {
  AttendanceBreak,
  AttendanceRecord,
  AttendanceStatus,
  Professional,
} from '../../types';
import {
  calcAttendanceMinutes,
  formatMinutesHM,
} from '../../utils/branches';
import {
  addDaysISO,
  formatDate,
  getTodayISO,
  localizeBranchName,
} from '../../utils/format';
import {
  Avatar,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
} from '../common/UI';

export function getAttendanceStatusStyle(status: AttendanceStatus): {
  bg: string;
  text: string;
  dot: string;
} {
  switch (status) {
    case 'present':
      return {
        bg: 'bg-[#E6F7F0] dark:bg-[#20D995]/15',
        text: 'text-[#087D57] dark:text-[#20D995]',
        dot: 'bg-[#087D57] dark:bg-[#20D995]',
      };
    case 'on_break':
      return {
        bg: 'bg-[#FDF4DE] dark:bg-[#FFB020]/15',
        text: 'text-[#9A6B0A] dark:text-[#FFB020]',
        dot: 'bg-[#D99A18] dark:bg-[#FFB020]',
      };
    case 'checked_out':
      return {
        bg: 'bg-[#E6F2F2] dark:bg-[#14B8A6]/15',
        text: 'text-[#0F766E] dark:text-[#5EEAD4]',
        dot: 'bg-[#0F766E] dark:bg-[#5EEAD4]',
      };
    case 'late':
      return {
        bg: 'bg-[#F0ECFB] dark:bg-[#A78BFA]/15',
        text: 'text-[#6D28D9] dark:text-[#C4B5FD]',
        dot: 'bg-[#6D28D9] dark:bg-[#C4B5FD]',
      };
    case 'absent':
      return {
        bg: 'bg-[#FAECEE] dark:bg-[#E06C75]/15',
        text: 'text-[#B4434B] dark:text-[#F09299]',
        dot: 'bg-[#B4434B] dark:bg-[#E06C75]',
      };
    case 'on_leave':
    default:
      return {
        bg: 'bg-black/5 dark:bg-white/10',
        text: 'text-[#5A6A62] dark:text-[#9BAFA2]',
        dot: 'bg-[#718078] dark:bg-[#9BAFA2]',
      };
  }
}

export function getAttendanceStatusLabel(
  status: AttendanceStatus,
  isDe: boolean
): string {
  const map: Record<AttendanceStatus, { de: string; en: string }> = {
    present: { de: 'Anwesend', en: 'Present' },
    on_break: { de: 'In Pause', en: 'On Break' },
    checked_out: { de: 'Ausgestempelt', en: 'Checked Out' },
    late: { de: 'Verspätet', en: 'Late' },
    absent: { de: 'Abwesend', en: 'Absent' },
    on_leave: { de: 'Urlaub / Frei', en: 'On Leave' },
  };
  return isDe ? map[status].de : map[status].en;
}

const ATTENDANCE_STATUS_OPTIONS: AttendanceStatus[] = [
  'present',
  'on_break',
  'late',
  'checked_out',
  'absent',
  'on_leave',
];

function getWeekdayNumber(isoDate: string): number {
  const d = new Date(`${isoDate}T12:00:00`);
  const day = d.getDay(); // 0=Sun..6=Sat
  return day === 0 ? 7 : day; // 1=Mon..7=Sun
}

interface AttendancePanelProps {
  professionals: Professional[];
}

export const AttendancePanel: React.FC<AttendancePanelProps> = ({
  professionals,
}) => {
  const {
    data,
    language,
    user,
    clockInProfessional,
    clockOutProfessional,
    startBreakProfessional,
    endBreakProfessional,
    upsertAttendanceRecord,
    showToast,
  } = useSalon();

  const isDe = language === 'de';
  const isAdmin = user?.role === 'admin';
  const todayISO = getTodayISO();

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');
  const [editTarget, setEditTarget] = useState<Professional | null>(null);
  const [editStatus, setEditStatus] = useState<AttendanceStatus>('present');
  const [editClockIn, setEditClockIn] = useState('');
  const [editClockOut, setEditClockOut] = useState('');
  const [editBreaks, setEditBreaks] = useState<AttendanceBreak[]>([]);
  const [editNotes, setEditNotes] = useState('');

  const isToday = selectedDate === todayISO;
  const weekday = getWeekdayNumber(selectedDate);

  const recordsByProId = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    (data.attendance || []).forEach((rec) => {
      if (rec.date === selectedDate) {
        map.set(rec.professionalId, rec);
      }
    });
    return map;
  }, [data.attendance, selectedDate]);

  const rows = useMemo(() => {
    return professionals.map((pro) => {
      const record = recordsByProId.get(pro.id);
      const shift = pro.workingHours.find((wh) => wh.day === weekday);
      const effectiveStatus: AttendanceStatus =
        record?.status || (shift?.active ? 'absent' : 'on_leave');
      const { workedMin, breakMin } = calcAttendanceMinutes(record);
      const openBreak = (record?.breaks || []).find((b) => !b.end);
      const branch = data.branches.find((b) => b.id === pro.branchId);
      return {
        pro,
        record,
        shift,
        effectiveStatus,
        workedMin,
        breakMin,
        openBreak,
        branch,
      };
    });
  }, [professionals, recordsByProId, weekday, data.branches]);

  const filteredRows = useMemo(() => {
    if (statusFilter === 'all') return rows;
    return rows.filter((r) => r.effectiveStatus === statusFilter);
  }, [rows, statusFilter]);

  const kpis = useMemo(() => {
    let present = 0;
    let onBreak = 0;
    let lateOrAbsent = 0;
    let totalWorkedMin = 0;
    let totalBreakMin = 0;

    rows.forEach((r) => {
      if (r.effectiveStatus === 'present' || r.effectiveStatus === 'checked_out') {
        present += 1;
      } else if (r.effectiveStatus === 'on_break') {
        onBreak += 1;
      } else if (r.effectiveStatus === 'late' || r.effectiveStatus === 'absent') {
        lateOrAbsent += 1;
      }
      totalWorkedMin += r.workedMin;
      totalBreakMin += r.breakMin;
    });

    return {
      present,
      onBreak,
      lateOrAbsent,
      totalWorkedMin,
      totalBreakMin,
    };
  }, [rows]);

  const openEditModal = (pro: Professional) => {
    const rec = recordsByProId.get(pro.id);
    const shift = pro.workingHours.find((wh) => wh.day === weekday);
    setEditTarget(pro);
    setEditStatus(rec?.status || (shift?.active ? 'present' : 'on_leave'));
    setEditClockIn(rec?.clockIn || (shift?.active ? shift.start : ''));
    setEditClockOut(rec?.clockOut || '');
    setEditBreaks(rec?.breaks ? rec.breaks.map((b) => ({ ...b })) : []);
    setEditNotes(rec?.notes || '');
  };

  const handleSaveEdit = () => {
    if (!editTarget) return;
    const existing = recordsByProId.get(editTarget.id);
    const cleanedBreaks = editBreaks
      .filter((b) => b.start.trim())
      .map((b) => ({
        id: b.id,
        start: b.start.trim(),
        end: b.end?.trim() || undefined,
        note: b.note?.trim() || undefined,
      }));

    upsertAttendanceRecord({
      id: existing?.id,
      professionalId: editTarget.id,
      branchId: editTarget.branchId,
      date: selectedDate,
      clockIn: editClockIn.trim() || undefined,
      clockOut: editClockOut.trim() || undefined,
      breaks: cleanedBreaks,
      status: editStatus,
      notes: editNotes.trim() || undefined,
    });

    showToast(
      isDe
        ? `Zeiterfassung für ${editTarget.name} gespeichert`
        : `Attendance log saved for ${editTarget.name}`,
      'success'
    );
    setEditTarget(null);
  };

  const addBreakRow = () => {
    setEditBreaks((prev) => [
      ...prev,
      {
        id: `br-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        start: '13:00',
        end: '13:30',
        note: isDe ? 'Pause' : 'Break',
      },
    ]);
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Anwesend' : 'Present'}</span>
            <UserCheck className="w-4 h-4 text-[#087D57] dark:text-[#20D995]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.present}
          </p>
          <p className="mt-0.5 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? `von ${rows.length} Teammitgliedern` : `of ${rows.length} staff`}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'In Pause' : 'On Break'}</span>
            <Coffee className="w-4 h-4 text-[#D99A18] dark:text-[#FFB020]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.onBreak}
          </p>
          <p className="mt-0.5 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Aktive Pause' : 'Currently paused'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Verspätet / Fehlt' : 'Late / Absent'}</span>
            {kpis.lateOrAbsent > 0 ? (
              <AlertCircle className="w-4 h-4 text-[#B4434B] dark:text-[#E06C75]" />
            ) : (
              <UserX className="w-4 h-4 text-[#718078] dark:text-[#9BAFA2]" />
            )}
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.lateOrAbsent}
          </p>
          <p className="mt-0.5 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Prüfung empfohlen' : 'Needs attention'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Netto-Arbeitszeit' : 'Total Worked'}</span>
            <Clock className="w-4 h-4 text-[#087D57] dark:text-[#20D995]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {formatMinutesHM(kpis.totalWorkedMin)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Ohne Pausen' : 'Excluding breaks'}
          </p>
        </GlassCard>

        <GlassCard className="p-4 col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Pausenzeit gesamt' : 'Total Breaks'}</span>
            <Coffee className="w-4 h-4 text-[#6A9D35] dark:text-[#B7FF4A]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {formatMinutesHM(kpis.totalBreakMin)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {formatDate(selectedDate, language, 'medium')}
          </p>
        </GlassCard>
      </div>

      {/* Date Navigation & Status Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDaysISO(selectedDate, -1))}
            className="p-2 rounded-xl glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white dark:hover:bg-[#17271F] transition-colors cursor-pointer"
            aria-label={isDe ? 'Vorheriger Tag' : 'Previous day'}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className={`${InputClass} w-auto py-2 text-xs font-mono-num`}
          />
          <button
            type="button"
            onClick={() => setSelectedDate(addDaysISO(selectedDate, 1))}
            className="p-2 rounded-xl glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white dark:hover:bg-[#17271F] transition-colors cursor-pointer"
            aria-label={isDe ? 'Nächster Tag' : 'Next day'}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {!isToday && (
            <SecondaryButton
              onClick={() => setSelectedDate(todayISO)}
              className="py-2 px-3 text-xs"
            >
              {isDe ? 'Heute' : 'Today'}
            </SecondaryButton>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(['all', ...ATTENDANCE_STATUS_OPTIONS] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                    : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                }`}
              >
                {st === 'all'
                  ? isDe
                    ? 'Alle'
                    : 'All'
                  : getAttendanceStatusLabel(st, isDe)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Attendance Table */}
      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFE8DF] dark:border-[#294438] text-[11px] uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2]">
                <th className="py-3.5 pl-5 pr-3 font-medium">
                  {isDe ? 'Fachkraft' : 'Professional'}
                </th>
                <th className="py-3.5 px-3 font-medium">
                  {isDe ? 'Schichtplan' : 'Scheduled Shift'}
                </th>
                <th className="py-3.5 px-3 font-medium">
                  {isDe ? 'Status' : 'Status'}
                </th>
                <th className="py-3.5 px-3 font-medium">
                  {isDe ? 'Kommen' : 'Clock In'}
                </th>
                <th className="py-3.5 px-3 font-medium">
                  {isDe ? 'Gehen' : 'Clock Out'}
                </th>
                <th className="py-3.5 px-3 font-medium">
                  {isDe ? 'Pausen' : 'Breaks'}
                </th>
                <th className="py-3.5 px-3 font-medium text-right">
                  {isDe ? 'Netto' : 'Net Hours'}
                </th>
                <th className="py-3.5 pl-3 pr-5 font-medium text-right">
                  {isDe ? 'Aktionen' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE8DF]/70 dark:divide-[#294438]/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-xs text-[#718078] dark:text-[#9BAFA2]"
                  >
                    {isDe
                      ? 'Keine Einträge für diesen Filter gefunden.'
                      : 'No attendance records match this filter.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map(
                  ({ pro, record, shift, effectiveStatus, workedMin, breakMin, openBreak, branch }) => {
                    const badge = getAttendanceStatusStyle(effectiveStatus);
                    const hasClockedIn = Boolean(record?.clockIn);
                    const hasClockedOut = Boolean(record?.clockOut);
                    const canClockControls =
                      isToday && (isAdmin || user?.professionalId === pro.id);

                    return (
                      <tr
                        key={pro.id}
                        className="hover:bg-[#F4F7F1]/70 dark:hover:bg-[#17271F]/50 transition-colors"
                      >
                        <td className="py-3.5 pl-5 pr-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              name={pro.name}
                              src={pro.avatar}
                              color={pro.avatarColor}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                                  {pro.name}
                                </p>
                                {branch && (
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{
                                      backgroundColor: branch.accentColor || '#087D57',
                                    }}
                                    title={localizeBranchName(branch.name, language)}
                                  />
                                )}
                              </div>
                              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                                {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                                {branch ? ` · ${localizeBranchName(branch.name, language)}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 font-mono-num text-[#4A5A51] dark:text-[#9BAFA2] whitespace-nowrap">
                          {shift?.active ? (
                            <div>
                              <span className="text-[#17251D] dark:text-[#F4F7F3]">
                                {shift.start}–{shift.end}
                              </span>
                              {shift.breakStart && shift.breakEnd && (
                                <span className="block text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                                  {isDe ? 'Pause' : 'Break'} {shift.breakStart}–{shift.breakEnd}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[#718078] dark:text-[#9BAFA2]">
                              {isDe ? 'Frei' : 'Off duty'}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium ${badge.bg} ${badge.text}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                            {getAttendanceStatusLabel(effectiveStatus, isDe)}
                          </span>
                          {record?.notes && (
                            <p
                              className="mt-1 text-[10px] text-[#718078] dark:text-[#9BAFA2] max-w-[160px] truncate"
                              title={record.notes}
                            >
                              {record.notes}
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-3 font-mono-num text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">
                          {record?.clockIn || '—'}
                        </td>

                        <td className="py-3.5 px-3 font-mono-num text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">
                          {record?.clockOut || (hasClockedIn && isToday ? (
                            <span className="text-[#087D57] dark:text-[#20D995] text-[11px] font-sans font-medium">
                              {isDe ? 'Aktiv' : 'Active'}
                            </span>
                          ) : (
                            '—'
                          ))}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {record?.breaks && record.breaks.length > 0 ? (
                            <div className="space-y-0.5">
                              {record.breaks.map((b) => (
                                <p
                                  key={b.id}
                                  className="font-mono-num text-[11px] text-[#4A5A51] dark:text-[#9BAFA2]"
                                >
                                  {b.start}–{b.end || (isDe ? 'läuft' : 'now')}
                                </p>
                              ))}
                              <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2] font-mono-num">
                                ({formatMinutesHM(breakMin)})
                              </p>
                            </div>
                          ) : (
                            <span className="text-[#718078] dark:text-[#9BAFA2]">—</span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-right font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">
                          {hasClockedIn ? formatMinutesHM(workedMin) : '—'}
                        </td>

                        <td className="py-3.5 pl-3 pr-5 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {canClockControls && !hasClockedIn && (
                              <button
                                type="button"
                                onClick={() => clockInProfessional(pro.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#E6F7F0] text-[#087D57] hover:bg-[#087D57] hover:text-white dark:bg-[#20D995]/15 dark:text-[#20D995] dark:hover:bg-[#20D995] dark:hover:text-[#080D0B] transition-colors cursor-pointer"
                              >
                                <LogIn className="w-3 h-3" />
                                {isDe ? 'Ein' : 'In'}
                              </button>
                            )}

                            {canClockControls && hasClockedIn && !hasClockedOut && (
                              <>
                                {openBreak ? (
                                  <button
                                    type="button"
                                    onClick={() => endBreakProfessional(pro.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#FDF4DE] text-[#9A6B0A] hover:bg-[#D99A18] hover:text-white dark:bg-[#FFB020]/15 dark:text-[#FFB020] dark:hover:bg-[#FFB020] dark:hover:text-[#080D0B] transition-colors cursor-pointer"
                                  >
                                    <Coffee className="w-3 h-3" />
                                    {isDe ? 'Pause Ende' : 'End Break'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => startBreakProfessional(pro.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium glass-subtle text-[#9A6B0A] dark:text-[#FFB020] hover:bg-[#FDF4DE] dark:hover:bg-[#FFB020]/20 transition-colors cursor-pointer"
                                  >
                                    <Coffee className="w-3 h-3" />
                                    {isDe ? 'Pause' : 'Break'}
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => clockOutProfessional(pro.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#FAECEE] text-[#B4434B] hover:bg-[#B4434B] hover:text-white dark:bg-[#E06C75]/15 dark:text-[#F09299] dark:hover:bg-[#E06C75] dark:hover:text-[#080D0B] transition-colors cursor-pointer"
                                >
                                  <LogOut className="w-3 h-3" />
                                  {isDe ? 'Aus' : 'Out'}
                                </button>
                              </>
                            )}

                            {(isAdmin || user?.professionalId === pro.id) && (
                              <button
                                type="button"
                                onClick={() => openEditModal(pro)}
                                aria-label={isDe ? 'Eintrag bearbeiten' : 'Edit log'}
                                title={isDe ? 'Eintrag bearbeiten' : 'Edit log'}
                                className="p-1.5 rounded-lg text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Edit Attendance Log Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={
          editTarget
            ? isDe
              ? `Zeiterfassung bearbeiten · ${editTarget.name}`
              : `Edit Attendance Log · ${editTarget.name}`
            : ''
        }
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {formatDate(selectedDate, language, 'long')}
          </p>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Status' : 'Status'}
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as AttendanceStatus)}
              className={InputClass}
            >
              {ATTENDANCE_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {getAttendanceStatusLabel(st, isDe)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Kommen (Uhrzeit)' : 'Clock In Time'}
              </label>
              <input
                type="time"
                value={editClockIn}
                onChange={(e) => setEditClockIn(e.target.value)}
                className={`${InputClass} font-mono-num`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Gehen (Uhrzeit)' : 'Clock Out Time'}
              </label>
              <input
                type="time"
                value={editClockOut}
                onChange={(e) => setEditClockOut(e.target.value)}
                className={`${InputClass} font-mono-num`}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2]">
                {isDe ? 'Pausen' : 'Breaks'}
              </label>
              <button
                type="button"
                onClick={addBreakRow}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#087D57] dark:text-[#20D995] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {isDe ? 'Pause hinzufügen' : 'Add break'}
              </button>
            </div>

            {editBreaks.length === 0 ? (
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] py-2 px-3 rounded-xl glass-subtle">
                {isDe ? 'Keine Pausen eingetragen.' : 'No breaks recorded.'}
              </p>
            ) : (
              <div className="space-y-2">
                {editBreaks.map((br, idx) => (
                  <div
                    key={br.id}
                    className="grid grid-cols-[1fr_1fr_1.4fr_auto] items-center gap-2 p-2 rounded-xl glass-subtle"
                  >
                    <input
                      type="time"
                      value={br.start}
                      onChange={(e) =>
                        setEditBreaks((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, start: e.target.value } : x
                          )
                        )
                      }
                      className="rounded-lg px-2 py-1.5 text-xs font-mono-num bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                    />
                    <input
                      type="time"
                      value={br.end || ''}
                      onChange={(e) =>
                        setEditBreaks((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, end: e.target.value } : x
                          )
                        )
                      }
                      className="rounded-lg px-2 py-1.5 text-xs font-mono-num bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                    />
                    <input
                      type="text"
                      value={br.note || ''}
                      placeholder={isDe ? 'Notiz (z. B. Mittag)' : 'Note (e.g. Lunch)'}
                      onChange={(e) =>
                        setEditBreaks((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, note: e.target.value } : x
                          )
                        )
                      }
                      className="rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditBreaks((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={isDe ? 'Pause entfernen' : 'Remove break'}
                      className="p-1.5 rounded-lg text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Notizen' : 'Notes'}
            </label>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder={
                isDe
                  ? 'z. B. S-Bahn Verspätung, Sonderpause …'
                  : 'e.g. Transit delay, approved early leave…'
              }
              className={InputClass}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setEditTarget(null)}>
              {isDe ? 'Abbrechen' : 'Cancel'}
            </SecondaryButton>
            <PrimaryButton onClick={handleSaveEdit}>
              {isDe ? 'Speichern' : 'Save Log'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};
