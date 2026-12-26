import React, { useMemo, useState } from 'react';
import {
  Armchair,
  Plus,
  Star,
  Phone,
  Mail,
  Clock,
  Calendar,
  Trash2,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import {
  ProAvailabilityStatus,
  Professional,
  Workstation,
  WorkstationStatus,
} from '../../types';
import {
  formatCurrency,
  formatDate,
  localizeWorkstationName,
  localizeWorkstationNotes,
} from '../../utils/format';
import {
  Avatar,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SlideDrawer,
  getProStatusColor,
  getWorkstationStatusColor,
} from '../common/UI';

const DAY_LABELS_DE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const DAY_LABELS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ProfessionalsModule: React.FC = () => {
  const {
    data,
    language,
    t,
    setProfessionalStatus,
    updateProfessional,
    addWorkstation,
    updateWorkstation,
    deleteWorkstation,
  } = useSalon();

  const [tab, setTab] = useState<'team' | 'floor'>('team');
  const [selectedPro, setSelectedPro] = useState<Professional | null>(null);
  const [wsModalOpen, setWsModalOpen] = useState(false);
  const [editingWs, setEditingWs] = useState<Workstation | null>(null);
  const [wsName, setWsName] = useState('');
  const [wsZone, setWsZone] = useState<Workstation['zone']>('hair');
  const [wsStatus, setWsStatus] = useState<WorkstationStatus>('available');
  const [wsProId, setWsProId] = useState('');
  const [wsNotes, setWsNotes] = useState('');
  const [holidayInput, setHolidayInput] = useState('');

  const floorStats = useMemo(() => {
    const count = (st: WorkstationStatus) =>
      data.workstations.filter((w) => w.status === st).length;
    return {
      available: count('available'),
      occupied: count('occupied'),
      reserved: count('reserved'),
      unavailable: count('unavailable'),
    };
  }, [data.workstations]);

  const openWsModal = (ws?: Workstation) => {
    if (ws) {
      setEditingWs(ws);
      setWsName(ws.name);
      setWsZone(ws.zone);
      setWsStatus(ws.status);
      setWsProId(ws.assignedProfessionalId || '');
      setWsNotes(ws.notes || '');
    } else {
      setEditingWs(null);
      setWsName('');
      setWsZone('hair');
      setWsStatus('available');
      setWsProId('');
      setWsNotes('');
    }
    setWsModalOpen(true);
  };

  const handleSaveWs = () => {
    if (!wsName.trim()) return;
    if (editingWs) {
      updateWorkstation(editingWs.id, {
        name: wsName.trim(),
        zone: wsZone,
        status: wsStatus,
        assignedProfessionalId: wsProId || undefined,
        notes: wsNotes.trim(),
      });
    } else {
      addWorkstation({
        name: wsName.trim(),
        zone: wsZone,
        status: wsStatus,
        assignedProfessionalId: wsProId || undefined,
        notes: wsNotes.trim(),
      });
    }
    setWsModalOpen(false);
  };

  const zoneLabel = (zone: Workstation['zone']) => {
    if (zone === 'hair') return t.professionals.zoneHair;
    if (zone === 'color') return t.professionals.zoneColor;
    return t.professionals.zoneSpa;
  };

  const proStats = (proId: string) => {
    const apts = data.appointments.filter((a) => a.professionalId === proId);
    const completed = apts.filter((a) => a.status === 'completed');
    const rev = data.payments
      .filter((p) => p.professionalId === proId && p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    return { total: apts.length, completed: completed.length, rev, recent: apts.slice(0, 6) };
  };

  const liveSelectedPro = selectedPro
    ? data.professionals.find((p) => p.id === selectedPro.id) || null
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={t.professionals.title}
        subtitle={`${data.professionals.length} ${t.professionals.tabTeam} · ${data.workstations.length} ${
          language === 'de' ? 'Plätze' : 'workstations'
        }`}
        actions={
          <div className="flex items-center gap-2.5">
            <div className="flex items-center p-1 rounded-xl glass-subtle">
              <button
                onClick={() => setTab('team')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  tab === 'team'
                    ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                {t.professionals.tabTeam}
              </button>
              <button
                onClick={() => setTab('floor')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  tab === 'floor'
                    ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                {t.professionals.tabFloor}
              </button>
            </div>
            {tab === 'floor' && (
              <PrimaryButton onClick={() => openWsModal()}>
                <Plus className="w-4 h-4" />
                {t.professionals.addWorkstation}
              </PrimaryButton>
            )}
          </div>
        }
      />

      {tab === 'team' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {data.professionals.map((pro) => {
            const stColor = getProStatusColor(pro.status);
            const ws = data.workstations.find((w) => w.id === pro.assignedWorkstationId);
            const stats = proStats(pro.id);
            return (
              <GlassCard
                key={pro.id}
                onClick={() => setSelectedPro(pro)}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <Avatar
                    name={pro.name}
                    src={pro.avatar}
                    color={pro.avatarColor}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                      {pro.name}
                    </h3>
                    <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                      {language === 'de' ? pro.jobTitleDe : pro.jobTitleEn}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-xs">
                      <span className={`font-medium ${stColor.text}`}>
                        {t.status.pro[pro.status]}
                      </span>
                      <span aria-hidden="true" className="text-[#9BAFA2]">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#4A5A51] dark:text-[#9BAFA2] tabular-nums">
                        <Star className="w-3 h-3 fill-[#D99A18] text-[#D99A18] dark:text-[#FFB020]" />
                        {pro.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] line-clamp-2">
                  {pro.specializations.map((sp) => t.status.serviceCategory[sp]).join(' · ')}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#294438]/12 dark:border-white/8 text-xs">
                  <div>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {t.professionals.revenue30d}
                    </p>
                    <p className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                      {formatCurrency(stats.rev, language)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {t.booking.selectWorkstation}
                    </p>
                    <p className="font-medium text-[#17251D] dark:text-[#F4F7F3] truncate">
                      {ws ? localizeWorkstationName(ws.name, language) : '—'}
                    </p>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Capacity Overview Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(
              [
                ['available', floorStats.available, t.professionals.availableSeats],
                ['occupied', floorStats.occupied, t.professionals.occupiedSeats],
                ['reserved', floorStats.reserved, t.professionals.reservedSeats],
                ['unavailable', floorStats.unavailable, t.professionals.unavailableSeats],
              ] as Array<[WorkstationStatus, number, string]>
            ).map(([status, count, label]) => {
              const sc = getWorkstationStatusColor(status);
              return (
                <GlassCard key={status} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{label}</p>
                    <p className="font-mono-num text-2xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1">
                      {count}
                    </p>
                  </div>
                  <span className={`w-3 h-3 rounded-full ${sc.indicator}`} />
                </GlassCard>
              );
            })}
          </div>

          {/* Visual Salon Floor Grouped by Zone */}
          {(['hair', 'color', 'spa'] as const).map((zone) => {
            const items = data.workstations.filter((w) => w.zone === zone);
            if (items.length === 0) return null;
            return (
              <div key={zone} className="space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {zoneLabel(zone)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {items.map((ws) => {
                    const pro = data.professionals.find((p) => p.id === ws.assignedProfessionalId);
                    const sc = getWorkstationStatusColor(ws.status);
                    return (
                      <div
                        key={ws.id}
                        className={`rounded-[18px] p-5 border transition-all flex flex-col justify-between gap-4 ${sc.surface}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-white/70 dark:bg-black/25 flex items-center justify-center text-[#17251D] dark:text-[#F4F7F3]">
                              <Armchair className="w-4 h-4" />
                            </div>
                            <div>
                              <h3 className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                                {localizeWorkstationName(ws.name, language)}
                              </h3>
                              <p className={`text-xs font-medium ${sc.text}`}>
                                {t.status.workstation[ws.status]}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => openWsModal(ws)}
                            className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] hover:underline"
                          >
                            {t.common.edit}
                          </button>
                        </div>

                        {pro ? (
                          <div className="flex items-center gap-2.5 pt-3 border-t border-black/8 dark:border-white/10">
                            <Avatar
                              name={pro.name}
                              src={pro.avatar}
                              color={pro.avatarColor}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] truncate">
                                {pro.name}
                              </p>
                              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                                {ws.notes
                                  ? localizeWorkstationNotes(ws.notes, language)
                                  : zoneLabel(ws.zone)}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-[#718078] dark:text-[#9BAFA2] pt-3 border-t border-black/8 dark:border-white/10">
                            {t.professionals.unassigned}
                          </p>
                        )}

                        <select
                          value={ws.status}
                          onChange={(e) =>
                            updateWorkstation(ws.id, {
                              status: e.target.value as WorkstationStatus,
                            })
                          }
                          className="w-full rounded-xl px-3 py-1.5 text-xs bg-white/75 dark:bg-black/30 border border-black/10 dark:border-white/12 text-[#17251D] dark:text-[#F4F7F3]"
                        >
                          {(Object.keys(t.status.workstation) as WorkstationStatus[]).map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-white text-[#17251D] dark:bg-[#24201e] dark:text-[#F4F7F3]"
                            >
                              {t.status.workstation[st]}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Professional Detail Drawer */}
      <SlideDrawer
        open={Boolean(liveSelectedPro)}
        onClose={() => setSelectedPro(null)}
        title={liveSelectedPro?.name || ''}
        subtitle={
          liveSelectedPro
            ? language === 'de'
              ? liveSelectedPro.jobTitleDe
              : liveSelectedPro.jobTitleEn
            : ''
        }
        widthClass="max-w-lg"
      >
        {liveSelectedPro && (() => {
          const stats = proStats(liveSelectedPro.id);
          const dayLabels = language === 'de' ? DAY_LABELS_DE : DAY_LABELS_EN;
          return (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar
                  name={liveSelectedPro.name}
                  src={liveSelectedPro.avatar}
                  color={liveSelectedPro.avatarColor}
                  size="xl"
                />
                <div className="space-y-1 text-xs">
                  <p className="inline-flex items-center gap-1.5 text-[#4A5A51] dark:text-[#9BAFA2]">
                    <Phone className="w-3.5 h-3.5" />
                    {liveSelectedPro.phone}
                  </p>
                  <p className="flex items-center gap-1.5 text-[#4A5A51] dark:text-[#9BAFA2]">
                    <Mail className="w-3.5 h-3.5" />
                    {liveSelectedPro.email}
                  </p>
                  <p className="text-[#718078] dark:text-[#9BAFA2]">
                    {liveSelectedPro.yearsExperience} {t.professionals.years} · ★{' '}
                    {liveSelectedPro.rating.toFixed(1)}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                {language === 'de' ? liveSelectedPro.bioDe : liveSelectedPro.bioEn}
              </p>

              {/* Status Switcher */}
              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-2">
                  {t.common.status}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['available', 'busy', 'on_break', 'off_duty'] as ProAvailabilityStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setProfessionalStatus(liveSelectedPro.id, st)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-medium transition-colors border ${
                          liveSelectedPro.status === st
                            ? 'bg-[#101B16] text-[#F4F7F3] border-transparent dark:bg-[#FFB020] dark:text-[#080D0B]'
                            : 'glass-subtle text-[#17251D] dark:text-[#F4F7F3]'
                        }`}
                      >
                        {t.status.pro[st]}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-[16px] glass-subtle">
                <div>
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {t.professionals.revenue30d}
                  </p>
                  <p className="font-mono-num text-xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1">
                    {formatCurrency(stats.rev, language)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {t.professionals.completedCount}
                  </p>
                  <p className="font-mono-num text-xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1">
                    {stats.completed}
                  </p>
                </div>
              </div>

              {/* Working Hours */}
              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-2 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {t.professionals.workingHours} & {t.professionals.breaks}
                </p>
                <div className="divide-y divide-[#294438]/10 dark:divide-white/8 rounded-[14px] glass-subtle px-3">
                  {liveSelectedPro.workingHours.map((wh, i) => (
                    <div key={wh.day} className="py-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#17251D] dark:text-[#F4F7F3] w-10">
                        {dayLabels[i]}
                      </span>
                      {wh.active ? (
                        <span className="font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">
                          {wh.start}–{wh.end} ({t.professionals.breaks}: {wh.breakStart}–{wh.breakEnd})
                        </span>
                      ) : (
                        <span className="text-[#718078] dark:text-[#9BAFA2]">{t.status.pro.off_duty}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Holidays */}
              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-2 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {t.professionals.holidays}
                </p>
                <div className="flex gap-2 mb-2.5">
                  <input
                    type="date"
                    value={holidayInput}
                    onChange={(e) => setHolidayInput(e.target.value)}
                    className={`${InputClass} py-2 text-xs`}
                  />
                  <SecondaryButton
                    onClick={() => {
                      if (!holidayInput) return;
                      updateProfessional(liveSelectedPro.id, {
                        holidays: Array.from(new Set([...liveSelectedPro.holidays, holidayInput])),
                      });
                      setHolidayInput('');
                    }}
                  >
                    {t.common.add}
                  </SecondaryButton>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {liveSelectedPro.holidays.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg glass-subtle text-[#17251D] dark:text-[#F4F7F3]"
                    >
                      {formatDate(h, language, 'medium')}
                      <button
                        onClick={() =>
                          updateProfessional(liveSelectedPro.id, {
                            holidays: liveSelectedPro.holidays.filter((x) => x !== h),
                          })
                        }
                        className="text-[#B4434B] dark:text-[#E06C75] hover:underline"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Recent Appointments */}
              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-2">
                  {t.professionals.recentAppointments}
                </p>
                <div className="divide-y divide-[#294438]/10 dark:divide-white/8">
                  {stats.recent.map((a) => {
                    const cust = data.customers.find((c) => c.id === a.customerId);
                    const srv = data.services.find((s) => s.id === a.serviceIds[0]);
                    return (
                      <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                            {cust?.name}
                          </p>
                          <p className="text-[#718078] dark:text-[#9BAFA2]">
                            {formatDate(a.date, language, 'short')} · {a.startTime} ·{' '}
                            {language === 'de' ? srv?.nameDe : srv?.nameEn}
                          </p>
                        </div>
                        <span className="font-mono-num text-[#17251D] dark:text-[#F4F7F3]">
                          {formatCurrency(a.price - a.discount, language)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
      </SlideDrawer>

      {/* Workstation Create/Edit Modal */}
      <Modal
        open={wsModalOpen}
        onClose={() => setWsModalOpen(false)}
        title={editingWs ? t.professionals.editWorkstation : t.professionals.addWorkstation}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.professionals.workstationName}
            </label>
            <input
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              className={InputClass}
              placeholder={language === 'de' ? 'Atelier Stuhl 04' : 'Atelier Chair 04'}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.professionals.zone}
              </label>
              <select
                value={wsZone}
                onChange={(e) => setWsZone(e.target.value as Workstation['zone'])}
                className={InputClass}
              >
                <option value="hair">{t.professionals.zoneHair}</option>
                <option value="color">{t.professionals.zoneColor}</option>
                <option value="spa">{t.professionals.zoneSpa}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.status}
              </label>
              <select
                value={wsStatus}
                onChange={(e) => setWsStatus(e.target.value as WorkstationStatus)}
                className={InputClass}
              >
                {(Object.keys(t.status.workstation) as WorkstationStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {t.status.workstation[st]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.professionals.assignedPro}
            </label>
            <select
              value={wsProId}
              onChange={(e) => setWsProId(e.target.value)}
              className={InputClass}
            >
              <option value="">{t.professionals.unassigned}</option>
              {data.professionals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.common.notes}
            </label>
            <input
              value={wsNotes}
              onChange={(e) => setWsNotes(e.target.value)}
              className={InputClass}
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            {editingWs ? (
              <button
                onClick={() => {
                  deleteWorkstation(editingWs.id);
                  setWsModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.common.delete}
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <SecondaryButton onClick={() => setWsModalOpen(false)}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton onClick={handleSaveWs} disabled={!wsName.trim()}>
                {t.common.save}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
