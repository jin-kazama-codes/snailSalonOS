import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AeoFaqItem,
  Appointment,
  AuthUser,
  BlogPost,
  BookingStatus,
  Customer,
  ExpenseRecord,
  InventoryMovement,
  InventoryProduct,
  Language,
  NavRoute,
  NotificationItem,
  PaymentMethod,
  PaymentTransaction,
  ProAvailabilityStatus,
  Professional,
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
} from '../data/growthSeed';
import { getT, TranslationDict } from '../data/translations';
import { getTodayISO, hasTimeOverlap } from '../utils/format';
import { AVATAR_PALETTES } from '../data/assets';

const STORAGE_DATA_KEY = 'atelier_lumiere_data_v1';
const STORAGE_LANG_KEY = 'atelier_lumiere_lang_v1';
const STORAGE_THEME_KEY = 'atelier_lumiere_theme_v1';
const STORAGE_USER_KEY = 'atelier_lumiere_user_v1';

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
  updateProfessional: (id: string, updates: Partial<Professional>) => void;
  setProfessionalStatus: (id: string, status: ProAvailabilityStatus) => void;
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
  updateCustomDomain: (domain: string) => void;
  resetDemoData: () => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

function loadStoredData(): SalonDataState {
  try {
    const raw = localStorage.getItem(STORAGE_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SalonDataState;
      if (parsed && Array.isArray(parsed.professionals) && Array.isArray(parsed.appointments)) {
        return {
          ...parsed,
          blogPosts: Array.isArray(parsed.blogPosts) ? parsed.blogPosts : INITIAL_BLOG_POSTS,
          automations: Array.isArray(parsed.automations) ? parsed.automations : INITIAL_AUTOMATIONS,
          aeoFaqs: Array.isArray(parsed.aeoFaqs) ? parsed.aeoFaqs : INITIAL_AEO_FAQS,
          customDomain: parsed.customDomain || INITIAL_CUSTOM_DOMAIN,
          googleCalendarConnected:
            typeof parsed.googleCalendarConnected === 'boolean'
              ? parsed.googleCalendarConnected
              : true,
          googleLastSyncAt: parsed.googleLastSyncAt || new Date(Date.now() - 8 * 60000).toISOString(),
        };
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
  const [activeRoute, setActiveRoute] = useState<NavRoute>(() =>
    user?.role === 'professional' ? 'my_dashboard' : 'dashboard'
  );
  const [appSurface, setAppSurface] = useState<'salonos' | 'crm'>('salonos');
  const [publicScreen, setPublicScreen] = useState<'home' | 'login'>('home');
  const [previewHome, setPreviewHome] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [quickBookingOpen, setQuickBookingOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [bookingDefaults, setBookingDefaults] = useState<Partial<Appointment> | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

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
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_THEME_KEY, theme);
    if (theme === 'dark' && appSurface !== 'salonos') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme, appSurface]);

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
    setUser(authUser);
    setActiveRoute(authUser.role === 'professional' ? 'my_dashboard' : 'dashboard');
    setAppSurface('crm');
    setPreviewHome(false);
    setAssistantOpen(false);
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
    setActiveRoute(route || (targetUser.role === 'professional' ? 'my_dashboard' : 'dashboard'));
    setPreviewHome(false);
    setAppSurface('crm');
    setAssistantOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const logout = () => {
    setUser(null);
    setPreviewHome(false);
    setPublicScreen('login');
    setAssistantOpen(false);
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
    const created: Appointment = {
      ...apt,
      id: `apt-${Date.now()}`,
      createdAt: getTodayISO(),
    };
    const customer = data.customers.find((c) => c.id === apt.customerId);
    const pro = data.professionals.find((p) => p.id === apt.professionalId);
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
        });
      }
      return {
        ...prev,
        appointments: [created, ...prev.appointments],
        payments: nextPayments,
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

  const updateProfessional = (id: string, updates: Partial<Professional>) => {
    setData((prev) => ({
      ...prev,
      professionals: prev.professionals.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const setProfessionalStatus = (id: string, status: ProAvailabilityStatus) => {
    updateProfessional(id, { status });
  };

  const addWorkstation = (ws: Omit<Workstation, 'id'>): Workstation => {
    const created: Workstation = { ...ws, id: `ws-${Date.now()}` };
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
    const created: PaymentTransaction = { ...pay, id: `pay-${Date.now()}` };
    setData((prev) => ({
      ...prev,
      payments: [created, ...prev.payments],
    }));
    showToast(t.common.createdSuccess, 'success');
    return created;
  };

  const addExpense = (exp: Omit<ExpenseRecord, 'id'>): ExpenseRecord => {
    const created: ExpenseRecord = { ...exp, id: `exp-${Date.now()}` };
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

  const updateCustomDomain = (domain: string) => {
    setData((prev) => ({
      ...prev,
      customDomain: domain.trim() || INITIAL_CUSTOM_DOMAIN,
    }));
    showToast(t.common.updatedSuccess, 'success');
  };

  const resetDemoData = () => {
    const fresh = createInitialSalonData();
    setData(fresh);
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
        updateProfessional,
        setProfessionalStatus,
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
        updateCustomDomain,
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
