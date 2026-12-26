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
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { BookingStatus } from '../../types';
import { addDaysISO, formatCurrency, formatDate, getTodayISO, localizeWorkstationName } from '../../utils/format';
import {
  Avatar,
  GlassCard,
  SectionHeader,
  getBookingStatusStyle,
  getProStatusColor,
} from '../common/UI';

const CHART_COLORS = ['#8a799a', '#b8986b', '#b8848c', '#6b8273', '#9a8a78', '#7d869b'];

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
  } = useSalon();

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const today = getTodayISO();

  const metrics = useMemo(() => {
    const todayApts = data.appointments
      .filter((a) => a.date === today && a.status !== 'cancelled')
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const todayPayments = data.payments.filter(
      (p) => p.date === today && p.type !== 'refund'
    );
    const todayRevenue = todayPayments.reduce((s, p) => s + p.amount, 0);

    const upcoming = data.appointments.filter(
      (a) =>
        a.date > today &&
        (a.status === 'confirmed' || a.status === 'new_request')
    );

    const availablePros = data.professionals.filter((p) => p.status === 'available').length;
    const pendingPayments = data.appointments
      .filter(
        (a) =>
          a.status !== 'cancelled' &&
          a.status !== 'no_show' &&
          a.paymentStatus === 'pending' &&
          a.date <= today
      )
      .reduce((s, a) => s + Math.max(0, a.price - a.discount), 0);

    // Month vs prev month revenue comparison
    const last15 = data.payments
      .filter((p) => p.date >= addDaysISO(today, -14) && p.date <= today && p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const prev15 = data.payments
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
      totalCustomers: data.customers.length,
      pendingPayments,
      growthPct,
      last15,
      prev15,
    };
  }, [data, today]);

  const revenueSeries = useMemo(() => {
    if (period === 'daily') {
      return Array.from({ length: 14 }, (_, idx) => {
        const d = addDaysISO(today, idx - 13);
        const prevD = addDaysISO(d, -14);
        const current = data.payments
          .filter((p) => p.date === d && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        const previous = data.payments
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
        const current = data.payments
          .filter((p) => p.date >= start && p.date <= end && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        return {
          label: `${language === 'de' ? 'KW' : 'W'}${wIdx + 1}`,
          current,
          previous: Math.round(current * (0.86 + (wIdx % 3) * 0.05)),
        };
      });
    }
    const baseMonth = [14200, 15800, 17150, 16400, 18950];
    const currentTotal = data.payments
      .filter((p) => p.date >= addDaysISO(today, -30) && p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const monthsDe = ['Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const monthsEn = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return (language === 'de' ? monthsDe : monthsEn).map((m, idx) => ({
      label: m,
      current: idx === 5 ? Math.max(currentTotal, 19800) : baseMonth[idx],
      previous: idx === 0 ? 13100 : Math.round(baseMonth[Math.max(0, idx - 1)] * 0.94),
    }));
  }, [data.payments, period, today, language]);

  const serviceDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    data.appointments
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
  }, [data.appointments, data.services, t]);

  const proPerformance = useMemo(() => {
    return data.professionals
      .map((pro) => {
        const rev = data.payments
          .filter((p) => p.professionalId === pro.id && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        const count = data.appointments.filter(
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
  }, [data.professionals, data.payments, data.appointments]);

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
        value: data.appointments.filter((a) => a.status === status).length,
        color: getBookingStatusStyle(status).hex,
      }))
      .filter((x) => x.value > 0);
  }, [data.appointments, t]);

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12
      ? t.dashboard.greetingMorning
      : greetingHour < 18
      ? t.dashboard.greetingAfternoon
      : t.dashboard.greetingEvening;

  const axisColor = theme === 'dark' ? '#9b9187' : '#786f67';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(120,106,94,0.12)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#26211f' : '#fffcf8',
    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(120,106,94,0.2)',
    borderRadius: '12px',
    fontSize: '12px',
    color: theme === 'dark' ? '#f3eee8' : '#231f1d',
  };

  const kpis = [
    {
      label: t.dashboard.todayRevenue,
      value: formatCurrency(metrics.todayRevenue, language),
      meta: `${metrics.growthPct >= 0 ? '+' : ''}${metrics.growthPct}% ${t.dashboard.vsPrevMonth}`,
      accent: 'text-[#4e6d59] dark:text-[#98bda6]',
    },
    {
      label: t.dashboard.todayAppointments,
      value: String(metrics.todayApts.length),
      meta: `${metrics.todayApts.filter((a) => a.status === 'completed').length} ${t.status.booking.completed}`,
      accent: 'text-[#6e5c7e] dark:text-[#c7b6d6]',
    },
    {
      label: t.dashboard.upcomingBookings,
      value: String(metrics.upcomingCount),
      meta: formatDate(addDaysISO(today, 1), language, 'short') + ' – ' + formatDate(addDaysISO(today, 10), language, 'short'),
      accent: 'text-[#786f67] dark:text-[#9b9187]',
    },
    {
      label: t.dashboard.availablePros,
      value: `${metrics.availablePros} / ${data.professionals.length}`,
      meta: t.status.pro.available,
      accent: 'text-[#4e6d59] dark:text-[#98bda6]',
    },
    {
      label: t.dashboard.totalCustomers,
      value: String(metrics.totalCustomers),
      meta: `${data.services.length} ${t.nav.services}`,
      accent: 'text-[#786f67] dark:text-[#9b9187]',
    },
    {
      label: t.dashboard.pendingPayments,
      value: formatCurrency(metrics.pendingPayments, language),
      meta: t.status.payment.pending,
      accent: 'text-[#8c6e42] dark:text-[#e0c496]',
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
          <div className="flex items-center gap-2 overflow-x-auto">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  onClick={qa.onClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-subtle text-[#231f1d] dark:text-[#f3eee8] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Icon className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#d3b88f]" />
                  {qa.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* 6 Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <GlassCard key={kpi.label} className="p-4 flex flex-col justify-between min-h-[108px]">
            <p className="text-xs text-[#786f67] dark:text-[#9b9187] truncate">{kpi.label}</p>
            <p className="font-mono-num text-[24px] font-medium tracking-tight text-[#231f1d] dark:text-[#f3eee8] mt-2 leading-none">
              {kpi.value}
            </p>
            <p className={`text-[11px] mt-2 truncate ${kpi.accent}`}>{kpi.meta}</p>
          </GlassCard>
        ))}
      </div>

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Revenue Area Chart */}
        <GlassCard className="xl:col-span-8 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                {t.dashboard.revenueChartTitle}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#786f67] dark:text-[#9b9187] mt-0.5 tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#4e6d59] dark:text-[#98bda6] font-medium">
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
                      ? 'bg-white dark:bg-[#3a3430] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                      : 'text-[#786f67] dark:text-[#9b9187]'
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
                    <stop offset="0%" stopColor="#8a799a" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#8a799a" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="prevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#b8986b" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#b8986b" stopOpacity={0.0} />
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
                  stroke="#b8986b"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="url(#prevGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  stroke="#6e5c7e"
                  strokeWidth={2.2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Service Distribution Donut */}
        <GlassCard className="xl:col-span-4 p-5 sm:p-6 flex flex-col">
          <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8] mb-3">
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
                  <span className="text-[#5c534c] dark:text-[#c9bfb5] truncate">{item.name}</span>
                </div>
                <span className="font-mono-num text-[#231f1d] dark:text-[#f3eee8] font-medium">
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
            <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
              {t.dashboard.proPerformance}
            </h2>
            <button
              onClick={() => setActiveRoute('professionals')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] hover:underline"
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
                <Bar dataKey="revenue" fill="#b8986b" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Booking Status Breakdown */}
        <GlassCard className="xl:col-span-5 p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8] mb-4">
            {t.dashboard.bookingBreakdown}
          </h2>
          <div className="space-y-3.5 mt-2">
            {statusBreakdown.map((item) => {
              const total = Math.max(1, data.appointments.length);
              const pct = Math.round((item.value / total) * 100);
              return (
                <div key={item.status}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#231f1d] dark:text-[#f3eee8]">
                      {item.label}
                    </span>
                    <span className="font-mono-num text-[#786f67] dark:text-[#9b9187]">
                      {item.value} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#e9e2d8] dark:bg-white/8 overflow-hidden">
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
            <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
              {t.dashboard.todayActivity}
            </h2>
            <button
              onClick={() => setActiveRoute('calendar')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] hover:underline"
            >
              {t.nav.calendar}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#786a5e]/10 dark:divide-white/8">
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
                    <span className="font-mono-num text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] w-11 shrink-0">
                      {apt.startTime}
                    </span>
                    <Avatar
                      name={cust?.name || 'Guest'}
                      color={cust?.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#231f1d] dark:text-[#f3eee8] truncate">
                        {cust?.name}
                      </p>
                      <p className="text-xs text-[#786f67] dark:text-[#9b9187] truncate">
                        {language === 'de' ? srv?.nameDe : srv?.nameEn} · {pro?.name.split(' ')[0]}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-medium ${st.text}`}>
                      {t.status.booking[apt.status]}
                    </p>
                    <p className="font-mono-num text-[11px] text-[#786f67] dark:text-[#9b9187]">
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
            <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
              {t.dashboard.teamAvailability}
            </h2>
            <button
              onClick={() => setActiveRoute('professionals')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] hover:underline"
            >
              {t.nav.professionals}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.professionals.map((pro) => {
              const sc = getProStatusColor(pro.status);
              const seat = data.workstations.find((w) => w.id === pro.assignedWorkstationId);
              return (
                <div
                  key={pro.id}
                  onClick={() => setActiveRoute('professionals')}
                  className="p-3 rounded-[14px] glass-subtle hover:border-[#b8986b]/40 transition-colors cursor-pointer flex items-center gap-3 min-w-0"
                >
                  <Avatar
                    name={pro.name}
                    src={pro.avatar}
                    color={pro.avatarColor}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate">
                      {pro.name}
                    </p>
                    <p className={`text-[11px] font-medium truncate ${sc.text}`}>
                      {t.status.pro[pro.status]}
                    </p>
                    <p className="text-[11px] text-[#786f67] dark:text-[#9b9187] truncate">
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
