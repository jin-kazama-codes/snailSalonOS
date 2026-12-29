import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  Clock,
  Calendar,
  Star,
  ChevronLeft,
  ChevronRight,
  X,
  Award,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { PaymentMethod } from '../../types';
import {
  addDaysISO,
  formatCurrency,
  formatDate,
  getTodayISO,
  localizeSalonName,
  localizeWorkstationName,
} from '../../utils/format';
import { getExactServiceImage, isPortraitServiceImage } from '../../utils/serviceImages';

const TIME_SLOTS: string[] = [];
for (let m = 9 * 60 + 30; m <= 18 * 60 + 30; m += 30) {
  const h = String(Math.floor(m / 60)).padStart(2, '0');
  const min = String(m % 60).padStart(2, '0');
  TIME_SLOTS.push(`${h}:${min}`);
}

export const PROMO_CODES: Record<
  string,
  { type: 'percent' | 'fixed'; value: number; labelDe: string; labelEn: string }
> = {
  LUMIERE15: {
    type: 'percent',
    value: 15,
    labelDe: '15% Neukunden-Rabatt',
    labelEn: '15% First-Visit Discount',
  },
  WELCOME10: {
    type: 'fixed',
    value: 10,
    labelDe: '10 € Willkommensbonus',
    labelEn: 'Welcome Bonus',
  },
  GLOW20: {
    type: 'percent',
    value: 20,
    labelDe: '20% Saison-Special',
    labelEn: '20% Seasonal Special',
  },
};

type CheckoutMethod = 'card' | 'apple_pay' | 'sepa' | 'pay_at_salon';

const editorialInputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#EAE6DF] text-sm text-[#252522] placeholder:text-[#635F59]/65 focus:outline-none focus:border-[#856B4E] transition-colors';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialServiceIds?: string[];
  initialProId?: string;
  initialPromoCode?: string;
  onEnterCrm?: () => void;
}

export const PublicBookingDrawer: React.FC<Props> = ({
  open,
  onClose,
  initialServiceIds,
  initialProId,
  initialPromoCode,
  onEnterCrm,
}) => {
  const {
    data,
    language,
    checkConflict,
    addCustomer,
    addAppointment,
    validateOfferCode,
    adjustLoyaltyPoints,
    showToast,
  } = useSalon();

  const isDe = language === 'de';

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedProId, setSelectedProId] = useState<string>('any');
  const [selectedDate, setSelectedDate] = useState<string>(addDaysISO(getTodayISO(), 1));
  const [selectedTime, setSelectedTime] = useState<string>('');

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestNotes, setGuestNotes] = useState('');
  const [remindWhatsApp, setRemindWhatsApp] = useState(true);
  const [remindEmail, setRemindEmail] = useState(true);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [redeemLoyalty, setRedeemLoyalty] = useState(false);

  const [checkoutMethod, setCheckoutMethod] = useState<CheckoutMethod>('card');
  const [cardNumber, setCardNumber] = useState('4532  8910  2241  8092');
  const [cardExpiry, setCardExpiry] = useState('09 / 28');
  const [cardCvc, setCardCvc] = useState('482');
  const [sepaIban, setSepaIban] = useState(
    isDe ? 'DE89 3704 0044 0532 0130 00' : 'GB29 NWBK 6016 1331 9268 19'
  );
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setSepaIban((prev) => {
      if (isDe && prev === 'GB29 NWBK 6016 1331 9268 19') return 'DE89 3704 0044 0532 0130 00';
      if (!isDe && prev === 'DE89 3704 0044 0532 0130 00') return 'GB29 NWBK 6016 1331 9268 19';
      return prev;
    });
  }, [isDe]);

  const [confirmation, setConfirmation] = useState<{
    ref: string;
    date: string;
    time: string;
    proName: string;
    seatName: string;
    total: number;
    discount: number;
    paid: boolean;
    methodLabel: string;
    pointsEarned: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedServiceIds(
      initialServiceIds && initialServiceIds.length > 0
        ? initialServiceIds
        : [data.services.find((s) => s.active)?.id || 'srv-1']
    );
    setSelectedProId(initialProId || 'any');
    setSelectedDate(addDaysISO(getTodayISO(), 1));
    setSelectedTime('');
    setPromoInput(initialPromoCode || '');
    setAppliedPromo(
      initialPromoCode &&
        data.offers.some((o) => o.code.toUpperCase() === initialPromoCode.toUpperCase() && o.active)
        ? initialPromoCode.toUpperCase()
        : null
    );
    setPromoError('');
    setRedeemLoyalty(false);
    setConfirmation(null);
    setStep(1);
    setProcessing(false);
  }, [open, initialServiceIds, initialProId, initialPromoCode, data.services, data.offers]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const activeServices = useMemo(() => data.services.filter((s) => s.active), [data.services]);

  const selectedServices = useMemo(
    () => activeServices.filter((s) => selectedServiceIds.includes(s.id)),
    [activeServices, selectedServiceIds]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMin, 0) || 45,
    [selectedServices]
  );

  const subtotal = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const bundleSavings = useMemo(() => {
    return selectedServices.reduce((sum, srv) => {
      if (!srv.isBundle || !srv.bundleServiceIds) return sum;
      const originalSum = srv.bundleServiceIds.reduce(
        (acc, bid) => acc + (data.services.find((x) => x.id === bid)?.price || 0),
        0
      );
      return sum + Math.max(0, originalSum - srv.price);
    }, 0);
  }, [selectedServices, data.services]);

  const appliedOfferResult = useMemo(() => {
    if (!appliedPromo) return null;
    const res = validateOfferCode(appliedPromo, subtotal, selectedServiceIds);
    return res.valid ? res : null;
  }, [appliedPromo, subtotal, selectedServiceIds, validateOfferCode]);

  const promoDiscount = appliedOfferResult ? appliedOfferResult.discountAmount : 0;

  const matchedCustomer = useMemo(() => {
    const email = guestEmail.trim().toLowerCase();
    if (!email) return null;
    return data.customers.find((c) => c.email.toLowerCase() === email) || null;
  }, [guestEmail, data.customers]);

  const matchedPoints = matchedCustomer?.loyaltyPoints || 0;
  const maxLoyaltyBlocks = Math.min(
    Math.floor(matchedPoints / 100),
    Math.floor(Math.max(0, subtotal - promoDiscount) / 10)
  );
  const loyaltyDiscount = redeemLoyalty && maxLoyaltyBlocks > 0 ? maxLoyaltyBlocks * 10 : 0;
  const loyaltyPointsUsed = loyaltyDiscount * 10;

  const quickOffers = useMemo(() => {
    const today = getTodayISO();
    return data.offers
      .filter(
        (o) =>
          o.active &&
          (!o.startDate || today >= o.startDate) &&
          (!o.endDate || today <= o.endDate) &&
          (!o.usageLimit || o.usageLimit === 0 || o.usedCount < o.usageLimit)
      )
      .slice(0, 3);
  }, [data.offers]);

  const totalDiscount = promoDiscount + loyaltyDiscount;
  const totalDue = Math.max(0, subtotal - totalDiscount);
  const includedVat = totalDue - totalDue / (1 + data.settings.vatRate / 100);

  const compatiblePros = useMemo(() => {
    if (selectedServices.length === 0) return data.professionals;
    const primary = selectedServices[0];
    const matched = data.professionals.filter((p) => primary.professionalIds.includes(p.id));
    return matched.length > 0 ? matched : data.professionals;
  }, [selectedServices, data.professionals]);

  const availableSlots = useMemo(() => {
    const candidates =
      selectedProId === 'any'
        ? compatiblePros
        : data.professionals.filter((p) => p.id === selectedProId);

    return TIME_SLOTS.map((tm) => {
      const freePro = candidates.find((p) => {
        const c = checkConflict(selectedDate, tm, totalDuration, p.id, p.assignedWorkstationId);
        return !c.proConflict && !c.seatConflict;
      });
      return {
        time: tm,
        available: Boolean(freePro),
        proId: freePro?.id,
      };
    });
  }, [selectedDate, selectedProId, compatiblePros, data.professionals, totalDuration, checkConflict]);

  useEffect(() => {
    if (step !== 2) return;
    if (selectedTime && availableSlots.some((s) => s.time === selectedTime && s.available)) return;
    const firstFree = availableSlots.find((s) => s.available);
    setSelectedTime(firstFree?.time || '');
  }, [step, availableSlots, selectedTime]);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleApplyPromo = (overrideCode?: string) => {
    const code = (overrideCode ?? promoInput).trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoError('');
      return;
    }
    const res = validateOfferCode(code, subtotal, selectedServiceIds);
    if (res.valid) {
      setPromoInput(code);
      setAppliedPromo(code);
      setPromoError('');
      showToast(
        isDe ? `Gutscheincode ${code} angewendet!` : `Promo code ${code} applied!`,
        'success'
      );
    } else {
      setAppliedPromo(null);
      setPromoError(isDe ? res.reasonDe : res.reasonEn);
    }
  };

  const formatCardNumber = (val: string) =>
    val
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1  ')
      .trim();

  const handleCompleteBooking = () => {
    const chosenSlot = availableSlots.find((s) => s.time === selectedTime && s.available);
    const chosenPro =
      data.professionals.find((p) => p.id === (chosenSlot?.proId || selectedProId)) ||
      compatiblePros[0] ||
      data.professionals[0];
    if (!chosenPro || !chosenSlot) return;

    setProcessing(true);
    window.setTimeout(() => {
      const existingCustomer = data.customers.find(
        (c) => c.email.toLowerCase() === guestEmail.trim().toLowerCase()
      );
      const customer =
        existingCustomer ||
        addCustomer({
          name: guestName.trim(),
          email: guestEmail.trim(),
          phone: guestPhone.trim() || (isDe ? '+49 170 0000000' : '+44 7700 900000'),
          address: isDe ? 'München' : 'Burford, Oxfordshire',
          birthday: '1993-05-15',
          preferredLanguage: language,
          favoriteServiceIds: selectedServiceIds,
          notes: guestNotes.trim(),
        });

      const isPaidOnline = checkoutMethod !== 'pay_at_salon';
      const mappedMethod: PaymentMethod =
        checkoutMethod === 'sepa'
          ? 'bank_transfer'
          : checkoutMethod === 'pay_at_salon'
          ? 'cash'
          : 'card';

      const created = addAppointment({
        customerId: customer.id,
        professionalId: chosenPro.id,
        serviceIds: selectedServiceIds,
        workstationId: chosenPro.assignedWorkstationId,
        date: selectedDate,
        startTime: chosenSlot.time,
        durationMin: totalDuration,
        price: subtotal,
        discount: totalDiscount,
        promoCode: appliedOfferResult ? appliedOfferResult.offer.code : undefined,
        status: isPaidOnline ? 'confirmed' : 'new_request',
        paymentStatus: isPaidOnline ? 'paid' : 'pending',
        paymentMethod: isPaidOnline ? mappedMethod : undefined,
        notes: [
          appliedPromo ? `Promo: ${appliedPromo}` : '',
          loyaltyPointsUsed > 0
            ? `Loyalty redeemed: −${loyaltyPointsUsed} pts (−${formatCurrency(loyaltyDiscount, language)})`
            : '',
          remindWhatsApp || remindEmail
            ? `${isDe ? 'Erinnerung' : 'Reminders'}: ${[
                remindWhatsApp ? 'WhatsApp' : '',
                remindEmail ? (isDe ? 'E-Mail' : 'Email') : '',
              ]
                .filter(Boolean)
                .join(', ')}`
            : '',
          guestNotes.trim(),
          isDe ? 'Online über Homepage gebucht' : 'Booked online via website',
        ]
          .filter(Boolean)
          .join(' · '),
      });

      setProcessing(false);
      if (created) {
        const earned = Math.floor(totalDue);
        if (loyaltyPointsUsed > 0) {
          adjustLoyaltyPoints(
            customer.id,
            -loyaltyPointsUsed,
            `Online eingelöst (−${formatCurrency(loyaltyDiscount, 'de')})`,
            `Redeemed online (−${formatCurrency(loyaltyDiscount, 'en')})`,
            selectedServiceIds[0],
            created.id
          );
        }
        if (isPaidOnline && earned > 0) {
          adjustLoyaltyPoints(
            customer.id,
            earned,
            'Treuepunkte aus Online-Buchung',
            'Earned from online booking',
            selectedServiceIds[0],
            created.id
          );
        }
        const ws = data.workstations.find((w) => w.id === chosenPro.assignedWorkstationId);
        const methodLabels: Record<CheckoutMethod, string> = {
          card: isDe ? 'Kredit-/EC-Karte' : 'Card Payment',
          apple_pay: 'Apple Pay / Google Pay',
          sepa: isDe ? 'SEPA-Überweisung' : 'Bank Transfer / Faster Payments',
          pay_at_salon: isDe ? 'Zahlung im Salon' : 'Pay at Salon',
        };
        setConfirmation({
          ref: `${isDe ? 'AL' : 'MC'}-${created.id.slice(-5).toUpperCase()}`,
          date: selectedDate,
          time: chosenSlot.time,
          proName: chosenPro.name,
          seatName: ws ? localizeWorkstationName(ws.name, language) : '',
          total: totalDue,
          discount: totalDiscount,
          paid: isPaidOnline,
          methodLabel: methodLabels[checkoutMethod],
          pointsEarned: earned,
        });
        setStep(5);
      }
    }, 650);
  };

  if (!open) return null;

  const canProceedStep2 = Boolean(
    selectedTime && availableSlots.some((s) => s.time === selectedTime && s.available)
  );
  const canProceedStep3 = guestName.trim().length >= 2 && guestEmail.includes('@');

  const stepTitles = isDe
    ? ['Leistungen', 'Termin', 'Ihre Daten', 'Zahlung', 'Bestätigt']
    : ['Services', 'Date & Time', 'Details', 'Payment', 'Confirmed'];

  return (
    <div
      className="salon-editorial-site fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={isDe ? 'Online-Terminbuchung' : 'Book Appointment'}
    >
      {/* Warm translucent editorial backdrop */}
      <button
        type="button"
        aria-label={isDe ? 'Schließen' : 'Close'}
        onClick={onClose}
        className="salon-modal-backdrop absolute inset-0 bg-[#252522]/45 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer surface */}
      <aside className="salon-drawer-panel relative z-10 w-full max-w-xl h-full bg-[#FAF9F6] text-[#252522] border-l border-[#EAE6DF] shadow-[0_24px_80px_rgba(37,37,34,0.18)] flex flex-col">
        {/* Header */}
        <header className="px-6 sm:px-8 py-6 border-b border-[#EAE6DF] bg-[#FFFFFF] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#856B4E] font-medium mb-1">
              {localizeSalonName(data.settings.salonName, language)}
            </p>
            <h2 className="font-editorial text-2xl sm:text-[26px] leading-tight text-[#252522] font-normal">
              {step === 5
                ? isDe
                  ? 'Reservierung bestätigt'
                  : 'Reservation Confirmed'
                : isDe
                ? 'Ihren Termin buchen'
                : 'Book Your Appointment'}
            </h2>
            <p className="text-xs text-[#635F59] mt-1">
              {step === 5
                ? `${isDe ? 'Referenz' : 'Reference'} · ${confirmation?.ref || ''}`
                : `${stepTitles[step - 1]} · ${totalDuration} ${isDe ? 'Min.' : 'min'} · ${formatCurrency(
                    totalDue,
                    language
                  )}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isDe ? 'Buchung schließen' : 'Close booking'}
            className="w-9 h-9 rounded-full border border-[#EAE6DF] flex items-center justify-center text-[#635F59] hover:text-[#252522] hover:border-[#856B4E] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
          {/* Progress Indicator */}
          {step < 5 && (
            <div className="grid grid-cols-4 gap-2 mb-7">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="space-y-1.5">
                  <div
                    className={`h-[2px] w-full transition-colors ${
                      idx <= step ? 'bg-[#A58A6A]' : 'bg-[#EAE6DF]'
                    }`}
                  />
                  <p
                    className={`text-[11px] uppercase tracking-[0.14em] truncate ${
                      idx === step ? 'text-[#252522] font-medium' : 'text-[#635F59]'
                    }`}
                  >
                    {stepTitles[idx - 1]}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Step 1: Select Services */}
          {step === 1 && (
            <div className="space-y-3">
              {activeServices.map((srv) => {
                const active = selectedServiceIds.includes(srv.id);
                const img = getExactServiceImage(srv);
                const originalBundleSum =
                  srv.isBundle && srv.bundleServiceIds
                    ? srv.bundleServiceIds.reduce(
                        (sum, bid) => sum + (data.services.find((x) => x.id === bid)?.price || 0),
                        0
                      )
                    : 0;
                const hasBundleDiscount = originalBundleSum > srv.price;

                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => toggleService(srv.id)}
                    className={`w-full flex items-center gap-4 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFFFFF] border-[#A58A6A] shadow-[0_8px_24px_rgba(37,37,34,0.05)]'
                        : 'bg-[#FFFFFF]/70 border-[#EAE6DF] hover:border-[#D8C7B4] hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <img
                      src={img}
                      alt={isDe ? srv.nameDe : srv.nameEn}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`w-20 h-16 rounded-xl object-cover shrink-0 ${
                        isPortraitServiceImage(img) ? 'object-top' : 'object-center'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-editorial text-[16px] text-[#252522] truncate">
                          {isDe ? srv.nameDe : srv.nameEn}
                        </p>
                        {hasBundleDiscount && (
                          <span className="text-[11px] font-medium text-[#A58A6A] shrink-0">
                            −{formatCurrency(originalBundleSum - srv.price, language)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#635F59] truncate mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        {srv.durationMin} {isDe ? 'Min.' : 'min'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {hasBundleDiscount && (
                        <p className="text-[11px] text-[#635F59] line-through tabular-nums">
                          {formatCurrency(originalBundleSum, language)}
                        </p>
                      )}
                      <p className="text-sm font-medium text-[#252522] tabular-nums">
                        {formatCurrency(srv.price, language)}
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                        active
                          ? 'bg-[#252522] border-[#252522] text-[#FAF9F6]'
                          : 'border-[#D8C7B4] bg-transparent'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Step 2: Specialist, Date & Live Conflict-Free Slot */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#635F59] font-medium mb-3">
                  {isDe ? 'Spezialist:in wählen' : 'Select Specialist'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedProId('any')}
                    className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      selectedProId === 'any'
                        ? 'bg-[#252522] text-[#FAF9F6] border-[#252522]'
                        : 'bg-[#FFFFFF] border-[#EAE6DF] text-[#252522] hover:border-[#856B4E]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0 text-[#A58A6A]" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">
                        {isDe ? 'Erste freie Fachkraft' : 'Any Available'}
                      </p>
                      <p
                        className={`text-[11px] truncate ${
                          selectedProId === 'any' ? 'text-[#D8C7B4]' : 'text-[#635F59]'
                        }`}
                      >
                        {isDe ? 'Nächster freier Termin' : 'Earliest opening'}
                      </p>
                    </div>
                  </button>
                  {compatiblePros.map((pro) => {
                    const active = selectedProId === pro.id;
                    return (
                      <button
                        key={pro.id}
                        type="button"
                        onClick={() => setSelectedProId(pro.id)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#252522] text-[#FAF9F6] border-[#252522]'
                            : 'bg-[#FFFFFF] border-[#EAE6DF] text-[#252522] hover:border-[#856B4E]'
                        }`}
                      >
                        {pro.avatar ? (
                          <img
                            src={pro.avatar}
                            alt={pro.name}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover object-top shrink-0 border border-[#D8C7B4]/60"
                          />
                        ) : (
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${
                              active ? 'bg-[#A58A6A] text-[#FFFFFF]' : 'bg-[#F1EEE8] text-[#252522]'
                            }`}
                          >
                            {getInitials(pro.name)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">{pro.name}</p>
                          <p
                            className={`text-[11px] truncate flex items-center gap-1 ${
                              active ? 'text-[#D8C7B4]' : 'text-[#635F59]'
                            }`}
                          >
                            <Star className="w-2.5 h-2.5 fill-current inline" />
                            {isDe ? pro.rating.toFixed(1).replace('.', ',') : pro.rating.toFixed(1)} · {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#635F59] font-medium mb-2">
                  {isDe ? 'Wunschdatum' : 'Preferred Date'}
                </label>
                <input
                  type="date"
                  min={getTodayISO()}
                  value={selectedDate}
                  onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                  className={editorialInputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#635F59] font-medium">
                    {isDe ? 'Freie Uhrzeiten' : 'Available Times'}
                  </p>
                  <span className="text-xs text-[#635F59] tabular-nums">
                    {availableSlots.filter((s) => s.available).length} {isDe ? 'frei' : 'available'}
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {availableSlots.map((slot) => {
                    const active = selectedTime === slot.time && slot.available;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`py-2.5 rounded-xl text-xs tabular-nums font-medium border transition-colors ${
                          !slot.available
                            ? 'opacity-35 line-through cursor-not-allowed bg-[#F1EEE8] border-[#EAE6DF] text-[#635F59]'
                            : active
                            ? 'bg-[#252522] text-[#FAF9F6] border-[#252522] cursor-pointer'
                            : 'bg-[#FFFFFF] border-[#EAE6DF] text-[#252522] hover:border-[#856B4E] cursor-pointer'
                        }`}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
                {availableSlots.every((s) => !s.available) && (
                  <p className="mt-3 text-xs text-[#8C3B3B]">
                    {isDe
                      ? 'An diesem Tag sind keine Termine frei. Bitte wählen Sie ein anderes Datum oder eine andere Fachkraft.'
                      : 'No open times on this date. Please choose another date or any available specialist.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Guest Details & Discount Code */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                    {isDe ? 'Vollständiger Name *' : 'Full Name *'}
                  </label>
                  <input
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isDe ? 'z. B. Sophie Berg' : 'e.g. Sophie Bennett'}
                    className={editorialInputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                    {isDe ? 'E-Mail-Adresse *' : 'Email Address *'}
                  </label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder={isDe ? 'name@beispiel.de' : 'name@example.co.uk'}
                    className={editorialInputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                    {isDe ? 'Telefonnummer' : 'Phone Number'}
                  </label>
                  <input
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder={isDe ? '+49 170 1234567' : '+44 7700 900123'}
                    className={editorialInputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                  {isDe ? 'Wünsche / Hinweise (optional)' : 'Preferences / Notes (optional)'}
                </label>
                <textarea
                  rows={2}
                  value={guestNotes}
                  onChange={(e) => setGuestNotes(e.target.value)}
                  placeholder={
                    isDe
                      ? 'Haarstruktur, Lieblingsgetränk, Allergien…'
                      : 'Hair notes, drink preference, sensitivities…'
                  }
                  className={editorialInputClass}
                />
              </div>

              {/* Automated Reminder Preferences */}
              <div className="bg-[#F1EEE8] border border-[#EAE6DF] rounded-xl p-4 space-y-2.5">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium">
                  {isDe
                    ? 'Terminerinnerung (48 Stunden vorher)'
                    : 'Appointment Reminder (48 hours prior)'}
                </p>
                <div className="flex flex-wrap gap-5 text-xs text-[#252522]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remindWhatsApp}
                      onChange={(e) => setRemindWhatsApp(e.target.checked)}
                      className="accent-[#A58A6A]"
                    />
                    <span>WhatsApp</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remindEmail}
                      onChange={(e) => setRemindEmail(e.target.checked)}
                      className="accent-[#A58A6A]"
                    />
                    <span>{isDe ? 'E-Mail' : 'Email'}</span>
                  </label>
                </div>
              </div>

              {/* Promo Code */}
              <div className="bg-[#FFFFFF] border border-[#EAE6DF] rounded-xl p-4 space-y-3">
                <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium">
                  <Tag className="w-3.5 h-3.5 text-[#A58A6A]" />
                  {isDe ? 'Gutschein- oder Rabattcode' : 'Promo or Gift Code'}
                </label>
                <div className="flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                    placeholder={isDe ? 'LUMIERE15' : 'MEADOW15'}
                    className={`${editorialInputClass} uppercase tracking-wider`}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="salon-btn-secondary rounded-full px-5 py-2.5 text-xs whitespace-nowrap cursor-pointer"
                  >
                    {isDe ? 'Einlösen' : 'Apply'}
                  </button>
                </div>
                {promoError && <p className="text-xs text-[#8C3B3B]">{promoError}</p>}
                {appliedOfferResult && (
                  <p className="text-xs text-[#5A6D43] font-medium">
                    {appliedOfferResult.offer.code} —{' '}
                    {isDe ? appliedOfferResult.offer.titleDe : appliedOfferResult.offer.titleEn} (−
                    {formatCurrency(promoDiscount, language)})
                  </p>
                )}
                {quickOffers.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {quickOffers.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => handleApplyPromo(o.code)}
                        className="px-3 py-1 rounded-full bg-[#F1EEE8] text-[#252522] border border-[#D8C7B4] text-[11px] hover:border-[#856B4E] transition-colors cursor-pointer"
                      >
                        {o.code} ({o.type === 'percent' ? `−${o.value}%` : `−${formatCurrency(o.value, language)}`})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Loyalty Points Redemption for Returning Guests */}
              {matchedCustomer && matchedPoints >= 100 && (
                <div className="bg-[#F6F2EB] border border-[#D8C7B4] rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-[#A58A6A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-[#252522]">
                        {isDe
                          ? `Willkommen zurück · ${matchedPoints} Treuepunkte`
                          : `Welcome back · ${matchedPoints} Loyalty Points`}
                      </p>
                      <p className="text-[11px] text-[#635F59] mt-0.5">
                        {isDe
                          ? `Lösen Sie bis zu ${maxLoyaltyBlocks * 100} Pkt. für −${formatCurrency(
                              maxLoyaltyBlocks * 10,
                              language
                            )} ein.`
                          : `Redeem up to ${maxLoyaltyBlocks * 100} pts for −${formatCurrency(
                              maxLoyaltyBlocks * 10,
                              language
                            )} off this visit.`}
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252522] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={redeemLoyalty}
                      onChange={(e) => setRedeemLoyalty(e.target.checked)}
                      className="accent-[#A58A6A]"
                    />
                    <span>{isDe ? 'Einlösen' : 'Redeem'}</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Payment & Order Summary */}
          {step === 4 && (
            <div className="space-y-6">
              {/* Price Breakdown */}
              <div className="bg-[#FFFFFF] border border-[#EAE6DF] rounded-xl p-5 space-y-2.5 text-xs">
                {selectedServices.map((srv) => (
                  <div key={srv.id} className="flex items-center justify-between gap-2">
                    <span className="text-[#635F59] truncate">
                      {isDe ? srv.nameDe : srv.nameEn} · {srv.durationMin} {isDe ? 'Min.' : 'min'}
                    </span>
                    <span className="tabular-nums text-[#252522]">
                      {formatCurrency(srv.price, language)}
                    </span>
                  </div>
                ))}
                {bundleSavings > 0 && (
                  <div className="flex items-center justify-between text-[#5A6D43]">
                    <span>{isDe ? 'Paket-Vorteil (inkl.)' : 'Bundle Savings (incl.)'}</span>
                    <span className="tabular-nums">−{formatCurrency(bundleSavings, language)}</span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div className="flex items-center justify-between text-[#5A6D43] font-medium">
                    <span>
                      {isDe ? 'Rabattcode' : 'Promo'} ({appliedPromo})
                    </span>
                    <span className="tabular-nums">−{formatCurrency(promoDiscount, language)}</span>
                  </div>
                )}
                {loyaltyDiscount > 0 && (
                  <div className="flex items-center justify-between text-[#856B4E] font-medium">
                    <span>
                      {isDe
                        ? `Treuepunkte (${loyaltyPointsUsed} Pkt.)`
                        : `Loyalty Points (${loyaltyPointsUsed} pts)`}
                    </span>
                    <span className="tabular-nums">−{formatCurrency(loyaltyDiscount, language)}</span>
                  </div>
                )}
                <div className="pt-3.5 mt-2 border-t border-[#EAE6DF] flex items-baseline justify-between">
                  <div>
                    <p className="font-editorial text-lg text-[#252522]">
                      {isDe ? 'Gesamtbetrag' : 'Total Due'}
                    </p>
                    <p className="text-[11px] text-[#635F59] tabular-nums">
                      {isDe
                        ? `inkl. ${data.settings.vatRate}% MwSt. (${formatCurrency(includedVat, language)})`
                        : `incl. ${data.settings.vatRate}% VAT (${formatCurrency(includedVat, language)})`}
                    </p>
                  </div>
                  <p className="font-editorial text-2xl text-[#252522] tabular-nums">
                    {formatCurrency(totalDue, language)}
                  </p>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#635F59] font-medium">
                  {isDe ? 'Zahlungsmethode' : 'Payment Method'}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'card' as const,
                      icon: CreditCard,
                      label: isDe ? 'Kredit- / EC-Karte' : 'Credit / Debit Card',
                    },
                    { id: 'apple_pay' as const, icon: Smartphone, label: 'Apple / Google Pay' },
                    {
                      id: 'sepa' as const,
                      icon: Landmark,
                      label: isDe ? 'SEPA / Überweisung' : 'Bank Transfer',
                    },
                    {
                      id: 'pay_at_salon' as const,
                      icon: Store,
                      label: isDe ? 'Im Salon zahlen' : 'Pay at Salon',
                    },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = checkoutMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCheckoutMethod(m.id)}
                        className={`p-3.5 rounded-xl border text-left flex items-center gap-2.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#252522] text-[#FAF9F6] border-[#252522]'
                            : 'bg-[#FFFFFF] border-[#EAE6DF] text-[#252522] hover:border-[#856B4E]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {checkoutMethod === 'card' && (
                <div className="bg-[#FFFFFF] border border-[#EAE6DF] rounded-xl p-4 space-y-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                      {isDe ? 'Kartennummer (Demo)' : 'Card Number (Demo)'}
                    </label>
                    <input
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      className={`${editorialInputClass} tabular-nums`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                        {isDe ? 'Gültig bis' : 'Expiry'}
                      </label>
                      <input
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className={`${editorialInputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium mb-1.5">
                        CVC
                      </label>
                      <input
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className={`${editorialInputClass} tabular-nums`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {checkoutMethod === 'sepa' && (
                <div className="bg-[#FFFFFF] border border-[#EAE6DF] rounded-xl p-4 space-y-2">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#635F59] font-medium">
                    {isDe ? 'IBAN (Demo)' : 'IBAN / Account (Demo)'}
                  </label>
                  <input
                    value={sepaIban}
                    onChange={(e) => setSepaIban(e.target.value)}
                    className={`${editorialInputClass} tabular-nums`}
                  />
                </div>
              )}

              <p className="text-[11px] text-[#635F59] flex items-center gap-2 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#A58A6A] shrink-0" />
                {isDe
                  ? 'Demo-Checkout: Es erfolgt keine echte Belastung. Ihre Reservierung erscheint sofort im Salon-Kalender.'
                  : 'Demo checkout: No real charge is made. Your reservation appears live inside the salon calendar.'}
              </p>
            </div>
          )}

          {/* Step 5: Confirmation Receipt */}
          {step === 5 && confirmation && (
            <div className="py-6 space-y-6 text-center">
              <div className="w-14 h-14 rounded-full bg-[#F1EEE8] border border-[#D8C7B4] text-[#A58A6A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-editorial text-3xl text-[#252522] font-normal">
                  {isDe ? 'Wir freuen uns auf Sie' : 'We look forward to welcoming you'}
                </h3>
                <p className="text-xs text-[#635F59] mt-2">
                  {isDe
                    ? `Eine Bestätigung wurde an ${guestEmail} gesendet.`
                    : `A confirmation has been sent to ${guestEmail}.`}
                </p>
              </div>

              <div className="bg-[#FFFFFF] border border-[#EAE6DF] rounded-xl p-6 text-left space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#635F59] uppercase tracking-[0.12em] text-[11px]">
                    {isDe ? 'Buchungsnummer' : 'Reference'}
                  </span>
                  <span className="tabular-nums font-medium text-[#252522]">{confirmation.ref}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#635F59] uppercase tracking-[0.12em] text-[11px] inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {isDe ? 'Termin' : 'Date & Time'}
                  </span>
                  <span className="tabular-nums text-[#252522]">
                    {formatDate(confirmation.date, language, 'medium')} · {confirmation.time}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#635F59] uppercase tracking-[0.12em] text-[11px]">
                    {isDe ? 'Spezialist:in' : 'Specialist'}
                  </span>
                  <span className="text-[#252522] font-medium">
                    {confirmation.proName}
                    {confirmation.seatName ? ` · ${confirmation.seatName}` : ''}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#EAE6DF]">
                  <span className="text-[#635F59]">{confirmation.methodLabel}</span>
                  <span
                    className={`tabular-nums font-medium ${
                      confirmation.paid ? 'text-[#5A6D43]' : 'text-[#A58A6A]'
                    }`}
                  >
                    {formatCurrency(confirmation.total, language)} ·{' '}
                    {confirmation.paid
                      ? isDe
                        ? 'Bezahlt'
                        : 'Paid'
                      : isDe
                      ? 'Zahlung im Salon'
                      : 'Due at Salon'}
                  </span>
                </div>
                {confirmation.pointsEarned > 0 && (
                  <div className="flex justify-between pt-2 border-t border-[#EAE6DF] text-[#A58A6A]">
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      {isDe ? 'Treuepunkte' : 'Loyalty Points'}
                    </span>
                    <span className="font-medium tabular-nums">
                      {confirmation.paid
                        ? isDe
                          ? `+${confirmation.pointsEarned} Pkt. gutgeschrieben`
                          : `+${confirmation.pointsEarned} pts earned`
                        : isDe
                        ? `+${confirmation.pointsEarned} Pkt. beim Besuch`
                        : `+${confirmation.pointsEarned} pts upon visit`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="px-6 sm:px-8 py-4 border-t border-[#EAE6DF] bg-[#FFFFFF] shrink-0">
          {step < 5 ? (
            <div className="flex items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                  className="salon-btn-secondary rounded-full px-5 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {isDe ? 'Zurück' : 'Back'}
                </button>
              ) : (
                <div className="text-xs text-[#635F59]">
                  {selectedServices.length} {isDe ? 'gewählt' : 'selected'}
                  {promoDiscount > 0 && (
                    <span className="text-[#5A6D43] font-medium">
                      {' '}
                      · −{formatCurrency(promoDiscount, language)}
                    </span>
                  )}
                </div>
              )}

              {step < 4 ? (
                <button
                  type="button"
                  disabled={
                    (step === 1 && selectedServiceIds.length === 0) ||
                    (step === 2 && !canProceedStep2) ||
                    (step === 3 && !canProceedStep3)
                  }
                  onClick={() => setStep((s) => (s + 1) as 2 | 3 | 4)}
                  className="salon-btn-primary rounded-full px-6 py-2.5 text-xs inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>{isDe ? 'Weiter' : 'Continue'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleCompleteBooking}
                  className="salon-btn-primary rounded-full px-6 py-2.5 text-xs inline-flex items-center gap-2 min-w-[190px] justify-center disabled:opacity-60 cursor-pointer"
                >
                  {processing ? (
                    <span>{isDe ? 'Wird verarbeitet…' : 'Processing…'}</span>
                  ) : checkoutMethod === 'pay_at_salon' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isDe ? 'Verbindlich buchen' : 'Confirm Booking'}</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {isDe ? 'Jetzt zahlen' : 'Pay'} · {formatCurrency(totalDue, language)}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              {onEnterCrm ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnterCrm();
                  }}
                  className="salon-btn-secondary rounded-full px-5 py-2.5 text-xs cursor-pointer"
                >
                  {isDe ? 'Im Salon-CRM öffnen' : 'Open in Salon CRM'}
                </button>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={onClose}
                className="salon-btn-primary rounded-full px-6 py-2.5 text-xs cursor-pointer"
              >
                {isDe ? 'Fertig' : 'Done'}
              </button>
            </div>
          )}
        </footer>
      </aside>
    </div>
  );
};
