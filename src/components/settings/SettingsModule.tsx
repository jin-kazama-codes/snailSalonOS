import React, { useEffect, useState } from 'react';
import { RotateCcw, Sun, Moon, ShieldCheck, Scissors, Clock } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEMO_USERS } from '../../data/mockData';
import { ProAvailabilityStatus } from '../../types';
import { formatDate, localizeCity, localizeWorkstationName } from '../../utils/format';
import {
  Avatar,
  ConfirmModal,
  GlassCard,
  InputClass,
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
  } = useSalon();

  const [form, setForm] = useState(data.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm(data.settings);
  }, [data.settings]);

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <SectionHeader
        title={t.settings.title}
        subtitle={`${data.settings.salonName} · ${localizeCity(data.settings.city, language)}`}
      />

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
    </div>
  );
};

export const ProAvailabilityView: React.FC = () => {
  const { data, user, language, t, setProfessionalStatus, updateProfessional } = useSalon();
  const pro =
    data.professionals.find((p) => p.id === (user?.professionalId || 'pro-1')) ||
    data.professionals[0];
  const [holidayDate, setHolidayDate] = useState('');
  const dayNames = language === 'de' ? DAY_LABELS_DE : DAY_LABELS_EN;

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <SectionHeader
        title={t.nav.my_availability}
        subtitle={pro.name}
      />

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
          {t.dashboard.myStatus}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(['available', 'busy', 'on_break', 'off_duty'] as ProAvailabilityStatus[]).map((st) => (
            <button
              key={st}
              onClick={() => setProfessionalStatus(pro.id, st)}
              className={`py-2.5 px-3 rounded-xl text-xs font-medium transition-colors ${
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
