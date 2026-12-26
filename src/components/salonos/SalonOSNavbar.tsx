import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Locale, UI_COPY } from '../../config/salonosConfig';
import { useSalon } from '../../context/SalonContext';
import {
  buildMarketingPath,
  MarketingSectionId,
  pushAppUrl,
  scrollToSectionId,
} from '../../utils/routing';
import { SalonOSLogo } from './SalonOSLogo';

interface SalonOSNavbarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onBookDemo: () => void;
}

export const SalonOSNavbar: React.FC<SalonOSNavbarProps> = ({
  locale,
  onLocaleChange,
  onBookDemo,
}) => {
  const { theme, toggleTheme } = useSalon();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links: Array<{ section: MarketingSectionId; label: string }> = [
    { section: 'product', label: UI_COPY.nav.product[locale] },
    { section: 'features', label: UI_COPY.nav.features[locale] },
    { section: 'ai-agents', label: UI_COPY.nav.agents[locale] },
    { section: 'pricing', label: UI_COPY.nav.pricing[locale] },
    { section: 'faq', label: UI_COPY.nav.faq[locale] },
  ];

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, section: MarketingSectionId) => {
    e.preventDefault();
    pushAppUrl(buildMarketingPath(section));
    scrollToSectionId(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto max-w-[1220px] rounded-2xl transition-all duration-200 ${
          scrolled
            ? 'salon-glass-strong py-2.5 px-4 sm:px-5'
            : 'salon-glass py-3 px-4 sm:px-6'
        }`}
      >
        <div className="flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Logo */}
          <a
            href="/"
            onClick={(e) => handleNavigate(e, 'top')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20D995] rounded-lg"
          >
            <SalonOSLogo />
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label={locale === 'de' ? 'Hauptnavigation' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A5A51] dark:text-[#9BAFA2]"
          >
            {links.map((link) => (
              <a
                key={link.section}
                href={buildMarketingPath(link.section)}
                onClick={(e) => handleNavigate(e, link.section)}
                className="relative whitespace-nowrap shrink-0 hover:text-[#17251D] dark:hover:text-[#F4F7F3] transition-colors py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-gradient-to-r after:from-[#20D995] after:to-[#FFB020] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language switcher + Theme toggle + Primary Amber CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div
              role="group"
              aria-label={locale === 'de' ? 'Sprache' : 'Language'}
              className="hidden sm:inline-flex items-center p-0.5 rounded-xl bg-[#EAF0E6] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438]"
            >
              {(['de', 'en'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLocaleChange(code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-[9px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    locale === code
                      ? 'bg-white text-[#17251D] shadow-sm dark:bg-[#20D995]/20 dark:text-[#F4F7F3] dark:border dark:border-[#20D995]/30'
                      : 'text-[#718078] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? locale === 'de'
                    ? 'Helles Design aktivieren'
                    : 'Switch to light mode'
                  : locale === 'de'
                  ? 'Dunkles Design aktivieren'
                  : 'Switch to dark mode'
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#EAF0E6] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#FFB020] hover:border-[#087D57]/40 dark:hover:border-[#FFB020]/45 transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onBookDemo}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl btn-amber-glow transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB020] focus-visible:ring-offset-2"
            >
              {UI_COPY.nav.bookDemo[locale]}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={
                mobileOpen
                  ? locale === 'de'
                    ? 'Menü schließen'
                    : 'Close menu'
                  : locale === 'de'
                  ? 'Menü öffnen'
                  : 'Open menu'
              }
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#EAF0E6] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-[#DFE8DF] dark:border-[#294438] flex flex-col gap-1 animate-fade-up">
            {links.map((link) => (
              <a
                key={link.section}
                href={buildMarketingPath(link.section)}
                onClick={(e) => handleNavigate(e, link.section)}
                className="px-3 py-2.5 text-sm font-medium text-[#17251D] dark:text-[#F4F7F3] hover:bg-[#EAF0E6] dark:hover:bg-[#17271F] rounded-xl transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="flex items-center justify-between pt-2 px-3 pb-1">
              <span className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                {locale === 'de' ? 'Sprache' : 'Language'}
              </span>
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#EAF0E6] dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438]">
                {(['de', 'en'] as Locale[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLocaleChange(code)}
                    className={`px-3 py-1 text-xs font-semibold rounded-[9px] transition-colors ${
                      locale === code
                        ? 'bg-white text-[#17251D] dark:bg-[#20D995]/20 dark:text-[#F4F7F3] shadow-sm'
                        : 'text-[#718078] dark:text-[#9BAFA2]'
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
