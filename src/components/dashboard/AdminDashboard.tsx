import React, { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Plus,
  UserPlus,
  Scissors,
  PackagePlus,
  Receipt,
  ArrowUpRight,
  ChevronRight,
  TrendingUp,
  Building2,
  MapPin,
  Clock,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { BookingStatus } from '../../types';
import { getPlanLabel } from '../../utils/branches';
import {
  addDaysISO,
  formatCurrency,
  formatDate,
  getTodayISO,
  localizeAddress,
  localizeBranchName,
  localizeCity,
  localizeWorkstationName,
} from '../../utils/format';
import {
  Avatar,
  GlassCard,
  SectionHeader,
  getBookingStatusStyle,
  getProStatusColor,
} from '../common/UI';

const CHART_COLORS = ['#20D995', '#FFB020', '#B7FF4A', '#4FD1C5', '#A78BFA', '#0F766E'];

export const AdminDashboard: React.FC = () => {
  const {
    data,
    language,
    t,
    theme,
    user,
    setActiveRoute,
    openNewBookingWithDefaults,
    setEditingAppointment,
    setQuickBookingOpen,
    selectedBranchId,
    setSelectedBranchId,
    activePlan,
    maxBranches,
  } = useSalon();

  const isDe = language === 'de';
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const today = getTodayISO();

  const activeBranch = useMemo(
    () =>
      selectedBranchId === 'all'
        ? null
        : data.branches.find((b) => b.id === selectedBranchId) || null,
    [data.branches, selectedBranchId]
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

  const scopedCustomerCount = useMemo(() => {
    if (selectedBranchId === 'all') return data.customers.length;
    return new Set(scopedAppointments.map((a) => a.customerId)).size;
  }, [data.customers.length, scopedAppointments, selectedBranchId]);

  const branchSummaries = useMemo(() => {
    const totalAllRevenue = data.payments
      .filter((p) => p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    return data.branches.map((branch) => {
      const bApts = data.appointments.filter((a) => a.branchId === branch.id);
      const bTodayApts = bApts.filter((a) => a.date === today && a.status !== 'cancelled');
      const bPays = data.payments.filter((p) => p.branchId === branch.id && p.type !== 'refund');
      const totalRevenue = bPays.reduce((s, p) => s + p.amount, 0);
      const todayRevenue = bPays.filter((p) => p.date === today).reduce((s, p) => s + p.amount, 0);
      const pendingPayments = bApts
        .filter(
          (a) =>
            a.status !== 'cancelled' &&
            a.status !== 'no_show' &&
            a.paymentStatus === 'pending' &&
            a.date <= today
        )
        .reduce((s, a) => s + Math.max(0, a.price - a.discount), 0);
      const bPros = data.professionals.filter((p) => p.branchId === branch.id);
      const bAvailablePros = bPros.filter((p) => p.status === 'available').length;
      const bChairs = data.workstations.filter((w) => w.branchId === branch.id).length;
      const sharePct =
        totalAllRevenue > 0 ? Math.round((totalRevenue / totalAllRevenue) * 100) : 0;
      return {
        branch,
        totalRevenue,
        todayRevenue,
        todayBookings: bTodayApts.length,
        totalBookings: bApts.filter((a) => a.status !== 'cancelled').length,
        pendingPayments,
        staffCount: bPros.length,
        availablePros: bAvailablePros,
        chairs: bChairs,
        sharePct,
      };
    });
  }, [data.branches, data.appointments, data.payments, data.professionals, data.workstations, today]);

  const metrics = useMemo(() => {
    const todayApts = scopedAppointments
      .filter((a) => a.date === today && a.status !== 'cancelled')
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const todayPayments = scopedPayments.filter(
      (p) => p.date === today && p.type !== 'refund'
    );
    const todayRevenue = todayPayments.reduce((s, p) => s + p.amount, 0);

    const upcoming = scopedAppointments.filter(
      (a) =>
        a.date > today &&
        (a.status === 'confirmed' || a.status === 'new_request')
    );

    const availablePros = scopedProfessionals.filter((p) => p.status === 'available').length;
    const pendingPayments = scopedAppointments
      .filter(
        (a) =>
          a.status !== 'cancelled' &&
          a.status !== 'no_show' &&
          a.paymentStatus === 'pending' &&
          a.date <= today
      )
      .reduce((s, a) => s + Math.max(0, a.price - a.discount), 0);

    // Month vs prev month revenue comparison
    const last15 = scopedPayments
      .filter((p) => p.date >= addDaysISO(today, -14) && p.date <= today && p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const prev15 = scopedPayments
      .filter(
        (p) =>
          p.date >= addDaysISO(today, -29) &&
          p.date <= addDaysISO(today, -15) &&
          p.type !== 'refund'
      )
      .reduce((s, p) => s + p.amount, 0);
    const growthPct = prev15 > 0 ? Math.round(((last15 - prev15) / prev15) * 100) : 12;

    return {
      todayApts,
      todayRevenue,
      upcomingCount: upcoming.length,
      availablePros,
      totalCustomers: scopedCustomerCount,
      pendingPayments,
      growthPct,
      last15,
      prev15,
    };
  }, [scopedAppointments, scopedPayments, scopedProfessionals, scopedCustomerCount, today]);

  const revenueSeries = useMemo(() => {
    if (period === 'daily') {
      return Array.from({ length: 14 }, (_, idx) => {
        const d = addDaysISO(today, idx - 13);
        const prevD = addDaysISO(d, -14);
        const current = scopedPayments
          .filter((p) => p.date === d && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        const previous = scopedPayments
          .filter((p) => p.date === prevD && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        return {
          label: formatDate(d, language, 'short'),
          current,
          previous,
        };
      });
    }
    if (period === 'weekly') {
      return Array.from({ length: 6 }, (_, wIdx) => {
        const endOffset = -(5 - wIdx) * 7;
        const start = addDaysISO(today, endOffset - 6);
        const end = addDaysISO(today, endOffset);
        const current = scopedPayments
          .filter((p) => p.date >= start && p.date <= end && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        return {
          label: `${language === 'de' ? 'KW' : 'W'}${wIdx + 1}`,
          current,
          previous: Math.round(current * (0.86 + (wIdx % 3) * 0.05)),
        };
      });
    }
    const scale =
      selectedBranchId === 'all'
        ? 1
        : Math.max(0.18, scopedProfessionals.length / Math.max(1, data.professionals.length));
    const baseMonth = [14200, 15800, 17150, 16400, 18950].map((v) => Math.round(v * scale));
    const currentTotal = scopedPayments
      .filter((p) => p.date >= addDaysISO(today, -30) && p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const monthsDe = ['Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const monthsEn = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return (language === 'de' ? monthsDe : monthsEn).map((m, idx) => ({
      label: m,
      current: idx === 5 ? Math.max(currentTotal, Math.round(19800 * scale)) : baseMonth[idx],
      previous: idx === 0 ? Math.round(13100 * scale) : Math.round(baseMonth[Math.max(0, idx - 1)] * 0.94),
    }));
  }, [scopedPayments, scopedProfessionals.length, data.professionals.length, selectedBranchId, period, today, language]);

  const serviceDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    scopedAppointments
      .filter((a) => a.status !== 'cancelled')
      .forEach((a) => {
        a.serviceIds.forEach((sid) => {
          const srv = data.services.find((s) => s.id === sid);
          if (srv) {
            const label = t.status.serviceCategory[srv.category];
            counts.set(label, (counts.get(label) || 0) + 1);
          }
        });
      });
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [scopedAppointments, data.services, t]);

  const proPerformance = useMemo(() => {
    return scopedProfessionals
      .map((pro) => {
        const rev = scopedPayments
          .filter((p) => p.professionalId === pro.id && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        const count = scopedAppointments.filter(
          (a) => a.professionalId === pro.id && a.status !== 'cancelled'
        ).length;
        return {
          name: pro.name.split(' ')[0],
          fullName: pro.name,
          revenue: rev,
          count,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [scopedProfessionals, scopedPayments, scopedAppointments]);

  const statusBreakdown = useMemo(() => {
    const keys: BookingStatus[] = [
      'new_request',
      'confirmed',
      'checked_in',
      'in_progress',
      'completed',
      'cancelled',
    ];
    return keys
      .map((status) => ({
        status,
        label: t.status.booking[status],
        value: scopedAppointments.filter((a) => a.status === status).length,
        color: getBookingStatusStyle(status).hex,
      }))
      .filter((x) => x.value > 0);
  }, [scopedAppointments, t]);

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12
      ? t.dashboard.greetingMorning
      : greetingHour < 18
      ? t.dashboard.greetingAfternoon
      : t.dashboard.greetingEvening;

  const axisColor = theme === 'dark' ? '#9BAFA2' : '#718078';
  const gridColor = theme === 'dark' ? 'rgba(41,68,56,0.45)' : 'rgba(23,37,29,0.09)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#101B16' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#294438' : '#DFE8DF',
    borderRadius: '12px',
    fontSize: '12px',
    color: theme === 'dark' ? '#F4F7F3' : '#17251D',
  };

  const kpis = [
    {
      label: t.dashboard.todayRevenue,
      value: formatCurrency(metrics.todayRevenue, language),
      meta: `${metrics.growthPct >= 0 ? '+' : ''}${metrics.growthPct}% ${t.dashboard.vsPrevMonth}`,
      accent: 'text-[#4D7A22] dark:text-[#B7FF4A]',
    },
    {
      label: t.dashboard.todayAppointments,
      value: String(metrics.todayApts.length),
      meta: `${metrics.todayApts.filter((a) => a.status === 'completed').length} ${t.status.booking.completed}`,
      accent: 'text-[#087D57] dark:text-[#20D995]',
    },
    {
      label: t.dashboard.upcomingBookings,
      value: String(metrics.upcomingCount),
      meta: formatDate(addDaysISO(today, 1), language, 'short') + ' – ' + formatDate(addDaysISO(today, 10), language, 'short'),
      accent: 'text-[#718078] dark:text-[#9BAFA2]',
    },
    {
      label: t.dashboard.availablePros,
      value: `${metrics.availablePros} / ${scopedProfessionals.length}`,
      meta: t.status.pro.available,
      accent: 'text-[#4D7A22] dark:text-[#B7FF4A]',
    },
    {
      label: t.dashboard.totalCustomers,
      value: String(metrics.totalCustomers),
      meta: `${data.services.length} ${t.nav.services}`,
      accent: 'text-[#718078] dark:text-[#9BAFA2]',
    },
    {
      label: t.dashboard.pendingPayments,
      value: formatCurrency(metrics.pendingPayments, language),
      meta: t.status.payment.pending,
      accent: 'text-[#9A6B0A] dark:text-[#FFB020]',
    },
  ];

  const quickActions = [
    {
      label: t.dashboard.newBooking,
      icon: Plus,
      onClick: () => openNewBookingWithDefaults({ date: today }),
    },
    {
      label: t.dashboard.addCustomer,
      icon: UserPlus,
      onClick: () => setActiveRoute('customers'),
    },
    {
      label: t.dashboard.addService,
      icon: Scissors,
      onClick: () => setActiveRoute('services'),
    },
    {
      label: t.dashboard.addInventory,
      icon: PackagePlus,
      onClick: () => setActiveRoute('inventory'),
    },
    {
      label: t.dashboard.recordExpense,
      icon: Receipt,
      onClick: () => setActiveRoute('cashflow'),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={`${greeting}, ${user?.name.split(' ')[0]}`}
        subtitle={`${formatDate(today, language, 'long')} · ${t.dashboard.subtitleAdmin}`}
        actions={
          <div className="flex items-center flex-wrap gap-2">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  onClick={qa.onClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Icon className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020]" />
                  {qa.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Single-Branch Context Strip OR Multi-Branch Consolidated Overview */}
      {activeBranch ? (
        <GlassCard className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: activeBranch.accentColor || '#087D57' }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {localizeBranchName(activeBranch.name, language)}
                </p>
                {activeBranch.isMain && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#087D57]/10 text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995]">
                    {isDe ? 'Hauptfiliale' : 'Main Branch'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {localizeAddress(activeBranch.address, language)}, {localizeCity(activeBranch.city, language)}
                </span>
                <span className="inline-flex items-center gap-1 font-mono-num">
                  <Clock className="w-3 h-3" />
                  {activeBranch.openingTime}–{activeBranch.closingTime}
                </span>
                {activeBranch.managerName && <span>{activeBranch.managerName}</span>}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedBranchId('all')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
          >
            <X className="w-3.5 h-3.5" />
            {isDe ? 'Alle Filialen anzeigen' : 'Show All Branches'}
          </button>
        </GlassCard>
      ) : null}

      {/* 6 Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <GlassCard key={kpi.label} className="p-4 flex flex-col justify-between min-h-[108px]">
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">{kpi.label}</p>
            <p className="font-mono-num text-[24px] font-medium tracking-tight text-[#17251D] dark:text-[#F4F7F3] mt-2 leading-none">
              {kpi.value}
            </p>
            <p className={`text-[11px] mt-2 truncate ${kpi.accent}`}>{kpi.meta}</p>
          </GlassCard>
        ))}
      </div>

      {/* Consolidated Multi-Branch Overview (shown when All Branches selected) */}
      {selectedBranchId === 'all' && data.branches.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-8 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#087D57] dark:text-[#FFB020]" />
                  {isDe ? 'Filialübersicht' : 'All Branches Overview'}
                </h2>
                <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5">
                  {isDe
                    ? `${data.branches.length} von ${maxBranches} Filialen aktiv (${getPlanLabel(activePlan)}) · Klick filtert das gesamte CRM`
                    : `${data.branches.length} of ${maxBranches} branches active (${getPlanLabel(activePlan)}) · Click a branch to drill in`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoute('settings')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline cursor-pointer self-start sm:self-center"
              >
                {isDe ? 'Filialen verwalten' : 'Manage Branches'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {branchSummaries.map((item) => (
                <button
                  key={item.branch.id}
                  type="button"
                  onClick={() => setSelectedBranchId(item.branch.id)}
                  className="p-4 rounded-[16px] glass-subtle hover:border-[#D99A18]/50 dark:hover:border-[#FFB020]/50 transition-[border-color,box-shadow] text-left flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.branch.accentColor || '#087D57' }}
                        />
                        <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                          {localizeBranchName(item.branch.name, language)}
                        </p>
                      </div>
                      <span className="font-mono-num text-[11px] font-medium text-[#087D57] dark:text-[#20D995] shrink-0">
                        {item.sharePct}%
                      </span>
                    </div>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate mt-1">
                      {localizeAddress(item.branch.address, language)}
                      {item.branch.managerName ? ` · ${item.branch.managerName}` : ''}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono-num text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                        {formatCurrency(item.totalRevenue, language)}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#4D7A22] dark:text-[#B7FF4A]">
                        {isDe ? 'Heute' : 'Today'}: {formatCurrency(item.todayRevenue, language)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#DFE8DF] dark:bg-white/10 overflow-hidden mt-2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(item.sharePct, 4)}%`,
                          backgroundColor: item.branch.accentColor || '#087D57',
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#718078] dark:text-[#9BAFA2] pt-2 border-t border-[#294438]/10 dark:border-white/8">
                    <span className="font-mono-num">
                      {item.todayBookings} {isDe ? 'Termine heute' : 'today'}
                    </span>
                    <span className="font-mono-num">
                      {item.availablePros}/{item.staffCount} {isDe ? 'frei' : 'free'} · {item.chairs}{' '}
                      {isDe ? 'Plätze' : 'chairs'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-4 p-5 sm:p-6 flex flex-col">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
              {isDe ? 'Umsatz nach Filiale' : 'Revenue by Branch'}
            </h2>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
              {isDe ? 'Gesamtumsatz im Vergleich' : 'Total revenue comparison'}
            </p>
            <div className="flex-1 min-h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={branchSummaries.map((b) => {
                    const label = localizeBranchName(b.branch.name, language);
                    return {
                      name: label.length > 14 ? `${label.slice(0, 13)}…` : label,
                      revenue: b.totalRevenue,
                      color: b.branch.accentColor || '#087D57',
                    };
                  })}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: axisColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `€${v}`}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={96}
                    tick={{ fill: axisColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: unknown) => [formatCurrency(Number(v), language), t.cashflow.totalRevenue]}
                  />
                  <Bar dataKey="revenue" radius={[0, 8, 8, 0]} barSize={22}>
                    {branchSummaries.map((entry) => (
                      <Cell key={entry.branch.id} fill={entry.branch.accentColor || '#087D57'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Revenue Area Chart */}
        <GlassCard className="xl:col-span-8 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {t.dashboard.revenueChartTitle}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5 tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#4D7A22] dark:text-[#B7FF4A] font-medium">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {metrics.growthPct >= 0 ? '+' : ''}
                  {metrics.growthPct}%
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatCurrency(metrics.last15, language)} vs{' '}
                  {formatCurrency(metrics.prev15, language)}
                </span>
              </div>
            </div>
            <div className="flex items-center p-1 rounded-xl glass-subtle self-start">
              {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    period === p
                      ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2]'
                  }`}
                >
                  {t.dashboard[p]}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#20D995" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#20D995" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="prevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D99A18" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#D99A18" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `€${v}`}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, name: unknown) => [
                    formatCurrency(Number(value), language),
                    name === 'current' ? t.dashboard.currentPeriod : t.dashboard.previousPeriod,
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="previous"
                  stroke="#D99A18"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="url(#prevGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  stroke="#087D57"
                  strokeWidth={2.2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Service Distribution Donut */}
        <GlassCard className="xl:col-span-4 p-5 sm:p-6 flex flex-col">
          <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-3">
            {t.dashboard.appointmentsByService}
          </h2>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={serviceDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="none"
                >
                  {serviceDistribution.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {serviceDistribution.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="text-[#4A5A51] dark:text-[#9BAFA2] truncate">{item.name}</span>
                </div>
                <span className="font-mono-num text-[#17251D] dark:text-[#F4F7F3] font-medium">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Secondary Analytics Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Professional Performance */}
        <GlassCard className="xl:col-span-7 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {t.dashboard.proPerformance}
            </h2>
            <button
              onClick={() => setActiveRoute('professionals')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline"
            >
              {t.common.viewDetails}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={proPerformance}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `€${v}`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={76}
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: unknown) => [formatCurrency(Number(v), language), t.cashflow.totalRevenue]}
                />
                <Bar dataKey="revenue" fill="#D99A18" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Booking Status Breakdown */}
        <GlassCard className="xl:col-span-5 p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-4">
            {t.dashboard.bookingBreakdown}
          </h2>
          <div className="space-y-3.5 mt-2">
            {statusBreakdown.map((item) => {
              const total = Math.max(1, scopedAppointments.length);
              const pct = Math.round((item.value / total) * 100);
              return (
                <div key={item.status}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                      {item.label}
                    </span>
                    <span className="font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                      {item.value} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#DFE8DF] dark:bg-white/8 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(pct, 3)}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Bottom Row: Today's Activity & Team Availability */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <GlassCard className="xl:col-span-7 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {t.dashboard.todayActivity}
            </h2>
            <button
              onClick={() => setActiveRoute('calendar')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline"
            >
              {t.nav.calendar}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#294438]/10 dark:divide-white/8">
            {metrics.todayApts.slice(0, 7).map((apt) => {
              const cust = data.customers.find((c) => c.id === apt.customerId);
              const pro = data.professionals.find((p) => p.id === apt.professionalId);
              const srv = data.services.find((s) => s.id === apt.serviceIds[0]);
              const st = getBookingStatusStyle(apt.status);
              return (
                <button
                  key={apt.id}
                  onClick={() => {
                    setEditingAppointment(apt);
                    setQuickBookingOpen(true);
                  }}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.03] px-2 -mx-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-num text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] w-11 shrink-0">
                      {apt.startTime}
                    </span>
                    <Avatar
                      name={cust?.name || 'Guest'}
                      color={cust?.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3] truncate">
                        {cust?.name}
                      </p>
                      <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                        {language === 'de' ? srv?.nameDe : srv?.nameEn} · {pro?.name.split(' ')[0]}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-medium ${st.text}`}>
                      {t.status.booking[apt.status]}
                    </p>
                    <p className="font-mono-num text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {formatCurrency(Math.max(0, apt.price - apt.discount), language)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="xl:col-span-5 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {t.dashboard.teamAvailability}
            </h2>
            <button
              onClick={() => setActiveRoute('professionals')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline"
            >
              {t.nav.professionals}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scopedProfessionals.map((pro) => {
              const sc = getProStatusColor(pro.status);
              const seat = scopedWorkstations.find((w) => w.id === pro.assignedWorkstationId);
              return (
                <div
                  key={pro.id}
                  onClick={() => setActiveRoute('professionals')}
                  className="p-3 rounded-[14px] glass-subtle hover:border-[#D99A18]/40 transition-colors cursor-pointer flex items-center gap-3 min-w-0"
                >
                  <Avatar
                    name={pro.name}
                    src={pro.avatar}
                    color={pro.avatarColor}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                      {pro.name}
                    </p>
                    <p className={`text-[11px] font-medium truncate ${sc.text}`}>
                      {t.status.pro[pro.status]}
                    </p>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                      {seat ? localizeWorkstationName(seat.name, language) : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
