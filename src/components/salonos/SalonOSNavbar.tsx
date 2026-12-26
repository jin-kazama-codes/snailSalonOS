import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Locale, UI_COPY } from '../../config/salonosConfig';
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
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#product', label: UI_COPY.nav.product[locale] },
    { href: '#features', label: UI_COPY.nav.features[locale] },
    { href: '#ai-agents', label: UI_COPY.nav.agents[locale] },
    { href: '#pricing', label: UI_COPY.nav.pricing[locale] },
    { href: '#faq', label: UI_COPY.nav.faq[locale] },
  ];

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
          <a href="#top" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#665378] rounded-lg">
            <SalonOSLogo />
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#514842]"
          >
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative whitespace-nowrap shrink-0 hover:text-[#1f1b19] transition-colors py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#665378] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language switcher + Primary CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="hidden sm:inline-flex items-center p-0.5 rounded-xl bg-[#efe9e0] border border-[#5e5146]/15"
            >
              {(['de', 'en'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLocaleChange(code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-[9px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    locale === code
                      ? 'bg-white text-[#1f1b19] shadow-sm'
                      : 'text-[#6c6259] hover:text-[#1f1b19]'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onBookDemo}
              className="px-4 py-2 text-xs sm:text-sm font-medium rounded-xl bg-[#1f1b19] text-[#fcfaf7] hover:bg-[#342d29] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#665378] focus-visible:ring-offset-2"
            >
              {UI_COPY.nav.bookDemo[locale]}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#efe9e0] text-[#1f1b19] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-[#5e5146]/15 flex flex-col gap-1 animate-fade-up">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-[#3c3530] hover:bg-[#efe9e0]/80 rounded-xl transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="flex items-center justify-between pt-2 px-3 pb-1">
              <span className="text-xs text-[#70665e]">
                {locale === 'de' ? 'Sprache' : 'Language'}
              </span>
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#efe9e0] border border-[#5e5146]/15">
                {(['de', 'en'] as Locale[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLocaleChange(code)}
                    className={`px-3 py-1 text-xs font-semibold rounded-[9px] transition-colors ${
                      locale === code
                        ? 'bg-white text-[#1f1b19] shadow-sm'
                        : 'text-[#6c6259]'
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
