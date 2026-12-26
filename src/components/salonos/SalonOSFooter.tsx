import React from 'react';
import {
  LegalDocKey,
  Locale,
  SALONOS_BRAND,
  UI_COPY,
} from '../../config/salonosConfig';
import { SalonOSLogo } from './SalonOSLogo';

interface SalonOSFooterProps {
  locale: Locale;
  onOpenLegal: (doc: LegalDocKey) => void;
}

export const SalonOSFooter: React.FC<SalonOSFooterProps> = ({
  locale,
  onOpenLegal,
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-[#5e5146]/14 bg-[#f4efe7]/70 backdrop-blur-md">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex">
              <SalonOSLogo />
            </a>
            <p className="mt-4 text-sm text-[#514842] leading-relaxed max-w-sm">
              {UI_COPY.footer.tagline[locale]}
            </p>
            <p className="mt-4 text-xs text-[#70665e]">
              {SALONOS_BRAND.contactEmail} · {SALONOS_BRAND.contactPhone}
            </p>
          </div>

          {/* Platform Nav Column */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#1f1b19] mb-3.5">
              {UI_COPY.footer.platformCol[locale]}
            </p>
            <ul className="space-y-2.5 text-sm text-[#514842]">
              <li>
                <a href="#product" className="hover:text-[#1f1b19] transition-colors">
                  {UI_COPY.nav.product[locale]}
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#1f1b19] transition-colors">
                  {UI_COPY.nav.features[locale]}
                </a>
              </li>
              <li>
                <a href="#ai-agents" className="hover:text-[#1f1b19] transition-colors">
                  {UI_COPY.nav.agents[locale]}
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-[#1f1b19] transition-colors">
                  {UI_COPY.nav.pricing[locale]}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Contact Column */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#1f1b19] mb-3.5">
              {UI_COPY.footer.legalCol[locale]}
            </p>
            <ul className="space-y-2.5 text-sm text-[#514842]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('contact')}
                  className="hover:text-[#1f1b19] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.contact[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[#1f1b19] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.privacy[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[#1f1b19] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.terms[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('impressum')}
                  className="hover:text-[#1f1b19] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.impressum[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('gdpr')}
                  className="hover:text-[#1f1b19] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.gdpr[locale]}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#5e5146]/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#70665e]">
          <p>
            © {currentYear} {SALONOS_BRAND.name}. {UI_COPY.footer.rights[locale]}
          </p>
          <p>{SALONOS_BRAND.location[locale]}</p>
        </div>
      </div>
    </footer>
  );
};
