import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  Sun,
  Moon,
  ShieldCheck,
  Scissors,
  Clock,
  Building2,
  Plus,
  Pencil,
  Trash2,
  Lock,
  MapPin,
  Phone,
  Check,
  AlertTriangle,
  LogIn,
  LogOut,
  Coffee,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEMO_USERS } from '../../data/mockData';
import { PLAN_BRANCH_LIMITS, PlanTier, ProAvailabilityStatus, SalonBranch } from '../../types';
import {
  DEFAULT_BRANCH_COLORS,
  calcAttendanceMinutes,
  formatMinutesHM,
  getPlanLabel,
} from '../../utils/branches';
import {
  formatDate,
  getTodayISO,
  localizeAddress,
  localizeBranchName,
  localizeCity,
  localizeSalonName,
  localizeSalonPhone,
  localizeWorkstationName,
} from '../../utils/format';
import {
  getAttendanceStatusLabel,
  getAttendanceStatusStyle,
} from '../professionals/AttendancePanel';
import {
  Avatar,
  ConfirmModal,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
} from '../common/UI';

const DAY_LABELS_DE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const DAY_LABELS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const SettingsModule: React.FC = () => {
  const {
    data,
    language,
    setLanguage,
    theme,
    toggleTheme,
    t,
    updateSettings,
    resetDemoData,
    login,
    activePlan,
    maxBranches,
    setActivePlan,
    addBranch,
    updateBranch,
    deleteBranch,
    showToast,
  } = useSalon();

  const isDe = language === 'de';
  const [form, setForm] = useState(data.settings);
  const [confirmReset, setConfirmReset] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<SalonBranch | null>(null);
  const [deleteBranchTarget, setDeleteBranchTarget] = useState<SalonBranch | null>(null);
  const [branchForm, setBranchForm] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    email: '',
    openingTime: '09:00',
    closingTime: '20:00',
    managerName: '',
    accentColor: DEFAULT_BRANCH_COLORS[0],
    active: true,
  });

  useEffect(() => {
    setForm(data.settings);
  }, [data.settings]);

  const atBranchLimit = data.branches.length >= maxBranches;
  const overBranchLimit = data.branches.length > maxBranches;
  const quotaPct = Math.min(100, Math.round((data.branches.length / Math.max(1, maxBranches)) * 100));

  const openAddBranch = () => {
    if (atBranchLimit) {
      showToast(
        isDe
          ? `Filial-Limit erreicht: ${getPlanLabel(activePlan)} erlaubt maximal ${maxBranches} ${maxBranches === 1 ? 'Filiale' : 'Filialen'}. Upgrade auf Growth (3) oder Professional (7).`
          : `Branch limit reached: ${getPlanLabel(activePlan)} allows up to ${maxBranches} ${maxBranches === 1 ? 'branch' : 'branches'}. Upgrade to Growth (3) or Professional (7).`,
        'warning'
      );
      return;
    }
    setEditingBranch(null);
    setBranchForm({
      name: '',
      city: isDe ? '80538 München' : 'Burford, OX18 4QA',
      address: '',
      phone: '',
      email: '',
      openingTime: '09:00',
      closingTime: '19:30',
      managerName: '',
      accentColor: DEFAULT_BRANCH_COLORS[data.branches.length % DEFAULT_BRANCH_COLORS.length],
      active: true,
    });
    setBranchModalOpen(true);
  };

  const openEditBranch = (branch: SalonBranch) => {
    setEditingBranch(branch);
    setBranchForm({
      name: branch.name,
      city: branch.city,
      address: branch.address,
      phone: branch.phone,
      email: branch.email,
      openingTime: branch.openingTime,
      closingTime: branch.closingTime,
      managerName: branch.managerName || '',
      accentColor: branch.accentColor || DEFAULT_BRANCH_COLORS[0],
      active: branch.active,
    });
    setBranchModalOpen(true);
  };

  const handleSaveBranch = () => {
    if (!branchForm.name.trim() || !branchForm.address.trim()) {
      showToast(
        isDe ? 'Bitte Name und Adresse angeben.' : 'Please enter a branch name and address.',
        'warning'
      );
      return;
    }
    if (editingBranch) {
      updateBranch(editingBranch.id, {
        ...branchForm,
        name: branchForm.name.trim(),
        address: branchForm.address.trim(),
        city: branchForm.city.trim(),
      });
      setBranchModalOpen(false);
    } else {
      const created = addBranch({
        ...branchForm,
        name: branchForm.name.trim(),
        address: branchForm.address.trim(),
        city: branchForm.city.trim(),
        isMain: false,
      });
      if (created) setBranchModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <SectionHeader
        title={t.settings.title}
        subtitle={`${localizeSalonName(data.settings.salonName, language)} · ${localizeCity(data.settings.city, language)}`}
      />

      {/* Branches & Package Tier Limits */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#087D57] dark:text-[#FFB020]" />
              {isDe ? 'Filialen & Paketlimit' : 'Branches & Plan Limit'}
            </h2>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5">
              {isDe
                ? 'Starter: 1 Filiale · Growth: 3 Filialen · Professional: 7 Filialen'
                : 'Starter: 1 branch · Growth: 3 branches · Professional: 7 branches'}
            </p>
          </div>
          {atBranchLimit ? (
            <SecondaryButton type="button" onClick={openAddBranch} className="shrink-0 opacity-85">
              <Lock className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />
              {isDe ? `Limit erreicht (${data.branches.length}/${maxBranches})` : `Limit reached (${data.branches.length}/${maxBranches})`}
            </SecondaryButton>
          ) : (
            <PrimaryButton type="button" onClick={openAddBranch} className="shrink-0">
              <Plus className="w-4 h-4" />
              {isDe ? 'Neue Filiale' : 'Add Branch'}
            </PrimaryButton>
          )}
        </div>

        {/* Tier Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['starter', 'growth', 'professional'] as PlanTier[]).map((tier) => {
            const selected = activePlan === tier;
            const limit = PLAN_BRANCH_LIMITS[tier];
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setActivePlan(tier)}
                className={`p-3.5 rounded-2xl border text-left transition-[border-color,background-color] cursor-pointer ${
                  selected
                    ? 'bg-[#E6F7F0] border-[#087D57]/50 dark:bg-[#20D995]/12 dark:border-[#20D995]/50'
                    : 'glass-subtle hover:border-[#D99A18]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                    {getPlanLabel(tier)}
                  </span>
                  {selected && (
                    <span className="w-5 h-5 rounded-full bg-[#087D57] dark:bg-[#20D995] text-white dark:text-[#080D0B] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="font-mono-num text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1">
                  {limit}{' '}
                  {isDe
                    ? limit === 1
                      ? 'Filiale inklusive'
                      : 'Filialen inklusive'
                    : limit === 1
                    ? 'branch included'
                    : 'branches included'}
                </p>
              </button>
            );
          })}
        </div>

        {/* Quota Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#4A5A51] dark:text-[#9BAFA2]">
              {isDe ? 'Genutzte Filialplätze' : 'Branch slots used'} ({getPlanLabel(activePlan)})
            </span>
            <span
              className={`font-mono-num font-semibold ${
                overBranchLimit
                  ? 'text-[#B4434B] dark:text-[#F09299]'
                  : atBranchLimit
                  ? 'text-[#9A6B0A] dark:text-[#FFB020]'
                  : 'text-[#087D57] dark:text-[#20D995]'
              }`}
            >
              {data.branches.length} / {maxBranches}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#DFE8DF] dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                overBranchLimit
                  ? 'bg-[#B4434B]'
                  : 'bg-gradient-to-r from-[#087D57] to-[#D99A18] dark:from-[#20D995] dark:to-[#FFB020]'
              }`}
              style={{ width: `${quotaPct}%` }}
            />
          </div>
          {overBranchLimit && (
            <p className="text-xs text-[#B4434B] dark:text-[#F09299] inline-flex items-center gap-1.5 pt-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {isDe
                ? `Ihr gewähltes Paket (${getPlanLabel(activePlan)}) umfasst ${maxBranches} ${maxBranches === 1 ? 'Filiale' : 'Filialen'}, aktuell sind ${data.branches.length} angelegt. Es können keine weiteren Filialen hinzugefügt werden.`
                : `Your selected plan (${getPlanLabel(activePlan)}) includes ${maxBranches} ${maxBranches === 1 ? 'branch' : 'branches'}, while ${data.branches.length} exist. Existing data is preserved, but new branches are locked.`}
            </p>
          )}
        </div>

        {/* Branch List */}
        <div className="space-y-2.5 pt-1">
          {data.branches.map((branch) => {
            const staffCount = data.professionals.filter((p) => p.branchId === branch.id).length;
            const seatCount = data.workstations.filter((w) => w.branchId === branch.id).length;
            return (
              <div
                key={branch.id}
                className="p-4 rounded-2xl glass-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: branch.accentColor || '#087D57' }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                        {localizeBranchName(branch.name, language)}
                      </p>
                      {branch.isMain && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#087D57]/10 text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995]">
                          {isDe ? 'Hauptfiliale' : 'Main'}
                        </span>
                      )}
                      {!branch.active && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#B4434B]/10 text-[#B4434B] dark:text-[#F09299]">
                          {isDe ? 'Pausiert' : 'Paused'}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#718078] dark:text-[#9BAFA2] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {localizeAddress(branch.address, language)}, {localizeCity(branch.city, language)}
                      </span>
                      {branch.phone && (
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Phone className="w-3 h-3" />
                          {localizeSalonPhone(branch.phone, language)}
                        </span>
                      )}
                      <span className="font-mono-num">
                        {branch.openingTime}–{branch.closingTime}
                      </span>
                      <span className="font-mono-num">
                        {staffCount} {isDe ? 'Team' : 'staff'} · {seatCount} {isDe ? 'Plätze' : 'chairs'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => updateBranch(branch.id, { active: !branch.active })}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                      branch.active
                        ? 'bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995]'
                        : 'bg-black/5 text-[#718078] dark:bg-white/10 dark:text-[#9BAFA2]'
                    }`}
                  >
                    {branch.active ? (isDe ? 'Aktiv' : 'Active') : isDe ? 'Pausiert' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditBranch(branch)}
                    aria-label={isDe ? 'Bearbeiten' : 'Edit'}
                    className="p-2 rounded-xl text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={branch.isMain || data.branches.length <= 1}
                    onClick={() => setDeleteBranchTarget(branch)}
                    aria-label={isDe ? 'Löschen' : 'Delete'}
                    className="p-2 rounded-xl text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Salon Profile */}
      <GlassCard className="p-6 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
          {t.settings.salonProfile}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.settings.salonName}
            </label>
            <input
              value={form.salonName}
              onChange={(e) => setForm({ ...form, salonName: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.settings.city}
            </label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.settings.address}
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={InputClass}
            />
          </div>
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
              {t.settings.openingTime}
            </label>
            <input
              type="time"
              value={form.openingTime}
              onChange={(e) => setForm({ ...form, openingTime: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.settings.closingTime}
            </label>
            <input
              type="time"
              value={form.closingTime}
              onChange={(e) => setForm({ ...form, closingTime: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.settings.vatRate}
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.vatRate}
              onChange={(e) =>
                setForm({
                  ...form,
                  vatRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                })
              }
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.settings.bufferMin}
            </label>
            <input
              type="number"
              min={0}
              value={form.bookingBufferMin}
              onChange={(e) =>
                setForm({ ...form, bookingBufferMin: Math.max(0, Number(e.target.value) || 0) })
              }
              className={InputClass}
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#4A5A51] dark:text-[#9BAFA2] cursor-pointer">
          <input
            type="checkbox"
            checked={form.autoConfirmBookings}
            onChange={(e) => setForm({ ...form, autoConfirmBookings: e.target.checked })}
            className="accent-[#087D57]"
          />
          {t.settings.autoConfirm}
        </label>
        <div className="flex justify-end">
          <PrimaryButton onClick={() => updateSettings(form)}>{t.common.save}</PrimaryButton>
        </div>
      </GlassCard>

      {/* Preferences */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
          {t.settings.preferences}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 rounded-xl glass-subtle">
            <span className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3]">
              {t.common.language}
            </span>
            <div className="flex p-1 rounded-lg bg-black/5 dark:bg-white/10">
              <button
                onClick={() => setLanguage('de')}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  language === 'de' ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3]' : 'text-[#718078]'
                }`}
              >
                DE
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-md text-xs font-medium ${
                  language === 'en' ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3]' : 'text-[#718078]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl glass-subtle">
            <span className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3]">
              {theme === 'light' ? t.common.themeLight : t.common.themeDark}
            </span>
            <SecondaryButton onClick={toggleTheme} className="py-1.5 text-xs">
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {theme === 'light' ? t.common.themeDark : t.common.themeLight}
            </SecondaryButton>
          </div>
        </div>
      </GlassCard>

      {/* Demo Accounts */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
          {t.settings.demoAccounts}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DEMO_USERS.map((u) => (
            <button
              key={u.id}
              onClick={() => login(u, true)}
              className="p-3.5 rounded-xl glass-subtle text-left hover:border-[#D99A18]/50 transition-colors flex items-center gap-3"
            >
              <Avatar name={u.name} src={u.avatar} color={u.avatarColor} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                  {u.name}
                </p>
                <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] inline-flex items-center gap-1">
                  {u.role === 'admin' ? (
                    <ShieldCheck className="w-3 h-3 text-[#087D57] dark:text-[#20D995]" />
                  ) : (
                    <Scissors className="w-3 h-3 text-[#6A9D35]" />
                  )}
                  {u.role === 'admin' ? 'Admin' : 'Stylist'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Reset Demo Data */}
      <GlassCard className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
            {t.settings.demoManagement}
          </h2>
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-1 max-w-xl">
            {t.settings.demoDesc}
          </p>
        </div>
        <button
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium bg-[#B4434B] text-white hover:bg-[#9B363E] transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.settings.resetDemo}
        </button>
      </GlassCard>

      <ConfirmModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title={t.settings.resetConfirmTitle}
        message={t.settings.resetConfirmText}
        confirmLabel={t.settings.resetDemo}
        cancelLabel={t.common.cancel}
        destructive
      />

      <ConfirmModal
        open={Boolean(deleteBranchTarget)}
        onClose={() => setDeleteBranchTarget(null)}
        onConfirm={() => {
          if (deleteBranchTarget) deleteBranch(deleteBranchTarget.id);
          setDeleteBranchTarget(null);
        }}
        title={isDe ? 'Filiale löschen?' : 'Delete Branch?'}
        message={
          isDe
            ? `Möchten Sie „${deleteBranchTarget?.name || ''}“ entfernen? Zugewiesenes Team, Termine und Zahlungen werden sicher zur Hauptfiliale übertragen.`
            : `Remove "${deleteBranchTarget?.name || ''}"? Assigned team members, appointments, and payments will safely transfer to the main branch.`
        }
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
      />

      <Modal
        open={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        title={
          editingBranch
            ? isDe
              ? 'Filiale bearbeiten'
              : 'Edit Branch'
            : isDe
            ? 'Neue Filiale anlegen'
            : 'Add New Branch'
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Filialname *' : 'Branch Name *'}
              </label>
              <input
                value={branchForm.name}
                onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                placeholder={isDe ? 'z. B. Bogenhausen' : 'e.g. Bogenhausen'}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Filialleitung' : 'Branch Manager'}
              </label>
              <input
                value={branchForm.managerName}
                onChange={(e) => setBranchForm({ ...branchForm, managerName: e.target.value })}
                placeholder={isDe ? 'z. B. Anna Weber' : 'e.g. Anna Weber'}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Adresse *' : 'Street Address *'}
              </label>
              <input
                value={branchForm.address}
                onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                placeholder="Prinzregentenstraße 55"
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'PLZ & Stadt' : 'Postal Code & City'}
              </label>
              <input
                value={branchForm.city}
                onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                placeholder="81675 München"
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.customers.phone}
              </label>
              <input
                value={branchForm.phone}
                onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
                placeholder={isDe ? '+49 89 2429 8400' : '+44 1993 824400'}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.customers.email}
              </label>
              <input
                value={branchForm.email}
                onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
                placeholder={
                  isDe ? 'bogenhausen@atelier-lumiere.de' : 'woodstock@meadowandco.co.uk'
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.settings.openingTime}
              </label>
              <input
                type="time"
                value={branchForm.openingTime}
                onChange={(e) => setBranchForm({ ...branchForm, openingTime: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.settings.closingTime}
              </label>
              <input
                type="time"
                value={branchForm.closingTime}
                onChange={(e) => setBranchForm({ ...branchForm, closingTime: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
              {isDe ? 'Kennfarbe' : 'Branch Accent Color'}
            </label>
            <div className="flex items-center gap-2.5 flex-wrap">
              {DEFAULT_BRANCH_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setBranchForm({ ...branchForm, accentColor: hex })}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                    branchForm.accentColor === hex ? 'scale-110 ring-2 ring-offset-2 ring-[#17251D] dark:ring-[#F4F7F3] dark:ring-offset-[#101B16]' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={hex}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#294438]/12 dark:border-white/10">
            <SecondaryButton type="button" onClick={() => setBranchModalOpen(false)}>
              {t.common.cancel}
            </SecondaryButton>
            <PrimaryButton type="button" onClick={handleSaveBranch}>
              {editingBranch ? t.common.save : isDe ? 'Filiale erstellen' : 'Create Branch'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export const ProAvailabilityView: React.FC = () => {
  const {
    data,
    user,
    language,
    t,
    setProfessionalStatus,
    updateProfessional,
    clockInProfessional,
    clockOutProfessional,
    startBreakProfessional,
    endBreakProfessional,
  } = useSalon();
  const isDe = language === 'de';
  const pro =
    data.professionals.find((p) => p.id === (user?.professionalId || 'pro-1')) ||
    data.professionals[0];
  const [holidayDate, setHolidayDate] = useState('');
  const dayNames = isDe ? DAY_LABELS_DE : DAY_LABELS_EN;

  const todayISO = getTodayISO();
  const todayRecord = (data.attendance || []).find(
    (r) => r.professionalId === pro.id && r.date === todayISO
  );
  const { workedMin, breakMin } = calcAttendanceMinutes(todayRecord);
  const openBreak = (todayRecord?.breaks || []).find((b) => !b.end);
  const effectiveStatus = todayRecord?.status || 'absent';
  const badge = getAttendanceStatusStyle(effectiveStatus);
  const hasClockedIn = Boolean(todayRecord?.clockIn);
  const hasClockedOut = Boolean(todayRecord?.clockOut);

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <SectionHeader
        title={t.nav.my_availability}
        subtitle={pro.name}
      />

      {/* Today's Attendance / Heutige Zeiterfassung */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {isDe ? 'Heutige Zeiterfassung' : "Today's Attendance"}
            </h2>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5">
              {formatDate(todayISO, language, 'long')}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium ${badge.bg} ${badge.text}`}
          >
            <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
            {getAttendanceStatusLabel(effectiveStatus, isDe)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl glass-subtle">
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Kommen' : 'Clock In'}
            </p>
            <p className="font-mono-num text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
              {todayRecord?.clockIn || '—'}
            </p>
          </div>
          <div className="p-3 rounded-xl glass-subtle">
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Gehen' : 'Clock Out'}
            </p>
            <p className="font-mono-num text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
              {todayRecord?.clockOut || (hasClockedIn ? (isDe ? 'Aktiv' : 'Active') : '—')}
            </p>
          </div>
          <div className="p-3 rounded-xl glass-subtle">
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Pausenzeit' : 'Breaks'}
            </p>
            <p className="font-mono-num text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
              {formatMinutesHM(breakMin)}
            </p>
          </div>
          <div className="p-3 rounded-xl glass-subtle">
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Netto gearbeitet' : 'Net Worked'}
            </p>
            <p className="font-mono-num text-base font-semibold text-[#087D57] dark:text-[#20D995] mt-0.5">
              {formatMinutesHM(workedMin)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {!hasClockedIn && (
            <PrimaryButton onClick={() => clockInProfessional(pro.id)}>
              <LogIn className="w-4 h-4" />
              {isDe ? 'Einstempeln' : 'Clock In'}
            </PrimaryButton>
          )}
          {hasClockedIn && !hasClockedOut && (
            <>
              {openBreak ? (
                <PrimaryButton onClick={() => endBreakProfessional(pro.id)}>
                  <Coffee className="w-4 h-4" />
                  {isDe ? 'Pause beenden' : 'End Break'}
                </PrimaryButton>
              ) : (
                <SecondaryButton onClick={() => startBreakProfessional(pro.id)}>
                  <Coffee className="w-4 h-4" />
                  {isDe ? 'Pause starten' : 'Start Break'}
                </SecondaryButton>
              )}
              <button
                type="button"
                onClick={() => clockOutProfessional(pro.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#B4434B] hover:bg-[#9B363E] text-white dark:bg-[#E06C75] dark:text-[#080D0B] dark:hover:bg-[#EA848C] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {isDe ? 'Ausstempeln' : 'Clock Out'}
              </button>
            </>
          )}
          {hasClockedOut && (
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2] self-center">
              {isDe
                ? 'Ihre heutige Schicht wurde abgeschlossen.'
                : 'Your shift for today has been completed.'}
            </p>
          )}
        </div>

        {todayRecord?.breaks && todayRecord.breaks.length > 0 && (
          <div className="pt-2 border-t border-[#294438]/12 dark:border-white/8 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#718078] dark:text-[#9BAFA2]">
              {isDe ? 'Heutige Pausen:' : "Today's breaks:"}
            </span>
            {todayRecord.breaks.map((br) => (
              <span
                key={br.id}
                className="px-2.5 py-1 rounded-lg glass-subtle font-mono-num text-[#17251D] dark:text-[#F4F7F3]"
              >
                {br.start}–{br.end || (isDe ? 'läuft' : 'now')}
                {br.note ? ` · ${br.note}` : ''}
              </span>
            ))}
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
          {t.dashboard.myStatus}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(['available', 'busy', 'on_break', 'off_duty'] as ProAvailabilityStatus[]).map((st) => (
            <button
              key={st}
              onClick={() => setProfessionalStatus(pro.id, st)}
              className={`py-2.5 px-3 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                pro.status === st
                  ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                  : 'glass-subtle text-[#17251D] dark:text-[#F4F7F3]'
              }`}
            >
              {t.status.pro[st]}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#087D57] dark:text-[#FFB020]" />
          {t.professionals.workingHours}
        </h2>
        <div className="divide-y divide-[#294438]/12 dark:divide-white/8">
          {pro.workingHours.map((wh, idx) => (
            <div key={wh.day} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <label className="inline-flex items-center gap-2.5 font-medium text-[#17251D] dark:text-[#F4F7F3] w-32">
                <input
                  type="checkbox"
                  checked={wh.active}
                  onChange={(e) => {
                    const next = pro.workingHours.map((x) =>
                      x.day === wh.day ? { ...x, active: e.target.checked } : x
                    );
                    updateProfessional(pro.id, { workingHours: next });
                  }}
                  className="accent-[#087D57]"
                />
                {dayNames[idx]}
              </label>
              {wh.active ? (
                <div className="flex items-center gap-2 font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">
                  <span>{wh.start} – {wh.end}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#718078] dark:text-[#9BAFA2]">{t.professionals.breaks}: {wh.breakStart}–{wh.breakEnd}</span>
                </div>
              ) : (
                <span className="text-[#718078] dark:text-[#9BAFA2]">{t.status.pro.off_duty}</span>
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
          {t.professionals.holidays}
        </h2>
        <div className="flex gap-2">
          <input
            type="date"
            value={holidayDate}
            onChange={(e) => setHolidayDate(e.target.value)}
            className={InputClass}
          />
          <PrimaryButton
            onClick={() => {
              if (!holidayDate) return;
              updateProfessional(pro.id, {
                holidays: Array.from(new Set([...pro.holidays, holidayDate])),
              });
              setHolidayDate('');
            }}
          >
            {t.professionals.addHoliday}
          </PrimaryButton>
        </div>
        <div className="flex flex-wrap gap-2">
          {pro.holidays.map((h) => (
            <span
              key={h}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs glass-subtle text-[#17251D] dark:text-[#F4F7F3]"
            >
              {formatDate(h, language, 'medium')}
              <button
                onClick={() =>
                  updateProfessional(pro.id, {
                    holidays: pro.holidays.filter((x) => x !== h),
                  })
                }
                className="text-[#B4434B] dark:text-[#E06C75]"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export const ProProfileView: React.FC = () => {
  const { data, user, language, setLanguage, theme, toggleTheme, t } = useSalon();
  const pro =
    data.professionals.find((p) => p.id === (user?.professionalId || 'pro-1')) ||
    data.professionals[0];
  const ws = data.workstations.find((w) => w.id === pro.assignedWorkstationId);

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <SectionHeader title={t.nav.my_profile} />
      <GlassCard className="p-6 space-y-5">
        <div className="flex items-center gap-4">
          <Avatar name={pro.name} src={pro.avatar} color={pro.avatarColor} size="xl" />
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {pro.name}
            </h2>
            <p className="text-sm text-[#718078] dark:text-[#9BAFA2]">
              {language === 'de' ? pro.jobTitleDe : pro.jobTitleEn}
            </p>
          </div>
        </div>
        <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
          {language === 'de' ? pro.bioDe : pro.bioEn}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#294438]/12 dark:border-white/8 text-xs">
          <div>
            <p className="text-[#718078] dark:text-[#9BAFA2]">{t.customers.email}</p>
            <p className="text-sm text-[#17251D] dark:text-[#F4F7F3] mt-0.5">{pro.email}</p>
          </div>
          <div>
            <p className="text-[#718078] dark:text-[#9BAFA2]">{t.customers.phone}</p>
            <p className="text-sm text-[#17251D] dark:text-[#F4F7F3] mt-0.5">{pro.phone}</p>
          </div>
          <div>
            <p className="text-[#718078] dark:text-[#9BAFA2]">{t.booking.selectWorkstation}</p>
            <p className="text-sm text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
              {ws ? localizeWorkstationName(ws.name, language) : '—'}
            </p>
          </div>
          <div>
            <p className="text-[#718078] dark:text-[#9BAFA2]">{t.professionals.experience}</p>
            <p className="text-sm text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
              {pro.yearsExperience} {t.professionals.years}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 pt-4 border-t border-[#294438]/12 dark:border-white/8">
          <SecondaryButton onClick={() => setLanguage(language === 'de' ? 'en' : 'de')}>
            {language === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
          </SecondaryButton>
          <SecondaryButton onClick={toggleTheme}>
            {theme === 'light' ? t.common.themeDark : t.common.themeLight}
          </SecondaryButton>
        </div>
      </GlassCard>
    </div>
  );
};
