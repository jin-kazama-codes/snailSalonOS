import React from 'react';
import { X } from 'lucide-react';
import {
  LegalDocKey,
  Locale,
  SALONOS_BRAND,
  UI_COPY,
} from '../../config/salonosConfig';

interface LegalModalProps {
  doc: LegalDocKey | null;
  locale: Locale;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ doc, locale, onClose }) => {
  if (!doc) return null;

  const content: Record<LegalDocKey, { title: string; body: string[] }> = {
    contact: {
      title: UI_COPY.footer.contact[locale],
      body:
        locale === 'de'
          ? [
              `${SALONOS_BRAND.legalEntity.de}`,
              `${SALONOS_BRAND.location.de}`,
              `E-Mail: ${SALONOS_BRAND.contactEmail}`,
              `Telefon: ${SALONOS_BRAND.contactPhone}`,
              'Hinweis: Dies ist eine Produktvorschau. Alle Unternehmens- und Kontaktdaten dienen als Musterangaben und werden vor Livegang durch Ihre realen Daten ersetzt.',
            ]
          : [
              `${SALONOS_BRAND.legalEntity.en}`,
              `${SALONOS_BRAND.location.en}`,
              `Email: ${SALONOS_BRAND.contactEmail}`,
              `Phone: ${SALONOS_BRAND.contactPhone}`,
              'Note: This is a product showcase. Placeholder company details should be replaced with your live legal entity details before launch.',
            ],
    },
    impressum: {
      title: UI_COPY.footer.impressum[locale],
      body:
        locale === 'de'
          ? [
              'Angaben gemäß § 5 TMG (Mustervorlage):',
              `${SALONOS_BRAND.legalEntity.de}`,
              `${SALONOS_BRAND.location.de}`,
              `E-Mail: ${SALONOS_BRAND.contactEmail} · Telefon: ${SALONOS_BRAND.contactPhone}`,
              'Vertretungsberechtigte Geschäftsführung, Handelsregistereintrag und USt-IdNr. werden vor Veröffentlichung ergänzt.',
            ]
          : [
              'Legal Notice pursuant to § 5 TMG (Template):',
              `${SALONOS_BRAND.legalEntity.en}`,
              `${SALONOS_BRAND.location.en}`,
              `Email: ${SALONOS_BRAND.contactEmail} · Phone: ${SALONOS_BRAND.contactPhone}`,
              'Authorized managing directors, commercial register entry, and VAT ID are inserted prior to production launch.',
            ],
    },
    privacy: {
      title: UI_COPY.footer.privacy[locale],
      body:
        locale === 'de'
          ? [
              'Wir verarbeiten personenbezogene Daten ausschließlich zweckgebunden gemäß den Vorgaben der europäischen Datenschutz-Grundverordnung (DSGVO) und des BDSG.',
              'In dieser Vorschau-Website werden Demo-Anfragen ausschließlich lokal in Ihrem Browser (localStorage) gespeichert und nicht an externe Server übertragen.',
              'Vor Produktivbetrieb werden detaillierte Hinweise zu Hosting, Auftragsverarbeitungsverträgen (AVV), WhatsApp Business API und KI-Diensten bereitgestellt.',
            ]
          : [
              'Personal data is processed strictly for its intended purpose in alignment with the EU General Data Protection Regulation (GDPR).',
              'On this preview website, demo form submissions are stored strictly locally in your browser (localStorage) and are not sent to external servers.',
              'Full disclosures for European hosting, Data Processing Agreements (DPA), WhatsApp Business API, and AI providers are finalized before launch.',
            ],
    },
    terms: {
      title: UI_COPY.footer.terms[locale],
      body:
        locale === 'de'
          ? [
              'Die dargestellten Paketpreise (€5.490, €8.990, €10.990) verstehen sich als unverbindliche Einmalpreise für Implementierung und Entwicklung zzgl. gesetzlicher Mehrwertsteuer.',
              'Optionale monatliche Services (Hosting, KI-Infrastruktur, Wartung, SEO/AEO, Blog-Erstellung) werden ausschließlich separat und auf Basis eines individuellen Angebots vereinbart.',
              'Verbindliche Leistungsumfänge, Zeitpläne und Zahlungsbedingungen werden im jeweiligen Projektvertrag festgehalten.',
            ]
          : [
              'Listed package fees (€5,490, €8,990, €10,990) represent one-time implementation and development prices excluding applicable VAT.',
              'Optional recurring services (hosting, AI infrastructure, maintenance, SEO/AEO, blog generation) are contracted separately based on selected requirements.',
              'Binding deliverables, timelines, and payment milestones are defined in the individual project agreement.',
            ],
    },
    gdpr: {
      title: UI_COPY.footer.gdpr[locale],
      body:
        locale === 'de'
          ? [
              'SalonOS unterstützt DSGVO-orientierte Arbeitsabläufe: rollenbasierter Zugriff (Admin vs. Team), getrennte Sichtbarkeit von Finanz- und Kundendaten sowie sparsame Datenhaltung.',
              'Drittanbieter wie Google Calendar, WhatsApp Business API oder KI-Sprachmodelle werden erst nach ausdrücklicher Freigabe und Abschluss entsprechender Vereinbarungen (AVV) angebunden.',
              'Betroffenenrechte (Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung) können jederzeit über die hinterlegte Kontaktadresse ausgeübt werden.',
            ]
          : [
              'SalonOS is structured around GDPR principles: role-based access (admin vs. staff), separated financial and client visibility, and minimized data retention.',
              'Third-party integrations such as Google Calendar, WhatsApp Business API, or AI providers are activated only after explicit approval and appropriate DPAs.',
              'Data subject rights (access, rectification, erasure, restriction) can be exercised anytime via the designated contact address.',
            ],
    },
  };

  const docData = content[doc];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080D0B]/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-[24px] glass-panel-strong p-6 sm:p-7 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
            {docData.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'de' ? 'Schließen' : 'Close'}
            className="p-2 rounded-xl hover:bg-[#EAF0E6] dark:hover:bg-[#17271F] text-[#4A5A51] dark:text-[#9BAFA2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
          {docData.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold btn-amber-glow cursor-pointer"
          >
            {locale === 'de' ? 'Schließen' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
