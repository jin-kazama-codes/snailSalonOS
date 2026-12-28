import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Gift,
  Repeat,
  Plus,
  Minus,
  Trash2,
  Search,
  Copy,
  Check,
  Sparkles,
  Crown,
  Printer,
  Pause,
  Play,
  XCircle,
  CheckCircle2,
  CreditCard,
  Award,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { GiftCardStatus, PaymentMethod } from '../../types';
import {
  formatCurrency,
  formatCurrencyExact,
  formatDate,
  localizeBranchName,
  localizeSalonName,
} from '../../utils/format';
import { getMainBranchId } from '../../utils/branches';
import {
  EmptyState,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
} from '../common/UI';

type PosTab = 'pos' | 'gift_cards' | 'memberships';

export const GiftCardsPosModule: React.FC = () => {
  const {
    data,
    language,
    t,
    selectedBranchId,
    setActivePlan,
    issueGiftCard,
    redeemGiftCard,
    deleteGiftCard,
    addMembershipPlan,
    enrollCustomerMembership,
    useMembershipVisit,
    updateMembershipStatus,
    completeRetailPosSale,
    showToast,
  } = useSalon();

  const isDe = language === 'de';
  const isPro = data.activePlan === 'professional';
  const salonName = localizeSalonName(data.settings.salonName, language);

  const [tab, setTab] = useState<PosTab>('pos');

  // --- POS State ---
  const [prodSearch, setProdSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [posCustomerId, setPosCustomerId] = useState('');
  const [posMethod, setPosMethod] = useState<PaymentMethod>('card');
  const [posDiscount, setPosDiscount] = useState(0);
  const [posGiftCode, setPosGiftCode] = useState('');
  const [receiptModal, setReceiptModal] = useState<{
    ref: string;
    items: Array<{ name: string; qty: number; price: number }>;
    subtotal: number;
    discount: number;
    giftApplied: number;
    total: number;
    method: PaymentMethod;
    customerName?: string;
    pointsEarned: number;
  } | null>(null);

  // --- Gift Cards State ---
  const [gcFilter, setGcFilter] = useState<'all' | GiftCardStatus>('all');
  const [issueOpen, setIssueOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [redeemModal, setRedeemModal] = useState<{ id: string; code: string; balance: number } | null>(null);
  const [redeemAmount, setRedeemAmount] = useState(0);
  const [gcForm, setGcForm] = useState({
    recipientName: '',
    recipientEmail: '',
    senderName: '',
    message: '',
    initialAmount: 100,
    branchId: selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches),
  });

  // --- Memberships State ---
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [newPlanOpen, setNewPlanOpen] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    planId: data.membershipPlans?.[0]?.id || '',
    customerId: data.customers[0]?.id || '',
    branchId: selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches),
  });
  const [planForm, setPlanForm] = useState({
    nameDe: '',
    nameEn: '',
    monthlyPrice: 99,
    includedVisitsPerMonth: 2,
    perksDe: '',
    perksEn: '',
  });

  // Scoped Data
  const branchGiftCards = useMemo(
    () =>
      (data.giftCards || []).filter((g) =>
        selectedBranchId === 'all' ? true : g.branchId === selectedBranchId
      ),
    [data.giftCards, selectedBranchId]
  );

  const filteredGiftCards = useMemo(
    () =>
      branchGiftCards.filter((g) => (gcFilter === 'all' ? true : g.status === gcFilter)),
    [branchGiftCards, gcFilter]
  );

  const branchMemberships = useMemo(
    () =>
      (data.customerMemberships || []).filter((m) =>
        selectedBranchId === 'all' ? true : m.branchId === selectedBranchId
      ),
    [data.customerMemberships, selectedBranchId]
  );

  const posRevenue = useMemo(
    () =>
      data.payments
        .filter(
          (p) =>
            (selectedBranchId === 'all' || p.branchId === selectedBranchId) &&
            p.type !== 'refund' &&
            (p.descriptionEn.includes('Retail POS') ||
              p.descriptionEn.includes('Gift Card') ||
              p.descriptionEn.includes('Membership'))
        )
        .reduce((s, p) => s + p.amount, 0),
    [data.payments, selectedBranchId]
  );

  const giftCardLiability = useMemo(
    () =>
      branchGiftCards
        .filter((g) => g.status === 'active')
        .reduce((s, g) => s + g.balance, 0),
    [branchGiftCards]
  );

  const activeMembershipsCount = useMemo(
    () => branchMemberships.filter((m) => m.status === 'active').length,
    [branchMemberships]
  );

  const mrr = useMemo(
    () =>
      branchMemberships
        .filter((m) => m.status === 'active')
        .reduce((s, m) => {
          const plan = (data.membershipPlans || []).find((p) => p.id === m.planId);
          return s + (plan?.priceMonthly || 0);
        }, 0),
    [branchMemberships, data.membershipPlans]
  );

  // POS derived
  const retailProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return data.inventory.filter((p) => {
      if (p.category === 'equipment') return false;
      if (!q) return true;
      return `${p.nameDe} ${p.nameEn} ${p.supplier} ${p.sku}`.toLowerCase().includes(q);
    });
  }, [data.inventory, prodSearch]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([productId, quantity]) => {
          const product = data.inventory.find((p) => p.id === productId);
          return product ? { product, quantity } : null;
        })
        .filter(Boolean) as Array<{ product: (typeof data.inventory)[number]; quantity: number }>,
    [cart, data.inventory]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((s, i) => s + i.product.sellingPrice * i.quantity, 0),
    [cartItems]
  );

  const matchedPosGiftCard = useMemo(() => {
    const code = posGiftCode.trim().toUpperCase();
    if (!code) return null;
    return (
      (data.giftCards || []).find(
        (g) => g.code.toUpperCase() === code && g.status === 'active' && g.balance > 0
      ) || null
    );
  }, [posGiftCode, data.giftCards]);

  const safeDiscount = Math.min(cartSubtotal, Math.max(0, posDiscount));
  const afterDiscount = Math.max(0, cartSubtotal - safeDiscount);
  const giftAppliedPreview = matchedPosGiftCard
    ? Math.min(matchedPosGiftCard.balance, afterDiscount)
    : 0;
  const amountDueNow = Math.max(0, Math.round((afterDiscount - giftAppliedPreview) * 100) / 100);
  const selectedPosCustomer = data.customers.find((c) => c.id === posCustomerId);
  const pointsPreview = selectedPosCustomer ? Math.floor(afterDiscount) : 0;

  const updateCartQty = (productId: string, delta: number, maxStock: number) => {
    setCart((prev) => {
      const next = Math.max(0, Math.min(maxStock, (prev[productId] || 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleCheckout = () => {
    if (!isPro) {
      showToast(
        isDe
          ? 'Bitte wechseln Sie zum Professional-Paket für den Retail-POS Checkout.'
          : 'Please switch to the Professional plan to complete Retail POS sales.',
        'warning'
      );
      return;
    }
    if (cartItems.length === 0) return;
    const payload = cartItems.map((i) => ({ productId: i.product.id, quantity: i.quantity }));
    const res = completeRetailPosSale(
      payload,
      posMethod,
      safeDiscount,
      posCustomerId || undefined,
      matchedPosGiftCard ? matchedPosGiftCard.code : undefined
    );
    setReceiptModal({
      ref: res.receiptRef,
      items: cartItems.map((i) => ({
        name: isDe ? i.product.nameDe : i.product.nameEn,
        qty: i.quantity,
        price: i.product.sellingPrice * i.quantity,
      })),
      subtotal: cartSubtotal,
      discount: safeDiscount,
      giftApplied: giftAppliedPreview,
      total: amountDueNow,
      method: posMethod,
      customerName: selectedPosCustomer?.name,
      pointsEarned: res.pointsEarned,
    });
    setCart({});
    setPosDiscount(0);
    setPosGiftCode('');
  };

  const handleIssueGiftCard = () => {
    if (!gcForm.recipientName.trim() || gcForm.initialAmount <= 0) return;
    const created = issueGiftCard({
      recipientName: gcForm.recipientName.trim(),
      recipientEmail: gcForm.recipientEmail.trim() || 'guest@example.com',
      senderName: gcForm.senderName.trim() || salonName,
      message: gcForm.message.trim(),
      initialValue: gcForm.initialAmount,
      currency: 'EUR',
      branchId: gcForm.branchId,
    });
    if (created) {
      setIssueOpen(false);
      setGcForm({
        recipientName: '',
        recipientEmail: '',
        senderName: '',
        message: '',
        initialAmount: 100,
        branchId: selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches),
      });
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(isDe ? `Code ${code} kopiert` : `Code ${code} copied`, 'info');
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleRedeemConfirm = () => {
    if (!redeemModal || redeemAmount <= 0) return;
    const ok = redeemGiftCard(redeemModal.id, redeemAmount);
    if (ok) {
      setRedeemModal(null);
      setRedeemAmount(0);
    }
  };

  const handleEnroll = () => {
    if (!enrollForm.planId || !enrollForm.customerId) return;
    const created = enrollCustomerMembership(
      enrollForm.planId,
      enrollForm.customerId,
      enrollForm.branchId
    );
    if (created) setEnrollOpen(false);
  };

  const handleCreatePlan = () => {
    if (!planForm.nameEn.trim() && !planForm.nameDe.trim()) return;
    addMembershipPlan({
      nameDe: planForm.nameDe.trim() || planForm.nameEn.trim(),
      nameEn: planForm.nameEn.trim() || planForm.nameDe.trim(),
      priceMonthly: Math.max(10, planForm.monthlyPrice),
      includedVisits: Math.max(1, planForm.includedVisitsPerMonth),
      discountPercent: 10,
      descriptionDe: planForm.perksDe.trim() || planForm.perksEn.trim(),
      descriptionEn: planForm.perksEn.trim() || planForm.perksDe.trim(),
    });
    setNewPlanOpen(false);
    setPlanForm({
      nameDe: '',
      nameEn: '',
      monthlyPrice: 99,
      includedVisitsPerMonth: 2,
      perksDe: '',
      perksEn: '',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={isDe ? 'Gutscheine, Abos & Retail POS' : 'Gift Cards, Memberships & Retail POS'}
        subtitle={
          isDe
            ? 'Produktverkauf mit Treuepunkten, digitale Geschenkgutscheine und wiederkehrende Salon-Abos.'
            : 'Retail checkout with loyalty points, digital gift vouchers, and recurring salon memberships.'
        }
        actions={
          <>
            {tab === 'gift_cards' && (
              <PrimaryButton onClick={() => setIssueOpen(true)}>
                <Plus className="w-4 h-4" />
                {isDe ? 'Gutschein ausstellen' : 'Issue Gift Card'}
              </PrimaryButton>
            )}
            {tab === 'memberships' && (
              <>
                <SecondaryButton onClick={() => setNewPlanOpen(true)}>
                  <Plus className="w-3.5 h-3.5" />
                  {isDe ? 'Neues Abo-Modell' : 'New Plan'}
                </SecondaryButton>
                <PrimaryButton onClick={() => setEnrollOpen(true)}>
                  <Plus className="w-4 h-4" />
                  {isDe ? 'Kunde anmelden' : 'Enroll Customer'}
                </PrimaryButton>
              </>
            )}
          </>
        }
      />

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
                  ? 'Highlight im Professional-Paket'
                  : 'Featured in the Professional Package'}
              </p>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5 max-w-2xl">
                {isDe
                  ? 'Digitale Gutscheine, monatliche Mitgliedschaften und der integrierte Retail-POS Checkout sind exklusiv im Professional-Paket aktiv. Sie können alle Daten ansehen – wechseln Sie für aktive Buchungen auf Professional.'
                  : 'Digital Gift Cards, monthly Memberships, and Retail POS checkout are unlocked in the Professional package. Preview your setup below or switch to Professional to start issuing and selling.'}
              </p>
            </div>
          </div>
          <PrimaryButton onClick={() => setActivePlan('professional')} className="shrink-0">
            <Sparkles className="w-4 h-4" />
            {isDe ? 'Auf Professional wechseln' : 'Switch to Professional'}
          </PrimaryButton>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'POS-, Gutschein- & Abo-Umsatz' : 'POS, Gift & Abo Revenue'}
          </p>
          <p className="font-mono-num text-2xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1.5">
            {formatCurrency(posRevenue, language)}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Offenes Gutschein-Guthaben' : 'Active Gift Card Liability'}
          </p>
          <p className="font-mono-num text-2xl font-medium text-[#9A6B0A] dark:text-[#FFB020] mt-1.5">
            {formatCurrency(giftCardLiability, language)}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Aktive Mitgliedschaften' : 'Active Memberships'}
          </p>
          <p className="font-mono-num text-2xl font-medium text-[#087D57] dark:text-[#20D995] mt-1.5">
            {activeMembershipsCount}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Monatl. Abo-Umsatz (MRR)' : 'Monthly Recurring Revenue'}
          </p>
          <p className="font-mono-num text-2xl font-medium text-[#4D7A22] dark:text-[#B7FF4A] mt-1.5">
            {formatCurrency(mrr, language)}
          </p>
        </GlassCard>
      </div>

      {/* Tabs */}
      <div className="flex items-center p-1 rounded-xl glass-subtle w-fit overflow-x-auto">
        {(
          [
            { id: 'pos' as const, icon: ShoppingBag, label: isDe ? 'Retail POS Kasse' : 'Retail POS Checkout' },
            { id: 'gift_cards' as const, icon: Gift, label: isDe ? 'Digitale Gutscheine' : 'Digital Gift Cards' },
            { id: 'memberships' as const, icon: Repeat, label: isDe ? 'Mitgliedschaften' : 'Memberships' },
          ]
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                  : 'text-[#718078] dark:text-[#9BAFA2]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Retail POS Checkout */}
      {tab === 'pos' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Product Catalog */}
          <div className="xl:col-span-7 space-y-4">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#718078] dark:text-[#9BAFA2]" />
              <input
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder={isDe ? 'Produkt, Marke oder SKU suchen…' : 'Search product, brand, or SKU…'}
                className={`${InputClass} pl-9 py-2.5 text-xs`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {retailProducts.map((prod) => {
                const inCart = cart[prod.id] || 0;
                const outOfStock = prod.stock <= 0;
                return (
                  <GlassCard
                    key={prod.id}
                    className={`p-4 flex flex-col justify-between gap-3 ${
                      outOfStock ? 'opacity-55' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2] truncate">
                          {prod.supplier}
                        </span>
                        <span
                          className={`text-[10px] font-mono-num shrink-0 ${
                            prod.stock <= prod.minStock
                              ? 'text-[#B4434B] dark:text-[#E06C75]'
                              : 'text-[#087D57] dark:text-[#20D995]'
                          }`}
                        >
                          {prod.stock} {isDe ? 'Stk.' : 'left'}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-1 leading-snug line-clamp-2">
                        {isDe ? prod.nameDe : prod.nameEn}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#294438]/10 dark:border-white/8">
                      <span className="font-mono-num text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                        {formatCurrencyExact(prod.sellingPrice, language)}
                      </span>
                      {inCart === 0 ? (
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => updateCartQty(prod.id, 1, prod.stock)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#087D57] text-white dark:bg-[#20D995] dark:text-[#080D0B] text-xs font-medium disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {isDe ? 'Dazu' : 'Add'}
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 bg-[#EAF0E6] dark:bg-[#17271F] rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(prod.id, -1, prod.stock)}
                            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono-num text-xs font-semibold w-5 text-center">
                            {inCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(prod.id, 1, prod.stock)}
                            disabled={inCart >= prod.stock}
                            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-white dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>

          {/* Checkout Cart */}
          <GlassCard className="xl:col-span-5 p-5 space-y-4 sticky top-20">
            <div className="flex items-center justify-between border-b border-[#294438]/12 dark:border-white/8 pb-3">
              <h2 className="font-display text-xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Warenkorb' : 'POS Cart'}
              </h2>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart({})}
                  className="text-xs text-[#B4434B] dark:text-[#E06C75] hover:underline cursor-pointer"
                >
                  {isDe ? 'Leeren' : 'Clear'}
                </button>
              )}
            </div>

            {cartItems.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#718078] dark:text-[#9BAFA2]">
                <ShoppingBag className="w-7 h-7 mx-auto mb-2 opacity-40" />
                {isDe
                  ? 'Wählen Sie links Produkte aus, um einen Verkauf zu starten.'
                  : 'Select products on the left to build a retail sale.'}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {cartItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-xl glass-subtle"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#17251D] dark:text-[#F4F7F3] truncate">
                        {isDe ? product.nameDe : product.nameEn}
                      </p>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] font-mono-num">
                        {quantity} × {formatCurrencyExact(product.sellingPrice, language)}
                      </p>
                    </div>
                    <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3] shrink-0">
                      {formatCurrencyExact(product.sellingPrice * quantity, language)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Attach Customer for Loyalty */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />
                {isDe ? 'Kunde für Treuepunkte (optional)' : 'Attach Customer for Loyalty (optional)'}
              </label>
              <select
                value={posCustomerId}
                onChange={(e) => setPosCustomerId(e.target.value)}
                className={`${InputClass} text-xs py-2`}
              >
                <option value="">{isDe ? 'Laufkundschaft (keine Punkte)' : 'Walk-in guest (no points)'}</option>
                {data.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.loyaltyPoints || 0} {isDe ? 'Pkt.' : 'pts'})
                  </option>
                ))}
              </select>
              {selectedPosCustomer && pointsPreview > 0 && (
                <p className="text-[11px] text-[#087D57] dark:text-[#20D995]">
                  {isDe
                    ? `Sammelt +${pointsPreview} Punkte mit diesem Einkauf (€1 = 1 Pkt.)`
                    : `Earns +${pointsPreview} loyalty pts on this sale (€1 = 1 pt)`}
                </p>
              )}
            </div>

            {/* Discount + Gift Card Redemption */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                  {isDe ? 'Rabatt (€)' : 'Discount (€)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={cartSubtotal}
                  value={posDiscount}
                  onChange={(e) => setPosDiscount(Math.max(0, Number(e.target.value) || 0))}
                  className={`${InputClass} text-xs py-2`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                  {isDe ? 'Gutschein-Code' : 'Gift Card Code'}
                </label>
                <input
                  value={posGiftCode}
                  onChange={(e) => setPosGiftCode(e.target.value.toUpperCase())}
                  placeholder="GC-2026-..."
                  className={`${InputClass} text-xs py-2 uppercase font-mono-num`}
                />
              </div>
            </div>
            {posGiftCode.trim() && (
              <p
                className={`text-[11px] ${
                  matchedPosGiftCard
                    ? 'text-[#087D57] dark:text-[#20D995]'
                    : 'text-[#B4434B] dark:text-[#E06C75]'
                }`}
              >
                {matchedPosGiftCard
                  ? isDe
                    ? `Gutschein aktiv · Guthaben ${formatCurrencyExact(
                        matchedPosGiftCard.balance,
                        language
                      )} (−${formatCurrencyExact(giftAppliedPreview, language)})`
                    : `Gift card active · Balance ${formatCurrencyExact(
                        matchedPosGiftCard.balance,
                        language
                      )} (−${formatCurrencyExact(giftAppliedPreview, language)})`
                  : isDe
                  ? 'Kein aktiver Gutschein mit diesem Code gefunden.'
                  : 'No active gift card found with this code.'}
              </p>
            )}

            {/* Payment Method */}
            <div>
              <label className="block text-[11px] font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.cashflow.paymentMethod}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['card', 'cash', 'bank_transfer'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPosMethod(m)}
                    className={`py-2 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                      posMethod === m
                        ? 'bg-[#101B16] text-white border-[#101B16] dark:bg-[#FFB020] dark:text-[#080D0B] dark:border-[#FFB020]'
                        : 'glass-subtle border-transparent text-[#4A5A51] dark:text-[#9BAFA2]'
                    }`}
                  >
                    {t.status.method[m]}
                  </button>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="pt-3 border-t border-[#294438]/12 dark:border-white/8 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#718078] dark:text-[#9BAFA2]">
                <span>{isDe ? 'Zwischensumme' : 'Subtotal'}</span>
                <span className="font-mono-num">{formatCurrencyExact(cartSubtotal, language)}</span>
              </div>
              {safeDiscount > 0 && (
                <div className="flex justify-between text-[#087D57] dark:text-[#20D995]">
                  <span>{isDe ? 'Rabatt' : 'Discount'}</span>
                  <span className="font-mono-num">−{formatCurrencyExact(safeDiscount, language)}</span>
                </div>
              )}
              {giftAppliedPreview > 0 && (
                <div className="flex justify-between text-[#9A6B0A] dark:text-[#FFB020]">
                  <span>{isDe ? 'Gutschein' : 'Gift Card'}</span>
                  <span className="font-mono-num">
                    −{formatCurrencyExact(giftAppliedPreview, language)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 text-base font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                <span>{isDe ? 'Zu zahlen' : 'Total Due'}</span>
                <span className="font-mono-num">{formatCurrencyExact(amountDueNow, language)}</span>
              </div>
            </div>

            <PrimaryButton
              className="w-full py-3 justify-center"
              disabled={cartItems.length === 0}
              onClick={handleCheckout}
            >
              <CreditCard className="w-4 h-4" />
              {isDe ? 'Verkauf abschließen' : 'Complete Sale'}
            </PrimaryButton>
          </GlassCard>
        </div>
      )}

      {/* TAB 2: Digital Gift Cards */}
      {tab === 'gift_cards' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['all', 'active', 'redeemed', 'expired'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setGcFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                  gcFilter === st
                    ? 'bg-[#101B16] text-white dark:bg-[#FFB020] dark:text-[#080D0B]'
                    : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2]'
                }`}
              >
                {st === 'all'
                  ? t.common.all
                  : st === 'active'
                  ? isDe
                    ? 'Aktiv'
                    : 'Active'
                  : st === 'redeemed'
                  ? isDe
                    ? 'Eingelöst'
                    : 'Redeemed'
                  : isDe
                  ? 'Abgelaufen'
                  : 'Expired'}
              </button>
            ))}
          </div>

          {filteredGiftCards.length === 0 ? (
            <GlassCard>
              <EmptyState
                icon={<Gift className="w-5 h-5" />}
                title={isDe ? 'Keine Gutscheine gefunden' : 'No gift cards found'}
                description={
                  isDe
                    ? 'Stellen Sie einen neuen digitalen Geschenkgutschein aus.'
                    : 'Issue a new digital gift card to get started.'
                }
              />
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredGiftCards.map((gc) => {
                const branch = data.branches.find((b) => b.id === gc.branchId);
                const pct =
                  gc.initialValue > 0
                    ? Math.round((gc.balance / gc.initialValue) * 100)
                    : 0;
                return (
                  <GlassCard key={gc.id} className="overflow-hidden flex flex-col">
                    {/* Premium Card Face */}
                    <div className="p-5 bg-gradient-to-br from-[#0F261D] via-[#101B16] to-[#2B2412] text-[#F4F7F3] relative">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.18em] text-[#FFB020] font-semibold">
                            {salonName}
                          </p>
                          <p className="font-display text-lg font-semibold mt-0.5">
                            {gc.recipientName}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] uppercase tracking-wider font-semibold ${
                            gc.status === 'active'
                              ? 'text-[#20D995]'
                              : gc.status === 'redeemed'
                              ? 'text-[#9BAFA2]'
                              : 'text-[#E06C75]'
                          }`}
                        >
                          {gc.status === 'active'
                            ? isDe
                              ? 'Aktiv'
                              : 'Active'
                            : gc.status === 'redeemed'
                            ? isDe
                              ? 'Eingelöst'
                              : 'Redeemed'
                            : isDe
                            ? 'Abgelaufen'
                            : 'Expired'}
                        </span>
                      </div>

                      <div className="mt-5 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-[#9BAFA2] uppercase tracking-wider">
                            {isDe ? 'Restguthaben' : 'Remaining Balance'}
                          </p>
                          <p className="font-mono-num text-2xl font-semibold text-[#F4F7F3]">
                            {formatCurrencyExact(gc.balance, language)}
                            <span className="text-xs font-normal text-[#9BAFA2] ml-1.5">
                              / {formatCurrency(gc.initialValue, language)}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(gc.code)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-[11px] font-mono-num text-[#F4F7F3] transition-colors cursor-pointer"
                        >
                          {copiedCode === gc.code ? (
                            <Check className="w-3 h-3 text-[#20D995]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {gc.code}
                        </button>
                      </div>

                      <div className="mt-3 h-1.5 rounded-full bg-white/12 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#20D995] to-[#FFB020] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3 text-xs">
                      <div className="space-y-1 text-[#4A5A51] dark:text-[#9BAFA2]">
                        {gc.message && (
                          <p className="italic text-[#17251D] dark:text-[#F4F7F3]">
                            “{gc.message}”
                          </p>
                        )}
                        <p>
                          {isDe ? 'Von' : 'From'}: <span className="font-medium">{gc.senderName}</span>
                          {branch ? ` · ${localizeBranchName(branch.name, language)}` : ''}
                        </p>
                        <p className="text-[11px] font-mono-num">
                          {isDe ? 'Gültig bis' : 'Expires'}: {formatDate(gc.expiresAt, language, 'medium')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#294438]/10 dark:border-white/8">
                        <button
                          type="button"
                          onClick={() => deleteGiftCard(gc.id)}
                          className="p-1.5 rounded-lg text-[#718078] hover:text-[#B4434B] hover:bg-[#B4434B]/10 cursor-pointer"
                          aria-label={t.common.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {gc.status === 'active' && gc.balance > 0 && (
                          <SecondaryButton
                            onClick={() => {
                              setRedeemModal({ id: gc.id, code: gc.code, balance: gc.balance });
                              setRedeemAmount(Math.min(50, gc.balance));
                            }}
                          >
                            {isDe ? 'Guthaben einlösen' : 'Redeem Balance'}
                          </SecondaryButton>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Memberships */}
      {tab === 'memberships' && (
        <div className="space-y-6">
          {/* Plan Templates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(data.membershipPlans || []).map((plan) => (
              <GlassCard key={plan.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                      {isDe ? plan.nameDe : plan.nameEn}
                    </h3>
                    <span className="font-mono-num text-lg font-bold text-[#087D57] dark:text-[#20D995]">
                      {formatCurrency(plan.priceMonthly, language)}
                      <span className="text-[11px] font-normal text-[#718078] dark:text-[#9BAFA2]">
                        /{isDe ? 'Monat' : 'mo'}
                      </span>
                    </span>
                  </div>
                  <p className="text-xs text-[#9A6B0A] dark:text-[#FFB020] font-medium mt-1">
                    {plan.includedVisits}{' '}
                    {isDe ? 'Besuche / Monat inklusive' : 'visits / month included'}
                    {plan.discountPercent > 0
                      ? ` · ${plan.discountPercent}% ${isDe ? 'Retail-Rabatt' : 'retail off'}`
                      : ''}
                  </p>
                  <p className="mt-3 text-xs text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995] shrink-0 mt-0.5" />
                    <span>{isDe ? plan.descriptionDe : plan.descriptionEn}</span>
                  </p>
                </div>
                <SecondaryButton
                  onClick={() => {
                    setEnrollForm((f) => ({ ...f, planId: plan.id }));
                    setEnrollOpen(true);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isDe ? 'Mitglied einschreiben' : 'Enroll Member'}
                </SecondaryButton>
              </GlassCard>
            ))}
          </div>

          {/* Active Subscribers */}
          <GlassCard className="overflow-hidden">
            <div className="px-5 py-4 border-b border-[#294438]/12 dark:border-white/8 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'Aktive & pausierte Mitglieder' : 'Subscribed Members'}
              </h3>
              <span className="text-xs text-[#718078] dark:text-[#9BAFA2] font-mono-num">
                {branchMemberships.length} {isDe ? 'Einträge' : 'records'}
              </span>
            </div>
            {branchMemberships.length === 0 ? (
              <EmptyState
                icon={<Repeat className="w-5 h-5" />}
                title={isDe ? 'Noch keine Mitgliedschaften' : 'No memberships yet'}
                description={
                  isDe
                    ? 'Melden Sie Stammkunden für wiederkehrenden Salon-Umsatz an.'
                    : 'Enroll loyal guests for predictable monthly revenue.'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#294438]/12 dark:border-white/8 text-[#718078] dark:text-[#9BAFA2]">
                      <th className="py-3 px-4 font-medium">{isDe ? 'Kunde' : 'Customer'}</th>
                      <th className="py-3 px-4 font-medium">{isDe ? 'Abo-Modell' : 'Plan'}</th>
                      <th className="py-3 px-4 font-medium">{isDe ? 'Besuche (Monat)' : 'Monthly Usage'}</th>
                      <th className="py-3 px-4 font-medium">{isDe ? 'Nächste Abbuchung' : 'Next Billing'}</th>
                      <th className="py-3 px-4 font-medium">{t.common.status}</th>
                      <th className="py-3 px-4 font-medium text-right">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#294438]/10 dark:divide-white/[0.06]">
                    {branchMemberships.map((m) => {
                      const cust = data.customers.find((c) => c.id === m.customerId);
                      const plan = (data.membershipPlans || []).find((p) => p.id === m.planId);
                      const branch = data.branches.find((b) => b.id === m.branchId);
                      const maxV = plan?.includedVisits || 1;
                      const pct = Math.min(100, Math.round((m.usedVisitsThisMonth / maxV) * 100));
                      return (
                        <tr key={m.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                              {cust?.name || m.customerId}
                            </p>
                            {branch && (
                              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] inline-flex items-center gap-1">
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: branch.accentColor }}
                                />
                                {localizeBranchName(branch.name, language)}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-[#17251D] dark:text-[#F4F7F3]">
                            {plan ? (isDe ? plan.nameDe : plan.nameEn) : '—'}
                            {plan && (
                              <span className="ml-1.5 font-mono-num text-[#718078] dark:text-[#9BAFA2]">
                                ({formatCurrency(plan.priceMonthly, language)}/{isDe ? 'M' : 'mo'})
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 min-w-[140px]">
                            <div className="flex items-center justify-between text-[11px] font-mono-num mb-1">
                              <span>
                                {m.usedVisitsThisMonth} / {maxV}
                              </span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#DFE8DF] dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-[#087D57] dark:bg-[#20D995] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono-num text-[#718078] dark:text-[#9BAFA2] whitespace-nowrap">
                            {formatDate(m.nextBillingDate, language, 'medium')}
                          </td>
                          <td className="py-3 px-4 font-medium">
                            <span
                              className={
                                m.status === 'active'
                                  ? 'text-[#087D57] dark:text-[#20D995]'
                                  : m.status === 'paused'
                                  ? 'text-[#9A6B0A] dark:text-[#FFB020]'
                                  : 'text-[#B4434B] dark:text-[#E06C75]'
                              }
                            >
                              {m.status === 'active'
                                ? isDe
                                  ? 'Aktiv'
                                  : 'Active'
                                : m.status === 'paused'
                                ? isDe
                                  ? 'Pausiert'
                                  : 'Paused'
                                : isDe
                                ? 'Beendet'
                                : 'Cancelled'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              {m.status === 'active' && m.usedVisitsThisMonth < maxV && (
                                <button
                                  type="button"
                                  onClick={() => useMembershipVisit(m.id)}
                                  className="px-2.5 py-1 rounded-lg bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995] font-medium hover:opacity-85 whitespace-nowrap cursor-pointer"
                                >
                                  {isDe ? '+ Besuch' : 'Log Visit'}
                                </button>
                              )}
                              {m.status === 'active' && (
                                <button
                                  type="button"
                                  onClick={() => updateMembershipStatus(m.id, 'paused')}
                                  className="p-1.5 rounded-lg text-[#9A6B0A] hover:bg-[#D99A18]/12 cursor-pointer"
                                  title={isDe ? 'Pausieren' : 'Pause'}
                                >
                                  <Pause className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {m.status === 'paused' && (
                                <button
                                  type="button"
                                  onClick={() => updateMembershipStatus(m.id, 'active')}
                                  className="p-1.5 rounded-lg text-[#087D57] hover:bg-[#087D57]/12 cursor-pointer"
                                  title={isDe ? 'Fortsetzen' : 'Resume'}
                                >
                                  <Play className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {m.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  onClick={() => updateMembershipStatus(m.id, 'cancelled')}
                                  className="p-1.5 rounded-lg text-[#B4434B] hover:bg-[#B4434B]/12 cursor-pointer"
                                  title={isDe ? 'Beenden' : 'Cancel'}
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Printable Receipt Modal */}
      <Modal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title={isDe ? 'POS-Beleg' : 'Retail POS Receipt'}
        maxWidth="max-w-sm"
      >
        {receiptModal && (
          <div className="space-y-4 text-xs">
            <div className="text-center pb-3 border-b border-dashed border-[#294438]/25 dark:border-white/20">
              <p className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {salonName}
              </p>
              <p className="font-mono-num text-[#718078] dark:text-[#9BAFA2]">{receiptModal.ref}</p>
              {receiptModal.customerName && (
                <p className="mt-1 text-[#4A5A51] dark:text-[#9BAFA2]">{receiptModal.customerName}</p>
              )}
            </div>
            <div className="space-y-1.5">
              {receiptModal.items.map((it) => (
                <div key={it.name} className="flex justify-between">
                  <span>
                    {it.qty}× {it.name}
                  </span>
                  <span className="font-mono-num">{formatCurrencyExact(it.price, language)}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-dashed border-[#294438]/25 dark:border-white/20 space-y-1">
              {receiptModal.discount > 0 && (
                <div className="flex justify-between text-[#087D57] dark:text-[#20D995]">
                  <span>{isDe ? 'Rabatt' : 'Discount'}</span>
                  <span className="font-mono-num">
                    −{formatCurrencyExact(receiptModal.discount, language)}
                  </span>
                </div>
              )}
              {receiptModal.giftApplied > 0 && (
                <div className="flex justify-between text-[#9A6B0A] dark:text-[#FFB020]">
                  <span>{isDe ? 'Gutschein' : 'Gift Card'}</span>
                  <span className="font-mono-num">
                    −{formatCurrencyExact(receiptModal.giftApplied, language)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-sm text-[#17251D] dark:text-[#F4F7F3]">
                <span>{t.common.total}</span>
                <span className="font-mono-num">
                  {formatCurrencyExact(receiptModal.total, language)}
                </span>
              </div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                {t.status.method[receiptModal.method]}
                {receiptModal.pointsEarned > 0
                  ? ` · +${receiptModal.pointsEarned} ${isDe ? 'Treuepunkte' : 'loyalty pts'}`
                  : ''}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <SecondaryButton onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" />
                {isDe ? 'Drucken' : 'Print'}
              </SecondaryButton>
              <PrimaryButton onClick={() => setReceiptModal(null)}>
                {t.common.close}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Issue Gift Card Modal */}
      <Modal
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        title={isDe ? 'Digitalen Gutschein ausstellen' : 'Issue Digital Gift Card'}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[50, 100, 150, 200].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setGcForm({ ...gcForm, initialAmount: amt })}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono-num font-medium border cursor-pointer ${
                  gcForm.initialAmount === amt
                    ? 'bg-[#101B16] text-white border-[#101B16] dark:bg-[#FFB020] dark:text-[#080D0B] dark:border-[#FFB020]'
                    : 'glass-subtle border-transparent text-[#4A5A51] dark:text-[#9BAFA2]'
                }`}
              >
                €{amt}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Betrag (€)' : 'Amount (€)'}
              </label>
              <input
                type="number"
                min={10}
                value={gcForm.initialAmount}
                onChange={(e) =>
                  setGcForm({ ...gcForm, initialAmount: Math.max(0, Number(e.target.value) || 0) })
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Filiale' : 'Branch'}
              </label>
              <select
                value={gcForm.branchId}
                onChange={(e) => setGcForm({ ...gcForm, branchId: e.target.value })}
                className={InputClass}
              >
                {data.branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {localizeBranchName(b.name, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Empfänger:in Name' : 'Recipient Name'}
            </label>
            <input
              value={gcForm.recipientName}
              onChange={(e) => setGcForm({ ...gcForm, recipientName: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'E-Mail' : 'Recipient Email'}
              </label>
              <input
                type="email"
                value={gcForm.recipientEmail}
                onChange={(e) => setGcForm({ ...gcForm, recipientEmail: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Von (Absender)' : 'Sender Name'}
              </label>
              <input
                value={gcForm.senderName}
                onChange={(e) => setGcForm({ ...gcForm, senderName: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Persönliche Nachricht' : 'Personal Message'}
            </label>
            <textarea
              rows={2}
              value={gcForm.message}
              onChange={(e) => setGcForm({ ...gcForm, message: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setIssueOpen(false)}>
              {t.common.cancel}
            </SecondaryButton>
            <PrimaryButton
              onClick={handleIssueGiftCard}
              disabled={!gcForm.recipientName.trim() || gcForm.initialAmount <= 0}
            >
              {isDe ? 'Ausstellen & verbuchen' : 'Issue & Record'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Redeem Gift Card Modal */}
      <Modal
        open={Boolean(redeemModal)}
        onClose={() => setRedeemModal(null)}
        title={isDe ? 'Gutschein-Guthaben einlösen' : 'Redeem Gift Card Balance'}
        maxWidth="max-w-sm"
      >
        {redeemModal && (
          <div className="space-y-4">
            <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2]">
              <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {redeemModal.code}
              </span>{' '}
              · {isDe ? 'Verfügbar:' : 'Available:'}{' '}
              <span className="font-mono-num">{formatCurrencyExact(redeemModal.balance, language)}</span>
            </p>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Betrag einlösen (€)' : 'Amount to redeem (€)'}
              </label>
              <input
                type="number"
                min={1}
                max={redeemModal.balance}
                value={redeemAmount}
                onChange={(e) =>
                  setRedeemAmount(Math.min(redeemModal.balance, Math.max(0, Number(e.target.value) || 0)))
                }
                className={InputClass}
              />
            </div>
            <div className="flex justify-end gap-2">
              <SecondaryButton onClick={() => setRedeemModal(null)}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton onClick={handleRedeemConfirm} disabled={redeemAmount <= 0}>
                {isDe ? 'Einlösen' : 'Redeem'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Enroll Customer Membership Modal */}
      <Modal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        title={isDe ? 'Kunde für Mitgliedschaft anmelden' : 'Enroll Customer in Membership'}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Abo-Modell' : 'Membership Plan'}
            </label>
            <select
              value={enrollForm.planId}
              onChange={(e) => setEnrollForm({ ...enrollForm, planId: e.target.value })}
              className={InputClass}
            >
              {(data.membershipPlans || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {isDe ? p.nameDe : p.nameEn} ({formatCurrency(p.priceMonthly, language)}/mo)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Kunde' : 'Customer'}
            </label>
            <select
              value={enrollForm.customerId}
              onChange={(e) => setEnrollForm({ ...enrollForm, customerId: e.target.value })}
              className={InputClass}
            >
              {data.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Filiale' : 'Branch'}
            </label>
            <select
              value={enrollForm.branchId}
              onChange={(e) => setEnrollForm({ ...enrollForm, branchId: e.target.value })}
              className={InputClass}
            >
              {data.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {localizeBranchName(b.name, language)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setEnrollOpen(false)}>
              {t.common.cancel}
            </SecondaryButton>
            <PrimaryButton onClick={handleEnroll}>
              {isDe ? 'Anmelden & berechnen' : 'Enroll & Bill'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* New Membership Plan Modal */}
      <Modal
        open={newPlanOpen}
        onClose={() => setNewPlanOpen(false)}
        title={isDe ? 'Neues Mitgliedschafts-Modell' : 'New Membership Plan'}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Name (DE)' : 'Name (DE)'}
              </label>
              <input
                value={planForm.nameDe}
                onChange={(e) => setPlanForm({ ...planForm, nameDe: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Name (EN)' : 'Name (EN)'}
              </label>
              <input
                value={planForm.nameEn}
                onChange={(e) => setPlanForm({ ...planForm, nameEn: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Monatspreis (€)' : 'Monthly Price (€)'}
              </label>
              <input
                type="number"
                min={10}
                value={planForm.monthlyPrice}
                onChange={(e) =>
                  setPlanForm({ ...planForm, monthlyPrice: Math.max(10, Number(e.target.value) || 0) })
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Besuche / Monat' : 'Visits / Month'}
              </label>
              <input
                type="number"
                min={1}
                value={planForm.includedVisitsPerMonth}
                onChange={(e) =>
                  setPlanForm({
                    ...planForm,
                    includedVisitsPerMonth: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className={InputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Leistungen (eine pro Zeile, EN)' : 'Included Perks (one per line, EN)'}
            </label>
            <textarea
              rows={3}
              value={planForm.perksEn}
              onChange={(e) => setPlanForm({ ...planForm, perksEn: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <SecondaryButton onClick={() => setNewPlanOpen(false)}>
              {t.common.cancel}
            </SecondaryButton>
            <PrimaryButton
              onClick={handleCreatePlan}
              disabled={!planForm.nameEn.trim() && !planForm.nameDe.trim()}
            >
              {t.common.save}
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};
