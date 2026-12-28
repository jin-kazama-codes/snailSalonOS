import React, { useMemo, useState } from 'react';
import {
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
import { Plus, Trash2, Download } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { ComplianceExportsPanel } from './ComplianceExportsPanel';
import { ExpenseCategory, PaymentMethod } from '../../types';
import {
  addDaysISO,
  downloadCSV,
  formatCurrency,
  formatDate,
  getTodayISO,
} from '../../utils/format';
import {
  EmptyState,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
} from '../common/UI';

const COLORS = ['#20D995', '#FFB020', '#B7FF4A', '#4FD1C5', '#A78BFA', '#0F766E', '#D99A18'];

export const CashflowModule: React.FC = () => {
  const {
    data,
    language,
    t,
    theme,
    addPayment,
    addExpense,
    deleteExpense,
    selectedBranchId,
  } = useSalon();
  const today = getTodayISO();

  const scopedPayments = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.payments
        : data.payments.filter((p) => p.branchId === selectedBranchId),
    [data.payments, selectedBranchId]
  );
  const scopedExpenses = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.expenses
        : data.expenses.filter((e) => e.branchId === selectedBranchId),
    [data.expenses, selectedBranchId]
  );
  const scopedAppointments = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.appointments
        : data.appointments.filter((a) => a.branchId === selectedBranchId),
    [data.appointments, selectedBranchId]
  );
  const scopedProfessionals = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.professionals
        : data.professionals.filter((p) => p.branchId === selectedBranchId),
    [data.professionals, selectedBranchId]
  );

  const [tab, setTab] = useState<'overview' | 'register' | 'payments' | 'expenses' | 'compliance'>('overview');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [modalType, setModalType] = useState<'income' | 'expense' | 'refund' | null>(null);

  const [entryForm, setEntryForm] = useState({
    title: '',
    amount: 0,
    category: 'supplies' as ExpenseCategory,
    method: 'card' as PaymentMethod,
    vendor: '',
    date: today,
  });

  const totals = useMemo(() => {
    const rev = scopedPayments
      .filter((p) => p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const refunds = scopedPayments
      .filter((p) => p.type === 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const exp = scopedExpenses.reduce((s, e) => s + e.amount, 0);
    const pending = scopedAppointments
      .filter(
        (a) =>
          a.status !== 'cancelled' &&
          a.status !== 'no_show' &&
          a.paymentStatus === 'pending' &&
          a.date <= today
      )
      .reduce((s, a) => s + Math.max(0, a.price - a.discount), 0);
    return {
      revenue: rev - refunds,
      expenses: exp,
      net: rev - refunds - exp,
      pending,
      refunds,
    };
  }, [scopedPayments, scopedExpenses, scopedAppointments, today]);

  const registerToday = useMemo(() => {
    const list = scopedPayments.filter((p) => p.date === today);
    const sumBy = (m: PaymentMethod) =>
      list
        .filter((p) => p.method === m && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
    return {
      cash: sumBy('cash'),
      card: sumBy('card'),
      bank_transfer: sumBy('bank_transfer'),
      other: sumBy('other'),
      refunds: list.filter((p) => p.type === 'refund').reduce((s, p) => s + p.amount, 0),
      discounts: list.reduce((s, p) => s + p.discount, 0),
      count: list.length,
    };
  }, [scopedPayments, today]);

  const profitSeries = useMemo(() => {
    return Array.from({ length: 10 }, (_, idx) => {
      const start = addDaysISO(today, -(9 - idx) * 3 - 2);
      const end = addDaysISO(today, -(9 - idx) * 3);
      const rev = scopedPayments
        .filter((p) => p.date >= start && p.date <= end && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const exp = scopedExpenses
        .filter((e) => e.date >= start && e.date <= end)
        .reduce((s, e) => s + e.amount, 0);
      return {
        label: formatDate(end, language, 'short'),
        revenue: rev,
        expenses: exp,
      };
    });
  }, [scopedPayments, scopedExpenses, today, language]);

  const expenseBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    scopedExpenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    });
    return Array.from(map.entries())
      .map(([cat, value]) => ({ name: t.status.expenseCategory[cat], value }))
      .sort((a, b) => b.value - a.value);
  }, [scopedExpenses, t]);

  const revByPro = useMemo(() => {
    return scopedProfessionals
      .map((p) => ({
        name: p.name.split(' ')[0],
        value: scopedPayments
          .filter((x) => x.professionalId === p.id && x.type !== 'refund')
          .reduce((s, x) => s + x.amount, 0),
      }))
      .sort((a, b) => b.value - a.value);
  }, [scopedProfessionals, scopedPayments]);

  const revByService = useMemo(() => {
    const map = new Map<string, number>();
    scopedAppointments
      .filter((a) => a.status === 'completed' || a.paymentStatus === 'paid')
      .forEach((a) => {
        const srv = data.services.find((s) => s.id === a.serviceIds[0]);
        if (srv) {
          const k = t.status.serviceCategory[srv.category];
          map.set(k, (map.get(k) || 0) + Math.max(0, a.price - a.discount));
        }
      });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [scopedAppointments, data.services, t]);

  const handleSaveEntry = () => {
    if (!entryForm.title.trim() || entryForm.amount <= 0) return;
    if (modalType === 'expense') {
      addExpense({
        titleDe: entryForm.title.trim(),
        titleEn: entryForm.title.trim(),
        category: entryForm.category,
        amount: entryForm.amount,
        method: entryForm.method,
        vendor: entryForm.vendor.trim() || '—',
        date: entryForm.date,
      });
    } else if (modalType === 'income' || modalType === 'refund') {
      addPayment({
        descriptionDe: entryForm.title.trim(),
        descriptionEn: entryForm.title.trim(),
        amount: entryForm.amount,
        discount: 0,
        type: modalType,
        method: entryForm.method,
        date: entryForm.date,
        time: '12:00',
      });
    }
    setModalType(null);
    setEntryForm({ title: '', amount: 0, category: 'supplies', method: 'card', vendor: '', date: today });
  };

  const axisColor = theme === 'dark' ? '#9BAFA2' : '#718078';
  const gridColor = theme === 'dark' ? 'rgba(41,68,56,0.45)' : 'rgba(23,37,29,0.09)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#101B16' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#294438' : '#DFE8DF',
    borderRadius: '12px',
    fontSize: '12px',
    color: theme === 'dark' ? '#F4F7F3' : '#17251D',
  };

  const filteredPayments = useMemo(
    () =>
      scopedPayments
        .filter((p) => (methodFilter === 'all' ? true : p.method === methodFilter))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [scopedPayments, methodFilter]
  );

  const exportCashflow = () => {
    downloadCSV(
      `atelier-lumiere-payments-${today}.csv`,
      ['Date', 'Description', 'Type', 'Method', 'Amount(EUR)', 'Discount(EUR)'],
      scopedPayments.map((p) => [
        p.date,
        language === 'de' ? p.descriptionDe : p.descriptionEn,
        p.type,
        p.method,
        p.amount,
        p.discount,
      ])
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={t.cashflow.title}
        subtitle={`${formatDate(today, language, 'long')} · ${scopedPayments.length} ${
          language === 'de' ? 'Transaktionen' : 'transactions'
        }`}
        actions={
          <>
            <SecondaryButton onClick={exportCashflow}>
              <Download className="w-3.5 h-3.5" />
              {t.common.exportCsv}
            </SecondaryButton>
            <SecondaryButton onClick={() => setModalType('expense')}>
              <Plus className="w-3.5 h-3.5" />
              {t.cashflow.recordExpense}
            </SecondaryButton>
            <PrimaryButton onClick={() => setModalType('income')}>
              <Plus className="w-4 h-4" />
              {t.cashflow.recordIncome}
            </PrimaryButton>
          </>
        }
      />

      {/* Financial Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.cashflow.totalRevenue}</p>
          <p className="font-mono-num text-2xl sm:text-[26px] font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1.5">
            {formatCurrency(totals.revenue, language)}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.cashflow.totalExpenses}</p>
          <p className="font-mono-num text-2xl sm:text-[26px] font-medium text-[#0F615B] dark:text-[#4FD1C5] mt-1.5">
            {formatCurrency(totals.expenses, language)}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.cashflow.netCashflow}</p>
          <p className="font-mono-num text-2xl sm:text-[26px] font-medium text-[#4D7A22] dark:text-[#B7FF4A] mt-1.5">
            {formatCurrency(totals.net, language)}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.cashflow.pendingPayments}</p>
          <p className="font-mono-num text-2xl sm:text-[26px] font-medium text-[#9A6B0A] dark:text-[#FFB020] mt-1.5">
            {formatCurrency(totals.pending, language)}
          </p>
        </GlassCard>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center p-1 rounded-xl glass-subtle overflow-x-auto">
          {(['overview', 'register', 'payments', 'expenses', 'compliance'] as const).map((tb) => (
            <button
              key={tb}
              onClick={() => setTab(tb)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                tab === tb
                  ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                  : 'text-[#718078] dark:text-[#9BAFA2]'
              }`}
            >
              {t.cashflow.tabs[tb]}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <SecondaryButton onClick={() => setModalType('refund')}>
            {t.cashflow.recordRefund}
          </SecondaryButton>
        )}
      </div>

      {/* Overview Charts */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-8 p-6">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-4">
              {t.cashflow.profitOverview}
            </h2>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={profitSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => formatCurrency(Number(v), language)} />
                  <Bar dataKey="revenue" name={t.cashflow.totalRevenue} fill="#6A9D35" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" name={t.cashflow.totalExpenses} fill="#0F766E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-4 p-6">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-3">
              {t.cashflow.expenseBreakdown}
            </h2>
            <div className="h-[170px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={2} stroke="none">
                    {expenseBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => formatCurrency(Number(v), language)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 mt-2">
              {expenseBreakdown.slice(0, 5).map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2] truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    {item.name}
                  </span>
                  <span className="font-mono-num text-[#17251D] dark:text-[#F4F7F3]">
                    {formatCurrency(item.value, language)}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-6 p-6">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-4">
              {t.cashflow.revenueByPro}
            </h2>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revByPro} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                  <YAxis dataKey="name" type="category" width={72} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => formatCurrency(Number(v), language)} />
                  <Bar dataKey="value" fill="#20D995" radius={[0, 8, 8, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-6 p-6">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-4">
              {t.cashflow.revenueByService}
            </h2>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revByService} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => formatCurrency(Number(v), language)} />
                  <Bar dataKey="value" fill="#D99A18" radius={[8, 8, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Daily Cash Register */}
      {tab === 'register' && (
        <GlassCard className="p-6 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
            {t.cashflow.dailyRegisterTitle}
          </h2>
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-6">
            {formatDate(today, language, 'long')} · {registerToday.count}{' '}
            {language === 'de' ? 'Buchungen' : 'entries'}
          </p>
          <div className="divide-y divide-[#294438]/12 dark:divide-white/8 text-sm">
            {[
              [t.cashflow.cashTotal, registerToday.cash],
              [t.cashflow.cardTotal, registerToday.card],
              [t.cashflow.transferTotal, registerToday.bank_transfer],
              [t.cashflow.refundsTotal, -registerToday.refunds],
              [t.cashflow.discountsTotal, registerToday.discounts],
            ].map(([label, val]) => (
              <div key={String(label)} className="py-3.5 flex items-center justify-between">
                <span className="text-[#4A5A51] dark:text-[#9BAFA2]">{label}</span>
                <span className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                  {formatCurrency(Number(val), language)}
                </span>
              </div>
            ))}
            <div className="pt-4 mt-1 flex items-center justify-between text-base font-semibold">
              <span className="text-[#17251D] dark:text-[#F4F7F3]">{t.common.total}</span>
              <span className="font-mono-num text-[#4D7A22] dark:text-[#B7FF4A]">
                {formatCurrency(
                  registerToday.cash +
                    registerToday.card +
                    registerToday.bank_transfer +
                    registerToday.other -
                    registerToday.refunds,
                  language
                )}
              </span>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Payment History Table */}
      {tab === 'payments' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['all', 'card', 'cash', 'bank_transfer', 'other'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMethodFilter(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
                  methodFilter === m
                    ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                    : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2]'
                }`}
              >
                {m === 'all' ? t.common.all : t.status.method[m]}
              </button>
            ))}
          </div>
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#294438]/12 dark:border-white/8 text-[#718078] dark:text-[#9BAFA2]">
                    <th className="py-3 px-4 font-medium">{t.common.date}</th>
                    <th className="py-3 px-4 font-medium">{t.cashflow.description}</th>
                    <th className="py-3 px-4 font-medium">{t.cashflow.paymentMethod}</th>
                    <th className="py-3 px-4 font-medium text-right">{t.cashflow.amount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#294438]/10 dark:divide-white/[0.06]">
                  {filteredPayments.slice(0, 40).map((p) => (
                    <tr key={p.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                      <td className="py-3 px-4 font-mono-num text-[#718078] dark:text-[#9BAFA2] whitespace-nowrap">
                        {formatDate(p.date, language, 'medium')} · {p.time}
                      </td>
                      <td className="py-3 px-4 text-[#17251D] dark:text-[#F4F7F3]">
                        {language === 'de' ? p.descriptionDe : p.descriptionEn}
                      </td>
                      <td className="py-3 px-4 text-[#4A5A51] dark:text-[#9BAFA2] whitespace-nowrap">
                        {t.status.method[p.method]}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono-num font-medium whitespace-nowrap ${
                          p.type === 'refund'
                            ? 'text-[#B4434B] dark:text-[#E06C75]'
                            : 'text-[#4D7A22] dark:text-[#B7FF4A]'
                        }`}
                      >
                        {p.type === 'refund' ? '-' : '+'}
                        {formatCurrency(p.amount, language)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredPayments.length === 0 && (
              <EmptyState
                icon={<Download className="w-5 h-5" />}
                title={language === 'de' ? 'Keine Zahlungen gefunden' : 'No payments found'}
                description={
                  language === 'de'
                    ? 'Für diesen Filter liegen keine Buchungen vor.'
                    : 'No transactions match this payment method filter.'
                }
              />
            )}
          </GlassCard>
        </div>
      )}

      {/* Expenses Table */}
      {tab === 'expenses' && (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#294438]/12 dark:border-white/8 text-[#718078] dark:text-[#9BAFA2]">
                  <th className="py-3 px-4 font-medium">{t.common.date}</th>
                  <th className="py-3 px-4 font-medium">{t.cashflow.description}</th>
                  <th className="py-3 px-4 font-medium">{t.services.category}</th>
                  <th className="py-3 px-4 font-medium">{t.cashflow.vendor}</th>
                  <th className="py-3 px-4 font-medium text-right">{t.cashflow.amount}</th>
                  <th className="py-3 px-4 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#294438]/10 dark:divide-white/[0.06]">
                {scopedExpenses
                  .slice()
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((e) => (
                    <tr key={e.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                      <td className="py-3 px-4 font-mono-num text-[#718078] dark:text-[#9BAFA2] whitespace-nowrap">
                        {formatDate(e.date, language, 'medium')}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#17251D] dark:text-[#F4F7F3]">
                        {language === 'de' ? e.titleDe : e.titleEn}
                      </td>
                      <td className="py-3 px-4 text-[#4A5A51] dark:text-[#9BAFA2] whitespace-nowrap">
                        {t.status.expenseCategory[e.category]}
                      </td>
                      <td className="py-3 px-4 text-[#718078] dark:text-[#9BAFA2]">{e.vendor}</td>
                      <td className="py-3 px-4 text-right font-mono-num font-medium text-[#B4434B] dark:text-[#E06C75] whitespace-nowrap">
                        -{formatCurrency(e.amount, language)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => deleteExpense(e.id)}
                          className="p-1.5 rounded-lg text-[#718078] dark:text-[#9BAFA2] hover:text-[#B4434B] hover:bg-[#B4434B]/10"
                          aria-label={t.common.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {scopedExpenses.length === 0 && (
            <EmptyState
              icon={<Trash2 className="w-5 h-5" />}
              title={language === 'de' ? 'Keine Ausgaben erfasst' : 'No expenses recorded'}
              description={
                language === 'de'
                  ? 'Erfassen Sie eine Ausgabe, um sie hier zu verfolgen.'
                  : 'Record an expense to track salon costs here.'
              }
            />
          )}
        </GlassCard>
      )}

      {/* Compliance & Accounting Exports (DATEV / Xero / MTD) */}
      {tab === 'compliance' && <ComplianceExportsPanel />}

      {/* Record Income / Expense / Refund Modal */}
      <Modal
        open={Boolean(modalType)}
        onClose={() => setModalType(null)}
        title={
          modalType === 'expense'
            ? t.cashflow.recordExpense
            : modalType === 'refund'
            ? t.cashflow.recordRefund
            : t.cashflow.recordIncome
        }
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.cashflow.description}
            </label>
            <input
              value={entryForm.title}
              onChange={(e) => setEntryForm({ ...entryForm, title: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.cashflow.amount}
              </label>
              <input
                type="number"
                min={0}
                value={entryForm.amount}
                onChange={(e) =>
                  setEntryForm({ ...entryForm, amount: Math.max(0, Number(e.target.value) || 0) })
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.date}
              </label>
              <input
                type="date"
                value={entryForm.date}
                onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.cashflow.paymentMethod}
              </label>
              <select
                value={entryForm.method}
                onChange={(e) =>
                  setEntryForm({ ...entryForm, method: e.target.value as PaymentMethod })
                }
                className={InputClass}
              >
                {(Object.keys(t.status.method) as PaymentMethod[]).map((m) => (
                  <option key={m} value={m}>
                    {t.status.method[m]}
                  </option>
                ))}
              </select>
            </div>
            {modalType === 'expense' && (
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {t.services.category}
                </label>
                <select
                  value={entryForm.category}
                  onChange={(e) =>
                    setEntryForm({ ...entryForm, category: e.target.value as ExpenseCategory })
                  }
                  className={InputClass}
                >
                  {(Object.keys(t.status.expenseCategory) as ExpenseCategory[]).map((c) => (
                    <option key={c} value={c}>
                      {t.status.expenseCategory[c]}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {modalType === 'expense' && (
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.cashflow.vendor}
              </label>
              <input
                value={entryForm.vendor}
                onChange={(e) => setEntryForm({ ...entryForm, vendor: e.target.value })}
                className={InputClass}
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setModalType(null)}>
              {t.common.cancel}
            </SecondaryButton>
            <PrimaryButton
              onClick={handleSaveEntry}
              disabled={!entryForm.title.trim() || entryForm.amount <= 0}
            >
              {t.common.save}
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};
