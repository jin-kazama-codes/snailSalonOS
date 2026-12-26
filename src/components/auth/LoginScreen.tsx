import React, { useState } from 'react';
import { Moon, Sun, ArrowRight, ArrowLeft, ShieldCheck, Scissors, Globe } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEMO_USERS } from '../../data/mockData';
import { SALON_IMAGES } from '../../data/assets';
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
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-[1140px] glass-panel-strong rounded-[22px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Visual Editorial Side */}
        <div className="relative lg:col-span-6 min-h-[260px] lg:min-h-[680px] overflow-hidden bg-[#d9cfc1] dark:bg-[#231f1d]">
          <img
            src={SALON_IMAGES.loginHero}
            alt="Atelier Lumière Salon Interior"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f1916]/80 via-[#1f1916]/25 to-transparent" />
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
            <span className="font-display text-2xl font-semibold tracking-tight text-[#faf6f0] drop-shadow">
              {t.brand}
            </span>
          </div>
          <div className="absolute bottom-7 left-7 right-7 text-[#faf6f0]">
            <p className="text-xs tracking-wide text-[#e8d9c3] mb-2">{t.login.heroCaption}</p>
            <h2 className="font-display text-3xl sm:text-[38px] font-medium leading-[1.12] max-w-md [text-wrap:balance]">
              {t.login.heroHeadline}
            </h2>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
          {/* Top Utility Bar */}
          <div className="flex items-center justify-between gap-2 mb-6">
            <button
              type="button"
              onClick={() => setPublicScreen('home')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-subtle text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {language === 'de' ? 'Zur Website' : 'Salon Website'}
            </button>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl glass-subtle">
              <Globe className="w-3.5 h-3.5 text-[#786f67] dark:text-[#9b9187] ml-1.5 mr-0.5" />
              <button
                type="button"
                onClick={() => setLanguage('de')}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                  language === 'de'
                    ? 'bg-white dark:bg-[#3a3430] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                    : 'text-[#786f67] dark:text-[#9b9187]'
                }`}
              >
                DE
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#3a3430] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                    : 'text-[#786f67] dark:text-[#9b9187]'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.common.themeDark : t.common.themeLight}
              className="p-2.5 rounded-xl glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="max-w-md w-full mx-auto">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
              {t.login.welcome}
            </h1>
            <p className="text-sm text-[#786f67] dark:text-[#9b9187] mt-2 leading-relaxed">
              {t.login.subtitle}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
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
                <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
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

              <label className="inline-flex items-center gap-2 text-xs text-[#5c534c] dark:text-[#c9bfb5] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-[#786a5e]/30 accent-[#6e5c7e]"
                />
                {t.login.rememberMe}
              </label>

              {error && <p className="text-xs text-[#a94d4d] dark:text-[#e59898]">{error}</p>}

              <PrimaryButton type="submit" className="w-full py-3 mt-1">
                <span>{t.login.submit}</span>
                <ArrowRight className="w-4 h-4" />
              </PrimaryButton>
            </form>

            {/* Quick Demo Login Cards */}
            <div className="mt-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-[#786a5e]/15 dark:bg-white/10" />
                <span className="text-xs text-[#786f67] dark:text-[#9b9187] whitespace-nowrap">
                  {t.login.demoDivider}
                </span>
                <div className="h-px flex-1 bg-[#786a5e]/15 dark:bg-white/10" />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  type="button"
                  onClick={() => login(adminUser, remember)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-[16px] glass-subtle hover:border-[#b8986b]/55 dark:hover:border-[#d3b88f]/45 hover:bg-white/85 dark:hover:bg-white/10 transition-all text-left group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={adminUser.name} src={adminUser.avatar} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#c7b6d6] shrink-0" />
                        <p className="text-sm font-medium text-[#231f1d] dark:text-[#f3eee8] truncate">
                          {t.login.loginAsAdmin}
                        </p>
                      </div>
                      <p className="text-xs text-[#786f67] dark:text-[#9b9187] truncate">
                        {t.login.loginAsAdminDesc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#786f67] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => login(proUser, remember)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-[16px] glass-subtle hover:border-[#b8986b]/55 dark:hover:border-[#d3b88f]/45 hover:bg-white/85 dark:hover:bg-white/10 transition-all text-left group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={proUser.name} src={proUser.avatar} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5 text-[#6b8273] dark:text-[#9ab7a5] shrink-0" />
                        <p className="text-sm font-medium text-[#231f1d] dark:text-[#f3eee8] truncate">
                          {t.login.loginAsPro}
                        </p>
                      </div>
                      <p className="text-xs text-[#786f67] dark:text-[#9b9187] truncate">
                        {t.login.loginAsProDesc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#786f67] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#968c83] dark:text-[#7f766e] text-center mt-8">
            {t.brand} · {t.common.demoBadge}
          </p>
        </div>
      </div>
    </div>
  );
};
