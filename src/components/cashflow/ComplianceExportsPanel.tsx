import React, { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  ShieldCheck,
  Crown,
  Sparkles,
  Users,
  Receipt,
  Landmark,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { calcAttendanceMinutes } from '../../utils/branches';
import {
  downloadCSV,
  formatCurrencyExact,
  getTodayISO,
  localizeBranchName,
} from '../../utils/format';
import { GlassCard, InputClass, PrimaryButton, SecondaryButton } from '../common/UI';

export const ComplianceExportsPanel: React.FC = () => {
  const { data, language, selectedBranchId, setActivePlan, showToast } = useSalon();
  const isDe = language === 'de';
  const isPro = data.activePlan === 'professional';
  const vatRate = data.settings.vatRate || 19;
  const today = getTodayISO();

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    data.payments.forEach((p) => p.date && set.add(p.date.slice(0, 7)));
    data.expenses.forEach((e) => e.date && set.add(e.date.slice(0, 7)));
    if (set.size === 0) set.add(today.slice(0, 7));
    return Array.from(set).sort().reverse();
  }, [data.payments, data.expenses, today]);

  const [period, setPeriod] = useState<string>('all');

  const scopedPayments = useMemo(
    () =>
      data.payments.filter((p) => {
        if (selectedBranchId !== 'all' && p.branchId !== selectedBranchId) return false;
        if (period !== 'all' && !p.date.startsWith(period)) return false;
        return true;
      }),
    [data.payments, selectedBranchId, period]
  );

  const scopedExpenses = useMemo(
    () =>
      data.expenses.filter((e) => {
        if (selectedBranchId !== 'all' && e.branchId !== selectedBranchId) return false;
        if (period !== 'all' && !e.date.startsWith(period)) return false;
        return true;
      }),
    [data.expenses, selectedBranchId, period]
  );

  const scopedPros = useMemo(
    () =>
      selectedBranchId === 'all'
        ? data.professionals
        : data.professionals.filter((p) => p.branchId === selectedBranchId),
    [data.professionals, selectedBranchId]
  );

  const taxSummary = useMemo(() => {
    const grossIncome = scopedPayments
      .filter((p) => p.type !== 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const refunds = scopedPayments
      .filter((p) => p.type === 'refund')
      .reduce((s, p) => s + p.amount, 0);
    const grossRevenue = Math.max(0, grossIncome - refunds);
    const netRevenue = grossRevenue / (1 + vatRate / 100);
    const vatCollected = grossRevenue - netRevenue;
    const grossExpenses = scopedExpenses.reduce((s, e) => s + e.amount, 0);
    const netExpenses = grossExpenses / (1 + vatRate / 100);
    const inputVat = grossExpenses - netExpenses;
    const netVatPayable = vatCollected - inputVat;

    return {
      grossRevenue,
      netRevenue,
      vatCollected,
      grossExpenses,
      netExpenses,
      inputVat,
      netVatPayable,
    };
  }, [scopedPayments, scopedExpenses, vatRate]);

  const payrollRows = useMemo(() => {
    return scopedPros.map((pro) => {
      const attRecords = (data.attendance || []).filter(
        (r) => r.professionalId === pro.id && (period === 'all' || r.date.startsWith(period))
      );
      const totalWorkedMin = attRecords.reduce((s, r) => s + calcAttendanceMinutes(r).workedMin, 0);
      const hours = Math.round((totalWorkedMin / 60) * 10) / 10;
      const revenueGenerated = scopedPayments
        .filter((p) => p.professionalId === pro.id && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const commissionEarned = Math.round((revenueGenerated * (pro.commissionRate || 0)) / 100);
      const salaryType = pro.salaryType || 'monthly';
      const baseSalary = pro.baseSalary || 0;
      const bonus = pro.bonus || 0;
      const basePayout =
        salaryType === 'hourly'
          ? Math.round(baseSalary * hours * 100) / 100
          : salaryType === 'commission_only'
          ? 0
          : baseSalary;
      const totalPayout = Math.round((basePayout + commissionEarned + bonus) * 100) / 100;
      return {
        pro,
        salaryType,
        hours,
        revenueGenerated,
        commissionEarned,
        bonus,
        basePayout,
        totalPayout,
      };
    });
  }, [scopedPros, data.attendance, scopedPayments, period]);

  const guardPro = (fn: () => void) => {
    if (!isPro) {
      showToast(
        isDe
          ? 'Compliance- & Steuer-Exporte (DATEV / Xero / MTD) sind im Professional-Paket enthalten.'
          : 'Compliance & Accounting Exports (DATEV / Xero / MTD) are included in Professional.',
        'warning'
      );
      return;
    }
    fn();
  };

  const formatDatevDate = (iso: string) => {
    const [, m, d] = iso.split('-');
    return `${d || '01'}${m || '01'}`;
  };

  const exportDATEV = () =>
    guardPro(() => {
      const headers = [
        'Umsatz',
        'Soll/Haben',
        'Konto',
        'Gegenkonto',
        'BU-Schlüssel',
        'Belegdatum',
        'Belegfeld 1',
        'Buchungstext',
        'Währung',
      ];
      const rows: Array<Array<string | number>> = [];
      let seq = 1;
      scopedPayments.forEach((p) => {
        const ref = `REC-${p.date.slice(0, 4)}-${String(seq++).padStart(4, '0')}`;
        const konto = p.method === 'cash' ? '1000' : p.method === 'card' ? '1210' : '1200';
        const gegenkonto = vatRate >= 19 ? '8400' : '8300';
        const bu = vatRate >= 19 ? '3' : '2';
        rows.push([
          p.amount.toFixed(2).replace('.', ','),
          p.type === 'refund' ? 'H' : 'S',
          konto,
          gegenkonto,
          bu,
          formatDatevDate(p.date),
          ref,
          p.descriptionDe,
          'EUR',
        ]);
      });
      scopedExpenses.forEach((e) => {
        const ref = `EXP-${e.date.slice(0, 4)}-${String(seq++).padStart(4, '0')}`;
        const konto = e.category === 'rent' ? '4210' : e.category === 'supplies' ? '3400' : '4900';
        const gegenkonto = e.method === 'cash' ? '1000' : '1200';
        rows.push([
          e.amount.toFixed(2).replace('.', ','),
          'H',
          konto,
          gegenkonto,
          '9',
          formatDatevDate(e.date),
          ref,
          `${e.titleDe} (${e.vendor})`,
          'EUR',
        ]);
      });
      downloadCSV(`DATEV-EXTF-${period}-${today}.csv`, headers, rows);
      showToast(
        isDe ? 'DATEV EXTF CSV exportiert' : 'DATEV EXTF CSV exported',
        'success'
      );
    });

  const exportGoBD = () =>
    guardPro(() => {
      const headers = [
        'Receipt_ID',
        'Date',
        'Time',
        'Branch',
        'Type',
        'Payment_Method',
        'Gross_EUR',
        'Net_EUR',
        'VAT_Rate',
        'VAT_EUR',
        'TSE_Status',
        'Description',
      ];
      const rows = scopedPayments.map((p, idx) => {
        const net = p.amount / (1 + vatRate / 100);
        const vat = p.amount - net;
        const branch = data.branches.find((b) => b.id === p.branchId);
        return [
          `REC-${p.date.slice(0, 4)}-${String(idx + 1).padStart(4, '0')}`,
          p.date,
          p.time,
          branch ? localizeBranchName(branch.name, language) : 'Main',
          p.type,
          p.method,
          p.amount.toFixed(2),
          net.toFixed(2),
          `${vatRate}%`,
          vat.toFixed(2),
          'SIGNED_DEMO',
          isDe ? p.descriptionDe : p.descriptionEn,
        ];
      });
      downloadCSV(`GoBD-TSE-Receipts-${period}-${today}.csv`, headers, rows);
      showToast(
        isDe ? 'GoBD / TSE Belegjournal exportiert' : 'GoBD / TSE Receipt Summary exported',
        'success'
      );
    });

  const exportXero = () =>
    guardPro(() => {
      const headers = [
        '*ContactName',
        '*InvoiceNumber',
        '*InvoiceDate',
        '*DueDate',
        '*Description',
        '*Quantity',
        '*UnitAmount',
        '*AccountCode',
        '*TaxType',
        'Currency',
      ];
      const rows = scopedPayments.map((p, idx) => {
        const cust = data.customers.find((c) => c.id === p.customerId);
        const unitNet = (p.amount / (1 + vatRate / 100)).toFixed(2);
        return [
          cust?.name || 'Salon Guest',
          `INV-${p.date.slice(0, 4)}-${String(idx + 1).padStart(4, '0')}`,
          p.date,
          p.date,
          isDe ? p.descriptionDe : p.descriptionEn,
          1,
          p.type === 'refund' ? `-${unitNet}` : unitNet,
          p.descriptionEn.includes('Retail POS') ? '210' : '200',
          vatRate >= 19 ? `${vatRate}% VAT on Income` : 'Standard VAT',
          'EUR',
        ];
      });
      downloadCSV(`Xero-Accounting-${period}-${today}.csv`, headers, rows);
      showToast(
        isDe ? 'Xero-Buchhaltungsexport erstellt' : 'Xero Accounting CSV exported',
        'success'
      );
    });

  const exportMtdCsv = () =>
    guardPro(() => {
      const headers = ['Box', 'Label', 'Amount_EUR'];
      const rows: Array<Array<string | number>> = [
        ['Box 1', 'VAT due on sales and other outputs', taxSummary.vatCollected.toFixed(2)],
        ['Box 2', 'VAT due on acquisitions', '0.00'],
        ['Box 3', 'Total VAT due (Box 1 + Box 2)', taxSummary.vatCollected.toFixed(2)],
        ['Box 4', 'VAT reclaimed on purchases', taxSummary.inputVat.toFixed(2)],
        ['Box 5', 'Net VAT to pay HMRC (or reclaim)', taxSummary.netVatPayable.toFixed(2)],
        ['Box 6', 'Total value of sales ex VAT', taxSummary.netRevenue.toFixed(2)],
        ['Box 7', 'Total value of purchases ex VAT', taxSummary.netExpenses.toFixed(2)],
      ];
      downloadCSV(`MTD-VAT-Return-${period}-${today}.csv`, headers, rows);
      showToast(
        isDe ? 'MTD USt.-Zusammenfassung exportiert' : 'MTD VAT Return CSV exported',
        'success'
      );
    });

  const exportPayroll = () =>
    guardPro(() => {
      const headers = [
        'Professional',
        'Branch',
        'Salary_Model',
        'Logged_Hours',
        'Base_Payout_EUR',
        'Revenue_Generated_EUR',
        'Commission_Rate_%',
        'Commission_Earned_EUR',
        'Bonus_EUR',
        'Estimated_Total_Payout_EUR',
      ];
      const rows = payrollRows.map((r) => {
        const branch = data.branches.find((b) => b.id === r.pro.branchId);
        return [
          r.pro.name,
          branch ? localizeBranchName(branch.name, language) : 'Main',
          r.salaryType,
          r.hours,
          r.basePayout.toFixed(2),
          r.revenueGenerated.toFixed(2),
          r.pro.commissionRate || 0,
          r.commissionEarned.toFixed(2),
          r.bonus.toFixed(2),
          r.totalPayout.toFixed(2),
        ];
      });
      downloadCSV(`Salon-Payroll-Summary-${period}-${today}.csv`, headers, rows);
      showToast(
        isDe ? 'Lohn- & Provisionsübersicht exportiert' : 'Payroll summary CSV exported',
        'success'
      );
    });

  const activeBranchName =
    selectedBranchId === 'all'
      ? isDe
        ? 'Alle Filialen'
        : 'All Branches'
      : localizeBranchName(
          data.branches.find((b) => b.id === selectedBranchId)?.name || '',
          language
        );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Professional Plan Gate Banner */}
      {!isPro && (
        <div className="rounded-2xl border border-[#D99A18]/40 dark:border-[#FFB020]/35 bg-gradient-to-r from-[#FFF6E0] via-[#FFF9EC] to-[#E6F7F0] dark:from-[#FFB020]/12 dark:via-[#17271F] dark:to-[#20D995]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#D99A18]/18 dark:bg-[#FFB020]/20 text-[#9A6B0A] dark:text-[#FFB020] flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe
                  ? 'Exklusiv im Professional-Paket: Compliance & Steuer-Exporte'
                  : 'Professional Feature: Compliance & Accounting Exports'}
              </p>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5 max-w-2xl">
                {isDe
                  ? 'DATEV EXTF, GoBD/TSE-Belegjournale, Xero CSV, MTD VAT Returns und der kombinierte Lohnexport sind im Professional-Paket freigeschaltet.'
                  : 'DATEV EXTF, GoBD/TSE receipt journals, Xero CSV, UK MTD VAT return summaries, and payroll exports are unlocked in the Professional package.'}
              </p>
            </div>
          </div>
          <PrimaryButton onClick={() => setActivePlan('professional')} className="shrink-0">
            <Sparkles className="w-4 h-4" />
            {isDe ? 'Auf Professional wechseln' : 'Switch to Professional'}
          </PrimaryButton>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#4A5A51] dark:text-[#9BAFA2]">
          <ShieldCheck className="w-4 h-4 text-[#087D57] dark:text-[#20D995]" />
          <span>
            {activeBranchName} · {isDe ? 'MwSt.-Satz:' : 'VAT Rate:'}{' '}
            <strong className="font-mono-num text-[#17251D] dark:text-[#F4F7F3]">{vatRate}%</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Zeitraum' : 'Period'}:
          </label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className={`${InputClass} py-1.5 px-3 text-xs w-40`}
          >
            <option value="all">{isDe ? 'Gesamtzeitraum' : 'All Periods'}</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tax Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: isDe ? 'Bruttoumsatz' : 'Gross Revenue',
            value: formatCurrencyExact(taxSummary.grossRevenue, language),
            color: 'text-[#17251D] dark:text-[#F4F7F3]',
          },
          {
            label: isDe ? 'Nettoumsatz' : 'Net Revenue',
            value: formatCurrencyExact(taxSummary.netRevenue, language),
            color: 'text-[#087D57] dark:text-[#20D995]',
          },
          {
            label: isDe ? `USt. vereinnahmt (${vatRate}%)` : `VAT Collected (${vatRate}%)`,
            value: formatCurrencyExact(taxSummary.vatCollected, language),
            color: 'text-[#9A6B0A] dark:text-[#FFB020]',
          },
          {
            label: isDe ? 'Ausgaben (Brutto)' : 'Total Expenses',
            value: formatCurrencyExact(taxSummary.grossExpenses, language),
            color: 'text-[#0F615B] dark:text-[#4FD1C5]',
          },
          {
            label: isDe ? 'Zahllast (geschätzt)' : 'Net VAT Payable',
            value: formatCurrencyExact(taxSummary.netVatPayable, language),
            color: 'text-[#4D7A22] dark:text-[#B7FF4A]',
          },
        ].map((card) => (
          <GlassCard key={card.label} className="p-4">
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{card.label}</p>
            <p className={`font-mono-num text-xl font-semibold mt-1.5 ${card.color}`}>
              {card.value}
            </p>
          </GlassCard>
        ))}
      </div>

      {/* Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* DATEV EXTF (DE) */}
        <GlassCard className="p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/15 text-[#087D57] dark:text-[#20D995] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                DATEV EXTF CSV (DE)
              </h3>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                {isDe
                  ? 'Buchungsstapel für Ihren Steuerberater mit Umsatz, Soll/Haben, Sachkonto (SKR03), Gegenkonto, BU-Schlüssel, Belegdatum und Belegfeld 1.'
                  : 'Tax-advisor ready German ledger export with Umsatz, Soll/Haben, SKR03 accounts, BU-Schlüssel, voucher date, and sequential references.'}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#294438]/10 dark:border-white/8">
            <span className="text-[11px] font-mono-num text-[#718078] dark:text-[#9BAFA2]">
              {scopedPayments.length + scopedExpenses.length} {isDe ? 'Buchungen' : 'entries'}
            </span>
            <PrimaryButton onClick={exportDATEV}>
              <Download className="w-3.5 h-3.5" />
              DATEV CSV
            </PrimaryButton>
          </div>
        </GlassCard>

        {/* GoBD / TSE Receipt Summary (DE) */}
        <GlassCard className="p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FFF6E0] dark:bg-[#FFB020]/15 text-[#9A6B0A] dark:text-[#FFB020] flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                GoBD / TSE {isDe ? 'Belegjournal' : 'Receipt Summary'} (DE)
              </h3>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                {isDe
                  ? 'Lückenlos nummerierte Belegübersicht (REC-YYYY-XXXX) mit Brutto, Netto, USt.-Anteil, Zahlungsart und Filialzuordnung für Prüfungen.'
                  : 'Sequentially numbered receipt audit trail (REC-YYYY-XXXX) with gross, net, VAT breakdown, payment method, and branch mapping.'}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#294438]/10 dark:border-white/8">
            <span className="text-[11px] font-mono-num text-[#718078] dark:text-[#9BAFA2]">
              {scopedPayments.length} {isDe ? 'Belege' : 'receipts'}
            </span>
            <SecondaryButton onClick={exportGoBD}>
              <Download className="w-3.5 h-3.5" />
              GoBD CSV
            </SecondaryButton>
          </div>
        </GlassCard>

        {/* Xero Accounting CSV (UK) */}
        <GlassCard className="p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/15 text-[#087D57] dark:text-[#20D995] flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                Xero Accounting CSV (UK)
              </h3>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                {isDe
                  ? 'Direkt importierbare Xero-Rechnungsdatei mit *ContactName, *InvoiceNumber, *AccountCode (200 Services / 210 Retail) und *TaxType.'
                  : 'Direct-import Xero sales invoice CSV including *ContactName, *InvoiceNumber, *AccountCode (200 Services / 210 Retail), and *TaxType.'}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#294438]/10 dark:border-white/8">
            <span className="text-[11px] font-mono-num text-[#718078] dark:text-[#9BAFA2]">
              {scopedPayments.length} {isDe ? 'Rechnungszeilen' : 'invoice lines'}
            </span>
            <PrimaryButton onClick={exportXero}>
              <Download className="w-3.5 h-3.5" />
              Xero CSV
            </PrimaryButton>
          </div>
        </GlassCard>

        {/* Payroll Summary Export */}
        <GlassCard className="p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#EEF4E8] dark:bg-[#B7FF4A]/15 text-[#4D7A22] dark:text-[#B7FF4A] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Lohn- & Provisions-Export' : 'Payroll & Commission Export'}
              </h3>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                {isDe
                  ? 'Kombiniert Gehaltsmodelle (Fixgehalt / Stundenlohn / Provision), erfasste Arbeitsstunden aus der Zeiterfassung, Provisionen und Boni.'
                  : 'Combines staff salary models (monthly, hourly, commission), logged attendance hours, earned commissions, and bonuses into one payroll sheet.'}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#294438]/10 dark:border-white/8">
            <span className="text-[11px] font-mono-num text-[#718078] dark:text-[#9BAFA2]">
              {payrollRows.length} {isDe ? 'Mitarbeitende' : 'staff members'}
            </span>
            <SecondaryButton onClick={exportPayroll}>
              <Download className="w-3.5 h-3.5" />
              {isDe ? 'Lohn CSV' : 'Payroll CSV'}
            </SecondaryButton>
          </div>
        </GlassCard>
      </div>

      {/* UK MTD VAT Return Summary (Box 1 - Box 7) */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {isDe ? 'UK MTD VAT Return Übersicht (Box 1–7)' : 'UK MTD VAT Return Summary (Boxes 1–7)'}
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5">
              {isDe
                ? 'Vorbereitete Kennzahlen für Making Tax Digital (HMRC) auf Basis des gewählten Zeitraums.'
                : 'Ready-to-review Making Tax Digital (HMRC) VAT boxes computed from the selected period.'}
            </p>
          </div>
          <SecondaryButton onClick={exportMtdCsv}>
            <Download className="w-3.5 h-3.5" />
            MTD CSV
          </SecondaryButton>
        </div>

        <div className="divide-y divide-[#294438]/10 dark:divide-white/8 text-xs">
          {[
            ['Box 1', isDe ? 'USt. auf Verkäufe & Leistungen' : 'VAT due on sales and other outputs', taxSummary.vatCollected],
            ['Box 2', isDe ? 'USt. auf innergemeinschaftliche Erwerbe' : 'VAT due on acquisitions', 0],
            ['Box 3', isDe ? 'Gesamte geschuldete USt. (Box 1 + 2)' : 'Total VAT due (Box 1 + Box 2)', taxSummary.vatCollected],
            ['Box 4', isDe ? 'Vorsteuer aus Einkäufen' : 'VAT reclaimed on purchases', taxSummary.inputVat],
            ['Box 5', isDe ? 'Zahllast / Erstattung (Netto-USt.)' : 'Net VAT to pay HMRC (or reclaim)', taxSummary.netVatPayable],
            ['Box 6', isDe ? 'Nettoumsatz (ohne USt.)' : 'Total value of sales ex VAT', taxSummary.netRevenue],
            ['Box 7', isDe ? 'Nettoausgaben (ohne USt.)' : 'Total value of purchases ex VAT', taxSummary.netExpenses],
          ].map(([box, desc, val]) => (
            <div key={String(box)} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono-num font-semibold text-[#087D57] dark:text-[#20D995] w-12 shrink-0">
                  {box}
                </span>
                <span className="text-[#4A5A51] dark:text-[#9BAFA2] truncate">{desc}</span>
              </div>
              <span
                className={`font-mono-num font-medium shrink-0 ${
                  box === 'Box 5'
                    ? 'text-[#9A6B0A] dark:text-[#FFB020] font-semibold'
                    : 'text-[#17251D] dark:text-[#F4F7F3]'
                }`}
              >
                {formatCurrencyExact(Number(val), language)}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
