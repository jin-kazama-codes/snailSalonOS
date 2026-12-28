import React, { useMemo, useState } from 'react';
import {
  Armchair,
  ArrowUpDown,
  Award,
  Building2,
  Calendar,
  Clock,
  Euro,
  LayoutGrid,
  List,
  Mail,
  Percent,
  Phone,
  Plus,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import {
  ProAvailabilityStatus,
  Professional,
  SalaryType,
  ServiceCategory,
  Workstation,
  WorkstationStatus,
} from '../../types';
import { calcAttendanceMinutes } from '../../utils/branches';
import {
  formatCurrency,
  formatDate,
  localizeBranchName,
  localizeCity,
  localizeWorkstationName,
  localizeWorkstationNotes,
} from '../../utils/format';
import {
  Avatar,
  ConfirmModal,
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
import { AttendancePanel } from './AttendancePanel';
import { AddProfessionalModal } from './AddProfessionalModal';

const ALL_SERVICE_CATEGORIES: ServiceCategory[] = [
  'haircut',
  'coloring',
  'styling',
  'facial',
  'skincare',
  'manicure',
  'pedicure',
  'massage',
  'beauty',
];

const DAY_LABELS_DE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const DAY_LABELS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_COMMISSION_RATES: Record<string, number> = {
  'pro-1': 42,
  'pro-2': 40,
  'pro-3': 36,
  'pro-4': 40,
  'pro-5': 38,
  'pro-6': 45,
  'pro-7': 38,
  'pro-8': 35,
};

type SortKey = 'revenue' | 'commission' | 'rating' | 'completed';

interface ProMetrics {
  total: number;
  completed: number;
  cancelled: number;
  completionRate: number;
  rev: number;
  commissionRate: number;
  commissionEarned: number;
  avgTicket: number;
  revenueShare: number;
  performanceScore: number;
  recent: ReturnType<typeof useSalon>['data']['appointments'];
}

export const ProfessionalsModule: React.FC = () => {
  const {
    data,
    language,
    t,
    user,
    setProfessionalStatus,
    updateProfessional,
    deleteProfessional,
    addWorkstation,
    updateWorkstation,
    deleteWorkstation,
    showToast,
    selectedBranchId,
  } = useSalon();

  const scopedProfessionals = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.professionals
        : data.professionals.filter((p) => p.branchId === selectedBranchId),
    [data.professionals, selectedBranchId]
  );
  const scopedWorkstations = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.workstations
        : data.workstations.filter((w) => w.branchId === selectedBranchId),
    [data.workstations, selectedBranchId]
  );
  const scopedAppointments = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.appointments
        : data.appointments.filter((a) => a.branchId === selectedBranchId),
    [data.appointments, selectedBranchId]
  );
  const scopedPayments = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.payments
        : data.payments.filter((p) => p.branchId === selectedBranchId),
    [data.payments, selectedBranchId]
  );

  const isDe = language === 'de';
  const isAdmin = user?.role === 'admin';

  const [tab, setTab] = useState<'team' | 'attendance' | 'floor'>('team');
  const [teamView, setTeamView] = useState<'cards' | 'table'>('cards');
  const [sortBy, setSortBy] = useState<SortKey>('revenue');
  const [selectedPro, setSelectedPro] = useState<Professional | null>(null);
  const [addProOpen, setAddProOpen] = useState(false);
  const [deleteProTarget, setDeleteProTarget] = useState<Professional | null>(null);
  const [drawerSkillInput, setDrawerSkillInput] = useState('');
  const [wsModalOpen, setWsModalOpen] = useState(false);
  const [editingWs, setEditingWs] = useState<Workstation | null>(null);
  const [wsName, setWsName] = useState('');
  const [wsZone, setWsZone] = useState<Workstation['zone']>('hair');
  const [wsStatus, setWsStatus] = useState<WorkstationStatus>('available');
  const [wsProId, setWsProId] = useState('');
  const [wsNotes, setWsNotes] = useState('');
  const [holidayInput, setHolidayInput] = useState('');

  const fmtRating = (value: number) =>
    isDe ? value.toFixed(1).replace('.', ',') : value.toFixed(1);

  const fmtPercent = (value: number) =>
    `${isDe ? value.toFixed(0).replace('.', ',') : value.toFixed(0)}%`;

  const getCommissionRate = (pro: Professional) => {
    if (typeof pro.commissionRate === 'number' && Number.isFinite(pro.commissionRate)) {
      return pro.commissionRate;
    }
    return DEFAULT_COMMISSION_RATES[pro.id] ?? 38;
  };

  const formatSalaryBadge = (pro: Professional): string => {
    const sType: SalaryType = pro.salaryType || 'monthly';
    const base = typeof pro.baseSalary === 'number' ? pro.baseSalary : 0;
    if (sType === 'commission_only') {
      return isDe ? 'Nur Provision' : 'Commission only';
    }
    if (sType === 'hourly') {
      return `${formatCurrency(base, language)}/${isDe ? 'Std.' : 'h'}`;
    }
    return `${formatCurrency(base, language)}/${isDe ? 'M' : 'mo'}`;
  };

  const getLoggedHours = (proId: string): number => {
    const recs = (data.attendance || []).filter(
      (r) => r.professionalId === proId && r.clockIn
    );
    const totalMin = recs.reduce((sum, r) => sum + calcAttendanceMinutes(r).workedMin, 0);
    return Math.round((totalMin / 60) * 10) / 10;
  };

  const estimateMonthlyPayout = (pro: Professional, commissionEarned: number) => {
    const sType: SalaryType = pro.salaryType || 'monthly';
    const base = typeof pro.baseSalary === 'number' ? pro.baseSalary : 0;
    const bonus = typeof pro.bonus === 'number' ? pro.bonus : 0;
    if (sType === 'commission_only') return commissionEarned + bonus;
    if (sType === 'hourly') {
      const estHours = 160;
      return base * estHours + commissionEarned + bonus;
    }
    return base + commissionEarned + bonus;
  };

  const floorStats = useMemo(() => {
    const count = (st: WorkstationStatus) =>
      scopedWorkstations.filter((w) => w.status === st).length;
    return {
      available: count('available'),
      occupied: count('occupied'),
      reserved: count('reserved'),
      unavailable: count('unavailable'),
    };
  }, [scopedWorkstations]);

  const metricsByProId = useMemo(() => {
    const rawMap = new Map<
      string,
      {
        total: number;
        completed: number;
        cancelled: number;
        rev: number;
        commissionRate: number;
        commissionEarned: number;
        avgTicket: number;
        completionRate: number;
        recent: typeof data.appointments;
      }
    >();

    let teamTotalRev = 0;
    let maxRev = 0;

    scopedProfessionals.forEach((pro) => {
      const apts = scopedAppointments.filter((a) => a.professionalId === pro.id);
      const completed = apts.filter((a) => a.status === 'completed');
      const cancelled = apts.filter(
        (a) => a.status === 'cancelled' || a.status === 'no_show'
      );
      const rev = scopedPayments
        .filter((p) => p.professionalId === pro.id && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const commissionRate = getCommissionRate(pro);
      const commissionEarned = (rev * commissionRate) / 100;
      const denom = completed.length + cancelled.length;
      const completionRate =
        denom > 0 ? Math.round((completed.length / denom) * 100) : apts.length > 0 ? 100 : 0;
      const avgTicket = completed.length > 0 ? rev / completed.length : 0;

      teamTotalRev += rev;
      if (rev > maxRev) maxRev = rev;

      rawMap.set(pro.id, {
        total: apts.length,
        completed: completed.length,
        cancelled: cancelled.length,
        rev,
        commissionRate,
        commissionEarned,
        avgTicket,
        completionRate,
        recent: apts.slice(0, 6),
      });
    });

    const out = new Map<string, ProMetrics>();
    scopedProfessionals.forEach((pro) => {
      const base = rawMap.get(pro.id)!;
      const revenueShare =
        teamTotalRev > 0 ? Math.round((base.rev / teamTotalRev) * 1000) / 10 : 0;
      // Weighted performance score: 45% revenue vs top performer, 30% completion rate, 25% rating
      const revScore = maxRev > 0 ? (base.rev / maxRev) * 100 : 0;
      const ratingScore = (pro.rating / 5) * 100;
      const performanceScore = Math.round(
        revScore * 0.45 + base.completionRate * 0.3 + ratingScore * 0.25
      );
      out.set(pro.id, {
        ...base,
        revenueShare,
        performanceScore,
      });
    });

    return {
      map: out,
      teamTotalRev,
      teamTotalCommissions: Array.from(out.values()).reduce(
        (s, m) => s + m.commissionEarned,
        0
      ),
      teamCompleted: Array.from(out.values()).reduce((s, m) => s + m.completed, 0),
      avgCommissionRate:
        scopedProfessionals.length > 0
          ? Array.from(out.values()).reduce((s, m) => s + m.commissionRate, 0) /
            scopedProfessionals.length
          : 0,
      avgRating:
        scopedProfessionals.length > 0
          ? scopedProfessionals.reduce((s, p) => s + p.rating, 0) /
            scopedProfessionals.length
          : 0,
      avgCompletionRate:
        scopedProfessionals.length > 0
          ? Math.round(
              Array.from(out.values()).reduce((s, m) => s + m.completionRate, 0) /
                scopedProfessionals.length
            )
          : 0,
      avgTicket: (() => {
        const comp = Array.from(out.values()).reduce((s, m) => s + m.completed, 0);
        return comp > 0 ? teamTotalRev / comp : 0;
      })(),
      topProId:
        scopedProfessionals
          .slice()
          .sort(
            (a, b) => (out.get(b.id)?.rev ?? 0) - (out.get(a.id)?.rev ?? 0)
          )[0]?.id || '',
    };
  }, [scopedAppointments, scopedPayments, scopedProfessionals]);

  const sortedProfessionals = useMemo(() => {
    const list = [...scopedProfessionals];
    list.sort((a, b) => {
      const ma = metricsByProId.map.get(a.id);
      const mb = metricsByProId.map.get(b.id);
      if (!ma || !mb) return 0;
      if (sortBy === 'commission') return mb.commissionEarned - ma.commissionEarned;
      if (sortBy === 'rating') return b.rating - a.rating || mb.rev - ma.rev;
      if (sortBy === 'completed') return mb.completed - ma.completed || mb.rev - ma.rev;
      return mb.rev - ma.rev;
    });
    return list;
  }, [scopedProfessionals, metricsByProId.map, sortBy]);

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

  const handleCommissionChange = (pro: Professional, rawValue: string) => {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(0, Math.min(80, Math.round(parsed)));
    updateProfessional(pro.id, { commissionRate: clamped });
    showToast(
      isDe
        ? `Provision für ${pro.name} auf ${clamped}% aktualisiert`
        : `Commission rate for ${pro.name} updated to ${clamped}%`,
      'success'
    );
  };

  const liveSelectedPro = selectedPro
    ? data.professionals.find((p) => p.id === selectedPro.id) || null
    : null;

  const perfTone = (score: number) => {
    if (score >= 82) {
      return {
        text: 'text-[#087D57] dark:text-[#20D995]',
        bar: 'from-[#087D57] to-[#20D995] dark:from-[#20D995] dark:to-[#B7FF4A]',
        label: isDe ? 'Top-Leistung' : 'Top Performer',
      };
    }
    if (score >= 65) {
      return {
        text: 'text-[#9A6B0A] dark:text-[#FFB020]',
        bar: 'from-[#D99A18] to-[#FFB020]',
        label: isDe ? 'Stark' : 'Strong',
      };
    }
    return {
      text: 'text-[#718078] dark:text-[#9BAFA2]',
      bar: 'from-[#718078] to-[#9BAFA2]',
      label: isDe ? 'Aufbau' : 'Growing',
    };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={t.professionals.title}
        subtitle={`${scopedProfessionals.length} ${t.professionals.tabTeam} · ${scopedWorkstations.length} ${
          isDe ? 'Plätze' : 'workstations'
        }`}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center p-1 rounded-xl glass-subtle">
              <button
                onClick={() => setTab('team')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'team'
                    ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                {t.professionals.tabTeam}
              </button>
              <button
                onClick={() => setTab('attendance')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'attendance'
                    ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                {isDe ? 'Anwesenheit & Zeiten' : 'Attendance & Shifts'}
              </button>
              <button
                onClick={() => setTab('floor')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'floor'
                    ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                {t.professionals.tabFloor}
              </button>
            </div>
            {tab === 'floor' ? (
              <PrimaryButton onClick={() => openWsModal()}>
                <Plus className="w-4 h-4" />
                {t.professionals.addWorkstation}
              </PrimaryButton>
            ) : (
              isAdmin && (
                <PrimaryButton onClick={() => setAddProOpen(true)}>
                  <Plus className="w-4 h-4" />
                  {isDe ? 'Fachkraft anlegen' : 'Add Professional'}
                </PrimaryButton>
              )
            )}
          </div>
        }
      />

      {tab === 'attendance' ? (
        <AttendancePanel professionals={scopedProfessionals} />
      ) : tab === 'team' ? (
        <div className="space-y-5">
          {/* Admin Team Performance Summary Strip */}
          {isAdmin && (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              <GlassCard className="p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
                  <span>{isDe ? 'Team-Umsatz (30 T.)' : 'Team Revenue (30d)'}</span>
                  <Euro className="w-4 h-4 text-[#D99A18] dark:text-[#FFB020]" />
                </div>
                <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
                  {formatCurrency(metricsByProId.teamTotalRev, language)}
                </p>
                <p className="mt-1 text-[11px] text-[#087D57] dark:text-[#20D995]">
                  {metricsByProId.teamCompleted}{' '}
                  {isDe ? 'abgeschlossene Termine' : 'completed appointments'}
                </p>
              </GlassCard>

              <GlassCard className="p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
                  <span>{isDe ? 'Provisionen gesamt' : 'Total Commissions'}</span>
                  <Percent className="w-4 h-4 text-[#087D57] dark:text-[#20D995]" />
                </div>
                <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
                  {formatCurrency(metricsByProId.teamTotalCommissions, language)}
                </p>
                <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Ø Satz' : 'Avg. rate'}:{' '}
                  {fmtPercent(metricsByProId.avgCommissionRate)}
                </p>
              </GlassCard>

              <GlassCard className="p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
                  <span>{isDe ? 'Ø Team-Bewertung' : 'Avg. Team Rating'}</span>
                  <Star className="w-4 h-4 fill-[#D99A18] text-[#D99A18] dark:fill-[#FFB020] dark:text-[#FFB020]" />
                </div>
                <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
                  {fmtRating(metricsByProId.avgRating)}{' '}
                  <span className="text-sm font-normal text-[#718078] dark:text-[#9BAFA2]">
                    / {isDe ? '5,0' : '5.0'}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Kundenzufriedenheit' : 'Client satisfaction score'}
                </p>
              </GlassCard>

              <GlassCard className="p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
                  <span>{isDe ? 'Ø Leistung & Bon' : 'Avg. Performance'}</span>
                  <TrendingUp className="w-4 h-4 text-[#6A9D35] dark:text-[#B7FF4A]" />
                </div>
                <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
                  {metricsByProId.avgCompletionRate}%
                </p>
                <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Ø Bon' : 'Avg. ticket'}:{' '}
                  {formatCurrency(metricsByProId.avgTicket, language)}
                </p>
              </GlassCard>
            </div>
          )}

          {/* Admin Sort & View Controls */}
          {isAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#718078] dark:text-[#9BAFA2]">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  {isDe ? 'Sortieren nach:' : 'Sort by:'}
                </span>
                {(
                  [
                    ['revenue', isDe ? 'Umsatz' : 'Revenue'],
                    ['commission', isDe ? 'Provision' : 'Commission'],
                    ['rating', isDe ? 'Bewertung' : 'Rating'],
                    ['completed', isDe ? 'Termine' : 'Completed'],
                  ] as Array<[SortKey, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSortBy(key)}
                    className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer ${
                      sortBy === key
                        ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                        : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center p-1 rounded-xl glass-subtle">
                <button
                  type="button"
                  onClick={() => setTeamView('cards')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    teamView === 'cards'
                      ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Karten' : 'Cards'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTeamView('table')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    teamView === 'table'
                      ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Ranking' : 'Leaderboard'}</span>
                </button>
              </div>
            </div>
          )}

          {teamView === 'cards' || !isAdmin ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {sortedProfessionals.map((pro) => {
                const stColor = getProStatusColor(pro.status);
                const ws = data.workstations.find((w) => w.id === pro.assignedWorkstationId);
                const stats = metricsByProId.map.get(pro.id)!;
                const pTone = perfTone(stats.performanceScore);
                const isTop = isAdmin && metricsByProId.topProId === pro.id && stats.rev > 0;
                return (
                  <GlassCard
                    key={pro.id}
                    onClick={() => setSelectedPro(pro)}
                    className="p-5 flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        <Avatar
                          name={pro.name}
                          src={pro.avatar}
                          color={pro.avatarColor}
                          size="lg"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                              {pro.name}
                            </h3>
                            {isTop && (
                              <Award
                                className="w-4 h-4 shrink-0 text-[#D99A18] dark:text-[#FFB020]"
                                aria-label={isDe ? 'Umsatzstärkste Fachkraft' : 'Top revenue earner'}
                              />
                            )}
                          </div>
                          <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                            {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-xs">
                            <span className={`font-medium ${stColor.text}`}>
                              {t.status.pro[pro.status]}
                            </span>
                            <span aria-hidden="true" className="text-[#9BAFA2]">·</span>
                            <span className="inline-flex items-center gap-0.5 text-[#17251D] dark:text-[#F4F7F3] font-medium tabular-nums">
                              <Star className="w-3 h-3 fill-[#D99A18] text-[#D99A18] dark:fill-[#FFB020] dark:text-[#FFB020]" />
                              {fmtRating(pro.rating)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] line-clamp-1">
                        {pro.specializations.map((sp) => t.status.serviceCategory[sp]).join(' · ')}
                      </p>

                      {pro.customSkills && pro.customSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {pro.customSkills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/12 dark:text-[#20D995]"
                            >
                              {skill}
                            </span>
                          ))}
                          {pro.customSkills.length > 3 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium glass-subtle text-[#718078] dark:text-[#9BAFA2]">
                              +{pro.customSkills.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {isAdmin ? (
                      <div className="space-y-3 pt-3 border-t border-[#294438]/12 dark:border-white/8 text-xs">
                        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                          <div>
                            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                              {t.professionals.revenue30d}
                            </p>
                            <p className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                              {formatCurrency(stats.rev, language)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                              {isDe ? 'Provision' : 'Commission'} ({stats.commissionRate}%)
                            </p>
                            <p className="font-mono-num font-semibold text-[#087D57] dark:text-[#20D995]">
                              {formatCurrency(stats.commissionEarned, language)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                              {isDe ? 'Termine / Quote' : 'Done / Rate'}
                            </p>
                            <p className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                              {stats.completed} · {stats.completionRate}%
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                              {isDe ? 'Ø Bon' : 'Avg. Ticket'}
                            </p>
                            <p className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                              {formatCurrency(stats.avgTicket, language)}
                            </p>
                          </div>
                        </div>

                        {/* Performance Score & Revenue Share Bar */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className={`font-medium ${pTone.text}`}>
                              {isDe ? 'Leistung' : 'Performance'}: {stats.performanceScore}/100
                            </span>
                            <span className="font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                              {isDe
                                ? `${stats.revenueShare.toFixed(1).replace('.', ',')}% Anteil`
                                : `${stats.revenueShare.toFixed(1)}% share`}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#DFE8DF] dark:bg-[#17271F] overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${pTone.bar} transition-all duration-300`}
                              style={{ width: `${Math.max(8, stats.performanceScore)}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#718078] dark:text-[#9BAFA2] pt-1 gap-2">
                          <span className="inline-flex items-center gap-1 font-mono-num text-[#17251D] dark:text-[#F4F7F3] truncate">
                            <Wallet className="w-3 h-3 text-[#087D57] dark:text-[#20D995] shrink-0" />
                            {formatSalaryBadge(pro)}
                          </span>
                          <span className="text-[#D99A18] dark:text-[#FFB020] font-medium shrink-0">
                            {isDe ? 'Details →' : 'Details →'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#294438]/12 dark:border-white/8 text-xs">
                        <div>
                          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                            {t.professionals.experience}
                          </p>
                          <p className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                            {pro.yearsExperience} {t.professionals.years}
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
                    )}
                  </GlassCard>
                );
              })}
            </div>
          ) : (
            /* Admin Performance, Revenue, Commission & Rating Leaderboard Table */
            <GlassCard className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFE8DF] dark:border-[#294438] text-[11px] uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2]">
                      <th className="py-3.5 pl-5 pr-2 font-medium">#</th>
                      <th className="py-3.5 px-3 font-medium">
                        {isDe ? 'Fachkraft' : 'Professional'}
                      </th>
                      <th className="py-3.5 px-3 font-medium text-right">
                        {isDe ? 'Umsatz (30 T.)' : 'Revenue (30d)'}
                      </th>
                      <th className="py-3.5 px-3 font-medium text-right">
                        {isDe ? 'Anteil' : 'Share'}
                      </th>
                      <th className="py-3.5 px-3 font-medium text-right">
                        {isDe ? 'Provision' : 'Commission'}
                      </th>
                      <th className="py-3.5 px-3 font-medium text-right">
                        {isDe ? 'Termine' : 'Completed'}
                      </th>
                      <th className="py-3.5 px-3 font-medium text-right">
                        {isDe ? 'Ø Bon' : 'Avg. Ticket'}
                      </th>
                      <th className="py-3.5 px-3 font-medium text-right">
                        {isDe ? 'Bewertung' : 'Rating'}
                      </th>
                      <th className="py-3.5 pl-3 pr-5 font-medium min-w-[140px]">
                        {isDe ? 'Leistung' : 'Performance'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE8DF]/70 dark:divide-[#294438]/60">
                    {sortedProfessionals.map((pro, idx) => {
                      const stats = metricsByProId.map.get(pro.id)!;
                      const stColor = getProStatusColor(pro.status);
                      const pTone = perfTone(stats.performanceScore);
                      return (
                        <tr
                          key={pro.id}
                          onClick={() => setSelectedPro(pro)}
                          className="hover:bg-[#F4F7F1] dark:hover:bg-[#17271F]/60 transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 pl-5 pr-2 font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                            {idx + 1}
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              <Avatar
                                name={pro.name}
                                src={pro.avatar}
                                color={pro.avatarColor}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                                  {pro.name}
                                </p>
                                <p className={`text-[11px] ${stColor.text}`}>
                                  {t.status.pro[pro.status]} ·{' '}
                                  <span className="text-[#718078] dark:text-[#9BAFA2]">
                                    {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                                  </span>
                                  <span className="text-[#718078] dark:text-[#9BAFA2]">
                                    {' '}· {formatSalaryBadge(pro)}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                            {formatCurrency(stats.rev, language)}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                            {isDe
                              ? `${stats.revenueShare.toFixed(1).replace('.', ',')}%`
                              : `${stats.revenueShare.toFixed(1)}%`}
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <p className="font-mono-num font-semibold text-[#087D57] dark:text-[#20D995]">
                              {formatCurrency(stats.commissionEarned, language)}
                            </p>
                            <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                              {stats.commissionRate}%
                            </p>
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono-num text-[#17251D] dark:text-[#F4F7F3]">
                            {stats.completed} / {stats.total}
                            <span className="block text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                              {stats.completionRate}%
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono-num text-[#17251D] dark:text-[#F4F7F3]">
                            {formatCurrency(stats.avgTicket, language)}
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                              <Star className="w-3 h-3 fill-[#D99A18] text-[#D99A18] dark:fill-[#FFB020] dark:text-[#FFB020]" />
                              {fmtRating(pro.rating)}
                            </span>
                          </td>
                          <td className="py-3.5 pl-3 pr-5">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 rounded-full bg-[#DFE8DF] dark:bg-[#17271F] overflow-hidden">
                                <div
                                  className={`h-full rounded-full bg-gradient-to-r ${pTone.bar}`}
                                  style={{ width: `${Math.max(8, stats.performanceScore)}%` }}
                                />
                              </div>
                              <span className={`font-mono-num font-semibold w-7 text-right ${pTone.text}`}>
                                {stats.performanceScore}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}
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
            const items = scopedWorkstations.filter((w) => w.zone === zone);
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
                            className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] hover:underline cursor-pointer"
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
                              className="bg-white text-[#17251D] dark:bg-[#101B16] dark:text-[#F4F7F3]"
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
            ? isDe
              ? liveSelectedPro.jobTitleDe
              : liveSelectedPro.jobTitleEn
            : ''
        }
        widthClass="max-w-lg"
      >
        {liveSelectedPro && (() => {
          const stats = metricsByProId.map.get(liveSelectedPro.id)!;
          const pTone = perfTone(stats.performanceScore);
          const dayLabels = isDe ? DAY_LABELS_DE : DAY_LABELS_EN;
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
                  <p className="flex items-center gap-1.5 text-[#17251D] dark:text-[#F4F7F3] font-medium">
                    <Star className="w-3.5 h-3.5 fill-[#D99A18] text-[#D99A18] dark:fill-[#FFB020] dark:text-[#FFB020]" />
                    <span>
                      {fmtRating(liveSelectedPro.rating)} / {isDe ? '5,0' : '5.0'}
                    </span>
                    <span className="text-[#9BAFA2] font-normal">·</span>
                    <span className="text-[#718078] dark:text-[#9BAFA2] font-normal">
                      {liveSelectedPro.yearsExperience} {t.professionals.years}
                    </span>
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                {isDe ? liveSelectedPro.bioDe : liveSelectedPro.bioEn}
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
                        className={`px-2.5 py-2 rounded-xl text-xs font-medium transition-colors border cursor-pointer ${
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

              {/* Admin Performance, Revenue, Commission & Rating Panel */}
              {isAdmin && (
                <div className="p-4 rounded-[18px] glass-subtle space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                      {t.professionals.performance}
                    </p>
                    <span className={`text-[11px] font-semibold ${pTone.text}`}>
                      {pTone.label} · {stats.performanceScore}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {t.professionals.revenue30d}
                      </p>
                      <p className="font-mono-num text-xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                        {formatCurrency(stats.rev, language)}
                      </p>
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                        {isDe
                          ? `${stats.revenueShare.toFixed(1).replace('.', ',')}% vom Team-Umsatz`
                          : `${stats.revenueShare.toFixed(1)}% of team revenue`}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Provision verdient' : 'Commission Earned'}
                      </p>
                      <p className="font-mono-num text-xl font-semibold text-[#087D57] dark:text-[#20D995] mt-0.5">
                        {formatCurrency(stats.commissionEarned, language)}
                      </p>
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Satz' : 'Rate'}: {stats.commissionRate}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {t.professionals.completedCount}
                      </p>
                      <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                        {stats.completed}{' '}
                        <span className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                          / {stats.total} ({stats.completionRate}%)
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Ø Umsatz / Termin' : 'Avg. Ticket'}
                      </p>
                      <p className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                        {formatCurrency(stats.avgTicket, language)}
                      </p>
                    </div>
                  </div>

                  {/* Performance bar */}
                  <div>
                    <div className="h-2 w-full rounded-full bg-[#DFE8DF] dark:bg-[#101B16] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${pTone.bar}`}
                        style={{ width: `${Math.max(8, stats.performanceScore)}%` }}
                      />
                    </div>
                  </div>

                  {/* Editable Commission Rate */}
                  <div className="pt-3 border-t border-[#294438]/12 dark:border-white/8 flex items-center justify-between gap-3">
                    <label
                      htmlFor="pro-commission-rate"
                      className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2]"
                    >
                      {isDe ? 'Provisionssatz anpassen (%)' : 'Adjust Commission Rate (%)'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="pro-commission-rate"
                        type="number"
                        min={0}
                        max={80}
                        step={1}
                        value={stats.commissionRate}
                        onChange={(e) =>
                          handleCommissionChange(liveSelectedPro, e.target.value)
                        }
                        className="w-20 rounded-xl px-2.5 py-1.5 text-xs font-mono-num text-right bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                      />
                      <span className="text-xs text-[#718078] dark:text-[#9BAFA2]">%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Branch Assignment (Admin) */}
              {isAdmin && (
                <div>
                  <label
                    htmlFor="pro-branch-select"
                    className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-1.5 inline-flex items-center gap-1.5"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    {isDe ? 'Zugeordnete Filiale' : 'Assigned Branch'}
                  </label>
                  <select
                    id="pro-branch-select"
                    value={liveSelectedPro.branchId || data.branches[0]?.id || ''}
                    onChange={(e) => {
                      updateProfessional(liveSelectedPro.id, {
                        branchId: e.target.value,
                      });
                      showToast(
                        isDe
                          ? `Filiale für ${liveSelectedPro.name} aktualisiert`
                          : `Branch updated for ${liveSelectedPro.name}`,
                        'success'
                      );
                    }}
                    className={InputClass}
                  >
                    {data.branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {localizeBranchName(b.name, language)} — {localizeCity(b.city, language)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Salary & Compensation Editor (Admin) */}
              {isAdmin && (() => {
                const sType: SalaryType = liveSelectedPro.salaryType || 'monthly';
                const base = typeof liveSelectedPro.baseSalary === 'number' ? liveSelectedPro.baseSalary : 0;
                const bonus = typeof liveSelectedPro.bonus === 'number' ? liveSelectedPro.bonus : 0;
                const estMonthly = estimateMonthlyPayout(liveSelectedPro, stats.commissionEarned);
                const loggedHrs = getLoggedHours(liveSelectedPro.id);

                return (
                  <div className="p-4 rounded-[18px] glass-subtle space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />
                        {isDe ? 'Gehalt & Vergütung' : 'Salary & Compensation'}
                      </p>
                      <span className="text-[11px] font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                        {loggedHrs}h {isDe ? 'erfasst' : 'logged'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#718078] dark:text-[#9BAFA2] mb-1">
                          {isDe ? 'Vergütungsmodell' : 'Salary Model'}
                        </label>
                        <select
                          value={sType}
                          onChange={(e) => {
                            const nextType = e.target.value as SalaryType;
                            const nextBase =
                              nextType === 'commission_only'
                                ? 0
                                : nextType === 'hourly' && base > 200
                                ? 22
                                : nextType === 'monthly' && base < 200
                                ? 2800
                                : base;
                            updateProfessional(liveSelectedPro.id, {
                              salaryType: nextType,
                              baseSalary: nextBase,
                            });
                          }}
                          className="w-full rounded-xl px-2.5 py-1.5 text-xs bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                        >
                          <option value="monthly">{isDe ? 'Monatsgehalt' : 'Monthly'}</option>
                          <option value="hourly">{isDe ? 'Stundenlohn' : 'Hourly'}</option>
                          <option value="commission_only">
                            {isDe ? 'Nur Provision' : 'Commission Only'}
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#718078] dark:text-[#9BAFA2] mb-1">
                          {sType === 'hourly'
                            ? isDe
                              ? 'Stundensatz (€)'
                              : 'Hourly Rate (€)'
                            : isDe
                            ? 'Grundgehalt (€/M)'
                            : 'Base Salary (€/mo)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          disabled={sType === 'commission_only'}
                          value={sType === 'commission_only' ? 0 : base}
                          onChange={(e) =>
                            updateProfessional(liveSelectedPro.id, {
                              baseSalary: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded-xl px-2.5 py-1.5 text-xs font-mono-num bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3] disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#718078] dark:text-[#9BAFA2] mb-1">
                          {isDe ? 'Monatsbonus (€)' : 'Monthly Bonus (€)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={bonus}
                          onChange={(e) =>
                            updateProfessional(liveSelectedPro.id, {
                              bonus: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded-xl px-2.5 py-1.5 text-xs font-mono-num bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#718078] dark:text-[#9BAFA2] mb-1">
                          {isDe ? 'Provision (%)' : 'Commission (%)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={80}
                          value={stats.commissionRate}
                          onChange={(e) =>
                            handleCommissionChange(liveSelectedPro, e.target.value)
                          }
                          className="w-full rounded-xl px-2.5 py-1.5 text-xs font-mono-num bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                        />
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#294438]/12 dark:border-white/8 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-medium text-[#17251D] dark:text-[#F4F7F3]">
                          {isDe ? 'Geschätzte Monatsauszahlung' : 'Est. Monthly Payout'}
                        </p>
                        <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                          {sType === 'hourly'
                            ? isDe
                              ? '160 Std. + Provision + Bonus'
                              : '160h basis + commission + bonus'
                            : sType === 'monthly'
                            ? isDe
                              ? 'Grundgehalt + Provision + Bonus'
                              : 'Base + commission + bonus'
                            : isDe
                            ? 'Provision + Bonus'
                            : 'Commission + bonus'}
                        </p>
                      </div>
                      <span className="font-mono-num text-lg font-bold text-[#087D57] dark:text-[#20D995]">
                        {formatCurrency(estMonthly, language)}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Skills & Specializations Editor */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {isDe ? 'Fähigkeiten & Spezialisierungen' : 'Skills & Specializations'}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {ALL_SERVICE_CATEGORIES.map((cat) => {
                    const active = liveSelectedPro.specializations.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => {
                          if (!isAdmin) return;
                          const next = active
                            ? liveSelectedPro.specializations.filter((c) => c !== cat)
                            : [...liveSelectedPro.specializations, cat];
                          if (next.length === 0) return;
                          updateProfessional(liveSelectedPro.id, {
                            specializations: next,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                          isAdmin ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          active
                            ? 'bg-[#087D57] text-white border-transparent dark:bg-[#20D995] dark:text-[#080D0B]'
                            : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] border-[#DFE8DF] dark:border-[#294438]'
                        }`}
                      >
                        {t.status.serviceCategory[cat]}
                      </button>
                    );
                  })}
                </div>

                {/* Custom skill chips */}
                <div className="flex flex-wrap gap-1.5">
                  {(liveSelectedPro.customSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995]"
                    >
                      {skill}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            updateProfessional(liveSelectedPro.id, {
                              customSkills: (liveSelectedPro.customSkills || []).filter(
                                (s) => s !== skill
                              ),
                            })
                          }
                          className="hover:opacity-70 cursor-pointer"
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {isAdmin && (
                  <div className="flex gap-2">
                    <input
                      value={drawerSkillInput}
                      onChange={(e) => setDrawerSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const trimmed = drawerSkillInput.trim();
                          if (!trimmed) return;
                          const curr = liveSelectedPro.customSkills || [];
                          if (!curr.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
                            updateProfessional(liveSelectedPro.id, {
                              customSkills: [...curr, trimmed],
                            });
                          }
                          setDrawerSkillInput('');
                        }
                      }}
                      placeholder={
                        isDe
                          ? 'Skill hinzufügen (z. B. Balayage) …'
                          : 'Add skill (e.g. Balayage)…'
                      }
                      className={`${InputClass} py-2 text-xs`}
                    />
                    <SecondaryButton
                      type="button"
                      onClick={() => {
                        const trimmed = drawerSkillInput.trim();
                        if (!trimmed) return;
                        const curr = liveSelectedPro.customSkills || [];
                        if (!curr.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
                          updateProfessional(liveSelectedPro.id, {
                            customSkills: [...curr, trimmed],
                          });
                        }
                        setDrawerSkillInput('');
                      }}
                    >
                      {t.common.add}
                    </SecondaryButton>
                  </div>
                )}
              </div>

              {/* Editable Working Hours & Breaks */}
              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-2 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {t.professionals.workingHours} & {t.professionals.breaks}
                </p>
                <div className="divide-y divide-[#294438]/10 dark:divide-white/8 rounded-[14px] glass-subtle px-3">
                  {liveSelectedPro.workingHours.map((wh, i) => (
                    <div key={wh.day} className="py-2.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 font-medium text-[#17251D] dark:text-[#F4F7F3] cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!isAdmin && user?.professionalId !== liveSelectedPro.id}
                            checked={wh.active}
                            onChange={(e) => {
                              const next = liveSelectedPro.workingHours.map((x) =>
                                x.day === wh.day ? { ...x, active: e.target.checked } : x
                              );
                              updateProfessional(liveSelectedPro.id, { workingHours: next });
                            }}
                            className="accent-[#087D57]"
                          />
                          <span className="w-8">{dayLabels[i]}</span>
                        </label>
                        {!wh.active ? (
                          <span className="text-[#718078] dark:text-[#9BAFA2]">
                            {t.status.pro.off_duty}
                          </span>
                        ) : isAdmin || user?.professionalId === liveSelectedPro.id ? (
                          <div className="flex items-center gap-1 font-mono-num">
                            <input
                              type="time"
                              value={wh.start}
                              onChange={(e) => {
                                const next = liveSelectedPro.workingHours.map((x) =>
                                  x.day === wh.day ? { ...x, start: e.target.value } : x
                                );
                                updateProfessional(liveSelectedPro.id, { workingHours: next });
                              }}
                              className="rounded-lg px-1.5 py-1 text-[11px] bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                            />
                            <span className="text-[#718078]">–</span>
                            <input
                              type="time"
                              value={wh.end}
                              onChange={(e) => {
                                const next = liveSelectedPro.workingHours.map((x) =>
                                  x.day === wh.day ? { ...x, end: e.target.value } : x
                                );
                                updateProfessional(liveSelectedPro.id, { workingHours: next });
                              }}
                              className="rounded-lg px-1.5 py-1 text-[11px] bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                            />
                          </div>
                        ) : (
                          <span className="font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">
                            {wh.start}–{wh.end}
                          </span>
                        )}
                      </div>
                      {wh.active && (
                        <div className="flex items-center justify-end gap-1.5 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                          <span>{t.professionals.breaks}:</span>
                          {isAdmin || user?.professionalId === liveSelectedPro.id ? (
                            <div className="flex items-center gap-1 font-mono-num">
                              <input
                                type="time"
                                value={wh.breakStart}
                                onChange={(e) => {
                                  const next = liveSelectedPro.workingHours.map((x) =>
                                    x.day === wh.day
                                      ? { ...x, breakStart: e.target.value }
                                      : x
                                  );
                                  updateProfessional(liveSelectedPro.id, {
                                    workingHours: next,
                                  });
                                }}
                                className="rounded-lg px-1.5 py-0.5 text-[10px] bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                              />
                              <span>–</span>
                              <input
                                type="time"
                                value={wh.breakEnd}
                                onChange={(e) => {
                                  const next = liveSelectedPro.workingHours.map((x) =>
                                    x.day === wh.day
                                      ? { ...x, breakEnd: e.target.value }
                                      : x
                                  );
                                  updateProfessional(liveSelectedPro.id, {
                                    workingHours: next,
                                  });
                                }}
                                className="rounded-lg px-1.5 py-0.5 text-[10px] bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
                              />
                            </div>
                          ) : (
                            <span className="font-mono-num">
                              {wh.breakStart}–{wh.breakEnd}
                            </span>
                          )}
                        </div>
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
                        className="text-[#B4434B] dark:text-[#E06C75] hover:underline cursor-pointer"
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
                            {isDe ? srv?.nameDe : srv?.nameEn}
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

              {/* Delete Professional (Admin) */}
              {isAdmin && (
                <div className="pt-4 border-t border-[#294438]/12 dark:border-white/8 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setDeleteProTarget(liveSelectedPro)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {isDe ? 'Fachkraft entfernen' : 'Remove Professional'}
                  </button>
                </div>
              )}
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
              placeholder={isDe ? 'Atelier Stuhl 04' : 'Styling Chair 04'}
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
              {scopedProfessionals.map((p) => (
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
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:underline cursor-pointer"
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

      <AddProfessionalModal open={addProOpen} onClose={() => setAddProOpen(false)} />

      <ConfirmModal
        open={Boolean(deleteProTarget)}
        onClose={() => setDeleteProTarget(null)}
        onConfirm={() => {
          if (!deleteProTarget) return;
          deleteProfessional(deleteProTarget.id);
          if (selectedPro?.id === deleteProTarget.id) setSelectedPro(null);
          showToast(
            isDe
              ? `${deleteProTarget.name} wurde entfernt`
              : `${deleteProTarget.name} was removed`,
            'info'
          );
          setDeleteProTarget(null);
        }}
        title={isDe ? 'Fachkraft entfernen?' : 'Remove Professional?'}
        message={
          deleteProTarget
            ? isDe
              ? `Möchten Sie ${deleteProTarget.name} wirklich aus dem Team entfernen? Bestehende Buchungshistorie bleibt erhalten.`
              : `Are you sure you want to remove ${deleteProTarget.name} from the team? Historical booking records will remain intact.`
            : ''
        }
        confirmLabel={isDe ? 'Entfernen' : 'Remove'}
        cancelLabel={t.common.cancel}
        destructive
      />
    </div>
  );
};
