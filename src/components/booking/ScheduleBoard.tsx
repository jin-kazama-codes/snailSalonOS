import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  Clock,
  Armchair,
  GripVertical,
  ChevronRight,
  Phone,
  Mail,
  Star,
  Plus,
  ExternalLink,
  CalendarDays,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { Appointment, ProAvailabilityStatus, WorkstationStatus } from '../../types';
import {
  formatCurrency,
  formatDate,
  localizeWorkstationName,
  localizeWorkstationNotes,
  minutesToTime,
  timeToMinutes,
} from '../../utils/format';
import {
  Avatar,
  PrimaryButton,
  SecondaryButton,
  SlideDrawer,
  getBookingStatusStyle,
  getProStatusColor,
  getWorkstationStatusColor,
} from '../common/UI';

const START_HOUR = 9;
const END_HOUR = 20;
const SLOT_MINUTES = 30;
const SLOT_WIDTH = 68; // px per 30 minutes
const TOTAL_SLOTS = ((END_HOUR - START_HOUR) * 60) / SLOT_MINUTES; // 22 slots

interface Props {
  date: string;
  appointments: Appointment[];
  restrictedProId?: string;
}

const PRO_STATUS_OPTIONS: ProAvailabilityStatus[] = ['available', 'busy', 'on_break', 'off_duty'];
const WS_STATUS_OPTIONS: WorkstationStatus[] = ['available', 'occupied', 'reserved', 'unavailable'];

const DroppableCell: React.FC<{
  laneId: string;
  time: string;
  disabled?: boolean;
  onClickEmpty: () => void;
}> = ({ laneId, time, disabled, onClickEmpty }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot__${laneId}__${time}`,
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onClickEmpty}
      style={{ width: SLOT_WIDTH }}
      className={`h-full shrink-0 border-r border-[#294438]/10 dark:border-white/[0.06] transition-colors ${
        disabled
          ? 'bg-[#E7EFE4]/45 dark:bg-white/[0.02] cursor-not-allowed'
          : isOver
          ? 'bg-[#087D57]/20 dark:bg-[#FFB020]/20 ring-1 ring-inset ring-[#087D57]/50 cursor-pointer'
          : 'hover:bg-[#ede7dd]/45 dark:hover:bg-white/[0.03] cursor-pointer'
      }`}
      title={time}
    />
  );
};

const DraggableAptBlock: React.FC<{
  apt: Appointment;
  leftPx: number;
  widthPx: number;
  laneMode: 'pro' | 'seat';
  onClick: () => void;
}> = ({ apt, leftPx, widthPx, laneMode, onClick }) => {
  const { data, language, t } = useSalon();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: apt.id,
  });

  const cust = data.customers.find((c) => c.id === apt.customerId);
  const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
  const pro = data.professionals.find((p) => p.id === apt.professionalId);
  const seat = data.workstations.find((w) => w.id === apt.workstationId);
  const st = getBookingStatusStyle(apt.status);

  const proShort = pro ? pro.name.split(' ')[0] : '';
  const seatShort = seat ? localizeWorkstationName(seat.name, language).replace(/^(Atelier|Styling)\s+/i, '') : '';
  const metaExtra = laneMode === 'seat' ? proShort : seatShort;

  const style: React.CSSProperties = {
    left: leftPx,
    width: Math.max(widthPx, 64),
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 40 : 10,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        if (!isDragging) onClick();
      }}
      className={`absolute top-2 bottom-2 rounded-[12px] border px-2.5 py-1.5 flex flex-col justify-between overflow-hidden cursor-grab active:cursor-grabbing select-none transition-shadow ${
        st.surface
      } ${isDragging ? 'shadow-xl opacity-95 ring-2 ring-[#087D57]/50' : 'hover:shadow-md'}`}
    >
      <div className="flex items-start justify-between gap-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <GripVertical className="w-3 h-3 text-[#718078] dark:text-[#9BAFA2]/60 shrink-0 hidden sm:block" />
          <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate leading-tight">
            {cust?.name || (language === 'de' ? 'Gast' : 'Guest')}
          </p>
        </div>
        <span className="font-mono-num text-[10px] text-[#4A5A51] dark:text-[#9BAFA2] shrink-0">
          {apt.startTime}
        </span>
      </div>

      <p className="text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] truncate leading-tight">
        {language === 'de' ? srv?.nameDe : srv?.nameEn}
      </p>

      <div className="flex items-center justify-between gap-1 text-[10px] min-w-0">
        <span className={`font-medium truncate ${st.text}`}>
          {t.status.booking[apt.status]}
        </span>
        <span className="font-mono-num text-[#718078] dark:text-[#9BAFA2] shrink-0">
          {apt.durationMin}m
          {widthPx > 140 && metaExtra ? ` · ${metaExtra}` : ''}
        </span>
      </div>
    </div>
  );
};

export const ScheduleBoard: React.FC<Props> = ({ date, appointments, restrictedProId }) => {
  const {
    data,
    language,
    t,
    updateAppointment,
    setEditingAppointment,
    setQuickBookingOpen,
    openNewBookingWithDefaults,
    showToast,
    setProfessionalStatus,
    updateWorkstation,
    setActiveRoute,
    selectedBranchId,
  } = useSalon();

  const [laneMode, setLaneMode] = useState<'pro' | 'seat'>('pro');
  const [selectedProId, setSelectedProId] = useState<string | null>(null);
  const [selectedWsId, setSelectedWsId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const timeSlots = useMemo(() => {
    return Array.from({ length: TOTAL_SLOTS }, (_, i) =>
      minutesToTime(START_HOUR * 60 + i * SLOT_MINUTES)
    );
  }, []);

  const lanes = useMemo(() => {
    if (laneMode === 'pro') {
      const pros = restrictedProId
        ? data.professionals.filter((p) => p.id === restrictedProId)
        : selectedBranchId === 'all'
        ? data.professionals
        : data.professionals.filter((p) => p.branchId === selectedBranchId);
      return pros.map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: language === 'de' ? p.jobTitleDe : p.jobTitleEn,
        avatar: p.avatar,
        color: p.avatarColor,
        statusLabel: t.status.pro[p.status],
        statusColor: getProStatusColor(p.status).text,
        assignedWs: p.assignedWorkstationId,
        assignedProId: p.id,
        isUnavailable: false,
      }));
    }
    const wsList =
      selectedBranchId === 'all'
        ? data.workstations
        : data.workstations.filter((w) => w.branchId === selectedBranchId);
    return wsList.map((w) => {
      const assigned = data.professionals.find((p) => p.id === w.assignedProfessionalId);
      const wsColor = getWorkstationStatusColor(w.status);
      return {
        id: w.id,
        title: localizeWorkstationName(w.name, language),
        subtitle: assigned ? assigned.name : t.professionals.unassigned,
        avatar: undefined,
        color: wsColor.indicator,
        statusLabel: t.status.workstation[w.status],
        statusColor: wsColor.text,
        assignedWs: w.id,
        assignedProId: assigned?.id,
        isUnavailable: w.status === 'unavailable',
      };
    });
  }, [laneMode, data.professionals, data.workstations, restrictedProId, selectedBranchId, language, t]);

  const dayApts = useMemo(
    () =>
      appointments.filter(
        (a) => a.date === date && a.status !== 'cancelled' && a.status !== 'no_show'
      ),
    [appointments, date]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const aptId = String(active.id);
    const overId = String(over.id);
    if (!overId.startsWith('slot__')) return;
    const [, laneId, time] = overId.split('__');
    const apt = data.appointments.find((a) => a.id === aptId);
    if (!apt) return;

    if (laneMode === 'pro') {
      if (apt.professionalId === laneId && apt.startTime === time) return;
    } else {
      if (apt.workstationId === laneId && apt.startTime === time) return;
      const targetWs = data.workstations.find((w) => w.id === laneId);
      if (targetWs?.status === 'unavailable') {
        showToast(
          language === 'de'
            ? 'Dieser Behandlungsplatz ist derzeit nicht nutzbar.'
            : 'This workstation is currently unavailable.',
          'warning'
        );
        return;
      }
    }

    const updates: Partial<Appointment> = { startTime: time };
    if (laneMode === 'pro') {
      updates.professionalId = laneId;
      const targetPro = data.professionals.find((p) => p.id === laneId);
      if (targetPro && targetPro.id !== apt.professionalId) {
        updates.workstationId = targetPro.assignedWorkstationId;
      }
    } else {
      updates.workstationId = laneId;
    }

    const ok = updateAppointment(aptId, updates);
    if (ok) {
      if (laneMode === 'seat') {
        const ws = data.workstations.find((w) => w.id === laneId);
        const wsLabel = ws ? localizeWorkstationName(ws.name, language) : '';
        showToast(
          `${t.booking.movedSuccess} (${time}${wsLabel ? ` · ${wsLabel}` : ''})`,
          'success'
        );
      } else {
        showToast(`${t.booking.movedSuccess} (${time})`, 'success');
      }
    }
  };

  const selectedPro = useMemo(
    () => (selectedProId ? data.professionals.find((p) => p.id === selectedProId) || null : null),
    [data.professionals, selectedProId]
  );

  const selectedProDayApts = useMemo(() => {
    if (!selectedPro) return [];
    return appointments
      .filter((a) => a.date === date && a.professionalId === selectedPro.id)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [appointments, date, selectedPro]);

  const selectedWs = useMemo(
    () => (selectedWsId ? data.workstations.find((w) => w.id === selectedWsId) || null : null),
    [data.workstations, selectedWsId]
  );

  const selectedWsDayApts = useMemo(() => {
    if (!selectedWs) return [];
    return appointments
      .filter((a) => a.date === date && a.workstationId === selectedWs.id)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [appointments, date, selectedWs]);

  const zoneLabel = (zone: 'hair' | 'color' | 'spa') =>
    zone === 'hair'
      ? t.professionals.zoneHair
      : zone === 'color'
      ? t.professionals.zoneColor
      : t.professionals.zoneSpa;

  const timelineWidth = TOTAL_SLOTS * SLOT_WIDTH;
  const startMinutes = START_HOUR * 60;

  return (
    <div className="space-y-3">
      {/* Board Sub-Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
          {laneMode === 'pro'
            ? t.booking.dragHint
            : language === 'de'
            ? 'Plätze sind nach Auslastung geordnet. Klicken Sie einen Platz an für Details oder ziehen Sie Termine um.'
            : 'Workstations are grouped by seat. Click any seat for details or drag appointments across seats and times.'}
        </p>
        {!restrictedProId && (
          <div className="flex items-center p-1 rounded-xl glass-subtle self-start">
            <button
              type="button"
              onClick={() => setLaneMode('pro')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                laneMode === 'pro'
                  ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                  : 'text-[#718078] dark:text-[#9BAFA2]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {t.booking.viewMode.byPro}
            </button>
            <button
              type="button"
              onClick={() => setLaneMode('seat')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                laneMode === 'seat'
                  ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                  : 'text-[#718078] dark:text-[#9BAFA2]'
              }`}
            >
              <Armchair className="w-3.5 h-3.5" />
              {t.booking.viewMode.bySeat}
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Drag & Drop Schedule Grid */}
      <div className="glass-panel rounded-[18px] overflow-hidden">
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="overflow-x-auto">
            <div style={{ minWidth: 218 + timelineWidth }}>
              {/* Timeline Header */}
              <div className="flex border-b border-[#294438]/15 dark:border-white/10 bg-[#f2ece2]/65 dark:bg-[#17251D]/65">
                <div className="w-[218px] shrink-0 px-4 py-3 text-xs font-semibold text-[#4A5A51] dark:text-[#9BAFA2] sticky left-0 z-20 bg-[#f2ece2] dark:bg-[#17251D] border-r border-[#294438]/15 dark:border-white/10">
                  {laneMode === 'pro' ? t.booking.selectPro : t.booking.selectWorkstation}
                </div>
                <div className="flex">
                  {timeSlots.map((tm, idx) => (
                    <div
                      key={tm}
                      style={{ width: SLOT_WIDTH }}
                      className={`shrink-0 py-3 px-2 text-xs font-mono-num border-r border-[#294438]/10 dark:border-white/[0.06] ${
                        idx % 2 === 0
                          ? 'text-[#17251D] dark:text-[#F4F7F3] font-medium'
                          : 'text-[#718078] dark:text-[#6f665f] text-[10px]'
                      }`}
                    >
                      {idx % 2 === 0 ? tm : ':30'}
                    </div>
                  ))}
                </div>
              </div>

              {/* Lanes */}
              <div className="divide-y divide-[#294438]/12 dark:divide-white/[0.08]">
                {lanes.map((lane) => {
                  const laneApts = dayApts.filter((a) =>
                    laneMode === 'pro'
                      ? a.professionalId === lane.id
                      : a.workstationId === lane.id
                  );
                  const totalBookedMin = laneApts.reduce((s, a) => s + a.durationMin, 0);
                  const laneRevenue = laneApts.reduce(
                    (s, a) => s + Math.max(0, a.price - a.discount),
                    0
                  );

                  return (
                    <div key={lane.id} className="flex h-[94px] relative">
                      {/* Clickable Sticky Left Lane Header */}
                      <button
                        type="button"
                        onClick={() => {
                          if (laneMode === 'pro') {
                            setSelectedWsId(null);
                            setSelectedProId(lane.id);
                          } else {
                            setSelectedProId(null);
                            setSelectedWsId(lane.id);
                          }
                        }}
                        title={t.common.viewDetails}
                        className="w-[218px] shrink-0 px-3.5 py-2.5 flex items-center gap-2.5 text-left sticky left-0 z-20 bg-[#F4F7F1]/95 dark:bg-[#101B16]/95 hover:bg-[#f1eae0] dark:hover:bg-[#2a2523] backdrop-blur-md border-r border-[#294438]/15 dark:border-white/10 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#087D57]/50 dark:focus-visible:ring-[#FFB020]/50"
                      >
                        {laneMode === 'pro' ? (
                          <Avatar
                            name={lane.title}
                            src={lane.avatar}
                            color={lane.color}
                            size="sm"
                          />
                        ) : (
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              lane.isUnavailable
                                ? 'bg-[#e6e1da] dark:bg-white/5 text-[#718078] dark:text-[#9BAFA2]'
                                : 'bg-[#ebe3d7] dark:bg-white/8 text-[#087D57] dark:text-[#FFB020]'
                            }`}
                          >
                            <Armchair className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate group-hover:text-[#087D57] dark:group-hover:text-[#FFB020] transition-colors">
                            {lane.title}
                          </p>
                          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                            {lane.subtitle}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] mt-0.5 tabular-nums">
                            <span className={`font-medium ${lane.statusColor}`}>
                              {lane.statusLabel}
                            </span>
                            <span aria-hidden="true" className="text-[#9BAFA2]">·</span>
                            <span className="text-[#718078] dark:text-[#9BAFA2]">
                              {Math.round((totalBookedMin / 60) * 10) / 10}h
                            </span>
                            {!restrictedProId && laneRevenue > 0 && (
                              <>
                                <span aria-hidden="true" className="text-[#9BAFA2]">·</span>
                                <span className="text-[#718078] dark:text-[#9BAFA2]">
                                  {formatCurrency(laneRevenue, language)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9BAFA2] opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>

                      {/* Droppable Time Slots & Floating Appointments */}
                      <div className="relative flex" style={{ width: timelineWidth }}>
                        {timeSlots.map((tm) => (
                          <DroppableCell
                            key={`${lane.id}-${tm}`}
                            laneId={lane.id}
                            time={tm}
                            disabled={lane.isUnavailable}
                            onClickEmpty={() => {
                              if (lane.isUnavailable) {
                                showToast(
                                  language === 'de'
                                    ? 'Dieser Behandlungsplatz ist derzeit nicht nutzbar.'
                                    : 'This workstation is currently unavailable.',
                                  'warning'
                                );
                                return;
                              }
                              openNewBookingWithDefaults({
                                date,
                                startTime: tm,
                                professionalId: laneMode === 'pro' ? lane.id : lane.assignedProId,
                                workstationId: lane.assignedWs,
                              });
                            }}
                          />
                        ))}

                        {laneApts.map((apt) => {
                          const offsetMin = timeToMinutes(apt.startTime) - startMinutes;
                          if (offsetMin < -60 || offsetMin > (END_HOUR - START_HOUR) * 60) {
                            return null;
                          }
                          const leftPx = (offsetMin / SLOT_MINUTES) * SLOT_WIDTH + 2;
                          const widthPx = (apt.durationMin / SLOT_MINUTES) * SLOT_WIDTH - 4;
                          return (
                            <DraggableAptBlock
                              key={apt.id}
                              apt={apt}
                              leftPx={Math.max(2, leftPx)}
                              widthPx={widthPx}
                              laneMode={laneMode}
                              onClick={() => {
                                setEditingAppointment(apt);
                                setQuickBookingOpen(true);
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </DndContext>
      </div>

      {/* Professional Quick Inspector Drawer (By Team) */}
      <SlideDrawer
        open={Boolean(selectedPro)}
        onClose={() => setSelectedProId(null)}
        title={selectedPro?.name || ''}
        subtitle={
          selectedPro
            ? `${language === 'de' ? selectedPro.jobTitleDe : selectedPro.jobTitleEn} · ${formatDate(
                date,
                language,
                'medium'
              )}`
            : undefined
        }
        widthClass="max-w-md"
        footer={
          selectedPro && (
            <div className="flex items-center justify-between gap-2.5">
              {!restrictedProId ? (
                <SecondaryButton
                  type="button"
                  onClick={() => {
                    setSelectedProId(null);
                    setActiveRoute('professionals');
                  }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.nav.professionals}
                </SecondaryButton>
              ) : (
                <div />
              )}
              <PrimaryButton
                type="button"
                onClick={() => {
                  const pro = selectedPro;
                  setSelectedProId(null);
                  openNewBookingWithDefaults({
                    date,
                    professionalId: pro.id,
                    workstationId: pro.assignedWorkstationId,
                  });
                }}
              >
                <Plus className="w-4 h-4" />
                {t.booking.newBooking}
              </PrimaryButton>
            </div>
          )
        }
      >
        {selectedPro && (() => {
          const assignedWs = data.workstations.find(
            (w) => w.id === selectedPro.assignedWorkstationId
          );
          const activeApts = selectedProDayApts.filter(
            (a) => a.status !== 'cancelled' && a.status !== 'no_show'
          );
          const bookedMin = activeApts.reduce((s, a) => s + a.durationMin, 0);
          const revenue = activeApts.reduce(
            (s, a) => s + Math.max(0, a.price - a.discount),
            0
          );

          return (
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <Avatar
                  name={selectedPro.name}
                  src={selectedPro.avatar}
                  color={selectedPro.avatarColor}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#718078] dark:text-[#9BAFA2]">
                    <span className="inline-flex items-center gap-1 font-mono-num text-[#17251D] dark:text-[#F4F7F3] font-medium">
                      <Star className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020] fill-[#D99A18]" />
                      {selectedPro.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {selectedPro.yearsExperience} {t.professionals.years}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                    {language === 'de' ? selectedPro.bioDe : selectedPro.bioEn}
                  </p>
                </div>
              </div>

              {/* Contact & Seat */}
              <div className="glass-subtle rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2]">
                  <Phone className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2] shrink-0" />
                  <span className="font-mono-num">{selectedPro.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2]">
                  <Mail className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2] shrink-0" />
                  <span className="truncate">{selectedPro.email}</span>
                </div>
                {assignedWs && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProId(null);
                      setSelectedWsId(assignedWs.id);
                    }}
                    className="flex items-center gap-2 text-[#087D57] dark:text-[#FFB020] hover:underline"
                  >
                    <Armchair className="w-3.5 h-3.5 shrink-0" />
                    <span>{localizeWorkstationName(assignedWs.name, language)}</span>
                  </button>
                )}
              </div>

              {/* Availability Status Switcher */}
              {(!restrictedProId || restrictedProId === selectedPro.id) && (
                <div>
                  <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                    {t.common.status}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {PRO_STATUS_OPTIONS.map((st) => {
                      const active = selectedPro.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setProfessionalStatus(selectedPro.id, st)}
                          className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#101B16] text-[#F4F7F3] border-[#101B16] dark:bg-[#FFB020] dark:text-[#080D0B] dark:border-[#FFB020]'
                              : 'border-[#294438]/15 dark:border-white/10 text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                          }`}
                        >
                          {t.status.pro[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Day Metrics */}
              <div className={`grid gap-2.5 ${restrictedProId ? 'grid-cols-2' : 'grid-cols-3'}`}>
                <div className="glass-subtle rounded-xl p-3">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {language === 'de' ? 'Termine' : 'Bookings'}
                  </p>
                  <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3]">
                    {activeApts.length}
                  </p>
                </div>
                <div className="glass-subtle rounded-xl p-3">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {language === 'de' ? 'Auslastung' : 'Booked'}
                  </p>
                  <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3]">
                    {Math.round((bookedMin / 60) * 10) / 10}h
                  </p>
                </div>
                {!restrictedProId && (
                  <div className="glass-subtle rounded-xl p-3">
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {language === 'de' ? 'Umsatz' : 'Revenue'}
                    </p>
                    <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3]">
                      {formatCurrency(revenue, language)}
                    </p>
                  </div>
                )}
              </div>

              {/* Appointments List for Selected Date */}
              <div>
                <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                  {formatDate(date, language, 'medium')} · {selectedProDayApts.length}{' '}
                  {language === 'de' ? 'Termine' : 'appointments'}
                </p>
                {selectedProDayApts.length === 0 ? (
                  <div className="glass-subtle rounded-xl p-5 text-center text-xs text-[#718078] dark:text-[#9BAFA2]">
                    <CalendarDays className="w-5 h-5 mx-auto mb-1.5 opacity-60" />
                    {language === 'de'
                      ? 'Keine Termine an diesem Tag.'
                      : 'No appointments scheduled on this day.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedProDayApts.map((apt) => {
                      const cust = data.customers.find((c) => c.id === apt.customerId);
                      const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
                      const seat = data.workstations.find((w) => w.id === apt.workstationId);
                      const st = getBookingStatusStyle(apt.status);
                      return (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => {
                            setSelectedProId(null);
                            setEditingAppointment(apt);
                            setQuickBookingOpen(true);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-shadow hover:shadow-sm ${st.surface}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                              {cust?.name || (language === 'de' ? 'Gast' : 'Guest')}
                            </span>
                            <span className="font-mono-num text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] shrink-0">
                              {apt.startTime} · {apt.durationMin}m
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-1 text-[11px]">
                            <span className="text-[#4A5A51] dark:text-[#9BAFA2] truncate">
                              {language === 'de' ? srv?.nameDe : srv?.nameEn}
                              {seat ? ` · ${localizeWorkstationName(seat.name, language)}` : ''}
                            </span>
                            <span className={`font-medium shrink-0 ${st.text}`}>
                              {t.status.booking[apt.status]}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </SlideDrawer>

      {/* Workstation Quick Inspector Drawer (By Seat) */}
      <SlideDrawer
        open={Boolean(selectedWs)}
        onClose={() => setSelectedWsId(null)}
        title={selectedWs ? localizeWorkstationName(selectedWs.name, language) : ''}
        subtitle={
          selectedWs
            ? `${zoneLabel(selectedWs.zone)} · ${formatDate(date, language, 'medium')}`
            : undefined
        }
        widthClass="max-w-md"
        footer={
          selectedWs && (
            <div className="flex items-center justify-between gap-2.5">
              {!restrictedProId ? (
                <SecondaryButton
                  type="button"
                  onClick={() => {
                    setSelectedWsId(null);
                    setActiveRoute('professionals');
                  }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.professionals.tabFloor}
                </SecondaryButton>
              ) : (
                <div />
              )}
              <PrimaryButton
                type="button"
                disabled={selectedWs.status === 'unavailable'}
                onClick={() => {
                  const ws = selectedWs;
                  setSelectedWsId(null);
                  openNewBookingWithDefaults({
                    date,
                    workstationId: ws.id,
                    professionalId: ws.assignedProfessionalId,
                  });
                }}
              >
                <Plus className="w-4 h-4" />
                {t.booking.newBooking}
              </PrimaryButton>
            </div>
          )
        }
      >
        {selectedWs && (() => {
          const assignedPro = data.professionals.find(
            (p) => p.id === selectedWs.assignedProfessionalId
          );
          const activeApts = selectedWsDayApts.filter(
            (a) => a.status !== 'cancelled' && a.status !== 'no_show'
          );
          const bookedMin = activeApts.reduce((s, a) => s + a.durationMin, 0);
          const revenue = activeApts.reduce(
            (s, a) => s + Math.max(0, a.price - a.discount),
            0
          );

          return (
            <div className="space-y-5">
              {selectedWs.notes && (
                <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] glass-subtle rounded-xl p-3">
                  {localizeWorkstationNotes(selectedWs.notes, language)}
                </p>
              )}

              {/* Assigned Professional */}
              <div>
                <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                  {t.professionals.assignedPro}
                </p>
                {assignedPro ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWsId(null);
                      setSelectedProId(assignedPro.id);
                    }}
                    className="w-full glass-subtle rounded-xl p-3 flex items-center gap-3 hover:bg-white/90 dark:hover:bg-white/10 transition-colors text-left"
                  >
                    <Avatar
                      name={assignedPro.name}
                      src={assignedPro.avatar}
                      color={assignedPro.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                        {assignedPro.name}
                      </p>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                        {language === 'de' ? assignedPro.jobTitleDe : assignedPro.jobTitleEn}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#9BAFA2]" />
                  </button>
                ) : (
                  <div className="glass-subtle rounded-xl p-3 text-xs text-[#718078] dark:text-[#9BAFA2]">
                    {t.professionals.unassigned}
                  </div>
                )}
              </div>

              {/* Workstation Status Switcher */}
              {!restrictedProId && (
                <div>
                  <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                    {t.common.status}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {WS_STATUS_OPTIONS.map((st) => {
                      const active = selectedWs.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateWorkstation(selectedWs.id, { status: st })}
                          className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#101B16] text-[#F4F7F3] border-[#101B16] dark:bg-[#FFB020] dark:text-[#080D0B] dark:border-[#FFB020]'
                              : 'border-[#294438]/15 dark:border-white/10 text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                          }`}
                        >
                          {t.status.workstation[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Day Metrics */}
              <div className={`grid gap-2.5 ${restrictedProId ? 'grid-cols-2' : 'grid-cols-3'}`}>
                <div className="glass-subtle rounded-xl p-3">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {language === 'de' ? 'Termine' : 'Bookings'}
                  </p>
                  <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3]">
                    {activeApts.length}
                  </p>
                </div>
                <div className="glass-subtle rounded-xl p-3">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {language === 'de' ? 'Belegt' : 'Booked'}
                  </p>
                  <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3]">
                    {Math.round((bookedMin / 60) * 10) / 10}h
                  </p>
                </div>
                {!restrictedProId && (
                  <div className="glass-subtle rounded-xl p-3">
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {language === 'de' ? 'Umsatz' : 'Revenue'}
                    </p>
                    <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3]">
                      {formatCurrency(revenue, language)}
                    </p>
                  </div>
                )}
              </div>

              {/* Appointments at this Workstation */}
              <div>
                <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                  {formatDate(date, language, 'medium')} · {selectedWsDayApts.length}{' '}
                  {language === 'de' ? 'Termine' : 'appointments'}
                </p>
                {selectedWsDayApts.length === 0 ? (
                  <div className="glass-subtle rounded-xl p-5 text-center text-xs text-[#718078] dark:text-[#9BAFA2]">
                    <Armchair className="w-5 h-5 mx-auto mb-1.5 opacity-60" />
                    {language === 'de'
                      ? 'Keine Termine an diesem Platz.'
                      : 'No appointments at this workstation.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedWsDayApts.map((apt) => {
                      const cust = data.customers.find((c) => c.id === apt.customerId);
                      const pro = data.professionals.find((p) => p.id === apt.professionalId);
                      const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
                      const st = getBookingStatusStyle(apt.status);
                      return (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => {
                            setSelectedWsId(null);
                            setEditingAppointment(apt);
                            setQuickBookingOpen(true);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-shadow hover:shadow-sm ${st.surface}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                              {cust?.name || (language === 'de' ? 'Gast' : 'Guest')}
                            </span>
                            <span className="font-mono-num text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] shrink-0">
                              {apt.startTime} · {apt.durationMin}m
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-1 text-[11px]">
                            <span className="text-[#4A5A51] dark:text-[#9BAFA2] truncate">
                              {language === 'de' ? srv?.nameDe : srv?.nameEn}
                              {pro ? ` · ${pro.name}` : ''}
                            </span>
                            <span className={`font-medium shrink-0 ${st.text}`}>
                              {t.status.booking[apt.status]}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </SlideDrawer>
    </div>
  );
};

