import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Award, Plus, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { BookingStatus, PaymentMethod, PaymentStatus } from '../../types';
import { formatCurrency, getTodayISO, localizeWorkstationName } from '../../utils/format';
import { ConfirmModal, InputClass, PrimaryButton, SecondaryButton, SlideDrawer } from '../common/UI';

const TIME_OPTIONS: string[] = [];
for (let m = 9 * 60; m <= 19 * 60 + 30; m += 15) {
  const h = String(Math.floor(m / 60)).padStart(2, '0');
  const min = String(m % 60).padStart(2, '0');
  TIME_OPTIONS.push(`${h}:${min}`);
}

export const BookingModal: React.FC = () => {
  const {
    data,
    language,
    t,
    quickBookingOpen,
    setQuickBookingOpen,
    editingAppointment,
    setEditingAppointment,
    bookingDefaults,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    addCustomer,
    checkConflict,
    validateOfferCode,
    adjustLoyaltyPoints,
    user,
  } = useSalon();

  const isAdmin = user?.role === 'admin';

  const [customerId, setCustomerId] = useState('');
  const [professionalId, setProfessionalId] = useState('');
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [workstationId, setWorkstationId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [startTime, setStartTime] = useState('10:00');
  const [status, setStatus] = useState<BookingStatus>('confirmed');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [discount, setDiscount] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [redeemLoyalty, setRedeemLoyalty] = useState(false);
  const [notes, setNotes] = useState('');

  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const findFreeSlot = (
    targetDate: string,
    dur: number,
    proId: string,
    wsId: string,
    preferredTime?: string,
    excludeId?: string
  ): string => {
    const candidates = preferredTime
      ? [preferredTime, ...TIME_OPTIONS.filter((tm) => tm !== preferredTime)]
      : ['10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', ...TIME_OPTIONS];
    for (const tm of candidates) {
      const c = checkConflict(targetDate, tm, dur, proId, wsId, excludeId);
      if (!c.proConflict && !c.seatConflict) return tm;
    }
    return preferredTime || '18:00';
  };

  useEffect(() => {
    if (!quickBookingOpen) return;
    if (editingAppointment) {
      setCustomerId(editingAppointment.customerId);
      setProfessionalId(editingAppointment.professionalId);
      setServiceIds(editingAppointment.serviceIds);
      setWorkstationId(editingAppointment.workstationId);
      setDate(editingAppointment.date);
      setStartTime(editingAppointment.startTime);
      setStatus(editingAppointment.status);
      setPaymentStatus(editingAppointment.paymentStatus);
      setPaymentMethod(editingAppointment.paymentMethod || 'card');
      setDiscount(editingAppointment.discount || 0);
      setPromoCode(editingAppointment.promoCode || '');
      setNotes(editingAppointment.notes || '');
    } else {
      const defServiceIds =
        bookingDefaults?.serviceIds && bookingDefaults.serviceIds.length > 0
          ? bookingDefaults.serviceIds
          : data.services[0]
          ? [data.services[0].id]
          : [];
      const firstSrv = data.services.find((s) => s.id === defServiceIds[0]);
      const defProId =
        bookingDefaults?.professionalId ||
        user?.professionalId ||
        firstSrv?.professionalIds[0] ||
        data.professionals[0]?.id ||
        '';
      const defPro = data.professionals.find((p) => p.id === defProId) || data.professionals[0];
      const defWsId =
        bookingDefaults?.workstationId ||
        defPro?.assignedWorkstationId ||
        data.workstations[0]?.id ||
        '';
      const defDate = bookingDefaults?.date || getTodayISO();
      const defDuration = defServiceIds.reduce(
        (sum, id) => sum + (data.services.find((s) => s.id === id)?.durationMin || 45),
        0
      );
      const chosenTime = bookingDefaults?.startTime
        ? findFreeSlot(defDate, defDuration, defProId, defWsId, bookingDefaults.startTime)
        : findFreeSlot(defDate, defDuration, defProId, defWsId);

      setCustomerId(bookingDefaults?.customerId || data.customers[0]?.id || '');
      setProfessionalId(defProId);
      setServiceIds(defServiceIds);
      setWorkstationId(defWsId);
      setDate(defDate);
      setStartTime(chosenTime);
      setStatus(data.settings.autoConfirmBookings ? 'confirmed' : 'new_request');
      setPaymentStatus('pending');
      setPaymentMethod('card');
      setDiscount(0);
      setPromoCode('');
      setNotes('');
    }
    setRedeemLoyalty(false);
    setShowNewCustomer(false);
  }, [quickBookingOpen, editingAppointment, bookingDefaults]);

  const totalDuration = useMemo(() => {
    if (serviceIds.length === 0) return 45;
    return serviceIds.reduce(
      (sum, id) => sum + (data.services.find((s) => s.id === id)?.durationMin || 0),
      0
    );
  }, [serviceIds, data.services]);

  const totalPrice = useMemo(() => {
    return serviceIds.reduce(
      (sum, id) => sum + (data.services.find((s) => s.id === id)?.price || 0),
      0
    );
  }, [serviceIds, data.services]);

  const selectedCustomer = useMemo(
    () => data.customers.find((c) => c.id === customerId) || null,
    [data.customers, customerId]
  );
  const customerPoints = selectedCustomer?.loyaltyPoints || 0;
  const maxRedeemBlocks = Math.min(
    Math.floor(customerPoints / 100),
    Math.floor(Math.max(0, totalPrice - discount) / 10)
  );
  const loyaltyDiscount = redeemLoyalty && maxRedeemBlocks > 0 ? maxRedeemBlocks * 10 : 0;
  const loyaltyPointsUsed = loyaltyDiscount * 10;
  const effectiveDiscount = Math.min(totalPrice, discount + loyaltyDiscount);

  const conflicts = useMemo(() => {
    if (!date || !startTime || !professionalId || !workstationId) {
      return { proConflict: false, seatConflict: false };
    }
    if (status === 'cancelled' || status === 'no_show') {
      return { proConflict: false, seatConflict: false };
    }
    return checkConflict(
      date,
      startTime,
      totalDuration,
      professionalId,
      workstationId,
      editingAppointment?.id
    );
  }, [date, startTime, totalDuration, professionalId, workstationId, status, editingAppointment]);

  const toggleService = (id: string) => {
    setServiceIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleInlineCustomer = () => {
    if (!newCustName.trim()) return;
    const created = addCustomer({
      name: newCustName.trim(),
      phone: newCustPhone.trim() || '+49 170 0000000',
      email: newCustEmail.trim() || 'guest@example.de',
      address: language === 'de' ? 'München' : 'Munich',
      birthday: '1992-01-01',
      preferredLanguage: language,
      favoriteServiceIds: [],
      notes: '',
    });
    setCustomerId(created.id);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustEmail('');
    setShowNewCustomer(false);
  };

  const handleSave = () => {
    if (!customerId || !professionalId || serviceIds.length === 0 || !workstationId) return;
    if (editingAppointment) {
      const ok = updateAppointment(editingAppointment.id, {
        customerId,
        professionalId,
        serviceIds,
        workstationId,
        date,
        startTime,
        durationMin: totalDuration,
        price: totalPrice,
        discount: effectiveDiscount,
        promoCode: promoCode || undefined,
        status,
        paymentStatus,
        paymentMethod,
        notes,
      });
      if (ok) {
        if (loyaltyPointsUsed > 0) {
          adjustLoyaltyPoints(
            customerId,
            -loyaltyPointsUsed,
            `Eingelöst im Termin (−€${loyaltyDiscount})`,
            `Redeemed on booking (−€${loyaltyDiscount})`,
            serviceIds[0],
            editingAppointment.id
          );
        }
        setQuickBookingOpen(false);
        setEditingAppointment(null);
      }
    } else {
      const created = addAppointment({
        customerId,
        professionalId,
        serviceIds,
        workstationId,
        date,
        startTime,
        durationMin: totalDuration,
        price: totalPrice,
        discount: effectiveDiscount,
        promoCode: promoCode || undefined,
        status,
        paymentStatus,
        paymentMethod,
        notes,
      });
      if (created) {
        if (loyaltyPointsUsed > 0) {
          adjustLoyaltyPoints(
            customerId,
            -loyaltyPointsUsed,
            `Eingelöst bei Buchung (−€${loyaltyDiscount})`,
            `Redeemed on booking (−€${loyaltyDiscount})`,
            serviceIds[0],
            created.id
          );
        } else if (paymentStatus === 'paid') {
          const earned = Math.floor(Math.max(0, totalPrice - effectiveDiscount));
          if (earned > 0) {
            adjustLoyaltyPoints(
              customerId,
              earned,
              'Punkte aus bezahltem Termin',
              'Earned from paid appointment',
              serviceIds[0],
              created.id
            );
          }
        }
        setQuickBookingOpen(false);
      }
    }
  };

  const close = () => {
    setQuickBookingOpen(false);
    setEditingAppointment(null);
  };

  return (
    <>
      <SlideDrawer
        open={quickBookingOpen}
        onClose={close}
        title={editingAppointment ? t.booking.editBooking : t.booking.newBooking}
        subtitle={
          isAdmin
            ? `${totalDuration} ${t.common.minutes} · ${formatCurrency(
                Math.max(0, totalPrice - effectiveDiscount),
                language
              )}`
            : `${totalDuration} ${t.common.minutes}`
        }
        widthClass="max-w-xl"
        footer={
          <div className="flex items-center justify-between gap-3">
            {editingAppointment && isAdmin ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.common.delete}
              </button>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-2.5">
              <SecondaryButton type="button" onClick={close}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton
                type="button"
                onClick={handleSave}
                disabled={conflicts.proConflict || conflicts.seatConflict}
              >
                {t.common.save}
              </PrimaryButton>
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Conflict Alert */}
          {(conflicts.proConflict || conflicts.seatConflict) && (
            <div className="p-3.5 rounded-xl bg-[#FCECEE] dark:bg-[#3a2323]/80 border border-[#B4434B]/30 flex items-start justify-between gap-3 text-xs text-[#8f3d3d] dark:text-[#eab3b3]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{t.common.conflictWarning}</p>
                  {conflicts.proConflict && <p className="mt-0.5">{t.booking.conflictPro}</p>}
                  {conflicts.seatConflict && <p className="mt-0.5">{t.booking.conflictSeat}</p>}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = findFreeSlot(
                    date,
                    totalDuration,
                    professionalId,
                    workstationId,
                    undefined,
                    editingAppointment?.id
                  );
                  setStartTime(next);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#8f3d3d] text-white text-[11px] font-medium whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
              >
                {language === 'de' ? 'Nächster freier Slot' : 'Next free slot'}
              </button>
            </div>
          )}

          {/* Customer Selector + Inline Creation */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2]">
                {t.booking.selectCustomer}
              </label>
              <button
                type="button"
                onClick={() => setShowNewCustomer((v) => !v)}
                className="text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline"
              >
                {showNewCustomer ? t.common.cancel : t.booking.newCustomerInline}
              </button>
            </div>
            {!showNewCustomer ? (
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className={InputClass}
              >
                {data.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.phone}
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3.5 rounded-xl glass-subtle space-y-2.5">
                <input
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder={t.booking.customerName}
                  className={InputClass}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    placeholder={t.booking.customerPhone}
                    className={InputClass}
                  />
                  <input
                    value={newCustEmail}
                    onChange={(e) => setNewCustEmail(e.target.value)}
                    placeholder={t.booking.customerEmail}
                    className={InputClass}
                  />
                </div>
                <PrimaryButton
                  type="button"
                  onClick={handleInlineCustomer}
                  className="w-full py-2 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.booking.createAndSelect}
                </PrimaryButton>
              </div>
            )}
          </div>

          {/* Service Multi-Select */}
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.booking.selectService}
            </label>
            <div className="max-h-44 overflow-y-auto grid grid-cols-1 gap-1.5 p-2 rounded-xl glass-subtle">
              {data.services
                .filter((s) => s.active)
                .map((s) => {
                  const selected = serviceIds.includes(s.id);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => toggleService(s.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                        selected
                          ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                          : 'hover:bg-white/70 dark:hover:bg-white/8 text-[#17251D] dark:text-[#F4F7F3]'
                      }`}
                    >
                      <span className="font-medium truncate">
                        {language === 'de' ? s.nameDe : s.nameEn}
                      </span>
                      <span className="font-mono-num opacity-85 whitespace-nowrap shrink-0">
                        {isAdmin ? `${s.durationMin}m · ${formatCurrency(s.price, language)}` : `${s.durationMin}m`}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Auto-Calculated Summary Strip */}
          <div className={`grid ${isAdmin ? 'grid-cols-2' : 'grid-cols-1'} gap-3 p-3.5 rounded-xl glass-subtle`}>
            <div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                {t.common.duration} ({t.booking.autoCalculated})
              </p>
              <p className="font-mono-num text-base font-medium text-[#17251D] dark:text-[#F4F7F3]">
                {totalDuration} {t.common.minutes}
              </p>
            </div>
            {isAdmin && (
              <div>
                <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  {t.common.price} ({t.booking.autoCalculated})
                </p>
                <p className="font-mono-num text-base font-medium text-[#17251D] dark:text-[#F4F7F3]">
                  {formatCurrency(Math.max(0, totalPrice - effectiveDiscount), language)}
                </p>
              </div>
            )}
          </div>

          {/* Professional & Workstation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.booking.selectPro}
              </label>
              <select
                value={professionalId}
                onChange={(e) => {
                  const id = e.target.value;
                  setProfessionalId(id);
                  const pro = data.professionals.find((p) => p.id === id);
                  if (pro && !editingAppointment) {
                    setWorkstationId(pro.assignedWorkstationId);
                  }
                }}
                className={InputClass}
              >
                {data.professionals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.booking.selectWorkstation}
              </label>
              <select
                value={workstationId}
                onChange={(e) => setWorkstationId(e.target.value)}
                className={InputClass}
              >
                {data.workstations.map((w) => (
                  <option key={w.id} value={w.id}>
                    {localizeWorkstationName(w.name, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.date}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.time}
              </label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={InputClass}
              >
                {TIME_OPTIONS.map((tm) => (
                  <option key={tm} value={tm}>
                    {tm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status & Payment */}
          <div className={`grid grid-cols-1 ${isAdmin ? 'sm:grid-cols-2' : ''} gap-3.5`}>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.status}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatus)}
                className={InputClass}
              >
                {(Object.keys(t.status.booking) as BookingStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {t.status.booking[st]}
                  </option>
                ))}
              </select>
            </div>
            {isAdmin && (
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {t.booking.paymentStatus}
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className={InputClass}
                >
                  {(Object.keys(t.status.payment) as PaymentStatus[]).map((ps) => (
                    <option key={ps} value={ps}>
                      {t.status.payment[ps]}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {isAdmin && (
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {t.booking.paymentMethod}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className={InputClass}
                >
                  {(Object.keys(t.status.method) as PaymentMethod[]).map((pm) => (
                    <option key={pm} value={pm}>
                      {t.status.method[pm]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {t.booking.discount}
                </label>
                <input
                  type="number"
                  min={0}
                  max={totalPrice}
                  value={discount}
                  onChange={(e) =>
                    setDiscount(Math.min(totalPrice, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className={InputClass}
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {language === 'de' ? 'Angebot / Rabattcode (optional)' : 'Apply Offer / Promo Code (optional)'}
                </label>
                <select
                  value={promoCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    setPromoCode(code);
                    if (!code) {
                      setDiscount(0);
                      return;
                    }
                    const res = validateOfferCode(code, totalPrice, serviceIds);
                    if (res.valid) {
                      setDiscount(res.discountAmount);
                    }
                  }}
                  className={InputClass}
                >
                  <option value="">
                    {language === 'de' ? 'Kein Code (manueller Rabatt)' : 'No code (manual discount)'}
                  </option>
                  {data.offers
                    .filter((o) => o.active)
                    .map((o) => (
                      <option key={o.id} value={o.code}>
                        {o.code} — {o.type === 'percent' ? `−${o.value}%` : `−€${o.value}`} · {language === 'de' ? o.titleDe : o.titleEn}
                      </option>
                    ))}
                </select>
              </div>
              {selectedCustomer && (
                <div className="col-span-2 p-3 rounded-xl border border-[#D99A18]/30 dark:border-[#FFB020]/30 bg-[#FFF6E0]/50 dark:bg-[#FFB020]/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <Award className="w-4 h-4 text-[#9A6B0A] dark:text-[#FFB020] shrink-0" />
                    <div>
                      <p className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                        {customerPoints} {language === 'de' ? 'Treuepunkte verfügbar' : 'loyalty points available'}
                      </p>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {maxRedeemBlocks > 0
                          ? language === 'de'
                            ? `100 Pkt. = €10 · bis zu −€${maxRedeemBlocks * 10} einlösbar`
                            : `100 pts = €10 · redeem up to −€${maxRedeemBlocks * 10}`
                          : language === 'de'
                          ? 'Ab 100 Punkten einlösbar (€10 Rabatt)'
                          : 'Redeemable from 100 pts (€10 off)'}
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      disabled={maxRedeemBlocks <= 0}
                      checked={redeemLoyalty && maxRedeemBlocks > 0}
                      onChange={(e) => setRedeemLoyalty(e.target.checked)}
                      className="accent-[#087D57]"
                    />
                    <span className="text-[#087D57] dark:text-[#20D995]">
                      {language === 'de' ? 'Einlösen' : 'Redeem'}
                    </span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.common.notes}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.booking.notesPlaceholder}
              className={InputClass}
            />
          </div>
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (editingAppointment) {
            deleteAppointment(editingAppointment.id);
            close();
          }
        }}
        title={t.booking.deleteConfirmTitle}
        message={t.booking.deleteConfirmText}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
      />
    </>
  );
};
