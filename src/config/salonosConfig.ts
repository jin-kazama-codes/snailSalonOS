export type Locale = 'de' | 'en';
export type PackageId = 'starter' | 'growth' | 'professional';
export type ComparisonCategory = 'operations' | 'digital' | 'ai';
export type LegalDocKey = 'impressum' | 'privacy' | 'terms' | 'gdpr' | 'contact';

export interface LocalizedText {
  de: string;
  en: string;
}

export interface AgentConfig {
  id: string;
  firstName: string;
  name: LocalizedText;
  roleLabel: LocalizedText;
  description: LocalizedText;
  packageTier: PackageId;
  portrait: string;
  tintBg: string;
  accentHex: string;
  workflow: {
    trigger: LocalizedText;
    action: LocalizedText;
    outcome: LocalizedText;
  };
  capabilities: {
    de: string[];
    en: string[];
  };
  /** Coordinates in the desktop 1000x580 radial ecosystem hub */
  hubX: number;
  hubY: number;
}

export interface HighlightedFeature {
  id:
    | 'gift-cards-pos'
    | 'compliance-exports'
    | 'revenue-boosters'
    | 'team-scheduling'
    | 'careers-board'
    | 'mobile-app';
  title: LocalizedText;
  description: LocalizedText;
}

export interface PackageConfig {
  id: PackageId;
  name: string;
  priceEur: number;
  badge?: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  includesPrefix?: LocalizedText;
  highlightedFeatures?: HighlightedFeature[];
  features: {
    de: string[];
    en: string[];
  };
  ctaLabel: LocalizedText;
  highlighted?: boolean;
  tone: 'starter' | 'growth' | 'professional';
}

export interface ComparisonRow {
  id: string;
  category: ComparisonCategory;
  label: LocalizedText;
  detail: LocalizedText;
  starter: boolean | LocalizedText;
  growth: boolean | LocalizedText;
  professional: boolean | LocalizedText;
}

export interface MonthlyService {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  fromPriceEur: number;
  category: 'infrastructure' | 'ai' | 'growth';
}

export interface FAQItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface ProductPillar {
  id: string;
  index: string;
  title: LocalizedText;
  summary: LocalizedText;
  items: {
    de: string[];
    en: string[];
  };
  visualKey:
    | 'management'
    | 'customers'
    | 'intelligence'
    | 'digital'
    | 'automation'
    | 'growth';
}

export const SALONOS_ASSETS = {
  ctaSanctuary: '/src/assets/images/salonos_cta_sanctuary_1798294165409.jpg',
  salonHeroVertical: '/src/assets/images/salon_login_hero_1798289603981.jpg',
  serviceHair: '/src/assets/images/salon_service_hair_1798289604173.jpg',
  serviceSpa: '/src/assets/images/salon_service_spa_1798289604301.jpg',
  serviceBalayage: '/src/assets/images/service_balayage_color_1798292006583.jpg',
  agentReminder: '/src/assets/images/salonos_agent_reminder_1798294165884.jpg',
  agentFollowup: '/src/assets/images/salonos_agent_followup_1798294166025.jpg',
  agentCalendar: '/src/assets/images/salonos_agent_calendar_1798294165911.jpg',
  agentPlanner: '/src/assets/images/avatar_pro_stylist_1798289605972.jpg',
  agentContent: '/src/assets/images/salonos_agent_content_1798294166541.jpg',
  agentBusiness: '/src/assets/images/salonos_agent_business_1798294168200.jpg',
  agentSeo: '/src/assets/images/avatar_admin_owner_1798289605846.jpg',
} as const;

export const SALONOS_BRAND = {
  name: 'SalonOS',
  contactEmail: 'hello@salonos.de',
  contactPhone: '+49 89 4120 8490',
  location: {
    de: 'Maximilianstraße 35, 80539 München, Deutschland',
    en: '14 High Street, Burford, OX18 4QA, United Kingdom',
  },
  legalEntity: {
    de: 'SalonOS Systems GmbH (Musterangabe)',
    en: 'SalonOS Systems GmbH (Sample Entity)',
  },
  demoUrl: '#demo',
  pricingUrl: '#pricing',
} as const;

export const formatEur = (amount: number, locale: Locale): string => {
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDateLocalized = (date: Date, locale: Locale): string => {
  return new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const PRODUCT_PILLARS: ProductPillar[] = [
  {
    id: 'salon-management',
    index: '01',
    title: { de: 'Salon-Management', en: 'Salon Management' },
    summary: {
      de: 'Alle Abläufe auf einem Blick – strukturiert für den hektischen Salonalltag.',
      en: 'Every daily workflow in one calm view, structured for busy salon floors.',
    },
    items: {
      de: ['Buchungen', 'Termine', 'Mitarbeitende', 'Arbeitsplätze'],
      en: ['Bookings', 'Appointments', 'Professionals', 'Workstations'],
    },
    visualKey: 'management',
  },
  {
    id: 'customer-management',
    index: '02',
    title: { de: 'Kundenmanagement', en: 'Customer Management' },
    summary: {
      de: 'Persönlicher Service durch saubere Historien, Farbformeln und Präferenzen.',
      en: 'Personal service built on clean visit histories, notes, and preferences.',
    },
    items: {
      de: ['Kundenprofile', 'Terminhistorie', 'Präferenzen', 'Kundenbindung'],
      en: ['Customer profiles', 'Appointment history', 'Customer preferences', 'Customer engagement'],
    },
    visualKey: 'customers',
  },
  {
    id: 'business-intelligence',
    index: '03',
    title: { de: 'Business Intelligence', en: 'Business Intelligence' },
    summary: {
      de: 'Klare Zahlen statt Bauchgefühl für Umsatz, Auslastung und Cashflow.',
      en: 'Clear visibility across revenue, team utilization, and salon cashflow.',
    },
    items: {
      de: ['Umsatztracking', 'Cashflow', 'Leistungsanalysen', 'Business-Insights'],
      en: ['Revenue tracking', 'Cashflow', 'Performance analytics', 'Business insights'],
    },
    visualKey: 'intelligence',
  },
  {
    id: 'digital-presence',
    index: '04',
    title: { de: 'Digitale Präsenz', en: 'Digital Presence' },
    summary: {
      de: 'Ein moderner Außenauftritt, der rund um die Uhr Buchungen entgegennimmt.',
      en: 'A polished storefront that captures search visibility and online bookings.',
    },
    items: {
      de: ['Professionelle Website', 'SEO', 'Google Unternehmensprofil', 'Online-Buchung'],
      en: ['Professional website', 'SEO', 'Google Business Profile', 'Online booking'],
    },
    visualKey: 'digital',
  },
  {
    id: 'ai-automation',
    index: '05',
    title: { de: 'KI-Automatisierung', en: 'AI Automation' },
    summary: {
      de: 'Wiederkehrende Nachrichten und Erinnerungen laufen zuverlässig im Hintergrund.',
      en: 'Routine reminders and client follow-ups handled reliably in the background.',
    },
    items: {
      de: ['Terminerinnerungen', 'WhatsApp-Follow-ups', 'E-Mail-Automatisierung', 'Reaktivierung'],
      en: ['Appointment reminders', 'WhatsApp follow-ups', 'Email automation', 'Customer re-engagement'],
    },
    visualKey: 'automation',
  },
  {
    id: 'ai-growth',
    index: '06',
    title: { de: 'KI-gestütztes Wachstum', en: 'AI-Powered Growth' },
    summary: {
      de: 'Sichtbarkeit in klassischer Suche und KI-Antwortmaschinen systematisch ausbauen.',
      en: 'Build lasting visibility across traditional search engines and AI answers.',
    },
    items: {
      de: ['KI-Blogging', 'AEO', 'Content-Planung', 'Suchsichtbarkeit'],
      en: ['AI blogging', 'AEO', 'Content planning', 'Search visibility'],
    },
    visualKey: 'growth',
  },
];

export const AI_AGENTS: AgentConfig[] = [
  {
    id: 'reminder',
    firstName: 'Lina',
    name: {
      de: 'KI-Terminerinnerungs-Agent',
      en: 'AI Customer Reminder Agent',
    },
    roleLabel: { de: 'Empfang & Termintreue', en: 'Reception & Attendance' },
    description: {
      de: 'Erinnert Kundinnen und Kunden automatisch an bevorstehende Termine und reduziert verpasste Buchungen.',
      en: 'Automatically reminds customers about upcoming appointments and reduces missed bookings.',
    },
    packageTier: 'growth',
    portrait: SALONOS_ASSETS.agentReminder,
    tintBg: 'bg-[#20D995]/15 dark:bg-[#20D995]/15',
    accentHex: '#20D995',
    workflow: {
      trigger: { de: '48 h vor dem Termin', en: '48 h before booking' },
      action: { de: 'Sendet freundliche Erinnerung', en: 'Sends tailored reminder' },
      outcome: { de: 'Bestätigung oder Umbuchung', en: 'Confirmed or rescheduled' },
    },
    capabilities: {
      de: [
        'Mehrstufige Erinnerungen vor jedem Termin',
        'Höfliche Tonalität passend zur Salonmarke',
        'Automatischer Status-Abgleich im Kalender',
      ],
      en: [
        'Timed multi-step reminders before each visit',
        'Tone matched to your salon brand',
        'Automatic confirmation status sync',
      ],
    },
    hubX: 165,
    hubY: 120,
  },
  {
    id: 'followup',
    firstName: 'Mila',
    name: {
      de: 'WhatsApp- & E-Mail-Follow-up-Agent',
      en: 'WhatsApp & Email Follow-up Agent',
    },
    roleLabel: { de: 'Kundenbindung', en: 'Client Retention' },
    description: {
      de: 'Betreut Kundinnen und Kunden nach dem Besuch, pflegt Follow-ups und fördert erneute Buchungen.',
      en: 'Engages customers after appointments, handles follow-ups and encourages repeat visits.',
    },
    packageTier: 'growth',
    portrait: SALONOS_ASSETS.agentFollowup,
    tintBg: 'bg-[#FFB020]/15 dark:bg-[#FFB020]/15',
    accentHex: '#FFB020',
    workflow: {
      trigger: { de: 'Nach Abschluss des Besuchs', en: 'After visit completed' },
      action: { de: 'WhatsApp / E-Mail Nachfassung', en: 'WhatsApp / email follow-up' },
      outcome: { de: 'Bewertung & Folgetermin', en: 'Review & repeat visit' },
    },
    capabilities: {
      de: [
        'Pflegetipps und Dankesnachrichten nach dem Termin',
        'Sanfte Anfragen für Google-Bewertungen',
        'Automatische Reaktivierung nach längeren Pausen',
      ],
      en: [
        'Aftercare tips and thank-you messages post-visit',
        'Polite Google review requests',
        'Automated re-engagement for quiet clients',
      ],
    },
    hubX: 118,
    hubY: 300,
  },
  {
    id: 'calendar',
    firstName: 'Jonas',
    name: {
      de: 'Google-Kalender-Agent',
      en: 'Google Calendar Agent',
    },
    roleLabel: { de: 'Kalender-Synchronisation', en: 'Schedule Sync' },
    description: {
      de: 'Synchronisiert Termine zuverlässig und organisiert Buchungsabläufe über Google Calendar.',
      en: 'Synchronizes appointments and manages scheduling workflows through Google Calendar.',
    },
    packageTier: 'professional',
    portrait: SALONOS_ASSETS.agentCalendar,
    tintBg: 'bg-[#6A9D35]/15 dark:bg-[#B7FF4A]/15',
    accentHex: '#B7FF4A',
    workflow: {
      trigger: { de: 'Neuer oder geänderter Termin', en: 'New or updated booking' },
      action: { de: 'Echtzeit-Abgleich mit Google', en: 'Syncs with Google Calendar' },
      outcome: { de: 'Freie Slots sofort aktuell', en: 'Availability always current' },
    },
    capabilities: {
      de: [
        'Kalender-Abgleich für Team und Inhaberschaft',
        'Vermeidet Doppelbuchungen über verbundene Kalender',
        'Übersichtliche Tagesstruktur auf Mobilgeräten',
      ],
      en: [
        'Calendar sync for stylists and owners',
        'Prevents overlaps across connected calendars',
        'Clean daily view on mobile devices',
      ],
    },
    hubX: 215,
    hubY: 472,
  },
  {
    id: 'planner',
    firstName: 'Lukas',
    name: {
      de: 'KI-Service-Planer-Agent',
      en: 'AI Service Planner Agent',
    },
    roleLabel: { de: 'Kapazität & Planung', en: 'Capacity Planning' },
    description: {
      de: 'Hilft dabei, Leistungen, Mitarbeiterverfügbarkeiten und Terminpläne sinnvoll aufeinander abzustimmen.',
      en: 'Helps organize services, professional availability and appointment schedules.',
    },
    packageTier: 'professional',
    portrait: SALONOS_ASSETS.agentPlanner,
    tintBg: 'bg-[#0F766E]/15 dark:bg-[#4FD1C5]/15',
    accentHex: '#4FD1C5',
    workflow: {
      trigger: { de: 'Leistungs- & Schichtanfrage', en: 'Service & shift input' },
      action: { de: 'Prüft Dauer, Team & Stuhl', en: 'Matches duration, staff & seat' },
      outcome: { de: 'Optimaler Terminvorschlag', en: 'Balanced slot proposal' },
    },
    capabilities: {
      de: [
        'Abgleich von Behandlungsdauer und freien Plätzen',
        'Berücksichtigt Spezialisierungen im Team',
        'Erkennt freie Lücken für kurzfristige Anfragen',
      ],
      en: [
        'Matches treatment durations to open seats',
        'Respects each stylist’s specializations',
        'Surfaces open gaps for short-notice bookings',
      ],
    },
    hubX: 500,
    hubY: 492,
  },
  {
    id: 'content',
    firstName: 'Elena',
    name: {
      de: 'KI-Content- & Blogging-Agent',
      en: 'AI Content & Blogging Agent',
    },
    roleLabel: { de: 'Redaktion & Blog', en: 'Editorial & Blog' },
    description: {
      de: 'Erstellt SEO-orientierte Fachartikel und veröffentlicht Inhalte, damit Ihre Salon-Website lebendig bleibt.',
      en: 'Generates SEO-focused articles and publishes content to keep your salon website active.',
    },
    packageTier: 'professional',
    portrait: SALONOS_ASSETS.agentContent,
    tintBg: 'bg-[#6D28D9]/15 dark:bg-[#A78BFA]/15',
    accentHex: '#A78BFA',
    workflow: {
      trigger: { de: 'Themenplan & Saison', en: 'Content calendar topic' },
      action: { de: 'Entwirft & strukturiert Artikel', en: 'Drafts & optimizes article' },
      outcome: { de: 'Veröffentlichung auf Website', en: 'Published to salon website' },
    },
    capabilities: {
      de: [
        'Automatisierter Redaktionsplan rund um Ihre Leistungen',
        'Lesbare, lokale Fachartikel für Haar & Beauty',
        'Direkte Übergabe in Ihren Website-Blog',
      ],
      en: [
        'Structured content calendar around your services',
        'Readable local beauty and haircare articles',
        'Automated publishing flow to your website blog',
      ],
    },
    hubX: 835,
    hubY: 120,
  },
  {
    id: 'business',
    firstName: 'Theo',
    name: {
      de: 'KI-Business-Assistent',
      en: 'AI Business Assistant',
    },
    roleLabel: { de: 'Steuerung & Kennzahlen', en: 'Operations & Metrics' },
    description: {
      de: 'Beantwortet Fragen zu Umsätzen, Terminen, Kunden und Lagerbestand direkt im Salon-Dashboard.',
      en: 'Answers questions about revenue, appointments, customers and inventory.',
    },
    packageTier: 'starter',
    portrait: SALONOS_ASSETS.agentBusiness,
    tintBg: 'bg-[#D99A18]/15 dark:bg-[#FFB020]/15',
    accentHex: '#FFB020',
    workflow: {
      trigger: { de: 'Frage in Klartext', en: 'Plain-language question' },
      action: { de: 'Analysiert Salondaten', en: 'Reviews salon records' },
      outcome: { de: 'Präzise Sofort-Antwort', en: 'Clear summary response' },
    },
    capabilities: {
      de: [
        'Basis-Assistent bereits im Starter-Paket enthalten',
        'Erweiterte Umsatz- und Auslastungsanalysen in Professional',
        'Klare Kurzantworten statt unübersichtlicher Exporte',
      ],
      en: [
        'Core assistant included in Starter package',
        'Advanced revenue and performance insights in Professional',
        'Concise summaries without spreadsheet digging',
      ],
    },
    hubX: 882,
    hubY: 300,
  },
  {
    id: 'seo',
    firstName: 'Nora',
    name: {
      de: 'KI-SEO- & AEO-Agent',
      en: 'AI SEO & AEO Agent',
    },
    roleLabel: { de: 'Suchsichtbarkeit', en: 'Search Visibility' },
    description: {
      de: 'Optimiert Website-Inhalte sowohl für klassische Suchmaschinen als auch für KI-gestützte Sucherlebnisse.',
      en: 'Helps optimize website content for traditional search engines and AI-powered search experiences.',
    },
    packageTier: 'professional',
    portrait: SALONOS_ASSETS.agentSeo,
    tintBg: 'bg-[#087D57]/15 dark:bg-[#20D995]/15',
    accentHex: '#20D995',
    workflow: {
      trigger: { de: 'Seiten- & Themenprüfung', en: 'Page & topic audit' },
      action: { de: 'Schärft Struktur & FAQs', en: 'Refines structure & FAQs' },
      outcome: { de: 'Bessere Auffindbarkeit', en: 'Stronger search readiness' },
    },
    capabilities: {
      de: [
        'Strukturierte Inhalte für Google und lokale Suche',
        'Antwortorientierte Aufbereitung für KI-Suche (AEO)',
        'Klare Meta-Daten und interne Verlinkung',
      ],
      en: [
        'Structured content for Google and local discovery',
        'Answer-ready formatting for AI search (AEO)',
        'Clean metadata and internal page hierarchy',
      ],
    },
    hubX: 785,
    hubY: 472,
  },
];

export const PACKAGES: PackageConfig[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceEur: 5490,
    subtitle: {
      de: 'Alles, was Sie für die Steuerung Ihres Salons brauchen.',
      en: 'Everything you need to manage your salon.',
    },
    description: {
      de: 'Übernehmen Sie die volle Kontrolle über Ihren Salonalltag mit einer zentralen Management-Plattform.',
      en: 'Take control of your salon operations with a centralized management platform.',
    },
    features: {
      de: [
        '1 Salon-Filiale inklusive',
        'Admin-Dashboard',
        'Mitarbeitenden-Dashboard',
        'Kundenmanagement',
        'Buchungs- & Terminverwaltung',
        'Erweiterter Kalender',
        'Kanban-Buchungsboard',
        'Mitarbeitenden-Verwaltung',
        'Stuhl- & Arbeitsplatzverwaltung',
        'Leistungs- & Preisverwaltung',
        'Lager- & Bestandsverwaltung',
        'Cashflow-Verwaltung',
        'Basis KI-Admin-Assistent',
        'Deutsch & Englisch Sprachunterstützung',
        'Hell- & Dunkelmodus',
        'Responsive Web-Anwendung',
      ],
      en: [
        '1 Salon Branch Included',
        'Admin Dashboard',
        'Professional Dashboard',
        'Customer Management',
        'Booking & Appointment Management',
        'Advanced Calendar',
        'Kanban Booking Board',
        'Professional Management',
        'Seat & Workstation Management',
        'Services & Pricing Management',
        'Inventory Management',
        'Cashflow Management',
        'Basic AI Admin Assistant',
        'English & German Language Support',
        'Light & Dark Mode',
        'Responsive Web Application',
      ],
    },
    ctaLabel: {
      de: 'Starter wählen',
      en: 'Choose Starter',
    },
    tone: 'starter',
  },
  {
    id: 'growth',
    name: 'Growth',
    priceEur: 8990,
    subtitle: {
      de: 'Steuern Sie Ihren Salon und gewinnen Sie neue Kunden.',
      en: 'Manage your salon and attract more customers.',
    },
    description: {
      de: 'Alles aus Starter – ergänzt um eine professionelle Online-Präsenz und automatisierte Kundenkommunikation.',
      en: 'Everything in Starter, plus a professional online presence and automated customer engagement.',
    },
    includesPrefix: {
      de: 'Alles aus Starter, PLUS:',
      en: 'Everything in Starter, PLUS:',
    },
    features: {
      de: [
        'Bis zu 3 Salon-Filialen mit Filial-Umschalter',
        'Professionelle Salon-Website',
        'Eigene Domain-Integration',
        'Website-SEO-Optimierung',
        'Google Unternehmensprofil Einrichtung & Optimierung',
        'Google Maps Sichtbarkeits-Optimierung',
        'KI-Terminerinnerungs-Agent',
        'Automatisierte Terminerinnerungen',
        'WhatsApp-Follow-up-Agent',
        'E-Mail-Follow-up-Agent',
        'Automatisierte Kundenreaktivierung',
        'Automatisierte Bewertungsanfragen',
        'Online-Buchungsintegration auf der Website',
      ],
      en: [
        'Up to 3 Salon Branches with Switcher',
        'Professional Salon Website',
        'Custom Domain Integration',
        'Website SEO Optimization',
        'Google Business Profile Setup & Optimization',
        'Google Maps Visibility Optimization',
        'AI Customer Reminder Agent',
        'Automated Appointment Reminders',
        'WhatsApp Follow-up Agent',
        'Email Follow-up Agent',
        'Customer Re-engagement Automation',
        'Review Request Automation',
        'Website Booking Integration',
      ],
    },
    ctaLabel: {
      de: 'Growth wählen',
      en: 'Choose Growth',
    },
    tone: 'growth',
  },
  {
    id: 'professional',
    name: 'Professional',
    priceEur: 10990,
    badge: {
      de: 'EMPFOHLEN · AM BELIEBTESTEN',
      en: 'MOST POPULAR · RECOMMENDED',
    },
    subtitle: {
      de: 'Ihr vollständiges KI-gestütztes Salon-Wachstumsökosystem.',
      en: 'Your complete AI-powered salon growth ecosystem.',
    },
    description: {
      de: 'Verwandeln Sie Ihren Salon in ein intelligentes, automatisiertes Unternehmen mit fortschrittlichen KI-Agenten und digitalem Wachstum.',
      en: 'Transform your salon into an intelligent, automated business with advanced AI agents and digital growth capabilities.',
    },
    includesPrefix: {
      de: 'Alles aus Growth, PLUS:',
      en: 'Everything in Growth, PLUS:',
    },
    highlightedFeatures: [
      {
        id: 'gift-cards-pos',
        title: {
          de: 'Digitale Gutscheine, Mitgliedschaften & Retail POS',
          en: 'Digital Gift Cards, Memberships & Retail POS',
        },
        description: {
          de: 'Produktverkauf mit Beleg & Bestandsabzug, einlösbare Gutschein-Codes, monatliche Salon-Abos & Treuepunkte.',
          en: 'Product checkout with receipts & stock sync, redeemable gift card codes, recurring salon plans & loyalty points.',
        },
      },
      {
        id: 'compliance-exports',
        title: {
          de: 'Compliance & Steuer-Exporte (DATEV / Xero / MTD)',
          en: 'Compliance & Accounting Exports (DATEV / Xero / MTD)',
        },
        description: {
          de: 'DATEV EXTF, GoBD/TSE-Belegjournal, Xero CSV, UK MTD VAT Return (Box 1–7) & kombinierter Lohnexport.',
          en: 'DATEV EXTF, GoBD/TSE receipt journals, Xero CSV, UK MTD VAT return boxes 1–7 & combined payroll exports.',
        },
      },
      {
        id: 'team-scheduling',
        title: {
          de: 'Erweiterte Team- & Schichtplanung',
          en: 'Advanced Team Scheduling',
        },
        description: {
          de: 'Schichtmuster, Pausenblöcke, Zeiterfassung, Gehaltsmodelle, Provisionen & Lohnexport.',
          en: 'Recurring shifts, breaks, clock-in attendance, salary models, commissions & payroll exports.',
        },
      },
      {
        id: 'careers-board',
        title: {
          de: 'Karriere- & Stellenportal',
          en: 'Jobs & Vacancies Board',
        },
        description: {
          de: 'Stellenanzeigen im CRM anlegen, live auf der Salon-Website zeigen und Bewerbungen empfangen.',
          en: 'Create job openings in the CRM, publish them live on your salon website, and receive applications.',
        },
      },
      {
        id: 'mobile-app',
        title: {
          de: 'Eigene Mobile App (iOS & Android)',
          en: 'Dedicated Mobile App (iOS & Android)',
        },
        description: {
          de: 'Separate App-Erlebnisse für Kunden (Buchung & Treue) und Team (Kalender & Schichten).',
          en: 'Branded companion apps for customers (booking & loyalty) and staff (schedules & shifts).',
        },
      },
    ],
    features: {
      de: [
        'Digitale Gutscheine, Mitgliedschaften & Retail POS',
        'Compliance & Steuer-Exporte (DATEV / Xero / MTD)',
        'Erweiterte Team- & Schichtplanung',
        'Karriere- & Stellenportal',
        'Eigene Mobile App (iOS & Android)',
        'Bis zu 7 Salon-Filialen mit Gesamt-Dashboard',
        'Kunden-Treuepunkte (Sammeln & gegen Leistungen einlösen)',
        'Erweiterter KI-Admin-Assistent',
        'KI-Google-Kalender-Agent',
        'KI-Service-Planer-Agent',
        'KI-Blog-Generierungs-Agent',
        'Automatisiertes Blog-Publishing auf der Website',
        'Erweiterte SEO-Optimierung',
        'Answer Engine Optimization (AEO)',
        'KI-Suchsichtbarkeits-Optimierung',
        'Erweiterte Kundensegmentierung',
        'Intelligente Kundenreaktivierung',
        'KI-Business-Insights',
        'Umsatz- & Leistungs-Intelligence',
        'Automatisierter Content-Kalender',
        'Erweiterte Automatisierungs-Workflows',
      ],
      en: [
        'Digital Gift Cards, Memberships & Retail POS',
        'Compliance & Accounting Exports (DATEV / Xero / MTD)',
        'Advanced Team Scheduling',
        'Jobs & Vacancies Board',
        'Dedicated Mobile App (iOS & Android)',
        'Up to 7 Salon Branches with Consolidated Dashboard',
        'Customer Loyalty Points (Earn & Redeem for Services)',
        'Advanced AI Admin Assistant',
        'AI Google Calendar Agent',
        'AI Service Planner Agent',
        'AI Automated Blog Generation Agent',
        'Automated Website Blog Publishing',
        'Advanced SEO Optimization',
        'Answer Engine Optimization (AEO)',
        'AI Search Visibility Optimization',
        'Advanced Customer Segmentation',
        'Intelligent Customer Re-engagement',
        'AI Business Insights',
        'Revenue & Performance Intelligence',
        'Automated Content Calendar',
        'Advanced Automation Workflows',
      ],
    },
    ctaLabel: {
      de: 'Professional sichern',
      en: 'Get Professional',
    },
    highlighted: true,
    tone: 'professional',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'salon-mgmt',
    category: 'operations',
    label: { de: 'Salon-Management', en: 'Salon Management' },
    detail: {
      de: 'Zentrale Steuerung für Tagesbetrieb, Rollenansichten (Inhaber & Team), Leistungen, Preise und responsiven Zugriff.',
      en: 'Central workspace for daily operations, owner and stylist views, service menus, pricing, and responsive access.',
    },
    starter: true,
    growth: true,
    professional: true,
  },
  {
    id: 'multi-branch',
    category: 'operations',
    label: { de: 'Standorte & Filialen', en: 'Locations & Branches' },
    detail: {
      de: 'Verwalten Sie mehrere Salons über ein Dropdown im CRM und vergleichen Sie Umsätze, Termine und Auslastung zentral auf dem Dashboard.',
      en: 'Switch between branches via a top-bar dropdown and review consolidated revenue, bookings, and team metrics on the dashboard.',
    },
    starter: { de: '1 Filiale', en: '1 branch' },
    growth: { de: 'Bis zu 3', en: 'Up to 3' },
    professional: { de: 'Bis zu 7', en: 'Up to 7' },
  },
  {
    id: 'jobs-vacancies',
    category: 'operations',
    label: { de: 'Stellen- & Karriereportal', en: 'Jobs & Vacancies Board' },
    detail: {
      de: 'Veröffentlichen Sie offene Positionen direkt aus dem CRM auf Ihrer Salon-Website und verwalten Sie eingehende Bewerbungen zentral.',
      en: 'Publish open roles straight from the CRM to your public salon website and review incoming applicants centrally.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'customer-mgmt',
    category: 'operations',
    label: { de: 'Kundenmanagement', en: 'Customer Management' },
    detail: {
      de: 'Vollständige Kundenprofile mit Terminhistorie, Notizen, Präferenzen und Segmentierung in Professional.',
      en: 'Structured customer profiles with visit history, notes, preferences, and advanced segmentation in Professional.',
    },
    starter: { de: 'Basis', en: 'Core' },
    growth: { de: 'Basis', en: 'Core' },
    professional: { de: 'Segmentiert', en: 'Segmented' },
  },
  {
    id: 'booking-sched',
    category: 'operations',
    label: { de: 'Buchung & Terminplanung', en: 'Booking & Scheduling' },
    detail: {
      de: 'Erweiterter Kalender (Tag, Woche, Monat), Kanban-Buchungsboard und Konflikterkennung.',
      en: 'Advanced day/week/month calendar, Kanban booking board, and conflict prevention.',
    },
    starter: true,
    growth: true,
    professional: true,
  },
  {
    id: 'pro-mgmt',
    category: 'operations',
    label: { de: 'Mitarbeitenden-Verwaltung', en: 'Professional Management' },
    detail: {
      de: 'Individuelle Profile, Arbeitszeiten, zugewiesene Leistungen und eingeschränkter Mitarbeiterbereich.',
      en: 'Individual stylist profiles, working hours, service assignments, and scoped staff dashboards.',
    },
    starter: true,
    growth: true,
    professional: true,
  },
  {
    id: 'ws-mgmt',
    category: 'operations',
    label: { de: 'Arbeitsplatz- & Stuhlverwaltung', en: 'Workstation Management' },
    detail: {
      de: 'Zuordnung von Bedienplätzen, Behandlungsräumen und Zonen inklusive Belegungsübersicht.',
      en: 'Chair, treatment room, and zone assignment with real-time floor utilization overview.',
    },
    starter: true,
    growth: true,
    professional: true,
  },
  {
    id: 'inventory',
    category: 'operations',
    label: { de: 'Lagerbestand', en: 'Inventory' },
    detail: {
      de: 'Produkt- und Materialübersicht mit Mindestbeständen und Einkaufskosten nur für Admins sichtbar.',
      en: 'Product and backbar stock tracking with low-stock notices and admin-only cost visibility.',
    },
    starter: true,
    growth: true,
    professional: true,
  },
  {
    id: 'cashflow',
    category: 'operations',
    label: { de: 'Cashflow', en: 'Cashflow' },
    detail: {
      de: 'Übersicht über Einnahmen, Ausgaben, offene Zahlungen und Entwicklung nach Zeitraum.',
      en: 'Track salon revenue, expenses, pending payments, and period-over-period comparisons.',
    },
    starter: true,
    growth: true,
    professional: true,
  },
  {
    id: 'gift-cards-pos',
    category: 'operations',
    label: {
      de: 'Digitale Gutscheine, Mitgliedschaften & Retail POS',
      en: 'Digital Gift Cards, Memberships & Retail POS',
    },
    detail: {
      de: 'Integrierter Produkt-Checkout mit Bestandsabzug und Beleg, digitale Geschenkgutscheine mit Restguthaben sowie wiederkehrende Salon-Abos.',
      en: 'Integrated retail checkout with stock sync and receipts, digital gift cards with balance tracking, and recurring salon memberships.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'compliance-exports',
    category: 'operations',
    label: {
      de: 'Compliance & Steuer-Exporte (DATEV / Xero / MTD)',
      en: 'Compliance & Accounting Exports (DATEV / Xero / MTD)',
    },
    detail: {
      de: 'Steuerberater-Exporte für Deutschland (DATEV EXTF, GoBD/TSE) und UK (Xero CSV, MTD VAT Box 1–7) inklusive kombiniertem Lohnexport.',
      en: 'Accountant-ready exports for Germany (DATEV EXTF, GoBD/TSE) and UK (Xero CSV, MTD VAT boxes 1–7) plus payroll summaries.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'loyalty-points',
    category: 'operations',
    label: {
      de: 'Treuepunkte & Service-Einlösung',
      en: 'Loyalty Points & Service Redemption',
    },
    detail: {
      de: 'Kunden sammeln pro €1 einen Punkt und lösen Punkte direkt im CRM oder bei der Online-Buchung gegen Rabatte und Leistungen ein.',
      en: 'Clients earn 1 point per €1 spent and redeem balances directly in CRM bookings or online checkout for service rewards.',
    },
    starter: false,
    growth: true,
    professional: true,
  },
  {
    id: 'website',
    category: 'digital',
    label: { de: 'Website', en: 'Website' },
    detail: {
      de: 'Individuell gestaltete Salon-Website mit eigener Domain und direkter Online-Buchungsanbindung.',
      en: 'Custom-styled salon website with your own domain and direct online booking integration.',
    },
    starter: false,
    growth: true,
    professional: true,
  },
  {
    id: 'seo',
    category: 'digital',
    label: { de: 'SEO', en: 'SEO' },
    detail: {
      de: 'Technische Grundlagen, lokale Suchbegriffe und strukturierte Leistungsseiten – erweitert in Professional.',
      en: 'Technical foundations, local keywords, and structured service pages—expanded in Professional.',
    },
    starter: false,
    growth: { de: 'Standard', en: 'Standard' },
    professional: { de: 'Erweitert', en: 'Advanced' },
  },
  {
    id: 'gbp',
    category: 'digital',
    label: { de: 'Google Unternehmensprofil', en: 'Google Business Profile' },
    detail: {
      de: 'Einrichtung und Optimierung Ihres Profils inklusive Google-Maps-Sichtbarkeit für lokale Suchen.',
      en: 'Setup and optimization of your profile including Google Maps visibility for local searches.',
    },
    starter: false,
    growth: true,
    professional: true,
  },
  {
    id: 'whatsapp',
    category: 'ai',
    label: { de: 'WhatsApp-Automatisierung', en: 'WhatsApp Automation' },
    detail: {
      de: 'Automatisierte Follow-ups, Terminhinweise und Bewertungsanfragen über die WhatsApp Business API.',
      en: 'Automated follow-ups, reminders, and review requests via WhatsApp Business API.',
    },
    starter: false,
    growth: true,
    professional: true,
  },
  {
    id: 'email-auto',
    category: 'ai',
    label: { de: 'E-Mail-Automatisierung', en: 'Email Automation' },
    detail: {
      de: 'Automatische Bestätigungen, Pflegetipps nach dem Besuch und Reaktivierungskampagnen.',
      en: 'Automated confirmations, aftercare notes, and client re-engagement email flows.',
    },
    starter: false,
    growth: true,
    professional: true,
  },
  {
    id: 'reminder-ai',
    category: 'ai',
    label: { de: 'KI-Terminerinnerung', en: 'Customer Reminder AI' },
    detail: {
      de: 'Intelligenter Erinnerungs-Agent, der vor anstehenden Terminen automatisch Kontakt aufnimmt.',
      en: 'Dedicated reminder agent contacting clients ahead of upcoming appointments.',
    },
    starter: false,
    growth: true,
    professional: true,
  },
  {
    id: 'gcal-agent',
    category: 'ai',
    label: { de: 'Google-Kalender-Agent', en: 'Google Calendar Agent' },
    detail: {
      de: 'Synchronisiert Buchungen und unterstützt Terminabläufe direkt über Google Calendar.',
      en: 'Synchronizes appointments and supports scheduling workflows through Google Calendar.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'service-planner',
    category: 'ai',
    label: { de: 'Service-Planer-Agent', en: 'Service Planner Agent' },
    detail: {
      de: 'Unterstützt bei der Zuordnung von Services, Zeiten, Stühlen und Mitarbeitenden.',
      en: 'Assists in coordinating services, durations, workstations, and staff availability.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'ai-blog',
    category: 'ai',
    label: { de: 'KI-Blog-Generierung', en: 'AI Blog Generation' },
    detail: {
      de: 'Redaktionskalender, Artikel-Erstellung und automatisierte Veröffentlichung auf Ihrer Salon-Website.',
      en: 'Content calendar, article generation, and automated publishing to your salon website.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'aeo',
    category: 'digital',
    label: { de: 'AEO (Answer Engine Optimization)', en: 'AEO (Answer Engine Optimization)' },
    detail: {
      de: 'Aufbereitung Ihrer Inhalte für KI-gestützte Suchergebnisse und direkte Antwortformate.',
      en: 'Structuring website content for AI-powered search experiences and direct answer formats.',
    },
    starter: false,
    growth: false,
    professional: true,
  },
  {
    id: 'ai-bi',
    category: 'ai',
    label: { de: 'KI-Business-Intelligence', en: 'AI Business Intelligence' },
    detail: {
      de: 'Erweiterte KI-Einblicke zu Umsatz, Auslastung, Kundengruppen und Automatisierungs-Workflows.',
      en: 'Advanced AI insights across revenue, performance, customer segments, and workflows.',
    },
    starter: { de: 'Basis', en: 'Basic' },
    growth: { de: 'Basis', en: 'Basic' },
    professional: { de: 'Vollständig', en: 'Full Suite' },
  },
  {
    id: 'revenue-boosters',
    category: 'operations',
    label: {
      de: 'Umsatz-Booster Suite (POS, Gutscheine, Pakete & Warteliste)',
      en: 'Revenue Boosters (POS, Gift Cards, Packages & Waitlists)',
    },
    detail: {
      de: 'Integrierter Produktverkauf an der Kasse (Retail-POS), digitale Geschenkgutscheine, Mehrfach-Pakete, Mitgliedschaften und automatische Warteliste bei Ausfällen.',
      en: 'Integrated retail product checkout (POS), digital gift cards, multi-session packages, recurring memberships, and automatic cancellation waitlists.',
    },
    starter: false,
    growth: false,
    professional: { de: 'Vollständig', en: 'Included' },
  },
  {
    id: 'team-scheduling',
    category: 'operations',
    label: {
      de: 'Erweiterte Team- & Schichtplanung',
      en: 'Advanced Team Scheduling & Payroll',
    },
    detail: {
      de: 'Wiederkehrende Schichtmuster, geplante Pausenblöcke, Urlaubs- und Krankheitsverwaltung, Provisionsmodelle sowie Lohnbuchhaltungs-Exporte.',
      en: 'Recurring shift templates, scheduled break blocks, vacation and sick leave tracking, commission splits, and payroll-ready exports.',
    },
    starter: false,
    growth: false,
    professional: { de: 'Vollständig', en: 'Included' },
  },
  {
    id: 'mobile-app',
    category: 'digital',
    label: {
      de: 'Dedizierte Mobile App (Kunden & Team)',
      en: 'Dedicated Mobile App (Customers & Staff)',
    },
    detail: {
      de: 'Eigene iOS- & Android-App für Kundinnen und Kunden (Online-Buchung, Umbuchen, Treuepunkte, Push-Erinnerungen) sowie für Ihr Team (Kalender, Schichten, Kundennotizen & Check-in).',
      en: 'Branded iOS & Android companion apps for customers (booking, self-rescheduling, loyalty, push alerts) and staff (daily schedule, shifts, notes & check-in).',
    },
    starter: false,
    growth: false,
    professional: { de: 'iOS & Android', en: 'iOS & Android' },
  },
];

export const MONTHLY_SERVICES: MonthlyService[] = [
  {
    id: 'hosting',
    title: { de: 'Hosting & Infrastruktur', en: 'Hosting & Infrastructure' },
    description: {
      de: 'Zuverlässiges europäisches Hosting, SSL, Backups und laufende Systemüberwachung.',
      en: 'Reliable European hosting, SSL, automated backups, and uptime monitoring.',
    },
    fromPriceEur: 49,
    category: 'infrastructure',
  },
  {
    id: 'ai-infra',
    title: { de: 'KI-Agenten-Infrastruktur & Nutzung', en: 'AI Agent Infrastructure & Usage' },
    description: {
      de: 'Betrieb, Wartung und Anbindung Ihrer aktiven KI-Agenten und Automatisierungen.',
      en: 'Runtime hosting, maintenance, and API orchestration for active AI agents.',
    },
    fromPriceEur: 49,
    category: 'ai',
  },
  {
    id: 'web-maint',
    title: { de: 'Website-Wartung', en: 'Website Maintenance' },
    description: {
      de: 'Technische Updates, Sicherheits-Checks und kleinere Inhaltsanpassungen auf Anfrage.',
      en: 'Technical updates, security checks, and routine content adjustments as needed.',
    },
    fromPriceEur: 39,
    category: 'infrastructure',
  },
  {
    id: 'seo-aeo',
    title: { de: 'SEO- & AEO-Betreuung', en: 'SEO & AEO Management' },
    description: {
      de: 'Laufende Optimierung für lokale Suche, Google Unternehmensprofil und KI-Suchsysteme.',
      en: 'Ongoing optimization for local search, Google Business Profile, and AI search.',
    },
    fromPriceEur: 149,
    category: 'growth',
  },
  {
    id: 'ai-blog-service',
    title: { de: 'KI-Blog-Erstellung & Publishing', en: 'AI Blog Generation & Publishing' },
    description: {
      de: 'Redaktionelle Planung, Erstellung und laufende Veröffentlichung neuer Salon-Artikel.',
      en: 'Ongoing editorial planning, drafting, and publishing of fresh salon blog posts.',
    },
    fromPriceEur: 79,
    category: 'growth',
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: { de: 'Verwalten', en: 'Manage' },
    description: {
      de: 'Bündeln Sie Termine, Mitarbeitende, Kunden und Lagerbestand an einem zentralen Ort.',
      en: 'Centralize your appointments, professionals, customers and inventory.',
    },
  },
  {
    number: '02',
    title: { de: 'Verbinden', en: 'Connect' },
    description: {
      de: 'Führen Sie Website, Google Unternehmensprofil und Kundenkommunikation nahtlos zusammen.',
      en: 'Bring your website, Google Business Profile and customer communication together.',
    },
  },
  {
    number: '03',
    title: { de: 'Automatisieren', en: 'Automate' },
    description: {
      de: 'Überlassen Sie KI-Agenten Erinnerungen, Follow-ups, Planung und Content-Workflows.',
      en: 'Let AI agents handle reminders, follow-ups, scheduling and content workflows.',
    },
  },
  {
    number: '04',
    title: { de: 'Wachsen', en: 'Grow' },
    description: {
      de: 'Stärken Sie Kundenbindung, Online-Sichtbarkeit und datengestützte Entscheidungen.',
      en: 'Improve customer engagement, strengthen online visibility and gain business insights.',
    },
  },
];

export const WHY_PILLARS = [
  {
    id: 'one-platform',
    title: { de: 'Eine zentrale Plattform', en: 'One centralized platform' },
    description: {
      de: 'Kalender, Kundenkartei, Website und KI greifen direkt ineinander.',
      en: 'Calendar, client records, website, and AI work from one shared foundation.',
    },
  },
  {
    id: 'salon-workflows',
    title: { de: 'Für Salon-Abläufe entwickelt', en: 'Designed around salon workflows' },
    description: {
      de: 'Stuhlbelegung, Behandlungsdauern und Teamrollen ohne komplexe ERP-Menüs.',
      en: 'Chair allocation, service durations, and team roles without ERP clutter.',
    },
  },
  {
    id: 'ai-automation',
    title: { de: 'Intelligente KI-Automatisierung', en: 'Intelligent AI automation' },
    description: {
      de: 'Spezialisierte Agenten übernehmen klar definierte Aufgaben im Alltag.',
      en: 'Focused specialist agents handle clearly scoped operational tasks.',
    },
  },
  {
    id: 'less-admin',
    title: { de: 'Weniger Verwaltungsaufwand', en: 'Reduced administrative workload' },
    description: {
      de: 'Mehr Zeit am Stuhl und für Gäste statt für Rückfragen und Nachpflege.',
      en: 'More calm focus on clients instead of repetitive follow-up chores.',
    },
  },
  {
    id: 'engagement',
    title: { de: 'Stärkere Kundenbindung', en: 'Better customer engagement' },
    description: {
      de: 'Verlässliche Erinnerungen und passende Follow-ups nach jedem Besuch.',
      en: 'Timely reminders and thoughtful follow-ups after every visit.',
    },
  },
  {
    id: 'online-presence',
    title: { de: 'Sichtbarer Online-Auftritt', en: 'Stronger online presence' },
    description: {
      de: 'Website, Google Unternehmensprofil, SEO und AEO aus einer Hand.',
      en: 'Website, Google Business Profile, SEO, and AEO built together.',
    },
  },
  {
    id: 'insights',
    title: { de: 'Umsetzbare Business-Insights', en: 'Actionable business insights' },
    description: {
      de: 'Übersicht über Auslastung, Umsatztrends und Lagerbestände.',
      en: 'Clear visibility across utilization, revenue trends, and stock.',
    },
  },
  {
    id: 'bilingual',
    title: { de: 'Deutsch & Englisch inklusive', en: 'English and German support' },
    description: {
      de: 'Durchgehend zweisprachig für moderne Teams in Deutschland und Europa.',
      en: 'Built bilingually for modern salons across Germany and Europe.',
    },
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'q1',
    question: { de: 'Was ist SalonOS?', en: 'What is SalonOS?' },
    answer: {
      de: 'SalonOS ist ein integriertes KI-Betriebssystem für Friseursalons, Kosmetikstudios und Wellness-Betriebe. Es verbindet Salon-Management, Kundenverwaltung, Online-Präsenz, SEO/AEO und spezialisierte KI-Agenten in einer Plattform.',
      en: 'SalonOS is an integrated AI operating system for hair salons, beauty studios, and wellness businesses. It combines salon management, customer records, online presence, SEO/AEO, and specialized AI agents in one platform.',
    },
  },
  {
    id: 'q2',
    question: { de: 'Ist SalonOS auch für kleinere Salons geeignet?', en: 'Is SalonOS suitable for small salons?' },
    answer: {
      de: 'Ja. Mit dem Starter-Paket starten Sie schlank mit Terminplanung, Kundenmanagement und Cashflow – und erweitern bei Bedarf später um Website, Automatisierung und KI-Agenten.',
      en: 'Yes. The Starter package lets smaller teams begin with focused scheduling, client management, and cashflow—and expand into website, automation, and AI agents whenever ready.',
    },
  },
  {
    id: 'q3',
    question: { de: 'Kann ich mehrere Mitarbeitende verwalten?', en: 'Can I manage multiple professionals?' },
    answer: {
      de: 'Ja. Sie legen Profile, Arbeitszeiten, zugewiesene Leistungen und Arbeitsplätze pro Person an. Mitarbeitende erhalten eine eigene, eingeschränkte Ansicht ohne Zugriff auf Gesamtumsatz oder Admin-Einstellungen.',
      en: 'Yes. You can configure individual profiles, working hours, service assignments, and workstations. Staff receive their own scoped dashboard without access to total salon revenue or admin settings.',
    },
  },
  {
    id: 'q4',
    question: { de: 'Unterstützt SalonOS Deutsch und Englisch?', en: 'Does SalonOS support German and English?' },
    answer: {
      de: 'Ja, alle drei Pakete beinhalten vollständige Unterstützung für Deutsch und Englisch – inklusive passender Währungs- und Datumsformate.',
      en: 'Yes, all three packages include full German and English language support, including localized currency and date formatting.',
    },
  },
  {
    id: 'q5',
    question: { de: 'Können Kundinnen und Kunden online Termine buchen?', en: 'Can customers book appointments online?' },
    answer: {
      de: 'Ab dem Growth-Paket wird eine direkte Online-Buchungsintegration auf Ihrer Salon-Website eingerichtet, sodass Buchungen unmittelbar in Ihrem Kalender erscheinen.',
      en: 'Starting with the Growth package, direct online booking is integrated into your salon website so incoming reservations appear in your schedule automatically.',
    },
  },
  {
    id: 'q6',
    question: { de: 'Wie funktionieren die KI-Agenten?', en: 'How do the AI agents work?' },
    answer: {
      de: 'Jeder KI-Agent übernimmt eine klar umrissene Aufgabe – etwa Terminerinnerungen, Follow-ups, Google-Calendar-Synchronisation, Service-Planung oder Blog-Entwürfe. Sie behalten jederzeit die Kontrolle über Tonalität und Freigaben.',
      en: 'Each AI agent handles one clearly scoped workflow—such as reminders, follow-ups, Google Calendar sync, service planning, or blog drafting. You keep full control over tone and approvals.',
    },
  },
  {
    id: 'q7',
    question: { de: 'Ist die Website im Paket enthalten?', en: 'Is the website included?' },
    answer: {
      de: 'In den Paketen Growth und Professional ist eine professionelle Salon-Website inklusive Domain-Anbindung enthalten. Starter konzentriert sich auf die interne Salon-Steuerung.',
      en: 'A professional salon website with custom domain integration is included in both Growth and Professional. Starter focuses strictly on internal salon operations.',
    },
  },
  {
    id: 'q8',
    question: { de: 'Was umfasst SEO und AEO?', en: 'What is included in SEO and AEO?' },
    answer: {
      de: 'SEO umfasst eine saubere Seitenstruktur, Meta-Daten und lokale Sichtbarkeit rund um Ihre Leistungen. AEO (Answer Engine Optimization, im Paket Professional) bereitet Inhalte zusätzlich strukturiert für KI-gestützte Sucherlebnisse auf. Bestimmte Platzierungen können grundsätzlich nicht garantiert werden.',
      en: 'SEO covers clean page structure, metadata, and local visibility for your services. AEO (Answer Engine Optimization, included in Professional) additionally structures content for AI-powered search experiences. Specific search rankings cannot be guaranteed.',
    },
  },
  {
    id: 'q9',
    question: { de: 'Fallen monatliche Gebühren an?', en: 'Are there monthly charges?' },
    answer: {
      de: 'Die Paketpreise (€5.490, €8.990, €10.990) sind einmalige Implementierungs- und Entwicklungskosten. Optionale laufende Leistungen wie Hosting, KI-Infrastruktur, Website-Wartung oder SEO/Blog-Betreuung werden nur bei Bedarf separat vereinbart.',
      en: 'The package prices (€5,490, €8,990, €10,990) are one-time implementation and development fees. Optional recurring services such as hosting, AI infrastructure, maintenance, or ongoing SEO/blog care are quoted separately if selected.',
    },
  },
  {
    id: 'q10',
    question: { de: 'Kann die Plattform individuell angepasst werden?', en: 'Can the platform be customized?' },
    answer: {
      de: 'Ja. Design, Markenfarben, Leistungen, Buchungsregeln, Formulierungen und Automatisierungen werden im Rahmen der Implementierung an Ihren Salon angepasst. Weitergehende Sonderfunktionen klären wir transparent vorab.',
      en: 'Yes. Branding, service menus, booking rules, messaging tone, and automation flows are tailored to your salon during implementation. Custom integrations outside the package scope are scoped transparently beforehand.',
    },
  },
  {
    id: 'q11',
    question: { de: 'Kann ich meine eigene Domain nutzen?', en: 'Can I use my own domain?' },
    answer: {
      de: 'Ja. Ab dem Growth-Paket verbinden wir Ihre bestehende Domain oder unterstützen bei der Einrichtung einer neuen Domain für Ihre Salon-Website.',
      en: 'Yes. Starting with Growth, we connect your existing custom domain or assist in setting up a new domain for your salon website.',
    },
  },
  {
    id: 'q12',
    question: { de: 'Sind Kundendaten sicher?', en: 'Is customer data secure?' },
    answer: {
      de: 'SalonOS wird mit Fokus auf europäische Datenschutzstandards (DSGVO), rollenbasierte Zugriffsrechte und verschlüsselte Übertragung konzipiert. Konkrete Hosting- und Auftragsverarbeitungsdetails (AVV) werden beim Projektstart vertraglich festgelegt.',
      en: 'SalonOS is designed with European GDPR principles, role-based access controls, and encrypted transport in mind. Specific hosting and data-processing agreements (DPA) are finalized during project onboarding.',
    },
  },
  {
    id: 'q13',
    question: { de: 'Kann ich das System später erweitern?', en: 'Can I expand the platform later?' },
    answer: {
      de: 'Selbstverständlich. Sie können beispielsweise mit Starter beginnen und zu einem späteren Zeitpunkt nahtlos auf Growth oder Professional aufrüsten.',
      en: 'Yes. You can start on Starter and upgrade seamlessly to Growth or Professional later as your salon’s digital and automation needs expand.',
    },
  },
];

export const UI_COPY = {
  nav: {
    product: { de: 'Produkt', en: 'Product' },
    features: { de: 'Funktionen', en: 'Features' },
    agents: { de: 'KI-Agenten', en: 'AI Agents' },
    pricing: { de: 'Preise', en: 'Pricing' },
    faq: { de: 'FAQ', en: 'FAQ' },
    bookDemo: { de: 'Demo ansehen', en: 'View Demo' },
  },
  hero: {
    eyebrow: {
      de: 'Das KI-Betriebssystem für moderne Salons in Deutschland & Europa',
      en: 'The AI Operating System for Modern Salons in Germany & Europe',
    },
    headline: {
      de: 'Führen Sie Ihren Salon. Wachsen Sie planbar. Den Rest übernimmt KI.',
      en: 'Run Your Salon. Grow Your Business. Let AI Do the Rest.',
    },
    tagline: {
      de: 'Ihr Salon. Ihr Geschäft. Angetrieben von KI.',
      en: 'Your Salon. Your Business. Powered by AI.',
    },
    subheadline: {
      de: 'Entdecken Sie SalonOS – die intelligente Salon-Plattform, die Buchungen, Kunden, Team, Marketing und KI-Automatisierung vereint.',
      en: 'Meet SalonOS – the intelligent salon management platform that brings bookings, customers, professionals, marketing and AI automation together.',
    },
    primaryCta: { de: 'Pakete entdecken', en: 'Explore Packages' },
    secondaryCta: { de: 'Demo ansehen', en: 'View Demo' },
    footnote: {
      de: 'Einmalige Implementierung · Deutsch & Englisch · DSGVO-orientiert',
      en: 'One-time implementation · German & English · GDPR-aligned',
    },
  },
  overview: {
    eyebrow: { de: 'Produktübersicht', en: 'Product Overview' },
    heading: {
      de: 'Alles, was Ihr Salon braucht. Eine intelligente Plattform.',
      en: 'Everything Your Salon Needs. One Intelligent Platform.',
    },
    subheading: {
      de: 'Alles, was Ihr Salon zum Verwalten, Wachsen und Automatisieren braucht – gebündelt in einem intelligenten System.',
      en: 'Everything your salon needs to manage, grow and automate – all in one intelligent platform.',
    },
  },
  agents: {
    eyebrow: { de: 'KI-Agenten-Ökosystem', en: 'AI Agent Ecosystem' },
    heading: {
      de: 'Lernen Sie Ihr KI-gestütztes Salon-Team kennen.',
      en: 'Meet Your AI-Powered Salon Team.',
    },
    subheading: {
      de: 'Intelligente Agenten arbeiten Hand in Hand, vereinfachen Ihre Abläufe und fördern das Wachstum Ihres Salons.',
      en: 'Intelligent agents working together to simplify your operations and accelerate your salon’s growth.',
    },
    hubLabel: {
      de: 'SalonOS Zentrale',
      en: 'SalonOS Hub',
    },
    hubSub: {
      de: '7 verbundene Agenten',
      en: '7 connected agents',
    },
    includedIn: { de: 'Enthalten ab', en: 'Included from' },
    inspectWorkflow: { de: 'Workflow ansehen', en: 'View workflow' },
    close: { de: 'Schließen', en: 'Close' },
  },
  pricing: {
    eyebrow: { de: 'Transparente Pakete · Einmalpreis', en: 'Transparent Packages · One-Time Fee' },
    heading: {
      de: 'Wählen Sie den passenden Wachstumsplan für Ihren Salon.',
      en: 'Choose the Right Growth Plan for Your Salon.',
    },
    subheading: {
      de: 'Starten Sie mit smarter Salon-Verwaltung oder aktivieren Sie das vollständige KI-gestützte Wachstumsökosystem.',
      en: 'Start with smarter salon management or unlock the complete AI-powered growth ecosystem.',
    },
    oneTimeLabel: {
      de: 'Einmalige Implementierungs- & Entwicklungsgebühr',
      en: 'One-time implementation & development fee',
    },
    taxNote: {
      de: 'Alle Preise verstehen sich zzgl. gesetzlicher MwSt. Keine versteckten Pflichtabos.',
      en: 'Prices exclude applicable VAT. No mandatory subscription lock-in.',
    },
    compareLink: {
      de: 'Alle 21 Funktionen vergleichen',
      en: 'Compare all 21 features',
    },
  },
  comparison: {
    eyebrow: { de: 'Paketvergleich', en: 'Package Comparison' },
    heading: {
      de: 'Funktionen im direkten Vergleich.',
      en: 'Detailed Feature Comparison.',
    },
    subheading: {
      de: 'Klicken Sie auf eine Zeile, um die genaue Beschreibung der Funktion einzublenden.',
      en: 'Click any row to expand the full description of what is included.',
    },
    filters: {
      all: { de: 'Alle Kategorien', en: 'All Categories' },
      operations: { de: 'Salon-Betrieb', en: 'Operations' },
      digital: { de: 'Website & SEO', en: 'Website & SEO' },
      ai: { de: 'KI-Agenten', en: 'AI Agents' },
    },
    featureCol: { de: 'Funktion / Modul', en: 'Feature / Module' },
    included: { de: 'Enthalten', en: 'Included' },
    notIncluded: { de: 'Nicht enthalten', en: 'Not included' },
  },
  process: {
    eyebrow: { de: 'So funktioniert SalonOS', en: 'How SalonOS Works' },
    heading: {
      de: 'Vom Tagesgeschäft zu intelligentem Wachstum.',
      en: 'From Daily Operations to Intelligent Growth.',
    },
  },
  why: {
    eyebrow: { de: 'Warum SalonOS?', en: 'Why SalonOS?' },
    heading: {
      de: 'Mehr als Salon-Software. Ein vollständiges Business-Ökosystem.',
      en: 'More Than Salon Software. A Complete Business Ecosystem.',
    },
    subheading: {
      de: 'Konzipiert für Salons in Deutschland und Europa, die Klarheit, Ruhe im Betrieb und messbare Struktur schätzen.',
      en: 'Built for salons across Germany and Europe that value calm daily operations and clear digital structure.',
    },
  },
  monthly: {
    eyebrow: { de: 'Optional · Laufender Betrieb', en: 'Optional · Ongoing Support' },
    heading: {
      de: 'Ihre Plattform. Kontinuierlich betreut.',
      en: 'Your Platform. Continuously Supported.',
    },
    subheading: {
      de: 'Einmalige Paketentwicklung und optionale monatliche Services bleiben sauber getrennt.',
      en: 'One-time implementation fees and optional monthly support services remain cleanly separated.',
    },
    perMonth: { de: '/ Monat', en: '/ month' },
    fromPrefix: { de: 'Ab', en: 'From' },
    disclaimer: {
      de: 'Monatliche Services sind optional und werden nach gewähltem Nutzungsumfang und Anforderungen angeboten. Drittanbieter-Gebühren, WhatsApp-Business-API-Kosten und KI-Verbrauch können separat abgerechnet werden.',
      en: 'Monthly services are optional and quoted according to selected usage and requirements. Third-party service fees, WhatsApp Business API charges and AI consumption may be billed separately.',
    },
  },
  faq: {
    eyebrow: { de: 'Häufige Fragen', en: 'FAQ' },
    heading: {
      de: 'Antworten zu SalonOS, Preisen & Datenschutz.',
      en: 'Answers on SalonOS, Pricing & Privacy.',
    },
    subheading: {
      de: 'Kompakt, transparent und ohne Marketing-Versprechen.',
      en: 'Concise, transparent, and honest.',
    },
  },
  finalCta: {
    heading: {
      de: 'Ihr Salon verdient mehr als gewöhnliche Software.',
      en: 'Your Salon Deserves More Than Ordinary Software.',
    },
    subheading: {
      de: 'Entdecken Sie, wie SalonOS Ihre Abläufe vereinfacht, Kundenkommunikation automatisiert und Ihren Salon beim Wachstum unterstützt.',
      en: 'Discover how SalonOS can simplify your operations, automate customer engagement and help your salon grow.',
    },
    primary: { de: 'Demo ansehen', en: 'View Demo' },
    secondary: { de: 'Preise ansehen', en: 'Explore Pricing' },
  },
  footer: {
    tagline: {
      de: 'Das KI-Betriebssystem für Friseursalons, Beauty-Studios und Wellness-Betriebe in Deutschland und Europa.',
      en: 'The AI Operating System for hair salons, beauty studios and wellness businesses in Germany and Europe.',
    },
    platformCol: { de: 'Plattform', en: 'Platform' },
    legalCol: { de: 'Rechtliches & Kontakt', en: 'Legal & Contact' },
    contact: { de: 'Kontakt', en: 'Contact' },
    privacy: { de: 'Datenschutzerklärung', en: 'Privacy Policy' },
    terms: { de: 'AGB', en: 'Terms & Conditions' },
    impressum: { de: 'Impressum', en: 'Legal Notice' },
    gdpr: { de: 'DSGVO / Datenschutz', en: 'GDPR / Data Privacy' },
    rights: {
      de: 'Alle Rechte vorbehalten.',
      en: 'All rights reserved.',
    },
  },
  demoModal: {
    title: {
      de: 'Persönliche SalonOS-Demo anfragen',
      en: 'Request Your Personal SalonOS Demo',
    },
    subtitle: {
      de: 'Wir zeigen Ihnen SalonOS live anhand der Abläufe Ihres Salons – unverbindlich auf Deutsch oder Englisch.',
      en: 'We’ll walk you through SalonOS tailored to your salon’s daily workflows—in German or English.',
    },
    packageLabel: { de: 'Gewünschtes Paket', en: 'Selected Package' },
    nameLabel: { de: 'Ihr Name', en: 'Your Name' },
    salonLabel: { de: 'Salon-Name', en: 'Salon Name' },
    emailLabel: { de: 'Geschäftliche E-Mail', en: 'Work Email' },
    phoneLabel: { de: 'Telefon (optional)', en: 'Phone (optional)' },
    teamSizeLabel: { de: 'Teamgröße', en: 'Team Size' },
    messageLabel: { de: 'Wünsche oder Fragen (optional)', en: 'Goals or questions (optional)' },
    optionalAddonsLabel: {
      de: 'Optionale monatliche Services mitbesprechen',
      en: 'Include optional monthly services in discussion',
    },
    submit: { de: 'Demo-Termin anfragen', en: 'Request Demo Session' },
    validationError: {
      de: 'Bitte geben Sie Ihren Namen, den Salonnamen und eine gültige E-Mail-Adresse an.',
      en: 'Please enter your name, salon name, and a valid email address.',
    },
    successTitle: { de: 'Anfrage erhalten', en: 'Request Received' },
    successBody: {
      de: 'Vielen Dank! Ihre unverbindliche Demo-Anfrage wurde vorgemerkt. Dies ist eine Produktvorschau – im Live-Betrieb meldet sich unser Team innerhalb eines Werktags.',
      en: 'Thank you! Your demo inquiry has been recorded locally for this preview. In production, our team replies within one business day.',
    },
    done: { de: 'Zurück zur Übersicht', en: 'Back to overview' },
    oneTimeSummary: { de: 'Einmaliges Paket:', en: 'One-time package:' },
    notAddedNote: {
      de: 'Optionale Monatsservices werden nicht zum Einmalpreis addiert.',
      en: 'Optional monthly services are never added to the one-time price.',
    },
  },
} as const;
