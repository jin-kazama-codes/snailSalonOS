import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Tag,
  Plus,
  Copy,
  Check,
  Edit3,
  Trash2,
  Star,
  Download,
  Search,
  Sparkles,
  Pause,
  Play,
  Globe,
  TrendingUp,
  Calendar,
  Percent,
  Euro,
  Users,
  Wand2,
  BarChart3,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { OfferAudience, OfferItem, OfferType } from '../../types';
import { addDaysISO, formatCurrency, formatDate, getTodayISO } from '../../utils/format';
import {
  ConfirmModal,
  EmptyState,
  GlassCard,
  InputClass,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SlideDrawer,
} from '../common/UI';

type LifecycleStatus = 'active' | 'scheduled' | 'paused' | 'expired';

function getOfferStatus(offer: OfferItem, today: string): LifecycleStatus {
  if (!offer.active) return 'paused';
  if (offer.endDate && today > offer.endDate) return 'expired';
  if (offer.startDate && today < offer.startDate) return 'scheduled';
  if (offer.usageLimit && offer.usageLimit > 0 && offer.usedCount >= offer.usageLimit) return 'expired';
  return 'active';
}

const STATUS_STYLE: Record<LifecycleStatus, { badge: string; dot: string; de: string; en: string }> = {
  active: {
    badge: 'bg-[#E9F9D2] text-[#4D7A22] border-[#6A9D35]/30 dark:bg-[#B7FF4A]/14 dark:text-[#B7FF4A] dark:border-[#B7FF4A]/35',
    dot: 'bg-[#6A9D35] dark:bg-[#B7FF4A] neon-dot-lime',
    de: 'Aktiv',
    en: 'Active',
  },
  scheduled: {
    badge: 'bg-[#F2ECFE] text-[#6B46C1] border-[#8B5CF6]/25 dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD] dark:border-[#A78BFA]/35',
    dot: 'bg-[#8B5CF6] dark:bg-[#A78BFA]',
    de: 'Geplant',
    en: 'Scheduled',
  },
  paused: {
    badge: 'bg-[#FFF6E0] text-[#9A6B0A] border-[#D99A18]/30 dark:bg-[#FFB020]/14 dark:text-[#FFB020] dark:border-[#FFB020]/35',
    dot: 'bg-[#D99A18] dark:bg-[#FFB020]',
    de: 'Pausiert',
    en: 'Paused',
  },
  expired: {
    badge: 'bg-[#FCECEE] text-[#B4434B] border-[#B4434B]/25 dark:bg-[#E06C75]/14 dark:text-[#E06C75] dark:border-[#E06C75]/35',
    dot: 'bg-[#B4434B] dark:bg-[#E06C75]',
    de: 'Abgelaufen',
    en: 'Expired',
  },
};

const AUDIENCE_LABELS: Record<OfferAudience, { de: string; en: string }> = {
  all: { de: 'Alle Gäste', en: 'All Guests' },
  new_clients: { de: 'Neukunden', en: 'New Clients' },
  returning: { de: 'Stammkunden', en: 'Returning' },
  vip: { de: 'VIP-Kunden', en: 'VIP Guests' },
};

interface OfferFormState {
  code: string;
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  type: OfferType;
  value: number;
  minSpend: number;
  maxDiscount: number;
  audience: OfferAudience;
  serviceIds: string[];
  startDate: string;
  endDate: string;
  usageLimit: number;
  active: boolean;
  featuredOnWebsite: boolean;
}

const DEFAULT_FORM = (): OfferFormState => {
  const today = getTodayISO();
  return {
    code: '',
    titleDe: '',
    titleEn: '',
    descriptionDe: '',
    descriptionEn: '',
    type: 'percent',
    value: 15,
    minSpend: 50,
    maxDiscount: 40,
    audience: 'all',
    serviceIds: [],
    startDate: today,
    endDate: addDaysISO(today, 30),
    usageLimit: 50,
    active: true,
    featuredOnWebsite: false,
  };
};

export const OffersModule: React.FC = () => {
  const {
    data,
    language,
    theme,
    addOffer,
    updateOffer,
    deleteOffer,
    toggleOfferActive,
    setActiveRoute,
    showToast,
  } = useSalon();
  const isDe = language === 'de';
  const today = getTodayISO();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LifecycleStatus>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | OfferAudience>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<OfferItem | null>(null);
  const [form, setForm] = useState<OfferFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<OfferItem | null>(null);

  const metrics = useMemo(() => {
    const activeCount = data.offers.filter((o) => getOfferStatus(o, today) === 'active').length;
    const totalRedemptions = data.offers.reduce((s, o) => s + o.usedCount, 0);
    const totalRevenue = data.offers.reduce((s, o) => s + o.revenueGenerated, 0);
    const totalDiscounts = data.offers.reduce((s, o) => s + o.totalDiscountGiven, 0);
    const roi = totalDiscounts > 0 ? totalRevenue / totalDiscounts : 0;
    const featuredCount = data.offers.filter((o) => o.featuredOnWebsite && getOfferStatus(o, today) === 'active').length;
    return { activeCount, totalRedemptions, totalRevenue, totalDiscounts, roi, featuredCount };
  }, [data.offers, today]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.offers.filter((o) => {
      const st = getOfferStatus(o, today);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (audienceFilter !== 'all' && o.audience !== audienceFilter) return false;
      if (featuredOnly && !o.featuredOnWebsite) return false;
      if (q) {
        const hay = `${o.code} ${o.titleDe} ${o.titleEn} ${o.descriptionDe} ${o.descriptionEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.offers, search, statusFilter, audienceFilter, featuredOnly, today]);

  const chartData = useMemo(() => {
    return [...data.offers]
      .filter((o) => o.revenueGenerated > 0 || o.totalDiscountGiven > 0)
      .sort((a, b) => b.revenueGenerated - a.revenueGenerated)
      .slice(0, 6)
      .map((o) => ({
        name: o.code,
        revenue: Math.round(o.revenueGenerated),
        discount: Math.round(o.totalDiscountGiven),
      }));
  }, [data.offers]);

  const axisColor = theme === 'dark' ? '#9BAFA2' : '#718078';
  const gridColor = theme === 'dark' ? 'rgba(41,68,56,0.45)' : 'rgba(23,37,29,0.09)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#101B16' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#294438' : '#DFE8DF',
    borderRadius: '12px',
    fontSize: '12px',
    color: theme === 'dark' ? '#F4F7F3' : '#17251D',
  };

  const openCreate = () => {
    setEditingOffer(null);
    setForm(DEFAULT_FORM());
    setFormError('');
    setDrawerOpen(true);
  };

  const openEdit = (offer: OfferItem) => {
    setEditingOffer(offer);
    setForm({
      code: offer.code,
      titleDe: offer.titleDe,
      titleEn: offer.titleEn,
      descriptionDe: offer.descriptionDe,
      descriptionEn: offer.descriptionEn,
      type: offer.type,
      value: offer.value,
      minSpend: offer.minSpend,
      maxDiscount: offer.maxDiscount || 0,
      audience: offer.audience,
      serviceIds: offer.serviceIds,
      startDate: offer.startDate,
      endDate: offer.endDate,
      usageLimit: offer.usageLimit || 0,
      active: offer.active,
      featuredOnWebsite: offer.featuredOnWebsite,
    });
    setFormError('');
    setDrawerOpen(true);
  };

  const generateCode = () => {
    const prefixes = ['GLOW', 'SALON', 'LUXE', 'STYLE', 'SHINE', 'VIP'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const val = form.value > 0 ? form.value : 15;
    setForm((f) => ({ ...f, code: `${prefix}${val}` }));
  };

  const toggleServiceScope = (id: string) => {
    setForm((f) => ({
      ...f,
      serviceIds: f.serviceIds.includes(id)
        ? f.serviceIds.filter((s) => s !== id)
        : [...f.serviceIds, id],
    }));
  };

  const handleSave = () => {
    const cleanCode = form.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleanCode.length < 3) {
      setFormError(isDe ? 'Bitte geben Sie einen Code (mind. 3 Zeichen) ein.' : 'Please enter a promo code (min. 3 characters).');
      return;
    }
    const duplicate = data.offers.some(
      (o) => o.code.toUpperCase() === cleanCode && o.id !== editingOffer?.id
    );
    if (duplicate) {
      setFormError(isDe ? 'Dieser Code existiert bereits.' : 'This promo code already exists.');
      return;
    }
    const titleFallback = isDe ? form.titleDe || form.titleEn : form.titleEn || form.titleDe;
    if (!titleFallback.trim()) {
      setFormError(isDe ? 'Bitte vergeben Sie einen Titel.' : 'Please enter an offer title.');
      return;
    }
    if (form.value <= 0 || (form.type === 'percent' && form.value > 90)) {
      setFormError(
        isDe
          ? 'Bitte einen gültigen Rabattwert eingeben (1–90% oder > €0).'
          : 'Enter a valid discount value (1–90% or > €0).'
      );
      return;
    }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setFormError(
        isDe ? 'Enddatum darf nicht vor dem Startdatum liegen.' : 'End date cannot be earlier than start date.'
      );
      return;
    }

    const payload = {
      code: cleanCode,
      titleDe: form.titleDe.trim() || form.titleEn.trim(),
      titleEn: form.titleEn.trim() || form.titleDe.trim(),
      descriptionDe: form.descriptionDe.trim() || form.descriptionEn.trim(),
      descriptionEn: form.descriptionEn.trim() || form.descriptionDe.trim(),
      type: form.type,
      value: Number(form.value),
      minSpend: Math.max(0, Number(form.minSpend) || 0),
      maxDiscount: form.type === 'percent' && form.maxDiscount > 0 ? Number(form.maxDiscount) : undefined,
      audience: form.audience,
      serviceIds: form.serviceIds,
      startDate: form.startDate,
      endDate: form.endDate,
      usageLimit: form.usageLimit > 0 ? Number(form.usageLimit) : undefined,
      active: form.active,
      featuredOnWebsite: form.featuredOnWebsite,
    };

    if (editingOffer) {
      updateOffer(editingOffer.id, payload);
    } else {
      addOffer(payload);
    }
    setDrawerOpen(false);
  };

  const handleCopy = (offer: OfferItem) => {
    try {
      navigator.clipboard?.writeText(offer.code);
    } catch {
      // ignore clipboard errors inside restricted iframe
    }
    setCopiedId(offer.id);
    showToast(
      isDe ? `Code ${offer.code} kopiert` : `Copied code ${offer.code}`,
      'info'
    );
    window.setTimeout(() => setCopiedId((prev) => (prev === offer.id ? null : prev)), 1800);
  };

  const exportCsv = () => {
    const header = ['Code', 'Title', 'Type', 'Value', 'MinSpend', 'Audience', 'Status', 'Used', 'Limit', 'RevenueEUR', 'DiscountGivenEUR', 'StartDate', 'EndDate'];
    const rows = data.offers.map((o) => [
      o.code,
      `"${(isDe ? o.titleDe : o.titleEn).replace(/"/g, '""')}"`,
      o.type,
      o.value,
      o.minSpend,
      o.audience,
      getOfferStatus(o, today),
      o.usedCount,
      o.usageLimit || 'unlimited',
      o.revenueGenerated,
      o.totalDiscountGiven,
      o.startDate,
      o.endDate,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salonos-offers-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(isDe ? 'CSV exportiert' : 'CSV exported', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={isDe ? 'Angebote & Rabatte' : 'Offers & Discounts'}
        subtitle={
          isDe
            ? 'Erstellen Sie Gutscheincodes, Saisonaktionen und Treuerabatte — direkt synchron mit Online-Buchung und CRM-Kasse.'
            : 'Create promo codes, seasonal campaigns, and loyalty rewards synced live with online checkout and CRM bookings.'
        }
        actions={
          <>
            <SecondaryButton onClick={() => setActiveRoute('insights')}>
              <BarChart3 className="w-4 h-4" />
              <span>{isDe ? 'Insights' : 'View Insights'}</span>
            </SecondaryButton>
            <SecondaryButton onClick={exportCsv}>
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus className="w-4 h-4" />
              <span>{isDe ? 'Neues Angebot' : 'Create Offer'}</span>
            </PrimaryButton>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Aktive Kampagnen' : 'Active Campaigns'}
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#E9F9D2] dark:bg-[#B7FF4A]/14 text-[#4D7A22] dark:text-[#B7FF4A] flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
            {metrics.activeCount}
          </p>
          <p className="mt-1 text-xs text-[#4D7A22] dark:text-[#B7FF4A] flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            {metrics.featuredCount} {isDe ? 'live auf Website' : 'featured on website'}
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Einlösungen gesamt' : 'Total Redemptions'}
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/14 text-[#087D57] dark:text-[#20D995] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
            {metrics.totalRedemptions}
          </p>
          <p className="mt-1 text-xs text-[#718078] dark:text-[#9BAFA2]">
            {data.offers.length} {isDe ? 'Kampagnen verwaltet' : 'campaigns tracked'}
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Umsatz über Codes' : 'Revenue Generated'}
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#FFF6E0] dark:bg-[#FFB020]/14 text-[#9A6B0A] dark:text-[#FFB020] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#D99A18] dark:text-[#FFB020] tabular-nums">
            {formatCurrency(metrics.totalRevenue, language)}
          </p>
          <p className="mt-1 text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Zugeschriebener Buchungswert' : 'Attributed booking revenue'}
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Rabattwert & ROI' : 'Discounts Given & ROI'}
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/14 text-[#087D57] dark:text-[#20D995] flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-[#17251D] dark:text-[#F4F7F3] tabular-nums">
            {metrics.roi.toFixed(1)}×
          </p>
          <p className="mt-1 text-xs text-[#087D57] dark:text-[#20D995] tabular-nums">
            −{formatCurrency(metrics.totalDiscounts, language)} {isDe ? 'gewährte Rabatte' : 'discounts redeemed'}
          </p>
        </GlassCard>
      </div>

      {/* Filters & Search */}
      <GlassCard className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'active', 'scheduled', 'paused', 'expired'] as const).map((st) => {
            const active = statusFilter === st;
            const label =
              st === 'all'
                ? isDe
                  ? 'Alle'
                  : 'All'
                : isDe
                ? STATUS_STYLE[st].de
                : STATUS_STYLE[st].en;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFF6E0] text-[#9A6B0A] border-[#D99A18]/40 dark:bg-[#FFB020]/16 dark:text-[#FFB020] dark:border-[#FFB020]/40'
                    : 'border-transparent text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isDe ? 'Code oder Titel suchen…' : 'Search code or title…'}
              className={`${InputClass} pl-8 py-2 text-xs`}
            />
          </div>
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value as 'all' | OfferAudience)}
            className={`${InputClass} w-auto py-2 text-xs`}
          >
            <option value="all">{isDe ? 'Alle Zielgruppen' : 'All Audiences'}</option>
            {(Object.keys(AUDIENCE_LABELS) as OfferAudience[]).map((aud) => (
              <option key={aud} value={aud}>
                {isDe ? AUDIENCE_LABELS[aud].de : AUDIENCE_LABELS[aud].en}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setFeaturedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              featuredOnly
                ? 'bg-[#FFF6E0] text-[#9A6B0A] border-[#D99A18]/40 dark:bg-[#FFB020]/16 dark:text-[#FFB020] dark:border-[#FFB020]/40'
                : 'border-[#DFE8DF] dark:border-[#294438] text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${featuredOnly ? 'fill-current' : ''}`} />
            <span>{isDe ? 'Website' : 'Featured'}</span>
          </button>
        </div>
      </GlassCard>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon={<Tag className="w-5 h-5" />}
            title={isDe ? 'Keine Angebote gefunden' : 'No offers match your filters'}
            description={
              isDe
                ? 'Passen Sie die Filter an oder erstellen Sie einen neuen Gutscheincode.'
                : 'Adjust your filters or create a new promotional code to boost bookings.'
            }
            action={
              <PrimaryButton onClick={openCreate}>
                <Plus className="w-4 h-4" />
                {isDe ? 'Erstes Angebot erstellen' : 'Create First Offer'}
              </PrimaryButton>
            }
          />
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOffers.map((offer) => {
            const st = getOfferStatus(offer, today);
            const stMeta = STATUS_STYLE[st];
            const usagePct =
              offer.usageLimit && offer.usageLimit > 0
                ? Math.min(100, Math.round((offer.usedCount / offer.usageLimit) * 100))
                : null;
            const roi =
              offer.totalDiscountGiven > 0
                ? (offer.revenueGenerated / offer.totalDiscountGiven).toFixed(1)
                : '—';
            const valueLabel =
              offer.type === 'percent' ? `−${offer.value}%` : `−${formatCurrency(offer.value, language)}`;

            return (
              <GlassCard key={offer.id} className="p-5 flex flex-col justify-between gap-4 hover:border-[#D99A18]/40 dark:hover:border-[#FFB020]/35 transition-colors">
                <div className="space-y-3">
                  {/* Top row: Code badge + Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleCopy(offer)}
                        title={isDe ? 'Code kopieren' : 'Copy promo code'}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#101B16] text-[#FFB020] dark:bg-[#FFB020]/14 dark:text-[#FFB020] border border-[#FFB020]/30 font-mono-num text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <span>{offer.code}</span>
                        {copiedId === offer.id ? (
                          <Check className="w-3 h-3 text-[#B7FF4A]" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-80" />
                        )}
                      </button>
                      <span className="px-2 py-0.5 rounded-lg bg-[#E6F7F0] dark:bg-[#20D995]/14 text-[#087D57] dark:text-[#20D995] font-mono-num text-xs font-semibold">
                        {valueLabel}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-medium border shrink-0 ${stMeta.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${stMeta.dot}`} />
                      {isDe ? stMeta.de : stMeta.en}
                    </span>
                  </div>

                  {/* Title & Desc */}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                        {isDe ? offer.titleDe : offer.titleEn}
                      </h3>
                      {offer.featuredOnWebsite && (
                        <Star
                          className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020] fill-current shrink-0"
                          aria-label={isDe ? 'Auf Website hervorgehoben' : 'Featured on website'}
                        />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#4A5A51] dark:text-[#9BAFA2] line-clamp-2 leading-relaxed">
                      {isDe ? offer.descriptionDe : offer.descriptionEn}
                    </p>
                  </div>

                  {/* Rules metadata */}
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {isDe ? AUDIENCE_LABELS[offer.audience].de : AUDIENCE_LABELS[offer.audience].en}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Euro className="w-3 h-3" />
                      {offer.minSpend > 0
                        ? `${isDe ? 'Min.' : 'Min'} ${formatCurrency(offer.minSpend, language)}`
                        : isDe
                        ? 'Kein Minimum'
                        : 'No min'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(offer.startDate, language, 'short')} – {formatDate(offer.endDate, language, 'short')}
                    </span>
                  </div>

                  {/* Scope pill */}
                  <p className="text-[11px] text-[#087D57] dark:text-[#20D995]">
                    {offer.serviceIds.length === 0
                      ? isDe
                        ? 'Gilt für alle aktiven Behandlungen'
                        : 'Valid across all active treatments'
                      : isDe
                      ? `Begrenzt auf ${offer.serviceIds.length} ausgewählte Leistung(en)`
                      : `Scoped to ${offer.serviceIds.length} selected treatment(s)`}
                  </p>
                </div>

                {/* Bottom Metrics & Actions */}
                <div className="space-y-3 pt-3 border-t border-[#DFE8DF] dark:border-[#294438]">
                  {/* Usage bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Einlösungen' : 'Redemptions'}
                      </span>
                      <span className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                        {offer.usedCount}
                        {offer.usageLimit && offer.usageLimit > 0 ? ` / ${offer.usageLimit}` : ' / ∞'}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#DFE8DF] dark:bg-[#294438] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#20D995] to-[#FFB020] transition-all"
                        style={{ width: `${usagePct !== null ? usagePct : Math.min(100, offer.usedCount * 2)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Umsatz' : 'Revenue'}
                      </p>
                      <p className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                        {formatCurrency(offer.revenueGenerated, language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Rabatt' : 'Discount'}
                      </p>
                      <p className="font-mono-num font-medium text-[#B4434B] dark:text-[#E06C75]">
                        −{formatCurrency(offer.totalDiscountGiven, language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">ROI</p>
                      <p className="font-mono-num font-semibold text-[#4D7A22] dark:text-[#B7FF4A]">
                        {roi === '—' ? '—' : `${roi}×`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleOfferActive(offer.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        {offer.active ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>{isDe ? 'Pausieren' : 'Pause'}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>{isDe ? 'Aktivieren' : 'Activate'}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOffer(offer.id, { featuredOnWebsite: !offer.featuredOnWebsite })}
                        title={isDe ? 'Auf Website anzeigen' : 'Feature on website'}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          offer.featuredOnWebsite
                            ? 'bg-[#FFF6E0] text-[#9A6B0A] border-[#D99A18]/40 dark:bg-[#FFB020]/16 dark:text-[#FFB020] dark:border-[#FFB020]/40'
                            : 'border-transparent text-[#718078] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${offer.featuredOnWebsite ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(offer)}
                        aria-label={isDe ? 'Bearbeiten' : 'Edit'}
                        className="p-1.5 rounded-lg text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(offer)}
                        aria-label={isDe ? 'Löschen' : 'Delete'}
                        className="p-1.5 rounded-lg text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Campaign Revenue vs Discount Chart */}
      {chartData.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Kampagnen-Performance: Umsatz vs. Rabatt' : 'Campaign Performance: Revenue vs. Discount Cost'}
              </h3>
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                {isDe
                  ? 'Vergleicht generierte Buchungsumsätze direkt mit gewährten Preisnachlässen.'
                  : 'Compare attributed booking revenue directly against discount value redeemed.'}
              </p>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `€${v}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(val) => formatCurrency(Number(val), language)} />
                <Legend wrapperStyle={{ fontSize: '12px', color: axisColor }} />
                <Bar
                  dataKey="revenue"
                  name={isDe ? 'Umsatz (€)' : 'Revenue (€)'}
                  fill="#20D995"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="discount"
                  name={isDe ? 'Rabatt (€)' : 'Discount (€)'}
                  fill="#FFB020"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      )}

      {/* Create / Edit Offer SlideDrawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          editingOffer
            ? isDe
              ? 'Angebot bearbeiten'
              : 'Edit Offer'
            : isDe
            ? 'Neues Angebot erstellen'
            : 'Create New Offer'
        }
        subtitle={
          isDe
            ? 'Sofort einlösbar in der Online-Buchung und im CRM-Terminkalender.'
            : 'Instantly redeemable in public online booking and CRM bookings.'
        }
        widthClass="max-w-xl"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <SecondaryButton type="button" onClick={() => setDrawerOpen(false)}>
              {isDe ? 'Abbrechen' : 'Cancel'}
            </SecondaryButton>
            <PrimaryButton type="button" onClick={handleSave}>
              {editingOffer
                ? isDe
                  ? 'Änderungen speichern'
                  : 'Save Changes'
                : isDe
                ? 'Angebot veröffentlichen'
                : 'Publish Offer'}
            </PrimaryButton>
          </div>
        }
      >
        <div className="space-y-5">
          {formError && (
            <div className="p-3 rounded-xl bg-[#FCECEE] dark:bg-[#E06C75]/14 border border-[#B4434B]/30 text-xs text-[#B4434B] dark:text-[#E06C75]">
              {formError}
            </div>
          )}

          {/* Live Checkout Preview Card */}
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#101B16] via-[#17271F] to-[#242012] border border-[#FFB020]/35 text-[#F4F7F3] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-[#B7FF4A] font-semibold">
                {isDe ? 'Live-Vorschau · Checkout' : 'Live Preview · Checkout'}
              </p>
              <p className="mt-1 font-display text-lg font-semibold truncate">
                {(isDe ? form.titleDe : form.titleEn) || form.titleEn || form.titleDe || (isDe ? 'Ihr Aktionsname' : 'Your Campaign Title')}
              </p>
              <p className="text-[11px] text-[#9BAFA2] truncate">
                {form.minSpend > 0
                  ? `${isDe ? 'Ab' : 'Min spend'} ${formatCurrency(form.minSpend, language)} · `
                  : ''}
                {isDe ? AUDIENCE_LABELS[form.audience].de : AUDIENCE_LABELS[form.audience].en}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono-num text-sm font-bold text-[#FFB020]">
                {form.code.trim().toUpperCase() || 'CODE'}
              </p>
              <p className="font-display text-xl font-bold text-[#20D995]">
                {form.type === 'percent' ? `−${form.value}%` : `−€${form.value}`}
              </p>
            </div>
          </div>

          {/* Code + Generator */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2]">
                {isDe ? 'Gutscheincode *' : 'Promo Code *'}
              </label>
              <button
                type="button"
                onClick={generateCode}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline cursor-pointer"
              >
                <Wand2 className="w-3 h-3" />
                {isDe ? 'Generieren' : 'Auto-generate'}
              </button>
            </div>
            <input
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="SUMMER20"
              className={`${InputClass} font-mono-num uppercase tracking-wider font-semibold`}
            />
          </div>

          {/* Titles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Titel (DE) *' : 'Title (EN) *'}
              </label>
              <input
                value={isDe ? form.titleDe : form.titleEn}
                onChange={(e) =>
                  setForm((f) =>
                    isDe ? { ...f, titleDe: e.target.value } : { ...f, titleEn: e.target.value }
                  )
                }
                placeholder={isDe ? 'z. B. 20% Sommer-Special' : 'e.g. 20% Summer Special'}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Titel (EN, optional)' : 'Title (DE, optional)'}
              </label>
              <input
                value={isDe ? form.titleEn : form.titleDe}
                onChange={(e) =>
                  setForm((f) =>
                    isDe ? { ...f, titleEn: e.target.value } : { ...f, titleDe: e.target.value }
                  )
                }
                placeholder={isDe ? 'e.g. 20% Summer Special' : 'e.g. 20% Sommer-Special'}
                className={InputClass}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Beschreibung' : 'Description'}
            </label>
            <textarea
              rows={2}
              value={isDe ? form.descriptionDe : form.descriptionEn}
              onChange={(e) =>
                setForm((f) =>
                  isDe
                    ? { ...f, descriptionDe: e.target.value }
                    : { ...f, descriptionEn: e.target.value }
                )
              }
              placeholder={
                isDe
                  ? 'Kurzer Hinweis für Gäste und Team…'
                  : 'Short note displayed to guests and staff…'
              }
              className={InputClass}
            />
          </div>

          {/* Discount type & value */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2 sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Rabattart' : 'Discount Type'}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl glass-subtle">
                {(['percent', 'fixed'] as OfferType[]).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, type: tp }))}
                    className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      form.type === tp
                        ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                        : 'text-[#4A5A51] dark:text-[#9BAFA2]'
                    }`}
                  >
                    {tp === 'percent' ? '% Prozent' : '€ Festbetrag'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {form.type === 'percent' ? (isDe ? 'Wert (%)' : 'Value (%)') : isDe ? 'Wert (€)' : 'Value (€)'}
              </label>
              <input
                type="number"
                min={1}
                max={form.type === 'percent' ? 90 : 500}
                value={form.value}
                onChange={(e) => setForm((f) => ({ ...f, value: Math.max(0, Number(e.target.value) || 0) }))}
                className={`${InputClass} font-mono-num`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Min. (€)' : 'Min Spend'}
              </label>
              <input
                type="number"
                min={0}
                value={form.minSpend}
                onChange={(e) => setForm((f) => ({ ...f, minSpend: Math.max(0, Number(e.target.value) || 0) }))}
                className={`${InputClass} font-mono-num`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Zielgruppe' : 'Audience'}
              </label>
              <select
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value as OfferAudience }))}
                className={InputClass}
              >
                {(Object.keys(AUDIENCE_LABELS) as OfferAudience[]).map((aud) => (
                  <option key={aud} value={aud}>
                    {isDe ? AUDIENCE_LABELS[aud].de : AUDIENCE_LABELS[aud].en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Max. Einlösungen' : 'Usage Limit'}
              </label>
              <input
                type="number"
                min={0}
                value={form.usageLimit}
                onChange={(e) => setForm((f) => ({ ...f, usageLimit: Math.max(0, Number(e.target.value) || 0) }))}
                placeholder="0 = ∞"
                className={`${InputClass} font-mono-num`}
              />
            </div>
            {form.type === 'percent' && (
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {isDe ? 'Deckel (€)' : 'Max Cap (€)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.maxDiscount}
                  onChange={(e) => setForm((f) => ({ ...f, maxDiscount: Math.max(0, Number(e.target.value) || 0) }))}
                  placeholder="0 = ∞"
                  className={`${InputClass} font-mono-num`}
                />
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Gültig ab' : 'Valid From'}
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Gültig bis' : 'Valid Until'}
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                className={InputClass}
              />
            </div>
          </div>

          {/* Service scope */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2]">
                {isDe ? 'Leistungen (leer = alle Behandlungen)' : 'Eligible Treatments (empty = all)'}
              </label>
              {form.serviceIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, serviceIds: [] }))}
                  className="text-[11px] text-[#087D57] dark:text-[#20D995] hover:underline cursor-pointer"
                >
                  {isDe ? 'Alle zulassen' : 'Clear scope'}
                </button>
              )}
            </div>
            <div className="max-h-36 overflow-y-auto grid grid-cols-1 gap-1 p-2 rounded-xl glass-subtle">
              {data.services
                .filter((s) => s.active)
                .map((s) => {
                  const checked = form.serviceIds.includes(s.id);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => toggleServiceScope(s.id)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995] font-medium'
                          : 'text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{isDe ? s.nameDe : s.nameEn}</span>
                      <span className="font-mono-num shrink-0">{formatCurrency(s.price, language)}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 p-3 rounded-xl glass-subtle cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                className="accent-[#087D57]"
              />
              <span className="text-xs font-medium text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Sofort aktivieren' : 'Activate immediately'}
              </span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-xl glass-subtle cursor-pointer">
              <input
                type="checkbox"
                checked={form.featuredOnWebsite}
                onChange={(e) => setForm((f) => ({ ...f, featuredOnWebsite: e.target.checked }))}
                className="accent-[#D99A18]"
              />
              <span className="text-xs font-medium text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Auf Website bewerben' : 'Feature on public website'}
              </span>
            </label>
          </div>
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteOffer(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title={isDe ? 'Angebot löschen?' : 'Delete Offer?'}
        message={
          deleteTarget
            ? isDe
              ? `Der Code ${deleteTarget.code} wird dauerhaft entfernt.`
              : `Promo code ${deleteTarget.code} will be permanently removed.`
            : ''
        }
        confirmLabel={isDe ? 'Löschen' : 'Delete'}
        cancelLabel={isDe ? 'Abbrechen' : 'Cancel'}
        destructive
      />
    </div>
  );
};
