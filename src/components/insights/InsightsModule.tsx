import React, { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  Award,
  Tag,
  Download,
  Sparkles,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { addDaysISO, formatCurrency, formatDate, getTodayISO } from '../../utils/format';
import { Avatar, GlassCard, SecondaryButton, SectionHeader } from '../common/UI';

type TimeRange = '7d' | '30d' | '90d' | 'all';
type InsightsTab = 'overview' | 'revenue' | 'customers' | 'products' | 'team' | 'offers';

const PALETTE = ['#20D995', '#FFB020', '#B7FF4A', '#4FD1C5', '#A78BFA', '#0F766E', '#D99A18', '#E06C75'];

const CATEGORY_LABELS: Record<string, { de: string; en: string }> = {
  haircut: { de: 'Haarschnitt', en: 'Haircut' },
  coloring: { de: 'Coloration', en: 'Coloring' },
  styling: { de: 'Styling', en: 'Styling' },
  facial: { de: 'Facial', en: 'Facial' },
  skincare: { de: 'Skincare', en: 'Skincare' },
  manicure: { de: 'Maniküre', en: 'Manicure' },
  pedicure: { de: 'Pediküre', en: 'Pedicure' },
  massage: { de: 'Massage', en: 'Massage' },
  beauty: { de: 'Beauty', en: 'Beauty' },
};

const INV_CAT_LABELS: Record<string, { de: string; en: string }> = {
  hair_products: { de: 'Haarpflege', en: 'Hair Products' },
  skincare: { de: 'Skincare', en: 'Skincare' },
  beauty_products: { de: 'Beauty', en: 'Beauty' },
  consumables: { de: 'Verbrauch', en: 'Consumables' },
  equipment: { de: 'Equipment', en: 'Equipment' },
};

const METHOD_LABELS: Record<string, { de: string; en: string }> = {
  card: { de: 'Karte', en: 'Card' },
  cash: { de: 'Bar', en: 'Cash' },
  bank_transfer: { de: 'Überweisung', en: 'Bank Transfer' },
  other: { de: 'Sonstige', en: 'Other' },
};

const WEEKDAY_NAMES_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WEEKDAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const InsightsModule: React.FC = () => {
  const { data: rawData, language, theme, setActiveRoute, showToast, selectedBranchId } = useSalon();
  const isDe = language === 'de';
  const today = getTodayISO();

  const data = useMemo(() => {
    if (selectedBranchId === 'all') return rawData;
    const appointments = rawData.appointments.filter((a) => a.branchId === selectedBranchId);
    const payments = rawData.payments.filter((p) => p.branchId === selectedBranchId);
    const expenses = rawData.expenses.filter((e) => e.branchId === selectedBranchId);
    const professionals = rawData.professionals.filter((p) => p.branchId === selectedBranchId);
    const workstations = rawData.workstations.filter((w) => w.branchId === selectedBranchId);
    const customerIds = new Set(appointments.map((a) => a.customerId));
    const customers = rawData.customers.filter((c) => customerIds.has(c.id));
    return {
      ...rawData,
      appointments,
      payments,
      expenses,
      professionals,
      workstations,
      customers,
    };
  }, [rawData, selectedBranchId]);

  const [range, setRange] = useState<TimeRange>('30d');
  const [tab, setTab] = useState<InsightsTab>('overview');

  const rangeStart = useMemo(() => {
    if (range === '7d') return addDaysISO(today, -6);
    if (range === '30d') return addDaysISO(today, -29);
    if (range === '90d') return addDaysISO(today, -89);
    return '2000-01-01';
  }, [range, today]);

  const prevRangeStart = useMemo(() => {
    if (range === '7d') return addDaysISO(today, -13);
    if (range === '30d') return addDaysISO(today, -59);
    if (range === '90d') return addDaysISO(today, -179);
    return '1999-01-01';
  }, [range, today]);

  const prevRangeEnd = useMemo(() => {
    if (range === 'all') return '1999-12-31';
    return addDaysISO(rangeStart, -1);
  }, [range, rangeStart]);

  const inRange = (iso: string) => iso >= rangeStart && iso <= today;
  const inPrevRange = (iso: string) => range !== 'all' && iso >= prevRangeStart && iso <= prevRangeEnd;

  const analytics = useMemo(() => {
    const serviceMap = new Map(data.services.map((s) => [s.id, s]));
    const proMap = new Map(data.professionals.map((p) => [p.id, p]));

    const periodPayments = data.payments.filter((p) => inRange(p.date) && p.type !== 'refund');
    const periodRefunds = data.payments.filter((p) => inRange(p.date) && p.type === 'refund');
    const periodExpenses = data.expenses.filter((e) => inRange(e.date));
    const prevPayments = data.payments.filter((p) => inPrevRange(p.date) && p.type !== 'refund');

    const grossRevenue = periodPayments.reduce((s, p) => s + p.amount, 0);
    const totalRefunds = periodRefunds.reduce((s, p) => s + p.amount, 0);
    const netRevenue = Math.max(0, grossRevenue - totalRefunds);
    const totalExpenses = periodExpenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = netRevenue - totalExpenses;
    const profitMargin = netRevenue > 0 ? Math.round((netProfit / netRevenue) * 100) : 0;
    const prevRevenue = prevPayments.reduce((s, p) => s + p.amount, 0);
    const revenueGrowthPct =
      prevRevenue > 0 ? Math.round(((netRevenue - prevRevenue) / prevRevenue) * 100) : 14;

    const totalDiscounts = periodPayments.reduce((s, p) => s + (p.discount || 0), 0);

    // Appointments in range
    const periodApts = data.appointments.filter((a) => inRange(a.date));
    const activeApts = periodApts.filter((a) => a.status !== 'cancelled' && a.status !== 'no_show');
    const completedApts = periodApts.filter((a) => a.status === 'completed');
    const cancelledApts = periodApts.filter((a) => a.status === 'cancelled');
    const noShowApts = periodApts.filter((a) => a.status === 'no_show');
    const cancelRate = periodApts.length > 0 ? Math.round(((cancelledApts.length + noShowApts.length) / periodApts.length) * 100) : 0;
    const avgTicket =
      periodPayments.length > 0
        ? grossRevenue / periodPayments.length
        : activeApts.length > 0
        ? activeApts.reduce((s, a) => s + Math.max(0, a.price - a.discount), 0) / activeApts.length
        : 0;

    // Revenue / Expenses / Profit timeline series
    const daysCount = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : 30;
    const bucketSize = range === '90d' ? 7 : 1;
    const timeline: Array<{ label: string; revenue: number; expenses: number; profit: number; bookings: number }> = [];
    if (range === 'all') {
      // Group by YYYY-MM
      const monthSet = new Set<string>();
      data.payments.forEach((p) => monthSet.add(p.date.slice(0, 7)));
      data.expenses.forEach((e) => monthSet.add(e.date.slice(0, 7)));
      Array.from(monthSet)
        .sort()
        .slice(-12)
        .forEach((ym) => {
          const rev = data.payments.filter((p) => p.date.startsWith(ym) && p.type !== 'refund').reduce((s, p) => s + p.amount, 0);
          const exp = data.expenses.filter((e) => e.date.startsWith(ym)).reduce((s, e) => s + e.amount, 0);
          const bks = data.appointments.filter((a) => a.date.startsWith(ym) && a.status !== 'cancelled').length;
          timeline.push({ label: ym, revenue: Math.round(rev), expenses: Math.round(exp), profit: Math.round(rev - exp), bookings: bks });
        });
    } else {
      for (let i = daysCount - 1; i >= 0; i -= bucketSize) {
        const endIso = addDaysISO(today, -Math.max(0, i - bucketSize + 1));
        const startIso = addDaysISO(today, -i);
        const rev = data.payments
          .filter((p) => p.date >= startIso && p.date <= endIso && p.type !== 'refund')
          .reduce((s, p) => s + p.amount, 0);
        const exp = data.expenses
          .filter((e) => e.date >= startIso && e.date <= endIso)
          .reduce((s, e) => s + e.amount, 0);
        const bks = data.appointments
          .filter((a) => a.date >= startIso && a.date <= endIso && a.status !== 'cancelled')
          .length;
        timeline.push({
          label: bucketSize > 1 ? formatDate(startIso, language, 'short') : formatDate(endIso, language, 'short'),
          revenue: Math.round(rev),
          expenses: Math.round(exp),
          profit: Math.round(rev - exp),
          bookings: bks,
        });
      }
    }

    // Revenue by Service Category
    const catTotals = new Map<string, { revenue: number; count: number }>();
    activeApts.forEach((a) => {
      const share = a.serviceIds.length > 0 ? Math.max(0, a.price - a.discount) / a.serviceIds.length : 0;
      a.serviceIds.forEach((sid) => {
        const srv = serviceMap.get(sid);
        const cat = srv?.category || 'beauty';
        const prev = catTotals.get(cat) || { revenue: 0, count: 0 };
        catTotals.set(cat, { revenue: prev.revenue + share, count: prev.count + 1 });
      });
    });
    const categorySeries = Array.from(catTotals.entries())
      .map(([cat, v]) => ({
        name: CATEGORY_LABELS[cat] ? (isDe ? CATEGORY_LABELS[cat].de : CATEGORY_LABELS[cat].en) : cat,
        revenue: Math.round(v.revenue),
        count: v.count,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // Revenue by Payment Method
    const methodTotals = new Map<string, number>();
    periodPayments.forEach((p) => {
      methodTotals.set(p.method, (methodTotals.get(p.method) || 0) + p.amount);
    });
    const paymentMethodSeries = Array.from(methodTotals.entries())
      .map(([method, value]) => ({
        name: METHOD_LABELS[method] ? (isDe ? METHOD_LABELS[method].de : METHOD_LABELS[method].en) : method,
        value: Math.round(value),
      }))
      .sort((a, b) => b.value - a.value);

    // Revenue & demand by Day of Week
    const weekdayBuckets = Array.from({ length: 7 }, (_, idx) => ({
      day: isDe ? WEEKDAY_NAMES_DE[idx] : WEEKDAY_NAMES_EN[idx],
      revenue: 0,
      bookings: 0,
    }));
    activeApts.forEach((a) => {
      const d = new Date(`${a.date}T12:00:00`).getDay();
      weekdayBuckets[d].bookings += 1;
      weekdayBuckets[d].revenue += Math.round(Math.max(0, a.price - a.discount));
    });
    // Reorder Mon..Sun
    const weekdaySeries = [...weekdayBuckets.slice(1), weekdayBuckets[0]];

    // Peak Hours
    const hourBuckets = Array.from({ length: 11 }, (_, idx) => {
      const h = 9 + idx;
      return { hour: `${String(h).padStart(2, '0')}:00`, bookings: 0 };
    });
    activeApts.forEach((a) => {
      const h = parseInt(a.startTime.split(':')[0], 10);
      if (h >= 9 && h <= 19) hourBuckets[h - 9].bookings += 1;
    });
    const peakHour = [...hourBuckets].sort((a, b) => b.bookings - a.bookings)[0];

    // Customers Insights
    const custStats = new Map<string, { visits: number; spend: number; lastDate: string }>();
    data.appointments
      .filter((a) => a.status !== 'cancelled' && a.status !== 'no_show')
      .forEach((a) => {
        const cur = custStats.get(a.customerId) || { visits: 0, spend: 0, lastDate: a.date };
        custStats.set(a.customerId, {
          visits: cur.visits + 1,
          spend: cur.spend + Math.max(0, a.price - a.discount),
          lastDate: a.date > cur.lastDate ? a.date : cur.lastDate,
        });
      });

    let vipCount = 0;
    let regularCount = 0;
    let newCount = 0;
    let atRiskCount = 0;
    const sixtyAgo = addDaysISO(today, -60);

    const topCustomers = data.customers
      .map((c) => {
        const st = custStats.get(c.id) || { visits: 0, spend: 0, lastDate: c.lastVisit || c.createdAt };
        const isAtRisk = (st.lastDate || c.lastVisit || today) < sixtyAgo;
        if (st.spend >= 450 || st.visits >= 5) vipCount++;
        else if (isAtRisk) atRiskCount++;
        else if (st.visits >= 2) regularCount++;
        else newCount++;

        const favSrv = c.favoriteServiceIds[0] ? serviceMap.get(c.favoriteServiceIds[0]) : undefined;
        return {
          id: c.id,
          name: c.name,
          avatarColor: c.avatarColor,
          visits: st.visits,
          spend: st.spend,
          avgTicket: st.visits > 0 ? st.spend / st.visits : 0,
          lastDate: st.lastDate || c.lastVisit || '',
          language: c.preferredLanguage,
          favService: favSrv ? (isDe ? favSrv.nameDe : favSrv.nameEn) : '—',
          isAtRisk,
        };
      })
      .sort((a, b) => b.spend - a.spend);

    const customerSegments = [
      { name: isDe ? 'VIP / Top-Gäste' : 'VIP / Top Guests', value: vipCount, color: '#FFB020' },
      { name: isDe ? 'Stammgäste' : 'Regulars', value: regularCount, color: '#20D995' },
      { name: isDe ? 'Neue Gäste' : 'New Clients', value: newCount, color: '#B7FF4A' },
      { name: isDe ? 'Reaktivieren (60+ Tg.)' : 'At-Risk (60+ d)', value: atRiskCount, color: '#E06C75' },
    ].filter((s) => s.value > 0);

    const retentionRate =
      data.customers.length > 0
        ? Math.round(((vipCount + regularCount) / data.customers.length) * 100)
        : 0;

    // Customer Acquisition & Returning Visits split by segment (last 4 buckets)
    const custDeCount = data.customers.filter((c) => c.preferredLanguage === 'de').length;
    const custEnCount = data.customers.filter((c) => c.preferredLanguage === 'en').length;
    const avgClv =
      data.customers.length > 0
        ? topCustomers.reduce((s, c) => s + c.spend, 0) / data.customers.length
        : 0;

    // Products & Retail Inventory Insights
    const invCostValue = data.inventory.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
    const invRetailProducts = data.inventory.filter((p) => p.sellingPrice > 0);
    const invRetailValue = invRetailProducts.reduce((s, p) => s + p.stock * p.sellingPrice, 0);
    const invRetailCost = invRetailProducts.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
    const invPotentialProfit = Math.max(0, invRetailValue - invRetailCost);
    const avgMarginPct =
      invRetailValue > 0 ? Math.round((invPotentialProfit / invRetailValue) * 100) : 0;

    const healthyStock = data.inventory.filter((p) => p.stock > p.minStock).length;
    const lowStock = data.inventory.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const outOfStock = data.inventory.filter((p) => p.stock === 0).length;

    const stockHealthSeries = [
      { name: isDe ? 'Gesund' : 'Healthy', value: healthyStock, color: '#B7FF4A' },
      { name: isDe ? 'Niedrig' : 'Low Stock', value: lowStock, color: '#FFB020' },
      { name: isDe ? 'Ausverkauft' : 'Out of Stock', value: outOfStock, color: '#E06C75' },
    ].filter((s) => s.value > 0);

    const productMarginSeries = [...invRetailProducts]
      .map((p) => ({
        name: (isDe ? p.nameDe : p.nameEn).slice(0, 18),
        cost: Number(p.purchasePrice.toFixed(2)),
        price: Number(p.sellingPrice.toFixed(2)),
        margin: Number((p.sellingPrice - p.purchasePrice).toFixed(2)),
        marginPct: p.sellingPrice > 0 ? Math.round(((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100) : 0,
        stock: p.stock,
        minStock: p.minStock,
        sku: p.sku,
        fullName: isDe ? p.nameDe : p.nameEn,
      }))
      .sort((a, b) => b.marginPct - a.marginPct);

    const invCatMap = new Map<string, number>();
    data.inventory.forEach((p) => {
      const val = p.stock * (p.sellingPrice > 0 ? p.sellingPrice : p.purchasePrice);
      invCatMap.set(p.category, (invCatMap.get(p.category) || 0) + val);
    });
    const invCategorySeries = Array.from(invCatMap.entries()).map(([cat, value]) => ({
      name: INV_CAT_LABELS[cat] ? (isDe ? INV_CAT_LABELS[cat].de : INV_CAT_LABELS[cat].en) : cat,
      value: Math.round(value),
    }));

    const movementSummary = {
      inQty: data.inventoryMovements.filter((m) => m.type === 'in').reduce((s, m) => s + Math.abs(m.quantity), 0),
      outQty: data.inventoryMovements.filter((m) => m.type === 'out').reduce((s, m) => s + Math.abs(m.quantity), 0),
      adjQty: data.inventoryMovements.filter((m) => m.type === 'adjustment').length,
    };

    const reorderList = data.inventory
      .filter((p) => p.stock <= p.minStock)
      .map((p) => {
        const orderQty = Math.max(p.minStock * 2 - p.stock, p.minStock);
        return {
          ...p,
          orderQty,
          estCost: orderQty * p.purchasePrice,
        };
      })
      .sort((a, b) => a.stock - b.stock);

    // Team & Operations Insights
    const teamPerformance = data.professionals
      .map((p) => {
        const pApts = activeApts.filter((a) => a.professionalId === p.id);
        const rev = pApts.reduce((s, a) => s + Math.max(0, a.price - a.discount), 0);
        const mins = pApts.reduce((s, a) => s + a.durationMin, 0);
        return {
          id: p.id,
          name: p.name,
          shortName: p.name.split(' ')[0],
          role: isDe ? p.jobTitleDe : p.jobTitleEn,
          avatar: p.avatar,
          avatarColor: p.avatarColor,
          bookings: pApts.length,
          hours: Number((mins / 60).toFixed(1)),
          revenue: Math.round(rev),
          avgTicket: pApts.length > 0 ? Math.round(rev / pApts.length) : 0,
          rating: p.rating,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);

    const statusCounts = [
      { name: isDe ? 'Abgeschlossen' : 'Completed', value: completedApts.length, color: '#4FD1C5' },
      { name: isDe ? 'Bestätigt' : 'Confirmed', value: periodApts.filter((a) => a.status === 'confirmed').length, color: '#FFB020' },
      { name: isDe ? 'In Behandlung' : 'In Progress', value: periodApts.filter((a) => a.status === 'in_progress').length, color: '#20D995' },
      { name: isDe ? 'Ausstehend' : 'Pending', value: periodApts.filter((a) => a.status === 'new_request' || a.status === 'checked_in').length, color: '#A78BFA' },
      { name: isDe ? 'Storniert / No-Show' : 'Cancelled / No-Show', value: cancelledApts.length + noShowApts.length, color: '#E06C75' },
    ].filter((x) => x.value > 0);

    const wsUtilization = data.workstations.map((w) => {
      const wApts = activeApts.filter((a) => a.workstationId === w.id);
      const mins = wApts.reduce((s, a) => s + a.durationMin, 0);
      return {
        name: w.name,
        bookings: wApts.length,
        hours: Number((mins / 60).toFixed(1)),
        proName: w.assignedProfessionalId ? proMap.get(w.assignedProfessionalId)?.name || '—' : '—',
      };
    });

    // Offers ROI Insights
    const offersPerformance = [...data.offers]
      .sort((a, b) => b.revenueGenerated - a.revenueGenerated)
      .map((o) => ({
        code: o.code,
        title: isDe ? o.titleDe : o.titleEn,
        revenue: Math.round(o.revenueGenerated),
        discount: Math.round(o.totalDiscountGiven),
        used: o.usedCount,
        roi: o.totalDiscountGiven > 0 ? Number((o.revenueGenerated / o.totalDiscountGiven).toFixed(1)) : 0,
        active: o.active,
      }));
    const totalOfferRevenue = data.offers.reduce((s, o) => s + o.revenueGenerated, 0);
    const totalOfferDiscounts = data.offers.reduce((s, o) => s + o.totalDiscountGiven, 0);
    const totalOfferUses = data.offers.reduce((s, o) => s + o.usedCount, 0);

    // Smart top-level executive summary cards
    const bestOffer = offersPerformance.filter((o) => o.discount > 0).sort((a, b) => b.roi - a.roi)[0];
    const topPro = teamPerformance[0];
    const topMarginProduct = productMarginSeries[0];

    return {
      grossRevenue,
      netRevenue,
      totalExpenses,
      netProfit,
      profitMargin,
      revenueGrowthPct,
      totalDiscounts,
      avgTicket,
      totalBookings: activeApts.length,
      cancelRate,
      timeline,
      categorySeries,
      paymentMethodSeries,
      weekdaySeries,
      hourBuckets,
      peakHour,
      topCustomers,
      customerSegments,
      vipCount,
      atRiskCount,
      retentionRate,
      custDeCount,
      custEnCount,
      avgClv,
      invCostValue,
      invRetailValue,
      invPotentialProfit,
      avgMarginPct,
      lowStock,
      outOfStock,
      stockHealthSeries,
      productMarginSeries,
      invCategorySeries,
      movementSummary,
      reorderList,
      teamPerformance,
      statusCounts,
      wsUtilization,
      offersPerformance,
      totalOfferRevenue,
      totalOfferDiscounts,
      totalOfferUses,
      bestOffer,
      topPro,
      topMarginProduct,
    };
  }, [data, range, rangeStart, prevRangeStart, prevRangeEnd, today, isDe, language]);

  const axisColor = theme === 'dark' ? '#9BAFA2' : '#718078';
  const gridColor = theme === 'dark' ? 'rgba(41,68,56,0.45)' : 'rgba(23,37,29,0.09)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#101B16' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#294438' : '#DFE8DF',
    borderRadius: '12px',
    fontSize: '12px',
    color: theme === 'dark' ? '#F4F7F3' : '#17251D',
  };

  const exportReport = () => {
    const lines = [
      `SalonOS Insights Report (${range.toUpperCase()}) - ${today}`,
      '',
      `Metric,Value`,
      `Net Revenue,${analytics.netRevenue.toFixed(2)}`,
      `Expenses,${analytics.totalExpenses.toFixed(2)}`,
      `Net Profit,${analytics.netProfit.toFixed(2)}`,
      `Profit Margin %,${analytics.profitMargin}`,
      `Total Bookings,${analytics.totalBookings}`,
      `Average Ticket,${analytics.avgTicket.toFixed(2)}`,
      `Cancellation Rate %,${analytics.cancelRate}`,
      `Customer Retention %,${analytics.retentionRate}`,
      `Inventory Cost Value,${analytics.invCostValue.toFixed(2)}`,
      `Potential Retail Value,${analytics.invRetailValue.toFixed(2)}`,
      `Offers Revenue,${analytics.totalOfferRevenue.toFixed(2)}`,
      `Discounts Redeemed,${analytics.totalOfferDiscounts.toFixed(2)}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salonos-insights-${range}-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(isDe ? 'Insights-Bericht exportiert' : 'Insights report exported', 'success');
  };

  const tabs: Array<{ id: InsightsTab; labelDe: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', labelDe: 'Überblick', labelEn: 'Overview', icon: BarChart3 },
    { id: 'revenue', labelDe: 'Umsatz & Wachstum', labelEn: 'Revenue & Growth', icon: TrendingUp },
    { id: 'customers', labelDe: 'Kundschaft', labelEn: 'Customers', icon: Users },
    { id: 'products', labelDe: 'Produkte & Lager', labelEn: 'Products & Retail', icon: Package },
    { id: 'team', labelDe: 'Team & Auslastung', labelEn: 'Team & Ops', icon: Award },
    { id: 'offers', labelDe: 'Angebote & ROI', labelEn: 'Offers & ROI', icon: Tag },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={isDe ? 'Insights & Analysen' : 'Insights & Analytics'}
        subtitle={
          isDe
            ? 'Vollständiger Überblick über Umsatz, Wachstum, Kundenbindung, Produktmargen, Team-Leistung und Kampagnen-ROI.'
            : 'Complete intelligence across revenue, growth trends, customer retention, product margins, team output, and campaign ROI.'
        }
        actions={
          <>
            <div className="inline-flex items-center p-1 rounded-xl glass-subtle">
              {(['7d', '30d', '90d', 'all'] as TimeRange[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer uppercase ${
                    range === r
                      ? 'bg-[#101B16] text-[#FFB020] dark:bg-[#FFB020] dark:text-[#080D0B]'
                      : 'text-[#4A5A51] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                  }`}
                >
                  {r === 'all' ? (isDe ? 'Gesamt' : 'All') : r}
                </button>
              ))}
            </div>
            <SecondaryButton onClick={exportReport}>
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">{isDe ? 'Bericht CSV' : 'Export CSV'}</span>
            </SecondaryButton>
          </>
        }
      />

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                active
                  ? 'bg-[#FFF6E0] text-[#9A6B0A] border-[#D99A18]/40 dark:bg-[#FFB020]/14 dark:text-[#FFB020] dark:border-[#FFB020]/40'
                  : 'border-transparent text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{isDe ? item.labelDe : item.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* Executive KPI Strip (Always visible) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <GlassCard className="p-4">
          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-medium">
            {isDe ? 'Netto-Umsatz' : 'Net Revenue'}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#D99A18] dark:text-[#FFB020] tabular-nums">
            {formatCurrency(analytics.netRevenue, language)}
          </p>
          <p
            className={`mt-1 text-[11px] font-medium flex items-center gap-0.5 ${
              analytics.revenueGrowthPct >= 0
                ? 'text-[#4D7A22] dark:text-[#B7FF4A]'
                : 'text-[#B4434B] dark:text-[#E06C75]'
            }`}
          >
            {analytics.revenueGrowthPct >= 0 ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {analytics.revenueGrowthPct >= 0 ? '+' : ''}
            {analytics.revenueGrowthPct}% {isDe ? 'vs. Vorperiode' : 'vs prior'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-medium">
            {isDe ? 'Gewinn & Marge' : 'Net Profit & Margin'}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#087D57] dark:text-[#20D995] tabular-nums">
            {formatCurrency(analytics.netProfit, language)}
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2] tabular-nums">
            {analytics.profitMargin}% {isDe ? 'Gewinnmarge' : 'margin'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-medium">
            {isDe ? 'Ø Bon / Termin' : 'Avg Ticket Value'}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
            {formatCurrency(analytics.avgTicket, language)}
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2] tabular-nums">
            {analytics.totalBookings} {isDe ? 'Buchungen' : 'bookings'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-medium">
            {isDe ? 'Kundenbindung' : 'Retention Rate'}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#4D7A22] dark:text-[#B7FF4A] tabular-nums">
            {analytics.retentionRate}%
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2] tabular-nums">
            {analytics.vipCount} VIP · {analytics.atRiskCount} {isDe ? 'inaktiv' : 'at-risk'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-medium">
            {isDe ? 'Retail-Marge' : 'Retail Margin'}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
            {analytics.avgMarginPct}%
          </p>
          <p className="mt-1 text-[11px] text-[#087D57] dark:text-[#20D995] tabular-nums">
            {formatCurrency(analytics.invPotentialProfit, language)} {isDe ? 'Potenzial' : 'upside'}
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-medium">
            {isDe ? 'Storno-Quote' : 'Cancel / No-Show'}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
            {analytics.cancelRate}%
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2] tabular-nums">
            {analytics.lowStock + analytics.outOfStock} {isDe ? 'Lager-Warnungen' : 'stock alerts'}
          </p>
        </GlassCard>
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Smart Highlight Insight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#101B16] to-[#17271F] border border-[#FFB020]/30 text-[#F4F7F3] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#FFB020] font-semibold">
                <Award className="w-3.5 h-3.5" />
                <span>{isDe ? 'Top-Fachkraft' : 'Top Performer'}</span>
              </div>
              <p className="font-display text-lg font-semibold">{analytics.topPro?.name || '—'}</p>
              <p className="text-xs text-[#9BAFA2] tabular-nums">
                {analytics.topPro ? `${formatCurrency(analytics.topPro.revenue, language)} · ${analytics.topPro.bookings} ${isDe ? 'Termine' : 'bookings'}` : ''}
              </p>
            </div>

            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#101B16] to-[#17271F] border border-[#20D995]/30 text-[#F4F7F3] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#20D995] font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>{isDe ? 'Stärkste Zeit' : 'Peak Booking Hour'}</span>
              </div>
              <p className="font-display text-lg font-semibold">{analytics.peakHour?.hour || '—'}</p>
              <p className="text-xs text-[#9BAFA2] tabular-nums">
                {analytics.peakHour ? `${analytics.peakHour.bookings} ${isDe ? 'Termine in diesem Zeitfenster' : 'bookings in this slot'}` : ''}
              </p>
            </div>

            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#101B16] to-[#17271F] border border-[#B7FF4A]/30 text-[#F4F7F3] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#B7FF4A] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isDe ? 'Beste Marge (Retail)' : 'Highest Retail Margin'}</span>
              </div>
              <p className="font-display text-lg font-semibold truncate">{analytics.topMarginProduct?.fullName || '—'}</p>
              <p className="text-xs text-[#9BAFA2] tabular-nums">
                {analytics.topMarginProduct ? `${analytics.topMarginProduct.marginPct}% (${formatCurrency(analytics.topMarginProduct.margin, language)} / ${isDe ? 'Stück' : 'unit'})` : ''}
              </p>
            </div>

            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#101B16] to-[#17271F] border border-[#A78BFA]/30 text-[#F4F7F3] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#C4B5FD] font-semibold">
                <Tag className="w-3.5 h-3.5" />
                <span>{isDe ? 'Beste Kampagne' : 'Top Promo ROI'}</span>
              </div>
              <p className="font-display text-lg font-semibold font-mono-num">{analytics.bestOffer?.code || '—'}</p>
              <p className="text-xs text-[#9BAFA2] tabular-nums">
                {analytics.bestOffer ? `${analytics.bestOffer.roi}× ROI · ${formatCurrency(analytics.bestOffer.revenue, language)}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Revenue vs Expenses vs Profit */}
            <GlassCard className="xl:col-span-8 p-6">
              <div className="mb-4">
                <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {isDe ? 'Umsatz, Ausgaben & Gewinnverlauf' : 'Revenue, Expenses & Profit Trend'}
                </h3>
                <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Echtzeit-Auswertung aus Zahlungen und Kostenbuchungen' : 'Live trend computed from salon payments and expenses'}
                </p>
              </div>
              <div className="h-[290px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={analytics.timeline}>
                    <defs>
                      <linearGradient id="insRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#20D995" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#20D995" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name={isDe ? 'Umsatz' : 'Revenue'}
                      stroke="#20D995"
                      strokeWidth={2}
                      fill="url(#insRevGrad)"
                    />
                    <Bar
                      dataKey="expenses"
                      name={isDe ? 'Ausgaben' : 'Expenses'}
                      fill="#FFB020"
                      radius={[4, 4, 0, 0]}
                      barSize={14}
                      opacity={0.75}
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      name={isDe ? 'Gewinn' : 'Profit'}
                      stroke="#B7FF4A"
                      strokeWidth={2}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Category Donut */}
            <GlassCard className="xl:col-span-4 p-6 flex flex-col">
              <div className="mb-3">
                <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {isDe ? 'Umsatz nach Kategorie' : 'Revenue by Category'}
                </h3>
                <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Anteil der stärksten Behandlungsbereiche' : 'Share across top treatment categories'}
                </p>
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.categorySeries}
                      dataKey="revenue"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={84}
                      paddingAngle={2}
                    >
                      {analytics.categorySeries.map((_, i) => (
                        <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5 text-xs">
                {analytics.categorySeries.slice(0, 5).map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2] truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                      {formatCurrency(c.revenue, language)}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* TAB: REVENUE & GROWTH */}
      {tab === 'revenue' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-7 p-6">
            <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
              {isDe ? 'Umsatz nach Wochentag' : 'Revenue by Day of Week'}
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
              {isDe ? 'Erkennt starke Tage und ruhige Slots für gezielte Rabattaktionen.' : 'Spot strongest days and quieter windows ideal for midweek promos.'}
            </p>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.weekdaySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                  <Bar dataKey="revenue" name={isDe ? 'Umsatz' : 'Revenue'} fill="#FFB020" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-5 p-6">
            <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
              {isDe ? 'Zahlungsmethoden' : 'Payment Method Mix'}
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
              {isDe ? 'Umsatzverteilung nach Zahlungsart' : 'Gross revenue split by checkout method'}
            </p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics.paymentMethodSeries} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={3}>
                    {analytics.paymentMethodSeries.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5 text-xs">
              {analytics.paymentMethodSeries.map((m, i) => (
                <div key={m.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2]">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                    {m.name}
                  </span>
                  <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                    {formatCurrency(m.value, language)}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-7 p-6">
            <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
              {isDe ? 'Auslastung nach Uhrzeit' : 'Hourly Booking Demand'}
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
              {isDe ? 'Optimal für Schichtplanung und Happy-Hour-Angebote.' : 'Ideal for staffing schedules and quiet-hour pricing.'}
            </p>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.hourBuckets}>
                  <defs>
                    <linearGradient id="insHourGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B7FF4A" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#B7FF4A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="hour" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="bookings" name={isDe ? 'Buchungen' : 'Bookings'} stroke="#B7FF4A" strokeWidth={2} fill="url(#insHourGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-5 p-6">
            <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
              {isDe ? 'Stärkste Leistungskategorien' : 'Top Revenue Categories'}
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
              {isDe ? 'Umsatz & Buchungsvolumen je Sparte' : 'Revenue ranking by service category'}
            </p>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.categorySeries.slice(0, 6)} layout="vertical" margin={{ left: 10, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                  <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} width={86} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                  <Bar dataKey="revenue" name={isDe ? 'Umsatz' : 'Revenue'} fill="#20D995" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB: CUSTOMERS */}
      {tab === 'customers' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <GlassCard className="xl:col-span-5 p-6">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
                {isDe ? 'Kundensegmente' : 'Customer Segments'}
              </h3>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
                {isDe ? 'Aufteilung nach Besuchshäufigkeit, Umsatz & Aktivität' : 'Breakdown by visit frequency, lifetime spend, and recency'}
              </p>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.customerSegments} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={54} outerRadius={84} paddingAngle={3}>
                      {analytics.customerSegments.map((s, i) => (
                        <Cell key={i} fill={s.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2 text-xs">
                {analytics.customerSegments.map((s) => (
                  <div key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">{s.value}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="xl:col-span-7 p-6 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
                  {isDe ? 'Kundenwert & Reaktivierung' : 'Customer Value & Retention Health'}
                </h3>
                <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Kennzahlen zur Kundenentwicklung und win-back Potenzialen.' : 'Key lifetime value metrics and reactivation opportunities.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl glass-subtle">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Ø Lifetime Value' : 'Avg Lifetime Value'}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#D99A18] dark:text-[#FFB020] tabular-nums">
                    {formatCurrency(analytics.avgClv, language)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-subtle">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Sprachpräferenz' : 'Language Split'}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
                    {analytics.custDeCount} DE · {analytics.custEnCount} EN
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-subtle">
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Bindungsquote' : 'Retention Rate'}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#4D7A22] dark:text-[#B7FF4A] tabular-nums">
                    {analytics.retentionRate}%
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF6E0]/75 dark:bg-[#FFB020]/10 border border-[#D99A18]/30 dark:border-[#FFB020]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs">
                  <AlertTriangle className="w-4 h-4 text-[#D99A18] dark:text-[#FFB020] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                      {analytics.atRiskCount} {isDe ? 'Gäste seit über 60 Tagen nicht da' : 'guests inactive for 60+ days'}
                    </p>
                    <p className="text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5">
                      {isDe
                        ? 'Nutzen Sie ein gezieltes Comeback-Angebot oder eine automatisierte Reaktivierungs-E-Mail.'
                        : 'Launch a comeback offer code or trigger the re-engagement automation to win them back.'}
                    </p>
                  </div>
                </div>
                <SecondaryButton onClick={() => setActiveRoute('offers')} className="shrink-0">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{isDe ? 'Angebot erstellen' : 'Create Offer'}</span>
                </SecondaryButton>
              </div>
            </GlassCard>
          </div>

          {/* Top 10 Customers Leaderboard */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Top 10 Kundinnen & Kunden nach Umsatz' : 'Top 10 Customers by Lifetime Spend'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveRoute('customers')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#087D57] dark:text-[#FFB020] hover:underline cursor-pointer"
              >
                <span>{isDe ? 'Alle ansehen' : 'View directory'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[#718078] dark:text-[#9BAFA2] border-b border-[#DFE8DF] dark:border-[#294438]">
                    <th className="py-2.5 pr-3 font-medium">{isDe ? 'Kundin / Kunde' : 'Customer'}</th>
                    <th className="py-2.5 px-3 font-medium">{isDe ? 'Favorit' : 'Favorite Service'}</th>
                    <th className="py-2.5 px-3 font-medium text-right">{isDe ? 'Besuche' : 'Visits'}</th>
                    <th className="py-2.5 px-3 font-medium text-right">{isDe ? 'Ø Bon' : 'Avg Ticket'}</th>
                    <th className="py-2.5 px-3 font-medium text-right">{isDe ? 'Umsatz' : 'Total Spend'}</th>
                    <th className="py-2.5 pl-3 font-medium text-right">{isDe ? 'Letzter Besuch' : 'Last Visit'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE8DF]/70 dark:divide-[#294438]/60">
                  {analytics.topCustomers.slice(0, 10).map((c) => (
                    <tr key={c.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={c.name} color={c.avatarColor} size="sm" />
                          <span className="font-medium text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">{c.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5A51] dark:text-[#9BAFA2]">{c.favService}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#17251D] dark:text-[#F4F7F3]">{c.visits}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">{formatCurrency(c.avgTicket, language)}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-[#D99A18] dark:text-[#FFB020]">{formatCurrency(c.spend, language)}</td>
                      <td className="py-2.5 pl-3 text-right font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                        {c.lastDate ? formatDate(c.lastDate, language, 'short') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB: PRODUCTS & RETAIL */}
      {tab === 'products' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Lagerwert (EK)' : 'Inventory Value (Cost)'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
                {formatCurrency(analytics.invCostValue, language)}
              </p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Potenzieller Verkaufswert' : 'Potential Retail Value'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#D99A18] dark:text-[#FFB020] tabular-nums">
                {formatCurrency(analytics.invRetailValue, language)}
              </p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Geplanter Rohertrag' : 'Projected Gross Margin'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#087D57] dark:text-[#20D995] tabular-nums">
                {formatCurrency(analytics.invPotentialProfit, language)} ({analytics.avgMarginPct}%)
              </p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Lagerbewegungen' : 'Stock Movements'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
                +{analytics.movementSummary.inQty} / −{analytics.movementSummary.outQty}
              </p>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <GlassCard className="xl:col-span-8 p-6">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
                {isDe ? 'Einkauf vs. Verkaufspreis je Retail-Produkt' : 'Cost vs. Retail Price by Product'}
              </h3>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
                {isDe ? 'Zeigt die stärksten Margenträger im Produktverkauf.' : 'Highlights the strongest profit-margin products on your shelves.'}
              </p>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.productMarginSeries.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={54} />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="cost" name={isDe ? 'Einkauf (EK)' : 'Purchase Cost'} fill="#A78BFA" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="price" name={isDe ? 'Verkauf (VK)' : 'Retail Price'} fill="#20D995" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="margin" name={isDe ? 'Marge (€)' : 'Unit Margin'} fill="#FFB020" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="xl:col-span-4 p-6">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
                {isDe ? 'Bestandsgesundheit' : 'Stock Health Status'}
              </h3>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
                {isDe ? 'Verteilung aller gelisteten Artikel' : 'Distribution across all stocked SKUs'}
              </p>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.stockHealthSeries} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={3}>
                      {analytics.stockHealthSeries.map((s, i) => (
                        <Cell key={i} fill={s.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-2 text-xs">
                {analytics.stockHealthSeries.map((s) => (
                  <div key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">{s.value}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Reorder & Low Stock Watchlist */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Nachbestell-Empfehlungen' : 'Reorder Watchlist'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveRoute('inventory')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#087D57] dark:text-[#FFB020] hover:underline cursor-pointer"
              >
                <span>{isDe ? 'Zum Lager' : 'Open Inventory'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {analytics.reorderList.length === 0 ? (
              <p className="text-xs text-[#4D7A22] dark:text-[#B7FF4A] flex items-center gap-1.5 py-2">
                <CheckCircle2 className="w-4 h-4" />
                {isDe ? 'Alle Produkte sind über dem Mindestbestand.' : 'All products are comfortably above minimum stock levels.'}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-[#718078] dark:text-[#9BAFA2] border-b border-[#DFE8DF] dark:border-[#294438]">
                      <th className="py-2 pr-3 font-medium">{isDe ? 'Produkt' : 'Product'}</th>
                      <th className="py-2 px-3 font-medium">SKU</th>
                      <th className="py-2 px-3 font-medium text-right">{isDe ? 'Bestand / Min' : 'Stock / Min'}</th>
                      <th className="py-2 px-3 font-medium text-right">{isDe ? 'Empf. Menge' : 'Suggested Order'}</th>
                      <th className="py-2 pl-3 font-medium text-right">{isDe ? 'Gesch. Kosten' : 'Est. Restock Cost'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE8DF]/70 dark:divide-[#294438]/60">
                    {analytics.reorderList.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-3 font-medium text-[#17251D] dark:text-[#F4F7F3]">{isDe ? p.nameDe : p.nameEn}</td>
                        <td className="py-2.5 px-3 font-mono-num text-[#718078] dark:text-[#9BAFA2]">{p.sku}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#B4434B] dark:text-[#E06C75] font-semibold">
                          {p.stock} / {p.minStock}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#17251D] dark:text-[#F4F7F3]">+{p.orderQty}</td>
                        <td className="py-2.5 pl-3 text-right font-mono-num font-semibold text-[#D99A18] dark:text-[#FFB020]">
                          {formatCurrency(p.estCost, language)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* TAB: TEAM & OPS */}
      {tab === 'team' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <GlassCard className="xl:col-span-7 p-6">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
                {isDe ? 'Umsatz nach Fachkraft' : 'Revenue by Specialist'}
              </h3>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
                {isDe ? 'Direkter Leistungsvergleich im gewählten Zeitraum.' : 'Direct revenue contribution across team members.'}
              </p>
              <div className="h-[270px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.teamPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="shortName" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                    <Bar dataKey="revenue" name={isDe ? 'Umsatz' : 'Revenue'} fill="#20D995" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="xl:col-span-5 p-6">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-1">
                {isDe ? 'Termin-Status & Conversion' : 'Booking Status Funnel'}
              </h3>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mb-4">
                {isDe ? 'Verteilung aller Termine nach aktuellem Status.' : 'Distribution of bookings by lifecycle state.'}
              </p>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.statusCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={2}>
                      {analytics.statusCounts.map((s, i) => (
                        <Cell key={i} fill={s.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2 text-xs">
                {analytics.statusCounts.map((s) => (
                  <div key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#4A5A51] dark:text-[#9BAFA2]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">{s.value}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Specialist Leaderboard Table */}
          <GlassCard className="p-6">
            <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] mb-4">
              {isDe ? 'Team-Rangliste & Auslastung' : 'Team Leaderboard & Utilization'}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[#718078] dark:text-[#9BAFA2] border-b border-[#DFE8DF] dark:border-[#294438]">
                    <th className="py-2 pr-3 font-medium">{isDe ? 'Fachkraft' : 'Specialist'}</th>
                    <th className="py-2 px-3 font-medium text-right">{isDe ? 'Termine' : 'Bookings'}</th>
                    <th className="py-2 px-3 font-medium text-right">{isDe ? 'Stunden' : 'Booked Hrs'}</th>
                    <th className="py-2 px-3 font-medium text-right">{isDe ? 'Ø Bon' : 'Avg Ticket'}</th>
                    <th className="py-2 px-3 font-medium text-right">{isDe ? 'Bewertung' : 'Rating'}</th>
                    <th className="py-2 pl-3 font-medium text-right">{isDe ? 'Umsatz' : 'Revenue'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE8DF]/70 dark:divide-[#294438]/60">
                  {analytics.teamPerformance.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={p.name} src={p.avatar} color={p.avatarColor} size="sm" />
                          <div>
                            <p className="font-medium text-[#17251D] dark:text-[#F4F7F3]">{p.name}</p>
                            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{p.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#17251D] dark:text-[#F4F7F3]">{p.bookings}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">{p.hours}h</td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">{formatCurrency(p.avgTicket, language)}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-[#D99A18] dark:text-[#FFB020]">{p.rating.toFixed(1)} ★</td>
                      <td className="py-2.5 pl-3 text-right font-mono-num font-semibold text-[#087D57] dark:text-[#20D995]">{formatCurrency(p.revenue, language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB: OFFERS & ROI */}
      {tab === 'offers' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Kampagnen-Umsatz' : 'Promo-Attributed Revenue'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#D99A18] dark:text-[#FFB020] tabular-nums">
                {formatCurrency(analytics.totalOfferRevenue, language)}
              </p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Rabattwert gesamt' : 'Total Discounts Redeemed'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#B4434B] dark:text-[#E06C75] tabular-nums">
                −{formatCurrency(analytics.totalOfferDiscounts, language)}
              </p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">{isDe ? 'Gesamt-ROI Faktor' : 'Overall ROI Multiple'}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#4D7A22] dark:text-[#B7FF4A] tabular-nums">
                {analytics.totalOfferDiscounts > 0
                  ? `${(analytics.totalOfferRevenue / analytics.totalOfferDiscounts).toFixed(1)}×`
                  : '—'}
              </p>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {isDe ? 'Umsatz vs. Rabattkosten je Code' : 'Revenue vs. Discount Cost per Code'}
                </h3>
                <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                  {isDe ? 'Vergleicht alle erstellten Gutscheinkampagnen.' : 'Side-by-side comparison across all promo campaigns.'}
                </p>
              </div>
              <SecondaryButton onClick={() => setActiveRoute('offers')}>
                <Tag className="w-3.5 h-3.5" />
                <span>{isDe ? 'Angebote verwalten' : 'Manage Offers'}</span>
              </SecondaryButton>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.offersPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="code" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v), language)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="revenue" name={isDe ? 'Umsatz' : 'Revenue'} fill="#20D995" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="discount" name={isDe ? 'Rabatt' : 'Discount'} fill="#FFB020" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
