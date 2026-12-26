import React from 'react';
import {
  LegalDocKey,
  Locale,
  SALONOS_BRAND,
  UI_COPY,
} from '../../config/salonosConfig';
import {
  buildMarketingPath,
  MarketingSectionId,
  pushAppUrl,
  scrollToSectionId,
} from '../../utils/routing';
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

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, section: MarketingSectionId) => {
    e.preventDefault();
    pushAppUrl(buildMarketingPath(section));
    scrollToSectionId(section);
  };

  return (
    <footer className="mt-12 border-t border-[#DFE8DF] dark:border-[#294438] bg-[#EAF0E6]/70 dark:bg-[#101B16]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
          <div className="md:col-span-5">
            <a href="/" onClick={(e) => handleNavigate(e, 'top')} className="inline-flex">
              <SalonOSLogo />
            </a>
            <p className="mt-4 text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed max-w-sm">
              {UI_COPY.footer.tagline[locale]}
            </p>
            <p className="mt-4 text-xs text-[#718078] dark:text-[#9BAFA2]">
              {SALONOS_BRAND.contactEmail} · {SALONOS_BRAND.contactPhone}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#17251D] dark:text-[#F4F7F3] mb-3.5">
              {UI_COPY.footer.platformCol[locale]}
            </p>
            <ul className="space-y-2.5 text-sm text-[#4A5A51] dark:text-[#9BAFA2]">
              <li>
                <a href="/product" onClick={(e) => handleNavigate(e, 'product')} className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors">
                  {UI_COPY.nav.product[locale]}
                </a>
              </li>
              <li>
                <a href="/features" onClick={(e) => handleNavigate(e, 'features')} className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors">
                  {UI_COPY.nav.features[locale]}
                </a>
              </li>
              <li>
                <a href="/ai-agents" onClick={(e) => handleNavigate(e, 'ai-agents')} className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors">
                  {UI_COPY.nav.agents[locale]}
                </a>
              </li>
              <li>
                <a href="/pricing" onClick={(e) => handleNavigate(e, 'pricing')} className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors">
                  {UI_COPY.nav.pricing[locale]}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#17251D] dark:text-[#F4F7F3] mb-3.5">
              {UI_COPY.footer.legalCol[locale]}
            </p>
            <ul className="space-y-2.5 text-sm text-[#4A5A51] dark:text-[#9BAFA2]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('contact')}
                  className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.contact[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.privacy[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.terms[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('impressum')}
                  className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.impressum[locale]}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('gdpr')}
                  className="hover:text-[#087D57] dark:hover:text-[#20D995] transition-colors cursor-pointer"
                >
                  {UI_COPY.footer.gdpr[locale]}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DFE8DF] dark:border-[#294438] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#718078] dark:text-[#9BAFA2]">
          <p>
            © {currentYear} {SALONOS_BRAND.name}. {UI_COPY.footer.rights[locale]}
          </p>
          <p>{SALONOS_BRAND.location[locale]}</p>
        </div>
      </div>
    </footer>
  );
};
