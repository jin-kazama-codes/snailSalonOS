import React, { useState } from 'react';
import { Moon, Sun, ArrowRight, ArrowLeft, ShieldCheck, Scissors, Globe } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEMO_USERS } from '../../data/mockData';
import { SALON_IMAGES } from '../../data/assets';
import { AuroraBackground, BackgroundBeams, SparklesCore } from '../common/AceternityEffects';
import { Avatar, InputClass, PrimaryButton } from '../common/UI';

export const LoginScreen: React.FC = () => {
  const { language, setLanguage, theme, toggleTheme, login, setPublicScreen, t } = useSalon();
  const [email, setEmail] = useState('elena@atelier-lumiere.de');
  const [password, setPassword] = useState('••••••••');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const adminUser = DEMO_USERS[0];
  const proUser = DEMO_USERS[2];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(t.login.invalidInput);
      return;
    }
    const matched =
      DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) || adminUser;
    login(matched, remember);
  };

  return (
    <AuroraBackground className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <BackgroundBeams className="opacity-45 dark:opacity-75" />
      <div className="relative z-10 w-full max-w-[1140px] glass-panel-strong rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_32px_90px_-24px_rgba(0,0,0,0.6)]">
        {/* Visual Editorial Side */}
        <div className="relative lg:col-span-6 min-h-[260px] lg:min-h-[680px] overflow-hidden bg-[#080D0B]">
          <img
            src={SALON_IMAGES.loginHero}
            alt="Atelier Lumière Salon Interior"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080D0B]/95 via-[#080D0B]/45 to-[#087D57]/25" />
          <SparklesCore className="opacity-50" />
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
            <span className="font-display text-2xl font-bold tracking-tight text-[#F4F7F3] drop-shadow">
              {t.brand}
            </span>
          </div>
          <div className="absolute bottom-7 left-7 right-7 text-[#F4F7F3]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFB020] mb-2">
              {t.login.heroCaption}
            </p>
            <h2 className="font-display text-3xl sm:text-[38px] font-bold leading-[1.1] max-w-md [text-wrap:balance]">
              {t.login.heroHeadline}
            </h2>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between bg-white/85 dark:bg-[#101B16]/92">
          {/* Top Utility Bar */}
          <div className="flex items-center justify-between gap-2 mb-6">
            <button
              type="button"
              onClick={() => setPublicScreen('home')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-subtle text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3] hover:border-[#087D57]/35 dark:hover:border-[#20D995]/40 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {language === 'de' ? 'Zur Website' : 'Salon Website'}
            </button>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl glass-subtle">
                <Globe className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2] ml-1.5 mr-0.5" />
                <button
                  type="button"
                  onClick={() => setLanguage('de')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    language === 'de'
                      ? 'bg-white dark:bg-[#20D995]/20 text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2]'
                  }`}
                >
                  DE
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'bg-white dark:bg-[#20D995]/20 text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2]'
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? t.common.themeDark : t.common.themeLight}
                className="p-2.5 rounded-xl glass-subtle text-[#4A5A51] dark:text-[#FFB020] hover:border-[#087D57]/35 dark:hover:border-[#FFB020]/45 transition-colors cursor-pointer"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="max-w-md w-full mx-auto">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#17251D] dark:text-[#F4F7F3]">
              {t.login.welcome}
            </h1>
            <p className="text-sm text-[#718078] dark:text-[#9BAFA2] mt-2 leading-relaxed">
              {t.login.subtitle}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {t.login.emailLabel}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  className={InputClass}
                  placeholder="name@atelier-lumiere.de"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                  {t.login.passwordLabel}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className={InputClass}
                  placeholder="••••••••"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#4A5A51] dark:text-[#9BAFA2] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-[#DFE8DF] dark:border-[#294438] accent-[#087D57] dark:accent-[#20D995]"
                />
                {t.login.rememberMe}
              </label>

              {error && <p className="text-xs text-[#B4434B] dark:text-[#E06C75]">{error}</p>}

              <PrimaryButton type="submit" className="w-full py-3 mt-1">
                <span>{t.login.submit}</span>
                <ArrowRight className="w-4 h-4" />
              </PrimaryButton>
            </form>

            {/* Quick Demo Login Cards */}
            <div className="mt-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-[#DFE8DF] dark:bg-[#294438]" />
                <span className="text-xs text-[#718078] dark:text-[#9BAFA2] whitespace-nowrap">
                  {t.login.demoDivider}
                </span>
                <div className="h-px flex-1 bg-[#DFE8DF] dark:bg-[#294438]" />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  type="button"
                  onClick={() => login(adminUser, remember)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-[16px] glass-subtle hover:border-[#D99A18]/55 dark:hover:border-[#FFB020]/50 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={adminUser.name} src={adminUser.avatar} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020] shrink-0" />
                        <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                          {t.login.loginAsAdmin}
                        </p>
                      </div>
                      <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                        {t.login.loginAsAdminDesc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#718078] dark:text-[#9BAFA2] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => login(proUser, remember)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-[16px] glass-subtle hover:border-[#087D57]/55 dark:hover:border-[#20D995]/50 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={proUser.name} src={proUser.avatar} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5 text-[#4D7A22] dark:text-[#B7FF4A] shrink-0" />
                        <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                          {t.login.loginAsPro}
                        </p>
                      </div>
                      <p className="text-xs text-[#718078] dark:text-[#9BAFA2] truncate">
                        {t.login.loginAsProDesc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#718078] dark:text-[#9BAFA2] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#718078] dark:text-[#9BAFA2] text-center mt-8">
            {t.brand} · {t.common.demoBadge}
          </p>
        </div>
      </div>
    </AuroraBackground>
  );
};
