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
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { PaymentMethod } from '../../types';
import {
  addDaysISO,
  formatCurrency,
  formatDate,
  getTodayISO,
  localizeWorkstationName,
} from '../../utils/format';
import { getExactServiceImage, isPortraitServiceImage } from '../../utils/serviceImages';
import { Avatar, InputClass, PrimaryButton, SecondaryButton, SlideDrawer } from '../common/UI';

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
    labelDe: '€10 Willkommensbonus',
    labelEn: '€10 Welcome Bonus',
  },
  GLOW20: {
    type: 'percent',
    value: 20,
    labelDe: '20% Saison-Special',
    labelEn: '20% Seasonal Special',
  },
};

type CheckoutMethod = 'card' | 'apple_pay' | 'sepa' | 'pay_at_salon';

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

  const [checkoutMethod, setCheckoutMethod] = useState<CheckoutMethod>('card');
  const [cardNumber, setCardNumber] = useState('4532  8910  2241  8092');
  const [cardExpiry, setCardExpiry] = useState('09 / 28');
  const [cardCvc, setCardCvc] = useState('482');
  const [sepaIban, setSepaIban] = useState('DE89 3704 0044 0532 0130 00');
  const [processing, setProcessing] = useState(false);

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
    setAppliedPromo(initialPromoCode && PROMO_CODES[initialPromoCode] ? initialPromoCode : null);
    setPromoError('');
    setConfirmation(null);
    setStep(1);
    setProcessing(false);
  }, [open, initialServiceIds, initialProId, initialPromoCode, data.services]);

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

  const promoDiscount = useMemo(() => {
    if (!appliedPromo || !PROMO_CODES[appliedPromo]) return 0;
    const rule = PROMO_CODES[appliedPromo];
    return rule.type === 'percent'
      ? Math.round((subtotal * rule.value) / 100)
      : Math.min(subtotal, rule.value);
  }, [appliedPromo, subtotal]);

  const totalDue = Math.max(0, subtotal - promoDiscount);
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

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoError('');
      return;
    }
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
      showToast(
        isDe
          ? `Gutscheincode ${code} angewendet!`
          : `Promo code ${code} applied!`,
        'success'
      );
    } else {
      setAppliedPromo(null);
      setPromoError(
        isDe
          ? 'Ungültiger Code. Versuchen Sie LUMIERE15, WELCOME10 oder GLOW20.'
          : 'Invalid code. Try LUMIERE15, WELCOME10, or GLOW20.'
      );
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
          phone: guestPhone.trim() || '+49 170 0000000',
          address: isDe ? 'München' : 'Munich',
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
        discount: promoDiscount,
        status: isPaidOnline ? 'confirmed' : 'new_request',
        paymentStatus: isPaidOnline ? 'paid' : 'pending',
        paymentMethod: isPaidOnline ? mappedMethod : undefined,
        notes: [
          appliedPromo ? `Promo: ${appliedPromo}` : '',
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
        const ws = data.workstations.find((w) => w.id === chosenPro.assignedWorkstationId);
        const methodLabels: Record<CheckoutMethod, string> = {
          card: isDe ? 'Kredit-/EC-Karte' : 'Card Payment',
          apple_pay: 'Apple Pay / Google Pay',
          sepa: isDe ? 'SEPA-Überweisung' : 'SEPA / Bank Transfer',
          pay_at_salon: isDe ? 'Zahlung im Salon' : 'Pay at Salon',
        };
        setConfirmation({
          ref: `AL-${created.id.slice(-5).toUpperCase()}`,
          date: selectedDate,
          time: chosenSlot.time,
          proName: chosenPro.name,
          seatName: ws ? localizeWorkstationName(ws.name, language) : '',
          total: totalDue,
          discount: promoDiscount,
          paid: isPaidOnline,
          methodLabel: methodLabels[checkoutMethod],
        });
        setStep(5);
      }
    }, 650);
  };

  const canProceedStep2 = Boolean(selectedTime && availableSlots.some((s) => s.time === selectedTime && s.available));
  const canProceedStep3 = guestName.trim().length >= 2 && guestEmail.includes('@');

  const stepTitles = isDe
    ? ['Leistungen wählen', 'Termin & Fachkraft', 'Daten & Rabattcode', 'Zahlung', 'Bestätigt']
    : ['Choose Services', 'Date & Specialist', 'Details & Promo', 'Payment', 'Confirmed'];

  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      title={step === 5 ? (isDe ? 'Buchung bestätigt' : 'Booking Confirmed') : isDe ? 'Online-Terminbuchung' : 'Book Appointment'}
      subtitle={
        step === 5
          ? confirmation?.ref
          : `${stepTitles[step - 1]} · ${totalDuration} ${isDe ? 'Min.' : 'min'} · ${formatCurrency(totalDue, language)}`
      }
      widthClass="max-w-xl"
      footer={
        step < 5 ? (
          <div className="flex items-center justify-between gap-3">
            {step > 1 ? (
              <SecondaryButton type="button" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}>
                <ChevronLeft className="w-4 h-4" />
                {isDe ? 'Zurück' : 'Back'}
              </SecondaryButton>
            ) : (
              <div className="text-xs text-[#786f67] dark:text-[#9b9187]">
                {selectedServices.length} {isDe ? 'gewählt' : 'selected'}
                {promoDiscount > 0 && (
                  <span className="text-[#4e6d59] dark:text-[#98bda6] font-medium">
                    {' '}· −{formatCurrency(promoDiscount, language)}
                  </span>
                )}
              </div>
            )}

            {step < 4 ? (
              <PrimaryButton
                type="button"
                disabled={
                  (step === 1 && selectedServiceIds.length === 0) ||
                  (step === 2 && !canProceedStep2) ||
                  (step === 3 && !canProceedStep3)
                }
                onClick={() => setStep((s) => (s + 1) as 2 | 3 | 4)}
              >
                <span>{isDe ? 'Weiter' : 'Continue'}</span>
                <ChevronRight className="w-4 h-4" />
              </PrimaryButton>
            ) : (
              <PrimaryButton
                type="button"
                disabled={processing}
                onClick={handleCompleteBooking}
                className="min-w-[190px]"
              >
                {processing ? (
                  <span>{isDe ? 'Wird verarbeitet…' : 'Processing…'}</span>
                ) : checkoutMethod === 'pay_at_salon' ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{isDe ? 'Verbindlich buchen' : 'Confirm Booking'}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {isDe ? 'Jetzt zahlen' : 'Pay'} · {formatCurrency(totalDue, language)}
                    </span>
                  </>
                )}
              </PrimaryButton>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2.5">
            {onEnterCrm ? (
              <SecondaryButton
                type="button"
                onClick={() => {
                  onClose();
                  onEnterCrm();
                }}
              >
                {isDe ? 'Im Salon-CRM ansehen' : 'View in Salon CRM'}
              </SecondaryButton>
            ) : (
              <div />
            )}
            <PrimaryButton type="button" onClick={onClose}>
              {isDe ? 'Fertig' : 'Done'}
            </PrimaryButton>
          </div>
        )
      }
    >
      {/* Clean Progress Indicator */}
      {step < 5 && (
        <div className="grid grid-cols-4 gap-1.5 mb-5">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-1">
              <div
                className={`h-1 rounded-full transition-colors ${
                  idx <= step ? 'bg-[#2d2622] dark:bg-[#d3b88f]' : 'bg-[#e4dbd0] dark:bg-white/10'
                }`}
              />
              <p
                className={`text-[10px] truncate ${
                  idx === step
                    ? 'font-semibold text-[#231f1d] dark:text-[#f3eee8]'
                    : 'text-[#8c8279] dark:text-[#7f756c]'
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
        <div className="space-y-2.5">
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
                className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all ${
                  active
                    ? 'bg-[#f4eee5] dark:bg-[#312b27] border-[#2d2622]/45 dark:border-[#d3b88f]/55'
                    : 'border-[#786a5e]/15 dark:border-white/10 hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                }`}
              >
                <img
                  src={img}
                  alt={isDe ? srv.nameDe : srv.nameEn}
                  referrerPolicy="no-referrer"
                  className={`w-16 h-14 rounded-xl object-cover shrink-0 ${
                    isPortraitServiceImage(img) ? 'object-top' : 'object-center'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate">
                      {isDe ? srv.nameDe : srv.nameEn}
                    </p>
                    {hasBundleDiscount && (
                      <span className="text-[10px] font-medium text-[#4e6d59] dark:text-[#98bda6] shrink-0">
                        −{formatCurrency(originalBundleSum - srv.price, language)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#786f67] dark:text-[#9b9187] truncate mt-0.5">
                    <Clock className="w-3 h-3 inline mr-1 -mt-0.5" />
                    {srv.durationMin} {isDe ? 'Min.' : 'min'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {hasBundleDiscount && (
                    <p className="font-mono-num text-[10px] text-[#8c8279] line-through">
                      {formatCurrency(originalBundleSum, language)}
                    </p>
                  )}
                  <p className="font-mono-num text-sm font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                    {formatCurrency(srv.price, language)}
                  </p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                    active
                      ? 'bg-[#2d2622] border-[#2d2622] text-white dark:bg-[#d3b88f] dark:border-[#d3b88f] dark:text-[#1b1715]'
                      : 'border-[#786a5e]/30 dark:border-white/20'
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
        <div className="space-y-5">
          <div>
            <p className="text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-2">
              {isDe ? 'Fachkraft wählen' : 'Select Specialist'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedProId('any')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                  selectedProId === 'any'
                    ? 'bg-[#2d2622] text-[#faf6f0] border-[#2d2622] dark:bg-[#d3b88f] dark:text-[#1b1715] dark:border-[#d3b88f]'
                    : 'border-[#786a5e]/15 dark:border-white/10 hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">
                    {isDe ? 'Erste freie Fachkraft' : 'Any Available'}
                  </p>
                  <p className="text-[10px] opacity-75 truncate">
                    {isDe ? 'Schnellster Termin' : 'Fastest slot'}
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
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                      active
                        ? 'bg-[#2d2622] text-[#faf6f0] border-[#2d2622] dark:bg-[#d3b88f] dark:text-[#1b1715] dark:border-[#d3b88f]'
                        : 'border-[#786a5e]/15 dark:border-white/10 hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <Avatar name={pro.name} src={pro.avatar} color={pro.avatarColor} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{pro.name}</p>
                      <p className="text-[10px] opacity-80 truncate flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-current inline" />
                        {pro.rating.toFixed(1)} · {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-2">
              {isDe ? 'Datum' : 'Date'}
            </label>
            <input
              type="date"
              min={getTodayISO()}
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className={InputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5]">
                {isDe ? 'Freie Uhrzeiten' : 'Available Time Slots'}
              </p>
              <span className="text-[11px] text-[#786f67] dark:text-[#9b9187] font-mono-num">
                {availableSlots.filter((s) => s.available).length} {isDe ? 'frei' : 'open'}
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
                    className={`py-2 rounded-xl text-xs font-mono-num font-medium border transition-colors ${
                      !slot.available
                        ? 'opacity-35 line-through cursor-not-allowed border-[#786a5e]/10 dark:border-white/5 text-[#8c8279]'
                        : active
                        ? 'bg-[#2d2622] text-[#faf6f0] border-[#2d2622] dark:bg-[#d3b88f] dark:text-[#1b1715] dark:border-[#d3b88f]'
                        : 'border-[#786a5e]/18 dark:border-white/12 text-[#231f1d] dark:text-[#f3eee8] hover:bg-black/[0.03] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>
            {availableSlots.every((s) => !s.available) && (
              <p className="mt-2.5 text-xs text-[#9e4747] dark:text-[#e59898]">
                {isDe
                  ? 'An diesem Tag sind keine Termine frei. Bitte wählen Sie ein anderes Datum oder eine andere Fachkraft.'
                  : 'No open slots on this date. Please choose another date or select any available specialist.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Guest Details & Discount Code */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
                {isDe ? 'Vollständiger Name *' : 'Full Name *'}
              </label>
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isDe ? 'z. B. Sophie Berg' : 'e.g. Sophie Berg'}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
                {isDe ? 'E-Mail-Adresse *' : 'Email Address *'}
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="name@example.de"
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
                {isDe ? 'Telefonnummer' : 'Phone Number'}
              </label>
              <input
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+49 170 1234567"
                className={InputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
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
              className={InputClass}
            />
          </div>

          {/* Automated Reminder Preferences (Growth) */}
          <div className="glass-subtle rounded-2xl p-3.5 space-y-2">
            <p className="text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5]">
              {isDe ? 'Automatische Terminerinnerung (48h vorher)' : 'Automated Appointment Reminders (48h prior)'}
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-[#231f1d] dark:text-[#f3eee8]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remindWhatsApp}
                  onChange={(e) => setRemindWhatsApp(e.target.checked)}
                  className="accent-[#6e5c7e]"
                />
                <span>WhatsApp</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remindEmail}
                  onChange={(e) => setRemindEmail(e.target.checked)}
                  className="accent-[#6e5c7e]"
                />
                <span>{isDe ? 'E-Mail' : 'Email'}</span>
              </label>
            </div>
          </div>

          {/* Promo Code */}
          <div className="glass-subtle rounded-2xl p-4 space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5]">
              <Tag className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#d3b88f]" />
              {isDe ? 'Rabatt- oder Gutscheincode' : 'Promo or Discount Code'}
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
                placeholder="LUMIERE15"
                className={`${InputClass} font-mono-num uppercase`}
              />
              <SecondaryButton type="button" onClick={handleApplyPromo}>
                {isDe ? 'Einlösen' : 'Apply'}
              </SecondaryButton>
            </div>
            {promoError && <p className="text-[11px] text-[#a94d4d] dark:text-[#e59898]">{promoError}</p>}
            {appliedPromo && PROMO_CODES[appliedPromo] && (
              <p className="text-xs text-[#4e6d59] dark:text-[#98bda6] font-medium">
                {appliedPromo} — {isDe ? PROMO_CODES[appliedPromo].labelDe : PROMO_CODES[appliedPromo].labelEn} (−
                {formatCurrency(promoDiscount, language)})
              </p>
            )}
            <p className="text-[11px] text-[#8c8279] dark:text-[#7f756c]">
              {isDe
                ? 'Tipp: LUMIERE15 (−15%), WELCOME10 (−€10), GLOW20 (−20%)'
                : 'Try: LUMIERE15 (−15%), WELCOME10 (−€10), GLOW20 (−20%)'}
            </p>
          </div>
        </div>
      )}

      {/* Step 4: Payment & Order Summary */}
      {step === 4 && (
        <div className="space-y-5">
          {/* Price Breakdown */}
          <div className="glass-subtle rounded-2xl p-4 space-y-2 text-xs">
            {selectedServices.map((srv) => (
              <div key={srv.id} className="flex items-center justify-between gap-2">
                <span className="text-[#5c534c] dark:text-[#c9bfb5] truncate">
                  {isDe ? srv.nameDe : srv.nameEn} · {srv.durationMin}m
                </span>
                <span className="font-mono-num text-[#231f1d] dark:text-[#f3eee8]">
                  {formatCurrency(srv.price, language)}
                </span>
              </div>
            ))}
            {bundleSavings > 0 && (
              <div className="flex items-center justify-between text-[#4e6d59] dark:text-[#98bda6]">
                <span>{isDe ? 'Paket-Ersparnis (inkl.)' : 'Bundle Savings (incl.)'}</span>
                <span className="font-mono-num">−{formatCurrency(bundleSavings, language)}</span>
              </div>
            )}
            {promoDiscount > 0 && (
              <div className="flex items-center justify-between text-[#4e6d59] dark:text-[#98bda6] font-medium">
                <span>
                  {isDe ? 'Rabattcode' : 'Promo'} ({appliedPromo})
                </span>
                <span className="font-mono-num">−{formatCurrency(promoDiscount, language)}</span>
              </div>
            )}
            <div className="pt-2.5 mt-1 border-t border-[#786a5e]/15 dark:border-white/10 flex items-baseline justify-between">
              <div>
                <p className="font-semibold text-sm text-[#231f1d] dark:text-[#f3eee8]">
                  {isDe ? 'Gesamtbetrag' : 'Total Due'}
                </p>
                <p className="text-[10px] text-[#786f67] dark:text-[#9b9187] font-mono-num">
                  {isDe
                    ? `inkl. ${data.settings.vatRate}% MwSt. (${formatCurrency(includedVat, language)})`
                    : `incl. ${data.settings.vatRate}% VAT (${formatCurrency(includedVat, language)})`}
                </p>
              </div>
              <p className="font-mono-num text-xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                {formatCurrency(totalDue, language)}
              </p>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5]">
              {isDe ? 'Zahlungsmethode wählen' : 'Select Payment Method'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'card' as const, icon: CreditCard, label: isDe ? 'Kredit- / EC-Karte' : 'Credit / Debit Card' },
                { id: 'apple_pay' as const, icon: Smartphone, label: 'Apple / Google Pay' },
                { id: 'sepa' as const, icon: Landmark, label: isDe ? 'SEPA / Überweisung' : 'SEPA / Bank' },
                { id: 'pay_at_salon' as const, icon: Store, label: isDe ? 'Im Salon zahlen' : 'Pay at Salon' },
              ].map((m) => {
                const Icon = m.icon;
                const active = checkoutMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCheckoutMethod(m.id)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#2d2622] text-[#faf6f0] border-[#2d2622] dark:bg-[#d3b88f] dark:text-[#1b1715] dark:border-[#d3b88f]'
                        : 'border-[#786a5e]/15 dark:border-white/10 text-[#231f1d] dark:text-[#f3eee8] hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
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
            <div className="glass-subtle rounded-2xl p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1">
                  {isDe ? 'Kartennummer (Demo)' : 'Card Number (Demo)'}
                </label>
                <input
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  className={`${InputClass} font-mono-num`}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1">
                    {isDe ? 'Gültig bis' : 'Expiry'}
                  </label>
                  <input
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className={`${InputClass} font-mono-num`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1">
                    CVC
                  </label>
                  <input
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className={`${InputClass} font-mono-num`}
                  />
                </div>
              </div>
            </div>
          )}

          {checkoutMethod === 'sepa' && (
            <div className="glass-subtle rounded-2xl p-4 space-y-2">
              <label className="block text-[11px] font-medium text-[#5c534c] dark:text-[#c9bfb5]">
                IBAN (Demo)
              </label>
              <input
                value={sepaIban}
                onChange={(e) => setSepaIban(e.target.value)}
                className={`${InputClass} font-mono-num`}
              />
            </div>
          )}

          <p className="text-[11px] text-[#786f67] dark:text-[#9b9187] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4e6d59] dark:text-[#98bda6] shrink-0" />
            {isDe
              ? 'Demo-Checkout: Es erfolgt keine echte Belastung. Buchung & Zahlung erscheinen direkt im Salon-CRM.'
              : 'Demo checkout: No real charge is made. Your booking and payment appear live inside the Salon CRM.'}
          </p>
        </div>
      )}

      {/* Step 5: Confirmation Receipt */}
      {step === 5 && confirmation && (
        <div className="py-4 space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#e6efe9] dark:bg-[#2a362e] text-[#4e6d59] dark:text-[#98bda6] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-display text-3xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
              {isDe ? 'Wir freuen uns auf Sie' : 'We look forward to welcoming you'}
            </h3>
            <p className="text-xs text-[#786f67] dark:text-[#9b9187] mt-1.5">
              {isDe
                ? `Bestätigung gesendet an ${guestEmail}`
                : `Confirmation sent to ${guestEmail}`}
            </p>
          </div>

          <div className="glass-subtle rounded-2xl p-5 text-left space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#786f67] dark:text-[#9b9187]">
                {isDe ? 'Buchungsnummer' : 'Reference'}
              </span>
              <span className="font-mono-num font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                {confirmation.ref}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#786f67] dark:text-[#9b9187]">
                <Calendar className="w-3 h-3 inline mr-1 -mt-0.5" />
                {isDe ? 'Termin' : 'Date & Time'}
              </span>
              <span className="font-mono-num text-[#231f1d] dark:text-[#f3eee8]">
                {formatDate(confirmation.date, language, 'medium')} · {confirmation.time}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#786f67] dark:text-[#9b9187]">
                {isDe ? 'Fachkraft' : 'Specialist'}
              </span>
              <span className="text-[#231f1d] dark:text-[#f3eee8] font-medium">
                {confirmation.proName}
                {confirmation.seatName ? ` · ${confirmation.seatName}` : ''}
              </span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-[#786a5e]/15 dark:border-white/10">
              <span className="text-[#786f67] dark:text-[#9b9187]">
                {confirmation.methodLabel}
              </span>
              <span
                className={`font-mono-num font-semibold ${
                  confirmation.paid
                    ? 'text-[#4e6d59] dark:text-[#98bda6]'
                    : 'text-[#8c6e42] dark:text-[#e0c496]'
                }`}
              >
                {formatCurrency(confirmation.total, language)} ·{' '}
                {confirmation.paid
                  ? isDe
                    ? 'Bezahlt'
                    : 'Paid'
                  : isDe
                  ? 'Offen (im Salon)'
                  : 'Due at Salon'}
              </span>
            </div>
          </div>
        </div>
      )}
    </SlideDrawer>
  );
};
