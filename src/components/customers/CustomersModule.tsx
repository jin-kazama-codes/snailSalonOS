import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Phone,
  Mail,
  Cake,
  CalendarPlus,
  MapPin,
  Trash2,
  Award,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { Customer, Language } from '../../types';
import { formatCurrency, formatDate, localizeCity, localizeCustomerNotes } from '../../utils/format';
import {
  Avatar,
  EmptyState,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SlideDrawer,
} from '../common/UI';

function daysUntilBirthday(birthdayISO: string): number {
  if (!birthdayISO) return 999;
  const [, m, d] = birthdayISO.split('-').map(Number);
  const now = new Date();
  const next = new Date(now.getFullYear(), m - 1, d);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (next < todayStart) next.setFullYear(now.getFullYear() + 1);
  return Math.round((next.getTime() - todayStart.getTime()) / 86400000);
}

export const CustomersModule: React.FC<{ restrictedProId?: string }> = ({
  restrictedProId,
}) => {
  const {
    data,
    language,
    t,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    adjustLoyaltyPoints,
    openNewBookingWithDefaults,
  } = useSalon();

  const [tab, setTab] = useState<'all' | 'recent' | 'frequent' | 'birthdays'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [redeemServiceId, setRedeemServiceId] = useState('');
  const [bonusAmount, setBonusAmount] = useState(50);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: language === 'de' ? 'München' : 'Munich',
    birthday: '1990-05-15',
    preferredLanguage: 'de' as Language,
    notes: '',
  });

  const statsMap = useMemo(() => {
    const map = new Map<string, { visits: number; spend: number; lastDate: string }>();
    data.customers.forEach((c) => {
      const apts = data.appointments.filter(
        (a) => a.customerId === c.id && a.status !== 'cancelled'
      );
      const spend = apts
        .filter((a) => a.status === 'completed' || a.paymentStatus === 'paid')
        .reduce((s, a) => s + Math.max(0, a.price - a.discount), 0);
      const dates = apts.map((a) => a.date).sort().reverse();
      map.set(c.id, {
        visits: apts.length,
        spend,
        lastDate: dates[0] || c.lastVisit || '',
      });
    });
    return map;
  }, [data.customers, data.appointments]);

  const scopedCustomers = useMemo(() => {
    if (!restrictedProId) return data.customers;
    const myCustIds = new Set(
      data.appointments
        .filter((a) => a.professionalId === restrictedProId)
        .map((a) => a.customerId)
    );
    return data.customers.filter((c) => myCustIds.has(c.id));
  }, [data.customers, data.appointments, restrictedProId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = scopedCustomers.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q);
    });
    if (tab === 'recent') {
      list = [...list].sort((a, b) => {
        const da = statsMap.get(a.id)?.lastDate || '';
        const db = statsMap.get(b.id)?.lastDate || '';
        return db.localeCompare(da);
      });
    } else if (tab === 'frequent') {
      list = [...list].sort(
        (a, b) => (statsMap.get(b.id)?.visits || 0) - (statsMap.get(a.id)?.visits || 0)
      );
    } else if (tab === 'birthdays') {
      list = list
        .filter((c) => daysUntilBirthday(c.birthday) <= 45)
        .sort((a, b) => daysUntilBirthday(a.birthday) - daysUntilBirthday(b.birthday));
    }
    return list;
  }, [scopedCustomers, search, tab, statsMap]);

  const openModal = (cust?: Customer) => {
    if (cust) {
      setEditing(cust);
      setForm({
        name: cust.name,
        email: cust.email,
        phone: cust.phone,
        address: cust.address,
        birthday: cust.birthday,
        preferredLanguage: cust.preferredLanguage,
        notes: cust.notes,
      });
    } else {
      setEditing(null);
      setForm({
        name: '',
        email: '',
        phone: '+49 ',
        address: language === 'de' ? 'München' : 'Munich',
        birthday: '1992-01-01',
        preferredLanguage: language,
        notes: '',
      });
    }
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editing) {
      updateCustomer(editing.id, form);
    } else {
      addCustomer({ ...form, favoriteServiceIds: [] });
    }
    setModalOpen(false);
  };

  const liveSelected = selected ? data.customers.find((c) => c.id === selected.id) || null : null;

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        title={restrictedProId ? t.nav.my_customers : t.customers.title}
        subtitle={`${scopedCustomers.length} ${language === 'de' ? 'Kontakte' : 'profiles'}`}
        actions={
          !restrictedProId ? (
            <PrimaryButton onClick={() => openModal()}>
              <Plus className="w-4 h-4" />
              {t.customers.addCustomer}
            </PrimaryButton>
          ) : undefined
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 glass-panel rounded-[18px] p-3">
        <div className="flex items-center p-1 rounded-xl glass-subtle overflow-x-auto">
          {(['all', 'recent', 'frequent', 'birthdays'] as const).map((tb) => (
            <button
              key={tb}
              onClick={() => setTab(tb)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                tab === tb
                  ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                  : 'text-[#718078] dark:text-[#9BAFA2]'
              }`}
            >
              {t.customers.tabs[tb]}
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#718078] dark:text-[#9BAFA2]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search}
            className={`${InputClass} pl-9 py-2 text-xs`}
          />
        </div>
      </div>

      {/* Customer Cards Grid */}
      {filtered.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon={<Cake className="w-5 h-5" />}
            title={t.common.noResults}
            description={t.common.tryAnotherFilter}
          />
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((c) => {
            const st = statsMap.get(c.id) || { visits: 0, spend: 0, lastDate: '' };
            const bDays = daysUntilBirthday(c.birthday);
            return (
              <GlassCard
                key={c.id}
                onClick={() => setSelected(c)}
                className="p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-start gap-3">
                  <Avatar name={c.name} color={c.avatarColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                      {c.name}
                    </h3>
                    <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                      {c.phone}
                    </p>
                    {bDays <= 14 && (
                      <p className="text-[11px] font-medium text-[#0F615B] dark:text-[#4FD1C5] inline-flex items-center gap-1 mt-0.5">
                        <Cake className="w-3 h-3" />
                        {t.customers.birthdaySoon} ({formatDate(c.birthday, language, 'short')})
                      </p>
                    )}
                    <p className="text-[11px] font-medium text-[#9A6B0A] dark:text-[#FFB020] inline-flex items-center gap-1 mt-1">
                      <Award className="w-3 h-3" />
                      {c.loyaltyPoints || 0} {language === 'de' ? 'Treuepunkte' : 'pts'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#294438]/10 dark:border-white/8 text-xs">
                  <div>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {t.customers.visits}
                    </p>
                    <p className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                      {st.visits}
                    </p>
                  </div>
                  {!restrictedProId ? (
                    <div className="text-right">
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {t.customers.totalSpending}
                      </p>
                      <p className="font-mono-num font-medium text-[#17251D] dark:text-[#F4F7F3]">
                        {formatCurrency(st.spend, language)}
                      </p>
                    </div>
                  ) : (
                    <div className="text-right">
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {t.customers.lastVisit}
                      </p>
                      <p className="font-mono-num text-[#17251D] dark:text-[#F4F7F3]">
                        {st.lastDate ? formatDate(st.lastDate, language, 'short') : '—'}
                      </p>
                    </div>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Detail Slide Drawer */}
      <SlideDrawer
        open={Boolean(liveSelected)}
        onClose={() => setSelected(null)}
        title={liveSelected?.name || ''}
        subtitle={
          liveSelected ? `${t.customers.preferredLang}: ${liveSelected.preferredLanguage.toUpperCase()}` : ''
        }
        footer={
          liveSelected && (
            <div className="flex items-center justify-between gap-2">
              {!restrictedProId ? (
                <SecondaryButton onClick={() => openModal(liveSelected)}>
                  {t.common.edit}
                </SecondaryButton>
              ) : (
                <div />
              )}
              <PrimaryButton
                onClick={() => {
                  openNewBookingWithDefaults({
                    customerId: liveSelected.id,
                    professionalId: restrictedProId,
                  });
                  setSelected(null);
                }}
              >
                <CalendarPlus className="w-4 h-4" />
                {t.customers.quickRebook}
              </PrimaryButton>
            </div>
          )
        }
      >
        {liveSelected && (() => {
          const st = statsMap.get(liveSelected.id) || { visits: 0, spend: 0, lastDate: '' };
          const history = data.appointments
            .filter((a) => a.customerId === liveSelected.id)
            .sort((a, b) => b.date.localeCompare(a.date));
          return (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar name={liveSelected.name} color={liveSelected.avatarColor} size="xl" />
                <div className="space-y-1 text-xs text-[#4A5A51] dark:text-[#9BAFA2]">
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2]" />
                    {liveSelected.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2]" />
                    {liveSelected.email}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2]" />
                    {localizeCity(liveSelected.address, language)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Cake className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2]" />
                    {formatDate(liveSelected.birthday, language, 'medium')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 rounded-[16px] glass-subtle">
                <div>
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {t.customers.visits}
                  </p>
                  <p className="font-mono-num text-xl font-medium text-[#17251D] dark:text-[#F4F7F3]">
                    {st.visits}
                  </p>
                </div>
                {!restrictedProId && (
                  <div>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {t.customers.totalSpending}
                    </p>
                    <p className="font-mono-num text-xl font-medium text-[#17251D] dark:text-[#F4F7F3]">
                      {formatCurrency(st.spend, language)}
                    </p>
                  </div>
                )}
              </div>

              {/* Loyalty Points & Service Redemption */}
              {(() => {
                const pts = liveSelected.loyaltyPoints || 0;
                const valueEur = Math.floor(pts / 10);
                const loyHistory = (data.loyaltyTransactions || []).filter(
                  (tx) => tx.customerId === liveSelected.id
                );
                const activeSrvs = data.services.filter((s) => s.active);
                const chosenSrv =
                  activeSrvs.find((s) => s.id === redeemServiceId) || activeSrvs[0];
                const srvPointsCost = chosenSrv ? Math.round(chosenSrv.price * 10) : 100;
                return (
                  <div className="p-4 rounded-[16px] border border-[#D99A18]/30 dark:border-[#FFB020]/30 bg-gradient-to-br from-[#FFF6E0]/60 to-[#E6F7F0]/60 dark:from-[#FFB020]/10 dark:to-[#20D995]/8 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-[#9A6B0A] dark:text-[#FFB020]" />
                        <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                          {language === 'de' ? 'Treuepunkte & Prämien' : 'Loyalty Points & Rewards'}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {language === 'de' ? '100 Pkt. = €10' : '100 pts = €10'}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <p className="font-mono-num text-2xl font-semibold text-[#9A6B0A] dark:text-[#FFB020]">
                        {pts}{' '}
                        <span className="text-xs font-normal text-[#718078] dark:text-[#9BAFA2]">
                          {language === 'de' ? 'Pkt.' : 'pts'}
                        </span>
                      </p>
                      <p className="text-xs text-[#087D57] dark:text-[#20D995] font-medium">
                        {language === 'de' ? `Wert: ${formatCurrency(valueEur, language)}` : `Value: ${formatCurrency(valueEur, language)}`}
                      </p>
                    </div>

                    {!restrictedProId && (
                      <div className="space-y-2.5 pt-2 border-t border-[#294438]/10 dark:border-white/10">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={10}
                            step={10}
                            value={bonusAmount}
                            onChange={(e) => setBonusAmount(Math.max(10, Number(e.target.value) || 0))}
                            className={`${InputClass} py-1.5 text-xs w-24`}
                          />
                          <SecondaryButton
                            onClick={() =>
                              adjustLoyaltyPoints(
                                liveSelected.id,
                                bonusAmount,
                                'Treue-Bonus gutgeschrieben',
                                'Loyalty bonus points awarded'
                              )
                            }
                            className="flex-1 py-1.5 text-xs justify-center"
                          >
                            + {language === 'de' ? 'Bonuspunkte' : 'Add Bonus Points'}
                          </SecondaryButton>
                        </div>

                        {activeSrvs.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-medium text-[#4A5A51] dark:text-[#9BAFA2]">
                              {language === 'de' ? 'Für Leistung einlösen:' : 'Redeem for Service:'}
                            </p>
                            <div className="flex gap-2">
                              <select
                                value={chosenSrv?.id || ''}
                                onChange={(e) => setRedeemServiceId(e.target.value)}
                                className={`${InputClass} py-1.5 text-xs flex-1`}
                              >
                                {activeSrvs.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {language === 'de' ? s.nameDe : s.nameEn} ({Math.round(s.price * 10)}{' '}
                                    {language === 'de' ? 'Pkt.' : 'pts'})
                                  </option>
                                ))}
                              </select>
                              <PrimaryButton
                                disabled={pts < srvPointsCost || !chosenSrv}
                                onClick={() => {
                                  if (!chosenSrv) return;
                                  adjustLoyaltyPoints(
                                    liveSelected.id,
                                    -srvPointsCost,
                                    `Eingelöst für ${chosenSrv.nameDe}`,
                                    `Redeemed for ${chosenSrv.nameEn}`,
                                    chosenSrv.id
                                  );
                                }}
                                className="py-1.5 px-3 text-xs shrink-0"
                              >
                                {language === 'de' ? 'Einlösen' : 'Redeem'}
                              </PrimaryButton>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {loyHistory.length > 0 && (
                      <div className="pt-2 border-t border-[#294438]/10 dark:border-white/10 space-y-1 max-h-28 overflow-y-auto">
                        {loyHistory.slice(0, 5).map((tx) => (
                          <div key={tx.id} className="flex items-center justify-between text-[11px]">
                            <span className="text-[#4A5A51] dark:text-[#9BAFA2] truncate pr-2">
                              {language === 'de' ? tx.reasonDe : tx.reasonEn}
                            </span>
                            <span
                              className={`font-mono-num font-semibold shrink-0 ${
                                tx.points >= 0
                                  ? 'text-[#087D57] dark:text-[#20D995]'
                                  : 'text-[#B4434B] dark:text-[#E06C75]'
                              }`}
                            >
                              {tx.points >= 0 ? `+${tx.points}` : tx.points}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {liveSelected.favoriteServiceIds.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-1.5">
                    {t.customers.favoriteServices}
                  </p>
                  <p className="text-sm text-[#17251D] dark:text-[#F4F7F3]">
                    {liveSelected.favoriteServiceIds
                      .map((id) => {
                        const s = data.services.find((x) => x.id === id);
                        return s ? (language === 'de' ? s.nameDe : s.nameEn) : '';
                      })
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-1.5">
                  {t.customers.personalNotes}
                </p>
                <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2] p-3.5 rounded-xl glass-subtle leading-relaxed">
                  {localizeCustomerNotes(liveSelected.notes, language) || '—'}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#718078] dark:text-[#9BAFA2] mb-2">
                  {t.customers.appointmentHistory}
                </p>
                <div className="divide-y divide-[#294438]/10 dark:divide-white/8">
                  {history.length === 0 ? (
                    <p className="text-xs text-[#718078] dark:text-[#9BAFA2] py-3">{t.customers.noVisits}</p>
                  ) : (
                    history.slice(0, 10).map((a) => {
                      const srv = data.services.find((s) => s.id === a.serviceIds[0]);
                      const pro = data.professionals.find((p) => p.id === a.professionalId);
                      return (
                        <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-medium text-[#17251D] dark:text-[#F4F7F3]">
                              {language === 'de' ? srv?.nameDe : srv?.nameEn}
                            </p>
                            <p className="text-[#718078] dark:text-[#9BAFA2]">
                              {formatDate(a.date, language, 'medium')} · {a.startTime} ·{' '}
                              {pro?.name.split(' ')[0]}
                            </p>
                          </div>
                          {!restrictedProId && (
                            <span className="font-mono-num text-[#17251D] dark:text-[#F4F7F3]">
                              {formatCurrency(a.price - a.discount, language)}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </SlideDrawer>

      {/* Add/Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.customers.editCustomer : t.customers.addCustomer}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.booking.customerName}
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.customers.phone}
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.customers.email}
              </label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.customers.birthday}
              </label>
              <input
                type="date"
                value={form.birthday}
                onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.customers.preferredLang}
              </label>
              <select
                value={form.preferredLanguage}
                onChange={(e) =>
                  setForm({ ...form, preferredLanguage: e.target.value as Language })
                }
                className={InputClass}
              >
                <option value="de">Deutsch</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.customers.address}
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.customers.personalNotes}
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            {editing ? (
              <button
                onClick={() => {
                  deleteCustomer(editing.id);
                  setModalOpen(false);
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.common.delete}
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <SecondaryButton onClick={() => setModalOpen(false)}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton onClick={handleSave} disabled={!form.name.trim()}>
                {t.common.save}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
