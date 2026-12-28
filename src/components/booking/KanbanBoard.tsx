import React from 'react';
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
import { Clock, Armchair } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { Appointment, BookingStatus } from '../../types';
import { formatCurrency, localizeWorkstationName } from '../../utils/format';
import { Avatar, getBookingStatusStyle } from '../common/UI';

const KANBAN_COLUMNS: BookingStatus[] = [
  'new_request',
  'confirmed',
  'checked_in',
  'in_progress',
  'completed',
];

const KanbanCard: React.FC<{ apt: Appointment; hidePrice?: boolean }> = ({ apt, hidePrice }) => {
  const { data, language, setEditingAppointment, setQuickBookingOpen } = useSalon();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: apt.id,
  });

  const cust = data.customers.find((c) => c.id === apt.customerId);
  const pro = data.professionals.find((p) => p.id === apt.professionalId);
  const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
  const seat = data.workstations.find((w) => w.id === apt.workstationId);

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 40 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (!isDragging) {
          setEditingAppointment(apt);
          setQuickBookingOpen(true);
        }
      }}
      className={`p-3.5 rounded-[14px] glass-panel bg-white/85 dark:bg-[#2a2523]/90 cursor-grab active:cursor-grabbing select-none space-y-2.5 transition-shadow ${
        isDragging ? 'shadow-xl ring-2 ring-[#087D57]/45 opacity-95' : 'hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={cust?.name || ''} color={cust?.avatarColor} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
              {cust?.name}
            </p>
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
              {pro?.name.split(' ')[0]}
            </p>
          </div>
        </div>
        <span className="font-mono-num text-[11px] font-medium text-[#4A5A51] dark:text-[#9BAFA2] shrink-0">
          {apt.startTime}
        </span>
      </div>

      <p className="text-xs text-[#3b3430] dark:text-[#ddd5cc] leading-snug line-clamp-2">
        {language === 'de' ? srv?.nameDe : srv?.nameEn}
      </p>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#294438]/10 dark:border-white/8 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
            <Clock className="w-3 h-3" />
            {apt.durationMin}m
          </span>
          <span className="inline-flex items-center gap-1 truncate">
            <Armchair className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {seat ? localizeWorkstationName(seat.name, language).replace(/^(Atelier|Styling)\s+/i, '') : ''}
            </span>
          </span>
        </div>
        {!hidePrice && (
          <span className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3] shrink-0">
            {formatCurrency(Math.max(0, apt.price - apt.discount), language)}
          </span>
        )}
      </div>
    </div>
  );
};

const KanbanColumn: React.FC<{
  status: BookingStatus;
  appointments: Appointment[];
  hidePrice?: boolean;
}> = ({ status, appointments, hidePrice }) => {
  const { t } = useSalon();
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const st = getBookingStatusStyle(status);

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-[18px] p-3 min-h-[420px] transition-colors border ${
        isOver
          ? 'bg-[#FFF6E0]/85 dark:bg-[#FFB020]/15 border-[#D99A18]/50 dark:border-[#FFB020]/50'
          : 'bg-[#EAF0E6]/75 dark:bg-[#101B16]/72 border-[#294438]/12 dark:border-[#294438]/80'
      }`}
    >
      <div className="flex items-center justify-between px-1.5 pb-3 mb-2 border-b border-[#294438]/12 dark:border-white/8">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
          <h3 className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
            {t.status.booking[status]}
          </h3>
        </div>
        <span className="font-mono-num text-[11px] font-medium text-[#718078] dark:text-[#9BAFA2]">
          {appointments.length}
        </span>
      </div>

      <div className="space-y-2.5 flex-1">
        {appointments.map((apt) => (
          <KanbanCard key={apt.id} apt={apt} hidePrice={hidePrice} />
        ))}
      </div>
    </div>
  );
};

export const KanbanBoard: React.FC<{
  appointments: Appointment[];
  hidePrice?: boolean;
}> = ({ appointments, hidePrice }) => {
  const { updateAppointmentStatus, t } = useSalon();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const aptId = String(active.id);
    const nextStatus = String(over.id) as BookingStatus;
    if (!KANBAN_COLUMNS.includes(nextStatus)) return;
    const current = appointments.find((a) => a.id === aptId);
    if (!current || current.status === nextStatus) return;
    updateAppointmentStatus(aptId, nextStatus);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.booking.dragHint}</p>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 items-start">
          {KANBAN_COLUMNS.map((col) => (
            <KanbanColumn
              key={col}
              status={col}
              hidePrice={hidePrice}
              appointments={appointments
                .filter((a) => a.status === col)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
};
