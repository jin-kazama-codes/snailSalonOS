import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AeoFaqItem,
  Appointment,
  AttendanceRecord,
  AuthUser,
  BlogPost,
  BookingStatus,
  Customer,
  CustomerMembership,
  ExpenseRecord,
  GiftCard,
  InventoryMovement,
  InventoryProduct,
  JobApplication,
  JobVacancy,
  Language,
  LoyaltyTransaction,
  MembershipPlan,
  MembershipStatus,
  NavRoute,
  NotificationItem,
  OfferItem,
  PaymentMethod,
  PaymentTransaction,
  PlanTier,
  ProAvailabilityStatus,
  Professional,
  SalonBranch,
  SalonDataState,
  SalonSettings,
  ServiceItem,
  ThemeMode,
  Workstation,
} from '../types';
import { DEMO_USERS, createInitialSalonData } from '../data/mockData';
import {
  INITIAL_AEO_FAQS,
  INITIAL_AUTOMATIONS,
  INITIAL_BLOG_POSTS,
  INITIAL_CUSTOM_DOMAIN,
  createInitialOffers,
} from '../data/growthSeed';
import { getT, TranslationDict } from '../data/translations';
import { getTodayISO, hasTimeOverlap } from '../utils/format';
import {
  buildCrmPath,
  buildMarketingPath,
  buildSalonPath,
  parseAppPath,
  pushAppUrl,
  scrollToSectionId,
} from '../utils/routing';
import { AVATAR_PALETTES, SALON_IMAGES } from '../data/assets';
import {
  DEFAULT_BRANCH_COLORS,
  ensureBranchData,
  getMainBranchId,
  getNowHHMM,
  getPlanBranchLimit,
  getPlanLabel,
  parseTimeToMinutes,
} from '../utils/branches';

const STORAGE_DATA_KEY = 'atelier_lumiere_data_v1';
const STORAGE_LANG_KEY = 'atelier_lumiere_lang_v1';
const STORAGE_THEME_KEY = 'atelier_lumiere_theme_v2';
const STORAGE_USER_KEY = 'atelier_lumiere_user_v1';
const STORAGE_BRANCH_KEY = 'atelier_lumiere_branch_v1';

interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

interface SalonContextValue {
  data: SalonDataState;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDict;
  theme: ThemeMode;
  toggleTheme: () => void;
  user: AuthUser | null;
  login: (user: AuthUser, remember?: boolean) => void;
  logout: () => void;
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  appSurface: 'salonos' | 'crm';
  setAppSurface: (surface: 'salonos' | 'crm') => void;
  enterCrmDemo: (route?: NavRoute) => void;
  publicScreen: 'home' | 'login';
  setPublicScreen: (screen: 'home' | 'login') => void;
  previewHome: boolean;
  setPreviewHome: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  quickBookingOpen: boolean;
  setQuickBookingOpen: (open: boolean) => void;
  editingAppointment: Appointment | null;
  setEditingAppointment: (apt: Appointment | null) => void;
  openNewBookingWithDefaults: (defaults?: Partial<Appointment>) => void;
  bookingDefaults: Partial<Appointment> | null;
  toast: ToastMessage | null;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  // CRUD actions
  checkConflict: (
    date: string,
    startTime: string,
    durationMin: number,
    professionalId: string,
    workstationId: string,
    excludeId?: string
  ) => { proConflict: boolean; seatConflict: boolean };
  addAppointment: (apt: Omit<Appointment, 'id' | 'createdAt'>) => Appointment | null;
  updateAppointment: (id: string, updates: Partial<Appointment>, allowOverlap?: boolean) => boolean;
  updateAppointmentStatus: (id: string, status: BookingStatus) => void;
  deleteAppointment: (id: string) => void;
  addCustomer: (cust: Omit<Customer, 'id' | 'createdAt' | 'avatarColor'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addService: (srv: Omit<ServiceItem, 'id'>) => ServiceItem;
  updateService: (id: string, updates: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  addProfessional: (pro: Omit<Professional, 'id'>) => Professional;
  updateProfessional: (id: string, updates: Partial<Professional>) => void;
  deleteProfessional: (id: string) => void;
  setProfessionalStatus: (id: string, status: ProAvailabilityStatus) => void;
  clockInProfessional: (proId: string, timeOverride?: string) => void;
  clockOutProfessional: (proId: string, timeOverride?: string) => void;
  startBreakProfessional: (proId: string, timeOverride?: string) => void;
  endBreakProfessional: (proId: string, timeOverride?: string) => void;
  upsertAttendanceRecord: (record: Omit<AttendanceRecord, 'id'> & { id?: string }) => void;
  addVacancy: (v: Omit<JobVacancy, 'id' | 'postedAt' | 'applicantCount'>) => JobVacancy | null;
  updateVacancy: (id: string, updates: Partial<JobVacancy>) => void;
  deleteVacancy: (id: string) => void;
  submitJobApplication: (app: Omit<JobApplication, 'id' | 'submittedAt'>) => void;
  addWorkstation: (ws: Omit<Workstation, 'id'>) => Workstation;
  updateWorkstation: (id: string, updates: Partial<Workstation>) => void;
  deleteWorkstation: (id: string) => void;
  addInventoryProduct: (prod: Omit<InventoryProduct, 'id'>) => InventoryProduct;
  updateInventoryProduct: (id: string, updates: Partial<InventoryProduct>) => void;
  deleteInventoryProduct: (id: string) => void;
  adjustInventoryStock: (
    productId: string,
    type: InventoryMovement['type'],
    quantity: number,
    reasonDe: string,
    reasonEn: string
  ) => void;
  addPayment: (pay: Omit<PaymentTransaction, 'id'>) => PaymentTransaction;
  addExpense: (exp: Omit<ExpenseRecord, 'id'>) => ExpenseRecord;
  deleteExpense: (id: string) => void;
  issueGiftCard: (
    card: Omit<GiftCard, 'id' | 'code' | 'balance' | 'status' | 'issuedAt' | 'expiresAt'>
  ) => GiftCard | null;
  redeemGiftCard: (codeOrId: string, amount: number) => boolean;
  deleteGiftCard: (id: string) => void;
  addMembershipPlan: (plan: Omit<MembershipPlan, 'id'>) => MembershipPlan;
  enrollCustomerMembership: (
    planId: string,
    customerId: string,
    branchId?: string
  ) => CustomerMembership | null;
  useMembershipVisit: (membershipId: string) => void;
  updateMembershipStatus: (membershipId: string, status: MembershipStatus) => void;
  adjustLoyaltyPoints: (
    customerId: string,
    pointsDelta: number,
    reasonDe: string,
    reasonEn: string,
    serviceId?: string,
    appointmentId?: string
  ) => void;
  completeRetailPosSale: (
    items: Array<{ productId: string; quantity: number }>,
    method: PaymentMethod,
    discount: number,
    customerId?: string,
    giftCardCode?: string
  ) => { total: number; pointsEarned: number; receiptRef: string };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<SalonSettings>) => void;
  addBlogPost: (post: Omit<BlogPost, 'id'>) => BlogPost;
  updateBlogPost: (id: string, updates: Partial<BlogPost>) => void;
  deleteBlogPost: (id: string) => void;
  toggleAutomationRule: (id: string) => void;
  triggerAutomationRun: (id: string) => void;
  toggleGoogleCalendarSync: () => void;
  syncGoogleCalendarNow: () => void;
  addAeoFaq: (faq: Omit<AeoFaqItem, 'id'>) => void;
  deleteAeoFaq: (id: string) => void;
  addOffer: (offer: Omit<OfferItem, 'id' | 'usedCount' | 'revenueGenerated' | 'totalDiscountGiven' | 'createdAt'>) => OfferItem;
  updateOffer: (id: string, updates: Partial<OfferItem>) => void;
  deleteOffer: (id: string) => void;
  toggleOfferActive: (id: string) => void;
  validateOfferCode: (
    rawCode: string,
    subtotal: number,
    serviceIds?: string[]
  ) => { valid: true; offer: OfferItem; discountAmount: number } | { valid: false; reasonDe: string; reasonEn: string };
  updateCustomDomain: (domain: string) => void;
  selectedBranchId: string;
  setSelectedBranchId: (branchId: string) => void;
  activePlan: PlanTier;
  maxBranches: number;
  setActivePlan: (plan: PlanTier) => void;
  addBranch: (branch: Omit<SalonBranch, 'id' | 'createdAt'>) => SalonBranch | null;
  updateBranch: (id: string, updates: Partial<SalonBranch>) => void;
  deleteBranch: (id: string) => void;
  resetDemoData: () => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

function loadStoredData(): SalonDataState {
  try {
    const raw = localStorage.getItem(STORAGE_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SalonDataState;
      if (parsed && Array.isArray(parsed.professionals) && Array.isArray(parsed.appointments)) {
        const defaultAvatars: Record<string, string> = {
          'pro-1': SALON_IMAGES.avatarStylist,
          'pro-2': SALON_IMAGES.avatarClara,
          'pro-3': SALON_IMAGES.avatarHannah,
          'pro-4': SALON_IMAGES.avatarSophia,
          'pro-5': SALON_IMAGES.avatarMax,
          'pro-6': SALON_IMAGES.avatarAmelie,
          'pro-7': SALON_IMAGES.avatarMiriam,
          'pro-8': SALON_IMAGES.avatarNina,
        };
        return ensureBranchData({
          ...parsed,
          professionals: parsed.professionals.map((p) =>
            !p.avatar && defaultAvatars[p.id] ? { ...p, avatar: defaultAvatars[p.id] } : p
          ),
          blogPosts: Array.isArray(parsed.blogPosts) ? parsed.blogPosts : INITIAL_BLOG_POSTS,
          automations: Array.isArray(parsed.automations) ? parsed.automations : INITIAL_AUTOMATIONS,
          aeoFaqs: Array.isArray(parsed.aeoFaqs) ? parsed.aeoFaqs : INITIAL_AEO_FAQS,
          offers: Array.isArray(parsed.offers) ? parsed.offers : createInitialOffers(),
          customDomain: parsed.customDomain || INITIAL_CUSTOM_DOMAIN,
          googleCalendarConnected:
            typeof parsed.googleCalendarConnected === 'boolean'
              ? parsed.googleCalendarConnected
              : true,
          googleLastSyncAt: parsed.googleLastSyncAt || new Date(Date.now() - 8 * 60000).toISOString(),
        });
      }
    }
  } catch {
    // ignore storage errors
  }
  return createInitialSalonData();
}

export const SalonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SalonDataState>(loadStoredData);
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'en' || saved === 'de' ? saved : 'de';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      if (raw) return JSON.parse(raw) as AuthUser;
    } catch {
      // ignore
    }
    return null;
  });
  const initialParsed = useMemo(
    () => (typeof window !== 'undefined' ? parseAppPath(window.location.pathname) : { kind: 'salonos' as const }),
    []
  );

  const [activeRoute, setActiveRouteState] = useState<NavRoute>(() => {
    if (initialParsed.kind === 'crm') return initialParsed.route;
    return user?.role === 'professional' ? 'my_dashboard' : 'dashboard';
  });
  const [appSurface, setAppSurfaceState] = useState<'salonos' | 'crm'>(() =>
    initialParsed.kind === 'salonos' ? 'salonos' : 'crm'
  );
  const [publicScreen, setPublicScreenState] = useState<'home' | 'login'>(() =>
    initialParsed.kind === 'login' ? 'login' : 'home'
  );
  const [previewHome, setPreviewHomeState] = useState<boolean>(
    () => initialParsed.kind === 'salon'
  );
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [quickBookingOpen, setQuickBookingOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [bookingDefaults, setBookingDefaults] = useState<Partial<Appointment> | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [selectedBranchId, setSelectedBranchIdState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BRANCH_KEY);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'all';
  });

  const activePlan: PlanTier = data.activePlan || 'professional';
  const maxBranches = getPlanBranchLimit(activePlan);

  const setSelectedBranchId = (branchId: string) => {
    setSelectedBranchIdState(branchId);
    try {
      localStorage.setItem(STORAGE_BRANCH_KEY, branchId);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (selectedBranchId !== 'all' && !data.branches.some((b) => b.id === selectedBranchId)) {
      setSelectedBranchId('all');
    }
  }, [data.branches, selectedBranchId]);

  const t = useMemo(() => getT(language), [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LANG_KEY, language);
    document.documentElement.lang = language;
    const isDe = language === 'de';
    document.title =
      appSurface === 'salonos'
        ? isDe
          ? 'SalonOS — Das KI-Betriebssystem für moderne Salons'
          : 'SalonOS — The AI Operating System for Modern Salons'
        : previewHome || (!user && publicScreen === 'home')
          ? `${data.settings.salonName} — ${isDe ? data.settings.taglineDe : data.settings.taglineEn}`
          : `${data.settings.salonName} · SalonOS CRM`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        isDe
          ? 'SalonOS vereint Salon-Management, Kundenverwaltung, professionelle Website, SEO/AEO und intelligente KI-Agenten in einem integrierten Ökosystem für Salons in Deutschland und Europa.'
          : 'SalonOS combines salon management, client CRM, bespoke website, SEO/AEO, and intelligent AI agents into one ecosystem for salons across Germany and Europe.'
      );
    }
  }, [language, appSurface, previewHome, user, publicScreen, data.settings.salonName, data.settings.taglineDe, data.settings.taglineEn]);

  // Scroll to deep-linked section on initial load
  useEffect(() => {
    if (initialParsed.kind === 'salonos' && initialParsed.section && initialParsed.section !== 'top') {
      window.setTimeout(() => scrollToSectionId(initialParsed.section!, 'auto'), 80);
    } else if (initialParsed.kind === 'salon' && initialParsed.section) {
      window.setTimeout(() => scrollToSectionId(initialParsed.section!, 'auto'), 80);
    }
  }, [initialParsed]);

  // Keep React state in sync with browser Back / Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseAppPath(window.location.pathname);
      if (parsed.kind === 'salonos') {
        setAppSurfaceState('salonos');
        setPreviewHomeState(false);
        setAssistantOpen(false);
        if (parsed.section) {
          window.setTimeout(() => scrollToSectionId(parsed.section!, 'smooth'), 60);
        }
      } else if (parsed.kind === 'salon') {
        setAppSurfaceState('crm');
        setPublicScreenState('home');
        setPreviewHomeState(true);
        setAssistantOpen(false);
        if (parsed.section) {
          window.setTimeout(() => scrollToSectionId(parsed.section!, 'smooth'), 60);
        }
      } else if (parsed.kind === 'login') {
        setAppSurfaceState('crm');
        setPreviewHomeState(false);
        setPublicScreenState('login');
        setAssistantOpen(false);
      } else {
        setAppSurfaceState('crm');
        setPreviewHomeState(false);
        setActiveRouteState(parsed.route);
        setAssistantOpen(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_THEME_KEY, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const setActiveRoute = (route: NavRoute) => {
    setActiveRouteState(route);
    setAppSurfaceState('crm');
    setPreviewHomeState(false);
    pushAppUrl(buildCrmPath(route));
  };

  const setAppSurface = (surface: 'salonos' | 'crm') => {
    setAppSurfaceState(surface);
    if (surface === 'salonos') {
      setPreviewHomeState(false);
      setAssistantOpen(false);
      pushAppUrl(buildMarketingPath('top'));
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (previewHome || (!user && publicScreen === 'home')) {
      pushAppUrl(buildSalonPath());
    } else if (!user) {
      pushAppUrl('/login');
    } else {
      pushAppUrl(buildCrmPath(activeRoute));
    }
  };

  const setPublicScreen = (screen: 'home' | 'login') => {
    setPublicScreenState(screen);
    setAppSurfaceState('crm');
    setPreviewHomeState(false);
    pushAppUrl(screen === 'login' ? '/login' : buildSalonPath());
  };

  const setPreviewHome = (open: boolean) => {
    setPreviewHomeState(open);
    if (open) {
      setAppSurfaceState('crm');
      pushAppUrl(buildSalonPath());
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (user) {
      pushAppUrl(buildCrmPath(activeRoute));
    } else {
      pushAppUrl(publicScreen === 'login' ? '/login' : buildSalonPath());
    }
  };

  const showToast = (message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const login = (authUser: AuthUser, remember = true) => {
    const targetRoute: NavRoute = authUser.role === 'professional' ? 'my_dashboard' : 'dashboard';
    setUser(authUser);
    setActiveRouteState(targetRoute);
    setAppSurfaceState('crm');
    setPreviewHomeState(false);
    setAssistantOpen(false);
    pushAppUrl(buildCrmPath(targetRoute));
    if (remember) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(authUser));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  };

  const enterCrmDemo = (route?: NavRoute) => {
    const targetUser = user || DEMO_USERS[0];
    if (!user) {
      setUser(targetUser);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(targetUser));
    }
    const targetRoute: NavRoute =
      route || (targetUser.role === 'professional' ? 'my_dashboard' : 'dashboard');
    setActiveRouteState(targetRoute);
    setPreviewHomeState(false);
    setAppSurfaceState('crm');
    setAssistantOpen(false);
    pushAppUrl(buildCrmPath(targetRoute));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const logout = () => {
    setUser(null);
    setPreviewHomeState(false);
    setPublicScreenState('login');
    setAssistantOpen(false);
    pushAppUrl('/login');
    localStorage.removeItem(STORAGE_USER_KEY);
  };

  const pushNotification = (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    setData((prev) => ({
      ...prev,
      notifications: [
        {
          ...notif,
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications.slice(0, 29),
      ],
    }));
  };

  const openNewBookingWithDefaults = (defaults?: Partial<Appointment>) => {
    setEditingAppointment(null);
    setBookingDefaults(defaults || null);
    setQuickBookingOpen(true);
  };

  const checkConflict = (
    date: string,
    startTime: string,
    durationMin: number,
    professionalId: string,
    workstationId: string,
    excludeId?: string
  ) => {
    let proConflict = false;
    let seatConflict = false;
    for (const a of data.appointments) {
      if (a.id === excludeId) continue;
      if (a.date !== date) continue;
      if (a.status === 'cancelled' || a.status === 'no_show') continue;
      if (!hasTimeOverlap(a.startTime, a.durationMin, startTime, durationMin)) continue;
      if (a.professionalId === professionalId) proConflict = true;
      if (a.workstationId === workstationId) seatConflict = true;
    }
    return { proConflict, seatConflict };
  };

  const addAppointment = (apt: Omit<Appointment, 'id' | 'createdAt'>): Appointment | null => {
    const conflicts = checkConflict(
      apt.date,
      apt.startTime,
      apt.durationMin,
      apt.professionalId,
      apt.workstationId
    );
    if (conflicts.proConflict || conflicts.seatConflict) {
      showToast(t.booking.overlapBlocked, 'warning');
      return null;
    }
    const pro = data.professionals.find((p) => p.id === apt.professionalId);
    const resolvedBranchId =
      apt.branchId ||
      pro?.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: Appointment = {
      ...apt,
      branchId: resolvedBranchId,
      id: `apt-${Date.now()}`,
      createdAt: getTodayISO(),
    };
    const customer = data.customers.find((c) => c.id === apt.customerId);
    setData((prev) => {
      const nextPayments = [...prev.payments];
      if (created.paymentStatus === 'paid') {
        const srv = prev.services.find((s) => s.id === created.serviceIds[0]);
        nextPayments.unshift({
          id: `pay-${Date.now()}`,
          appointmentId: created.id,
          customerId: created.customerId,
          descriptionDe: `${srv?.nameDe || 'Termin'} · ${customer?.name || ''}`,
          descriptionEn: `${srv?.nameEn || 'Appointment'} · ${customer?.name || ''}`,
          amount: Math.max(0, created.price - created.discount),
          discount: created.discount,
          type: 'payment',
          method: (created.paymentMethod || 'card') as PaymentMethod,
          date: created.date,
          time: created.startTime,
          professionalId: created.professionalId,
          branchId: created.branchId,
        });
      }
      const appliedCode = created.promoCode?.trim().toUpperCase();
      const nextOffers = appliedCode
        ? prev.offers.map((o) =>
            o.code.toUpperCase() === appliedCode
              ? {
                  ...o,
                  usedCount: o.usedCount + 1,
                  revenueGenerated: o.revenueGenerated + Math.max(0, created.price - created.discount),
                  totalDiscountGiven: o.totalDiscountGiven + created.discount,
                }
              : o
          )
        : prev.offers;
      return {
        ...prev,
        appointments: [created, ...prev.appointments],
        payments: nextPayments,
        offers: nextOffers,
        notifications: [
          {
            id: `notif-${Date.now()}`,
            type: 'booking',
            titleDe: 'Neuer Termin angelegt',
            titleEn: 'New Appointment Created',
            messageDe: `${customer?.name || ''} bei ${pro?.name || ''} am ${created.date} um ${created.startTime}.`,
            messageEn: `${customer?.name || ''} with ${pro?.name || ''} on ${created.date} at ${created.startTime}.`,
            timestamp: new Date().toISOString(),
            read: false,
            linkRoute: 'calendar',
          },
          ...prev.notifications.slice(0, 29),
        ],
      };
    });
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>, allowOverlap = false): boolean => {
    const existing = data.appointments.find((a) => a.id === id);
    if (!existing) return false;
    const merged = { ...existing, ...updates };
    if (
      !allowOverlap &&
      merged.status !== 'cancelled' &&
      merged.status !== 'no_show' &&
      (updates.date || updates.startTime || updates.durationMin || updates.professionalId || updates.workstationId)
    ) {
      const conflicts = checkConflict(
        merged.date,
        merged.startTime,
        merged.durationMin,
        merged.professionalId,
        merged.workstationId,
        id
      );
      if (conflicts.proConflict || conflicts.seatConflict) {
        showToast(t.booking.overlapBlocked, 'warning');
        return false;
      }
    }

    setData((prev) => {
      const nextPayments = [...prev.payments];
      const becamePaid = existing.paymentStatus !== 'paid' && merged.paymentStatus === 'paid';
      const alreadyHasPayment = nextPayments.some((p) => p.appointmentId === id && p.type === 'payment');
      if (becamePaid && !alreadyHasPayment) {
        const customer = prev.customers.find((c) => c.id === merged.customerId);
        const srv = prev.services.find((s) => s.id === merged.serviceIds[0]);
        nextPayments.unshift({
          id: `pay-${Date.now()}`,
          appointmentId: merged.id,
          customerId: merged.customerId,
          descriptionDe: `${srv?.nameDe || 'Termin'} · ${customer?.name || ''}`,
          descriptionEn: `${srv?.nameEn || 'Appointment'} · ${customer?.name || ''}`,
          amount: Math.max(0, merged.price - merged.discount),
          discount: merged.discount,
          type: 'payment',
          method: (merged.paymentMethod || 'card') as PaymentMethod,
          date: merged.date,
          time: merged.startTime,
          professionalId: merged.professionalId,
          branchId: merged.branchId || getMainBranchId(prev.branches),
        });
      }
      return {
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === id ? merged : a)),
        payments: nextPayments,
      };
    });
    return true;
  };

  const updateAppointmentStatus = (id: string, status: BookingStatus) => {
    const apt = data.appointments.find((a) => a.id === id);
    if (!apt) return;
    const updates: Partial<Appointment> = { status };
    if (status === 'completed' && apt.paymentStatus === 'pending') {
      updates.paymentStatus = 'paid';
      updates.paymentMethod = apt.paymentMethod || 'card';
    }
    updateAppointment(id, updates, true);
    showToast(t.booking.statusUpdated, 'success');
    if (status === 'cancelled') {
      const cust = data.customers.find((c) => c.id === apt.customerId);
      pushNotification({
        type: 'cancel',
        titleDe: 'Termin storniert',
        titleEn: 'Appointment Cancelled',
        messageDe: `${cust?.name || ''} (${apt.date}, ${apt.startTime}) wurde storniert.`,
        messageEn: `${cust?.name || ''} (${apt.date}, ${apt.startTime}) was cancelled.`,
        linkRoute: 'bookings',
      });
    }
  };

  const deleteAppointment = (id: string) => {
    setData((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const addCustomer = (cust: Omit<Customer, 'id' | 'createdAt' | 'avatarColor'>): Customer => {
    const created: Customer = {
      ...cust,
      id: `cust-${Date.now()}`,
      createdAt: getTodayISO(),
      avatarColor: AVATAR_PALETTES[data.customers.length % AVATAR_PALETTES.length],
    };
    setData((prev) => ({
      ...prev,
      customers: [created, ...prev.customers],
    }));
    pushNotification({
      type: 'customer',
      titleDe: 'Neue Kundin angelegt',
      titleEn: 'New Customer Added',
      messageDe: `${created.name} wurde erfolgreich gespeichert.`,
      messageEn: `${created.name} has been added to your directory.`,
      linkRoute: 'customers',
    });
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteCustomer = (id: string) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const addService = (srv: Omit<ServiceItem, 'id'>): ServiceItem => {
    const created: ServiceItem = { ...srv, id: `srv-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      services: [created, ...prev.services],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateService = (id: string, updates: Partial<ServiceItem>) => {
    setData((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteService = (id: string) => {
    setData((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const addProfessional = (pro: Omit<Professional, 'id'>): Professional => {
    const resolvedBranchId =
      pro.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: Professional = {
      ...pro,
      id: `pro-${Date.now()}`,
      branchId: resolvedBranchId,
    };
    setData((prev) => ({
      ...prev,
      professionals: [...prev.professionals, created],
    }));
    showToast(
      language === 'de'
        ? `${created.name} wurde zum Team hinzugefügt`
        : `${created.name} added to team`,
      'success'
    );
    return created;
  };

  const updateProfessional = (id: string, updates: Partial<Professional>) => {
    setData((prev) => ({
      ...prev,
      professionals: prev.professionals.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteProfessional = (id: string) => {
    setData((prev) => ({
      ...prev,
      professionals: prev.professionals.filter((p) => p.id !== id),
      workstations: prev.workstations.map((w) =>
        w.assignedProfessionalId === id ? { ...w, assignedProfessionalId: undefined } : w
      ),
      attendance: prev.attendance.filter((a) => a.professionalId !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const setProfessionalStatus = (id: string, status: ProAvailabilityStatus) => {
    updateProfessional(id, { status });
  };

  const clockInProfessional = (proId: string, timeOverride?: string) => {
    const today = getTodayISO();
    const nowTime = timeOverride || getNowHHMM();
    const pro = data.professionals.find((p) => p.id === proId);
    if (!pro) return;
    const dow = new Date().getDay();
    const dayNum = dow === 0 ? 7 : dow;
    const shift = pro.workingHours.find((w) => w.day === dayNum);
    const shiftStart = shift?.active ? parseTimeToMinutes(shift.start) : null;
    const inMin = parseTimeToMinutes(nowTime);
    const isLate = shiftStart !== null && inMin !== null && inMin - shiftStart > 10;

    setData((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (r) => r.professionalId === proId && r.date === today
      );
      const nextAtt = [...prev.attendance];
      if (existingIdx >= 0) {
        nextAtt[existingIdx] = {
          ...nextAtt[existingIdx],
          clockIn: nowTime,
          clockOut: undefined,
          status: isLate ? 'late' : 'present',
        };
      } else {
        nextAtt.unshift({
          id: `att-${today}-${proId}`,
          professionalId: proId,
          branchId: pro.branchId || getMainBranchId(prev.branches),
          date: today,
          clockIn: nowTime,
          breaks: [],
          status: isLate ? 'late' : 'present',
        });
      }
      return {
        ...prev,
        attendance: nextAtt,
        professionals: prev.professionals.map((p) =>
          p.id === proId ? { ...p, status: 'available' } : p
        ),
      };
    });
    showToast(
      language === 'de'
        ? `${pro.name} eingestempelt (${nowTime})`
        : `${pro.name} clocked in (${nowTime})`,
      isLate ? 'warning' : 'success'
    );
  };

  const clockOutProfessional = (proId: string, timeOverride?: string) => {
    const today = getTodayISO();
    const nowTime = timeOverride || getNowHHMM();
    const pro = data.professionals.find((p) => p.id === proId);
    if (!pro) return;
    setData((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (r) => r.professionalId === proId && r.date === today
      );
      const nextAtt = [...prev.attendance];
      if (existingIdx >= 0) {
        const rec = nextAtt[existingIdx];
        const closedBreaks = rec.breaks.map((b) => (b.end ? b : { ...b, end: nowTime }));
        nextAtt[existingIdx] = {
          ...rec,
          clockOut: nowTime,
          breaks: closedBreaks,
          status: 'checked_out',
        };
      } else {
        nextAtt.unshift({
          id: `att-${today}-${proId}`,
          professionalId: proId,
          branchId: pro.branchId || getMainBranchId(prev.branches),
          date: today,
          clockIn: '09:00',
          clockOut: nowTime,
          breaks: [],
          status: 'checked_out',
        });
      }
      return {
        ...prev,
        attendance: nextAtt,
        professionals: prev.professionals.map((p) =>
          p.id === proId ? { ...p, status: 'off_duty' } : p
        ),
      };
    });
    showToast(
      language === 'de'
        ? `${pro.name} ausgestempelt (${nowTime})`
        : `${pro.name} clocked out (${nowTime})`,
      'info'
    );
  };

  const startBreakProfessional = (proId: string, timeOverride?: string) => {
    const today = getTodayISO();
    const nowTime = timeOverride || getNowHHMM();
    const pro = data.professionals.find((p) => p.id === proId);
    if (!pro) return;
    setData((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (r) => r.professionalId === proId && r.date === today
      );
      const nextAtt = [...prev.attendance];
      const newBreak = { id: `br-${Date.now()}`, start: nowTime, note: 'Break' };
      if (existingIdx >= 0) {
        const rec = nextAtt[existingIdx];
        const hasOpen = rec.breaks.some((b) => !b.end);
        nextAtt[existingIdx] = {
          ...rec,
          clockIn: rec.clockIn || nowTime,
          breaks: hasOpen ? rec.breaks : [...rec.breaks, newBreak],
          status: 'on_break',
        };
      } else {
        nextAtt.unshift({
          id: `att-${today}-${proId}`,
          professionalId: proId,
          branchId: pro.branchId || getMainBranchId(prev.branches),
          date: today,
          clockIn: nowTime,
          breaks: [newBreak],
          status: 'on_break',
        });
      }
      return {
        ...prev,
        attendance: nextAtt,
        professionals: prev.professionals.map((p) =>
          p.id === proId ? { ...p, status: 'on_break' } : p
        ),
      };
    });
    showToast(
      language === 'de'
        ? `${pro.name} in Pause (${nowTime})`
        : `${pro.name} started break (${nowTime})`,
      'info'
    );
  };

  const endBreakProfessional = (proId: string, timeOverride?: string) => {
    const today = getTodayISO();
    const nowTime = timeOverride || getNowHHMM();
    const pro = data.professionals.find((p) => p.id === proId);
    if (!pro) return;
    setData((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (r) => r.professionalId === proId && r.date === today
      );
      if (existingIdx < 0) return prev;
      const nextAtt = [...prev.attendance];
      const rec = nextAtt[existingIdx];
      nextAtt[existingIdx] = {
        ...rec,
        breaks: rec.breaks.map((b) => (b.end ? b : { ...b, end: nowTime })),
        status: rec.clockOut ? 'checked_out' : 'present',
      };
      return {
        ...prev,
        attendance: nextAtt,
        professionals: prev.professionals.map((p) =>
          p.id === proId ? { ...p, status: 'available' } : p
        ),
      };
    });
    showToast(
      language === 'de'
        ? `Pause beendet für ${pro.name} (${nowTime})`
        : `${pro.name} resumed work (${nowTime})`,
      'success'
    );
  };

  const upsertAttendanceRecord = (record: Omit<AttendanceRecord, 'id'> & { id?: string }) => {
    setData((prev) => {
      const idx = prev.attendance.findIndex(
        (r) =>
          (record.id && r.id === record.id) ||
          (r.professionalId === record.professionalId && r.date === record.date)
      );
      const nextAtt = [...prev.attendance];
      if (idx >= 0) {
        nextAtt[idx] = { ...nextAtt[idx], ...record, id: nextAtt[idx].id };
      } else {
        const pro = prev.professionals.find((p) => p.id === record.professionalId);
        nextAtt.unshift({
          ...record,
          id: `att-${record.date}-${record.professionalId}`,
          branchId: record.branchId || pro?.branchId || getMainBranchId(prev.branches),
        });
      }
      return { ...prev, attendance: nextAtt };
    });
    showToast(t.common.updatedSuccess, 'success');
  };

  const addVacancy = (
    v: Omit<JobVacancy, 'id' | 'postedAt' | 'applicantCount'>
  ): JobVacancy | null => {
    if (data.activePlan !== 'professional') {
      showToast(
        language === 'de'
          ? 'Stellenanzeigen sind im Professional-Paket enthalten.'
          : 'Jobs & Vacancies is included in the Professional package.',
        'warning'
      );
      return null;
    }
    const resolvedBranchId =
      v.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: JobVacancy = {
      ...v,
      branchId: resolvedBranchId,
      id: `job-${Date.now()}`,
      postedAt: getTodayISO(),
      applicantCount: 0,
    };
    setData((prev) => ({
      ...prev,
      vacancies: [created, ...(prev.vacancies || [])],
    }));
    showToast(
      language === 'de'
        ? `Stelle „${created.titleDe}“ veröffentlicht`
        : `Vacancy “${created.titleEn}” created`,
      'success'
    );
    return created;
  };

  const updateVacancy = (id: string, updates: Partial<JobVacancy>) => {
    setData((prev) => ({
      ...prev,
      vacancies: (prev.vacancies || []).map((v) => (v.id === id ? { ...v, ...updates } : v)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteVacancy = (id: string) => {
    setData((prev) => ({
      ...prev,
      vacancies: (prev.vacancies || []).filter((v) => v.id !== id),
      jobApplications: (prev.jobApplications || []).filter((a) => a.jobId !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const submitJobApplication = (app: Omit<JobApplication, 'id' | 'submittedAt'>) => {
    const created: JobApplication = {
      ...app,
      id: `app-${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      jobApplications: [created, ...(prev.jobApplications || [])],
      vacancies: (prev.vacancies || []).map((v) =>
        v.id === app.jobId ? { ...v, applicantCount: (v.applicantCount || 0) + 1 } : v
      ),
    }));
    showToast(
      language === 'de'
        ? 'Vielen Dank! Ihre Bewerbung wurde erfolgreich übermittelt.'
        : 'Thank you! Your application has been received.',
      'success'
    );
  };

  const addWorkstation = (ws: Omit<Workstation, 'id'>): Workstation => {
    const resolvedBranchId =
      ws.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: Workstation = { ...ws, branchId: resolvedBranchId, id: `ws-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      workstations: [...prev.workstations, created],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateWorkstation = (id: string, updates: Partial<Workstation>) => {
    setData((prev) => ({
      ...prev,
      workstations: prev.workstations.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteWorkstation = (id: string) => {
    setData((prev) => {
      const remaining = prev.workstations.filter((w) => w.id !== id);
      const fallbackId = remaining[0]?.id || '';
      return {
        ...prev,
        workstations: remaining,
        professionals: prev.professionals.map((p) =>
          p.assignedWorkstationId === id ? { ...p, assignedWorkstationId: fallbackId } : p
        ),
      };
    });
    showToast(t.common.deletedSuccess, 'info');
  };

  const addInventoryProduct = (prod: Omit<InventoryProduct, 'id'>): InventoryProduct => {
    const created: InventoryProduct = { ...prod, id: `inv-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      inventory: [created, ...prev.inventory],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateInventoryProduct = (id: string, updates: Partial<InventoryProduct>) => {
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteInventoryProduct = (id: string) => {
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((p) => p.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const adjustInventoryStock = (
    productId: string,
    type: InventoryMovement['type'],
    quantity: number,
    reasonDe: string,
    reasonEn: string
  ) => {
    setData((prev) => {
      const target = prev.inventory.find((p) => p.id === productId);
      if (!target) return prev;
      const newStock =
        type === 'in'
          ? target.stock + Math.abs(quantity)
          : type === 'out'
          ? Math.max(0, target.stock - Math.abs(quantity))
          : Math.max(0, quantity);
      const movement: InventoryMovement = {
        id: `mov-${Date.now()}`,
        productId,
        type,
        quantity,
        reasonDe,
        reasonEn,
        date: getTodayISO(),
        actorName: user?.name || DEMO_USERS[0].name,
      };
      const nextNotifications = [...prev.notifications];
      if (newStock <= target.minStock) {
        nextNotifications.unshift({
          id: `notif-${Date.now()}`,
          type: 'inventory',
          titleDe: newStock === 0 ? 'Artikel ausverkauft' : 'Niedriger Bestand',
          titleEn: newStock === 0 ? 'Out of Stock Alert' : 'Low Stock Alert',
          messageDe: `${target.nameDe}: noch ${newStock} ${target.unit}.`,
          messageEn: `${target.nameEn}: ${newStock} remaining.`,
          timestamp: new Date().toISOString(),
          read: false,
          linkRoute: 'inventory',
        });
      }
      return {
        ...prev,
        inventory: prev.inventory.map((p) => (p.id === productId ? { ...p, stock: newStock } : p)),
        inventoryMovements: [movement, ...prev.inventoryMovements],
        notifications: nextNotifications.slice(0, 30),
      };
    });
    showToast(t.common.updatedSuccess, 'success');
  };

  const addPayment = (pay: Omit<PaymentTransaction, 'id'>): PaymentTransaction => {
    const resolvedBranchId =
      pay.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: PaymentTransaction = { ...pay, branchId: resolvedBranchId, id: `pay-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      payments: [created, ...prev.payments],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const addExpense = (exp: Omit<ExpenseRecord, 'id'>): ExpenseRecord => {
    const resolvedBranchId =
      exp.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: ExpenseRecord = { ...exp, branchId: resolvedBranchId, id: `exp-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      expenses: [created, ...prev.expenses],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const deleteExpense = (id: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const issueGiftCard = (
    card: Omit<GiftCard, 'id' | 'code' | 'balance' | 'status' | 'issuedAt' | 'expiresAt'>
  ): GiftCard | null => {
    if (data.activePlan !== 'professional') {
      showToast(
        language === 'de'
          ? 'Gutscheine, Mitgliedschaften & Retail POS sind im Professional-Paket enthalten.'
          : 'Gift Cards, Memberships & Retail POS are included in the Professional package.',
        'warning'
      );
      return null;
    }
    const today = getTodayISO();
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const expiresAt = nextYear.toISOString().slice(0, 10);
    const randomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
    const resolvedBranchId =
      card.branchId ||
      (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));
    const created: GiftCard = {
      ...card,
      id: `gc-${Date.now()}`,
      code: `GC-2026-${randomCode}`,
      branchId: resolvedBranchId,
      balance: Math.max(0, card.initialValue),
      status: 'active',
      issuedAt: today,
      expiresAt,
    };
    const payment: PaymentTransaction = {
      id: `pay-gc-${Date.now()}`,
      branchId: resolvedBranchId,
      descriptionDe: `Digitaler Gutschein ${created.code} (${created.recipientName})`,
      descriptionEn: `Digital Gift Card ${created.code} (${created.recipientName})`,
      amount: created.initialValue,
      discount: 0,
      type: 'payment',
      method: 'card',
      date: today,
      time: getNowHHMM(),
    };
    setData((prev) => ({
      ...prev,
      giftCards: [created, ...(prev.giftCards || [])],
      payments: [payment, ...prev.payments],
    }));
    showToast(
      language === 'de'
        ? `Gutschein ${created.code} ausgestellt`
        : `Gift card ${created.code} issued`,
      'success'
    );
    return created;
  };

  const redeemGiftCard = (codeOrId: string, amount: number): boolean => {
    const key = codeOrId.trim().toUpperCase();
    const target = (data.giftCards || []).find(
      (g) => g.id === codeOrId || g.code.toUpperCase() === key
    );
    if (!target) {
      showToast(
        language === 'de' ? 'Gutschein nicht gefunden.' : 'Gift card not found.',
        'error'
      );
      return false;
    }
    if (target.status !== 'active' || target.balance <= 0) {
      showToast(
        language === 'de'
          ? 'Dieser Gutschein hat kein Guthaben mehr.'
          : 'This gift card has no remaining balance.',
        'warning'
      );
      return false;
    }
    const deduct = Math.min(target.balance, Math.max(0, amount));
    if (deduct <= 0) return false;
    const nextBalance = Math.round((target.balance - deduct) * 100) / 100;
    setData((prev) => ({
      ...prev,
      giftCards: (prev.giftCards || []).map((g) =>
        g.id === target.id
          ? {
              ...g,
              balance: nextBalance,
              status: nextBalance <= 0 ? 'redeemed' : 'active',
            }
          : g
      ),
    }));
    showToast(
      language === 'de'
        ? `€${deduct.toFixed(2)} vom Gutschein ${target.code} eingelöst`
        : `€${deduct.toFixed(2)} redeemed from gift card ${target.code}`,
      'success'
    );
    return true;
  };

  const deleteGiftCard = (id: string) => {
    setData((prev) => ({
      ...prev,
      giftCards: (prev.giftCards || []).filter((g) => g.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const addMembershipPlan = (plan: Omit<MembershipPlan, 'id'>): MembershipPlan => {
    const created: MembershipPlan = {
      ...plan,
      id: `mp-${Date.now()}`,
    };
    setData((prev) => ({
      ...prev,
      membershipPlans: [...(prev.membershipPlans || []), created],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const enrollCustomerMembership = (
    planId: string,
    customerId: string,
    branchId?: string
  ): CustomerMembership | null => {
    if (data.activePlan !== 'professional') {
      showToast(
        language === 'de'
          ? 'Mitgliedschaften sind im Professional-Paket enthalten.'
          : 'Memberships are included in the Professional package.',
        'warning'
      );
      return null;
    }
    const plan = (data.membershipPlans || []).find((p) => p.id === planId);
    const customer = data.customers.find((c) => c.id === customerId);
    if (!plan || !customer) return null;

    const today = getTodayISO();
    const nextBilling = new Date();
    nextBilling.setMonth(nextBilling.getMonth() + 1);
    const resolvedBranchId =
      branchId || (selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches));

    const created: CustomerMembership = {
      id: `cm-${Date.now()}`,
      planId,
      customerId,
      branchId: resolvedBranchId,
      status: 'active',
      startedAt: today,
      nextBillingDate: nextBilling.toISOString().slice(0, 10),
      usedVisitsThisMonth: 0,
    };
    const payment: PaymentTransaction = {
      id: `pay-mp-${Date.now()}`,
      branchId: resolvedBranchId,
      customerId,
      descriptionDe: `Mitgliedschaft: ${plan.nameDe} (${customer.name})`,
      descriptionEn: `Membership: ${plan.nameEn} (${customer.name})`,
      amount: plan.priceMonthly,
      discount: 0,
      type: 'payment',
      method: 'bank_transfer',
      date: today,
      time: getNowHHMM(),
    };
    setData((prev) => ({
      ...prev,
      customerMemberships: [created, ...(prev.customerMemberships || [])],
      payments: [payment, ...prev.payments],
    }));
    showToast(
      language === 'de'
        ? `${customer.name} für ${plan.nameDe} angemeldet`
        : `${customer.name} enrolled in ${plan.nameEn}`,
      'success'
    );
    return created;
  };

  const useMembershipVisit = (membershipId: string) => {
    setData((prev) => {
      const target = (prev.customerMemberships || []).find((m) => m.id === membershipId);
      if (!target) return prev;
      const plan = (prev.membershipPlans || []).find((p) => p.id === target.planId);
      const maxVisits = plan?.includedVisits ?? 99;
      if (target.usedVisitsThisMonth >= maxVisits) return prev;
      return {
        ...prev,
        customerMemberships: (prev.customerMemberships || []).map((m) =>
          m.id === membershipId ? { ...m, usedVisitsThisMonth: m.usedVisitsThisMonth + 1 } : m
        ),
      };
    });
    showToast(
      language === 'de' ? 'Mitgliedschafts-Besuch verbucht' : 'Membership visit logged',
      'success'
    );
  };

  const updateMembershipStatus = (membershipId: string, status: MembershipStatus) => {
    setData((prev) => ({
      ...prev,
      customerMemberships: (prev.customerMemberships || []).map((m) =>
        m.id === membershipId ? { ...m, status } : m
      ),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const adjustLoyaltyPoints = (
    customerId: string,
    pointsDelta: number,
    reasonDe: string,
    reasonEn: string,
    serviceId?: string,
    appointmentId?: string
  ) => {
    if (pointsDelta === 0) return;
    const tx: LoyaltyTransaction = {
      id: `loy-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customerId,
      points: Math.round(pointsDelta),
      reasonDe,
      reasonEn,
      serviceId,
      appointmentId,
      date: getTodayISO(),
    };
    setData((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              loyaltyPoints: Math.max(0, Math.round((c.loyaltyPoints || 0) + pointsDelta)),
            }
          : c
      ),
      loyaltyTransactions: [tx, ...(prev.loyaltyTransactions || [])],
    }));
    showToast(
      pointsDelta > 0
        ? language === 'de'
          ? `+${Math.round(pointsDelta)} Treuepunkte gutgeschrieben`
          : `+${Math.round(pointsDelta)} loyalty points added`
        : language === 'de'
        ? `${Math.abs(Math.round(pointsDelta))} Treuepunkte eingelöst`
        : `${Math.abs(Math.round(pointsDelta))} loyalty points redeemed`,
      'success'
    );
  };

  const completeRetailPosSale = (
    items: Array<{ productId: string; quantity: number }>,
    method: PaymentMethod,
    discount: number,
    customerId?: string,
    giftCardCode?: string
  ): { total: number; pointsEarned: number; receiptRef: string } => {
    const today = getTodayISO();
    const nowTime = getNowHHMM();
    const resolvedBranchId =
      selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches);
    const receiptRef = `POS-${Date.now().toString().slice(-5)}`;

    let subtotal = 0;
    const itemSummariesDe: string[] = [];
    const itemSummariesEn: string[] = [];
    const newMovements: InventoryMovement[] = [];

    items.forEach(({ productId, quantity }) => {
      const prod = data.inventory.find((p) => p.id === productId);
      if (!prod || quantity <= 0) return;
      subtotal += prod.sellingPrice * quantity;
      itemSummariesDe.push(`${quantity}× ${prod.nameDe}`);
      itemSummariesEn.push(`${quantity}× ${prod.nameEn}`);
      newMovements.push({
        id: `mov-pos-${Date.now()}-${productId}`,
        productId,
        type: 'out',
        quantity,
        reasonDe: `Retail-POS Verkauf (${receiptRef})`,
        reasonEn: `Retail POS sale (${receiptRef})`,
        date: today,
        actorName: user?.name || DEMO_USERS[0].name,
      });
    });

    const safeDiscount = Math.min(subtotal, Math.max(0, discount));
    let remainingDue = Math.max(0, Math.round((subtotal - safeDiscount) * 100) / 100);
    let giftCardApplied = 0;
    let matchedGiftCardId: string | null = null;

    if (giftCardCode && giftCardCode.trim()) {
      const norm = giftCardCode.trim().toUpperCase();
      const gc = (data.giftCards || []).find(
        (g) => g.code.toUpperCase() === norm && g.status === 'active' && g.balance > 0
      );
      if (gc) {
        giftCardApplied = Math.min(gc.balance, remainingDue);
        remainingDue = Math.round((remainingDue - giftCardApplied) * 100) / 100;
        matchedGiftCardId = gc.id;
      }
    }

    const total = Math.max(0, Math.round((subtotal - safeDiscount) * 100) / 100);
    const pointsEarned = customerId ? Math.floor(total) : 0;

    const payment: PaymentTransaction = {
      id: `pay-pos-${Date.now()}`,
      branchId: resolvedBranchId,
      customerId: customerId || undefined,
      descriptionDe: `Retail POS (${receiptRef}): ${itemSummariesDe.join(', ')}${
        giftCardApplied > 0 ? ` · Gutschein −€${giftCardApplied.toFixed(2)}` : ''
      }`,
      descriptionEn: `Retail POS (${receiptRef}): ${itemSummariesEn.join(', ')}${
        giftCardApplied > 0 ? ` · Gift Card −€${giftCardApplied.toFixed(2)}` : ''
      }`,
      amount: total,
      discount: safeDiscount,
      type: 'payment',
      method,
      date: today,
      time: nowTime,
    };

    const qtyMap = new Map(items.map((i) => [i.productId, i.quantity]));

    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.map((p) => {
        const sold = qtyMap.get(p.id) || 0;
        return sold > 0 ? { ...p, stock: Math.max(0, p.stock - sold) } : p;
      }),
      inventoryMovements: [...newMovements, ...prev.inventoryMovements],
      payments: [payment, ...prev.payments],
      giftCards: matchedGiftCardId
        ? (prev.giftCards || []).map((g) => {
            if (g.id !== matchedGiftCardId) return g;
            const nextBal = Math.max(0, Math.round((g.balance - giftCardApplied) * 100) / 100);
            return { ...g, balance: nextBal, status: nextBal <= 0 ? 'redeemed' : 'active' };
          })
        : prev.giftCards || [],
      customers:
        customerId && pointsEarned > 0
          ? prev.customers.map((c) =>
              c.id === customerId
                ? { ...c, loyaltyPoints: (c.loyaltyPoints || 0) + pointsEarned }
                : c
            )
          : prev.customers,
      loyaltyTransactions:
        customerId && pointsEarned > 0
          ? [
              {
                id: `loy-pos-${Date.now()}`,
                customerId,
                points: pointsEarned,
                reasonDe: `Retail-POS Einkauf (${receiptRef})`,
                reasonEn: `Retail POS purchase (${receiptRef})`,
                date: today,
              },
              ...(prev.loyaltyTransactions || []),
            ]
          : prev.loyaltyTransactions || [],
    }));

    showToast(
      language === 'de'
        ? `Verkauf ${receiptRef} abgeschlossen (€${total.toFixed(2)})${
            pointsEarned > 0 ? ` · +${pointsEarned} Punkte` : ''
          }`
        : `Sale ${receiptRef} completed (€${total.toFixed(2)})${
            pointsEarned > 0 ? ` · +${pointsEarned} pts` : ''
          }`,
      'success'
    );
    return { total, pointsEarned, receiptRef };
  };

  const markNotificationRead = (id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateSettings = (updates: Partial<SalonSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const addBlogPost = (post: Omit<BlogPost, 'id'>): BlogPost => {
    const created: BlogPost = { ...post, id: `blog-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      blogPosts: [created, ...prev.blogPosts],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateBlogPost = (id: string, updates: Partial<BlogPost>) => {
    setData((prev) => ({
      ...prev,
      blogPosts: prev.blogPosts.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteBlogPost = (id: string) => {
    setData((prev) => ({
      ...prev,
      blogPosts: prev.blogPosts.filter((b) => b.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const toggleAutomationRule = (id: string) => {
    setData((prev) => ({
      ...prev,
      automations: prev.automations.map((rule) =>
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
      ),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const triggerAutomationRun = (id: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      automations: prev.automations.map((rule) =>
        rule.id === id
          ? { ...rule, enabled: true, sentCount: rule.sentCount + 1, lastRunAt: now }
          : rule
      ),
    }));
    showToast(
      language === 'de' ? 'Workflow erfolgreich ausgeführt' : 'Automation workflow triggered',
      'success'
    );
  };

  const toggleGoogleCalendarSync = () => {
    setData((prev) => ({
      ...prev,
      googleCalendarConnected: !prev.googleCalendarConnected,
      googleLastSyncAt: !prev.googleCalendarConnected ? new Date().toISOString() : prev.googleLastSyncAt,
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const syncGoogleCalendarNow = () => {
    setData((prev) => ({
      ...prev,
      googleCalendarConnected: true,
      googleLastSyncAt: new Date().toISOString(),
    }));
    showToast(
      language === 'de'
        ? 'Google Kalender erfolgreich synchronisiert'
        : 'Google Calendar synced successfully',
      'success'
    );
  };

  const addAeoFaq = (faq: Omit<AeoFaqItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      aeoFaqs: [{ ...faq, id: `aeo-${Date.now()}` }, ...prev.aeoFaqs],
    }));
    showToast(t.common.createdSuccess, 'success');
  };

  const deleteAeoFaq = (id: string) => {
    setData((prev) => ({
      ...prev,
      aeoFaqs: prev.aeoFaqs.filter((f) => f.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const addOffer = (
    offer: Omit<OfferItem, 'id' | 'usedCount' | 'revenueGenerated' | 'totalDiscountGiven' | 'createdAt'>
  ): OfferItem => {
    const created: OfferItem = {
      ...offer,
      id: `offer-${Date.now()}`,
      code: offer.code.trim().toUpperCase(),
      usedCount: 0,
      revenueGenerated: 0,
      totalDiscountGiven: 0,
      createdAt: getTodayISO(),
    };
    setData((prev) => ({
      ...prev,
      offers: [created, ...prev.offers],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const updateOffer = (id: string, updates: Partial<OfferItem>) => {
    setData((prev) => ({
      ...prev,
      offers: prev.offers.map((o) =>
        o.id === id
          ? { ...o, ...updates, code: updates.code ? updates.code.trim().toUpperCase() : o.code }
          : o
      ),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteOffer = (id: string) => {
    setData((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== id),
    }));
    showToast(t.common.deletedSuccess, 'info');
  };

  const toggleOfferActive = (id: string) => {
    setData((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const validateOfferCode = (rawCode: string, subtotal: number, serviceIds?: string[]) => {
    const code = rawCode.trim().toUpperCase();
    const offer = data.offers.find((o) => o.code.toUpperCase() === code);
    if (!offer) {
      return {
        valid: false as const,
        reasonDe: 'Rabattcode nicht gefunden.',
        reasonEn: 'Promo code not found.',
      };
    }
    if (!offer.active) {
      return {
        valid: false as const,
        reasonDe: 'Dieser Rabattcode ist derzeit pausiert.',
        reasonEn: 'This promo code is currently paused.',
      };
    }
    const today = getTodayISO();
    if (offer.startDate && today < offer.startDate) {
      return {
        valid: false as const,
        reasonDe: `Gültig erst ab ${offer.startDate}.`,
        reasonEn: `Not active until ${offer.startDate}.`,
      };
    }
    if (offer.endDate && today > offer.endDate) {
      return {
        valid: false as const,
        reasonDe: 'Dieser Rabattcode ist abgelaufen.',
        reasonEn: 'This promo code has expired.',
      };
    }
    if (offer.usageLimit && offer.usageLimit > 0 && offer.usedCount >= offer.usageLimit) {
      return {
        valid: false as const,
        reasonDe: 'Einlöselimit wurde erreicht.',
        reasonEn: 'Usage limit has been reached.',
      };
    }
    if (offer.minSpend > 0 && subtotal < offer.minSpend) {
      return {
        valid: false as const,
        reasonDe: `Mindestbestellwert: €${offer.minSpend}.`,
        reasonEn: `Minimum spend required: €${offer.minSpend}.`,
      };
    }
    if (
      offer.serviceIds.length > 0 &&
      serviceIds &&
      serviceIds.length > 0 &&
      !serviceIds.some((sid) => offer.serviceIds.includes(sid))
    ) {
      return {
        valid: false as const,
        reasonDe: 'Gilt nur für ausgewählte Behandlungen.',
        reasonEn: 'Only valid for selected treatments.',
      };
    }
    let discountAmount =
      offer.type === 'percent' ? Math.round((subtotal * offer.value) / 100) : offer.value;
    if (offer.maxDiscount && offer.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, offer.maxDiscount);
    }
    discountAmount = Math.min(subtotal, Math.max(0, discountAmount));
    return { valid: true as const, offer, discountAmount };
  };

  const updateCustomDomain = (domain: string) => {
    setData((prev) => ({
      ...prev,
      customDomain: domain.trim() || INITIAL_CUSTOM_DOMAIN,
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const setActivePlan = (plan: PlanTier) => {
    const limit = getPlanBranchLimit(plan);
    setData((prev) => ({
      ...prev,
      activePlan: plan,
    }));
    const label = getPlanLabel(plan);
    showToast(
      language === 'de'
        ? `Paket auf ${label} umgestellt (max. ${limit} ${limit === 1 ? 'Filiale' : 'Filialen'})`
        : `Plan switched to ${label} (up to ${limit} ${limit === 1 ? 'branch' : 'branches'})`,
      'success'
    );
  };

  const addBranch = (branch: Omit<SalonBranch, 'id' | 'createdAt'>): SalonBranch | null => {
    const limit = getPlanBranchLimit(data.activePlan);
    if (data.branches.length >= limit) {
      const planLabel = getPlanLabel(data.activePlan);
      showToast(
        language === 'de'
          ? `Filial-Limit erreicht: ${planLabel} umfasst ${limit} ${limit === 1 ? 'Filiale' : 'Filialen'}. Upgrade auf Growth (3) oder Professional (7).`
          : `Branch limit reached: ${planLabel} includes ${limit} ${limit === 1 ? 'branch' : 'branches'}. Upgrade to Growth (3) or Professional (7).`,
        'warning'
      );
      return null;
    }
    const created: SalonBranch = {
      ...branch,
      id: `branch-${Date.now()}`,
      accentColor:
        branch.accentColor || DEFAULT_BRANCH_COLORS[data.branches.length % DEFAULT_BRANCH_COLORS.length],
      createdAt: getTodayISO(),
    };
    setData((prev) => ({
      ...prev,
      branches: [...prev.branches, created],
    }));
    showToast(
      language === 'de'
        ? `Filiale „${created.name}“ hinzugefügt`
        : `Branch "${created.name}" added`,
      'success'
    );
    return created;
  };

  const updateBranch = (id: string, updates: Partial<SalonBranch>) => {
    setData((prev) => ({
      ...prev,
      branches: prev.branches.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const deleteBranch = (id: string) => {
    if (data.branches.length <= 1) {
      showToast(
        language === 'de'
          ? 'Mindestens eine Filiale muss bestehen bleiben.'
          : 'At least one branch must remain active.',
        'warning'
      );
      return;
    }
    const target = data.branches.find((b) => b.id === id);
    if (target?.isMain) {
      showToast(
        language === 'de'
          ? 'Die Hauptfiliale kann nicht gelöscht werden.'
          : 'The main branch cannot be deleted.',
        'warning'
      );
      return;
    }
    setData((prev) => {
      const remaining = prev.branches.filter((b) => b.id !== id);
      const fallbackId = getMainBranchId(remaining);
      return {
        ...prev,
        branches: remaining,
        workstations: prev.workstations.map((w) =>
          w.branchId === id ? { ...w, branchId: fallbackId } : w
        ),
        professionals: prev.professionals.map((p) =>
          p.branchId === id ? { ...p, branchId: fallbackId } : p
        ),
        appointments: prev.appointments.map((a) =>
          a.branchId === id ? { ...a, branchId: fallbackId } : a
        ),
        payments: prev.payments.map((p) =>
          p.branchId === id ? { ...p, branchId: fallbackId } : p
        ),
        expenses: prev.expenses.map((e) =>
          e.branchId === id ? { ...e, branchId: fallbackId } : e
        ),
      };
    });
    if (selectedBranchId === id) {
      setSelectedBranchId('all');
    }
    showToast(t.common.deletedSuccess, 'info');
  };

  const resetDemoData = () => {
    const fresh = createInitialSalonData();
    setData(fresh);
    setSelectedBranchId('all');
    localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(fresh));
    showToast(t.settings.resetDone, 'success');
  };

  return (
    <SalonContext.Provider
      value={{
        data,
        language,
        setLanguage,
        t,
        theme,
        toggleTheme,
        user,
        login,
        logout,
        activeRoute,
        setActiveRoute,
        appSurface,
        setAppSurface,
        enterCrmDemo,
        publicScreen,
        setPublicScreen,
        previewHome,
        setPreviewHome,
        assistantOpen,
        setAssistantOpen,
        quickBookingOpen,
        setQuickBookingOpen,
        editingAppointment,
        setEditingAppointment,
        openNewBookingWithDefaults,
        bookingDefaults,
        toast,
        showToast,
        checkConflict,
        addAppointment,
        updateAppointment,
        updateAppointmentStatus,
        deleteAppointment,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addService,
        updateService,
        deleteService,
        addProfessional,
        updateProfessional,
        deleteProfessional,
        setProfessionalStatus,
        clockInProfessional,
        clockOutProfessional,
        startBreakProfessional,
        endBreakProfessional,
        upsertAttendanceRecord,
        addVacancy,
        updateVacancy,
        deleteVacancy,
        submitJobApplication,
        addWorkstation,
        updateWorkstation,
        deleteWorkstation,
        addInventoryProduct,
        updateInventoryProduct,
        deleteInventoryProduct,
        adjustInventoryStock,
        addPayment,
        addExpense,
        deleteExpense,
        issueGiftCard,
        redeemGiftCard,
        deleteGiftCard,
        addMembershipPlan,
        enrollCustomerMembership,
        useMembershipVisit,
        updateMembershipStatus,
        adjustLoyaltyPoints,
        completeRetailPosSale,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        toggleAutomationRule,
        triggerAutomationRun,
        toggleGoogleCalendarSync,
        syncGoogleCalendarNow,
        addAeoFaq,
        deleteAeoFaq,
        addOffer,
        updateOffer,
        deleteOffer,
        toggleOfferActive,
        validateOfferCode,
        updateCustomDomain,
        selectedBranchId,
        setSelectedBranchId,
        activePlan,
        maxBranches,
        setActivePlan,
        addBranch,
        updateBranch,
        deleteBranch,
        resetDemoData,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
};

export function useSalon(): SalonContextValue {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
