import { NavRoute } from '../types';

export type MarketingSectionId =
  | 'top'
  | 'product'
  | 'video'
  | 'features'
  | 'ai-agents'
  | 'mobile-app'
  | 'pricing'
  | 'comparison'
  | 'faq';

export type SalonSectionId =
  | 'offers'
  | 'services'
  | 'media'
  | 'gallery'
  | 'about'
  | 'team'
  | 'careers'
  | 'reviews'
  | 'journal'
  | 'faq'
  | 'contact';

export type ParsedAppRoute =
  | { kind: 'salonos'; section?: MarketingSectionId }
  | { kind: 'salon'; section?: SalonSectionId }
  | { kind: 'login' }
  | { kind: 'crm'; route: NavRoute };

const CRM_PATH_TO_ROUTE: Record<string, NavRoute> = {
  '/crm': 'dashboard',
  '/crm/dashboard': 'dashboard',
  '/crm/bookings': 'bookings',
  '/crm/calendar': 'calendar',
  '/crm/professionals': 'professionals',
  '/crm/vacancies': 'vacancies',
  '/crm/jobs': 'vacancies',
  '/crm/karriere': 'vacancies',
  '/crm/customers': 'customers',
  '/crm/services': 'services',
  '/crm/offers': 'offers',
  '/crm/angebote': 'offers',
  '/crm/inventory': 'inventory',
  '/crm/pos': 'pos',
  '/crm/gift-cards': 'pos',
  '/crm/gutscheine': 'pos',
  '/crm/cashflow': 'cashflow',
  '/crm/insights': 'insights',
  '/crm/analytics': 'insights',
  '/crm/analysen': 'insights',
  '/crm/automations': 'automations',
  '/crm/growth': 'growth',
  '/crm/assistant': 'assistant',
  '/crm/settings': 'settings',
  '/crm/my-dashboard': 'my_dashboard',
  '/crm/my-calendar': 'my_calendar',
  '/crm/my-appointments': 'my_appointments',
  '/crm/my-customers': 'my_customers',
  '/crm/my-availability': 'my_availability',
  '/crm/my-profile': 'my_profile',
};

const ROUTE_TO_CRM_PATH: Record<NavRoute, string> = {
  dashboard: '/crm/dashboard',
  bookings: '/crm/bookings',
  calendar: '/crm/calendar',
  professionals: '/crm/professionals',
  vacancies: '/crm/vacancies',
  customers: '/crm/customers',
  services: '/crm/services',
  offers: '/crm/offers',
  inventory: '/crm/inventory',
  pos: '/crm/pos',
  cashflow: '/crm/cashflow',
  insights: '/crm/insights',
  automations: '/crm/automations',
  growth: '/crm/growth',
  assistant: '/crm/assistant',
  settings: '/crm/settings',
  my_dashboard: '/crm/my-dashboard',
  my_calendar: '/crm/my-calendar',
  my_appointments: '/crm/my-appointments',
  my_customers: '/crm/my-customers',
  my_availability: '/crm/my-availability',
  my_profile: '/crm/my-profile',
};

const MARKETING_PATH_TO_SECTION: Record<string, MarketingSectionId> = {
  '/': 'top',
  '/product': 'product',
  '/produkt': 'product',
  '/video': 'video',
  '/features': 'features',
  '/funktionen': 'features',
  '/ai-agents': 'ai-agents',
  '/ki-agenten': 'ai-agents',
  '/mobile-app': 'mobile-app',
  '/app': 'mobile-app',
  '/pricing': 'pricing',
  '/preise': 'pricing',
  '/compare': 'comparison',
  '/vergleich': 'comparison',
  '/faq': 'faq',
};

const MARKETING_SECTION_TO_PATH: Record<MarketingSectionId, string> = {
  top: '/',
  product: '/product',
  video: '/video',
  features: '/features',
  'ai-agents': '/ai-agents',
  'mobile-app': '/mobile-app',
  pricing: '/pricing',
  comparison: '/compare',
  faq: '/faq',
};

const SALON_PATH_TO_SECTION: Record<string, SalonSectionId> = {
  '/salon/offers': 'offers',
  '/salon/angebote': 'offers',
  '/salon/services': 'services',
  '/salon/leistungen': 'services',
  '/salon/media': 'media',
  '/salon/gallery': 'gallery',
  '/salon/galerie': 'gallery',
  '/salon/about': 'about',
  '/salon/ueber-uns': 'about',
  '/salon/team': 'team',
  '/salon/careers': 'careers',
  '/salon/karriere': 'careers',
  '/salon/jobs': 'careers',
  '/salon/journal': 'journal',
  '/salon/reviews': 'reviews',
  '/salon/bewertungen': 'reviews',
  '/salon/faq': 'faq',
  '/salon/contact': 'contact',
  '/salon/kontakt': 'contact',
};

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.toLowerCase();
}

export function parseAppPath(pathname: string): ParsedAppRoute {
  const path = normalizePath(pathname);

  if (path === '/login' || path === '/anmelden') {
    return { kind: 'login' };
  }

  if (path === '/salon' || path === '/website') {
    return { kind: 'salon' };
  }

  if (SALON_PATH_TO_SECTION[path]) {
    return { kind: 'salon', section: SALON_PATH_TO_SECTION[path] };
  }

  if (path.startsWith('/salon/')) {
    return { kind: 'salon' };
  }

  if (CRM_PATH_TO_ROUTE[path]) {
    return { kind: 'crm', route: CRM_PATH_TO_ROUTE[path] };
  }

  if (path.startsWith('/crm/')) {
    return { kind: 'crm', route: 'dashboard' };
  }

  if (MARKETING_PATH_TO_SECTION[path]) {
    return { kind: 'salonos', section: MARKETING_PATH_TO_SECTION[path] };
  }

  return { kind: 'salonos', section: 'top' };
}

export function buildCrmPath(route: NavRoute): string {
  return ROUTE_TO_CRM_PATH[route] || '/crm/dashboard';
}

export function buildMarketingPath(section?: MarketingSectionId): string {
  if (!section) return '/';
  return MARKETING_SECTION_TO_PATH[section] || '/';
}

export function buildSalonPath(section?: SalonSectionId): string {
  if (!section) return '/salon';
  return `/salon/${section}`;
}

export function pushAppUrl(path: string, replace = false): void {
  if (typeof window === 'undefined') return;
  const target = normalizePath(path);
  const current = normalizePath(window.location.pathname);
  if (current === target && !window.location.hash) return;
  if (replace) {
    window.history.replaceState({}, '', target);
  } else {
    window.history.pushState({}, '', target);
  }
}

export function scrollToSectionId(sectionId: string, behavior: ScrollBehavior = 'smooth'): void {
  if (typeof window === 'undefined') return;
  if (sectionId === 'top') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  window.requestAnimationFrame(() => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior, block: 'start' });
    }
  });
}
